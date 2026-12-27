'use strict';

/**
 * Minimal, dependency-free QR Code encoder (ISO/IEC 18004).
 * Byte mode. Error correction level M for versions 1–10 (up to 213 bytes —
 * enough for LAN URLs such as http://192.168.1.23:4321/j/<token>) and level L
 * for versions 1–20 (up to 861 bytes — used by the browser-side phone-to-phone
 * pairing QR). Runs in Node (require) and in the browser (window.FDQR).
 */

const ALIGNMENT = {
  1: [],
  2: [6, 18],
  3: [6, 22],
  4: [6, 26],
  5: [6, 30],
  6: [6, 34],
  7: [6, 22, 38],
  8: [6, 24, 42],
  9: [6, 26, 46],
  10: [6, 28, 50],
  11: [6, 30, 54],
  12: [6, 32, 58],
  13: [6, 34, 62],
  14: [6, 26, 46, 66],
  15: [6, 26, 48, 70],
  16: [6, 26, 50, 74],
  17: [6, 30, 54, 78],
  18: [6, 30, 56, 82],
  19: [6, 30, 58, 86],
  20: [6, 34, 62, 90],
};

// version -> [eccCodewordsPerBlock, blocks: [[count, dataCodewordsPerBlock], ...]]
const BLOCKS_M = {
  1: [10, [[1, 16]]],
  2: [16, [[1, 28]]],
  3: [26, [[1, 44]]],
  4: [18, [[2, 32]]],
  5: [24, [[2, 43]]],
  6: [16, [[4, 27]]],
  7: [18, [[4, 31]]],
  8: [22, [[2, 38], [2, 39]]],
  9: [22, [[3, 36], [2, 37]]],
  10: [26, [[4, 43], [1, 44]]],
  11: [30, [[1, 50], [4, 51]]],
  12: [22, [[6, 36], [2, 37]]],
  13: [22, [[8, 37], [1, 38]]],
  14: [24, [[4, 40], [5, 41]]],
  15: [24, [[5, 41], [5, 42]]],
  16: [28, [[7, 45], [3, 46]]],
  17: [28, [[10, 46], [1, 47]]],
  18: [26, [[9, 43], [4, 44]]],
  19: [26, [[3, 44], [11, 45]]],
  20: [26, [[3, 41], [13, 42]]],
};

// Error correction level L: larger data capacity for dense payloads (pairing tokens).
const BLOCKS_L = {
  1: [7, [[1, 19]]],
  2: [10, [[1, 34]]],
  3: [15, [[1, 55]]],
  4: [20, [[1, 80]]],
  5: [26, [[1, 108]]],
  6: [18, [[2, 68]]],
  7: [20, [[2, 78]]],
  8: [24, [[2, 97]]],
  9: [30, [[2, 116]]],
  10: [18, [[2, 68], [2, 69]]],
  11: [20, [[4, 81]]],
  12: [24, [[2, 92], [2, 93]]],
  13: [26, [[4, 107]]],
  14: [30, [[3, 115], [1, 116]]],
  15: [22, [[5, 87], [1, 88]]],
  16: [24, [[5, 98], [1, 99]]],
  17: [28, [[1, 107], [5, 108]]],
  18: [30, [[5, 120], [1, 121]]],
  19: [28, [[3, 113], [4, 114]]],
  20: [28, [[3, 107], [5, 108]]],
};

const MAX_VERSION = 10;
const MAX_VERSION_L = 20;

function tableFor(ecc) {
  return ecc === 'L' ? BLOCKS_L : BLOCKS_M;
}

function dataCapacity(version, ecc = 'M') {
  const [, groups] = tableFor(ecc)[version];
  let total = 0;
  for (const [count, len] of groups) total += count * len;
  return total;
}

// ---------- Reed–Solomon over GF(256), primitive polynomial 0x11D ----------

function gfMul(x, y) {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z & 0xff;
}

function rsDivisor(degree) {
  const result = new Array(degree).fill(0);
  result[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      result[j] = gfMul(result[j], root);
      if (j + 1 < degree) result[j] ^= result[j + 1];
    }
    root = gfMul(root, 0x02);
  }
  return result;
}

