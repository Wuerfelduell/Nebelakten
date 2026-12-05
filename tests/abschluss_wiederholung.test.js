import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { loadContent, talk } from './helpers.js';

const content = loadContent();

test('Briarholts bestätigter Abschluss zahlt seinen Lohn auch nach Laden genau einmal', () => {
  const knoten = content.dialogues.bha_finale.nodes.bha_verwahrt;
  const s = new GameState(content);
  s.applyEffects(knoten);
  assert.equal(s.endings.kapitel5, 'bha_verwahrt');
  assert.equal(s.itemCount('vi_v_dampfkompresse'), 3);

  const neu = new GameState(content);
  assert.ok(neu.load(JSON.parse(JSON.stringify(s.serialize()))));
  const geld = neu.money;
  const ansehen = neu.honor;
  let endbilder = 0;
  neu.on('ending', () => endbilder++);
  neu.applyEffects(knoten);
  assert.equal(neu.itemCount('vi_v_dampfkompresse'), 3);
  assert.equal(neu.money, geld);
  assert.equal(neu.honor, ansehen);
  assert.equal(endbilder, 0);
});

test('Price kehrt mit Akte 47 zum aktuellen Ermittlungsstand zurück', () => {
  for (const geschlossen of [false, true]) {
    const s = new GameState(content);
    if (geschlossen) s.setEnding('c1_good');
    s.startQuest('lost_file');
    const rueckkehr = geschlossen ? 'after' : 'start';
    assert.deepEqual(talk(s, 'price', ['Akte 47', 'Mache ich']), [rueckkehr, 'file', rueckkehr]);
    assert.ok(s.flags.has('has_file_47'));
    assert.equal(s.endings.case_01, geschlossen ? 'c1_good' : undefined);
  }
});
