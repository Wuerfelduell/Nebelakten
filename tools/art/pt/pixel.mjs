import { createRequire } from 'node:module';
const { PNG } = createRequire(import.meta.url)('pngjs');
// Kleine RGBA-Hilfen. PNG über pngjs, Beschriftung mit ImageMagick 7.
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const magick = (args, input) => execFileSync('magick', args, { input, maxBuffer: 128 * 1024 * 1024 });
export function read(file) {
  const b = typeof file === 'string' ? readFileSync(file) : file;
  const w = b.readUInt32BE(16),
    h = b.readUInt32BE(20);
  const bytes = PNG.sync.read(b).data;
  if (bytes.length !== w * h * 4) throw Error('PNG-Größe');
  return { w, h, p: new Uint32Array(bytes.buffer, bytes.byteOffset, w * h) };
}
export function save(file, { w, h, p }, labels = []) {
  if (!labels.length)
    return writeFileSync(
      file,
      PNG.sync.write({ width: w, height: h, data: Buffer.from(p.buffer, p.byteOffset, p.byteLength) }),
    );
  const args = ['-size', w + 'x' + h, '-depth', '8', 'rgba:-'];
  for (const [x, y, msg, size = 15, color = '#dfe3eb', style = 'DejaVu-Sans'] of labels) {
    args.push(
      '-font',
      style,
      '-pointsize',
      String(size),
      '-fill',
      color,
      '-annotate',
      '+' + x + '+' + y,
      msg,
    );
  }
  writeFileSync(
    file,
    magick([...args, '-strip', 'png32:-'], Buffer.from(p.buffer, p.byteOffset, p.byteLength)),
  );
}
export const rgba = (hex) => 0xff000000 + parseInt(hex.slice(4, 6) + hex.slice(2, 4) + hex.slice(0, 2), 16);
export const blank = (w, h, bg = 0) => ({ w, h, p: new Uint32Array(w * h).fill(bg) });
export const crop = (a, [x, y, w, h]) => {
  const b = blank(w, h);
  if (x < 0 || y < 0 || x + w > a.w || y + h > a.h) throw Error([a.w, a.h, x, y, w, h].join('/'));
  for (let j = 0; j < h; j++) b.p.set(a.p.subarray((y + j) * a.w + x, (y + j) * a.w + x + w), j * w);
  return b;
};
export function paste(b, a, x, y, scale = 1, opaque = false) {
  for (let j = 0; j < a.h * scale; j++)
    for (let i = 0; i < a.w * scale; i++) {
      const v = a.p[Math.floor(j / scale) * a.w + Math.floor(i / scale)];
      if (opaque || v >>> 24) b.p[(y + j) * b.w + x + i] = v;
    }
}
export const luma = (v) => 0.2126 * (v & 255) + 0.7152 * ((v >> 8) & 255) + 0.0722 * ((v >> 16) & 255);
