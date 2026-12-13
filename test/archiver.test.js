import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { createSampleFamilyInbox, buildJpegWithExifAndXmp } from "../src/demo-fixtures.js";
import { scanAndPlan, executeArchive, loadVaultIndex } from "../src/archiver.js";
import { generateQrSvg } from "../src/qrcode.js";
import { DESKTOP_HTML, MOBILE_UPLOAD_HTML } from "../src/ui.js";
import { createLivePairServer } from "../src/server.js";

test("UI embedded client scripts have valid JavaScript syntax", () => {
  for (const [name, html] of [["DESKTOP_HTML", DESKTOP_HTML], ["MOBILE_UPLOAD_HTML", MOBILE_UPLOAD_HTML]]) {
    const match = html.match(/<script>([\s\S]*?)<\/script>/);
    assert.ok(match, `${name} must contain a <script> block`);
    assert.doesNotThrow(() => new Function(match[1]), `${name} inline script must parse cleanly`);
  }
});

test("LivePair v2.0 end-to-end: GPS city recognition, burst folding, NTFS hardlink albums, precheck & Shortcuts sync", async () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "livepair-v2-test-"));
  const inboxDir = path.join(tmpRoot, "inbox");
  const vaultDir = path.join(tmpRoot, "vault");
  const exportDir = path.join(tmpRoot, "exported");

  try {
    const seeded = createSampleFamilyInbox(inboxDir);
    assert.equal(seeded.createdFiles, 11);

    // 1. Dry-run scan check on 11 cross-ecosystem files
    const plan = scanAndPlan(inboxDir, vaultDir, { folderLayout: "year-month" });
    assert.equal(plan.summary.scannedFiles, 11);
    assert.equal(plan.summary.livePhotoPairs, 2, "Should pair both JPG+MOV and HEIC+MOV Live Photos");
    assert.equal(plan.summary.motionPhotos, 1, "Should detect Android Motion Photo embedded MP4");
    assert.equal(plan.summary.standardPhotos, 4, "Should detect burst sibling, WeChat photo, passport doc, and screenshot");
    assert.equal(plan.summary.duplicatesSkipped, 1, "Should skip duplicate Live Photo pair in 101APPLE");
    assert.equal(plan.summary.readyUnits, 7);
    assert.deepEqual(plan.summary.byYear, { "2023": 1, "2024": 2, "2025": 2, "2026": 2 });
    assert.deepEqual(plan.summary.byAlbum, {
      "相机胶卷": 4,
      "家庭证件": 1,
      "微信相册": 1,
      "屏幕截图": 1
    });

    // 2. Execute lossless archive + NTFS hardlink generation + AI intelligence
    const res1 = executeArchive(inboxDir, vaultDir, { folderLayout: "year-month" });
    assert.equal(res1.archivedCount, 7);
    assert.equal(res1.totalVaultItems, 7);

    // Verify canonical year/month lossless originals
    const tokyoHeic = path.join(vaultDir, "2025", "2025-10", "IMG_2048.HEIC");
    const tokyoMov = path.join(vaultDir, "2025", "2025-10", "IMG_2048.MOV");
    assert.equal(fs.existsSync(tokyoHeic), true);
    assert.equal(fs.existsSync(tokyoMov), true);
    assert.equal(fs.existsSync(path.join(vaultDir, "2024", "2024-05", "IMG_0520.JPG")), true);
    assert.equal(fs.existsSync(path.join(vaultDir, "2024", "2024-05", "IMG_0521.JPG")), true);

    // Verify NTFS Hardlink multi-views (Albums / Categories / Events)
    const docHardlink = path.join(vaultDir, "Albums", "家庭证件", "2025-06_护照首页备份_2025.jpg");
    const catDocHardlink = path.join(vaultDir, "Categories", "证件票据与资料", "2025-06_护照首页备份_2025.jpg");
    const eventTokyoHeic = path.join(vaultDir, "Events", "2025-10 东京足迹", "2025-10_IMG_2048.HEIC");
    const eventTokyoMov = path.join(vaultDir, "Events", "2025-10 东京足迹", "2025-10_IMG_2048.MOV");
    assert.equal(fs.existsSync(docHardlink), true, "Phone album NTFS hardlink should exist");
    assert.equal(fs.existsSync(catDocHardlink), true, "AI category NTFS hardlink should exist");
    assert.equal(fs.existsSync(eventTokyoHeic), true, "Event album HEIC hardlink should exist");
    assert.equal(fs.existsSync(eventTokyoMov), true, "Event album companion MOV hardlink should exist");

    if (process.platform === "win32") {
      // Confirm true NTFS hardlink (nlink >= 2 -> zero extra disk bytes!)
      const stOrig = fs.statSync(tokyoHeic);
      assert.equal(stOrig.nlink >= 2, true, "Canonical file should share NTFS inode links (0 extra disk space)");
    }

    // Verify AI metadata in vault index (GPS Tokyo city, burst best vs burst_extra, clutter screenshot)
    const idx = loadVaultIndex(vaultDir);
    const tokyoItem = idx.items.find((i) => i.title === "IMG_2048");
    assert.equal(tokyoItem.locationCity, "东京");
    assert.equal(tokyoItem.eventAlbum, "2025-10 东京足迹");

    const burstBest = idx.items.find((i) => i.title === "IMG_0520");
    const burstExtra = idx.items.find((i) => i.title === "IMG_0521");
    assert.equal(burstBest.isBurstBest, true);
    assert.equal(burstBest.burstSize, 2);
    assert.equal(burstExtra.curationStatus, "burst_extra");

    const screenItem = idx.items.find((i) => i.title.startsWith("Screenshot_"));
    assert.equal(screenItem.aiCategory, "screenshots_clutter");
    assert.equal(screenItem.curationStatus, "clutter");

    // 3. Idempotent re-run must skip 100% as SHA-256 duplicates
    const res2 = executeArchive(inboxDir, vaultDir, { folderLayout: "year-month" });
    assert.equal(res2.archivedCount, 0);
    assert.equal(res2.summary.duplicatesSkipped, 8);

    // 4. Offline SVG QR generation
    const svg = generateQrSvg("http://192.168.1.88:4570/mobile", 210);
    assert.equal(svg.startsWith("<svg"), true);

    // 5. HTTP Server v2 API suite: info/disks, NL search, clean mode, precheck, iOS Shortcuts push, quarantine & export
    const srv = createLivePairServer({ port: 0, vaultDir, srcDir: inboxDir });
    await new Promise((resolve) => srv.listen(0, "127.0.0.1", resolve));
    const port = srv.address().port;
    const base = `http://127.0.0.1:${port}`;

    try {
      // 5a. /api/info returns Windows disks, ADB status & vault count
      const infoJson = await (await fetch(`${base}/api/info`)).json();
      assert.equal(infoJson.ok, true);
      assert.equal(infoJson.vaultCount, 7);
      assert.equal(Array.isArray(infoJson.disks) && infoJson.disks.length >= 1, true);
      assert.equal(typeof infoJson.adb, "object");

      // 5a-2. /api/adb/devices and /api/adb/sync-status endpoints respond cleanly
      const adbDevRes = await (await fetch(`${base}/api/adb/devices`)).json();
      assert.equal(adbDevRes.ok, true);
      assert.equal(Array.isArray(adbDevRes.devices), true);
      const adbJobRes = await (await fetch(`${base}/api/adb/sync-status`)).json();
      assert.equal(adbJobRes.ok, true);
      assert.equal(adbJobRes.job.status, "idle");

      // 5a-3. /download/LivePair.apk serves the compiled & signed native Android client
      assert.equal(infoJson.apkReady, true, "Compiled dist/LivePair.apk must be detected by /api/info");
      const apkRes = await fetch(`${base}/download/LivePair.apk`);
      assert.equal(apkRes.status, 200);
      assert.equal(apkRes.headers.get("content-type"), "application/vnd.android.package-archive");
      const apkBuf = Buffer.from(await apkRes.arrayBuffer());
      assert.equal(apkBuf.toString("ascii", 0, 2), "PK", "Served APK must be a valid ZIP/APK archive");
      assert.equal(apkBuf.length > 20000, true);

      // 5b. Natural-language AI Search ("2025 东京", "老婆 实况 -截图", "证件") + Clean Mode
      const qTokyo = await (await fetch(`${base}/api/gallery?q=${encodeURIComponent("2025 东京")}`)).json();
      assert.equal(qTokyo.items.length, 1);
      assert.equal(qTokyo.items[0].title, "IMG_2048");

      const qDocs = await (await fetch(`${base}/api/gallery?q=${encodeURIComponent("证件")}`)).json();
      assert.equal(qDocs.items.length, 1);
      assert.equal(qDocs.items[0].album, "家庭证件");

      // Clean mode hides 1 screenshot + 1 burst_extra => 7 - 2 = 5 clean featured/normal items!
      const qClean = await (await fetch(`${base}/api/gallery?clean=1`)).json();
      assert.equal(qClean.items.length, 5);

      // 5c. /api/scan returns file-level previewItems before archiving
      const scanRes = await (await fetch(`${base}/api/scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceDir: inboxDir, vaultDir })
      })).json();
      assert.equal(scanRes.ok, true);
      assert.equal(Array.isArray(scanRes.previewItems) && scanRes.previewItems.length === 8, true);

      // 5d. Network Pre-check (/api/mobile/precheck) returns existsFlags & vault disk info
      const existingSize = fs.statSync(tokyoHeic).size;
      const preRes = await (await fetch(`${base}/api/mobile/precheck`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          files: [
            { name: "IMG_2048.HEIC", size: existingSize },
            { name: "BRAND_NEW_4K.MOV", size: 999999 }
          ]
        })
      })).json();
      assert.equal(preRes.skippedExisting, 1);
      assert.deepEqual(preRes.needUploadIndices, [1]);
      assert.deepEqual(preRes.existsFlags, [true, false]);
      assert.equal(typeof preRes.vaultDir, "string");

      // 5d. iOS Shortcuts Zero-Selection Auto-Push (/api/sync/push) with custom album & favorite flag
      const honeymoonJpg = buildJpegWithExifAndXmp({
        dateStr: "2025:11:11 17:30:00",
        make: "Apple",
        model: "iPhone 16 Pro",
        gps: { lat: 35.0116, lng: 135.7681 } // Kyoto!
      });
      const pushRes = await (await fetch(`${base}/api/sync/push`, {
        method: "POST",
        headers: {
          "X-Filename": encodeURIComponent("IMG_9901.JPG"),
          "X-Album-Name": encodeURIComponent("京都蜜月相册"),
          "X-Is-Favorite": "1"
        },
        body: honeymoonJpg
      })).json();
      assert.equal(pushRes.ok, true);
      assert.equal(pushRes.archivedCount, 1);
      assert.equal(
        fs.existsSync(path.join(vaultDir, "Albums", "京都蜜月相册", "2025-11_IMG_9901.JPG")),
        true,
        "iOS Shortcuts custom album hardlink must be created automatically"
      );

      // 5e. Dynamic Smart Album save & batch lossless export (including companion .MOV)
      const saRes = await (await fetch(`${base}/api/smart-albums`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "日本旅行集", query: "2025 旅行" })
      })).json();
      assert.equal(saRes.smartAlbums.length, 1);

      const expRes = await (await fetch(`${base}/api/export`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ exportDir, ids: [tokyoItem.id] })
      })).json();
      assert.equal(expRes.exported, 1);
      assert.equal(fs.existsSync(path.join(exportDir, "IMG_2048.HEIC")), true);
      assert.equal(fs.existsSync(path.join(exportDir, "IMG_2048.MOV")), true, "Export must include companion Live Photo .MOV");

      // 5f. Safe Auto-Quarantine of Clutter & Burst Extra + Full Restore
      const quarRes = await (await fetch(`${base}/api/curation/quarantine`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ autoClutter: true })
      })).json();
      assert.equal(quarRes.quarantinedCount, 2);

      const restRes = await (await fetch(`${base}/api/curation/restore`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({})
      })).json();
      assert.equal(restRes.restoredCount, 2);

      // 5g. Android Motion Photo embedded MP4 byte-slice streaming still works
      const allGal = await (await fetch(`${base}/api/gallery`)).json();
      const motionItem = allGal.items.find((it) => it.unitType === "motion_photo");
      const clipRes = await fetch(`${base}/api/media/motion?id=${motionItem.id}`);
      assert.equal(clipRes.status, 200);
      const clipBuf = Buffer.from(await clipRes.arrayBuffer());
      assert.equal(clipBuf.toString("ascii", 4, 8), "ftyp");

      // 5h. Upload a >16KB simulated real phone photo, run /api/vault/purge-demos, verify real photo is preserved & tiny demos removed!
      const realPhonePayload = Buffer.concat([honeymoonJpg, Buffer.alloc(20000, 0x55)]);
      await fetch(`${base}/api/sync/push`, {
        method: "POST",
        headers: {
          "X-Filename": encodeURIComponent("VIVO_REAL_PHOTO_2026.JPG"),
          "X-Album-Name": encodeURIComponent("相机胶卷")
        },
        body: realPhonePayload
      });
      const purgeRes = await (await fetch(`${base}/api/vault/purge-demos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({})
      })).json();
      assert.equal(purgeRes.ok, true);
      assert.equal(purgeRes.purgedCount >= 7, true);
      assert.equal(purgeRes.remainingCount, 1, "Real >16KB phone photo must remain untouched after demo purge");
    } finally {
      await new Promise((resolve) => srv.close(resolve));
    }
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});
