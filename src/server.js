import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { exec } from "node:child_process";
import {
  scanAndPlan,
  executeArchive,
  loadVaultIndex,
  saveVaultIndex,
  syncHardlinkViews,
  reindexVaultMetadata,
  getVaultFileSignatures
} from "./archiver.js";
import {
  AI_CATEGORIES,
  rebuildVaultIntelligence,
  queryVaultItems,
  detectLocalOllamaVision,
  runVisionDeepTagging
} from "./ai-engine.js";
import {
  getWindowsDiskStats,
  detectConnectedUsbDevices,
  pullMediaFromMtpDevice
} from "./usb-sync.js";
import {
  listAdbDevices,
  pairWirelessAdb,
  connectWirelessAdb,
  scanAdbDeviceAlbums,
  startAdbAlbumPullJob,
  getAdbSyncJobStatus,
  cancelAdbSyncJob
} from "./adb-sync.js";
import { generateQrSvg } from "./qrcode.js";
import { createSampleFamilyInbox } from "./demo-fixtures.js";
import { DESKTOP_HTML, MOBILE_UPLOAD_HTML } from "./ui.js";
import {
  loadMedicalStore,
  saveMedicalStore,
  generateMedicalMarkdownDossier,
  runOfflineMedicalOcrAndParse
} from "./medical-hub.js";
import { MEDICAL_HUB_HTML } from "./medical-ui.js";
import {
  loadCinemaStore,
  saveCinemaStore,
  renderCinemaFilmToMp4
} from "./cinema-studio.js";
import {
  loadAnimeEpisodesStore,
  saveAnimeEpisodesStore,
  renderAnimeEpisodeToMp4,
  buildWifeCoopEpisodeFromVault
} from "./anime-story-engine.js";
import { CINEMA_STUDIO_HTML } from "./cinema-ui.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "..");

const MIME_MAP = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".bmp": "image/bmp",
  ".avif": "image/avif",
  ".heic": "image/heic",
  ".heif": "image/heif",
  ".dng": "image/x-adobe-dng",
  ".mov": "video/quicktime",
  ".mp4": "video/mp4",
  ".m4v": "video/mp4",
  ".webm": "video/webm",
  ".3gp": "video/3gpp",
  ".avi": "video/x-msvideo",
  ".mkv": "video/x-matroska"
};

function getLanUrls(port) {
  const nets = os.networkInterfaces();
  const candidates = [];
  for (const [ifName, list] of Object.entries(nets)) {
    for (const iface of list || []) {
      if (iface.family !== "IPv4" || iface.internal) continue;
      const ip = iface.address;
      if (ip.startsWith("169.254.")) continue; // Skip APIPA link-local
      // Deprioritize TUN / virtual adapters (198.18.0.0/15, WSL/Hyper-V/Clash) and prioritize 192.168.x.x home Wi-Fi
      const isVirtual = ip.startsWith("198.18.") || ip.startsWith("198.19.") || /tun|clash|mihomo|sing|vethernet|wsl|vmware|vbox/i.test(ifName);
      const priority = isVirtual ? 3 : ip.startsWith("192.168.") ? 0 : ip.startsWith("10.") ? 1 : 2;
      candidates.push({ url: `http://${ip}:${port}/mobile`, priority });
    }
  }
  candidates.sort((a, b) => a.priority - b.priority);
  const urls = candidates.map((c) => c.url);
  if (!urls.length) urls.push(`http://127.0.0.1:${port}/mobile`);
  return urls;
}

function listWindowsDrives() {
  if (process.platform !== "win32") return [{ name: "/", path: "/" }];
  const stats = getWindowsDiskStats();
  if (stats.length) {
    return stats.map((d) => ({
      name: `${d.root} 本地磁盘 (可用 ${d.freeGB} GB / 共 ${d.totalGB} GB)`,
      path: d.root
    }));
  }
  const drives = [];
  for (let code = 67; code <= 90; code++) {
    const letter = String.fromCharCode(code);
    const root = `${letter}:\\`;
    if (fs.existsSync(root)) drives.push({ name: `${letter}:\\ 本地磁盘`, path: root });
  }
  return drives;
}

