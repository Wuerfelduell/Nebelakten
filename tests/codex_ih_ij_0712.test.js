import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { EXTRA_FIGUREN_K1, ANIM_SHEETS, KG_TILE_ANIMS, KG_TILE_ANIM_KEYS, PROP_ANIMS, SHEETS } from '../src/world/assets.js';
import { TILE_INDEX } from '../src/world/textures.js';

test('Codex IH/II: alle 40 Handlungs-Streifen K1 angemeldet und vorhanden', () => {
  assert.equal(EXTRA_FIGUREN_K1.length, 40);
  for (const id of EXTRA_FIGUREN_K1) {
    const [path] = ANIM_SHEETS[`extra_npc_${id}`];
    assert.ok(existsSync(`public/sprites/${path}`), path);
  }
});

test('Codex IJ: Kanalwasser ohne Gaskanal, Laterne normal + Wind', () => {
  assert.deepEqual(Object.values(KG_TILE_ANIMS).sort(), ['kanal_0', 'kanal_1']);
  for (const k of KG_TILE_ANIM_KEYS) assert.ok(TILE_INDEX[k] !== undefined, k);
  assert.ok(!KG_TILE_ANIM_KEYS.some((k) => k.includes('gas')));
  for (const k of ['lamp_anim', 'lamp_anim_wind']) assert.ok(existsSync(`public/sprites/${SHEETS[PROP_ANIMS[k][0]]}`), k);
  assert.ok(existsSync(`public/sprites/${SHEETS.kg_tileanim}`));
});
