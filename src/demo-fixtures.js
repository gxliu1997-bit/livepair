import fs from "node:fs";
import path from "node:path";

const MINIMAL_JPEG_HEX =
  "ffd8ffe000104a46494600010101006000600000ffdb004300080606070605080707070909080a0c140d0c0b0b0c1912130f141d1a1f1e1d1a1c1c20242e2720222c231c1c2837292c30313434341f27393d38323c2e333432ffc0000b080001000101011100ffc4001f0000010501010101010100000000000000000102030405060708090a0bffc400b5100002010303020403050504040000017d01020300041105122131410613516107227114328191a1082342b1c11552d1f02433627282090a161718191a25262728292a3435363738393a434445464748494a535455565758595a636465666768696a737475767778797a838485868788898a92939495969798999aa2a3a4a5a6a7a8a9aab2b3b4b5b6b7b8b9bac2c3c4c5c6c7c8c9cad2d3d4d5d6d7d8d9dae1e2e3e4e5e6e7e8e9eaf1f2f3f4f5f6f7f8f9faffda0008010100003f00fb52ffd9";

export function buildTiffExifPayload(dateStr, make = "Apple", model = "iPhone 16 Pro", gps = null) {
  const makeBuf = Buffer.from(make + "\0", "ascii");
  const modelBuf = Buffer.from(model + "\0", "ascii");
  const dateBuf = Buffer.from(dateStr + "\0", "ascii");

  const hasGps = Boolean(gps && typeof gps.lat === "number" && typeof gps.lng === "number");
  const ifd0Count = hasGps ? 5 : 4;
  const ifd0End = 8 + 2 + ifd0Count * 12 + 4; // 62 or 74
  const exifIfdStart = ifd0End;
  const exifIfdEnd = exifIfdStart + 2 + 1 * 12 + 4; // +18
  const gpsIfdStart = hasGps ? exifIfdEnd : 0;
  const gpsIfdEnd = hasGps ? gpsIfdStart + 2 + 4 * 12 + 4 : exifIfdEnd; // +54

  const buf = Buffer.alloc(gpsIfdEnd + 256);
  buf.write("II", 0, "ascii");
  buf.writeUInt16LE(0x002a, 2);
  buf.writeUInt32LE(8, 4);

  const writeEntry = (pos, tag, type, count, valOrOff) => {
    buf.writeUInt16LE(tag, pos);
    buf.writeUInt16LE(type, pos + 2);
    buf.writeUInt32LE(count, pos + 4);
    buf.writeUInt32LE(valOrOff, pos + 8);
  };

  let curData = gpsIfdEnd;
  const putBuf = (b) => {
    const off = curData;
    b.copy(buf, curData);
    curData += b.length;
    return off;
  };

  const makeOff = putBuf(makeBuf);
  const modelOff = putBuf(modelBuf);
  const dtOff = putBuf(dateBuf);
  const dtoOff = putBuf(dateBuf);

  buf.writeUInt16LE(ifd0Count, 8);
  writeEntry(10, 0x010f, 2, makeBuf.length, makeOff);
  writeEntry(22, 0x0110, 2, modelBuf.length, modelOff);
  writeEntry(34, 0x0132, 2, dateBuf.length, dtOff);
  writeEntry(46, 0x8769, 4, 1, exifIfdStart);
  if (hasGps) {
    writeEntry(58, 0x8825, 4, 1, gpsIfdStart);
    buf.writeUInt32LE(0, 70);
  } else {
    buf.writeUInt32LE(0, 58);
  }

  buf.writeUInt16LE(1, exifIfdStart);
  writeEntry(exifIfdStart + 2, 0x9003, 2, dateBuf.length, dtoOff);
  buf.writeUInt32LE(0, exifIfdStart + 14);

  if (hasGps) {
    const writeRationalTriplet = (dec) => {
      const abs = Math.abs(dec);
      const deg = Math.floor(abs);
      const minFloat = (abs - deg) * 60;
      const min = Math.floor(minFloat);
      const secThousandths = Math.round((minFloat - min) * 60 * 1000);
      const rBuf = Buffer.alloc(24);
      rBuf.writeUInt32LE(deg, 0);
      rBuf.writeUInt32LE(1, 4);
      rBuf.writeUInt32LE(min, 8);
      rBuf.writeUInt32LE(1, 12);
      rBuf.writeUInt32LE(secThousandths, 16);
      rBuf.writeUInt32LE(1000, 20);
      return putBuf(rBuf);
    };

    const latOff = writeRationalTriplet(gps.lat);
    const lngOff = writeRationalTriplet(gps.lng);
    const latRefChar = gps.lat >= 0 ? "N".charCodeAt(0) : "S".charCodeAt(0);
    const lngRefChar = gps.lng >= 0 ? "E".charCodeAt(0) : "W".charCodeAt(0);

    buf.writeUInt16LE(4, gpsIfdStart);
    writeEntry(gpsIfdStart + 2, 0x0001, 2, 2, latRefChar);
    writeEntry(gpsIfdStart + 14, 0x0002, 5, 3, latOff);
    writeEntry(gpsIfdStart + 26, 0x0003, 2, 2, lngRefChar);
    writeEntry(gpsIfdStart + 38, 0x0004, 5, 3, lngOff);
    buf.writeUInt32LE(0, gpsIfdStart + 50);
  }

  return buf.subarray(0, curData);
}