function sendJson(res, data, status = 200) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(JSON.stringify(data));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let len = 0;
    req.on("data", (chunk) => {
      len += chunk.length;
      if (len > 25 * 1024 * 1024) {
        reject(new Error("JSON payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on("error", reject);
  });
}

function streamByteSlice(req, res, filePath, sliceStart, sliceLength, mimeType) {
  const range = req.headers.range;
  if (range) {
    const m = range.match(/bytes=(\d+)-(\d*)/);
    if (m) {
      const startRel = Number(m[1]);
      const endRel = m[2] ? Math.min(sliceLength - 1, Number(m[2])) : sliceLength - 1;
      if (startRel < sliceLength && startRel <= endRel) {
        const chunkLen = endRel - startRel + 1;
        res.writeHead(206, {
          "Content-Range": `bytes ${startRel}-${endRel}/${sliceLength}`,
          "Accept-Ranges": "bytes",
          "Content-Length": chunkLen,
          "Content-Type": mimeType
        });
        fs.createReadStream(filePath, { start: sliceStart + startRel, end: sliceStart + endRel }).pipe(res);
        return;
      }
    }
  }
  res.writeHead(200, {
    "Accept-Ranges": "bytes",
    "Content-Length": sliceLength,
    "Content-Type": mimeType
  });
  fs.createReadStream(filePath, { start: sliceStart, end: sliceStart + sliceLength - 1 }).pipe(res);
}

function computeVaultFacets(items, smartAlbums = []) {
  const active = items.filter((it) => !it.quarantined);
  const quarantinedCount = items.filter((it) => it.quarantined).length;

  const years = {};
  const albums = {};
  const aiCategories = {};
  const eventAlbums = {};
  const cities = {};
  const gears = {};
  let clutterAndBurstCount = 0;
  let featuredCount = 0;

  for (const it of active) {
    years[it.year] = (years[it.year] || 0) + 1;
    const alb = it.album || "相机胶卷";
    albums[alb] = (albums[alb] || 0) + 1;
    if (it.aiCategory) aiCategories[it.aiCategory] = (aiCategories[it.aiCategory] || 0) + 1;
    if (it.eventAlbum) eventAlbums[it.eventAlbum] = (eventAlbums[it.eventAlbum] || 0) + 1;
    if (it.locationCity) cities[it.locationCity] = (cities[it.locationCity] || 0) + 1;
    if (it.deviceFamily) gears[it.deviceFamily] = (gears[it.deviceFamily] || 0) + 1;
    if (it.curationStatus === "clutter" || it.curationStatus === "burst_extra") clutterAndBurstCount++;
    if (it.curationStatus === "featured") featuredCount++;
  }

  return {
    totalActive: active.length,
    quarantinedCount,
    clutterAndBurstCount,
    featuredCount,
    years,
    albums,
    aiCategories,
    aiCategoryMeta: AI_CATEGORIES,
    eventAlbums,
    cities,
    gears,
    smartAlbums
  };
}

export function createLivePairServer(options = {}) {
  const port = Number(options.port || process.env.PORT || 4570);
  let activeVaultDir = path.resolve(options.vaultDir || path.join(PROJECT_ROOT, "vault"));
  const defaultSrcDir = path.resolve(options.srcDir || path.join(PROJECT_ROOT, "demo-inbox"));
  const uploadStagingRoot = path.join(PROJECT_ROOT, ".livepair-uploads");

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url || "/", `http://${req.headers.host || "127.0.0.1"}`);
    const pathname = url.pathname;
    const method = (req.method || "GET").toUpperCase();

    try {
      if (pathname === "/" && method === "GET") {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(DESKTOP_HTML);
        return;
      }

      if ((pathname === "/mobile" || pathname === "/mobile/") && method === "GET") {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(MOBILE_UPLOAD_HTML);
        return;
      }

      // ==================== FAMILY MEDICAL RECORDS HUB (/medical) ====================
      if ((pathname === "/medical" || pathname === "/medical/") && method === "GET") {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(MEDICAL_HUB_HTML);
        return;
      }

      if (pathname === "/api/medical/store" && method === "GET") {
        const vault = path.resolve(String(url.searchParams.get("vault") || activeVaultDir));
        sendJson(res, { ok: true, store: loadMedicalStore(vault) });
        return;
      }

      if (pathname === "/api/medical/notes" && method === "POST") {
        const body = await readJsonBody(req);
        const vault = path.resolve(String(body.vaultDir || activeVaultDir));
        const store = loadMedicalStore(vault);
        store.familyNotes = {
          allergies: String(body.allergies ?? store.familyNotes.allergies ?? "").trim(),
          bloodTypes: String(body.bloodTypes ?? store.familyNotes.bloodTypes ?? "").trim(),
          emergencyNotes: String(body.emergencyNotes ?? store.familyNotes.emergencyNotes ?? "").trim()
        };
        saveMedicalStore(vault, store);
        sendJson(res, { ok: true, store });
        return;
      }

      if (pathname === "/api/medical/volumes" && method === "POST") {
        const body = await readJsonBody(req);
        const vault = path.resolve(String(body.vaultDir || activeVaultDir));
        const store = loadMedicalStore(vault);
        const title = String(body.title || "").trim();
        if (!title) {
          sendJson(res, { ok: false, error: "请输入病种/专科分册名称" }, 400);
          return;
        }
        const id = String(body.id || "").trim() || ("vol_" + Date.now().toString(36));
        const volPayload = {
          id,
          member: String(body.member || "本人").trim(),
          status: String(body.status || "定期复查").trim(),
          title,
          summary: String(body.summary || "").trim(),
          followUpPlan: String(body.followUpPlan || "").trim()
        };
        const existingIdx = store.volumes.findIndex((v) => v.id === id);
        if (existingIdx >= 0) store.volumes[existingIdx] = volPayload;
        else store.volumes.unshift(volPayload);
        saveMedicalStore(vault, store);
        sendJson(res, { ok: true, volume: volPayload, store });
        return;
      }

      if (pathname === "/api/medical/records" && method === "POST") {
        const body = await readJsonBody(req);
        const vault = path.resolve(String(body.vaultDir || activeVaultDir));
        const store = loadMedicalStore(vault);
        const title = String(body.title || "").trim();
        if (!title) {
          sendJson(res, { ok: false, error: "请输入病历记录标题" }, 400);
          return;
        }
        let volumeId = String(body.volumeId || "").trim();
        const newVolTitle = String(body.newVolumeTitle || "").trim();
        if (newVolTitle || !volumeId) {
          volumeId = "vol_" + Date.now().toString(36);
          store.volumes.unshift({
            id: volumeId,
            member: String(body.member || "本人").trim(),
            status: "定期复查",
            title: newVolTitle || (body.department ? `${body.department}就诊分册` : "常规就诊分册"),
            summary: "",
            followUpPlan: ""
          });
        }
        const recId = String(body.id || "").trim() || ("rec_" + Date.now().toString(36));
        const recPayload = {
          id: recId,
          member: String(body.member || "本人").trim(),
          volumeId,
          visitDate: String(body.visitDate || new Date().toISOString().slice(0, 10)).trim(),
          recordType: String(body.recordType || "outpatient_inpatient").trim(),
          hospital: String(body.hospital || "").trim(),
          department: String(body.department || "").trim(),
          title,
          diagnosis: String(body.diagnosis || "").trim(),
          keyIndicators: Array.isArray(body.keyIndicators) ? body.keyIndicators : [],
          medications: String(body.medications || "").trim(),
          doctorAdvice: String(body.doctorAdvice || "").trim(),
          notes: String(body.notes || "").trim(),
          rawOcrText: String(body.rawOcrText || "").trim(),
          attachments: Array.isArray(body.attachments) ? body.attachments : []
        };
        const idx = store.records.findIndex((r) => r.id === recId);
        if (idx >= 0) store.records[idx] = recPayload;
        else store.records.unshift(recPayload);
        saveMedicalStore(vault, store);
        sendJson(res, { ok: true, record: recPayload, store });
        return;
      }

      if (pathname === "/api/medical/records" && method === "DELETE") {
        const vault = path.resolve(String(url.searchParams.get("vault") || activeVaultDir));
        const id = String(url.searchParams.get("id") || "").trim();
        const store = loadMedicalStore(vault);
        store.records = store.records.filter((r) => r.id !== id);
        saveMedicalStore(vault, store);
        sendJson(res, { ok: true, store });
        return;
      }

      if (pathname === "/api/medical/upload-ocr" && method === "POST") {
        const rawName = path.basename(String(url.searchParams.get("name") || `MED_${Date.now()}.jpg`));
        const mtimeMs = Number(url.searchParams.get("mtime") || Date.now());
        const tmpDir = path.join(uploadStagingRoot, `med_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`);
        fs.mkdirSync(tmpDir, { recursive: true });
        const tmpFile = path.join(tmpDir, rawName);

        try {
          await new Promise((resolve, reject) => {
            const ws = fs.createWriteStream(tmpFile);
            req.pipe(ws);
            ws.on("finish", resolve);
            ws.on("error", reject);
            req.on("error", reject);
          });
          if (mtimeMs > 946684800000) {
            const sec = Math.floor(mtimeMs / 1000);
            try { fs.utimesSync(tmpFile, sec, sec); } catch {}
          }

          // Run offline Windows Chinese OCR before archiving
          const ocrInfo = runOfflineMedicalOcrAndParse(tmpFile);
          const sha256 = crypto.createHash("sha256").update(fs.readFileSync(tmpFile)).digest("hex");

          const archRes = executeArchive(tmpDir, activeVaultDir, {
            folderLayout: "year-month",
            albumOverride: "家庭病历单据"
          });
          const index = loadVaultIndex(activeVaultDir);
          let relPath = (index.hashes && index.hashes[sha256]) || "";
          if (!relPath && archRes && Array.isArray(archRes.archived) && archRes.archived[0]) {
            relPath = archRes.archived[0].primaryRelPath || "";
          }

          // Persist OCR text onto vault index item as well
          if (relPath) {
            const matched = index.items.find((it) => it.primaryRelPath === relPath);
            if (matched && ocrInfo.rawOcrText && !matched.ocrText) {
              matched.ocrText = ocrInfo.rawOcrText.slice(0, 2500);
              saveVaultIndex(activeVaultDir, index);
            }
          }

          sendJson(res, {
            ok: true,
            relPath,
            rawOcrText: ocrInfo.rawOcrText,
            extracted: ocrInfo.extracted
          });
        } finally {
          fs.rmSync(tmpDir, { recursive: true, force: true });
        }
        return;
      }

      if (pathname === "/api/medical/export-md" && method === "GET") {
        const vault = path.resolve(String(url.searchParams.get("vault") || activeVaultDir));
        const md = generateMedicalMarkdownDossier(loadMedicalStore(vault));
        res.writeHead(200, {
          "Content-Type": "text/markdown; charset=utf-8",
          "Content-Disposition": "attachment; filename*=UTF-8''%E5%AE%B6%E5%BA%AD%E7%97%85%E5%8E%86%E4%B8%8E%E5%81%A5%E5%BA%B7%E6%80%BB%E5%86%8C.md"
        });
        res.end(md);
        return;
      }

      // ==================== AI FAMILY CINEMA & DIRECTOR STUDIO (/cinema) ====================
      if ((pathname === "/cinema" || pathname === "/cinema/") && method === "GET") {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(CINEMA_STUDIO_HTML);
        return;
      }

      if (pathname === "/api/cinema/store" && method === "GET") {
        const vault = path.resolve(String(url.searchParams.get("vault") || activeVaultDir));
        sendJson(res, { ok: true, store: loadCinemaStore(vault) });
        return;
      }

      if (pathname === "/api/cinema/save" && method === "POST") {
        const body = await readJsonBody(req);
        const vault = path.resolve(String(body.vaultDir || activeVaultDir));
        const store = loadCinemaStore(vault);
        const updatedFilm = body.film;
        if (!updatedFilm || !updatedFilm.id) {
          sendJson(res, { ok: false, error: "无效的短片数据" }, 400);
          return;
        }
        const fIdx = store.films.findIndex((f) => f.id === updatedFilm.id);
        if (fIdx >= 0) store.films[fIdx] = updatedFilm;
        else store.films.push(updatedFilm);
        saveCinemaStore(vault, store);
        sendJson(res, { ok: true, store: loadCinemaStore(vault) });
        return;
      }

      if (pathname === "/api/cinema/render" && method === "POST") {
        const body = await readJsonBody(req);
        const vault = path.resolve(String(body.vaultDir || activeVaultDir));
        const filmId = String(body.filmId || "").trim();
        const result = await renderCinemaFilmToMp4(vault, filmId);
        sendJson(res, { ok: true, result, store: loadCinemaStore(vault) });
        return;
      }

      // ==================== 2D ANIME STORY SERIES & WIFE-PHOTO EXPANSION (/api/cinema/anime/*) ====================
      if (pathname === "/api/cinema/anime/store" && method === "GET") {
        const vault = path.resolve(String(url.searchParams.get("vault") || activeVaultDir));
        sendJson(res, { ok: true, store: loadAnimeEpisodesStore(vault) });
        return;
      }

      if (pathname === "/api/cinema/anime/save" && method === "POST") {
        const body = await readJsonBody(req);
        const vault = path.resolve(String(body.vaultDir || activeVaultDir));
        const store = loadAnimeEpisodesStore(vault);
        const updatedEp = body.episode;
        if (!updatedEp || !updatedEp.id) {
          sendJson(res, { ok: false, error: "无效的动漫番剧数据" }, 400);
          return;
        }
        const eIdx = store.episodes.findIndex((e) => e.id === updatedEp.id);
        if (eIdx >= 0) store.episodes[eIdx] = updatedEp;
        else store.episodes.push(updatedEp);
        saveAnimeEpisodesStore(vault, store);
        sendJson(res, { ok: true, store: loadAnimeEpisodesStore(vault) });
        return;
      }

      if (pathname === "/api/cinema/anime/render" && method === "POST") {
        const body = await readJsonBody(req);
        const vault = path.resolve(String(body.vaultDir || activeVaultDir));
        const episodeId = String(body.episodeId || "").trim();
        const result = await renderAnimeEpisodeToMp4(vault, episodeId);
        sendJson(res, { ok: true, result, store: loadAnimeEpisodesStore(vault) });
        return;
      }

      if (pathname === "/api/cinema/anime/expand-wife" && method === "POST") {
        const body = await readJsonBody(req);
        const vault = path.resolve(String(body.vaultDir || activeVaultDir));
        const index = loadVaultIndex(vault);
        const built = buildWifeCoopEpisodeFromVault(vault, index.items || []);
        const store = loadAnimeEpisodesStore(vault);
        let ep2 = store.episodes.find((e) => e.id === "ep2_wife_coop");
        if (!ep2) {
          ep2 = {
            id: "ep2_wife_coop",
            mp4FileName: "02_双人羁绊物语_动漫故事第二季.mp4",
            title: "《双人副本：跨越山海的羁绊物语》",
            accent: "#f472b6"
          };
          store.episodes.push(ep2);
        }
        ep2.status = "ready";
        ep2.seasonLabel = `第二季 · 女主与双人羁绊番剧 (已融合 ${built.matchedCount} 张双视角记忆碎片)`;
        ep2.subtitle = `已从相册智能提取 ${built.sampledCount} 幕关键记忆并编排二次元双人剧情与声优台词`;
        ep2.scenes = built.scenes;
        saveAnimeEpisodesStore(vault, store);

        let renderResult = null;
        if (body.autoRender !== false) {
          renderResult = await renderAnimeEpisodeToMp4(vault, "ep2_wife_coop");
        }
        sendJson(res, {
          ok: true,
          matchedCount: built.matchedCount,
          sampledCount: built.sampledCount,
          renderResult,
          store: loadAnimeEpisodesStore(vault)
        });
        return;
      }

      if (pathname === "/download/LivePair.apk" && (method === "GET" || method === "HEAD")) {
        const apkFile = path.join(PROJECT_ROOT, "dist", "LivePair.apk");
        if (!fs.existsSync(apkFile)) {
          sendJson(res, { ok: false, error: "LivePair.apk 尚未生成，请运行 android-app/build-apk.ps1" }, 404);
          return;
        }
        const st = fs.statSync(apkFile);
        res.writeHead(200, {
          "Content-Type": "application/vnd.android.package-archive",
          "Content-Disposition": 'attachment; filename="LivePair.apk"',
          "Content-Length": st.size,
          "Cache-Control": "no-store"
        });
        if (method === "HEAD") {
          res.end();
        } else {
          fs.createReadStream(apkFile).pipe(res);
        }
        return;
      }

      if (pathname === "/api/info" && method === "GET") {
        const ollama = await detectLocalOllamaVision();
        const disks = getWindowsDiskStats();
        const index = loadVaultIndex(activeVaultDir);
        const apkFile = path.join(PROJECT_ROOT, "dist", "LivePair.apk");
        const apkReady = fs.existsSync(apkFile);
        const adbInfo = await listAdbDevices();
        sendJson(res, {
          ok: true,
          defaultSrc: defaultSrcDir,
          defaultVault: activeVaultDir,
          lanUrls: getLanUrls(port),
          disks,
          ollama,
          apkReady,
          apkSizeBytes: apkReady ? fs.statSync(apkFile).size : 0,
          adb: adbInfo,
          vaultCount: index.items.filter((i) => !i.quarantined).length
        });
        return;
      }

      // ==================== SOLUTION 3: WIRELESS / USB ADB FULL-ALBUM SYNC ====================
      if (pathname === "/api/adb/devices" && method === "GET") {
        const info = await listAdbDevices();
        sendJson(res, { ok: true, ...info });
        return;
      }

      if (pathname === "/api/adb/pair" && method === "POST") {
        const body = await readJsonBody(req);
        const pairRes = await pairWirelessAdb(body.hostPort, body.code);
        sendJson(res, pairRes);
        return;
      }

      if (pathname === "/api/adb/connect" && method === "POST") {
        const body = await readJsonBody(req);
        const connRes = await connectWirelessAdb(body.hostPort);
        sendJson(res, connRes);
        return;
      }

      if (pathname === "/api/adb/scan" && method === "POST") {
        const body = await readJsonBody(req);
        const vault = path.resolve(String(body.vaultDir || activeVaultDir));
        activeVaultDir = vault;
        const scanRes = await scanAdbDeviceAlbums(String(body.serial || "").trim(), vault);
        const { _fullAlbums, ...publicScan } = scanRes;
        sendJson(res, publicScan);
        return;
      }

      if (pathname === "/api/adb/sync-start" && method === "POST") {
        const body = await readJsonBody(req);
        const vault = path.resolve(String(body.vaultDir || activeVaultDir));
        activeVaultDir = vault;
        const jobStatus = await startAdbAlbumPullJob({
          serial: String(body.serial || "").trim(),
          selectedAlbums: Array.isArray(body.selectedAlbums) ? body.selectedAlbums : null,
          vaultDir: vault,
          stagingRoot: uploadStagingRoot,
          folderLayout: body.folderLayout || "year-month"
        });
        sendJson(res, { ok: true, job: jobStatus });
        return;
      }

      if (pathname === "/api/adb/sync-status" && method === "GET") {
        sendJson(res, { ok: true, job: getAdbSyncJobStatus() });
        return;
      }

      if (pathname === "/api/adb/sync-cancel" && method === "POST") {
        sendJson(res, cancelAdbSyncJob());
        return;
      }

      if (pathname === "/api/qr" && method === "GET") {
        const text = url.searchParams.get("text") || `http://127.0.0.1:${port}/mobile`;
        sendJson(res, { ok: true, svg: generateQrSvg(text, 210) });
        return;
      }

      if (pathname === "/api/usb/devices" && method === "GET") {
        const devices = detectConnectedUsbDevices();
        sendJson(res, { ok: true, devices });
        return;
      }

      if (pathname === "/api/usb/sync" && method === "POST") {
        const body = await readJsonBody(req);
        const vault = path.resolve(String(body.vaultDir || activeVaultDir));
        activeVaultDir = vault;
        const devName = String(body.deviceName || "").trim();
        const devPath = String(body.devicePath || "").trim();
        const isMtp = Boolean(body.isMtp);

        if (!devName && !devPath) {
          sendJson(res, { ok: false, error: "请先选择已连接的 USB 设备" }, 400);
          return;
        }

        if (!isMtp && devPath && fs.existsSync(devPath)) {
          // Removable drive with drive letter -> direct lossless archive
          const archiveResult = executeArchive(devPath, vault, { folderLayout: body.folderLayout || "year-month" });
          sendJson(res, { ok: true, mode: "filesystem", pulled: archiveResult.archivedCount, archiveResult });
          return;
        }

        // Windows MTP/PTP USB Phone (iPhone / Android without drive letter)
        const stagingDir = path.join(uploadStagingRoot, `usb_${Date.now().toString(36)}`);
        const { names } = getVaultFileSignatures(vault);
        try {
          const pullRes = pullMediaFromMtpDevice(devName || devPath, stagingDir, Array.from(names));
          const archiveResult = executeArchive(stagingDir, vault, { folderLayout: body.folderLayout || "year-month" });
          sendJson(res, { ok: true, mode: "mtp", pullRes, archiveResult });
        } finally {
          fs.rmSync(stagingDir, { recursive: true, force: true });
        }
        return;
      }

      if (pathname === "/api/fs/list" && method === "GET") {
        const reqPath = (url.searchParams.get("path") || "").trim();
        if (!reqPath) {
          sendJson(res, { ok: true, currentPath: "", parentPath: null, dirs: listWindowsDrives() });
          return;
        }
        const resolved = path.resolve(reqPath);
        if (!fs.existsSync(resolved)) {
          sendJson(res, { ok: true, currentPath: "", parentPath: null, dirs: listWindowsDrives() });
          return;
        }
        const parent = path.dirname(resolved);
        const parentPath = parent === resolved ? "" : parent;
        const entries = fs.readdirSync(resolved, { withFileTypes: true });
        const dirs = entries
          .filter((e) => e.isDirectory() && !e.name.startsWith(".") && !e.name.startsWith("$"))
          .map((e) => ({ name: e.name, path: path.join(resolved, e.name) }))
          .sort((a, b) => a.name.localeCompare(b.name));
        sendJson(res, { ok: true, currentPath: resolved, parentPath, dirs });
        return;
      }

      if (pathname === "/api/scan" && method === "POST") {
        const body = await readJsonBody(req);
        const src = path.resolve(String(body.sourceDir || defaultSrcDir));
        const vault = path.resolve(String(body.vaultDir || activeVaultDir));
        if (!fs.existsSync(src)) {
          sendJson(res, { ok: false, error: `源目录不存在: ${src}` }, 400);
          return;
        }
        const plan = scanAndPlan(src, vault, { folderLayout: body.folderLayout || "year-month" });
        const previewItems = plan.planned.slice(0, 120).map((p, idx) => ({
          idx,
          status: p.status,
          unitType: p.unitType,
          fileName: p.status === "ready" ? p.primary.fileName : p.fileName,
          companionName: p.status === "ready" ? (p.companion ? p.companion.fileName : "") : (p.companionName || ""),
          album: p.status === "ready" ? (p.primary.album || "相机胶卷") : "",
          displayTime: p.captureDate ? p.captureDate.displayTime : "",
          yearMonth: p.captureDate ? p.captureDate.yearMonth : "",
          totalBytes: p.totalBytes || 0
        }));
        sendJson(res, { ok: true, summary: plan.summary, previewItems, totalPlanned: plan.planned.length });
        return;
      }

      if (pathname === "/api/archive" && method === "POST") {
        const body = await readJsonBody(req);
        const src = path.resolve(String(body.sourceDir || defaultSrcDir));
        const vault = path.resolve(String(body.vaultDir || activeVaultDir));
        if (!fs.existsSync(src)) {
          sendJson(res, { ok: false, error: `源目录不存在: ${src}` }, 400);
          return;
        }
        activeVaultDir = vault;
        const result = executeArchive(src, vault, { folderLayout: body.folderLayout || "year-month" });
        sendJson(res, result);
        return;
      }

      if (pathname === "/api/demo-seed" && method === "POST") {
        const body = await readJsonBody(req);
        const vault = path.resolve(String(body.vaultDir || activeVaultDir));
        activeVaultDir = vault;
        createSampleFamilyInbox(defaultSrcDir);
        const archiveResult = executeArchive(defaultSrcDir, vault, { folderLayout: "year-month" });
        sendJson(res, { ok: true, inboxDir: defaultSrcDir, archiveResult });
        return;
      }

      // Re-index existing vault binary EXIF/GPS & refresh 300+ city/landmark + multi-day trip albums without re-uploading!
      if (pathname === "/api/vault/reindex" && method === "POST") {
        const body = await readJsonBody(req);
        const vault = path.resolve(String(body.vaultDir || activeVaultDir));
        activeVaultDir = vault;
        const stats = reindexVaultMetadata(vault);
        sendJson(res, stats);
        return;
      }

      // Purge synthetic demo test fixtures (< 4KB 1x1 test files) while keeping 100% of real phone photos/videos
      if (pathname === "/api/vault/purge-demos" && method === "POST") {
        const body = await readJsonBody(req);
        const vault = path.resolve(String(body.vaultDir || activeVaultDir));
        const index = loadVaultIndex(vault);
        const kept = [];
        let purged = 0;

        for (const it of index.items) {
          const isSyntheticDemo =
            (Number(it.totalBytes || 0) < 4096 && Number(it.width || 0) <= 1 && Number(it.height || 0) <= 1) ||
            /^(IMG_0520|IMG_0521|IMG_2048|PXL_20260214_164510|mmexport1692343800000|护照首页备份_2025|Screenshot_2026-03-05-14-22-10)(_\d+)?$/i.test(String(it.title || ""));

          if (isSyntheticDemo && Number(it.totalBytes || 0) < 8192) {
            purged++;
            for (const rel of [it.primaryRelPath, it.companionRelPath]) {
              if (!rel) continue;
              const abs = path.join(vault, rel);
              if (fs.existsSync(abs)) {
                try { fs.unlinkSync(abs); } catch {}
              }
              for (const [h, hRel] of Object.entries(index.hashes)) {
                if (hRel === rel) delete index.hashes[h];
              }
            }
          } else {
            kept.push(it);
          }
        }

        index.items = rebuildVaultIntelligence(kept);
        syncHardlinkViews(vault, index.items);
        saveVaultIndex(vault, index);
        sendJson(res, { ok: true, purgedCount: purged, remainingCount: index.items.length });
        return;
      }

      // Permanently delete selected items from vault (user-confirmed)
      if (pathname === "/api/curation/delete" && method === "POST") {
        const body = await readJsonBody(req);
        const vault = path.resolve(String(body.vaultDir || activeVaultDir));
        const ids = new Set(Array.isArray(body.ids) ? body.ids : []);
        const index = loadVaultIndex(vault);
        const kept = [];
        let deleted = 0;

        for (const it of index.items) {
          if (ids.has(it.id)) {
            deleted++;
            for (const rel of [it.primaryRelPath, it.companionRelPath]) {
              if (!rel) continue;
              const abs = path.join(vault, rel);
              if (fs.existsSync(abs)) {
                try { fs.unlinkSync(abs); } catch {}
              }
              for (const [h, hRel] of Object.entries(index.hashes)) {
                if (hRel === rel) delete index.hashes[h];
              }
            }
          } else {
            kept.push(it);
          }
        }

        index.items = rebuildVaultIntelligence(kept);
        syncHardlinkViews(vault, index.items);
        saveVaultIndex(vault, index);
        sendJson(res, { ok: true, deletedCount: deleted, remainingCount: index.items.length });
        return;
      }

      // Gallery + AI Multi-Facet Query
      if (pathname === "/api/gallery" && method === "GET") {
        const vault = path.resolve(String(url.searchParams.get("vault") || activeVaultDir));
        const index = loadVaultIndex(vault);
        // Upgrade older v1 items transparently if needed
        if (index.items.length && !index.items[0].aiCategory) {
          index.items = rebuildVaultIntelligence(index.items);
          saveVaultIndex(vault, index);
        }
        const facets = computeVaultFacets(index.items, index.smartAlbums || []);
        const filtered = queryVaultItems(index.items, {
          query: url.searchParams.get("q") || "",
          year: url.searchParams.get("year") || "all",
          unitType: url.searchParams.get("type") || "all",
          album: url.searchParams.get("album") || "all",
          aiCategory: url.searchParams.get("cat") || "all",
          eventAlbum: url.searchParams.get("event") || "all",
          city: url.searchParams.get("city") || "all",
          gear: url.searchParams.get("gear") || "all",
          hideClutterAndBurst: url.searchParams.get("clean") === "1",
          onlyQuarantined: url.searchParams.get("quarantined") === "1"
        });
        sendJson(res, { ok: true, vaultDir: vault, items: filtered, facets });
        return;
      }

      // Save / Delete Dynamic Smart Albums
      if (pathname === "/api/smart-albums" && method === "POST") {
        const body = await readJsonBody(req);
        const vault = path.resolve(String(body.vaultDir || activeVaultDir));
        const index = loadVaultIndex(vault);
        const name = String(body.name || "").trim().slice(0, 40);
        const query = String(body.query || "").trim().slice(0, 160);
        if (!name || !query) {
          sendJson(res, { ok: false, error: "请输入智能相册名称与查询条件" }, 400);
          return;
        }
        index.smartAlbums = index.smartAlbums || [];
        index.smartAlbums.push({ id: "sa_" + Date.now().toString(36), name, query });
        saveVaultIndex(vault, index);
        sendJson(res, { ok: true, smartAlbums: index.smartAlbums });
        return;
      }

      if (pathname === "/api/smart-albums" && method === "DELETE") {
        const vault = path.resolve(String(url.searchParams.get("vault") || activeVaultDir));
        const id = String(url.searchParams.get("id") || "");
        const index = loadVaultIndex(vault);
        index.smartAlbums = (index.smartAlbums || []).filter((s) => s.id !== id);
        saveVaultIndex(vault, index);
        sendJson(res, { ok: true, smartAlbums: index.smartAlbums });
        return;
      }

      // Safe Quarantine / Restore of Clutter & Redundant Burst Shots (never hard-deletes originals!)
      if (pathname === "/api/curation/quarantine" && method === "POST") {
        const body = await readJsonBody(req);
        const vault = path.resolve(String(body.vaultDir || activeVaultDir));
        const ids = Array.isArray(body.ids) ? new Set(body.ids) : null;
        const autoClutter = Boolean(body.autoClutter);
        const index = loadVaultIndex(vault);
        let moved = 0;

        for (const it of index.items) {
          if (it.quarantined) continue;
          const match = ids ? ids.has(it.id) : (autoClutter && (it.curationStatus === "clutter" || it.curationStatus === "burst_extra"));
          if (match) {
            it.quarantined = true;
            moved++;
          }
        }
        syncHardlinkViews(vault, index.items);
        saveVaultIndex(vault, index);
        sendJson(res, { ok: true, quarantinedCount: moved });
        return;
      }

      if (pathname === "/api/curation/restore" && method === "POST") {
        const body = await readJsonBody(req);
        const vault = path.resolve(String(body.vaultDir || activeVaultDir));
        const ids = Array.isArray(body.ids) ? new Set(body.ids) : null;
        const index = loadVaultIndex(vault);
        let restored = 0;
        for (const it of index.items) {
          if (!it.quarantined) continue;
          if (!ids || ids.has(it.id)) {
            it.quarantined = false;
            restored++;
          }
        }
        syncHardlinkViews(vault, index.items);
        saveVaultIndex(vault, index);
        sendJson(res, { ok: true, restoredCount: restored });
        return;
      }

      // Batch Lossless Export of Matched Query Results (including companion .MOV!)
      if (pathname === "/api/export" && method === "POST") {
        const body = await readJsonBody(req);
        const vault = path.resolve(String(body.vaultDir || activeVaultDir));
        const targetDir = path.resolve(String(body.exportDir || path.join(vault, "Exports")));
        const ids = new Set(Array.isArray(body.ids) ? body.ids : []);
        const index = loadVaultIndex(vault);
        fs.mkdirSync(targetDir, { recursive: true });
        let exported = 0;

        for (const it of index.items) {
          if (!ids.has(it.id)) continue;
          const pSrc = path.join(vault, it.primaryRelPath);
          if (fs.existsSync(pSrc)) {
            fs.copyFileSync(pSrc, path.join(targetDir, path.basename(pSrc)));
            exported++;
          }
          if (it.companionRelPath) {
            const cSrc = path.join(vault, it.companionRelPath);
            if (fs.existsSync(cSrc)) {
              fs.copyFileSync(cSrc, path.join(targetDir, path.basename(cSrc)));
            }
          }
        }
        sendJson(res, { ok: true, exported, exportDir: targetDir });
        return;
      }

      // Deep Multimodal Vision + OCR Scan (Local NVIDIA Ollama GPU or BYOK Gemini)
      if (pathname === "/api/ai/deep-scan" && method === "POST") {
        const body = await readJsonBody(req);
        const vault = path.resolve(String(body.vaultDir || activeVaultDir));
        const limit = Math.min(25, Math.max(1, Number(body.limit || 10)));
        const ollama = await detectLocalOllamaVision();
        const provider = ollama.visionModel ? "ollama" : (body.geminiApiKey ? "gemini" : "");

        const index = loadVaultIndex(vault);
        index.items = rebuildVaultIntelligence(index.items);

        let visionCount = 0;
        if (provider) {
          const candidates = index.items.filter(
            (it) => !it.quarantined && !it.aiCaption && (it.ext === ".jpg" || it.ext === ".jpeg" || it.ext === ".png" || it.ext === ".webp")
          ).slice(0, limit);

          for (const it of candidates) {
            const absPath = path.join(vault, it.primaryRelPath);
            if (!fs.existsSync(absPath)) continue;
            const vRes = await runVisionDeepTagging(absPath, {
              provider,
              ollamaModel: ollama.visionModel,
              geminiApiKey: body.geminiApiKey || ""
            });
            it.aiCaption = vRes.caption;
            it.ocrText = vRes.ocrText;
            if (vRes.category) it.aiVisionLockedCategory = vRes.category;
            it.aiTags = Array.from(new Set([...(it.aiTags || []), ...(vRes.tags || [])]));
            visionCount++;
          }
          index.items = rebuildVaultIntelligence(index.items);
        }

        syncHardlinkViews(vault, index.items);
        saveVaultIndex(vault, index);
        sendJson(res, {
          ok: true,
          provider: provider || "offline_metadata_gps_burst",
          model: ollama.visionModel || (body.geminiApiKey ? "gemini-2.5-flash" : "Local EXIF+GPS+Burst Engine"),
          visionAnalyzed: visionCount,
          totalIndexed: index.items.length
        });
        return;
      }

      if (pathname === "/api/media/file" && method === "GET") {
        const vault = path.resolve(String(url.searchParams.get("vault") || activeVaultDir));
        const rel = String(url.searchParams.get("rel") || "");
        const target = path.resolve(vault, rel);
        const relCheck = path.relative(vault, target);
        if (relCheck.startsWith("..") || path.isAbsolute(relCheck) || !fs.existsSync(target)) {
          res.writeHead(404);
          res.end("Not Found");
          return;
        }
        const stat = fs.statSync(target);
        const ext = path.extname(target).toLowerCase();
        streamByteSlice(req, res, target, 0, stat.size, MIME_MAP[ext] || "application/octet-stream");
        return;
      }

      if (pathname === "/api/media/motion" && method === "GET") {
        const vault = path.resolve(String(url.searchParams.get("vault") || activeVaultDir));
        const id = String(url.searchParams.get("id") || "");
        const index = loadVaultIndex(vault);
        const entry = index.items.find((it) => it.id === id && it.isAndroidMotion);
        if (!entry || !entry.motionVideoOffset || !entry.motionVideoLength) {
          res.writeHead(404);
          res.end("Motion clip not found");
          return;
        }
        const target = path.resolve(vault, entry.primaryRelPath);
        if (!fs.existsSync(target)) {
          res.writeHead(404);
          res.end("File missing");
          return;
        }
        streamByteSlice(req, res, target, entry.motionVideoOffset, entry.motionVideoLength, "video/mp4");
        return;
      }

      // Fast Batch Pre-check so full-phone / full-folder network upload skips already-archived files!
      if (pathname === "/api/mobile/precheck" && method === "POST") {
        const body = await readJsonBody(req);
        const files = Array.isArray(body.files) ? body.files : [];
        const { sigs } = getVaultFileSignatures(activeVaultDir);
        const needUploadIndices = [];
        const existsFlags = [];
        let skippedExisting = 0;

        for (let i = 0; i < files.length; i++) {
          const f = files[i] || {};
          const bn = path.basename(String(f.name || "")).toLowerCase();
          const sz = Number(f.size || 0);
          if (bn && sz > 0 && sigs.has(`${bn}::${sz}`)) {
            skippedExisting++;
            existsFlags.push(true);
          } else {
            needUploadIndices.push(i);
            existsFlags.push(false);
          }
        }
        const disks = getWindowsDiskStats();
        const drivePrefix = activeVaultDir.slice(0, 2).toUpperCase();
        const matchedDisk = disks.find((d) => String(d.drive || "").toUpperCase() === drivePrefix);
        sendJson(res, {
          ok: true,
          needUploadIndices,
          existsFlags,
          skippedExisting,
          totalChecked: files.length,
          vaultDir: activeVaultDir,
          vaultFreeGB: matchedDisk ? matchedDisk.freeGB : null
        });
        return;
      }

      // Raw streaming mobile / LAN Wi-Fi original upload (supports multi-GB 4K videos + subfolder albums!)
      if (pathname === "/api/mobile/upload" && method === "POST") {
        const batch = String(url.searchParams.get("batch") || "default").replace(/[^a-zA-Z0-9_-]/g, "");
        const rawName = path.basename(String(url.searchParams.get("name") || `IMG_${Date.now()}.JPG`));
        const album = String(url.searchParams.get("album") || "").replace(/[<>:"/\\|?*\x00-\x1F]/g, "_").trim();
        const mtimeMs = Number(url.searchParams.get("mtime") || Date.now());
        const batchDir = album
          ? path.join(uploadStagingRoot, batch, album)
          : path.join(uploadStagingRoot, batch);
        fs.mkdirSync(batchDir, { recursive: true });
        const destFile = path.join(batchDir, rawName);

        await new Promise((resolve, reject) => {
          const ws = fs.createWriteStream(destFile);
          req.pipe(ws);
          ws.on("finish", resolve);
          ws.on("error", reject);
          req.on("error", reject);
        });

        if (mtimeMs > 946684800000) {
          const sec = Math.floor(mtimeMs / 1000);
          try {
            fs.utimesSync(destFile, sec, sec);
          } catch {
            // Ignore
          }
        }
        sendJson(res, { ok: true });
        return;
      }

      if (pathname === "/api/mobile/commit" && method === "POST") {
        const batch = String(url.searchParams.get("batch") || "default").replace(/[^a-zA-Z0-9_-]/g, "");
        const batchDir = path.join(uploadStagingRoot, batch);
        if (!fs.existsSync(batchDir)) {
          sendJson(res, { ok: true, archivedCount: 0, summary: { livePhotoPairs: 0, duplicatesSkipped: 0 } });
          return;
        }
        const result = executeArchive(batchDir, activeVaultDir, { folderLayout: "year-month" });
        fs.rmSync(batchDir, { recursive: true, force: true });
        sendJson(res, result);
        return;
      }

      // Dedicated 1-Request Endpoint for iOS Shortcuts ("免勾选全自动全量/增量同步原片 + 自定义相册名")
      if (pathname === "/api/sync/push" && method === "POST") {
        const rawHeaderName = req.headers["x-filename"] ? decodeURIComponent(String(req.headers["x-filename"])) : "";
        const fileName = path.basename(rawHeaderName || url.searchParams.get("name") || `IOS_${Date.now()}.HEIC`);
        const albumHeader = req.headers["x-album-name"] ? decodeURIComponent(String(req.headers["x-album-name"])) : "";
        const album = (albumHeader || url.searchParams.get("album") || "iPhone 快捷同步").trim();
        const isFav = req.headers["x-is-favorite"] === "1" || url.searchParams.get("fav") === "1";

        const pushBatchDir = path.join(uploadStagingRoot, `shortcut_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`);
        fs.mkdirSync(pushBatchDir, { recursive: true });
        const destFile = path.join(pushBatchDir, fileName);

        try {
          await new Promise((resolve, reject) => {
            const ws = fs.createWriteStream(destFile);
            req.pipe(ws);
            ws.on("finish", resolve);
            ws.on("error", reject);
            req.on("error", reject);
          });
          const result = executeArchive(pushBatchDir, activeVaultDir, {
            folderLayout: "year-month",
            albumOverride: album,
            isFavorite: isFav
          });
          sendJson(res, result);
        } finally {
          fs.rmSync(pushBatchDir, { recursive: true, force: true });
        }
        return;
      }

      sendJson(res, { ok: false, error: "Not Found" }, 404);
    } catch (err) {
      sendJson(res, { ok: false, error: err && err.message ? err.message : String(err) }, 500);
    }
  });

  return server;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const portArgIdx = process.argv.indexOf("--port");
  const port = portArgIdx >= 0 && process.argv[portArgIdx + 1] ? Number(process.argv[portArgIdx + 1]) : 4570;
  const shouldOpen = process.argv.includes("--open");

  const srv = createLivePairServer({ port });
  srv.listen(port, "0.0.0.0", () => {
    const localUrl = `http://127.0.0.1:${port}`;
    console.log(`\n✨ LivePair Studio v2.0 (AI + Lossless Full Sync) is running!`);
    console.log(`   Desktop Studio : ${localUrl}`);
    for (const lan of getLanUrls(port)) {
      console.log(`   Phone Wi-Fi    : ${lan}`);
    }
    if (shouldOpen && process.platform === "win32") {
      exec(`start "" "${localUrl}"`);
    }
  });
}
