import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { classifyExtension, extractMediaMetadata } from "./metadata.js";

const INDEX_DIR = ".livepair";
const INDEX_FILE = "index.json";

export function computeFileSha256(filePath) {
  const hash = crypto.createHash("sha256");
  const fd = fs.openSync(filePath, "r");
  const buf = Buffer.allocUnsafe(65536);
  try {
    let bytesRead = 0;
    while ((bytesRead = fs.readSync(fd, buf, 0, buf.length, null)) > 0) {
      hash.update(bytesRead === buf.length ? buf : buf.subarray(0, bytesRead));
    }
  } finally {
    fs.closeSync(fd);
  }
  return hash.digest("hex");
}

export function loadVaultIndex(vaultDir) {
  const indexPath = path.join(vaultDir, INDEX_DIR, INDEX_FILE);
  if (!fs.existsSync(indexPath)) {
    return { version: 1, updatedAt: "", items: [], hashes: {} };
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(indexPath, "utf8"));
    return {
      version: 1,
      updatedAt: parsed.updatedAt || "",
      items: Array.isArray(parsed.items) ? parsed.items : [],
      hashes: parsed.hashes && typeof parsed.hashes === "object" ? parsed.hashes : {}
    };
  } catch {
    return { version: 1, updatedAt: "", items: [], hashes: {} };
  }
}

export function saveVaultIndex(vaultDir, indexData) {
  const metaDir = path.join(vaultDir, INDEX_DIR);
  fs.mkdirSync(metaDir, { recursive: true });
  indexData.updatedAt = new Date().toISOString();
  fs.writeFileSync(path.join(metaDir, INDEX_FILE), JSON.stringify(indexData, null, 2), "utf8");
}

