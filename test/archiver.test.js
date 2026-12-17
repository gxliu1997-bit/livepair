import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { createSampleFamilyInbox, buildJpegWithExifAndXmp } from "../src/demo-fixtures.js";
import { scanAndPlan, executeArchive, loadVaultIndex } from "../src/archiver.js";
import { generateQrSvg } from "../src/qrcode.js";
import { DESKTOP_HTML, MOBILE_UPLOAD_HTML } from "../src/ui.js";
import { MEDICAL_HUB_HTML } from "../src/medical-ui.js";
import { CINEMA_STUDIO_HTML } from "../src/cinema-ui.js";
import { synthesizeAmbientPianoWav } from "../src/cinema-studio.js";
import { createLivePairServer } from "../src/server.js";
import { resolveLocationDetails } from "../src/china-world-gazetteer.js";
import { rebuildVaultIntelligence } from "../src/ai-engine.js";

test("Gazetteer & AI Trip Intelligence: 300+ landmarks, multi-day cross-month trips, DSLR ±3h GPS interpolation & (1) clone folding", () => {
  // 1. Scenic landmarks resolve with province/country hierarchy
  assert.equal(resolveLocationDetails({ lat: 23.6946, lng: 117.473 }).city, "漳州·东山岛");
  assert.equal(resolveLocationDetails({ lat: 23.6946, lng: 117.473 }).region, "福建");
  assert.equal(resolveLocationDetails({ lat: 25.2846, lng: 107.7473 }).city, "荔波·小七孔");
  assert.equal(resolveLocationDetails({ lat: 30.33, lng: 101.46 }).city, "甘孜·塔公草原(墨石公园)");
  assert.equal(resolveLocationDetails({ lat: 40.387, lng: 116.666 }).city, "北京·慕田峪长城(怀柔)");

  // 2. Multi-day cross-month trip + Canon DSLR companion GPS interpolation + (1) clone folding
  const items = [];
  // 12 Home-city Chengdu photos
  for (let k = 0; k < 12; k++) {
    items.push({
      id: `home_${k}`,
      unitType: "photo",
      title: `IMG_HOME_${k}`,
      ext: ".jpg",
      year: "2025",
      yearMonth: "2025-01",
      isoDate: "2025-01-10",
      displayTime: "2025-01-10 12:00:00",
      timestampMs: 1736481600000 + k * 600000,
      make: "vivo",
      model: "vivo X200 Pro",
      gps: { lat: 30.54, lng: 104.08 },
      totalBytes: 3500000
    });
  }
  // Multi-day Guizhou trip crossing Jan 31 -> Feb 1, plus a Canon 5D4 no-GPS photo 20 mins later, plus a stripped (1) clone!
  const tJan31 = new Date(2025, 0, 31, 14, 0, 0).getTime();
  const tFeb01 = new Date(2025, 1, 1, 11, 0, 0).getTime();
  items.push(
    {
      id: "gz_1",
      unitType: "photo",
      title: "IMG_6354",
      ext: ".heic",
      year: "2025",
      yearMonth: "2025-01",
      isoDate: "2025-01-31",
      displayTime: "2025-01-31 14:00:00",
      timestampMs: tJan31,
      make: "Apple",
      model: "iPhone 15 Pro",
      gps: { lat: 25.9403, lng: 105.6725 }, // 黄果树瀑布
      totalBytes: 2400000
    },
    {
      id: "gz_1_clone",
      unitType: "photo",
      title: "IMG_6354(1)",
      ext: ".jpg",
      year: "2025",
      yearMonth: "2025-01",
      isoDate: "2025-01-31",
      displayTime: "2025-01-31 14:00:00",
      timestampMs: tJan31,
      make: "",
      model: "",
      gps: null,
      totalBytes: 280000
    },
    {
      id: "gz_dslr",
      unitType: "photo",
      title: "IMG_8899",
      ext: ".jpg",
      year: "2025",
      yearMonth: "2025-02",
      isoDate: "2025-02-01",
      displayTime: "2025-02-01 11:20:00",
      timestampMs: tFeb01 + 20 * 60000,
      make: "Canon",
      model: "Canon EOS 5D Mark IV",
      gps: null, // DSLR lacks GPS -> should interpolate from 荔波·小七孔!
      totalBytes: 9200000
    },
    {
      id: "gz_2",
      unitType: "photo",
      title: "IMG_6369",
      ext: ".heic",
      year: "2025",
      yearMonth: "2025-02",
      isoDate: "2025-02-01",
      displayTime: "2025-02-01 11:00:00",
      timestampMs: tFeb01,
      make: "Apple",
      model: "iPhone 15 Pro",
      gps: { lat: 25.2656, lng: 107.6823 }, // 荔波·小七孔
      totalBytes: 2600000
    }
  );

  const enriched = rebuildVaultIntelligence(items);
  const dslr = enriched.find((i) => i.id === "gz_dslr");
  assert.equal(dslr.deviceFamily, "Canon 佳能单反");
  assert.equal(dslr.locationCity, "荔波·小七孔", "Canon DSLR photo within ±3h must inherit companion trip GPS city");
  assert.equal(dslr.locationInferred, true);
  assert.equal(dslr.eventAlbum.includes("贵州(") && dslr.eventAlbum.endsWith(")之旅"), true);

  const origHeic = enriched.find((i) => i.id === "gz_1");
  const strippedClone = enriched.find((i) => i.id === "gz_1_clone");
  assert.equal(origHeic.isBurstBest, true, "True HEIC original must beat stripped (1).jpg clone");
  assert.equal(strippedClone.curationStatus, "burst_extra", "Stripped (1).jpg clone must fold into burst_extra");
});

