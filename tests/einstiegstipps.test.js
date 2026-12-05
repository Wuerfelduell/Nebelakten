// Einstiegstipps (2026-11-29, Playtest mit neuen Spielern): Karten zur rechten Zeit, je einmal, nur in Kettlegate, abschaltbar.
import { worldSource } from './quelltext.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { aktuellesZiel } from '../src/core/Guide.js';
import { TIPPS, KAMPF_TIPP, faelligerTipp, tippGezeigt, tippNochPassend, kampfTippFaellig, tippFlag } from '../src/core/Einstiegstipps.js';
import { loadContent, uiSource } from './helpers.js';

const content = loadContent();
const en = JSON.parse(readFileSync(new URL('../src/i18n/en/einstiegstipps.json', import.meta.url), 'utf8'));

function frisch() {
  const s = new GameState(content);
  s.flags.add('training_done');
  s.flags.add('briefed_01');
  s.quests.arrival = 'done';
  s.startQuest('case_01');
  s.tracked = 'case_01';
  return s;
}
const ctx = (s) => ({ ziel: aktuellesZiel(s) });

test('Einstiegstipps: frischer Spielstand ohne Anlass zeigt nichts', () => {
  const s = frisch();
  assert.equal(faelligerTipp(s, ctx(s)), null);
});

test('Einstiegstipps: erster Hinweis, dann Verknüpfen, jeder nur einmal', () => {
  const s = frisch();
  s.addClue('frosted_lamp');
  const t = faelligerTipp(s, ctx(s));
  assert.equal(t?.id, 'hinweis');
  tippGezeigt(s, t.id);
  assert.ok(s.flags.has(tippFlag('hinweis')));
  assert.equal(faelligerTipp(s, ctx(s)), null, 'Hinweis-Tipp kommt nicht wieder');
  // Mit Gretas Aussage lässt sich verknüpfen: Wegweiser sagt „Notizbuch“
  s.addClue('testimony_humming');
  assert.match(aktuellesZiel(s)?.notebook ?? '', /verknüpf/i);
  assert.equal(faelligerTipp(s, ctx(s))?.id, 'verknuepfen');
  // Ist verknüpft, passt die Karte nicht mehr und verschwindet
  const v = TIPPS.find((x) => x.id === 'verknuepfen');
  assert.ok(tippNochPassend(s, v, ctx(s)));
  const d = content.deductions.find((x) => x.case === 'case_01' && x.pairs.some((p) => p.includes('lamp_frozen') && p.includes('lullaby')));
  s.combine('lamp_frozen', 'lullaby');
  assert.ok(s.hasConclusion(d.id));
  assert.equal(tippNochPassend(s, v, ctx(s)), false);
});

test('Einstiegstipps: Nachtmarkt nur ohne Pfad, Pfad-Tipp beim ersten Trank, Unruhe ab 25', () => {
  const s = frisch();
  s.map = 'nachtmarkt';
  assert.equal(faelligerTipp(s, ctx(s))?.id, 'nachtmarkt');
  s.pathway = { id: 'eisen', seq: 9, digestion: 0 };
  assert.equal(faelligerTipp(s, ctx(s))?.id, 'pfad');
  tippGezeigt(s, 'pfad');
  assert.equal(faelligerTipp(s, ctx(s)), null);
  s.unruhe = 30;
  assert.equal(faelligerTipp(s, ctx(s))?.id, 'unruhe');
});

test('Einstiegstipps: wenig Leben nach dem Training, nicht davor', () => {
  const s = new GameState(content);
  s.hp = 1;
  assert.equal(faelligerTipp(s, ctx(s)), null, 'im Training nicht');
  s.flags.add('training_done');
  assert.equal(faelligerTipp(s, ctx(s))?.id, 'leben');
});

test('Einstiegstipps: nach Kettlegate (Wexmoor) keine Karten mehr', () => {
  const s = frisch();
  s.addClue('frosted_lamp');
  s.flags.add('k2_arrived');
  assert.equal(faelligerTipp(s, ctx(s)), null);
  assert.equal(kampfTippFaellig(s, {}), false);
});

test('Festnahme-Tipps (Seb 02.12.): auch in Wexmoor, bei der ersten Festnahme, danach die Fahndung', () => {
  const s = frisch();
  s.flags.add('k2_arrived');
  s.map = 'wx_zelle';
  assert.equal(faelligerTipp(s, ctx(s))?.id, 'festnahme');
  tippGezeigt(s, 'festnahme');
  assert.equal(faelligerTipp(s, ctx(s)), null, 'Fahndungs-Tipp erst nach der Zelle');
  s.map = 'wx_gueterbahnhof';
  assert.equal(faelligerTipp(s, ctx(s))?.id, 'fahndung');
  tippGezeigt(s, 'fahndung');
  assert.equal(faelligerTipp(s, ctx(s)), null);
});

test('Kampf-Erinnerung: erster echter Kampf nach dem Training, nicht im Training selbst', () => {
  const s = new GameState(content);
  assert.equal(kampfTippFaellig(s, {}), false, 'vor dem Training nicht');
  s.flags.add('training_done');
  assert.equal(kampfTippFaellig(s, { lehre: {} }), false, 'Holts Übungen haben ihre eigene Anleitung');
  assert.equal(kampfTippFaellig(s, {}), true);
  tippGezeigt(s, KAMPF_TIPP.id);
  assert.equal(kampfTippFaellig(s, {}), false);
});

test('Einstiegstipps: alle Texte im EN-Wörterbuch, Bedienzeilen für Tastatur, Gamepad und Handy', () => {
  for (const t of [...TIPPS, KAMPF_TIPP]) {
    for (const k of ['titel', 'text', 'tasten', 'pad', 'touch']) if (t[k]) assert.ok(en[t[k]], `EN fehlt: ${t[k]}`);
  }
  for (const id of ['hinweis', 'verknuepfen', 'formel', 'pfad']) {
    const t = TIPPS.find((x) => x.id === id);
    assert.ok(t.tasten && t.pad && t.touch, `${id}: Bedienzeilen`);
  }
  for (const s of ['Verstanden', 'Tipps aus', 'Einstiegstipps aus. Wieder an: Menü → Optionen.']) assert.ok(en[s], s);
});

test('Einstieg: J und das Ziel oben links öffnen beim Verknüpfen den Fall-Reiter', () => {
  const ui = uiSource();
  assert.match(ui, /zielReiter\(\)/);
  assert.match(ui, /\.goal'\)\.onclick = \(\) => this\.zielAntippen\(\)/);
  const welt = worldSource();
  assert.match(welt, /openNotebook\(this\.ui\.zielReiter\?\.\(\) \?\? null\)/);
  assert.match(welt, /checkEinstieg\?\.\(blocked\)/);
});
