import test from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { GRAD_WERTE, GRADE } from '../src/core/Schwierigkeit.js';
import { rollLoot } from '../src/core/Loot.js';
import { loadContent } from './helpers.js';

const content = loadContent();

test('Normal ist das bisherige Spiel: alle Faktoren 1', () => {
  for (const v of Object.values(GRAD_WERTE.normal)) assert.equal(v, 1);
});

test('Alte Spielstände ohne Feld laden als Normal, der Grad wird gespeichert', () => {
  const s = new GameState(content);
  const d = s.serialize();
  delete d.schwierigkeit;
  const t = new GameState(content);
  t.setGrad('albtraum');
  t.load(d);
  assert.equal(t.grad(), 'normal');
  t.setGrad('schwer');
  const u = new GameState(content);
  u.load(t.serialize());
  assert.equal(u.grad(), 'schwer');
  u.setGrad('quatsch');
  assert.equal(u.grad(), 'normal');
});

test('Unruhe-Anstieg folgt dem Grad', () => {
  for (const g of GRADE) {
    const s = new GameState(content);
    s.setGrad(g);
    s.pathway = { id: 'laterne', seq: 8, digestion: 0 };
    s.unruhe = 0;
    s.setUnruhe(10);
    assert.ok(Math.abs(s.unruhe - 10 * GRAD_WERTE[g].unruhe) < 1e-9, g);
  }
});

test('luckFor wirkt nur auf die genannten Gegenstände', () => {
  const table = { drops: [{ item: 'a', chance: 0.5 }, { item: 'b', chance: 0.5 }] };
  const rng = () => 0.6; // über 0,5: ohne Faktor kein Drop
  const r = rollLoot(table, rng, { luckFor: (id) => (id === 'a' ? 1.5 : 1) });
  assert.deepEqual(r.items, { a: 1 });
});
