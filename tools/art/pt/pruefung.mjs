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
const file = dir + 'pruefung.txt',
  roh = readFileSync(file, 'utf8').split('\nPT · Prüfung')[0].trimEnd();
writeFileSync(file, roh + '\n\n' + bericht.join('\n') + '\n');
console.log(bericht.at(-1));
