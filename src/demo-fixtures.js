import fs from "node:fs";
import path from "node:path";

/**
 * Generates real binary media test/demo fixtures:
 * - Valid 1x1 JPEG images with embedded TIFF EXIF DateTimeOriginal
 * - Apple iPhone Live Photo pairs (.HEIC with ISO BMFF meta/iinf/iloc EXIF + .MOV with QuickTime mvhd & content.identifier)
 * - Android Motion Photo (.JPG with EXIF + GCamera:MicroVideo XMP + embedded MP4 trailer)
 * - WeChat mmexport<13-digit-epoch>.jpg lacking EXIF
 * - Duplicate file across 100APPLE / 101APPLE subfolders
 */

// Valid minimal 1x1 colored JPEG frame bytes (SOI .. EOI)
const MINIMAL_JPEG_HEX =
  "ffd8ffe000104a46494600010101006000600000ffdb004300080606070605080707070909080a0c140d0c0b0b0c1912130f141d1a1f1e1d1a1c1c20242e2720222c231c1c2837292c30313434341f27393d38323c2e333432ffc0000b080001000101011100ffc4001f0000010501010101010100000000000000000102030405060708090a0bffc400b5100002010303020403050504040000017d01020300041105122131410613516107227114328191a1082342b1c11552d1f02433627282090a161718191a25262728292a3435363738393a434445464748494a535455565758595a636465666768696a737475767778797a838485868788898a92939495969798999aa2a3a4a5a6a7a8a9aab2b3b4b5b6b7b8b9bac2c3c4c5c6c7c8c9cad2d3d4d5d6d7d8d9dae1e2e3e4e5e6e7e8e9eaf1f2f3f4f5f6f7f8f9faffda0008010100003f00fb52ffd9";

export function buildTiffExifPayload(dateStr, make = "Apple", model = "iPhone 16 Pro") {
  const makeBuf = Buffer.from(make + "\0", "ascii");
  const modelBuf = Buffer.from(model + "\0", "ascii");
  const dateBuf = Buffer.from(dateStr + "\0", "ascii"); // 20 bytes ("YYYY:MM:DD HH:MM:SS\0")

  // Little-endian TIFF:
  // 0..7: Header ("II", 0x002A, offset to IFD0 = 8)
  // 8..57: IFD0 (2 bytes count=4, 4*12=48 bytes entries, 4 bytes nextIFD=0) -> ends at 60
  // 60..79: ExifIFD (2 bytes count=1, 1*12=12 bytes entry, 4 bytes nextIFD=0) -> ends at 78
  // 80..: Data values (make, model, dateTime, dateTimeOriginal)
  const buf = Buffer.alloc(180);
  buf.write("II", 0, "ascii");
  buf.writeUInt16LE(0x002a, 2);
  buf.writeUInt32LE(8, 4);

  const dataStart = 80;
  const makeOff = dataStart;
  const modelOff = makeOff + makeBuf.length;
  const dtOff = modelOff + modelBuf.length;
  const dtoOff = dtOff + dateBuf.length;

  makeBuf.copy(buf, makeOff);
  modelBuf.copy(buf, modelOff);
  dateBuf.copy(buf, dtOff);
  dateBuf.copy(buf, dtoOff);

  // IFD0 at 8
  buf.writeUInt16LE(4, 8);
  const writeEntry = (pos, tag, type, count, valOrOff) => {
    buf.writeUInt16LE(tag, pos);
    buf.writeUInt16LE(type, pos + 2);
    buf.writeUInt32LE(count, pos + 4);
    buf.writeUInt32LE(valOrOff, pos + 8);
  };

  writeEntry(10, 0x010f, 2, makeBuf.length, makeOff);
  writeEntry(22, 0x0110, 2, modelBuf.length, modelOff);
  writeEntry(34, 0x0132, 2, dateBuf.length, dtOff);
  writeEntry(46, 0x8769, 4, 1, 60); // ExifIFD offset = 60
  buf.writeUInt32LE(0, 58);

  // ExifIFD at 60
  buf.writeUInt16LE(1, 60);
  writeEntry(62, 0x9003, 2, dateBuf.length, dtoOff);
  buf.writeUInt32LE(0, 74);

  return buf.subarray(0, dtoOff + dateBuf.length);
}

