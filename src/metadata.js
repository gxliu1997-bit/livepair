import fs from "node:fs";
import path from "node:path";

export const PHOTO_EXTS = new Set([
  ".jpg", ".jpeg", ".heic", ".heif", ".png", ".webp", ".gif", ".bmp",
  ".tif", ".tiff", ".avif", ".dng", ".cr2", ".cr3", ".nef", ".arw", ".raf", ".orf", ".rw2"
]);

export const VIDEO_EXTS = new Set([
  ".mov", ".mp4", ".m4v", ".avi", ".mkv", ".webm", ".3gp", ".mts", ".m2ts", ".mpg", ".mpeg"
]);

const MAC_EPOCH_OFFSET_SEC = 2082844800; // Seconds between 1904-01-01 and 1970-01-01

export function classifyExtension(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (PHOTO_EXTS.has(ext)) return { kind: "photo", ext };
  if (VIDEO_EXTS.has(ext)) return { kind: "video", ext };
  return { kind: "other", ext };
}

export function inferAlbumFromPath(filePath, rootDir = "") {
  const dir = path.dirname(filePath);
  const relDir = rootDir ? path.relative(rootDir, dir) : path.basename(dir);
  const parts = relDir
    .split(/[\\/]+/)
    .map((s) => s.trim())
    .filter((s) => s && s !== "." && s !== "..");

  // Walk from leaf folder upwards to find a meaningful album folder name
  for (let i = parts.length - 1; i >= 0; i--) {
    const seg = parts[i];
    if (/^\d{3}APPLE$/i.test(seg) || /^DCIM$/i.test(seg) || /^Internal Storage$/i.test(seg) || /^iPhone_DCIM$/i.test(seg) || /^Android_DCIM$/i.test(seg)) {
      continue;
    }
    if (/^Camera$/i.test(seg) || /^100ANDRO$/i.test(seg)) return "相机胶卷";
    if (/^Screenshots?$/i.test(seg) || /截屏|截图/.test(seg)) return "屏幕截图";
    if (/^(WeiXin|WeChat|MicroMsg)$/i.test(seg) || /微信/.test(seg)) return "微信相册";
    if (/^(Download|Downloads)$/i.test(seg)) return "下载保存";
    return seg;
  }
  return "相机胶卷";
}

function formatDateParts(dateObj, source) {
  if (!(dateObj instanceof Date) || Number.isNaN(dateObj.getTime())) return null;
  const y = dateObj.getFullYear();
  if (y < 1990 || y > 2100) return null;
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  const hh = String(dateObj.getHours()).padStart(2, "0");
  const mm = String(dateObj.getMinutes()).padStart(2, "0");
  const ss = String(dateObj.getSeconds()).padStart(2, "0");
  return {
    year: String(y),
    yearMonth: `${y}-${m}`,
    isoDate: `${y}-${m}-${d}`,
    displayTime: `${y}-${m}-${d} ${hh}:${mm}:${ss}`,
    hour: dateObj.getHours(),
    monthNum: dateObj.getMonth() + 1,
    timestampMs: dateObj.getTime(),
    source
  };
}

export function parseExifDateString(raw, source = "exif") {
  if (!raw) return null;
  const cleaned = String(raw).replace(/\0/g, "").trim();
  const mExif = cleaned.match(/^(\d{4})[:\-](\d{2})[:\-](\d{2})[ T](\d{2}):(\d{2}):(\d{2})/);
  if (!mExif) return null;
  const [, yr, mo, da, hh, mm, ss] = mExif;
  const yNum = Number(yr);
  const mNum = Number(mo);
  const dNum = Number(da);
  if (yNum < 1990 || yNum > 2100 || mNum < 1 || mNum > 12 || dNum < 1 || dNum > 31) return null;
  const localDate = new Date(yNum, mNum - 1, dNum, Number(hh), Number(mm), Number(ss));
  return {
    year: yr,
    yearMonth: `${yr}-${mo}`,
    isoDate: `${yr}-${mo}-${da}`,
    displayTime: `${yr}-${mo}-${da} ${hh}:${mm}:${ss}`,
    hour: Number(hh),
    monthNum: mNum,
    timestampMs: localDate.getTime(),
    source
  };
}

