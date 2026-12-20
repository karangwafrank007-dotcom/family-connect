import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function drawIconPng(size) {
  const raw = Buffer.alloc(size * (1 + size * 4));
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.22;

  for (let y = 0; y < size; y++) {
    const rowStart = y * (1 + size * 4);
    raw[rowStart] = 0; // filter none
    for (let x = 0; x < size; x++) {
      const idx = rowStart + 1 + x * 4;
      const t = (x + y) / (2 * size);
      // Emerald -> deep teal gradient
      let r = Math.round(16 * (1 - t) + 6 * t);
      let g = Math.round(185 * (1 - t) + 95 * t);
      let b = Math.round(129 * (1 - t) + 70 * t);
      let a = 255;

      // Soft rounded corners
      const nx = Math.max(0, Math.abs(x - cx) - (cx - radius));
      const ny = Math.max(0, Math.abs(y - cy) - (cy - radius));
      const distCorner = Math.hypot(nx, ny);
      if (distCorner > radius) {
        a = 0;
      }

      // House roof & body silhouette in white
      const ux = x / size;
      const uy = y / size;
      const inRoof = uy >= 0.22 && uy <= 0.45 && Math.abs(ux - 0.5) <= (uy - 0.20) * 1.15;
      const inBody = uy > 0.44 && uy <= 0.77 && ux >= 0.29 && ux <= 0.71;

      if (a > 0 && (inRoof || inBody)) {
        r = 255;
        g = 255;
        b = 255;

        // Heart cutout in emerald
        const hx = (ux - 0.5) / 0.14;
        const hy = (0.56 - uy) / 0.14;
        const heart = (hx * hx + hy * hy - 1) ** 3 - hx * hx * hy * hy * hy;
        if (heart <= 0 && uy > 0.42 && uy < 0.70) {
          r = 5;
          g = 150;
          b = 105;
        }
      }

      // Two warm accent dots (Rwanda amber & Texas sky)
      if (a > 0) {
        const d1 = Math.hypot(ux - 0.24, uy - 0.26);
        const d2 = Math.hypot(ux - 0.76, uy - 0.26);
        if (d1 < 0.032) {
          r = 251;
          g = 191;
          b = 36;
        } else if (d2 < 0.032) {
          r = 56;
          g = 189;
          b = 248;
        }
      }

      raw[idx] = r;
      raw[idx + 1] = g;
      raw[idx + 2] = b;
      raw[idx + 3] = a;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const idat = zlib.deflateSync(raw);
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

const outDir = path.resolve('public/icons');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'icon-192.png'), drawIconPng(192));
fs.writeFileSync(path.join(outDir, 'icon-512.png'), drawIconPng(512));
fs.writeFileSync(path.join(outDir, 'apple-touch-icon.png'), drawIconPng(180));
console.log('Generated PWA PNG icons successfully.');
