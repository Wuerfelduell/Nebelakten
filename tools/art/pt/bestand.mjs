// node tools/art/pt/bestand.mjs /tmp/pt alt|neu
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { rangwert, pixelwerte, umfeld, mean, round } from './messung.mjs';
import { execFileSync } from 'node:child_process';
import { read, crop } from './pixel.mjs';
const [, , dir, phase] = process.argv;
const json = (file) => JSON.parse(readFileSync(file));
const daten = json(join(dir, 'rahmen.json'));
const sonde =
  process.argv.includes('--sonde') && existsSync('look-sonde/objekte.json')
    ? json('look-sonde/objekte.json')
    : {};
const refs = new Map(),
  auswahl = new Map();
const key = (k, f) => k + '#' + f;
for (const rows of Object.values(daten))
  for (const o of rows) {
    if (o.file) refs.set(key(o.key, o.frame), o);
  }
const fehlt = new Set(),
  gruppen = new Map();
for (const [id, rows] of Object.entries(daten)) {
  const img = read(join(dir, phase, id + '.png'));
  const aktuell = [...rows];
  // Gleiche Platzierungen aus beiden Läufen nur einmal zählen.
  // Die Sonde wartet länger und sieht gelegentlich weitere Objekte.
  const ueber = new Map();
  for (const o of rows) {
    const k = key(o.key, o.frame);
    ueber.set(k, 1 + (ueber.get(k) ?? 0));
  }
  for (const [k, f, x, y, , w, h, typ] of sonde[id]?.objs ?? []) {
    const tag = key(k, f);
    if (ueber.get(tag) > 0) {
      ueber.set(tag, ueber.get(tag) - 1);
      continue;
    }
    const r = refs.get(tag);
    if (!r) {
      if (['Sprite', 'Image'].includes(typ)) fehlt.add(tag);
      continue;
    }
    aktuell.push({ ...r, x: Math.round(x - r.ox * w), y: Math.round(y - r.oy * h), w, h });
  }
  for (const o of aktuell) {
    const { key: k, file, rect, x, y, w, h } = o;
    const g = file.split('/')[2] || o.type;
    if (!gruppen.has(g)) gruppen.set(g, new Set());
    gruppen.get(g).add(k);
    if (!/^\/sprites\/(props|facades)\//.test(file)) continue;
    const tag = file + '@' + rect;
    if (!auswahl.has(tag)) auswahl.set(tag, { datei: 'public' + file, rect, namen: new Set(), orte: [] });
    const v = auswahl.get(tag);
    v.namen.add(k);
    v.orte.push({ id, x, y, w, h, um: umfeld(img, o) });
  }
}
for (const [g, s] of gruppen) console.log(g, s.size, [...s].slice(0, 8).join(' '));
console.log('In Sonde zusätzlich, ohne Quelle', fehlt.size, [...fehlt].slice(0, 25));
const blatt = new Map();
const liste = [];
for (const o of auswahl.values()) {
  const { datei, rect, orte } = o;
  if (!blatt.has(datei))
    blatt.set(
      datei,
      read(
        phase === 'alt'
          ? execFileSync('git', ['show', (process.env.PT_BASIS || 'origin/main') + ':' + datei])
          : datei,
      ),
    );
  const m = pixelwerte(crop(blatt.get(datei), rect));
  if (!m.deck) {
    console.log('Leerer Frame', datei, rect);
    continue;
  }
  const namen = [...o.namen].sort();
  const karten = [...new Set(orte.map((p) => p.id))].sort();
  const n = orte.length;
  const um = orte.map((p) => p.um).filter((v) => v !== null);
  const umgebung = um.length ? round(mean(um)) : null;
  const delta = um.length ? round(m.hell - umgebung) : null;
  const hoehe = round((m.box[3] * mean(orte.map((p) => p.h))) / rect[3]);
  const figur = round(hoehe / 29.5);
  Object.assign(m, { umgebung, delta, hoehe, figur });
  Object.assign(m, rangwert(m, namen, n, karten));
  liste.push({ ...o, namen, karten, n, m });
}
liste.sort(
  (a, b) =>
    b.m.wert - a.m.wert || a.datei.localeCompare(b.datei) || a.rect[1] - b.rect[1] || a.rect[0] - b.rect[0],
);
liste.forEach((v, i) => (v.rang = i + 1));
writeFileSync(join(dir, phase + '.json'), JSON.stringify(liste));
console.log(Object.keys(daten).length, 'Karten', liste.length, 'Objekte', blatt.size, 'Blätter');
