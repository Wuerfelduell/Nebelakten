// node tools/art/pt/pruefung.mjs [Basis] nach python3 tools/codex/pruefen.py PT
// Erfordert pngjs (auch extern per NODE_PATH möglich).
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { read, crop } from './pixel.mjs';
import { pixelwerte, round } from './messung.mjs';
const dir = 'docs/art/vergleich_PT/';
const liste = JSON.parse(readFileSync(dir + 'liste.json', 'utf8'));
const basis = process.argv[2] ?? 'origin/main';
const git = (...args) => execFileSync('git', args);
const dateien = [...new Set(liste.map((o) => o.datei))].sort();
assert.deepEqual(
  git('diff', '--name-only', basis, '--', 'public/sprites').toString().trim().split('\n').sort(),
  dateien,
);
assert(liste.length >= 60 && liste.length <= 80);
const bericht = [
  'PT · Prüfung der Einzelrechtecke gegen ' + git('rev-parse', basis).toString().trim(),
  'Alle Koordinaten in Pixeln ab links oben. Reihenfolge x, y, Breite, Höhe.',
  'Quote wie im Standardprüfer über die Vereinigung aller vorher oder nachher sichtbaren Pixel.',
  'Der Vergleich außerhalb der Masken schließt auch das RGB transparenter Pixel ein.',
  '',
];
let rest = 0,
  min = 100;
