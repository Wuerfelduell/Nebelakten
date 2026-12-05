import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { KULISSENATLAS_BATTLE, BATTLE_BACKGROUNDS } from '../src/world/assets.js';
import { loadContent } from './helpers.js';

// Codex-Eingang kulissenatlas-200-b: 28 Szenenbilder als eigene Kampfkulissen
const content = loadContent();
const sprite = (p) => new URL(`../public/sprites/${p}`, import.meta.url);

test('Kulissenatlas: jede Kulisse liegt als 480x270-PNG vor und hängt an einem echten Ort', () => {
  const keys = Object.values(KULISSENATLAS_BATTLE);
  assert.equal(keys.length, 28);
  assert.equal(new Set(keys).size, keys.length, 'keine Kulisse doppelt');
  for (const [id, bg] of Object.entries(KULISSENATLAS_BATTLE)) {
    assert.ok(content.maps[id], `Ort ${id}`);
    assert.equal(BATTLE_BACKGROUNDS[id], bg, id);
    if (id.startsWith('bh_')) assert.equal(BATTLE_BACKGROUNDS[`${id}__warm`], bg, `${id}__warm`);
    const buf = readFileSync(sprite(`battle/${bg}.png`));
    assert.equal(buf.readUInt32BE(16), 480, bg);
    assert.equal(buf.readUInt32BE(20), 270, bg);
  }
});
