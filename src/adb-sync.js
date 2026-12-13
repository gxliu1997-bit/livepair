import fs from "node:fs";
import path from "node:path";
import { execFile, execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { PHOTO_EXTS, VIDEO_EXTS, inferAlbumFromPath } from "./metadata.js";
import { executeArchive, getVaultFileSignatures } from "./archiver.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "..");

/**
 * Resolves adb.exe from portable E:\agy\.toolchains\platform-tools, project tools/, or system PATH.
 */
export function resolveAdbBinary() {
  const candidates = [
    path.resolve(PROJECT_ROOT, "..", ".toolchains", "platform-tools", "adb.exe"),
    path.resolve(PROJECT_ROOT, "tools", "platform-tools", "adb.exe"),
    process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, "Android", "Sdk", "platform-tools", "adb.exe") : ""
  ].filter(Boolean);

  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  try {
    execFileSync("adb", ["version"], { stdio: "ignore", timeout: 3000 });
    return "adb";
  } catch {
    return "";
  }
}

function runAdbAsync(adbBin, args, timeoutMs = 20000) {
  return new Promise((resolve, reject) => {
    execFile(adbBin, args, { timeout: timeoutMs, maxBuffer: 64 * 1024 * 1024, encoding: "utf8" }, (err, stdout, stderr) => {
      if (err) {
        const msg = (stderr || stdout || err.message || "").trim();
        reject(new Error(msg || `ADB command failed: ${args.join(" ")}`));
        return;
      }
      resolve({ stdout: stdout || "", stderr: stderr || "" });
    });
  });
}

/**
 * Lists connected USB & Wireless ADB devices.
 */
export async function listAdbDevices() {
  const adb = resolveAdbBinary();
  if (!adb) {
    return { available: false, adbPath: "", devices: [] };
  }
  try {
    const { stdout } = await runAdbAsync(adb, ["devices", "-l"], 8000);
    const lines = stdout.split(/\r?\n/).slice(1);
    const devices = [];
    for (const raw of lines) {
      const line = raw.trim();
      if (!line) continue;
      const parts = line.split(/\s+/);
      const serial = parts[0];
      const state = parts[1] || "unknown";
      const modelMatch = line.match(/model:([^\s]+)/);
      const deviceMatch = line.match(/device:([^\s]+)/);
      devices.push({
        serial,
        state, // "device" | "unauthorized" | "offline"
        isWireless: serial.includes(":") || serial.includes("_adb-tls-connect"),
        model: modelMatch ? modelMatch[1].replace(/_/g, " ") : (deviceMatch ? deviceMatch[1] : serial)
      });
    }
    return { available: true, adbPath: adb, devices };
  } catch (err) {
    return { available: false, adbPath: adb, devices: [], error: err.message };
  }
}

/**
 * Pairs an Android 11+ device over Wireless Debugging using IP:PairPort and 6-digit pairing code.
 */
export async function pairWirelessAdb(pairHostPort, pairingCode) {
  const adb = resolveAdbBinary();
  if (!adb) throw new Error("未找到 ADB 组件，请等待工具链初始化完成");
  const hp = String(pairHostPort || "").trim();
  const code = String(pairingCode || "").trim();
  if (!hp || !code) throw new Error("请输入手机无线调试显示的「配对 IP:端口」与「6 位配对码」");
  const { stdout, stderr } = await runAdbAsync(adb, ["pair", hp, code], 15000);
  const combined = `${stdout}\n${stderr}`.trim();
  if (/failed|error|cannot/i.test(combined) && !/Successfully paired/i.test(combined)) {
    throw new Error(combined);
  }
  return { ok: true, output: combined };
}

/**
 * Connects to a paired Android Wireless Debugging IP:Port.
 */
export async function connectWirelessAdb(connectHostPort) {
  const adb = resolveAdbBinary();
  if (!adb) throw new Error("未找到 ADB 组件");
  const hp = String(connectHostPort || "").trim();
  if (!hp) throw new Error("请输入手机无线调试主界面的「IP地址和端口」");
  const { stdout, stderr } = await runAdbAsync(adb, ["connect", hp], 12000);
  const combined = `${stdout}\n${stderr}`.trim();
  if (/failed|cannot|refused|unable/i.test(combined) && !/connected to/i.test(combined)) {
    throw new Error(combined);
  }
  const devList = await listAdbDevices();
  return { ok: true, output: combined, devices: devList.devices };
}

/**
 * Scans the entire Android phone's media directories (/sdcard/DCIM, /sdcard/Pictures, /sdcard/Movies, /sdcard/Download, WeChat)
 * WITHOUT transferring files, returning an Album-by-Album preview & exact new-vs-existing breakdown!
 */