export function buildJpegWithExifAndXmp({ dateStr, make = "Apple", model = "iPhone 16 Pro", xmpXml = "", trailerBuf = null }) {
  const baseJpeg = Buffer.from(MINIMAL_JPEG_HEX, "hex");
  const chunks = [baseJpeg.subarray(0, 2)]; // 0xFFD8

  if (dateStr) {
    const tiff = buildTiffExifPayload(dateStr, make, model);
    const exifHdr = Buffer.from("Exif\0\0", "ascii");
    const segLen = 2 + exifHdr.length + tiff.length;
    const marker = Buffer.alloc(4);
    marker[0] = 0xff;
    marker[1] = 0xe1;
    marker.writeUInt16BE(segLen, 2);
    chunks.push(marker, exifHdr, tiff);
  }

  if (xmpXml) {
    const xmpNs = Buffer.from("http://ns.adobe.com/xap/1.0/\0", "ascii");
    const xmpData = Buffer.from(xmpXml, "utf8");
    const segLen = 2 + xmpNs.length + xmpData.length;
    const marker = Buffer.alloc(4);
    marker[0] = 0xff;
    marker[1] = 0xe1;
    marker.writeUInt16BE(segLen, 2);
    chunks.push(marker, xmpNs, xmpData);
  }

  chunks.push(baseJpeg.subarray(2));
  if (trailerBuf) chunks.push(trailerBuf);
  return Buffer.concat(chunks);
}

function makeBox(type, payload) {
  const buf = Buffer.alloc(8 + payload.length);
  buf.writeUInt32BE(8 + payload.length, 0);
  buf.write(type, 4, 4, "ascii");
  payload.copy(buf, 8);
  return buf;
}

export function buildHeicWithExif({ dateStr, make = "Apple", model = "iPhone 16 Pro", contentIdentifier = "" }) {
  const ftyp = makeBox("ftyp", Buffer.from("heic\0\0\0\0mif1heic", "ascii"));
  const tiff = buildTiffExifPayload(dateStr, make, model);
  const exifItemPayload = Buffer.concat([Buffer.from([0, 0, 0, 6]), Buffer.from("Exif\0\0", "ascii"), tiff]);

  // Build iinf with 1 infe (version 2, item_ID=1, item_type="Exif")
  const infePayload = Buffer.alloc(13);
  infePayload[0] = 2; // version 2
  infePayload.writeUInt16BE(1, 4); // item_ID = 1
  infePayload.writeUInt16BE(0, 6); // item_protection_index
  infePayload.write("Exif", 8, 4, "ascii");
  infePayload[12] = 0; // null-terminated item_name
  const infe = makeBox("infe", infePayload);

  const iinfHeader = Buffer.alloc(6);
  iinfHeader[0] = 0; // version 0
  iinfHeader.writeUInt16BE(1, 4); // entry_count = 1
  const iinf = makeBox("iinf", Buffer.concat([iinfHeader, infe]));

  // Prepare iloc (version 0, offset_size=4, length_size=4, base_offset_size=0, item_count=1, item_ID=1, extent_count=1)
  // We compute exact file offset of mdat payload after building meta
  const buildIloc = (exifFileOffset) => {
    const p = Buffer.alloc(22);
    p[0] = 0; // version 0
    p[4] = 0x44; // offset_size=4, length_size=4
    p[5] = 0x00; // base_offset_size=0
    p.writeUInt16BE(1, 6); // item_count = 1
    p.writeUInt16BE(1, 8); // item_ID = 1
    p.writeUInt16BE(0, 10); // data_reference_index = 0
    p.writeUInt16BE(1, 12); // extent_count = 1
    p.writeUInt32BE(exifFileOffset, 14);
    p.writeUInt32BE(exifItemPayload.length, 18);
    return makeBox("iloc", p);
  };

  const dummyMeta = makeBox("meta", Buffer.concat([Buffer.alloc(4), iinf, buildIloc(0)]));
  const cidBox = contentIdentifier ? makeBox("free", Buffer.from(`ContentIdentifier="${contentIdentifier}"`, "utf8")) : Buffer.alloc(0);
  const mdatPayloadOffset = ftyp.length + dummyMeta.length + cidBox.length + 8; // +8 for mdat box header
  const realMeta = makeBox("meta", Buffer.concat([Buffer.alloc(4), iinf, buildIloc(mdatPayloadOffset)]));
  const mdat = makeBox("mdat", exifItemPayload);

  return Buffer.concat([ftyp, realMeta, cidBox, mdat]);
}