export function buildJpegWithExifAndXmp({ dateStr, make = "Apple", model = "iPhone 16 Pro", gps = null, xmpXml = "", trailerBuf = null }) {
  const baseJpeg = Buffer.from(MINIMAL_JPEG_HEX, "hex");
  const chunks = [baseJpeg.subarray(0, 2)];

  if (dateStr) {
    const tiff = buildTiffExifPayload(dateStr, make, model, gps);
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

export function buildHeicWithExif({ dateStr, make = "Apple", model = "iPhone 16 Pro", gps = null, contentIdentifier = "" }) {
  const ftyp = makeBox("ftyp", Buffer.from("heic\0\0\0\0mif1heic", "ascii"));
  const tiff = buildTiffExifPayload(dateStr, make, model, gps);
  const exifItemPayload = Buffer.concat([Buffer.from([0, 0, 0, 6]), Buffer.from("Exif\0\0", "ascii"), tiff]);

  const infePayload = Buffer.alloc(13);
  infePayload[0] = 2;
  infePayload.writeUInt16BE(1, 4);
  infePayload.writeUInt16BE(0, 6);
  infePayload.write("Exif", 8, 4, "ascii");
  infePayload[12] = 0;
  const infe = makeBox("infe", infePayload);

  const iinfHeader = Buffer.alloc(6);
  iinfHeader[0] = 0;
  iinfHeader.writeUInt16BE(1, 4);
  const iinf = makeBox("iinf", Buffer.concat([iinfHeader, infe]));

  const buildIloc = (exifFileOffset) => {
    const p = Buffer.alloc(22);
    p[0] = 0;
    p[4] = 0x44;
    p[5] = 0x00;
    p.writeUInt16BE(1, 6);
    p.writeUInt16BE(1, 8);
    p.writeUInt16BE(0, 10);
    p.writeUInt16BE(1, 12);
    p.writeUInt32BE(exifFileOffset, 14);
    p.writeUInt32BE(exifItemPayload.length, 18);
    return makeBox("iloc", p);
  };

  const dummyMeta = makeBox("meta", Buffer.concat([Buffer.alloc(4), iinf, buildIloc(0)]));
  const cidBox = contentIdentifier ? makeBox("free", Buffer.from(`ContentIdentifier="${contentIdentifier}"`, "utf8")) : Buffer.alloc(0);
  const mdatPayloadOffset = ftyp.length + dummyMeta.length + cidBox.length + 8;
  const realMeta = makeBox("meta", Buffer.concat([Buffer.alloc(4), iinf, buildIloc(mdatPayloadOffset)]));
  const mdat = makeBox("mdat", exifItemPayload);

  return Buffer.concat([ftyp, realMeta, cidBox, mdat]);
}

export function buildQuickTimeMov({ isoCreationDate, unixSec, durationSec = 2.4, contentIdentifier = "", iso6709 = "", brand = "qt  " }) {
  const ftyp = makeBox("ftyp", Buffer.from(`${brand}\0\0\x02\0${brand}`, "ascii"));
  const mdat = makeBox("mdat", Buffer.alloc(512, 0x11));

  const mvhdPayload = Buffer.alloc(100);
  mvhdPayload[0] = 0;
  const macSec = (unixSec || Math.floor(Date.now() / 1000)) + 2082844800;
  mvhdPayload.writeUInt32BE(macSec >>> 0, 4);
  mvhdPayload.writeUInt32BE(macSec >>> 0, 8);
  mvhdPayload.writeUInt32BE(1000, 12);
  mvhdPayload.writeUInt32BE(Math.round(durationSec * 1000), 16);
  const mvhd = makeBox("mvhd", mvhdPayload);

  const hdlr = makeBox("hdlr", Buffer.from("\0\0\0\0\0\0\0\0mdta\0\0\0\0\0\0\0\0\0\0\0\0\0", "ascii"));
  const keyNames = ["com.apple.quicktime.creationdate"];
  const keyValues = [isoCreationDate];
  if (contentIdentifier) {
    keyNames.push("com.apple.quicktime.content.identifier");
    keyValues.push(contentIdentifier);
  }
  if (iso6709) {
    keyNames.push("com.apple.quicktime.location.ISO6709");
    keyValues.push(iso6709);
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
    dataPayload.writeUInt32BE(1, 0);
    vb.copy(dataPayload, 8);
    const dataBox = makeBox("data", dataPayload);
    const item = Buffer.alloc(8 + dataBox.length);
    item.writeUInt32BE(8 + dataBox.length, 0);
    item.writeUInt32BE(idx + 1, 4);
    dataBox.copy(item, 8);
    return item;
  });
  const ilstBox = makeBox("ilst", Buffer.concat(ilstItems));
  const metaBox = makeBox("meta", Buffer.concat([hdlr, keysBox, ilstBox]));
  const moov = makeBox("moov", Buffer.concat([mvhd, metaBox]));

  return Buffer.concat([ftyp, mdat, moov]);
}

export function createSampleFamilyInbox(targetDir) {
  if (fs.existsSync(targetDir)) {
    fs.rmSync(targetDir, { recursive: true, force: true });
  }
  const dcim100 = path.join(targetDir, "iPhone_DCIM", "100APPLE");
  const dcim101 = path.join(targetDir, "iPhone_DCIM", "101APPLE");
  const customAlbumDocs = path.join(targetDir, "iPhone_DCIM", "家庭证件");
  const androidCam = path.join(targetDir, "Android_DCIM", "Camera");
  const wechatDir = path.join(targetDir, "Android_DCIM", "WeiXin");
  const screenDir = path.join(targetDir, "Android_DCIM", "Screenshots");

  for (const d of [dcim100, dcim101, customAlbumDocs, androidCam, wechatDir, screenDir]) {
    fs.mkdirSync(d, { recursive: true });
  }

  // 1. Wife's iPhone Live Photo #1 (2024-05-20 Anniversary) + Burst sibling 2s later!
  const cid1 = "F8A21094-5200-4D2E-9A11-LIVEPHOTO2024";
  const liveJpg1 = buildJpegWithExifAndXmp({
    dateStr: "2024:05:20 18:20:00",
    make: "Apple",
    model: "iPhone 15 Pro",
    gps: { lat: 22.5431, lng: 114.0579 }, // Shenzhen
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

  // Burst extra shot taken 2 seconds later on same iPhone 15 Pro (AI should fold & mark IMG_0520 Live Photo as ⭐ Best!)
  const burstExtraJpg = buildJpegWithExifAndXmp({
    dateStr: "2024:05:20 18:20:02",
    make: "Apple",
    model: "iPhone 15 Pro",
    gps: { lat: 22.5431, lng: 114.0579 }
  });
  fs.writeFileSync(path.join(dcim100, "IMG_0521.JPG"), burstExtraJpg);

  // 2. Wife's iPhone Live Photo #2 (2025-10-03 Tokyo Trip with GPS 35.6762, 139.6503!)
  const cid2 = "C3B90811-1003-4F01-88B2-LIVEHEIC2025";
  const liveHeic2 = buildHeicWithExif({
    dateStr: "2025:10:03 11:05:30",
    make: "Apple",
    model: "iPhone 16 Pro",
    gps: { lat: 35.6762, lng: 139.6503 }, // Tokyo!
    contentIdentifier: cid2
  });
  const liveMov2 = buildQuickTimeMov({
    isoCreationDate: "2025-10-03T11:05:30+0900",
    unixSec: 1759457130,
    durationSec: 2.3,
    contentIdentifier: cid2,
    iso6709: "+35.6762+139.6503/"
  });
  fs.writeFileSync(path.join(dcim100, "IMG_2048.HEIC"), liveHeic2);
  fs.writeFileSync(path.join(dcim100, "IMG_2048.MOV"), liveMov2);

  // 3. Duplicate copy in 101APPLE (auto-skipped by SHA-256 deduplicator)
  fs.writeFileSync(path.join(dcim101, "IMG_0520.JPG"), liveJpg1);
  fs.writeFileSync(path.join(dcim101, "IMG_0520.MOV"), liveMov1);

  // 4. Husband's Android Motion Photo (2026-02-14)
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

  // 5. WeChat forwarded photo stripped of EXIF (2023-08-18 via mmexport epoch, album: 微信相册)
  const wxEpochMs = new Date(2023, 7, 18, 15, 30, 0).getTime();
  const wxStrippedJpg = Buffer.from(MINIMAL_JPEG_HEX, "hex");
  fs.writeFileSync(path.join(wechatDir, `mmexport${wxEpochMs}.jpg`), wxStrippedJpg);

  // 6. Photographed Family Document in custom album "家庭证件" (AI classifies into 证件票据与资料)
  const docJpg = buildJpegWithExifAndXmp({
    dateStr: "2025:06:12 10:15:00",
    make: "Apple",
    model: "iPhone 16 Pro"
  });
  fs.writeFileSync(path.join(customAlbumDocs, "护照首页备份_2025.jpg"), docJpg);

  // 7. Temporary Screenshot in Screenshots folder (distinct JPEG COM comment bytes, stripped of EXIF -> AI classifies into 截图与待筛杂图)
  const baseRaw = Buffer.from(MINIMAL_JPEG_HEX, "hex");
  const comComment = Buffer.from(" Android Screenshot UI ", "ascii");
  const comHdr = Buffer.from([0xff, 0xfe, 0x00, comComment.length + 2]);
  const screenJpg = Buffer.concat([baseRaw.subarray(0, 2), comHdr, comComment, baseRaw.subarray(2)]);
  fs.writeFileSync(path.join(screenDir, "Screenshot_2026-03-05-14-22-10.jpg"), screenJpg);

  return {
    inboxDir: targetDir,
    createdFiles: 11
  };
}
