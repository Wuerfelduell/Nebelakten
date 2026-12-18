// Prüfung K4–K7 Reste (16.12., OA L14 / OB L8–L9): zusammengesetzte Ritual- und Aufstiegstexte im englischen Modus
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { loadContent } from './helpers.js';
import { lookup, setDict } from '../src/core/I18n.js';
import { ASCENSION_TEXT } from '../src/core/Pathways.js';
import { mitArtikel } from '../src/core/Grammatik.js';

const dir = new URL('../src/i18n/en/', import.meta.url);
setDict(Object.assign({}, ...readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(new URL(f, dir))))));
const c = loadContent();
const DEUTSCH = /\b(?:steht gerade still|Weiter|Proben ohne Fehler|Man nennt|Aus dem Nebel|besiegt|der|die|das|und)\b/;
const pruefe = (s) => { const en = lookup(s); assert.ok(en && !DEUTSCH.test(en), `${s}\n=> ${en}`); };

const hoch = [];
for (const [pid, p] of Object.entries(c.pathways)) for (const seq of [3, 2, 1]) {
  const sd = p.seqs?.[seq];
  if (sd?.ritual?.hoch) hoch.push({ pid, seq, h: sd.ritual.hoch, sd });
}

test('Ritualschritte mit Zähler und Pausenzusatz sind englisch', () => {
  assert.ok(hoch.length >= 10);
  for (const { h } of hoch) for (const s of h.steps) {
    if (s.type === 'zeit') {
      pruefe(`○ ${s.text} (0/${s.sek} s${s.maps ? `, 0/${s.maps} Gebiete` : ''}, steht gerade still)`);
      pruefe(`${s.text} (12/${s.sek} s${s.maps ? `, 1/${s.maps} Gebiete` : ''})`);
    } else if (s.type === 'kampf' || s.type === 'probe') pruefe(`○ ${s.text} (3/${s.n})`);
  }
});

test('Folgeschritt „Weiter: …“ ist englisch', () => {
  for (const { h } of hoch) for (const s of h.steps.slice(1)) {
    pruefe(`Weiter: ${s.text}.`);
    pruefe(`25 Proben ohne Fehler. Weiter: ${s.text}.`);
  }
});

test('Aufstiegszeile mit Sequenzname und Rang ist englisch', () => {
  for (const { seq, sd } of hoch) {
    pruefe(`Du bist jetzt Sequenz ${seq}: ${sd.name}. ${ASCENSION_TEXT[seq].rank}`);
  }
});

test('Grenzwächter mit Artikel im Auftrittstext ist englisch', () => {
  const namen = Object.values(c.encounters).map((e) => e.name).filter((n) => /^Grenzwächter /.test(n ?? ''));
  assert.ok(namen.length);
  for (const n of namen) pruefe(`Die Welt hält den Atem an. Aus dem Nebel tritt ${mitArtikel(n)}, größer als alles, was du je gesehen hast. Er kämpft mit deinem eigenen Pfad. Besiege ihn.`);
});
