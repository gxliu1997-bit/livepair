import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { classifyExtension, extractMediaMetadata } from "./metadata.js";
import { rebuildVaultIntelligence } from "./ai-engine.js";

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
    return { version: 2, updatedAt: "", items: [], hashes: {}, smartAlbums: [] };
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(indexPath, "utf8"));
    return {
      version: 2,
      updatedAt: parsed.updatedAt || "",
      items: Array.isArray(parsed.items) ? parsed.items : [],
      hashes: parsed.hashes && typeof parsed.hashes === "object" ? parsed.hashes : {},
      smartAlbums: Array.isArray(parsed.smartAlbums) ? parsed.smartAlbums : []
    };
  } catch {
    return { version: 2, updatedAt: "", items: [], hashes: {}, smartAlbums: [] };
  }
}

export function saveVaultIndex(vaultDir, indexData) {
  const metaDir = path.join(vaultDir, INDEX_DIR);
  fs.mkdirSync(metaDir, { recursive: true });
  indexData.updatedAt = new Date().toISOString();
  fs.writeFileSync(path.join(metaDir, INDEX_FILE), JSON.stringify(indexData, null, 2), "utf8");
}

function sanitizeFolderName(name) {
  return String(name || "未命名相册")
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, "_")
    .trim()
    .slice(0, 60) || "未命名相册";
}

function createHardlinkSafe(srcAbs, destAbs) {
  if (!fs.existsSync(srcAbs) || fs.existsSync(destAbs)) return;
  fs.mkdirSync(path.dirname(destAbs), { recursive: true });
  try {
    fs.linkSync(srcAbs, destAbs);
  } catch {
    // Fallback on filesystems that disallow hardlinks
    try {
      fs.copyFileSync(srcAbs, destAbs);
    } catch {
      // Ignore
    }
  }
}

/**
 * Incrementally syncs zero-extra-space Windows NTFS Hardlink views for:
 * - Albums/<手机相册分组>/
 * - Categories/<AI智能分类>/
 * - Events/<旅行与事件成册>/
 * Diff-based update avoids deleting/recreating unchanged links during large multi-thousand-photo uploads!
 */
