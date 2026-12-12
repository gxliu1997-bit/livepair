/**
 * Pure-JS Offline QR Code SVG Generator (ISO/IEC 18004, Byte Mode, ECC Level L, Versions 1-6).
 * Zero external dependencies and zero network requests (100% local privacy).
 */

const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
})();

function gfMul(a, b) {
  return a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]];
}

function rsGeneratorPoly(degree) {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(poly.length + 1);
    const root = EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], root);
    }
    poly = next;
  }
  return poly;
}

function rsEncode(data, ecLen) {
  const gen = rsGeneratorPoly(ecLen);
  const rem = new Uint8Array(ecLen);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ rem[0];
    rem.copyWithin(0, 1);
    rem[ecLen - 1] = 0;
    for (let j = 0; j < ecLen; j++) {
      rem[j] ^= gfMul(gen[j + 1], factor);
    }
  }
  return rem;
}

// ECC Level L parameters for Versions 1..6: [totalDataCodewords, ecCodewordsPerBlock, numBlocks, alignCenters]
const VERSION_TABLE = [
  null,
  { dataBytes: 19, ecBytes: 7, blocks: 1, align: [] },
  { dataBytes: 34, ecBytes: 10, blocks: 1, align: [6, 18] },
  { dataBytes: 55, ecBytes: 15, blocks: 1, align: [6, 22] },
  { dataBytes: 80, ecBytes: 20, blocks: 1, align: [6, 26] },
  { dataBytes: 108, ecBytes: 26, blocks: 1, align: [6, 30] },
  { dataBytes: 136, ecBytes: 18, blocks: 2, align: [6, 34] }
];

function bchFormatInfo(ecLevelBits, mask) {
  const data = (ecLevelBits << 3) | mask;
  let d = data << 10;
  while (31 - Math.clz32(d) >= 10) {
    d ^= 0x537 << (31 - Math.clz32(d) - 10);
  }
  return ((data << 10) | d) ^ 0x5412;
}