function rsRemainder(data, divisor) {
  const result = new Array(divisor.length).fill(0);
  for (const b of data) {
    const factor = b ^ result.shift();
    result.push(0);
    for (let i = 0; i < divisor.length; i++) {
      result[i] ^= gfMul(divisor[i], factor);
    }
  }
  return result;
}

// ---------- Bit buffer ----------

class BitBuffer {
  constructor() {
    this.bits = [];
  }
  append(value, length) {
    for (let i = length - 1; i >= 0; i--) this.bits.push((value >>> i) & 1);
  }
  get length() {
    return this.bits.length;
  }
  toBytes() {
    const bytes = [];
    for (let i = 0; i < this.bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | (this.bits[i + j] || 0);
      bytes.push(b);
    }
    return bytes;
  }
}

function addEccAndInterleave(version, dataCodewords, ecc = 'M') {
  const [eccLen, groups] = tableFor(ecc)[version];
  const blocks = [];
  let offset = 0;
  for (const [count, len] of groups) {
    for (let i = 0; i < count; i++) {
      const dat = dataCodewords.slice(offset, offset + len);
      offset += len;
      const ecc = rsRemainder(dat, rsDivisor(eccLen));
      blocks.push({ dat, ecc });
    }
  }
  const maxData = Math.max(...blocks.map((b) => b.dat.length));
  const result = [];
  for (let i = 0; i < maxData; i++) {
    for (const block of blocks) {
      if (i < block.dat.length) result.push(block.dat[i]);
    }
  }
  for (let i = 0; i < eccLen; i++) {
    for (const block of blocks) result.push(block.ecc[i]);
  }
  return result;
}

// ---------- Matrix construction ----------

function buildMatrix(version, codewords, mask, eccBits = 0) {
  const size = version * 4 + 17;
  const modules = Array.from({ length: size }, () => new Array(size).fill(false));
  const isFn = Array.from({ length: size }, () => new Array(size).fill(false));

  const setFn = (x, y, dark) => {
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    modules[y][x] = dark;
    isFn[y][x] = true;
  };

  // Finder patterns + separators
  const drawFinder = (cx, cy) => {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const dist = Math.max(Math.abs(dx), Math.abs(dy));
        const dark = dist !== 2 && dist !== 4;
        setFn(cx + dx, cy + dy, dark);
      }
    }
  };
  drawFinder(3, 3);
  drawFinder(size - 4, 3);
  drawFinder(3, size - 4);

  // Timing patterns
  for (let i = 0; i < size; i++) {
    if (!isFn[6][i]) setFn(i, 6, i % 2 === 0);
    if (!isFn[i][6]) setFn(6, i, i % 2 === 0);
  }

  // Alignment patterns
  const pos = ALIGNMENT[version];
  for (let i = 0; i < pos.length; i++) {
    for (let j = 0; j < pos.length; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === pos.length - 1) || (i === pos.length - 1 && j === 0)) {
        continue;
      }
      const cx = pos[j];
      const cy = pos[i];
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          setFn(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
        }
      }
    }
  }

  // Reserve format areas (draw dummy format info so modules count as functions)
  const drawFormat = (msk) => {
    const data = (eccBits << 3) | msk; // ECC level: M = 0b00, L = 0b01
    let rem = data;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    const bits = ((data << 10) | rem) ^ 0x5412;
    const getBit = (v, i) => ((v >>> i) & 1) !== 0;
    for (let i = 0; i <= 5; i++) setFn(8, i, getBit(bits, i));
    setFn(8, 7, getBit(bits, 6));
    setFn(8, 8, getBit(bits, 7));
    setFn(7, 8, getBit(bits, 8));
    for (let i = 9; i < 15; i++) setFn(14 - i, 8, getBit(bits, i));
    for (let i = 0; i < 8; i++) setFn(size - 1 - i, 8, getBit(bits, i));
    for (let i = 8; i < 15; i++) setFn(8, size - 15 + i, getBit(bits, i));
    setFn(8, size - 8, true);
  };
  drawFormat(0);

  // Version information (v7+)
  if (version >= 7) {
    let rem = version;
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    const bits = (version << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const dark = ((bits >>> i) & 1) !== 0;
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      setFn(a, b, dark);
      setFn(b, a, dark);
    }
  }

  // Place data bits in zigzag
  let bitIndex = 0;
  const totalBits = codewords.length * 8;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? size - 1 - vert : vert;
        if (!isFn[y][x]) {
          let dark = false;
          if (bitIndex < totalBits) {
            dark = ((codewords[bitIndex >>> 3] >>> (7 - (bitIndex & 7))) & 1) !== 0;
          }
          bitIndex++;
          if (maskFn(mask, x, y)) dark = !dark;
          modules[y][x] = dark;
        }
      }
    }
  }

  // Write real format bits for chosen mask
  {
    const data = (eccBits << 3) | mask;
    let rem = data;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    const bits = ((data << 10) | rem) ^ 0x5412;
    const getBit = (v, i) => ((v >>> i) & 1) !== 0;
    const set = (x, y, dark) => {
      modules[y][x] = dark;
    };
    for (let i = 0; i <= 5; i++) set(8, i, getBit(bits, i));
    set(8, 7, getBit(bits, 6));
    set(8, 8, getBit(bits, 7));
    set(7, 8, getBit(bits, 8));
    for (let i = 9; i < 15; i++) set(14 - i, 8, getBit(bits, i));
    for (let i = 0; i < 8; i++) set(size - 1 - i, 8, getBit(bits, i));
    for (let i = 8; i < 15; i++) set(8, size - 15 + i, getBit(bits, i));
    set(8, size - 8, true);
  }

  return modules;
}

