// Kapitelübergänge: Abschied, Reise und Ankunft zwischen Kettlegate, Wexmoor und Dunscar (`npm test`)
import { test } from 'node:test';
import { Combat } from '../src/core/Combat.js';
import { DS_GESTALT, K3_SIEG } from '../src/data/starlingBogen.js';
import { STURZ_ZIEL } from '../src/data/aufstieg.js';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { travelDestinations } from '../src/core/Travel.js';
import { sceneUrl } from '../src/world/assets.js';
import { loadContent, talk, use } from './helpers.js';

const content = loadContent();

/** Alle Knoten eines Dialogs, die man vom Start aus erreicht. */
function reachable(tree) {
  const starts = Array.isArray(tree.start) ? tree.start.map((v) => v.node) : [tree.start];
  const seen = new Set();
  const todo = [...starts];
  while (todo.length) {
    const id = todo.pop();
    if (seen.has(id)) continue;
    assert.ok(tree.nodes[id], `Knoten fehlt: ${id}`);
    seen.add(id);
    for (const c of tree.nodes[id].choices ?? []) for (const n of [c.next].flat().filter(Boolean)) todo.push(typeof n === 'string' ? n : n.node);
  }
  return seen;
}

test('Zug nach Wexmoor öffnet die Abreise-Szene statt direkt zu fahren', () => {
  const zug = content.travel.find((t) => t.map === 'wx_bahnhof' && t.spawn === 'zug');
  assert.equal(zug.dialogue, 'uebergang_k1k2');
  const tree = content.dialogues.uebergang_k1k2;
  const nodes = reachable(tree);
  for (const id of nodes) if (tree.nodes[id].scene) assert.ok(sceneUrl(tree.nodes[id].scene), `Bild fehlt: ${tree.nodes[id].scene}`);
  // Nur die Einfahrt reist; der Abschied lässt dich noch in Kettlegate
  const travelling = [...nodes].filter((id) => tree.nodes[id].travel);
  assert.deepEqual(travelling, ['einfahrt']);
  assert.deepEqual(tree.nodes.einfahrt.travel, { map: 'wx_bahnhof', spawn: 'zug' });
});

test('Fall 9 startet den Wegweiser zum Zug, die Einfahrt schließt ihn', () => {
  for (const id of ['c9_perfect', 'c9_good', 'c9_early', 'c9_vey']) {
    const s = new GameState(content);
    s.startQuest('case_09');
    s.applyEffects(content.endings[id]);
    assert.equal(s.quests.k1_abreise, 'active', id);
    s.applyEffects(content.dialogues.uebergang_k1k2.nodes.einfahrt);
    assert.equal(s.quests.k1_abreise, 'done', id);
    assert.deepEqual(s.pendingTravel, { map: 'wx_bahnhof', spawn: 'zug' });
  }
});

for (const k of ['rein', 'moor', 'lichtmeister', 'meer']) {
  test(`Ende ${k}: Anreise nach Dunscar mit Abschied, Fahrt und Ankunft`, () => {
    const tree = content.dialogues[`k3a_anreise_${k}`];
    const nodes = reachable(tree);
    for (const n of ['abschied', 'fahrt', 'schlaf', 'bergmann', 'fenster', 'ankunft']) assert.ok(nodes.has(`k3a_anreise_${k}_${n}`), n);
    for (const id of nodes) if (tree.nodes[id].scene) assert.ok(sceneUrl(tree.nodes[id].scene), `Bild fehlt: ${tree.nodes[id].scene}`);
    assert.deepEqual([...nodes].filter((id) => tree.nodes[id].travel), [`k3a_anreise_${k}_ankunft`]);
    const s = new GameState(content);
    s.applyEffects(tree.nodes[`k3a_anreise_${k}_bergmann`]);
    assert.ok(!s.flags.has('k3r_gott_gehoert'), 'Seb 2026-11-18: der Bergmann erzählt, zählt aber nicht als Hinweis (erst im Fall „Finde Starling“)');
  });
}

// Bei Lesestellen setzt die Weltszene zusätzlich zu den Effekten das done_flag der Karte.
function lesen(s, id) {
  const ort = content.maps[s.map].interactables.find((i) => i.id === id);
  assert.equal(ort?.kind, 'read', id);
  assert.equal(use(s, s.map, id), 'ok', id);
  if (ort.done_flag) s.flags.add(ort.done_flag);
}

function ankommen(s, ziel) {
  assert.equal(s.pendingTravel?.map, ziel);
  s.map = s.variantOf(s.pendingTravel.map);
  s.pendingTravel = null;
}

