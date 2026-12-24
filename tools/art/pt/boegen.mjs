// node tools/art/pt/boegen.mjs /tmp/pt kontakt|objekte|karten
import { mkdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { crop, blank, read, paste, save, rgba } from './pixel.mjs';
import { join, basename } from 'node:path';
const [, , dir, art] = process.argv;
const out = 'docs/art/vergleich_PT';
mkdirSync(out, { recursive: true });
const json = (f) => JSON.parse(readFileSync(join(dir, f)));
const alt = json('alt.json'),
  kontakt = art === 'kontakt';
const auswahl = new Set(json('auswahl.json'));
const gruppe = kontakt ? alt.slice(0, 120) : alt.filter((o) => auswahl.has(o.rang));
const tone = rgba('191e2a'),
  panel = rgba('343e50'),
  gold = '#edc583',
  white = '#f4f3ea',
  grey = '#b6c3d5';
const pad = (n) => String(n).padStart(2, '0');
const cache = new Map();
function original(o) {
  if (!cache.has(o.datei))
    cache.set(
      o.datei,
      read(
        process.env.PT_ALT
          ? o.datei.replace('public', process.env.PT_ALT)
          : execFileSync('git', ['show', (process.env.PT_BASIS || 'origin/main') + ':' + o.datei]),
      ),
    );
  return crop(cache.get(o.datei), o.rect);
}
const clamp = (x, e) => Math.max(0, Math.min(x, e));
const kartenCache = new Map();
function karte(id) {
  if (!kartenCache.has(id)) {
    if (kartenCache.size > 7) kartenCache.delete(kartenCache.keys().next().value);
    kartenCache.set(id, read(join(dir, 'alt', id + '.png')));
  }
  return kartenCache.get(id);
}
function beispiel(o) {
  // Vorzugsweise ein Vorkommen mit wenig Überdeckung.
  const source = original(o);
  let best = -1,
    wahl;
  for (const p of o.orte.slice(0, 18)) {
    const map = karte(p.id);
    let hit = 0;
    for (let i = 0; i < source.p.length; i++) {
      const v = source.p[i];
      if (!(v >>> 24)) continue;
      const x = p.x + Math.floor((((i % source.w) + 0.5) * p.w) / source.w);
      const y = p.y + Math.floor(((Math.floor(i / source.w) + 0.5) * p.h) / source.h);
      if (v === map.p[y * map.w + x]) hit++;
    }
    if (hit > best) {
      best = hit;
      wahl = { p, map };
    }
    if (hit > o.m.deck * 0.9) break;
  }
  return wahl;
}
function header(labels, titel, sub) {
  labels.push(
    [
      24,
      32,
      'NEBELAKTEN     /     PT                                     ' + sub,
      14,
      gold,
      'DejaVu-Sans-Bold',
    ],
    [24, 71, titel, 28, white, 'DejaVu-Sans-Bold'],
  );
}
if (art === 'karten') {
  const count = {};
  for (const o of gruppe) for (const { id } of o.orte) count[id] = (count[id] || 0) + 1;
  const top = Object.entries(count)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 12);
  for (const [i, [id, n]] of top.entries()) {
    const a = read(join(dir, 'alt', id + '.png')),
      b = read(join(dir, 'neu', id + '.png'));
    if (a.w !== b.w || a.h !== b.h) throw Error(id);
    const s = a.w <= 480 ? 2 : 1,
      ww = s * a.w;
    const lab = [],
      img = blank(2 * ww + 72, a.h * s + 148, tone);
    header(lab, id + '   /   ' + n + ' Platzierungen', 'KARTEN     ' + pad(i + 1) + '   /   12     BROWSER');
    lab.push([24, 109, 'ALT', 16, grey], [ww + 48, 109, 'NEU', 16, gold]);
    paste(img, a, 24, 124, s);
    paste(img, b, ww + 48, 124, s);
    save(join(out, 'karten_alt_neu_' + pad(i + 1) + '_' + id + '.png'), img, lab);
    console.log(id, n);
  }
} else {
  for (let off = 0; off < gruppe.length; off += 12) {
    const block = gruppe.slice(off, off + 12),
      lab = [];
    const ww = Math.max(200, ...block.map((o) => o.rect[2] * 4));
    const hh = Math.max(152, ...block.map((o) => o.rect[3] * 4));
    const tw = ww * 2 + 36,
      th = hh + 100,
      nx = tw < 750 ? 3 : 2;
    const img = blank(nx * tw + 36, Math.ceil(block.length / nx) * th + 110, tone);
    header(
      lab,
      kontakt ? 'Original 4× und Kartenumgebung' : 'Original und Neuzeichnung in 4×',
      (kontakt ? 'BESTAND' : 'VERGLEICH') +
        '     ' +
        (off + 1) +
        '–' +
        (off + block.length) +
        '   /   ' +
        gruppe.length,
    );
    for (const [i, o] of block.entries()) {
      const x = 24 + (i % nx) * tw,
        y = 100 + Math.floor(i / nx) * th;
      const a = original(o),
        x2 = x + ww + 8;
      paste(img, blank(ww, hh, panel), x, y + 44);
      paste(img, a, x + Math.floor((ww - 4 * a.w) / 2), y + 44 + Math.floor((hh - 4 * a.h) / 2), 4);
      lab.push(
        [x, y + 13, '#' + o.rang + '   ' + o.namen[0].slice(0, 42), 15, white, 'DejaVu-Sans-Bold'],
        [x, y + 34, basename(o.datei) + '    [' + o.rect + ']', 13, grey],
      );
      if (kontakt) {
        const { p, map } = beispiel(o);
        const s = (p.w + 16) * 2 <= ww && (p.h + 16) * 2 <= hh ? 2 : 1;
        const w = Math.min(map.w, Math.floor(ww / s)),
          h = Math.min(map.h, Math.floor(hh / s));
        const mx = clamp(Math.round(p.x + (p.w - w) / 2), map.w - w),
          my = clamp(Math.round(p.y + (p.h - h) / 2), map.h - h);
        paste(img, crop(map, [mx, my, w, h]), x2, y + 44, s);
        lab.push(
          [x, y + hh + 65, 'Wert ' + o.m.wert + '   /   ' + o.n + ' Vorkommen', 13, gold],
          [x2, y + hh + 65, p.id, 13, grey],
        );
      } else {
        const b = crop(read(o.datei), o.rect);
        paste(img, blank(ww, hh, panel), x2, y + 44);
        paste(img, b, x2 + Math.floor((ww - 4 * b.w) / 2), y + 44 + Math.floor((hh - 4 * b.h) / 2), 4);
        lab.push([x, y + hh + 65, 'ALT', 13, grey], [x2, y + hh + 65, 'NEU', 13, gold]);
      }
    }
    const name = (kontakt ? 'kontakt_' : 'objekte_alt_neu_') + pad(off / 12 + 1) + '.png';
    save(join(out, name), img, lab);
    console.log(name);
  }
}