export function parseFilenameDate(filename) {
  const base = path.basename(filename, path.extname(filename));

  // 1. WeChat / Android 13-digit millisecond epoch: mmexport1716186730000, wx_camera_1716186730000, 1716186730000_cert.png
  const mEpochMs =
    base.match(/(?:mmexport|wx_camera_|microMsg\.|export|IMG_)(\d{13})(?!\d)/i) ||
    base.match(/^(\d{13})(?:$|[\-_a-zA-Z])/);
  if (mEpochMs) {
    const ms = Number(mEpochMs[1]);
    if (ms >= 946684800000 && ms <= 2147483647000) {
      return formatDateParts(new Date(ms), "filename_epoch");
    }
  }

  // 2. Standard camera & screenshot patterns: IMG_20240520_143210, PXL_20240520_143210123, Screenshot_2024-05-20-14-32-10
  const mFull = base.match(/(?:^|\D)(20\d{2}|199\d)[\-_.]?(0[1-9]|1[0-2])[\-_.]?(0[1-9]|[12]\d|3[01])[\-_ T.]?([01]\d|2[0-3])[\-_.]?([0-5]\d)[\-_.]?([0-5]\d)/);
  if (mFull) {
    const [, yr, mo, da, hh, mm, ss] = mFull;
    return parseExifDateString(`${yr}:${mo}:${da} ${hh}:${mm}:${ss}`, "filename");
  }

  // 3. Date-only pattern: 2024-05-20 or IMG-20240520-WA0001
  const mDateOnly = base.match(/(?:^|\D)(20\d{2}|199\d)[\-_]?(0[1-9]|1[0-2])[\-_]?(0[1-9]|[12]\d|3[01])(?:\D|$)/);
  if (mDateOnly) {
    const [, yr, mo, da] = mDateOnly;
    return parseExifDateString(`${yr}:${mo}:${da} 12:00:00`, "filename_date");
  }

  return null;
}

export function parseIso6709Location(str) {
  if (!str) return null;
  const m = String(str).match(/([+-]\d+(?:\.\d+)?)([+-]\d+(?:\.\d+)?)/);
  if (!m) return null;
  const lat = Number(m[1]);
  const lng = Number(m[2]);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return { lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) };
}

