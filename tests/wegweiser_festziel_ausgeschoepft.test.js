// Tester 14.12. (Bojenhafen): Ein festes Ziel, das schon alles hergegeben hat, hält den Wegweiser nicht mehr fest.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { questTarget } from '../src/core/Guide.js';
import { loadContent } from './helpers.js';

const content = loadContent();

/** Wie im Spiel gelesen: Spur ins Notizbuch und Lese-Flag setzen. */
function lesen(s, map, id) {
  const def = content.maps[map].interactables.find((x) => x.id === id);
  for (const c of [def.clue, ...(def.effects?.gives_clues ?? [])].filter(Boolean)) s.addClue(c);
  for (const f of [def.done_flag, ...(def.effects?.sets_flags ?? [])].filter(Boolean)) s.flags.add(f);
}

function vorRechnung() {
  const s = new GameState(content);
  s.startQuest('k2_akt2');
  s.flags.add('k2_in_akademie');
  s.addConclusion('dk2_schueler');
  s.addConclusion('dk2_lucent');
  for (const [id, cl] of Object.entries(content.clues)) if (cl.fact === 'wx_lucent') s.addClue(id);
  s.map = 'wx_bojenhafen';
  return s;
}

test('K2 Rechnung: vor dem Pegelpfahl zeigt der Wegweiser auf den Pegelpfahl', () => {
  const t = questTarget(vorRechnung(), 'k2_akt2');
  assert.match(t.step, /Brandts alte Rechnung/);
  assert.equal(t.id, 'pegel');
});

test('K2 Rechnung: nach dem Pegelpfahl zeigt er auf eine Quelle zu den Lichtern, nicht mehr „hier“ auf den Pfahl', () => {
  const s = vorRechnung();
  lesen(s, 'wx_bojenhafen', 'pegel');
  const t = questTarget(s, 'k2_akt2');
  assert.notEqual(t.id, 'pegel');
  assert.ok(['brack', 'sedge'].includes(t.id), `Ziel war ${t.id}`);
});

test('K2 Rechnung: beide Informationen da → Notizbuch verknüpfen statt Pegelpfahl', () => {
  const s = vorRechnung();
  s.addClue('wx_pegel');
  s.addClue('wx_brack_lights');
  const t = questTarget(s, 'k2_akt2');
  assert.match(t.notebook ?? '', /verknüpfen/);
});

test('Bonusakte mit zwei Spuren: nach der ersten Spur zeigt der Wegweiser nicht mehr auf sie', () => {
  const q = content.quests.k2v_kleister;
  if (!q) return;
  const s = new GameState(content);
  s.startQuest('k2v_kleister');
  lesen(s, 'wx_bahnhof', 'k2v_kleister_spur1');
  const t = questTarget(s, 'k2v_kleister');
  if (!t) return; // Akte noch nicht sichtbar
  assert.notEqual(t.id, 'k2v_kleister_spur1');
});

test('Wexmoor-Bonusakten: erste Spur gelesen → Wegweiser geht zur zweiten', () => {
  for (const id of ['k2v_telegramm', 'k2v_hoersaale', 'k2v_waerter']) {
    if (!content.quests[id]) continue;
    const s = new GameState(content);
    s.startQuest(id);
    const first = content.quests[id].steps[0];
    lesen(s, first.target.map, first.target.id);
    const t = questTarget(s, id);
    if (t) assert.notEqual(t.id, first.target.id, id);
  }
});