test("UI embedded client scripts have valid JavaScript syntax", () => {
  for (const [name, html] of [
    ["DESKTOP_HTML", DESKTOP_HTML],
    ["MOBILE_UPLOAD_HTML", MOBILE_UPLOAD_HTML],
    ["MEDICAL_HUB_HTML", MEDICAL_HUB_HTML],
    ["CINEMA_STUDIO_HTML", CINEMA_STUDIO_HTML]
  ]) {
    const match = html.match(/<script>([\s\S]*?)<\/script>/);
    assert.ok(match, `${name} must contain a <script> block`);
    assert.doesNotThrow(() => new Function(match[1]), `${name} inline script must parse cleanly`);
  }
});

test("Stereo Piano WAV synthesizer produces valid 44.1kHz 16-bit PCM WAV", () => {
  const wavTmp = path.join(os.tmpdir(), `piano_test_${Date.now()}.wav`);
  try {
    synthesizeAmbientPianoWav(wavTmp, 2.5, "lullaby");
    const buf = fs.readFileSync(wavTmp);
    assert.equal(buf.toString("ascii", 0, 4), "RIFF");
    assert.equal(buf.toString("ascii", 8, 12), "WAVE");
    assert.equal(buf.length > 44100 * 4 * 2, true);
  } finally {
    fs.rmSync(wavTmp, { force: true });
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

      // 5i. Family Medical Hub (/medical & /api/medical/*) + AI Cinema Studio (/cinema & /api/cinema/*)
      const medPage = await fetch(`${base}/medical`);
      assert.equal(medPage.status, 200);
      const cinPage = await fetch(`${base}/cinema`);
      assert.equal(cinPage.status, 200);

      const volCreate = await (await fetch(`${base}/api/medical/volumes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          member: "本人",
          status: "定期复查",
          title: "测试专科分册",
          summary: "分册脉络测试"
        })
      })).json();
      assert.equal(volCreate.ok, true);
      assert.equal(volCreate.store.volumes.length, 1);

      const recCreate = await (await fetch(`${base}/api/medical/records`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          member: "本人",
          volumeId: volCreate.volume.id,
          visitDate: "2026-11-26",
          recordType: "lab_test",
          hospital: "四川大学华西医院",
          department: "甲状腺外科",
          title: "术后复查检验",
          diagnosis: "恢复良好",
          keyIndicators: [{ name: "TSH", value: "0.014", unit: "mIU/L", flag: "low" }]
        })
      })).json();
      assert.equal(recCreate.ok, true);
      assert.equal(recCreate.store.records.length, 1);
      assert.equal(fs.existsSync(path.join(vaultDir, "MedicalRecords", "家庭病历与健康总册.md")), true);

      const mdExport = await fetch(`${base}/api/medical/export-md`);
      assert.equal(mdExport.status, 200);
      const mdText = await mdExport.text();
      assert.equal(mdText.includes("测试专科分册"), true);

      const cinStore = await (await fetch(`${base}/api/cinema/store`)).json();
      assert.equal(cinStore.ok, true);
      assert.equal(cinStore.store.films.length, 3);

      // 5j. 2D Anime Story Series & Wife-Photo Expansion (/api/cinema/anime/*)
      const animeStore = await (await fetch(`${base}/api/cinema/anime/store`)).json();
      assert.equal(animeStore.ok, true);
      assert.equal(animeStore.store.episodes.length, 2);

      // Simulate importing a wife iPhone photo (>120KB) and expanding Season 2 script
      const wifeIphonePayload = Buffer.concat([honeymoonJpg, Buffer.alloc(130000, 0x66)]);
      await fetch(`${base}/api/sync/push`, {
        method: "POST",
        headers: {
          "X-Filename": encodeURIComponent("WIFE_IPHONE_COUPLE_01.JPG"),
          "X-Album-Name": encodeURIComponent("老婆iPhone相册")
        },
        body: wifeIphonePayload
      });

      const expandRes = await (await fetch(`${base}/api/cinema/anime/expand-wife`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ autoRender: false })
      })).json();
      assert.equal(expandRes.ok, true);
      assert.equal(expandRes.matchedCount >= 1, true);
      const ep2 = expandRes.store.episodes.find((e) => e.id === "ep2_wife_coop");
      assert.equal(ep2.status, "ready");
      assert.equal(ep2.scenes.length >= 3, true);
    } finally {
      await new Promise((resolve) => srv.close(resolve));
    }
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});
