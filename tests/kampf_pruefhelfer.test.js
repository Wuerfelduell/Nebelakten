import test from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { Combat } from '../src/core/Combat.js';
import { fight, loadContent, SKILLED_HIT } from './helpers.js';

const content = loadContent();

test('Verkettete Angriffe werten das Timing jeder Leiste aus und richten endlichen Schaden an', () => {
  const state = new GameState(content);
  state.pathway = { id: 'sq_waage', seq: 7, digestion: 0 }; // zusätzliche Start-Konzentration für Doppelschlag
  const bars = [];
  const { combat } = fight(state, 'wx_grauspaeher_fight', {
    skill: 'double', chain: true, maxRounds: 1,
    attack: (i, precise) => {
      bars.push(i);
      return SKILLED_HIT(i, precise);
    },
  });
  assert.ok(bars.length >= 3, 'Doppelschlag und anschließender einfacher Angriff haben eigene Leisten');
  assert.deepEqual(bars, Array.from(bars.keys()));
  assert.ok(Number.isFinite(combat.enemy.hp) && combat.enemy.hp < combat.enemy.maxHp);
});

test('Im Duo handeln beide Spieler und jeder stehende Ermittler erhält seinen gegnerischen Angriff', (t) => {
  const state = new GameState(content);
  state.addP2();
  state.withPlayer(2, () => { state.pathway = { id: 'sq_waage', seq: 7, digestion: 0 }; });
  const skills = t.mock.method(Combat.prototype, 'useSkill');
  const hits = t.mock.method(Combat.prototype, 'resolveHit');
  fight(state, 'wx_grauspaeher_fight', {
    skill: ['attack', 'double'], maxRounds: 1, defend: () => 'dodge',
  });
  assert.deepEqual(skills.mock.calls.map((call) => call.arguments[0]), ['attack', 'double']);
  assert.deepEqual(new Set(hits.mock.calls.map((call) => call.arguments[2])), new Set([1, 2]));
});