export function syncHardlinkViews(vaultDir, items) {
  const views = ["Albums", "Categories", "Events"];
  const desired = new Map(); // destAbsNormalized -> { srcAbs, destAbs }
  const normKey = (p) => (process.platform === "win32" ? p.toLowerCase() : p);

  const registerLink = (srcAbs, destAbs) => {
    desired.set(normKey(destAbs), { srcAbs, destAbs });
  };

  for (const it of items) {
    if (it.quarantined) continue;
    const primarySrc = path.join(vaultDir, it.primaryRelPath);
    if (!fs.existsSync(primarySrc)) continue;
    const compSrc = it.companionRelPath ? path.join(vaultDir, it.companionRelPath) : "";
    const hasComp = Boolean(compSrc && fs.existsSync(compSrc));
    const compExt = hasComp ? path.extname(compSrc) : "";
    const baseTag = `${it.yearMonth}_${it.title}`;

    // 1. Phone / Source Album folder
    const albumName = it.album || "相机胶卷";
    const albumDir = path.join(vaultDir, "Albums", sanitizeFolderName(albumName));
    registerLink(primarySrc, path.join(albumDir, baseTag + it.ext));
    if (hasComp) registerLink(compSrc, path.join(albumDir, baseTag + compExt));

    // 2. AI Category folder
    if (it.aiCategoryFolder) {
      const catDir = path.join(vaultDir, "Categories", sanitizeFolderName(it.aiCategoryFolder));
      registerLink(primarySrc, path.join(catDir, baseTag + it.ext));
      if (hasComp) registerLink(compSrc, path.join(catDir, baseTag + compExt));
    }

    // 3. Spatiotemporal Event / Trip folder
    if (it.eventAlbum) {
      const evDir = path.join(vaultDir, "Events", sanitizeFolderName(it.eventAlbum));
      registerLink(primarySrc, path.join(evDir, baseTag + it.ext));
      if (hasComp) registerLink(compSrc, path.join(evDir, baseTag + compExt));
    }
  }

  // Prune stale hardlinks & empty folders
  for (const v of views) {
    const viewRoot = path.join(vaultDir, v);
    if (!fs.existsSync(viewRoot)) continue;
    let subDirs = [];
    try {
      subDirs = fs.readdirSync(viewRoot, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const sub of subDirs) {
      const subPath = path.join(viewRoot, sub.name);
      if (!sub.isDirectory()) continue;
      let files = [];
      try {
        files = fs.readdirSync(subPath, { withFileTypes: true });
      } catch {
        continue;
      }
      let remaining = 0;
      for (const f of files) {
        const fAbs = path.join(subPath, f.name);
        if (f.isFile()) {
          if (!desired.has(normKey(fAbs))) {
            try { fs.unlinkSync(fAbs); } catch {}
          } else {
            remaining++;
          }
        }
      }
      if (remaining === 0) {
        try { fs.rmdirSync(subPath); } catch {}
      }
    }
  }

  // Create only missing hardlinks
  for (const { srcAbs, destAbs } of desired.values()) {
    if (!fs.existsSync(destAbs)) {
      createHardlinkSafe(srcAbs, destAbs);
    }
  }
}

/**
 * Re-scans binary EXIF/GPS on already-archived files in the vault without re-uploading from phone!
 * Unlocks newly supported EXIF tags (e.g. vivo SRATIONAL Type-10 GPS) and refreshes all 300+ city/landmark & trip views.
 */
export function reindexVaultMetadata(vaultDir) {
  const index = loadVaultIndex(vaultDir);
  let gpsUnlocked = 0;

  for (const it of index.items) {
    if (!it.album) it.album = "相机胶卷";
    const pAbs = path.join(vaultDir, it.primaryRelPath);
    if (!fs.existsSync(pAbs)) continue;

    if (!it.gps || !it.width) {
      try {
        const fresh = extractMediaMetadata(pAbs);
        if (!it.gps && fresh.gps) {
          it.gps = fresh.gps;
          gpsUnlocked++;
        }
        if (!it.width && fresh.width) {
          it.width = fresh.width;
          it.height = fresh.height;
        }
        if (!it.make && fresh.make) it.make = fresh.make;
        if (!it.model && fresh.model) it.model = fresh.model;
      } catch {
        // Ignore corrupt single file
      }
    }
  }

  index.items = rebuildVaultIntelligence(index.items);
  syncHardlinkViews(vaultDir, index.items);
  saveVaultIndex(vaultDir, index);

  const cities = new Set();
  const trips = new Set();
  for (const it of index.items) {
    if (!it.quarantined && it.locationCity) cities.add(it.locationCity);
    if (!it.quarantined && it.eventAlbum) trips.add(it.eventAlbum);
  }

  return {
    ok: true,
    totalItems: index.items.length,
    gpsUnlocked,
    citiesCount: cities.size,
    tripsCount: trips.size
  };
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
      // Avoid re-scanning LivePair's own hardlink/output directories if someone points source at vault
      if (
        cur === rootDir &&
        (ent.name === "Albums" ||
          ent.name === "Categories" ||
          ent.name === "Events" ||
          ent.name === "MedicalRecords" ||
          ent.name === "AI_Movies" ||
          ent.name === "Exports")
      ) {
        continue;
      }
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
export function buildArchiveUnits(filePaths, rootDir = "", overrides = {}) {
  const metas = filePaths.map((fp) => {
    const m = extractMediaMetadata(fp, rootDir);
    if (overrides.album) m.album = overrides.album;
    if (overrides.isFavorite !== undefined) m.isFavorite = Boolean(overrides.isFavorite);
    return m;
  });
  const used = new Set();
  const units = [];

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
        if (!used.has(idx) && (mov.durationSec === null || mov.durationSec <= 6.5)) {
          companionIdx = idx;
        }
      }
    }

    if (companionIdx >= 0) {
      used.add(i);
      used.add(companionIdx);
      const mov = metas[companionIdx];
      const bestDate =
        m.captureDate.source !== "file_mtime"
          ? m.captureDate
          : mov.captureDate.source !== "file_mtime"
            ? mov.captureDate
            : m.captureDate;
      const mergedGps = m.gps || mov.gps || null;

      units.push({
        unitType: "live_photo",
        primary: { ...m, gps: mergedGps },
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
  if (folderLayout === "year") return captureDate.year;
  return path.join(captureDate.year, captureDate.yearMonth);
}

export function scanAndPlan(sourceDir, vaultDir, options = {}) {
  const folderLayout = options.folderLayout || "year-month";
  const files = walkMediaFiles(sourceDir);
  const units = buildArchiveUnits(files, sourceDir, {
    album: options.albumOverride,
    isFavorite: options.isFavorite
  });
  const index = loadVaultIndex(vaultDir);

  const seenHashes = new Set(Object.keys(index.hashes));
  const planned = [];
  const byYear = {};
  const byAlbum = {};

  let livePhotoPairs = 0;
  let motionPhotos = 0;
  let standardPhotos = 0;
  let videos = 0;
  let duplicatesSkipped = 0;
  let bytesToCopy = 0;

  for (const u of units) {
    const primaryHash = computeFileSha256(u.primary.filePath);
    const companionHash = u.companion ? computeFileSha256(u.companion.filePath) : null;

    if (seenHashes.has(primaryHash)) {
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
    const alb = u.primary.album || "相机胶卷";
    byAlbum[alb] = (byAlbum[alb] || 0) + 1;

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
      byYear,
      byAlbum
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

    const capSec = Math.floor(item.captureDate.timestampMs / 1000);
    try {
      fs.utimesSync(primaryDestAbs, capSec, capSec);
    } catch {
      // Ignore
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
      origFileName: item.primary.fileName,
      origFileSize: item.primary.size,
      origCompanionName: item.companion ? item.companion.fileName : "",
      origCompanionSize: item.companion ? item.companion.size : 0,
      ext: item.primary.ext,
      primaryRelPath,
      companionRelPath,
      album: item.primary.album || "相机胶卷",
      isFavorite: Boolean(item.primary.isFavorite),
      width: item.primary.width || 0,
      height: item.primary.height || 0,
      gps: item.primary.gps || null,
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
      totalBytes: item.totalBytes,
      quarantined: false
    };

    index.items.push(entry);
    archivedItems.push(entry);
  }

  // Run full AI classification, burst folding, best-shot curation & spatiotemporal event clustering
  index.items = rebuildVaultIntelligence(index.items);

  // Build NTFS hardlink views (Albums / Categories / Events) with 0 extra disk space!
  if (options.enableHardlinks !== false) {
    syncHardlinkViews(vaultDir, index.items);
  }

  saveVaultIndex(vaultDir, index);

  return {
    ok: true,
    summary: plan.summary,
    archivedCount: archivedItems.length,
    totalVaultItems: index.items.filter((i) => !i.quarantined).length,
    vaultDir
  };
}

/**
 * Fast pre-check signature set ("lowercaseName::byteSize") so full-phone / full-folder network upload
 * skips already-backed-up originals in milliseconds without re-uploading bytes over Wi-Fi!
 */
export function getVaultFileSignatures(vaultDir) {
  const index = loadVaultIndex(vaultDir);
  const sigs = new Set();
  const names = new Set();
  for (const it of index.items) {
    if (it.origFileName && it.origFileSize) {
      sigs.add(`${it.origFileName.toLowerCase()}::${it.origFileSize}`);
      names.add(it.origFileName.toLowerCase());
    } else if (it.primaryRelPath) {
      const pAbs = path.join(vaultDir, it.primaryRelPath);
      if (fs.existsSync(pAbs)) {
        const sz = fs.statSync(pAbs).size;
        const bn = path.basename(pAbs).toLowerCase();
        sigs.add(`${bn}::${sz}`);
        names.add(bn);
      }
    }
    if (it.origCompanionName && it.origCompanionSize) {
      sigs.add(`${it.origCompanionName.toLowerCase()}::${it.origCompanionSize}`);
      names.add(it.origCompanionName.toLowerCase());
    } else if (it.companionRelPath) {
      const cAbs = path.join(vaultDir, it.companionRelPath);
      if (fs.existsSync(cAbs)) {
        const sz = fs.statSync(cAbs).size;
        const bn = path.basename(cAbs).toLowerCase();
        sigs.add(`${bn}::${sz}`);
        names.add(bn);
      }
    }
  }
  return { sigs, names };
}