function walkMediaFiles(rootDir) {
  const results = [];
  if (!fs.existsSync(rootDir)) return results;
  const stack = [rootDir];
  while (stack.length > 0) {
    const cur = stack.pop();
    let entries;
    try {
      entries = fs.readdirSync(cur, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const ent of entries) {
      if (ent.name.startsWith(".")) continue;
      const full = path.join(cur, ent.name);
      if (ent.isDirectory()) {
        stack.push(full);
      } else if (ent.isFile()) {
        const { kind } = classifyExtension(full);
        if (kind === "photo" || kind === "video") {
          results.push(full);
        }
      }
    }
  }
  results.sort();
  return results;
}

/**
 * Group standalone photos/videos & atomic iPhone Live Photo pairs (HEIC/JPG + MOV).
 */
export function buildArchiveUnits(filePaths) {
  const metas = filePaths.map((fp) => extractMediaMetadata(fp));
  const used = new Set();
  const units = [];

  // Index candidate companion MOV videos by ContentIdentifier AND by (dir + lowercase stem)
  const movByCid = new Map();
  const movByDirStem = new Map();

  for (let i = 0; i < metas.length; i++) {
    const m = metas[i];
    if (m.kind === "video" && m.ext === ".mov") {
      if (m.contentIdentifier && !movByCid.has(m.contentIdentifier)) {
        movByCid.set(m.contentIdentifier, i);
      }
      const key = `${path.dirname(m.filePath).toLowerCase()}::${m.stem.toLowerCase()}`;
      if (!movByDirStem.has(key)) {
        movByDirStem.set(key, i);
      }
    }
  }

  // First pass: pair photos with companion Live Photo .MOV
  for (let i = 0; i < metas.length; i++) {
    if (used.has(i)) continue;
    const m = metas[i];
    if (m.kind !== "photo") continue;

    let companionIdx = -1;
    if (m.contentIdentifier && movByCid.has(m.contentIdentifier)) {
      const idx = movByCid.get(m.contentIdentifier);
      if (!used.has(idx)) companionIdx = idx;
    }
    if (companionIdx < 0) {
      const key = `${path.dirname(m.filePath).toLowerCase()}::${m.stem.toLowerCase()}`;
      if (movByDirStem.has(key)) {
        const idx = movByDirStem.get(key);
        const mov = metas[idx];
        // Live Photo companion MOVs are short clips (<= 6s) or share same stem in DCIM folder
        if (!used.has(idx) && (mov.durationSec === null || mov.durationSec <= 6.5)) {
          companionIdx = idx;
        }
      }
    }

    if (companionIdx >= 0) {
      used.add(i);
      used.add(companionIdx);
      const mov = metas[companionIdx];
      // Prefer EXIF/QuickTime meta date over file_mtime fallback
      const bestDate =
        m.captureDate.source !== "file_mtime"
          ? m.captureDate
          : mov.captureDate.source !== "file_mtime"
            ? mov.captureDate
            : m.captureDate;

      units.push({
        unitType: "live_photo",
        primary: m,
        companion: mov,
        captureDate: bestDate,
        totalBytes: m.size + mov.size
      });
    } else {
      used.add(i);
      units.push({
        unitType: m.isAndroidMotion ? "motion_photo" : "photo",
        primary: m,
        companion: null,
        captureDate: m.captureDate,
        totalBytes: m.size
      });
    }
  }

  // Second pass: remaining standalone videos
  for (let i = 0; i < metas.length; i++) {
    if (used.has(i)) continue;
    used.add(i);
    const m = metas[i];
    units.push({
      unitType: "video",
      primary: m,
      companion: null,
      captureDate: m.captureDate,
      totalBytes: m.size
    });
  }

  return units;
}

function resolveTargetFolder(captureDate, folderLayout = "year-month") {
  if (folderLayout === "year") {
    return captureDate.year;
  }
  return path.join(captureDate.year, captureDate.yearMonth);
}

export function scanAndPlan(sourceDir, vaultDir, options = {}) {
  const folderLayout = options.folderLayout || "year-month";
  const files = walkMediaFiles(sourceDir);
  const units = buildArchiveUnits(files);
  const index = loadVaultIndex(vaultDir);

  const seenHashes = new Set(Object.keys(index.hashes));
  const planned = [];
  const byYear = {};

  let livePhotoPairs = 0;
  let motionPhotos = 0;
  let standardPhotos = 0;
  let videos = 0;
  let duplicatesSkipped = 0;
  let bytesToCopy = 0;

  for (const u of units) {
    const primaryHash = computeFileSha256(u.primary.filePath);
    const companionHash = u.companion ? computeFileSha256(u.companion.filePath) : null;

    const isDup = seenHashes.has(primaryHash);
    if (isDup) {
      duplicatesSkipped++;
      planned.push({
        unitType: u.unitType,
        status: "duplicate_skip",
        fileName: u.primary.fileName,
        companionName: u.companion ? u.companion.fileName : null,
        captureDate: u.captureDate,
        totalBytes: u.totalBytes,
        primaryHash
      });
      continue;
    }

    seenHashes.add(primaryHash);
    if (companionHash) seenHashes.add(companionHash);

    if (u.unitType === "live_photo") livePhotoPairs++;
    else if (u.unitType === "motion_photo") motionPhotos++;
    else if (u.unitType === "video") videos++;
    else standardPhotos++;

    bytesToCopy += u.totalBytes;
    const yr = u.captureDate.year;
    byYear[yr] = (byYear[yr] || 0) + 1;

    const relFolder = resolveTargetFolder(u.captureDate, folderLayout);
    planned.push({
      unitType: u.unitType,
      status: "ready",
      primary: u.primary,
      companion: u.companion,
      primaryHash,
      companionHash,
      captureDate: u.captureDate,
      relFolder,
      totalBytes: u.totalBytes
    });
  }

  return {
    sourceDir,
    vaultDir,
    folderLayout,
    summary: {
      scannedFiles: files.length,
      totalUnits: units.length,
      readyUnits: planned.filter((p) => p.status === "ready").length,
      livePhotoPairs,
      motionPhotos,
      standardPhotos,
      videos,
      duplicatesSkipped,
      bytesToCopy,
      byYear
    },
    planned
  };
}

function chooseCollisionFreeStem(destFolder, stem, exts) {
  let candidate = stem;
  let counter = 2;
  while (exts.some((ext) => fs.existsSync(path.join(destFolder, candidate + ext)))) {
    candidate = `${stem}_${counter}`;
    counter++;
  }
  return candidate;
}

export function executeArchive(sourceDir, vaultDir, options = {}) {
  const plan = scanAndPlan(sourceDir, vaultDir, options);
  fs.mkdirSync(vaultDir, { recursive: true });
  const index = loadVaultIndex(vaultDir);
  const archivedItems = [];

  for (const item of plan.planned) {
    if (item.status !== "ready") continue;

    const destFolder = path.join(vaultDir, item.relFolder);
    fs.mkdirSync(destFolder, { recursive: true });

    const exts = [item.primary.ext];
    if (item.companion) exts.push(item.companion.ext);
    const finalStem = chooseCollisionFreeStem(destFolder, item.primary.stem, exts);

    const primaryDestName = finalStem + item.primary.ext;
    const primaryDestAbs = path.join(destFolder, primaryDestName);
    fs.copyFileSync(item.primary.filePath, primaryDestAbs);

    // Preserve original capture timestamp on copied file's mtime for Windows Explorer sorting
    const capSec = Math.floor(item.captureDate.timestampMs / 1000);
    try {
      fs.utimesSync(primaryDestAbs, capSec, capSec);
    } catch {
      // Ignore utimes errors on restricted filesystems
    }

    let companionRelPath = "";
    if (item.companion) {
      const compDestName = finalStem + item.companion.ext;
      const compDestAbs = path.join(destFolder, compDestName);
      fs.copyFileSync(item.companion.filePath, compDestAbs);
      try {
        fs.utimesSync(compDestAbs, capSec, capSec);
      } catch {
        // Ignore
      }
      companionRelPath = path.relative(vaultDir, compDestAbs).replace(/\\/g, "/");
      if (item.companionHash) {
        index.hashes[item.companionHash] = companionRelPath;
      }
    }

    const primaryRelPath = path.relative(vaultDir, primaryDestAbs).replace(/\\/g, "/");
    index.hashes[item.primaryHash] = primaryRelPath;

    const entry = {
      id: item.primaryHash.slice(0, 16),
      unitType: item.unitType,
      title: finalStem,
      ext: item.primary.ext,
      primaryRelPath,
      companionRelPath,
      year: item.captureDate.year,
      yearMonth: item.captureDate.yearMonth,
      isoDate: item.captureDate.isoDate,
      displayTime: item.captureDate.displayTime,
      timestampMs: item.captureDate.timestampMs,
      dateSource: item.captureDate.source,
      make: item.primary.make || (item.companion ? item.companion.make : ""),
      model: item.primary.model || (item.companion ? item.companion.model : ""),
      durationSec: item.companion ? item.companion.durationSec : item.primary.durationSec,
      isAndroidMotion: Boolean(item.primary.isAndroidMotion),
      motionVideoOffset: item.primary.motionVideoOffset || 0,
      motionVideoLength: item.primary.motionVideoLength || 0,
      totalBytes: item.totalBytes
    };

    index.items.push(entry);
    archivedItems.push(entry);
  }

  index.items.sort((a, b) => b.timestampMs - a.timestampMs);
  saveVaultIndex(vaultDir, index);

  return {
    ok: true,
    summary: plan.summary,
    archivedCount: archivedItems.length,
    totalVaultItems: index.items.length,
    vaultDir
  };
}