export function parseTiffBuffer(buf, tiffStart) {
  if (!buf || tiffStart < 0 || tiffStart + 8 > buf.length) return {};
  const byteOrder = buf.toString("ascii", tiffStart, tiffStart + 2);
  const le = byteOrder === "II";
  if (!le && byteOrder !== "MM") return {};

  const u16 = (off) => (off + 2 <= buf.length ? (le ? buf.readUInt16LE(off) : buf.readUInt16BE(off)) : 0);
  const u32 = (off) => (off + 4 <= buf.length ? (le ? buf.readUInt32LE(off) : buf.readUInt32BE(off)) : 0);
  const i32 = (off) => (off + 4 <= buf.length ? (le ? buf.readInt32LE(off) : buf.readInt32BE(off)) : 0);

  if (u16(tiffStart + 2) !== 0x002a) return {};
  const ifd0Rel = u32(tiffStart + 4);
  if (!ifd0Rel) return {};

  const out = {};
  const readAscii = (count, valOffsetFieldPos) => {
    if (count <= 0 || count > 256) return "";
    const strPos = count <= 4 ? valOffsetFieldPos : tiffStart + u32(valOffsetFieldPos);
    if (strPos < 0 || strPos + count > buf.length) return "";
    return buf.toString("utf8", strPos, strPos + count).replace(/\0/g, "").trim();
  };

  const readGpsCoord = (count, valOffsetFieldPos, tagType = 5) => {
    if (count !== 3) return null;
    const pos = tiffStart + u32(valOffsetFieldPos);
    if (pos < 0 || pos + 24 > buf.length) return null;
    const vals = [];
    for (let i = 0; i < 3; i++) {
      const num = tagType === 10 ? i32(pos + i * 8) : u32(pos + i * 8);
      const den = tagType === 10 ? i32(pos + i * 8 + 4) : u32(pos + i * 8 + 4);
      if (den === 0) return null;
      vals.push(Math.abs(num / den));
    }
    return vals[0] + vals[1] / 60 + vals[2] / 3600;
  };

  const walkGpsIfd = (gpsRel) => {
    const dirPos = tiffStart + gpsRel;
    if (dirPos + 2 > buf.length) return;
    const count = u16(dirPos);
    if (count > 64) return;
    let latRef = "N";
    let lngRef = "E";
    let latVal = null;
    let lngVal = null;

    for (let i = 0; i < count; i++) {
      const entryPos = dirPos + 2 + i * 12;
      if (entryPos + 12 > buf.length) break;
      const tag = u16(entryPos);
      const type = u16(entryPos + 2);
      const numValues = u32(entryPos + 4);
      const valFieldPos = entryPos + 8;

      if (tag === 0x0001 && type === 2) latRef = readAscii(numValues, valFieldPos).toUpperCase() || "N";
      else if (tag === 0x0002 && (type === 5 || type === 10)) latVal = readGpsCoord(numValues, valFieldPos, type);
      else if (tag === 0x0003 && type === 2) lngRef = readAscii(numValues, valFieldPos).toUpperCase() || "E";
      else if (tag === 0x0004 && (type === 5 || type === 10)) lngVal = readGpsCoord(numValues, valFieldPos, type);
    }

    if (latVal !== null && lngVal !== null) {
      const lat = latRef === "S" ? -latVal : latVal;
      const lng = lngRef === "W" ? -lngVal : lngVal;
      if (Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && (lat !== 0 || lng !== 0)) {
        out.gps = { lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) };
      }
    }
  };

  const walkIfd = (ifdRel, depth = 0) => {
    if (depth > 3) return;
    const dirPos = tiffStart + ifdRel;
    if (dirPos + 2 > buf.length) return;
    const count = u16(dirPos);
    if (count > 200) return;

    for (let i = 0; i < count; i++) {
      const entryPos = dirPos + 2 + i * 12;
      if (entryPos + 12 > buf.length) break;
      const tag = u16(entryPos);
      const type = u16(entryPos + 2);
      const numValues = u32(entryPos + 4);
      const valFieldPos = entryPos + 8;

      if (type === 2) {
        if (tag === 0x010f) out.make = readAscii(numValues, valFieldPos);
        else if (tag === 0x0110) out.model = readAscii(numValues, valFieldPos);
        else if (tag === 0x0132 && !out.dateTime) out.dateTime = readAscii(numValues, valFieldPos);
        else if (tag === 0x9003) out.dateTimeOriginal = readAscii(numValues, valFieldPos);
        else if (tag === 0x9004 && !out.dateTimeDigitized) out.dateTimeDigitized = readAscii(numValues, valFieldPos);
      } else if ((tag === 0xa002 || tag === 0x0100) && (type === 3 || type === 4)) {
        out.width = type === 3 ? u16(valFieldPos) : u32(valFieldPos);
      } else if ((tag === 0xa003 || tag === 0x0101) && (type === 3 || type === 4)) {
        out.height = type === 3 ? u16(valFieldPos) : u32(valFieldPos);
      } else if (tag === 0x8769 && (type === 4 || type === 13)) {
        const subRel = u32(valFieldPos);
        if (subRel > 0) walkIfd(subRel, depth + 1);
      } else if (tag === 0x8825 && (type === 4 || type === 13)) {
        const gpsRel = u32(valFieldPos);
        if (gpsRel > 0) walkGpsIfd(gpsRel);
      }
    }
  };

  walkIfd(ifd0Rel, 0);
  return out;
}

