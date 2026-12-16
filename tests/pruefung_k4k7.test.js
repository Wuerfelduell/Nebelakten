// Prüfung K4–K7 (16.12.): Wegweiser bis zum Spielende, K4 nicht überspringbar, keine Ziele in verlassenen Städten.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { aktuellesZiel } from '../src/core/Guide.js';
import { journalQuestVisible } from '../src/core/journal.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const alt = JSON.parse(readFileSync(new URL('./fixtures/alte_spielstaende/2026-12-05-4734a8c.json', import.meta.url), 'utf8'));
const laden = (key) => { const v = alt.staende[key]; const s = new GameState(content); s.load(structuredClone(v.daten ?? v.state ?? v)); return s; };
const it = (map, id) => content.maps[map].interactables.find((i) => i.id === id);

test('Dunscar-Brief nach Briarholt erst nach Kapitel 4', () => {
  const s = new GameState(content);
  for (const f of ['kapitel3_done', 'k4_arrived']) s.flags.add(f);
  const brief = it('ds_speisewagen', 'bha_anreise_dunscar_brief');
  assert.equal(s.sichtbar(brief), false);
  s.flags.add('kapitel4_done');
  assert.equal(s.sichtbar(brief), true);
});

test('Das Gleis über dem Kronenarchiv startet Kapitel 6 nicht schon in Kapitel 4', () => {
  assert.ok(!it('cw_kronenarchiv', 'auf_cw_zug2').effects?.start_quests?.includes('k6_aufstieg2'));
});

test('Kapitel 5: Leitung erst nach Akt 3, Auftrag übernimmt den Wegweiser', () => {
  assert.ok(it('bh_verteilanlage', 'k5s_leitung').visible_if.requires_flags.includes('bha_akt3_done'));
  assert.equal(content.quests.k5_kur.verfolgen, true);
});

test('Nach dem Thron führt die Küstenbahn nach Varrowmouth (alter Stand bekommt den Auftrag)', () => {
  const s = laden('k6_bot_solo');
  assert.ok(s.flags.has('kapitel6_done') && !s.flags.has('k6_arrived'));
  assert.equal(s.quests.k7_kuestenbahn, 'active');
  const z = aktuellesZiel(s);
  assert.equal(z?.quest, 'k7_kuestenbahn');
  s.flags.add('k7_vera_fallbuch');
  assert.equal(aktuellesZiel(s)?.map, 'bh_buegelraum');
  s.flags.add('k6_arrived'); s.questsAusSchritten();
  assert.equal(s.quests.k7_kuestenbahn, 'done');
});

test('Finale K7: Schlusszeile, drei Tage, Duell als Auftrag; Enden schließen ihn', () => {
  const s = new GameState(content);
  s.applyEffects(Object.values(content.dialogues).find((d) => d.nodes?.k6_bilanz5_ja).nodes.k6_bilanz5_ja);
  assert.equal(s.quests.k7_schlusszeile, 'active');
  assert.equal(aktuellesZiel(s)?.id, 'k6_ende_station');
  for (const id of ['k6_ende_koenig', 'k6_ende_ismay', 'k6_ende_wuerdig']) assert.ok(content.endings[id].complete_quests.includes('k7_schlusszeile'), id);
});

test('In Varrowmouth zeigen Aufträge aus Calderwick, Briarholt und Dunscar nicht mehr', () => {
  const s = new GameState(content);
  for (const f of ['kapitel1_done', 'k2_arrived', 'k3_arrived', 'k4_arrived', 'k5_arrived', 'k6_arrived']) s.flags.add(f);
  s.quests.pvg_eisen = 'active';
  if (content.quests.pvg_eisen) assert.equal(journalQuestVisible(s, 'pvg_eisen'), false);
});

test('Seb 16.12.: Tiere, Dinge und Tote in Varrowmouth sind keine Pfadgänger, die Pegelknechte schon', () => {
  for (const id of ['vme_hafenkraehe_elite', 'vme_tauwerk_elite', 'vme_gezeitenlaeufer_elite', 'vme_zollgeist_elite', 'vme_salzkruste_elite']) assert.ok(!content.encounters[id].beyonder, id);
  assert.ok(content.encounters.vme_pegelknecht_elite.beyonder);
});
