// node tools/art/pt/bestand.mjs /tmp/pt alt|neu
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { rangwert, pixelwerte, umfeld, mean, round } from './messung.mjs';
import { execFileSync } from 'node:child_process';
import { read, crop } from './pixel.mjs';
const [, , dir, phase] = process.argv;
const json = (file) => JSON.parse(readFileSync(file));
// Nur vollständige Aufnahmen verwenden. Ein abgebrochener Lauf kann die Liste
// der Rechtecke bereits geschrieben haben, während das Kartenbild noch fehlt.
const spuren = process.argv.includes('--frames') ? 'look-sonde' : join(dir, phase);
const endung = process.argv.includes('--frames') ? '.frames.json' : '.json';
const daten = process.argv.includes('--browser')
  ? Object.fromEntries(
      readdirSync(join(dir, phase))
        .filter((name) => name.endsWith('.png'))
        .map((name) => name.slice(0, -4))
        .filter((id) => existsSync(join(spuren, id + endung)))
        .map((id) => [id, json(join(spuren, id + endung))]),
    )
  : json(join(dir, 'rahmen.json'));
if (!Object.keys(daten).length) throw Error('Keine vollständigen Kartenaufnahmen');
const sonde =
  process.argv.includes('--sonde') && existsSync('look-sonde/objekte.json')
    ? json('look-sonde/objekte.json')
    : {};
if (process.argv.includes('--sonde')) {
  const karten = Object.keys(daten);
  if (karten.length !== 80 || karten.some((id) => !sonde[id]?.objs)) throw Error('Sondenlauf unvollständig');
  const anzahl = karten.reduce((n, id) => n + sonde[id].objs.length, 0);
  writeFileSync(join(dir, 'umfang.json'), JSON.stringify({ karten: karten.length, anzahl }));
}
const refs = new Map(),
  auswahl = new Map();
const key = (k, f) => k + '#' + f;
for (const rows of Object.values(daten))
  for (const o of rows) {
    if (o.file) refs.set(key(o.key, o.frame), o);
  }
const fehlt = new Set(),
  gruppen = new Map();
// Zwischen dem Blick der Sonde und der unmittelbar folgenden Abfrage der
// Quellrechtecke kann die Animation weiterschalten. Solche Bilder über
// denselben Texturaufbau auflösen, ohne das Folgeframe doppelt zu zählen.
const quelle = process.argv.includes('--quellen')
  ? process.argv[process.argv.indexOf('--quellen') + 1]
  : null;
const cuts = quelle ? json(join(quelle, 'cuts.json')) : {};
const groessen = quelle ? json(join(quelle, 'groessen.json')) : {};
function zwischenbild(k, f) {
  const beispiel = [...refs.values()].find((o) => o.key === k);
  const blatt = groessen[k],
    cut = cuts[k]?.[f];
  const file = beispiel?.file ?? cut?.[0] ?? blatt?.file;
  if (!file || !/^\/sprites\/(props|facades)\//.test(file)) return;
  let rect;
  if (cut) rect = cut.slice(1, 5);
  else if (blatt?.config?.frameWidth && /^\d+$/.test(f)) {
    const { frameWidth: w, frameHeight: h } = blatt.config,
      spalten = Math.floor(blatt.width / w);
    rect = [(Number(f) % spalten) * w, Math.floor(Number(f) / spalten) * h, w, h];
  } else if (k === 'kgl_staende' && /_\d+$/.test(f)) {
    const name = f.replace(/_\d+$/, '');
    const vorlage = [...refs.values()].find((o) => o.key === k && o.frame.replace(/_\d+$/, '') === name);
    if (vorlage) {
      const [, y, w, h] = vorlage.rect;
      rect = [Number(f.split('_').at(-1)) * w, y, w, h];
    }
  }
  if (!rect) throw Error('Fehlende Objektquelle ' + key(k, f));
  return { ox: 0.5, oy: 0.5, ...beispiel, key: k, frame: f, file, rect };
}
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
    const r = refs.get(tag) ?? zwischenbild(k, f);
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
