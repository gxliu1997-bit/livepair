import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { exec } from "node:child_process";
import { scanAndPlan, executeArchive, loadVaultIndex } from "./archiver.js";
import { generateQrSvg } from "./qrcode.js";
import { createSampleFamilyInbox } from "./demo-fixtures.js";
import { DESKTOP_HTML, MOBILE_UPLOAD_HTML } from "./ui.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "..");

const MIME_MAP = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".heic": "image/heic",
  ".heif": "image/heif",
  ".mov": "video/quicktime",
  ".mp4": "video/mp4",
  ".m4v": "video/mp4"
};

function getLanUrls(port) {
  const nets = os.networkInterfaces();
  const urls = [];
  for (const list of Object.values(nets)) {
    for (const iface of list || []) {
      if (iface.family === "IPv4" && !iface.internal) {
        urls.push(`http://${iface.address}:${port}/mobile`);
      }
    }
  }
  if (!urls.length) urls.push(`http://127.0.0.1:${port}/mobile`);
  return urls;
}

function listWindowsDrives() {
  if (process.platform !== "win32") return [{ name: "/", path: "/" }];
  const drives = [];
  for (let code = 67; code <= 90; code++) {
    const letter = String.fromCharCode(code);
    const root = `${letter}:\\`;
    if (fs.existsSync(root)) {
      drives.push({ name: `${letter}:\\ 本地磁盘`, path: root });
    }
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
      if (len > 5 * 1024 * 1024) {
        reject(new Error("Payload too large"));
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

      if (pathname === "/api/info" && method === "GET") {
        sendJson(res, {
          ok: true,
          defaultSrc: defaultSrcDir,
          defaultVault: activeVaultDir,
          lanUrls: getLanUrls(port)
        });
        return;
      }

      if (pathname === "/api/qr" && method === "GET") {
        const text = url.searchParams.get("text") || `http://127.0.0.1:${port}/mobile`;
        sendJson(res, { ok: true, svg: generateQrSvg(text, 210) });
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
        sendJson(res, { ok: true, summary: plan.summary });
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

      if (pathname === "/api/gallery" && method === "GET") {
        const vault = path.resolve(String(url.searchParams.get("vault") || activeVaultDir));
        const index = loadVaultIndex(vault);
        sendJson(res, { ok: true, vaultDir: vault, items: index.items });
        return;
      }

      if (pathname === "/api/media/file" && method === "GET") {
        const vault = path.resolve(String(url.searchParams.get("vault") || activeVaultDir));
        const rel = String(url.searchParams.get("rel") || "");
        const target = path.resolve(vault, rel);
        // Prevent path traversal outside vaultDir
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

      // Raw streaming mobile Wi-Fi original upload
      if (pathname === "/api/mobile/upload" && method === "POST") {
        const batch = String(url.searchParams.get("batch") || "default").replace(/[^a-zA-Z0-9_-]/g, "");
        const rawName = path.basename(String(url.searchParams.get("name") || `IMG_${Date.now()}.JPG`));
        const mtimeMs = Number(url.searchParams.get("mtime") || Date.now());
        const batchDir = path.join(uploadStagingRoot, batch);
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
          sendJson(res, { ok: false, error: "上传批次不存在" }, 400);
          return;
        }
        const result = executeArchive(batchDir, activeVaultDir, { folderLayout: "year-month" });
        fs.rmSync(batchDir, { recursive: true, force: true });
        sendJson(res, result);
        return;
      }

      sendJson(res, { ok: false, error: "Not Found" }, 404);
    } catch (err) {
      sendJson(res, { ok: false, error: err && err.message ? err.message : String(err) }, 500);
    }
  });

  return server;
}

// Run directly if invoked as main entrypoint
const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const portArgIdx = process.argv.indexOf("--port");
  const port = portArgIdx >= 0 && process.argv[portArgIdx + 1] ? Number(process.argv[portArgIdx + 1]) : 4570;
  const shouldOpen = process.argv.includes("--open");

  const srv = createLivePairServer({ port });
  srv.listen(port, "0.0.0.0", () => {
    const localUrl = `http://127.0.0.1:${port}`;
    console.log(`\n✨ LivePair Studio is running!`);
    console.log(`   Desktop Studio : ${localUrl}`);
    for (const lan of getLanUrls(port)) {
      console.log(`   Phone Wi-Fi    : ${lan}`);
    }
    if (shouldOpen && process.platform === "win32") {
      exec(`start "" "${localUrl}"`);
    }
  });
}
