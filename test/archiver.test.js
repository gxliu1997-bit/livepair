import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { createSampleFamilyInbox } from "../src/demo-fixtures.js";
import { scanAndPlan, executeArchive } from "../src/archiver.js";
import { generateQrSvg } from "../src/qrcode.js";
import { createLivePairServer } from "../src/server.js";

test("LivePair end-to-end: HEIC+MOV Live Photo pairing, Android Motion Photo offset, WeChat epoch & SHA-256 dedup", async () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "livepair-test-"));
  const inboxDir = path.join(tmpRoot, "inbox");
  const vaultDir = path.join(tmpRoot, "vault");

  try {
    createSampleFamilyInbox(inboxDir);

    // 1. Dry-run scan check
    const plan = scanAndPlan(inboxDir, vaultDir, { folderLayout: "year-month" });
    assert.equal(plan.summary.scannedFiles, 8);
    assert.equal(plan.summary.livePhotoPairs, 2, "Should pair both JPG+MOV and HEIC+MOV Live Photos");
    assert.equal(plan.summary.motionPhotos, 1, "Should detect Android Motion Photo embedded MP4");
    assert.equal(plan.summary.standardPhotos, 1, "Should detect WeChat mmexport photo");
    assert.equal(plan.summary.duplicatesSkipped, 1, "Should skip duplicate Live Photo pair in 101APPLE");
    assert.deepEqual(plan.summary.byYear, { "2023": 1, "2024": 1, "2025": 1, "2026": 1 });

    // 2. Execute lossless archive
    const res1 = executeArchive(inboxDir, vaultDir, { folderLayout: "year-month" });
    assert.equal(res1.archivedCount, 4);
    assert.equal(res1.totalVaultItems, 4);

    // Verify exact year/month directory structure & atomic pairing
    assert.equal(fs.existsSync(path.join(vaultDir, "2024", "2024-05", "IMG_0520.JPG")), true);
    assert.equal(fs.existsSync(path.join(vaultDir, "2024", "2024-05", "IMG_0520.MOV")), true);
    assert.equal(fs.existsSync(path.join(vaultDir, "2025", "2025-10", "IMG_2048.HEIC")), true);
    assert.equal(fs.existsSync(path.join(vaultDir, "2025", "2025-10", "IMG_2048.MOV")), true);
    assert.equal(fs.existsSync(path.join(vaultDir, "2026", "2026-02", "PXL_20260214_164510.jpg")), true);
    assert.equal(fs.existsSync(path.join(vaultDir, "2023", "2023-08")), true);

    // 3. Re-running archive on same source must skip 100% as duplicates (idempotent!)
    const res2 = executeArchive(inboxDir, vaultDir, { folderLayout: "year-month" });
    assert.equal(res2.archivedCount, 0);
    assert.equal(res2.summary.duplicatesSkipped, 5);

    // 4. Offline SVG QR code generation
    const svg = generateQrSvg("http://192.168.1.88:4570/mobile", 196);
    assert.equal(svg.startsWith("<svg"), true);
    assert.equal(svg.includes("<path"), true);

    // 5. HTTP Server API & Android Motion Photo embedded MP4 byte-slice streaming
    const srv = createLivePairServer({ port: 0, vaultDir, srcDir: inboxDir });
    await new Promise((resolve) => srv.listen(0, "127.0.0.1", resolve));
    const port = srv.address().port;

    try {
      const galRes = await fetch(`http://127.0.0.1:${port}/api/gallery`);
      assert.equal(galRes.status, 200);
      const galJson = await galRes.json();
      assert.equal(galJson.items.length, 4);

      const motionItem = galJson.items.find((it) => it.unitType === "motion_photo");
      assert.ok(motionItem, "Gallery should contain motion_photo item");

      const clipRes = await fetch(`http://127.0.0.1:${port}/api/media/motion?id=${motionItem.id}`);
      assert.equal(clipRes.status, 200);
      assert.equal(clipRes.headers.get("content-type"), "video/mp4");
      const clipBuf = Buffer.from(await clipRes.arrayBuffer());
      assert.equal(clipBuf.toString("ascii", 4, 8), "ftyp", "Streamed Android Motion slice must start with valid MP4 ftyp box");
    } finally {
      await new Promise((resolve) => srv.close(resolve));
    }
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});
