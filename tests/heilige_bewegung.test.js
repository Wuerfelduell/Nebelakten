// Seq-3-Gestalten (Heilige der Höfe): mehr Bewegung in Angriff, Spezial und Niederlage (tools/art/heilige_bewegung/bewegung.py)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { BATTLE_SHEETS, HG_PATHS } from '../src/world/assets.js';

const man = JSON.parse(readFileSync(new URL('../public/sprites/manifest-heilige.json', import.meta.url), 'utf8'));

/** kleiner PNG-Leser (8 bit RGBA, ohne Interlace) */
function png(url) {
  const b = readFileSync(url);
  let p = 8;
  let w = 0;
  let h = 0;
  const idat = [];
  while (p < b.length) {
    const len = b.readUInt32BE(p);
    const typ = b.toString('ascii', p + 4, p + 8);
    const d = b.subarray(p + 8, p + 8 + len);
    if (typ === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); assert.equal(d[8], 8); assert.equal(d[9], 6); assert.equal(d[12], 0); }
    if (typ === 'IDAT') idat.push(d);
    p += 12 + len;
  }
  const roh = inflateSync(Buffer.concat(idat));
  const out = Buffer.alloc(w * h * 4);
  const st = w * 4;
  for (let y = 0; y < h; y++) {
    const f = roh[y * (st + 1)];
    for (let i = 0; i < st; i++) {
      const x = roh[y * (st + 1) + 1 + i];
      const a = i >= 4 ? out[y * st + i - 4] : 0;
      const o = y > 0 ? out[(y - 1) * st + i] : 0;
      const c = y > 0 && i >= 4 ? out[(y - 1) * st + i - 4] : 0;
      let v = x;
      if (f === 1) v = x + a; else if (f === 2) v = x + o; else if (f === 3) v = x + ((a + o) >> 1);
      else if (f === 4) { const q = a + o - c; const pa = Math.abs(q - a); const pb = Math.abs(q - o); const pc = Math.abs(q - c); v = x + (pa <= pb && pa <= pc ? a : pb <= pc ? o : c); }
      out[y * st + i] = v & 255;
    }
  }
  return { w, h, px: (x, y) => out.subarray((y * w + x) * 4, (y * w + x) * 4 + 4) };
}
const zelle = (im, i, fn) => { for (let y = 0; y < 96; y++) for (let x = 0; x < 96; x++) fn(x, y, im.px((i % 6) * 96 + x, Math.floor(i / 6) * 96 + y)); };
const umriss = (im, i) => { let x0 = 96; let y0 = 96; let x1 = -1; let y1 = -1; zelle(im, i, (x, y, p) => { if (p[3]) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } }); return [x0, y0, x1, y1]; };
const unterschied = (im, i, j) => { let n = 0; const a = []; zelle(im, i, (x, y, p) => a.push(p.join())); let k = 0; zelle(im, j, (x, y, p) => { if (p.join() !== a[k++]) n++; }); return n; };

for (const p of HG_PATHS) {
  test('Heiliger ' + p + ': Raster, Palette und Alpha unverändert, Angriff holt aus, Spezial wirkt, Niederlage liegt', () => {
    const a = man.assets.find((x) => x.id === 'enemy_hs_heiliger_' + p);
    assert.deepEqual(BATTLE_SHEETS['enemy_hs_heiliger_' + p], [a.file, 96]);
    const im = png(new URL('../public/sprites/' + a.file, import.meta.url));
    assert.deepEqual([im.w, im.h], [576, 576]);
    const pal = new Set(a.palette.map((h) => h.toLowerCase()));
    const hex = (q) => '#' + [...q.subarray(0, 3)].map((v) => v.toString(16).padStart(2, '0')).join('');
    for (let i = 0; i < 36; i++) zelle(im, i, (x, y, q) => { assert.ok(q[3] === 0 || q[3] === 255); if (q[3]) assert.ok(pal.has(hex(q)), p + ' Farbe ' + hex(q)); });
    for (const s of [6, 12]) { assert.ok(unterschied(im, s, s + 1) > 300 && unterschied(im, s + 1, s + 2) > 200, p + ' Ausholen ' + s); }
    assert.ok(unterschied(im, 18, 21) > 1500, p + ' Spezial');
    const [x0, y0, x1, y1] = umriss(im, 35);
    assert.ok(x1 - x0 > 1.1 * (y1 - y0), p + ' liegt am Ende');
  });
}