export function generateQrSvg(text, sizePx = 196) {
  const utf8 = Buffer.from(String(text), "utf8");
  let ver = 1;
  while (ver <= 6 && utf8.length + 2 > VERSION_TABLE[ver].dataBytes) ver++;
  if (ver > 6) {
    throw new Error("QR payload exceeds Version 6 capacity");
  }

  const spec = VERSION_TABLE[ver];
  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };

  pushBits(0b0100, 4); // Byte mode
  pushBits(utf8.length, 8); // Character count (8 bits for v1..9 byte mode)
  for (const b of utf8) pushBits(b, 8);

  const maxBits = spec.dataBytes * 8;
  const term = Math.min(4, maxBits - bits.length);
  pushBits(0, term);
  while (bits.length % 8 !== 0) bits.push(0);

  const dataWords = new Uint8Array(spec.dataBytes);
  for (let i = 0; i < bits.length / 8; i++) {
    let byte = 0;
    for (let b = 0; b < 8; b++) byte = (byte << 1) | bits[i * 8 + b];
    dataWords[i] = byte;
  }
  let padToggle = true;
  for (let i = bits.length / 8; i < spec.dataBytes; i++) {
    dataWords[i] = padToggle ? 0xec : 0x11;
    padToggle = !padToggle;
  }

  // Split blocks & compute RS EC
  const blockLen = spec.dataBytes / spec.blocks;
  const dataBlocks = [];
  const ecBlocks = [];
  for (let b = 0; b < spec.blocks; b++) {
    const slice = dataWords.subarray(b * blockLen, (b + 1) * blockLen);
    dataBlocks.push(slice);
    ecBlocks.push(rsEncode(slice, spec.ecBytes));
  }

  const finalBytes = [];
  for (let i = 0; i < blockLen; i++) {
    for (let b = 0; b < spec.blocks; b++) finalBytes.push(dataBlocks[b][i]);
  }
  for (let i = 0; i < spec.ecBytes; i++) {
    for (let b = 0; b < spec.blocks; b++) finalBytes.push(ecBlocks[b][i]);
  }

  const dim = 17 + 4 * ver;
  const grid = Array.from({ length: dim }, () => new Uint8Array(dim));
  const reserved = Array.from({ length: dim }, () => new Uint8Array(dim));

  const setFunc = (r, c, val) => {
    if (r >= 0 && r < dim && c >= 0 && c < dim) {
      grid[r][c] = val ? 1 : 0;
      reserved[r][c] = 1;
    }
  };

  const placeFinder = (top, left) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const inCore = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setFunc(top + dr, left + dc, inOuter && (onBorder || inCore));
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, dim - 7);
  placeFinder(dim - 7, 0);

  // Alignment patterns
  const ac = spec.align;
  for (let i = 0; i < ac.length; i++) {
    for (let j = 0; j < ac.length; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === ac.length - 1) || (i === ac.length - 1 && j === 0)) continue;
      const cr = ac[i], cc = ac[j];
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
          setFunc(cr + dr, cc + dc, dark);
        }
      }
    }
  }

  // Timing patterns
  for (let i = 8; i < dim - 8; i++) {
    if (!reserved[6][i]) setFunc(6, i, i % 2 === 0);
    if (!reserved[i][6]) setFunc(i, 6, i % 2 === 0);
  }

  // Dark module & reserve format info slots
  setFunc(dim - 8, 8, 1);
  for (let i = 0; i < 9; i++) {
    if (!reserved[8][i]) reserved[8][i] = 1;
    if (!reserved[i][8]) reserved[i][8] = 1;
  }
  for (let i = 0; i < 8; i++) {
    reserved[8][dim - 1 - i] = 1;
    reserved[dim - 1 - i][8] = 1;
  }

  // Place data bits (Mask 0: (r + c) % 2 === 0)
  const mask = 0;
  let bitIdx = 0;
  const totalPayloadBits = finalBytes.length * 8;
  let upward = true;

  for (let col = dim - 1; col >= 1; col -= 2) {
    if (col === 6) col--;
    for (let step = 0; step < dim; step++) {
      const r = upward ? dim - 1 - step : step;
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc;
        if (reserved[r][c]) continue;
        let bit = 0;
        if (bitIdx < totalPayloadBits) {
          bit = (finalBytes[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1;
          bitIdx++;
        }
        if ((r + c) % 2 === 0) bit ^= 1;
        grid[r][c] = bit;
      }
    }
    upward = !upward;
  }

  // Write Format Info (ECC Level L = 0b01, Mask = 0)
  const fmt = bchFormatInfo(0b01, mask);
  for (let i = 0; i <= 5; i++) grid[8][i] = (fmt >> (14 - i)) & 1;
  grid[8][7] = (fmt >> 8) & 1;
  grid[8][8] = (fmt >> 7) & 1;
  grid[7][8] = (fmt >> 6) & 1;
  for (let i = 9; i < 15; i++) grid[14 - i][8] = (fmt >> (14 - i)) & 1;

  for (let i = 0; i < 8; i++) grid[8][dim - 1 - i] = (fmt >> i) & 1;
  for (let i = 8; i < 15; i++) grid[dim - 15 + i][8] = (fmt >> i) & 1;

  const quiet = 3;
  const fullDim = dim + quiet * 2;
  let paths = "";
  for (let r = 0; r < dim; r++) {
    for (let c = 0; c < dim; c++) {
      if (grid[r][c]) {
        paths += `M${c + quiet},${r + quiet}h1v1h-1z`;
      }
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${fullDim} ${fullDim}" width="${sizePx}" height="${sizePx}" shape-rendering="crispEdges"><rect width="${fullDim}" height="${fullDim}" fill="#ffffff" rx="2"/><path d="${paths}" fill="#0f172a"/></svg>`;
}
