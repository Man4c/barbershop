const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const root = path.resolve(__dirname, '..');

function crc32(buffer) {
  let crc = -1;
  for (let i = 0; i < buffer.length; i += 1) {
    crc ^= buffer[i];
    for (let j = 0; j < 8; j += 1) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }
  return (crc ^ -1) >>> 0;
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type, 'ascii');
  const length = Buffer.alloc(4);
  const crc = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), 0);
  return Buffer.concat([length, typeBuffer, data, crc]);
}

function png(width, height, painter) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const row = y * (width * 4 + 1);
    raw[row] = 0;
    for (let x = 0; x < width; x += 1) {
      const [r, g, b, a] = painter(x, y, width, height);
      const i = row + 1 + x * 4;
      raw[i] = r;
      raw[i + 1] = g;
      raw[i + 2] = b;
      raw[i + 3] = a;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function roundedRectAlpha(x, y, w, h, pad, radius) {
  const minX = pad;
  const minY = pad;
  const maxX = w - pad - 1;
  const maxY = h - pad - 1;
  if (x < minX || x > maxX || y < minY || y > maxY) return 0;
  const cx = x < minX + radius ? minX + radius : x > maxX - radius ? maxX - radius : x;
  const cy = y < minY + radius ? minY + radius : y > maxY - radius ? maxY - radius : y;
  return Math.hypot(x - cx, y - cy) <= radius ? 1 : 0;
}

function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function painter(x, y, w, h) {
  const scale = w / 64;
  const dark = [26, 19, 10, 255];
  const bg = [14, 11, 8, 255];
  const a = roundedRectAlpha(x, y, w, h, 3 * scale, 12 * scale);
  if (!a) return bg;

  const t = (x + y) / (w + h);
  let color = [
    Math.round(240 + (184 - 240) * t),
    Math.round(211 + (138 - 211) * t),
    Math.round(110 + (46 - 110) * t),
    255,
  ];

  const sx = x / scale;
  const sy = y / scale;
  const ring1 = Math.abs(Math.hypot(sx - 24, sy - 24) - 7) <= 2.6;
  const ring2 = Math.abs(Math.hypot(sx - 24, sy - 43) - 7) <= 2.6;
  const blade1 = distToSegment(sx, sy, 30, 29.5, 47, 46.5) <= 2.5;
  const blade2 = distToSegment(sx, sy, 30, 37.5, 47, 20.5) <= 2.5;
  const hinge = distToSegment(sx, sy, 35, 33, 40, 33) <= 2;
  if (ring1 || ring2 || blade1 || blade2 || hinge) color = dark;

  return color;
}

function ico(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);

  let offset = 6 + images.length * 16;
  const entries = images.map(({ width, height, data }) => {
    const entry = Buffer.alloc(16);
    entry[0] = width >= 256 ? 0 : width;
    entry[1] = height >= 256 ? 0 : height;
    entry[2] = 0;
    entry[3] = 0;
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += data.length;
    return entry;
  });

  return Buffer.concat([header, ...entries, ...images.map((image) => image.data)]);
}

const sizes = [16, 32, 48];
const iconImages = sizes.map((size) => ({ width: size, height: size, data: png(size, size, painter) }));
fs.writeFileSync(path.join(root, 'favicon.ico'), ico(iconImages));
fs.writeFileSync(path.join(root, 'assets', 'apple-touch-icon.png'), png(180, 180, painter));

console.log('Generated favicon.ico and assets/apple-touch-icon.png');