function maskFn(mask, x, y) {
  switch (mask) {
    case 0: return (x + y) % 2 === 0;
    case 1: return y % 2 === 0;
    case 2: return x % 3 === 0;
    case 3: return (x + y) % 3 === 0;
    case 4: return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
    case 5: return ((x * y) % 2) + ((x * y) % 3) === 0;
    case 6: return (((x * y) % 2) + ((x * y) % 3)) % 2 === 0;
    case 7: return (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
    default: return false;
  }
}

function penaltyScore(modules) {
  const size = modules.length;
  let score = 0;
  const isDark = (x, y) => modules[y][x];

  // Rule 1 + Rule 3 on a single line
  const scanLine = (get) => {
    let runColor = get(0);
    let runLen = 1;
    const line = [];
    for (let i = 0; i < size; i++) {
      const c = get(i);
      line.push(c ? '1' : '0');
      if (i > 0) {
        if (c === runColor) {
          runLen++;
        } else {
          if (runLen >= 5) score += 3 + (runLen - 5);
          runColor = c;
          runLen = 1;
        }
      }
    }
    if (runLen >= 5) score += 3 + (runLen - 5);
    const s = line.join('');
    for (const pat of ['10111010000', '00001011101']) {
      let idx = s.indexOf(pat);
      while (idx !== -1) {
        score += 40;
        idx = s.indexOf(pat, idx + 1);
      }
    }
  };
  for (let y = 0; y < size; y++) scanLine((x) => isDark(x, y));
  for (let x = 0; x < size; x++) scanLine((y) => isDark(x, y));

  // Rule 2: 2x2 blocks
  for (let y = 0; y < size - 1; y++) {
    for (let x = 0; x < size - 1; x++) {
      const c = isDark(x, y);
      if (c === isDark(x + 1, y) && c === isDark(x, y + 1) && c === isDark(x + 1, y + 1)) score += 3;
    }
  }

  // Rule 4: balance
  let dark = 0;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (isDark(x, y)) dark++;
  const total = size * size;
  const k = Math.floor(Math.abs((dark * 100) / total - 50) / 5);
  score += k * 10;
  return score;
}

/**
 * Encode text into a QR matrix (array of rows, true = dark).
 * @param {string} text
 * @param {{mask?: number}} [options]
 * @returns {{size:number, version:number, modules:boolean[][]}}
 */
function encode(text, options = {}) {
  const ecc = options.ecc === 'L' ? 'L' : 'M';
  const maxVersion = ecc === 'L' ? MAX_VERSION_L : MAX_VERSION;
  const str = String(text);
  const bytes = typeof Buffer !== 'undefined' ? Buffer.from(str, 'utf8') : Array.from(new TextEncoder().encode(str));
  let version = 0;
  for (let v = 1; v <= maxVersion; v++) {
    const capBits = dataCapacity(v, ecc) * 8;
    const countBits = v <= 9 ? 8 : 16;
    if (4 + countBits + bytes.length * 8 <= capBits) {
      version = v;
      break;
    }
  }
  if (!version) {
    const max = dataCapacity(maxVersion, ecc) - (maxVersion <= 9 ? 2 : 3);
    throw new Error(`QR payload too long (max ${max} bytes at ECC level ${ecc})`);
  }

  const capacity = dataCapacity(version, ecc);
  const bb = new BitBuffer();
  bb.append(0b0100, 4); // byte mode
  bb.append(bytes.length, version <= 9 ? 8 : 16);
  for (const b of bytes) bb.append(b, 8);
  // terminator
  const capBits = capacity * 8;
  bb.append(0, Math.min(4, capBits - bb.length));
  // pad to byte boundary
  while (bb.length % 8 !== 0) bb.append(0, 1);
  // pad codewords
  const padBytes = [0xec, 0x11];
  let pi = 0;
  while (bb.length < capBits) {
    bb.append(padBytes[pi % 2], 8);
    pi++;
  }
  const dataCodewords = bb.toBytes().slice(0, capacity);
  const allCodewords = addEccAndInterleave(version, dataCodewords, ecc);
  const eccBits = ecc === 'L' ? 0b01 : 0b00;

  if (typeof options.mask === 'number') {
    return { size: version * 4 + 17, version, modules: buildMatrix(version, allCodewords, options.mask, eccBits) };
  }

  let best = null;
  let bestScore = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    const modules = buildMatrix(version, allCodewords, mask, eccBits);
    const score = penaltyScore(modules);
    if (score < bestScore) {
      bestScore = score;
      best = modules;
    }
  }
  return { size: version * 4 + 17, version, modules: best };
}

