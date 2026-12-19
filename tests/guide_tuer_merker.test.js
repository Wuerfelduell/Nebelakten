// Frischer Spielerbot 19.12.: Fall 7 („Der Grund liegt im Waisenhaus St. Brigid“) schickte den Wegweiser als „Genauer umsehen ·
// Waisenhaus St. Brigid“ nach Ashgrove, obwohl die Tür erst mit Nan Kettles Fall (briefed_08) erscheint. Jetzt zeigt er auf Nan.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { questTarget } from '../src/core/Guide.js';
import { loadContent } from './helpers.js';

const content = loadContent();

function fall7OhneNan() {
  const s = new GameState(content);
  for (let i = 1; i <= 7; i++) s.flags.add(`briefed_0${i}`);
  for (let i = 1; i <= 6; i++) s.flags.add(`case_0${i}_closed`);
  s.startQuest('case_07');
  s.map = 'kontor_thorne';
  for (const id of ['police_thorne', 'police_heir', 'finch_found', 'edmund_inherit', 'chute_prints', 'finch_coal', 'water_glass', 'pfaendung_letter', 'clara_protest']) s.addClue(id);
  for (const id of ['d7_child', 'd7_canal']) s.addConclusion(id);
  return s;
}

test('Fall 7: Quelle hinter der Waisenhaus-Tür → Wegweiser zu Nan Kettle, solange ihr Fall fehlt', () => {
  const t = questTarget(fall7OhneNan(), 'case_07');
  assert.equal(t.map, 'nachtmarkt', JSON.stringify(t));
  assert.equal(t.id, 'kind_streuner');
  assert.ok(!t.vague);
});

test('Fall 7: mit Nan Kettles Fall zeigt der Wegweiser wieder ins Waisenhaus', () => {
  const s = fall7OhneNan();
  s.flags.add('briefed_08');
  s.startQuest('case_08');
  const t = questTarget(s, 'case_07');
  assert.equal(t.map, 'waisenhaus', JSON.stringify(t));
});
