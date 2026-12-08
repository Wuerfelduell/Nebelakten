import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadContent } from './helpers.js';
import { HERD_MONSTER, m200Zelle } from '../src/data/monster200.js';
import { BATTLE_SHEETS, BATTLE_SHEET_SCALE } from '../src/world/assets.js';

const pngSize = (rel) => {
  const b = readFileSync(new URL(`../public/sprites/${rel}`, import.meta.url));
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
};
const manifest = JSON.parse(readFileSync(new URL('../public/sprites/manifest-monster200.json', import.meta.url), 'utf8'));

test('Monsterpack 200: jeder Verderbnisherd kämpft mit eigenem Monster statt umgefärbtem Viertel-Gegner', () => {
  const c = loadContent();
  const herde = Object.keys(c.encounters).filter((id) => /^o3_\w+_herd\d$/.test(id));
  assert.equal(herde.length, 60);
  for (const id of herde) assert.equal(c.encounters[id].sheet, `enemy_${HERD_MONSTER[id]}`, id);
  assert.equal(new Set(Object.values(HERD_MONSTER)).size, 60, 'kein Monster doppelt');
});

test('Monsterpack 200: Blätter im Raster 6x5 mit allen Kampfanimationen', () => {
  for (const name of Object.values(HERD_MONSTER)) {
    const key = `enemy_${name}`;
    const [fw, fh] = m200Zelle(name);
    assert.deepEqual(BATTLE_SHEETS[key], [`battle/${key}.png`, fw, fh]);
    assert.deepEqual(pngSize(`battle/${key}.png`), [fw * 6, fh * 5], key);
    assert.ok(!BATTLE_SHEET_SCALE[key], 'einheitliche Kampfskala (Seb 08.12.)');
    const def = manifest.assets.find((a) => a.id === key);
    assert.equal(def.frameHeight, fh, key);
    for (const a of ['idle', 'attack', 'special', 'hurt', 'defeated']) assert.equal(def.animations[a].frames.length, 6, `${key} ${a}`);
  }
});
