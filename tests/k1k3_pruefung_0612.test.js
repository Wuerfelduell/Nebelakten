// Frische Prüfung K1–K3 (06.12.): Rook nach dem falschen Fall-3-Ende, Wegweiser Nachtzugakte 5/5, Schaffner beim Rückweg.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { questTarget } from '../src/core/Guide.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const def = (map, id) => [...(content.maps[map].npcs ?? []), ...(content.maps[map].interactables ?? [])].find((x) => x.id === id);

test('Rook steht nach „Der falsche Mann“ (c3_holt) nicht mehr im Revier', () => {
  const s = new GameState(content);
  assert.ok(s.meets(def('revier', 'rook').visible_if));
  s.flags.add('case_03_closed');
  assert.ok(!s.meets(def('revier', 'rook').visible_if));
});

test('Nachtzugakte 5/5: nach Pfiffs Bilanz zeigt der Wegweiser auf das Urteil am letzten Bahnsteig', () => {
  const s = new GameState(content);
  s.startQuest('k3z_akt5');
  const q = content.quests.k3z_akt5;
  for (const st of q.steps.slice(0, -2)) for (const f of st.done.requires_flags ?? []) s.flags.add(f);
  assert.equal(questTarget(s, 'k3z_akt5').id, 'k3_pfiff');
  s.flags.add('k3a_bilanz5');
  const t = questTarget(s, 'k3z_akt5');
  assert.equal(t.id, 'k3a_urteil_station');
  assert.equal(t.map, 'ds_letzter_bahnsteig');
});

test('Rückweg mit dem Lastenzug: Der Schaffner am Endbahnhof ist auch ohne Sieg über Starling da', () => {
  const s = new GameState(content);
  const v = def('ds_endbahnhof', 'auf_schaffner_tuer').visible_if;
  s.flags.add('auf_starling_gesehen');
  assert.ok(!s.meets(v), 'vor Sieg oder Rückweg kein Schaffner');
  s.flags.add('auf_rueckweg');
  assert.ok(s.meets(v));
});
