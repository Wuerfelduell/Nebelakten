// Spielerbot 06.12.: Ein optionaler Schritt, dessen Quellen alle gesperrt sind, hält den Wegweiser nicht fest.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { questTarget } from '../src/core/Guide.js';
import { loadContent } from './helpers.js';

const content = loadContent();

function fall2NachKrypta(honor) {
  const s = new GameState(content);
  s.quests.arrival = 'done';
  s.startQuest('case_02');
  s.honor = honor;
  for (const c of ['open_grave', 'moll_shovel', 'ivy_saw_moll', 'vey_payment', 'anselm_silver', 'hester_diary', 'medallion', 'hymn_sheet', 'music_box', 'box_engraving']) s.addClue(c);
  for (const d of ['grave_for_vey', 'lured_by_vey', 'vey_motive']) s.addConclusion(d);
  s.honor = honor;
  s.flags.add('warden_defeated');
  s.flags.add('hester_found');
  return s;
}

test('Fall 2: Archiv und Marlowe-Geheimnis gesperrt → Wegweiser zeigt auf den Bericht bei Marlowe', () => {
  const t = questTarget(fall2NachKrypta(20), 'case_02');
  assert.match(t.step, /Berichte Inspektorin Marlowe/);
});

test('Fall 2: mit Rang Ermittler bleibt der optionale Schritt (Archivakte) das Ziel', () => {
  const t = questTarget(fall2NachKrypta(40), 'case_02');
  assert.match(t.step, /^Optional/);
  assert.equal(t.id, 'archive_a');
});

test('Fall 2: Krypta-Tür noch unsichtbar → Wegweiser zeigt auf eine Quelle zur Krypta, nicht auf den Aschewächter', () => {
  const s = new GameState(content);
  s.quests.arrival = 'done';
  s.startQuest('case_02');
  for (const c of ['open_grave', 'moll_shovel', 'ivy_saw_moll', 'vey_payment', 'anselm_silver', 'hester_diary', 'medallion', 'hymn_sheet', 'music_box']) s.addClue(c);
  for (const d of ['grave_for_vey', 'lured_by_vey']) s.addConclusion(d);
  const t = questTarget(s, 'case_02');
  assert.match(t.step, /Krypta/);
  assert.equal(t.map, 'ebba');
  assert.notEqual(t.id, 'warden');
  assert.match(t.because, /Zugang/);
  s.addClue('cold_draft');
  assert.equal(questTarget(s, 'case_02').map, 'crypt', 'mit dem Wissen zeigt er wieder in die Krypta');
});