function fortsetzen(s, ...merker) {
  for (const f of merker) assert.ok(s.flags.has(f), `vor dem Speichern: ${f}`);
  const neu = new GameState(content);
  assert.equal(neu.load(JSON.parse(JSON.stringify(s.serialize(s.position)))), true);
  assert.equal(neu.map, s.map);
  for (const f of merker) assert.ok(neu.flags.has(f), `nach dem Laden: ${f}`);
  return neu;
}

test('K1 → K2: Nach der Zugfahrt startet in Wexmoor der erste Akt', () => {
  const s = new GameState(content);
  s.setEnding('c9_perfect');
  const zug = travelDestinations(s, s.map).find((t) => t.map === 'wx_bahnhof');
  assert.ok(zug, 'Zug nach Wexmoor ist freigegeben');
  talk(s, zug.dialogue, ['Einsteigen', 'Schlafen', 'Aus dem Fenster']);
  ankommen(s, 'wx_bahnhof');
  const neu = fortsetzen(s, 'kapitel1_done', 'case_09_closed');
  assert.equal(neu.quests.k1_abreise, 'done');
  lesen(neu, 'ankunft');
  assert.ok(neu.flags.has('k2_arrived'));
  assert.equal(neu.quests.k2_akt1, 'active');
});

test('K2 → K3: Nach der Nachricht und der Fahrt beginnt die Suche in Dunscar', () => {
  const s = new GameState(content);
  s.map = 'wx_kahn';
  s.setEnding('k2_rein');
  lesen(s, 'k3a_anreise_rein_brief');
  const reise = content.maps[s.map].interactables.find((i) => i.id === 'k3a_anreise_rein_reise');
  assert.ok(s.meets(reise.visible_if));
  talk(s, reise.dialogue, ['Nach Dunscar', 'Einsteigen', 'Schlafen', 'Weiter']);
  ankommen(s, 'ds_endbahnhof');
  const neu = fortsetzen(s, 'kapitel2_done', 'k2_end_rein', 'k3a_anreise_rein');
  assert.equal(neu.quests.k2_weiter_rein, 'done');
  lesen(neu, 'k3a_ankunft');
  assert.ok(neu.flags.has('k3_arrived'));
  assert.equal(neu.quests.k3_rache, 'active');
});

test('K3 → K4: Starlings Gestalt verbrennt dich, es geht an der Aufschlagstelle weiter', () => {
  const s = new GameState(content);
  s.map = 'ds_endbahnhof';
  s.flags.add('auf_starling_gesehen');
  s.startQuest('k3_rache');
  // Starlings Bogen (Seb 2026-11-30): Gegen die mythische Gestalt verliert man fast immer, er nimmt dich mit nach oben
  const c = new Combat(s, DS_GESTALT);
  c.outcome = 'lost';
  const r = c.finish();
  assert.deepEqual(r.travel, STURZ_ZIEL);
  s.pendingTravel = r.travel;
  ankommen(s, 'cw_gleisfuss');
  const neu = fortsetzen(s, 'kapitel3_done', 'k4_arrived', 'auf_verbrannt', 'starling_k3_niederlage');
  assert.equal(neu.quests.k3_rache, 'done');
  // EA-Ende (Seb 02.12.2026): Kapitel 4 startet nicht im Sturz und nicht beim Laden, sondern an der Aufschlagstelle
  assert.equal(neu.quests.k4_aufstieg, undefined);
  lesen(neu, 'auf_cw_aufschlag');
  assert.equal(neu.quests.k4_aufstieg, 'active');
  assert.equal(fortsetzen(neu, 'auf_cw_aufgewacht').quests.k4_aufstieg, 'active');
});

test('K3 → K4: Nach dem Sieg über Starling und den Schaffner verbrennt dich der Zug', () => {
  const s = new GameState(content);
  s.map = 'ds_endbahnhof';
  s.flags.add('auf_starling_gesehen');
  s.flags.add(K3_SIEG);
  s.flags.add('auf_schaffner_p1');
  s.startQuest('k3_rache');
  lesen(s, 'auf_zug_nach_oben');
  ankommen(s, 'cw_gleisfuss');
  const neu = fortsetzen(s, 'kapitel3_done', 'k4_arrived', 'auf_verbrannt');
  assert.equal(neu.quests.k3_rache, 'done');
  assert.equal(neu.quests.k4_aufstieg, undefined);
  lesen(neu, 'auf_cw_aufschlag');
  assert.ok(neu.flags.has('auf_cw_aufgewacht'));
  assert.equal(neu.quests.k4_aufstieg, 'active');
});