function parseXmpPacket(xmpText, fileSize) {
  const info = {};
  const cidMatch =
    xmpText.match(/ContentIdentifier[=">]+([A-Za-z0-9\-]{8,64})/i) ||
    xmpText.match(/apple_desktop:cid[=">]+([A-Za-z0-9\-]{8,64})/i);
  if (cidMatch) info.contentIdentifier = cidMatch[1];

  const isMotion =
    /GCamera:MotionPhoto[=">]+1/i.test(xmpText) ||
    /GCamera:MicroVideo[=">]+1/i.test(xmpText) ||
    /MotionPhoto[=">]+1/i.test(xmpText);

  if (isMotion) {
    info.isAndroidMotion = true;
    const offMatch =
      xmpText.match(/GCamera:MicroVideoOffset[=">]+(\d+)/i) ||
      xmpText.match(/Item:Mime="video\/mp4"[^>]*Item:Length="(\d+)"/i) ||
      xmpText.match(/Item:Length="(\d+)"[^>]*Item:Mime="video\/mp4"/i);
    if (offMatch) {
      const tailLen = Number(offMatch[1]);
      if (tailLen > 256 && tailLen < fileSize) {
        info.motionVideoOffset = fileSize - tailLen;
        info.motionVideoLength = tailLen;
      }
    }
  }
  return info;
}

function parsePngMetadata(fd, fileSize) {
  const headLen = Math.min(fileSize, 65536);
  const buf = Buffer.allocUnsafe(headLen);
  fs.readSync(fd, buf, 0, headLen, 0);
  if (buf.length < 24 || buf.readUInt32BE(0) !== 0x89504e47) return {};
  const meta = {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20)
  };
  let pos = 8;
  while (pos + 12 <= buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString("ascii", pos + 4, pos + 8);
    if (pos + 12 + len > buf.length) break;
    if (type === "eXIf" && len > 8) {
      Object.assign(meta, parseTiffBuffer(buf, pos + 8));
    }
    if (type === "IDAT" || type === "IEND") break;
    pos += 12 + len;
  }
  return meta;
}

function parseJpegMetadata(fd, fileSize) {
  const headLen = Math.min(fileSize, 262144);
  const buf = Buffer.allocUnsafe(headLen);
  fs.readSync(fd, buf, 0, headLen, 0);

  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return {};

  let meta = {};
  let pos = 2;
  while (pos + 4 <= buf.length) {
    if (buf[pos] !== 0xff) break;
    const marker = buf[pos + 1];
    if (marker === 0xda || marker === 0xd9) break;
    if (marker === 0xff) {
      pos++;
      continue;
    }
    const segLen = buf.readUInt16BE(pos + 2);
    if (segLen < 2 || pos + 2 + segLen > buf.length) break;
    const payloadStart = pos + 4;
    const payloadLen = segLen - 2;

    if (marker === 0xe1) {
      if (payloadLen > 6 && buf.toString("ascii", payloadStart, payloadStart + 6) === "Exif\0\0") {
        const tiff = parseTiffBuffer(buf, payloadStart + 6);
        meta = { ...meta, ...tiff };
      } else if (payloadLen > 29 && buf.toString("ascii", payloadStart, payloadStart + 29) === "http://ns.adobe.com/xap/1.0/\0") {
        const xmpStr = buf.toString("utf8", payloadStart + 29, payloadStart + payloadLen);
        meta = { ...meta, ...parseXmpPacket(xmpStr, fileSize) };
      }
    } else if ((marker === 0xc0 || marker === 0xc2) && payloadLen >= 7) {
      meta.height = buf.readUInt16BE(payloadStart + 1);
      meta.width = buf.readUInt16BE(payloadStart + 3);
    }
    pos += 2 + segLen;
  }

  if (meta.isAndroidMotion && !meta.motionVideoOffset && fileSize > 1024 && fileSize <= 32 * 1024 * 1024) {
    const tailScan = Math.min(fileSize, 8 * 1024 * 1024);
    const tailBuf = Buffer.allocUnsafe(tailScan);
    const readStart = fileSize - tailScan;
    fs.readSync(fd, tailBuf, 0, tailScan, readStart);
    const ftypIdx = tailBuf.indexOf("ftypmp4");
    const ftypIso = ftypIdx >= 4 ? ftypIdx : tailBuf.indexOf("ftypisom");
    if (ftypIso >= 4) {
      meta.motionVideoOffset = readStart + ftypIso - 4;
      meta.motionVideoLength = fileSize - meta.motionVideoOffset;
    }
  } else if (meta.motionVideoOffset) {
    const check = Buffer.allocUnsafe(12);
    if (meta.motionVideoOffset + 12 <= fileSize) {
      fs.readSync(fd, check, 0, 12, meta.motionVideoOffset);
      if (check.toString("ascii", 4, 8) !== "ftyp") {
        delete meta.motionVideoOffset;
        delete meta.motionVideoLength;
      }
    }
  }

  return meta;
}

function parseHeicMetadata(fd, fileSize) {
  const headLen = Math.min(fileSize, 524288);
  const buf = Buffer.allocUnsafe(headLen);
  fs.readSync(fd, buf, 0, headLen, 0);
  if (buf.length < 16 || buf.toString("ascii", 4, 8) !== "ftyp") return {};

  let meta = {};
  let pos = 0;
  while (pos + 8 <= buf.length) {
    let boxSize = buf.readUInt32BE(pos);
    const boxType = buf.toString("ascii", pos + 4, pos + 8);
    let hdrSize = 8;
    if (boxSize === 1 && pos + 16 <= buf.length) {
      boxSize = Number(buf.readBigUInt64BE(pos + 8));
      hdrSize = 16;
    } else if (boxSize === 0) {
      boxSize = buf.length - pos;
    }
    if (boxSize < hdrSize) break;

    if (boxType === "meta" && pos + hdrSize + 4 <= buf.length) {
      const metaEnd = Math.min(buf.length, pos + boxSize);
      let cPos = pos + hdrSize + 4;
      let exifItemId = null;
      const itemLocations = new Map();

      while (cPos + 8 <= metaEnd) {
        const cSize = buf.readUInt32BE(cPos);
        const cType = buf.toString("ascii", cPos + 4, cPos + 8);
        if (cSize < 8 || cPos + cSize > metaEnd) break;

        if (cType === "iinf" && cPos + 14 <= metaEnd) {
          const ver = buf[cPos + 8];
          const entryCount = ver === 0 ? buf.readUInt16BE(cPos + 12) : buf.readUInt32BE(cPos + 12);
          let iPos = cPos + (ver === 0 ? 14 : 16);
          for (let i = 0; i < entryCount && iPos + 12 <= cPos + cSize; i++) {
            const infeSize = buf.readUInt32BE(iPos);
            const infeType = buf.toString("ascii", iPos + 4, iPos + 8);
            if (infeSize < 12) break;
            if (infeType === "infe") {
              const infeVer = buf[iPos + 8];
              if (infeVer >= 2 && iPos + 20 <= cPos + cSize) {
                const itemId = infeVer === 2 ? buf.readUInt16BE(iPos + 12) : buf.readUInt32BE(iPos + 12);
                const tOff = infeVer === 2 ? iPos + 16 : iPos + 18;
                const itemType = buf.toString("ascii", tOff, tOff + 4);
                if (itemType === "Exif") exifItemId = itemId;
              }
            }
            iPos += infeSize;
          }
        } else if (cType === "iloc" && cPos + 16 <= metaEnd) {
          const ver = buf[cPos + 8];
          const sizeByte1 = buf[cPos + 12];
          const sizeByte2 = buf[cPos + 13];
          const offsetSize = (sizeByte1 >> 4) & 0x0f;
          const lengthSize = sizeByte1 & 0x0f;
          const baseOffsetSize = (sizeByte2 >> 4) & 0x0f;
          const indexSize = ver === 1 || ver === 2 ? sizeByte2 & 0x0f : 0;
          let lPos = cPos + 14;
          const itemCount = ver < 2 ? buf.readUInt16BE(lPos) : buf.readUInt32BE(lPos);
          lPos += ver < 2 ? 2 : 4;

          const readVarUInt = (p, n) => {
            if (n === 0) return 0;
            if (n === 4) return buf.readUInt32BE(p);
            if (n === 8) return Number(buf.readBigUInt64BE(p));
            if (n === 2) return buf.readUInt16BE(p);
            return 0;
          };

          for (let i = 0; i < itemCount && lPos < cPos + cSize; i++) {
            const itemId = ver < 2 ? buf.readUInt16BE(lPos) : buf.readUInt32BE(lPos);
            lPos += ver < 2 ? 2 : 4;
            if (ver === 1 || ver === 2) lPos += 2;
            lPos += 2;
            const baseOffset = readVarUInt(lPos, baseOffsetSize);
            lPos += baseOffsetSize;
            if (lPos + 2 > cPos + cSize) break;
            const extentCount = buf.readUInt16BE(lPos);
            lPos += 2;
            let firstOff = 0;
            let firstLen = 0;
            for (let e = 0; e < extentCount; e++) {
              if (indexSize > 0) lPos += indexSize;
              const eOff = readVarUInt(lPos, offsetSize);
              lPos += offsetSize;
              const eLen = readVarUInt(lPos, lengthSize);
              lPos += lengthSize;
              if (e === 0) {
                firstOff = baseOffset + eOff;
                firstLen = eLen;
              }
            }
            itemLocations.set(itemId, { offset: firstOff, length: firstLen });
          }
        } else if (cType === "iprp") {
          // Scan ispe box inside iprp/ipco for native HEIC pixel dimensions
          const ispeIdx = buf.indexOf("ispe", cPos);
          if (ispeIdx > cPos && ispeIdx + 16 <= cPos + cSize) {
            meta.width = buf.readUInt32BE(ispeIdx + 8);
            meta.height = buf.readUInt32BE(ispeIdx + 12);
          }
        }
        cPos += cSize;
      }

      if (exifItemId !== null && itemLocations.has(exifItemId)) {
        const loc = itemLocations.get(exifItemId);
        if (loc.offset >= 0 && loc.length > 12 && loc.offset + Math.min(loc.length, 65536) <= fileSize) {
          const readLen = Math.min(loc.length, 65536);
          const exifBuf = Buffer.allocUnsafe(readLen);
          fs.readSync(fd, exifBuf, 0, readLen, loc.offset);
          const tiffHdrSkip = exifBuf.readUInt32BE(0);
          const tiffStart = 4 + tiffHdrSkip;
          if (tiffStart + 8 <= exifBuf.length) {
            meta = { ...meta, ...parseTiffBuffer(exifBuf, tiffStart) };
          }
        }
      }
      break;
    }
    pos += boxSize;
  }

  if (!meta.dateTimeOriginal && !meta.dateTime) {
    const idx = buf.indexOf("Exif\0\0");
    if (idx >= 0 && idx + 14 <= buf.length) {
      meta = { ...meta, ...parseTiffBuffer(buf, idx + 6) };
    }
  }

  const cidIdx = buf.indexOf("ContentIdentifier");
  if (cidIdx >= 0) {
    const slice = buf.toString("utf8", Math.max(0, cidIdx - 16), Math.min(buf.length, cidIdx + 160));
    Object.assign(meta, parseXmpPacket(slice, fileSize));
  }

  return meta;
}

function parseQuickTimeMetadata(fd, fileSize) {
  const hdr = Buffer.allocUnsafe(16);
  let pos = 0;
  let meta = {};

  while (pos + 8 <= fileSize) {
    const bytesRead = fs.readSync(fd, hdr, 0, Math.min(16, fileSize - pos), pos);
    if (bytesRead < 8) break;
    let boxSize = hdr.readUInt32BE(0);
    const boxType = hdr.toString("ascii", 4, 8);
    let hdrLen = 8;
    if (boxSize === 1 && bytesRead >= 16) {
      boxSize = Number(hdr.readBigUInt64BE(8));
      hdrLen = 16;
    } else if (boxSize === 0) {
      boxSize = fileSize - pos;
    }
    if (boxSize < hdrLen) break;

    if (boxType === "moov") {
      const moovLen = Math.min(boxSize - hdrLen, 4 * 1024 * 1024);
      const moovBuf = Buffer.allocUnsafe(moovLen);
      fs.readSync(fd, moovBuf, 0, moovLen, pos + hdrLen);

      let mPos = 0;
      while (mPos + 8 <= moovBuf.length) {
        const cSize = moovBuf.readUInt32BE(mPos);
        const cType = moovBuf.toString("ascii", mPos + 4, mPos + 8);
        if (cSize < 8 || mPos + cSize > moovBuf.length) break;

        if (cType === "mvhd" && mPos + 32 <= moovBuf.length) {
          const ver = moovBuf[mPos + 8];
          let createSec = 0;
          let timescale = 0;
          let duration = 0;
          if (ver === 0) {
            createSec = moovBuf.readUInt32BE(mPos + 12);
            timescale = moovBuf.readUInt32BE(mPos + 20);
            duration = moovBuf.readUInt32BE(mPos + 24);
          } else if (ver === 1 && mPos + 44 <= moovBuf.length) {
            createSec = Number(moovBuf.readBigUInt64BE(mPos + 12));
            timescale = moovBuf.readUInt32BE(mPos + 28);
            duration = Number(moovBuf.readBigUInt64BE(mPos + 32));
          }
          if (timescale > 0 && duration > 0) {
            meta.durationSec = Number((duration / timescale).toFixed(2));
          }
          if (createSec > MAC_EPOCH_OFFSET_SEC) {
            const unixMs = (createSec - MAC_EPOCH_OFFSET_SEC) * 1000;
            meta.mvhdDate = formatDateParts(new Date(unixMs), "quicktime_mvhd");
          }
        } else if (cType === "meta") {
          const firstChildType = mPos + 16 <= moovBuf.length ? moovBuf.toString("ascii", mPos + 12, mPos + 16) : "";
          let kPos = firstChildType === "hdlr" ? mPos + 8 : mPos + 12;
          const keys = [];
          let ilstOffset = -1;
          let ilstEnd = -1;

          while (kPos + 8 <= mPos + cSize) {
            const subSize = moovBuf.readUInt32BE(kPos);
            const subType = moovBuf.toString("ascii", kPos + 4, kPos + 8);
            if (subSize < 8 || kPos + subSize > mPos + cSize) break;

            if (subType === "keys" && kPos + 16 <= mPos + cSize) {
              const entryCount = moovBuf.readUInt32BE(kPos + 12);
              let ePos = kPos + 16;
              for (let i = 0; i < entryCount && ePos + 8 <= kPos + subSize; i++) {
                const kSize = moovBuf.readUInt32BE(ePos);
                if (kSize < 8 || ePos + kSize > kPos + subSize) break;
                const keyName = moovBuf.toString("utf8", ePos + 8, ePos + kSize);
                keys.push(keyName);
                ePos += kSize;
              }
            } else if (subType === "ilst") {
              ilstOffset = kPos + 8;
              ilstEnd = kPos + subSize;
            }
            kPos += subSize;
          }

          if (keys.length > 0 && ilstOffset > 0) {
            let iPos = ilstOffset;
            while (iPos + 8 <= ilstEnd) {
              const itemSize = moovBuf.readUInt32BE(iPos);
              const keyIndex = moovBuf.readUInt32BE(iPos + 4);
              if (itemSize < 8 || iPos + itemSize > ilstEnd) break;
              const keyName = keys[keyIndex - 1];
              if (keyName && iPos + 24 <= iPos + itemSize) {
                const dataSize = moovBuf.readUInt32BE(iPos + 8);
                const dataType = moovBuf.toString("ascii", iPos + 12, iPos + 16);
                if (dataType === "data" && dataSize >= 16 && iPos + 8 + dataSize <= iPos + itemSize) {
                  const valStr = moovBuf.toString("utf8", iPos + 24, iPos + 8 + dataSize).replace(/\0/g, "").trim();
                  if (keyName === "com.apple.quicktime.creationdate") {
                    meta.qtCreationDate = parseExifDateString(valStr, "quicktime_meta");
                  } else if (keyName === "com.apple.quicktime.content.identifier") {
                    meta.contentIdentifier = valStr;
                  } else if (keyName === "com.apple.quicktime.make") {
                    meta.make = valStr;
                  } else if (keyName === "com.apple.quicktime.model") {
                    meta.model = valStr;
                  } else if (keyName === "com.apple.quicktime.location.ISO6709") {
                    const gps = parseIso6709Location(valStr);
                    if (gps) meta.gps = gps;
                  }
                }
              }
              iPos += itemSize;
            }
          }
        }
        mPos += cSize;
      }
      break;
    }
    pos += boxSize;
  }

  return meta;
}

export function extractMediaMetadata(filePath, rootDir = "") {
  const stat = fs.statSync(filePath);
  const { kind, ext } = classifyExtension(filePath);
  let rawMeta = {};

  if (stat.size >= 8) {
    const fd = fs.openSync(filePath, "r");
    try {
      if (ext === ".jpg" || ext === ".jpeg") {
        rawMeta = parseJpegMetadata(fd, stat.size);
      } else if (ext === ".heic" || ext === ".heif") {
        rawMeta = parseHeicMetadata(fd, stat.size);
      } else if (ext === ".png") {
        rawMeta = parsePngMetadata(fd, stat.size);
      } else if (ext === ".mov" || ext === ".mp4" || ext === ".m4v" || ext === ".3gp") {
        rawMeta = parseQuickTimeMetadata(fd, stat.size);
      }
    } finally {
      fs.closeSync(fd);
    }
  }

  const exifDate =
    parseExifDateString(rawMeta.dateTimeOriginal, "exif_original") ||
    parseExifDateString(rawMeta.dateTimeDigitized, "exif_digitized") ||
    rawMeta.qtCreationDate ||
    parseExifDateString(rawMeta.dateTime, "exif_datetime") ||
    rawMeta.mvhdDate;

  const fnameDate = !exifDate ? parseFilenameDate(filePath) : null;

  const fallbackTimeMs = Math.min(
    stat.birthtimeMs && stat.birthtimeMs > 946684800000 ? stat.birthtimeMs : Infinity,
    stat.mtimeMs
  );
  const mtimeDate = formatDateParts(new Date(Number.isFinite(fallbackTimeMs) ? fallbackTimeMs : stat.mtimeMs), "file_mtime");
  const resolvedDate = exifDate || fnameDate || mtimeDate;

  return {
    filePath,
    fileName: path.basename(filePath),
    stem: path.basename(filePath, path.extname(filePath)),
    ext,
    kind,
    size: stat.size,
    width: rawMeta.width || 0,
    height: rawMeta.height || 0,
    make: rawMeta.make || "",
    model: rawMeta.model || "",
    gps: rawMeta.gps || null,
    album: inferAlbumFromPath(filePath, rootDir),
    contentIdentifier: rawMeta.contentIdentifier || "",
    durationSec: rawMeta.durationSec ?? null,
    isAndroidMotion: Boolean(rawMeta.isAndroidMotion && rawMeta.motionVideoOffset),
    motionVideoOffset: rawMeta.motionVideoOffset || 0,
    motionVideoLength: rawMeta.motionVideoLength || 0,
    captureDate: resolvedDate
  };
}