export function buildQuickTimeMov({ isoCreationDate, unixSec, durationSec = 2.4, contentIdentifier = "", brand = "qt  " }) {
  const ftyp = makeBox("ftyp", Buffer.from(`${brand}\0\0\x02\0${brand}`, "ascii"));
  // Put mdat BEFORE moov (matching real iPhone Camera .MOV layout where moov is at the tail!)
  const mdat = makeBox("mdat", Buffer.alloc(512, 0x11));

  // mvhd (version 0)
  const mvhdPayload = Buffer.alloc(100);
  mvhdPayload[0] = 0;
  const macSec = (unixSec || Math.floor(Date.now() / 1000)) + 2082844800;
  mvhdPayload.writeUInt32BE(macSec >>> 0, 4);
  mvhdPayload.writeUInt32BE(macSec >>> 0, 8);
  mvhdPayload.writeUInt32BE(1000, 12); // timescale = 1000
  mvhdPayload.writeUInt32BE(Math.round(durationSec * 1000), 16);
  const mvhd = makeBox("mvhd", mvhdPayload);

  const hdlr = makeBox("hdlr", Buffer.from("\0\0\0\0\0\0\0\0mdta\0\0\0\0\0\0\0\0\0\0\0\0\0", "ascii"));
  const keyNames = ["com.apple.quicktime.creationdate"];
  const keyValues = [isoCreationDate];
  if (contentIdentifier) {
    keyNames.push("com.apple.quicktime.content.identifier");
    keyValues.push(contentIdentifier);
  }

  const keyEntries = keyNames.map((k) => {
    const kb = Buffer.from(k, "utf8");
    const b = Buffer.alloc(8 + kb.length);
    b.writeUInt32BE(8 + kb.length, 0);
    b.write("mdta", 4, 4, "ascii");
    kb.copy(b, 8);
    return b;
  });
  const keysHdr = Buffer.alloc(8);
  keysHdr.writeUInt32BE(keyEntries.length, 4);
  const keysBox = makeBox("keys", Buffer.concat([keysHdr, ...keyEntries]));

  const ilstItems = keyValues.map((val, idx) => {
    const vb = Buffer.from(val, "utf8");
    const dataPayload = Buffer.alloc(8 + vb.length);
    dataPayload.writeUInt32BE(1, 0); // UTF-8 type indicator
    vb.copy(dataPayload, 8);
    const dataBox = makeBox("data", dataPayload);
    const item = Buffer.alloc(8 + dataBox.length);
    item.writeUInt32BE(8 + dataBox.length, 0);
    item.writeUInt32BE(idx + 1, 4); // 1-based key index
    dataBox.copy(item, 8);
    return item;
  });
  const ilstBox = makeBox("ilst", Buffer.concat(ilstItems));
  const metaBox = makeBox("meta", Buffer.concat([hdlr, keysBox, ilstBox]));
  const moov = makeBox("moov", Buffer.concat([mvhd, metaBox]));

  return Buffer.concat([ftyp, mdat, moov]);
}

