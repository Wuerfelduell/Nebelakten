// Offline-Vergleich der im Dauerlauf nachgewiesenen Halter.
// Aufruf: node tools/dauerlauf/halter.mjs <Berichtsordner>
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { leseHeapSnapshot } from './heap.mjs';

async function zaehleHalter(datei) {
  const { meta, knoten, kanten, namen } = await leseHeapSnapshot(datei);
  const breite = meta.node_fields.length, schritt = meta.edge_fields.length;
  const knotenName = meta.node_fields.indexOf('name'), anzahlKanten = meta.node_fields.indexOf('edge_count');
  const kantenArt = meta.edge_fields.indexOf('type'), kantenName = meta.edge_fields.indexOf('name_or_index');
  const zielFeld = meta.edge_fields.indexOf('to_node');
  const arten = meta.edge_types[kantenArt];
  const knotenAnzahl = knoten.length / breite;
  const start = new Uint32Array(knotenAnzahl + 1);
  for (let i = 0; i < knotenAnzahl; i++) start[i + 1] = start[i] + schritt * knoten[i * breite + anzahlKanten];

  const ziel = (k) => kanten[k + zielFeld] / breite;
  const name = (i) => i >= 0 ? namen[knoten[i * breite + knotenName]] : null;
  function* ausgaenge(i, art) {
    if (i < 0) return;
    for (let k = start[i]; k < start[i + 1]; k += schritt) {
      if (arten[kanten[k + kantenArt]] === art) yield k;
    }
  }
  function feld(i, schluessel, art = 'property') {
    for (const k of ausgaenge(i, art)) {
      if (namen[kanten[k + kantenName]] === schluessel) return ziel(k);
    }
    return -1;
  }

  const toteTexte = new Set(), toteUniforms = new Set();
  let ritualInstanzen = 0;
  for (let i = 0; i < knotenAnzahl; i++) {
    // I18n markiert Phaser-Texte mit __de. Nach Phaser.destroy ist scene undefined.
    // ECMAScript-Sets verweisen in V8 über eine interne Tabelle auf ihre Mitglieder.
    if (name(i) === 'Set') {
      for (const k of ausgaenge(feld(i, 'table', 'internal'), 'internal')) {
        const text = ziel(k);
        if (feld(text, '__de') < 0 || name(feld(text, 'type')) !== 'Text') continue;
        const szene = name(feld(text, 'scene'));
        if (szene === 'undefined' || szene === 'null') toteTexte.add(text);
      }
    }
    for (const k of ausgaenge(i, 'property')) {
      const eigenschaft = namen[kanten[k + kantenName]];
      // Diese vier eigenen Felder legt der Konstruktor von HalbgottRitual an.
      if (eigenschaft === 'fxQueue' && feld(i, 'keys') >= 0 && feld(i, 'gfx') >= 0 && feld(i, 'seen') >= 0) {
        ritualInstanzen++;
      }
      if (eigenschaft === 'glUniformLocationWrappers') {
        for (const index of ausgaenge(ziel(k), 'element')) {
          const wrapper = ziel(index);
          if (name(feld(feld(wrapper, 'program'), 'webGLProgram')) === 'null') toteUniforms.add(wrapper);
        }
      }
    }
  }
  return { toteTexte: toteTexte.size, ritualInstanzen, toteUniforms: toteUniforms.size };
}

if (process.argv.length !== 3) throw Error('Aufruf: node tools/dauerlauf/halter.mjs <Berichtsordner>');
const ordner = resolve(process.argv[2]);
const { metadata, snapshots } = JSON.parse(await readFile(resolve(ordner, 'daten.json'), 'utf8'));
if (snapshots?.length !== 2) throw Error('Der Bericht muss zwei abgeschlossene Heap-Snapshots enthalten.');
const [a, b] = snapshots.toSorted((x, y) => x.sekunden - y.sekunden);
// Jede Aufnahme wird ausgewertet und freigegeben, bevor die nächste geladen wird.
const vorher = await zaehleHalter(resolve(ordner, a.pfad));
const nachher = await zaehleHalter(resolve(ordner, b.pfad));
const minute = (s) => (s / 60).toLocaleString('de-DE', { maximumFractionDigits: 2 });
console.log(`${metadata.modus} · Vergleich der Heap-Snapshots\n`);
console.log(`| Halter | Minute ${minute(a.sekunden)} | Minute ${minute(b.sekunden)} | Differenz |`);
console.log('|---|---:|---:|---:|');
const zeilen = [
  ['toteTexte', 'Zerstörte Phaser-Texte in Sets'],
  ['ritualInstanzen', 'HalbgottRitual-Instanzen'],
  ['toteUniforms', 'Uniform-Wrapper gelöschter Programme'],
];
for (const [k, label] of zeilen) {
  const delta = nachher[k] - vorher[k];
  console.log(`| ${label} | ${vorher[k]} | ${nachher[k]} | ${delta > 0 ? '+' : ''}${delta} |`);
}