for (const datei of dateien) {
  const a = read(git('show', basis + ':' + datei)),
    b = read(datei);
  assert(a.w === b.w && a.h === b.h, datei);
  const mask = new Uint8Array(a.w * a.h);
  const farben = new Set(b.p.filter((v) => v >>> 24));
  assert(farben.size <= 40 && b.p.every((v) => !(v >>> 24) || v >>> 24 === 255), datei);
  bericht.push(datei + '  ' + b.w + '×' + b.h + ' px unverändert, ' + farben.size + ' Farben, Alpha 0/255');
  for (const { rect, namen } of liste.filter((o) => o.datei === datei)) {
    const [x, y, w, h] = rect,
      vor = crop(a, rect),
      nach = crop(b, rect);
    let sichtbar = 0,
      diff = 0;
    for (let i = 0; i < vor.p.length; i++) {
      const j = (y + Math.floor(i / w)) * a.w + x + (i % w);
      assert(!mask[j], 'Überlappung ' + datei);
      mask[j] = 1;
      if ((vor.p[i] | nach.p[i]) >>> 24) {
        sichtbar++;
        if (vor.p[i] !== nach.p[i]) diff++;
      }
    }
    const p = round((diff * 100) / sichtbar),
      m = pixelwerte(nach),
      v = pixelwerte(vor);
    const fuss = m.box[1] + m.box[3] - v.box[1] - v.box[3];
    assert(
      p >= 40 && !m.halb && !m.block && !m.tuerkis && !fuss,
      JSON.stringify({ datei, rect, p, m, fuss }),
    );
    min = Math.min(min, p);
    bericht.push(
      '  [' +
        rect +
        '] ' +
        namen.join(', ') +
        '  ' +
        diff +
        '/' +
        sichtbar +
        ' = ' +
        p +
        ' %  Fuß Δ ' +
        fuss +
        ' px, 7×7-Felder 0, Türkis am Rand 0',
    );
  }
  let n = 0;
  for (let i = 0; i < a.p.length; i++)
    if (!mask[i]) {
      assert.equal(a.p[i], b.p[i], datei + ' Pixel ' + i);
      n++;
    }
  rest += n;
  bericht.push('  Außerhalb aller Ersetzungen ' + n + ' Pixel geprüft, 0 abweichend.', '');
}
bericht.push(
  'PT bestanden · ' +
    liste.length +
    ' Rechtecke, Minimum ' +
    min +
    ' %, ' +
    dateien.length +
    ' Blätter, ' +
    rest +
    ' übrige Pixel unverändert.',
);
// Eine teilweise Verdeckung durch Figuren ist zulässig. Für jedes Motiv
// zählen nur zuvor und danach sichtbare Pixel, deren Farbe sich geändert hat.
const lauf = process.argv[3];
if (lauf) {
  const key = (o) => o.datei + '@' + o.rect;
  const index = (name) =>
    new Map(JSON.parse(readFileSync(lauf + '/' + name + '.json')).map((o) => [key(o), o]));
  const alt = index('alt'),
    neu = index('neu');
  const orte = new Map(),
    treffer = new Map(),
    raster = new Map();
  for (const o of liste) {
    const tag = key(o),
      a = alt.get(tag),
      b = neu.get(tag);
    const ort = (p) => [p.id, p.x, p.y, p.w, p.h].join(',');
    assert.deepEqual(a.orte.map(ort).sort(), b.orte.map(ort).sort(), tag);
    assert.equal(a.n, o.anzahl);
    const vor = crop(read(git('show', basis + ':' + o.datei)), o.rect);
    const nach = crop(read(o.datei), o.rect);
    raster.set(tag, { vor, nach });
    for (const p of a.orte) {
      if (!orte.has(p.id)) orte.set(p.id, []);
      orte.get(p.id).push({ tag, p });
    }
  }
  for (const [id, eintraege] of orte) {
    const a = read(lauf + '/alt/' + id + '.png'),
      b = read(lauf + '/neu/' + id + '.png');
    assert(a.w === b.w && a.h === b.h, id);
    for (const { tag, p } of eintraege) {
      const { vor, nach } = raster.get(tag);
      let n = 0,
        wechselt = 0,
        belegt = 0;
      for (let y = 0; y < p.h; y++)
        for (let x = 0; x < p.w; x++) {
          if (p.x + x < 0 || p.y + y < 0 || p.x + x >= a.w || p.y + y >= a.h) continue;
          const i = Math.floor(((y + 0.5) * vor.h) / p.h) * vor.w + Math.floor(((x + 0.5) * vor.w) / p.w);
          const j = (p.y + y) * a.w + p.x + x;
          if (vor.p[i] !== nach.p[i] && vor.p[i] >>> 24 && nach.p[i] >>> 24) {
            belegt++;
            if (a.p[j] !== b.p[j]) wechselt++;
            if (a.p[j] === vor.p[i] && b.p[j] === nach.p[i]) n++;
          }
        }
      if (n > (treffer.get(tag)?.n ?? -1)) treffer.set(tag, { n, id, belegt, wechselt });
    }
  }
  bericht.push(
    '',
    'Browser · identische Positionen und Anzeigegrößen in ALT und NEU auf allen ' +
      orte.size +
      ' betroffenen Karten.',
    'Je Motiv die Stelle mit den meisten direkt im Bild bestätigten Farbwechseln. Überdeckungen zählen nicht.',
  );
  for (const o of liste) {
    const { n, id, belegt, wechselt } = treffer.get(key(o));
    bericht.push(
      '  ' +
        o.namen.join(', ') +
        ' · ' +
        id +
        ' · ' +
        n +
        ' exakte Farbwechsel' +
        (n
          ? ''
          : ' · ' +
            wechselt +
            '/' +
            belegt +
            ' geänderte Bildpunkte im Ausschnitt, keine exakte Übereinstimmung mit den Blattfarben beider Stände'),
    );
  }
  bericht.push(
    [...treffer.values()].filter((o) => o.n > 0).length +
      ' von ' +
      liste.length +
      ' Motiven mit direkt nachgewiesenem Farbwechsel im Browserbild.',
  );
}
const file = dir + 'pruefung.txt',
  roh = readFileSync(file, 'utf8').split('\nPT · Prüfung')[0].trimEnd();
writeFileSync(file, roh + '\n\n' + bericht.join('\n') + '\n');
console.log(bericht.at(-1));
