// Eine verletzte Figur am Lager und die Inventarübergabe zweier verletzter Figuren.
// Der beobachtete LP-Stand ist jeweils der Zustand nach der vollständigen Rückgabe.
import assert from 'node:assert/strict';
import { GameState } from '../../src/core/GameState.js';
import { loadContent } from '../../tests/helpers.js';

const state = new GameState(loadContent());
const item = 'dsz_kalkherz';
const profile = () => ({ hp: state.hp, max: state.maxHp, unruhe: state.unruhe, menge: state.itemCount(item) });
const rows = [];
state.addP2();
for (const n of [1, 2]) state.withPlayer(n, () => {
  state.pathway = { id: 'eisen', seq: 4, digestion: 60 };
  state.updateMaxHp();
});
state.addItem(item);
const full = state.maxHp;
const bonus = state.item(item).boons.find(b => b.key === 'max_hp').value;
const basis = full - bonus;
state.hp = 1;
state.withPlayer(2, () => { state.hp = 1; });

function record(aktion) {
  rows.push({ aktion, p1: profile(), p2: state.withPlayer(2, profile) });
}
record('verletzt');
for (let i = 1; i <= 2; i++) {
  assert.ok(state.storeItem(item).ok);
  assert.ok(state.retrieveItem(item).ok);
  assert.equal(state.hp, Math.min(full, 1 + i * bonus));
  record('Einlagern und abholen ' + i);
}
state.hp = 1;
record('vor der Übergabe');
for (let i = 1; i <= Math.ceil(full / bonus); i++) {
  assert.ok(state.giveItem(item, 1).ok);
  assert.ok(state.giveItem(item, 2).ok);
  assert.equal(state.hp, Math.min(full, 1 + i * bonus));
  assert.equal(state.withPlayer(2, () => state.hp), Math.min(basis, 1 + i * bonus));
  record('Weitergeben und zurückgeben ' + i);
}
assert.equal(state.itemCount(item), 1);
assert.equal(state.withPlayer(2, () => state.itemCount(item)), 0);
console.log(JSON.stringify({ item, bonus, rows }, null, 2));