export function createSampleFamilyInbox(targetDir) {
  const dcim100 = path.join(targetDir, "iPhone_DCIM", "100APPLE");
  const dcim101 = path.join(targetDir, "iPhone_DCIM", "101APPLE");
  const androidCam = path.join(targetDir, "Android_DCIM", "Camera");
  const wechatDir = path.join(targetDir, "Android_DCIM", "WeiXin");

  fs.mkdirSync(dcim100, { recursive: true });
  fs.mkdirSync(dcim101, { recursive: true });
  fs.mkdirSync(androidCam, { recursive: true });
  fs.mkdirSync(wechatDir, { recursive: true });

  // 1. Wife's iPhone Live Photo #1 (2024-05-20 Wedding Anniversary) - JPG + MOV pair so browser renders crisp photo + video
  const cid1 = "F8A21094-5200-4D2E-9A11-LIVEPHOTO2024";
  const liveJpg1 = buildJpegWithExifAndXmp({
    dateStr: "2024:05:20 18:20:00",
    make: "Apple",
    model: "iPhone 15 Pro",
    xmpXml: `<x:xmpmeta><rdf:Description ContentIdentifier="${cid1}"/></x:xmpmeta>`
  });
  const liveMov1 = buildQuickTimeMov({
    isoCreationDate: "2024-05-20T18:20:00+0800",
    unixSec: 1716200400,
    durationSec: 2.6,
    contentIdentifier: cid1
  });
  fs.writeFileSync(path.join(dcim100, "IMG_0520.JPG"), liveJpg1);
  fs.writeFileSync(path.join(dcim100, "IMG_0520.MOV"), liveMov1);

  // 2. Wife's iPhone Live Photo #2 (2025-10-03 Holiday Trip) - Native .HEIC + .MOV pair!
  const cid2 = "C3B90811-1003-4F01-88B2-LIVEHEIC2025";
  const liveHeic2 = buildHeicWithExif({
    dateStr: "2025:10:03 11:05:30",
    make: "Apple",
    model: "iPhone 16 Pro",
    contentIdentifier: cid2
  });
  const liveMov2 = buildQuickTimeMov({
    isoCreationDate: "2025-10-03T11:05:30+0800",
    unixSec: 1759460730,
    durationSec: 2.3,
    contentIdentifier: cid2
  });
  fs.writeFileSync(path.join(dcim100, "IMG_2048.HEIC"), liveHeic2);
  fs.writeFileSync(path.join(dcim100, "IMG_2048.MOV"), liveMov2);

  // 3. Duplicate copy in 101APPLE (should be auto-skipped by SHA-256 deduplicator!)
  fs.writeFileSync(path.join(dcim101, "IMG_0520.JPG"), liveJpg1);
  fs.writeFileSync(path.join(dcim101, "IMG_0520.MOV"), liveMov1);

  // 4. Husband's Android Motion Photo (2026-02-14) - JPEG + embedded MP4 trailer
  const embeddedMp4 = buildQuickTimeMov({
    isoCreationDate: "2026-02-14T16:45:10+0800",
    unixSec: 1771058710,
    durationSec: 2.1,
    brand: "mp42"
  });
  const motionXmp = `<x:xmpmeta><rdf:Description GCamera:MicroVideo="1" GCamera:MicroVideoOffset="${embeddedMp4.length}"/></x:xmpmeta>`;
  const androidMotionJpg = buildJpegWithExifAndXmp({
    dateStr: "2026:02:14 16:45:10",
    make: "Google",
    model: "Pixel 9 Pro",
    xmpXml: motionXmp,
    trailerBuf: embeddedMp4
  });
  fs.writeFileSync(path.join(androidCam, "PXL_20260214_164510.jpg"), androidMotionJpg);

  // 5. WeChat forwarded photo stripped of EXIF (2023-08-18 via mmexport 13-digit epoch)
  const wxEpochMs = new Date(2023, 7, 18, 15, 30, 0).getTime();
  const wxStrippedJpg = Buffer.from(MINIMAL_JPEG_HEX, "hex");
  fs.writeFileSync(path.join(wechatDir, `mmexport${wxEpochMs}.jpg`), wxStrippedJpg);

  return {
    inboxDir: targetDir,
    createdFiles: 8
  };
}
