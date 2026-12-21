import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { blank, crop, paste, read, save, rgba } from './pixel.mjs';
const dir = process.argv[2],
  phase = process.argv[3];
const json = (k) => JSON.parse(readFileSync(dir + '/' + k + '.json'));
const cuts = json('cuts'),
  aufbau = json('aufbau'),
  sizes = json('groessen');
const kacheln = new Map(cuts.tiles.map((c) => [c[5] / 16 + (64 * c[6]) / 16, c]));
const cache = new Map(),
  rahmen = {};
const bild = (file, rect) => {
  if (!cache.has(file))
    cache.set(
      file,
      read(
        phase === 'alt' && file.startsWith('/sprites/props/')
          ? execFileSync('git', ['show', (process.env.PT_BASIS || 'origin/main') + ':public' + file])
          : 'public' + file,
      ),
    );
  return crop(cache.get(file), rect);
};
mkdirSync(dir + '/' + phase, { recursive: true });
for (const [id, { data, rows }] of Object.entries(aufbau)) {
  const img = blank(data[0].length * 16, data.length * 16, rgba('24242b'));
  const out = [];
  for (const [iy, r] of data.entries())
    for (const [ix, t] of r.entries()) {
      const cut = kacheln.get(t);
      if (!cut) continue;
      const [file] = cut,
        rect = cut.slice(1, 5),
        x = ix * 16,
        y = iy * 16;
      if (!file.startsWith('/sprites/')) continue;
      const piece = bild(file, rect);
      paste(img, piece, x, y);
      if (file.startsWith('/sprites/facades/'))
        out.push({
          key: 'tiles',
          frame: String(t),
          file,
          rect,
          x,
          y,
          w: 16,
          h: 16,
          ox: 0,
          oy: 0,
          type: 'Fassade',
        });
    }
  for (const r of rows.sort((a, b) => a.depth - b.depth)) {
    const { key, originX: ox, originY: oy } = r;
    const im = sizes[key],
      frame = Number(r.frame) || 0;
    let file = im.file,
      rect;
    if (!file) {
      const cut = cuts[key][frame] ?? cuts[key][0];
      file = cut[0];
      rect = cut.slice(1, 5);
    } else {
      const w = im.config?.frameWidth ?? im.width,
        h = im.config?.frameHeight ?? im.height,
        n = Math.floor(im.width / w);
      rect = [(frame % n) * w, Math.floor(frame / n) * h, w, h];
    }
    if (!file.startsWith('/sprites/')) continue;
    const w = Math.min(r.displayWidth, rect[2]),
      h = Math.min(r.displayHeight, rect[3]);
    const x = Math.round(r.x - ox * w),
      y = Math.round(r.y - oy * h);
    const a = bild(file, rect);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const v = a.p[j * a.w + (r.flip ? a.w - i - 1 : i)];
        if (v >>> 24 && x + i >= 0 && y + j >= 0 && x + i < img.w && y + j < img.h)
          img.p[(y + j) * img.w + x + i] = v;
      }
    if (/^\/sprites\/(props|facades)\//.test(file))
      out.push({ key, frame: String(frame), file, rect, x, y, w, h, ox, oy, type: 'Sprite' });
  }
  rahmen[id] = out;
  save(dir + '/' + phase + '/' + id + '.png', img);
}
writeFileSync(dir + '/rahmen.json', JSON.stringify(rahmen));
