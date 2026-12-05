// Kapitel 4 bis 6 durchgespielt (tools/k456/durchspiel.mjs): vom Sturz bis zum Thron, allein und zu zweit, und was der Bot dabei fand
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { loadContent } from './helpers.js';
import { durchspiel, K5_ENDEN } from '../tools/k456/durchspiel.mjs';

const content = loadContent();

for (const [pfad, k5, koop] of [['eisen', 'bha_verwahrt', false], ['kessel', 'bha_wahl', true]]) {
  test(`Kapitel 4–6 durchgespielt: ${pfad}${koop ? ' (Koop)' : ''}, Briarholt-Ende ${k5}`, () => {
    const r = durchspiel({ pfad, k5, koop });
    assert.deepEqual(r.fehler, []);
    assert.deepEqual(r.haengend, []);
    assert.deepEqual(r.erreicht, ['K4', 'K5', 'K5-Nachspiel', 'K6']);
    assert.equal(r.ende5, k5);
    assert.ok(r.epilog5 >= 3, `Epilog ${r.epilog5}`);
    for (const boss of ['k4s_wetherby', 'k5s_sammler', 'k6_schaffner2', 'hs2_starling']) assert.ok(r.state.flags.has(`won_${boss}`), boss);
  });
}

test('Kapitel 5: die Enden der Akte setzen das Ende (Endbild, Epilog), ohne Lohn doppelt zu geben', () => {
  for (const id of K5_ENDEN) {
    const s = new GameState(content);
    s.applyEffects(content.dialogues.bha_finale.nodes[id]);
    assert.equal(s.endings.kapitel5, id);
    assert.ok(s.flags.has('kapitel5_done') && s.flags.has(`bha_end_${id.slice(4)}`));
    assert.ok(s.epilogue(id).length >= 3);
    const gab = content.endings[id].gives_items ?? {};
    for (const [item, n] of Object.entries(gab)) assert.equal(s.itemCount(item), n, `${id}: ${item} genau einmal`);
  }
});

test('Aufträge schließen: Kur der Gefallenen mit der kalten Leitung, Herzkette mit dem Herz', () => {
  const zug2 = content.maps.bh_verteilanlage.interactables.find((i) => i.id === 'k5s_zug2');
  assert.deepEqual(zug2.effects.complete_quests, ['k5_kur']);
  for (const pid of ['eisen', 'laterne', 'sq_moor']) assert.deepEqual(content.encounters[`o3_${pid}_herz`].first_win.complete_quests, [`o3_${pid}_herzkette`]);
});

test('Nebenakte Calderwick lässt sich auch nach Kapitel 4 abschließen, Frosts Paketbrief auch ohne sie', () => {
  const s = new GameState(content);
  s.flags.add('kapitel4_done');
  for (const ch of content.dialogues.cwa_finale.nodes.cwa_finale_start.choices) assert.ok(!(ch.hide_if_flags ?? []).includes('kapitel4_done'), ch.next);
  const stand = content.dialogues.bj_bh_bellweather.nodes.bhn_brief_aus_calderwick_stand;
  const pfiff = stand.choices.find((ch) => ch.next === 'bhn_brief_dunscar');
  s.flags.add('kapitel3_done'); s.flags.add('bhn_brief_aus_calderwick_angenommen'); s.addClue('bhn_brief_aus_calderwick_c1');
  assert.ok(s.meets(pfiff), 'Pfiffs Fassung nach Kapitel 4');
  s.flags.add('cwa_end_ordnung');
  assert.ok(!s.meets(pfiff), 'mit Nebenakten-Ende liest Frost Klammers Fassung');
});