export async function scanAdbDeviceAlbums(serial, vaultDir) {
  const adb = resolveAdbBinary();
  if (!adb) throw new Error("未找到 ADB 组件");
  if (!serial) throw new Error("请先连接或选择一台安卓设备");

  // Fast single-pass POSIX find across standard Android media roots printing: sizeBytes|mtimeSec|fullPath
  const remoteScript =
    'for d in /sdcard/DCIM /sdcard/Pictures /sdcard/Movies /sdcard/tencent/MicroMsg/WeiXin /sdcard/Android/media/com.tencent.mm/MicroMsg/Download; do ' +
    'if [ -d "$d" ]; then find "$d" -type f -exec stat -c "%s|%Y|%n" {} + 2>/dev/null; fi; ' +
    'done';

  const { stdout } = await runAdbAsync(adb, ["-s", serial, "shell", remoteScript], 45000);
  const { sigs } = getVaultFileSignatures(vaultDir);

  const albumsMap = new Map();
  let totalFiles = 0;
  let totalNewFiles = 0;
  let totalSkipped = 0;
  let totalNewBytes = 0;

  for (const rawLine of stdout.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const p1 = line.indexOf("|");
    const p2 = p1 > 0 ? line.indexOf("|", p1 + 1) : -1;
    if (p1 <= 0 || p2 <= p1) continue;

    const size = Number(line.slice(0, p1));
    const mtimeSec = Number(line.slice(p1 + 1, p2));
    const remotePath = line.slice(p2 + 1).trim();
    if (!remotePath || size <= 0) continue;

    // Skip hidden thumbnails (.thumbnails / .trashed)
    if (/\/\.(thumbnails|trashed|trash|cache)\//i.test(remotePath) || path.posix.basename(remotePath).startsWith(".")) {
      continue;
    }

    const ext = path.posix.extname(remotePath).toLowerCase();
    const isPhoto = PHOTO_EXTS.has(ext);
    const isVideo = VIDEO_EXTS.has(ext);
    if (!isPhoto && !isVideo) continue;

    const fileName = path.posix.basename(remotePath);
    const albumName = inferAlbumFromPath(remotePath.replace(/\//g, path.sep), "/sdcard");
    const alreadyExists = sigs.has(`${fileName.toLowerCase()}::${size}`);

    totalFiles++;
    if (alreadyExists) {
      totalSkipped++;
    } else {
      totalNewFiles++;
      totalNewBytes += size;
    }

    if (!albumsMap.has(albumName)) {
      albumsMap.set(albumName, {
        album: albumName,
        totalCount: 0,
        newCount: 0,
        skippedCount: 0,
        photoCount: 0,
        videoCount: 0,
        newBytes: 0,
        totalBytes: 0,
        sampleFiles: [],
        newFiles: []
      });
    }
    const bucket = albumsMap.get(albumName);
    bucket.totalCount++;
    bucket.totalBytes += size;
    if (isPhoto) bucket.photoCount++;
    else bucket.videoCount++;

    if (alreadyExists) {
      bucket.skippedCount++;
    } else {
      bucket.newCount++;
      bucket.newBytes += size;
      bucket.newFiles.push({ remotePath, fileName, size, mtimeSec, album: albumName, isVideo });
    }
    if (bucket.sampleFiles.length < 6) {
      bucket.sampleFiles.push({ fileName, size, alreadyExists, isVideo });
    }
  }

  const albums = Array.from(albumsMap.values()).sort((a, b) => b.newCount - a.newCount || b.totalCount - a.totalCount);

  return {
    ok: true,
    serial,
    totalFiles,
    totalNewFiles,
    totalSkipped,
    totalNewBytes,
    albums: albums.map(({ newFiles, ...summary }) => summary),
    _fullAlbums: albums
  };
}

// Active singleton background ADB pull job so Desktop UI can poll real-time 0.0% -> 100.0% percentage & cancel anytime!
let ACTIVE_ADB_JOB = {
  jobId: "",
  running: false,
  status: "idle", // idle | pulling | archiving | done | cancelled | error
  percent: 0,
  currentFile: "",
  doneFiles: 0,
  totalFiles: 0,
  doneBytes: 0,
  totalBytes: 0,
  speedMBps: 0,
  archivedCount: 0,
  totalVaultItems: 0,
  error: "",
  cancelRequested: false
};

export function getAdbSyncJobStatus() {
  return { ...ACTIVE_ADB_JOB };
}

export function cancelAdbSyncJob() {
  if (ACTIVE_ADB_JOB.running) {
    ACTIVE_ADB_JOB.cancelRequested = true;
  }
  return { ok: true, status: ACTIVE_ADB_JOB.status };
}

/**
 * Starts an asynchronous confirmed ADB pull job for the user-selected albums,
 * committing in resilient sub-batches of 80 files and updating exact byte-level percentage!
 */
export async function startAdbAlbumPullJob({ serial, selectedAlbums, vaultDir, stagingRoot, folderLayout = "year-month" }) {
  if (ACTIVE_ADB_JOB.running) {
    throw new Error("当前已有一个 ADB 同步任务正在运行中");
  }
  const adb = resolveAdbBinary();
  if (!adb) throw new Error("未找到 ADB 组件");

  const scan = await scanAdbDeviceAlbums(serial, vaultDir);
  const wantedSet = Array.isArray(selectedAlbums) && selectedAlbums.length ? new Set(selectedAlbums) : null;

  const queue = [];
  for (const alb of scan._fullAlbums) {
    if (wantedSet && !wantedSet.has(alb.album)) continue;
    for (const f of alb.newFiles) {
      queue.push(f);
    }
  }

  const totalBytes = queue.reduce((acc, f) => acc + f.size, 0);
  const jobId = "adb_" + Date.now().toString(36);

  ACTIVE_ADB_JOB = {
    jobId,
    running: true,
    status: "pulling",
    percent: 0,
    currentFile: queue.length ? queue[0].fileName : "",
    doneFiles: 0,
    totalFiles: queue.length,
    doneBytes: 0,
    totalBytes,
    speedMBps: 0,
    archivedCount: 0,
    totalVaultItems: 0,
    error: "",
    cancelRequested: false
  };

  if (!queue.length) {
    ACTIVE_ADB_JOB.running = false;
    ACTIVE_ADB_JOB.status = "done";
    ACTIVE_ADB_JOB.percent = 100;
    return getAdbSyncJobStatus();
  }

  // Run pull loop asynchronously in background
  (async () => {
    const batchRoot = path.join(stagingRoot, jobId);
    fs.mkdirSync(batchRoot, { recursive: true });
    const t0 = Date.now();
    let pendingInStaging = 0;

    const flushStagingToVault = () => {
      if (pendingInStaging <= 0 || !fs.existsSync(batchRoot)) return;
      ACTIVE_ADB_JOB.status = "archiving";
      const res = executeArchive(batchRoot, vaultDir, { folderLayout });
      ACTIVE_ADB_JOB.archivedCount += res.archivedCount;
      ACTIVE_ADB_JOB.totalVaultItems = res.totalVaultItems;
      fs.rmSync(batchRoot, { recursive: true, force: true });
      fs.mkdirSync(batchRoot, { recursive: true });
      pendingInStaging = 0;
      ACTIVE_ADB_JOB.status = "pulling";
    };

    try {
      for (let i = 0; i < queue.length; i++) {
        if (ACTIVE_ADB_JOB.cancelRequested) break;
        const item = queue[i];
        ACTIVE_ADB_JOB.currentFile = `[${item.album}] ${item.fileName}`;

        const safeAlbumDir = path.join(batchRoot, item.album.replace(/[<>:"/\\|?*\x00-\x1F]/g, "_") || "Camera");
        fs.mkdirSync(safeAlbumDir, { recursive: true });
        const localDest = path.join(safeAlbumDir, item.fileName);

        await runAdbAsync(adb, ["-s", serial, "pull", "-a", item.remotePath, localDest], 600000);

        ACTIVE_ADB_JOB.doneFiles = i + 1;
        ACTIVE_ADB_JOB.doneBytes += item.size;
        ACTIVE_ADB_JOB.percent = totalBytes > 0
          ? Number(Math.min(99.5, (ACTIVE_ADB_JOB.doneBytes / totalBytes) * 100).toFixed(1))
          : Number(((i + 1) / queue.length * 99.5).toFixed(1));

        const elapsedSec = (Date.now() - t0) / 1000;
        if (elapsedSec > 0.3) {
          ACTIVE_ADB_JOB.speedMBps = Number(((ACTIVE_ADB_JOB.doneBytes / 1048576) / elapsedSec).toFixed(1));
        }

        pendingInStaging++;
        if (pendingInStaging >= 80) {
          flushStagingToVault();
        }
      }

      flushStagingToVault();

      if (ACTIVE_ADB_JOB.cancelRequested) {
        ACTIVE_ADB_JOB.status = "cancelled";
      } else {
        ACTIVE_ADB_JOB.percent = 100;
        ACTIVE_ADB_JOB.status = "done";
      }
    } catch (err) {
      try { flushStagingToVault(); } catch {}
      ACTIVE_ADB_JOB.status = "error";
      ACTIVE_ADB_JOB.error = err && err.message ? err.message : String(err);
    } finally {
      fs.rmSync(batchRoot, { recursive: true, force: true });
      ACTIVE_ADB_JOB.running = false;
    }
  })();

  return getAdbSyncJobStatus();
}
