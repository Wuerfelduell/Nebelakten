// Überlagerungen in der Spielpalette (tools/art/overlays, data/overlayEinsatz.js)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { loadContent } from './helpers.js';
import { OVERLAY_SHEETS, GLUEHWUERMCHEN_ORTE } from '../src/data/overlayEinsatz.js';
import { ANIM_SHEETS } from '../src/world/assets.js';
import { NIGHT_FLAG } from '../src/core/Clock.js';

const content = loadContent();
const man = JSON.parse(readFileSync(new URL('../public/sprites/manifest-overlays.json', import.meta.url), 'utf8'));

test('Überlagerungen: zehn Blätter, registriert, Schleife, Deckkraft und Mischart im Manifest', () => {
  assert.equal(man.assets.length, 10);
  for (const a of man.assets) {
    assert.ok(existsSync(new URL('../public/sprites/' + a.file, import.meta.url)), a.file);
    assert.deepEqual(ANIM_SHEETS[a.id], [a.file, a.frameWidth, a.frameHeight]);
    assert.deepEqual(OVERLAY_SHEETS[a.id], [a.frameWidth, a.frameHeight]);
    assert.deepEqual(a.animations.loop.frames, [...Array(a.frames).keys()]);
    assert.ok(a.alpha > 0 && a.alpha <= 1 && ['NORMAL', 'ADD'].includes(a.blend), a.id);
  }
});

test('Glühwürmchen: nur nachts, über Boden des Vergessmoors', () => {
  for (const [id, orte] of Object.entries(GLUEHWUERMCHEN_ORTE)) {
    const m = content.maps[id];
    const d = m.decor.filter((x) => x.sprite === 'ov_gluehwuermchen');
    assert.equal(d.length, orte.length);
    for (const x of d) {
      assert.deepEqual(x.visible_if.requires_flags, [NIGHT_FLAG]);
      assert.deepEqual(x.anim, ['ov_gluehwuermchen', 'loop']);
      assert.ok(!x.solid);
      assert.notEqual(m.rows[x.tile[1]][x.tile[0]], 'Y', id + ' ' + x.tile);
    }
  }
});