test('K3 → K4: Wer vor der Aufschlagstelle speichert und sie nie liest, bleibt nicht ohne Kapitel 4 hängen', () => {
  // Die Aufschlagstelle ist markiert und liegt neben dem Ankunftspunkt
  const fuss = content.maps[STURZ_ZIEL.map];
  const krater = fuss.interactables.find((i) => i.id === 'auf_cw_aufschlag');
  assert.ok(krater.marker);
  const [sx, sy] = fuss.spawns[STURZ_ZIEL.spawn];
  assert.ok(Math.abs(krater.tile[0] - sx) + Math.abs(krater.tile[1] - sy) <= 10, 'Aufschlagstelle nahe am Ankunftspunkt');
  // Alte Stände (vor dem EA-Ende gestürzt, ohne Marke) bekommen den Auftrag weiterhin beim Laden
  const alt = new GameState(content);
  for (const f of ['kapitel3_done', 'k4_arrived', 'auf_verbrannt']) alt.flags.add(f);
  alt.map = STURZ_ZIEL.map;
  assert.equal(fortsetzen(alt, 'k4_arrived').quests.k4_aufstieg, 'active');
});

test('K4 → K5: Am Kutschenhof wartet Frost auch nach dem Laden', () => {
  const s = new GameState(content);
  s.map = 'cw_kronenarchiv';
  s.flags.add('won_k4s_wetherby');
  s.startQuest('k4_aufstieg');
  lesen(s, 'k4s_linie');
  ankommen(s, 'bh_kutschenhof');
  const neu = fortsetzen(s, 'kapitel4_done', 'bha_reise_frei', 'k4s_linie');
  assert.equal(neu.quests.k4_aufstieg, 'done');
  assert.equal(neu.quests.k5_kur, 'active');
  const frost = content.maps[neu.map].interactables.find((i) => i.id === 'bha_ankunft_station');
  assert.ok(neu.meets(frost.visible_if));
  talk(neu, frost.dialogue, ['Dem Heizer folgen']);
  assert.ok(neu.flags.has('k5_arrived'));
  assert.equal(neu.quests.bha_akt1, 'active');
});

test('K5 → K6: Nach der kalten Leitung führt der zweite Aufstieg zum Kronenarchiv', () => {
  const s = new GameState(content);
  s.flags.add('k4_arrived');
  s.startQuest('k5_kur');
  s.setEnding('bha_wahl');
  s.map = 'bh_verteilanlage';
  s.flags.add('won_k5s_sammler');
  lesen(s, 'k5s_zug2');
  assert.equal(s.quests.k6_aufstieg2, 'active');
  const neu = fortsetzen(s, 'kapitel5_done', 'bha_end_wahl', 'k5s_leitung_kalt');
  assert.equal(neu.quests.k5_kur, 'done');
  assert.equal(neu.quests.k6_aufstieg2, 'active');
  neu.map = 'cw_kronenarchiv';
  lesen(neu, 'auf_cw_zug2');
  assert.ok(neu.flags.has('auf_zug2_gesehen'));
});

test('K6 → K7: Nach dem Thron öffnet die Überfahrt den ersten Fall am Zollhafen', () => {
  const s = new GameState(content);
  s.map = 'hs_himmelsstadt2';
  for (const f of ['kapitel5_done', 'bha_end_wahl', 'won_hs2_starling']) s.flags.add(f);
  s.startQuest('k6_aufstieg2');
  lesen(s, 'hs2_thron');
  ankommen(s, 'cw_gleisfuss');
  const neu = fortsetzen(s, 'kapitel6_done', 'k6_thron');
  assert.equal(neu.quests.k6_aufstieg2, 'done');
  neu.map = 'bh_buegelraum';
  const faehre = content.maps[neu.map].interactables.find((i) => i.id === 'k6_anreise_wahl_station');
  assert.ok(neu.meets(faehre.visible_if));
  talk(neu, faehre.dialogue, ['Weiterreise bestätigen', 'Zur Zollkontrolle']);
  ankommen(neu, 'vm_zollhafen');
  assert.ok(neu.flags.has('k6_arrived'));
  assert.equal(neu.quests.k6_akt1, 'active');
  lesen(neu, 'k6_11_c1_fund');
  assert.ok(neu.hasClue('k6_11_c1'));
});
