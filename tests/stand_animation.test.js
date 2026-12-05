// Codex HI: Stand-Animation (Idle) der drei Spielfiguren und ihrer Verkleidungen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { IDLE_SKINS, idleKeyOf, ANIM_SHEETS, CHARACTER_SHEETS, P2_LOOKS, DISGUISE_SHEETS } from '../src/world/assets.js';

const pub = (path) => new URL(`../public/sprites/${path}`, import.meta.url);
const groesse = (path) => { const b = readFileSync(pub(path)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };

test('HI: jede Spielfigur in jeder Verkleidung hat ein Idle-Blatt 64x128 mit 16x32-Frames', () => {
  assert.equal(IDLE_SKINS.length, (1 + Object.keys(P2_LOOKS).length) * (1 + Object.keys(DISGUISE_SHEETS).length));
  for (const skin of IDLE_SKINS) {
    assert.ok(CHARACTER_SHEETS[skin], `Laufblatt fehlt: ${skin}`);
    const [path, w, h] = ANIM_SHEETS[idleKeyOf(skin)];
    assert.deepEqual([w, h], [16, 32], skin);
    assert.deepEqual(groesse(path), [64, 128], path);
  }
});

test('HI: Dateinamen folgen dem Lieferschema <figur>_idle[_<verkleidung>].png', () => {
  assert.equal(ANIM_SHEETS.player_idle[0], 'characters/player_idle.png');
  assert.equal(ANIM_SHEETS.player_torfkittel_idle[0], 'characters/player_idle_torfkittel.png');
  assert.equal(ANIM_SHEETS.p2b_akademierobe_idle[0], 'characters/p2b_idle_akademierobe.png');
});

test('HI: Weltszene spielt die Stand-Animation erst nach kurzer Pause und fällt ohne Blatt auf das Stand-Frame zurück', () => {
  const src = readFileSync(new URL('../src/world/WorldSceneSpieler.js', import.meta.url), 'utf8');
  assert.match(src, /IDLE_DELAY = \d{3,4}/);
  assert.match(src, /this\.anims\.exists\(idle\)/);
  const p2 = readFileSync(new URL('../src/world/WorldScene.js', import.meta.url), 'utf8');
  assert.match(p2, /standStill\(p, this\.p2Key, this\.p2Facing, 2\)/);
});
