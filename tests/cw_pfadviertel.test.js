// Gildenzeichen der Calderwicker Pfadviertel (data/pfadviertelRequisiten.js, tools/art/cw_pfadviertel)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { loadContent } from './helpers.js';
import { PFADVIERTEL_ZEICHEN, PFADVIERTEL_SPRITES, PFADVIERTEL_ORTE } from '../src/data/pfadviertelRequisiten.js';
import { ANIM_SHEETS } from '../src/world/assets.js';
import { erreichbarMit } from '../src/data/briarholtKulisse.js';

const content = loadContent();
const man = JSON.parse(readFileSync(new URL('../public/sprites/manifest-cw-pfadviertel.json', import.meta.url), 'utf8'));

test('Pfadviertel-Zeichen: zehn Dateien, registriert, eins je Pfad', () => {
  assert.equal(man.assets.length, 10);
  assert.deepEqual(Object.values(PFADVIERTEL_ZEICHEN).sort(), Object.keys(PFADVIERTEL_SPRITES).sort());
  for (const a of man.assets) {
    assert.ok(existsSync(new URL('../public/sprites/' + a.file, import.meta.url)), a.file);
    assert.deepEqual(PFADVIERTEL_SPRITES[a.id], [a.width, a.height]);
    assert.deepEqual(ANIM_SHEETS[a.id], [a.file, a.width, a.height]);
  }
});

test('Pfadviertel-Zeichen: fünfmal im eigenen Viertel, auf Boden, nicht auf Objekten, fest, alles erreichbar', () => {
  for (const [pfad, sprite] of Object.entries(PFADVIERTEL_ZEICHEN)) {
    const m = content.maps['o3_' + pfad];
    const neu = m.decor.filter((d) => d.kulisse === 'cwp');
    assert.equal(neu.length, PFADVIERTEL_ORTE.length, pfad);
    const besetzt = new Set([...(m.interactables ?? []), ...(m.npcs ?? []), ...(m.roamers ?? [])].map((o) => o.tile + ''));
    for (const d of neu) {
      assert.equal(d.sprite, sprite);
      for (const dx of [-1, 0, 1]) assert.equal(m.rows[d.tile[1]][d.tile[0] + dx], '.', pfad);
      assert.ok(!besetzt.has(d.tile + '') && d.solid, pfad);
    }
    const W = m.rows[0].length;
    const H = m.rows.length;
    const boden = (x, y) => m.rows[y]?.[x] === '.';
    assert.ok(erreichbarMit(m, { W, H, boden, fest: m.decor.filter((d) => d.solid).map((d) => d.tile.join(',')), neu: [] }), pfad);
    for (const andere of Object.values(PFADVIERTEL_ZEICHEN).filter((s) => s !== sprite)) assert.ok(!m.decor.some((d) => d.sprite === andere), pfad + ' ' + andere);
  }
});
