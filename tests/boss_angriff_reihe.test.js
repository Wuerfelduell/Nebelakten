// Boss-Video 16.12.: 24 Bosse (Wächter __w_/__wt_, Engel, Wetherby) spielten beim normalen Angriff keine Animation,
// weil ihre Blätter nur attack1/attack2 haben und kein Alias auf `attack` zeigte. Jeder Boss mit attack1 muss angreifen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { kampfReihe, battleSheetDef, kampfBlattKandidaten } from '../src/world/assets.js';
import { loadContent } from './helpers.js';

const dir = new URL('../public/sprites/', import.meta.url);
const json = {};
for (const f of readdirSync(dir).filter((f) => /^manifest-.*\.json$/.test(f))) {
  const key = 'manifest' + f.slice(9, -5).replace(/[-_](\w)/g, (_, c) => c.toUpperCase()).replace(/^\w/, (c) => c.toUpperCase());
  json[key] = JSON.parse(readFileSync(new URL(f, dir), 'utf8'));
}
const scene = { cache: { json: { get: (k) => json[k] } } };

test('Boss-Angriff: jeder Boss mit attack1-Reihe spielt beim normalen Angriff eine Animation', () => {
  const content = loadContent();
  const ohne = [];
  let geprueft = 0;
  for (const [id, e] of Object.entries(content.encounters)) {
    if (!e.boss) continue;
    const sheet = kampfBlattKandidaten(id, e).find(Boolean);
    const def = sheet && battleSheetDef(scene, sheet);
    if (!def?.animations?.attack1) continue;
    geprueft++;
    if (!kampfReihe(def, sheet, 'attack')) ohne.push(`${id} (${sheet})`);
  }
  assert.ok(geprueft > 40, `nur ${geprueft} Bosse geprüft`);
  assert.deepEqual(ohne, []);
});

test('Boss-Angriff: Wächter-Varianten erben die Aliasse ihres Basisblatts', () => {
  const def = battleSheetDef(scene, 'hg_schwellenwaechter');
  assert.equal(kampfReihe(def, 'hg_schwellenwaechter__wt_eisen', 'attack'), 'attack1');
  assert.equal(kampfReihe(def, 'hg_grenzwaechter__w_laterne', 'heavy'), 'attack2');
  assert.equal(kampfReihe(def, 'hg_schwellenwaechter__w_faden', 'special'), 'special');
  assert.equal(kampfReihe(def, 'enemy_k4s_wetherby', 'attack'), 'attack1');
});

test('Angriff: jede Begegnung (nicht nur Bosse) mit attack1-Reihe spielt beim normalen Angriff eine Animation', () => {
  const content = loadContent();
  const ohne = [];
  for (const [id, e] of Object.entries(content.encounters)) {
    const sheet = kampfBlattKandidaten(id, e).find(Boolean);
    const def = sheet && battleSheetDef(scene, sheet);
    if (!def?.animations?.attack1) continue;
    if (!kampfReihe(def, sheet, 'attack')) ohne.push(`${id} (${sheet})`);
  }
  assert.deepEqual(ohne, []);
});
