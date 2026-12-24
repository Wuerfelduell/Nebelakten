// Neulings-Durchlauf Kapitel 2 (Wexmoor) 22.12.: Wegweiser-Brüche, wenn man nur dem Pfeil folgt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { questTarget } from '../src/core/Guide.js';
import { loadContent } from './helpers.js';

const content = loadContent();

function stand(quest, flags = [], clues = [], map = 'wx_kahn') {
  const s = new GameState(content);
  ['kapitel1_done', 'k2_arrived', ...flags].forEach((f) => s.flags.add(f));
  for (const q of ['k2_akt1', 'k2_akt2', 'k2_akt3', 'k2_akt4']) {
    if (q === quest) break;
    s.quests[q] = 'done';
  }
  s.quests[quest] = 'active';
  clues.forEach((c) => s.addClue(c));
  if (flags.includes('k2_hideout')) s.addConclusion('dk2_erwartet'); // optionaler Schritt aus Akt I
  s.map = map;
  return s;
}

const KNOWN = ['k2_known_bahnhof', 'k2_known_torf', 'k2_known_salz', 'k2_known_hafen', 'k2_known_ober', 'k2_known_pfahl'];
const AKT1 = ['k2_met_zunder', 'k2_hideout'];

test('Sechs Viertel: erst Zunder fragen, danach das nächste unbekannte Viertel statt wieder Zunder', () => {
  const s = stand('k2_akt1', [...AKT1, 'k2_known_torf'], ['wx_steckbrief']);
  assert.equal(questTarget(s, 'k2_akt1').id, 'zunder');
  s.seenNodes.add('zunder.tipps');
  const t = questTarget(s, 'k2_akt1');
  assert.notEqual(t.id, 'zunder');
  assert.ok(['druce', 'hesper', 'brack', 'pedell', 'sedge'].includes(t.id), t.id);
});

test('Fremde erwartet: Druce ist nach dem Frachtbuch ausgeschöpft', () => {
  const s = stand('k2_akt1', [...AKT1, ...KNOWN], ['wx_steckbrief', 'wx_zunder_poster']);
  s.addConclusion('dk2_turm');
  assert.equal(questTarget(s, 'k2_akt1').id, 'druce');
  s.addClue('wx_frachtbuch');
  assert.notEqual(questTarget(s, 'k2_akt1').id, 'druce');
});

test('Akademie: ohne Robe zum Pedell, mit Robe zum Kleiderhaken, angezogen zum Tor', () => {
  const s = stand('k2_akt2', [...AKT1, ...KNOWN, 'k2_akt1_done'], [], 'wx_oberstadt');
  assert.deepEqual([questTarget(s, 'k2_akt2').map, questTarget(s, 'k2_akt2').id], ['wx_oberstadt', 'pedell']);
  s.addItem('akademierobe');
  assert.deepEqual([questTarget(s, 'k2_akt2').map, questTarget(s, 'k2_akt2').id], ['wx_kahn', 'haken']);
  s.flags.add('k2_wear_akademierobe');
  assert.equal(questTarget(s, 'k2_akt2').id, 'akademie');
});

test('Haus von Mr. Lucent: drinnen zeigt der Pfeil auf die Spuren, nicht auf die Haustür draußen', () => {
  const s = stand('k2_akt3', [...AKT1, ...KNOWN, 'k2_akt1_done', 'k2_akt2_done'], [], 'wx_oberstadt');
  assert.equal(questTarget(s, 'k2_akt3').id, 'lucent_tuer');
  s.map = 'wx_lucent';
  const t = questTarget(s, 'k2_akt3');
  assert.equal(t.map, 'wx_lucent');
  assert.ok(['spiegel', 'zettel'].includes(t.id), t.id);
});

test('Vergessmoor: im Gebiet zeigt der Pfeil auf die Namenlose, nicht auf den Ausgang', () => {
  const s = stand('k2_akt3', [...AKT1, ...KNOWN, 'k2_akt1_done', 'k2_akt2_done'], ['wx_lucent_glas'], 'wx_vergessmoor');
  s.addConclusion('dk2_jagd');
  const t = questTarget(s, 'k2_akt3');
  assert.equal(t.step, 'Bezwinge, was im Vergessmoor wartet');
  assert.equal(t.id, 'namenlose');
});

test('Wachhaus: Zunder in der Zelle braucht den Schlüssel, der Pfeil zeigt aufs Schlüsselbrett', () => {
  const s = stand('k2_akt4', [...AKT1, ...KNOWN, 'k2_akt1_done', 'k2_akt2_done', 'k2_akt3_done', 'k2_akt4_talk', 'k2_zunder_taken', 'k2_zunder_gone'],
    ['wx_hale_befehl'], 'wx_wachhaus');
  assert.deepEqual([questTarget(s, 'k2_akt4').map, questTarget(s, 'k2_akt4').id], ['wx_wachhaus', 'schluessel']);
  s.flags.add('k2_wache_schluessel');
  assert.equal(questTarget(s, 'k2_akt4').id, 'zunder');
});

test('Pfahldorf: Sedge ist nach ihrer Auskunft über die Fremden ausgeschöpft', () => {
  const s = stand('k2_akt4', [...AKT1, ...KNOWN, 'k2_akt1_done', 'k2_akt2_done', 'k2_akt3_done', 'k2_akt4_talk', 'k2_zunder_free'],
    ['wx_hale_befehl'], 'wx_pfahldorf');
  s.addConclusion('dk2_brandt');
  assert.equal(questTarget(s, 'k2_akt4').id, 'sedge');
  s.addClue('wx_sedge_fremde');
  assert.notEqual(questTarget(s, 'k2_akt4').id, 'sedge');
});
