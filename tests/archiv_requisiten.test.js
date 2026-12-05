import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { loadContent } from './helpers.js';
import { ARCHIV_PLAN } from '../src/data/archivRequisiten.js';
import { ARCHIV_REQUISITEN, ANIM_SHEETS } from '../src/world/assets.js';

test('Archiv-Requisiten: jedes Bild liegt vor und ist geladen', () => {
  for (const key of ARCHIV_REQUISITEN) {
    assert.ok(existsSync(new URL(`../public/sprites/props/archiv/${key}.png`, import.meta.url)), key);
    assert.deepEqual(ANIM_SHEETS[key], [`props/archiv/${key}.png`, 32, 32]);
  }
  for (const plan of Object.values(ARCHIV_PLAN)) for (const r of plan.dazu) assert.ok(ARCHIV_REQUISITEN.includes(r.sprite), r.sprite);
});

test('Archiv-Requisiten: alle gesetzt, keins auf Figur, Fundstelle oder Ankunftsort', () => {
  const c = loadContent();
  for (const [id, plan] of Object.entries(ARCHIV_PLAN)) {
    const m = c.maps[id];
    const gesetzt = m.decor.filter((d) => d.sprite.startsWith('ar_'));
    assert.equal(gesetzt.length, plan.dazu.length, id);
    const belegt = new Set([...(m.npcs ?? []), ...(m.interactables ?? [])].map((e) => e.tile.join(',')).concat(Object.values(m.spawns).map((t) => t.join(','))));
    for (const d of gesetzt) {
      assert.ok(!belegt.has(d.tile.join(',')), `${id} ${d.sprite} ${d.tile}`);
      assert.notEqual(m.rows[d.tile[1]][d.tile[0]], '~', `${id} ${d.sprite} im Wasser`);
    }
  }
});
