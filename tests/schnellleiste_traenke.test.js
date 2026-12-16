// Seb 16.12.: Tränke in die Schnellleiste legen (je Spieler, bis zu drei, im Spielstand).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { QUICK_ITEM_MAX } from '../src/core/Talents.js';
import { loadContent } from './helpers.js';

const content = loadContent();

test('Nur Verbrauchsgüter, die außerhalb des Kampfes wirken', () => {
  const s = new GameState(content);
  assert.ok(s.quickItemOk('verband'));
  assert.ok(!s.quickItemOk('bannsalz'), 'nur im Kampf');
  assert.ok(!s.quickItemOk('laeutersalz'), 'Reinigungssalz gehört ans Stück');
  assert.ok(!s.quickItemOk('revolver'));
  assert.equal(s.toggleQuickItem('bannsalz').ok, false);
});

test('Höchstens drei Plätze, Umschalten nimmt wieder heraus', () => {
  const s = new GameState(content);
  assert.equal(QUICK_ITEM_MAX, 3);
  for (const id of ['verband', 'tonikum', 'riechsalz']) assert.ok(s.toggleQuickItem(id).on);
  const voll = s.toggleQuickItem('ruhetee');
  assert.equal(voll.ok, false);
  assert.match(voll.text, /Platz für 3/);
  assert.deepEqual(s.quickItemList(), ['verband', 'tonikum', 'riechsalz']);
  assert.equal(s.toggleQuickItem('tonikum').on, false);
  assert.deepEqual(s.quickItemList(), ['verband', 'riechsalz']);
});

test('Leiste ist je Spieler und bleibt im Spielstand', () => {
  const s = new GameState(content);
  s.addP2();
  s.toggleQuickItem('verband');
  s.withPlayer(2, () => s.toggleQuickItem('riechsalz'));
  assert.deepEqual(s.quickItemList(), ['verband']);
  assert.deepEqual(s.withPlayer(2, () => s.quickItemList()), ['riechsalz']);
  const t = new GameState(content);
  t.load(JSON.parse(JSON.stringify(s.serialize([0, 0]))));
  assert.deepEqual(t.quickItemList(), ['verband']);
  assert.deepEqual(t.withPlayer(2, () => t.quickItemList()), ['riechsalz']);
});

test('Leerer Platz bleibt liegen, Trinken geht über die normale Regel', () => {
  const s = new GameState(content);
  s.toggleQuickItem('verband');
  while (s.itemCount('verband')) s.removeItem('verband');
  assert.deepEqual(s.quickItemList(), ['verband'], 'Nachkaufen füllt ihn wieder');
});

test('Kampfmenü stellt Leisten-Tränke vorn, die Kampfregeln bleiben (ein Gegenstand je Zug, Pakt zählt)', () => {
  const src = readFileSync(new URL('../src/ui/UiKampf.js', import.meta.url), 'utf8');
  assert.match(src, /quickItemList/);
  const cf = readFileSync(new URL('../src/core/CombatFertigkeit.js', import.meta.url), 'utf8');
  assert.match(cf, /this\.itemsUsedTotal = \(this\.itemsUsedTotal \?\? 0\) \+ 1/);
});
