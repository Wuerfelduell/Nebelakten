import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { OBERHAUPT_PFADE, EIGENE_BLAETTER } from '../src/data/skriptSheets.js';
import { BATTLE_SHEETS, TURN_PORTRAIT_URLS, GEGNER_VARIANTEN } from '../src/world/assets.js';

const pngSize = (f) => { const b = readFileSync(new URL(`../public/sprites/${f}`, import.meta.url)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };

test('Codex EP2: jedes Gilden-Oberhaupt hat eigenes Kampfblatt und Zugbild', () => {
  assert.equal(OBERHAUPT_PFADE.length, 10);
  for (const p of OBERHAUPT_PFADE) {
    const k = `enemy_o3_oberhaupt_${p}`;
    assert.deepEqual(BATTLE_SHEETS[k], [`battle/${k}.png`, 96]);
    assert.deepEqual(pngSize(`battle/${k}.png`), [576, 576], k);
    assert.deepEqual(pngSize(`ui/zug_o3_oberhaupt_${p}.png`), [32, 32], p);
    assert.equal(GEGNER_VARIANTEN[k], `hg_battle_${p}`);
    assert.ok(EIGENE_BLAETTER.has(k), `${k} ohne Elite-Tönung`);
    assert.ok(TURN_PORTRAIT_URLS[`o3_${p}_tiefe`][0].endsWith(`ui/zug_o3_oberhaupt_${p}.png`));
  }
});
