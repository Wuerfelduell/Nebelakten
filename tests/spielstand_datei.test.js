// Spielstand-Datei-Export/-Import (07.12. für die Testphase wieder an, vor EA wieder aus) und Albtraum-Sperre.
// Vor dem EA-Launch: SPIELSTAND_DATEI_AN auf false, dann den ersten Test auf false umstellen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createSaves, SPIELSTAND_DATEI_AN, ALBTRAUM_DATEI, exportierbar } from '../src/core/Spielstaende.js';
import { SAVE_REV } from '../src/core/GameState.js';

const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
const stand = (extra = {}) => ({ v: 4, rev: SAVE_REV, map: 'kg_kanal', flags: [], playTime: 5, clues: [], conclusions: [], quests: {}, ...extra });

test('Datei-Export/-Import ist in der Testphase an und hängt nur an einem Schalter', () => {
  assert.equal(SPIELSTAND_DATEI_AN, true);
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.match(main, /onExportSlot: SPIELSTAND_DATEI_AN \?/);
  assert.match(main, /onImportSlot: SPIELSTAND_DATEI_AN \?/);
});

test('Albtraum: weder Export noch Import, Löschung bleibt endgültig', () => {
  const s = createSaves(mem(), { rev: SAVE_REV });
  s.write(1, stand({ schwierigkeit: 'albtraum', flags: ['albtraum_fest'] }));
  assert.equal(s.exportText(1), null);
  assert.equal(exportierbar(s.valid(1)), false);
  // Datei von vorher (z. B. umgeschrieben) kommt nicht wieder rein, auch nicht mit nur einem der beiden Merkmale
  for (const d of [stand({ schwierigkeit: 'albtraum' }), stand({ flags: ['albtraum_fest'] })]) {
    assert.equal(s.importText(2, JSON.stringify({ art: 'nebelakten-spielstand', platz: 1, stand: d })).error, ALBTRAUM_DATEI);
    assert.equal(s.importText(2, JSON.stringify(d)).error, ALBTRAUM_DATEI);
  }
  assert.equal(s.valid(2), null);
  // andere Grade gehen
  s.write(3, stand({ schwierigkeit: 'schwer' }));
  assert.equal(exportierbar(s.valid(3)), true);
  assert.equal(s.importText(2, s.exportText(3)).ok, true);
});