/**
 * Render QR as a standalone SVG string (with 4-module quiet zone).
 */
function toSvg(text, options = {}) {
  const { margin = 4, dark = '#0b1220', light = '#ffffff', radius = 0 } = options;
  const { size, modules } = encode(text);
  const full = size + margin * 2;
  let rects = '';
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (modules[y][x]) rects += `<rect x="${x + margin}" y="${y + margin}" width="1" height="1"/>`;
    }
  }
  const rx = radius ? ` rx="${radius}"` : '';
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${full} ${full}" shape-rendering="crispEdges" role="img" aria-label="QR code">` +
    `<rect width="${full}" height="${full}" fill="${light}"${rx}/>` +
    `<g fill="${dark}">${rects}</g></svg>`
  );
}

/**
 * Render QR for terminals using ANSI background colors (2 chars per module).
 */
function toTerminal(text, options = {}) {
  const { margin = 2 } = options;
  const { size, modules } = encode(text);
  const full = size + margin * 2;
  const BLACK = '\x1b[40m  ';
  const WHITE = '\x1b[47m  ';
  const RESET = '\x1b[0m';
  const lines = [];
  for (let y = 0; y < full; y++) {
    let line = '';
    for (let x = 0; x < full; x++) {
      const mx = x - margin;
      const my = y - margin;
      const dark = mx >= 0 && my >= 0 && mx < size && my < size && modules[my][mx];
      line += dark ? BLACK : WHITE;
    }
    lines.push(line + RESET);
  }
  return lines.join('\n');
}

const FDQR = { encode, toSvg, toTerminal, MAX_VERSION, MAX_VERSION_L };

if (typeof module !== 'undefined' && module.exports) module.exports = FDQR;
if (typeof window !== 'undefined') window.FDQR = FDQR;