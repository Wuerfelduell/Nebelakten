// Spielerbot NB 15.12. (Bericht docs/qa/spielerbot_NB.md): Wegweiser nach Fallende, Optional-Schritte nach dem Bericht,
// Lesestücke nicht vor Ausgängen, Notizbuch-Leiste verdeckt keine Liste.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { questTarget, aktuellesZiel } from '../src/core/Guide.js';
import { loadContent } from './helpers.js';

const content = loadContent();

test('Nach Fall 2 bis 6 zeigt der Wegweiser zu Marlowe, bis der nächste Fall läuft', () => {
  const kette = ['case_01', 'case_02', 'case_03', 'case_04', 'case_05', 'case_06'];
  for (let i = 1; i < kette.length; i++) {
    const s = new GameState(content);
    s.map = 'warehouse';
    ['arrival', 'report_01'].forEach((q) => { s.quests[q] = 'done'; });
    kette.slice(0, i + 1).forEach((q) => { s.quests[q] = 'done'; s.flags.add(`${q}_closed`); });
    const naechster = `case_0${i + 2}`;
    const t = aktuellesZiel(s);
    assert.ok(t, `nach ${kette[i]}: ein Ziel`);
    assert.deepEqual([t.quest, t.map, t.id, !!t.lead], [naechster, 'revier', 'marlowe', true], `nach ${kette[i]}`);
    s.quests[naechster] = 'active';
    assert.ok(!s.openLeads().some((l) => l.quest === naechster), `${naechster} angenommen: Spur weg`);
  }
});

test('Ein optionaler Schritt hält den Wegweiser nicht mehr fest, wenn der Bericht schon erledigt ist', () => {
  for (const [qid, erledigt, erwartet] of [
    ['case_04', [0, 1, 2, 3, 5], 'Stell den Täter im Uhrturm'],
    ['case_05', [0, 1, 2, 3, 5], 'Stell Miriam Vey in der Resonanzkammer'],
    ['case_06', [0, 1, 2, 3, 4, 6], 'Stell den dreizehnten Gast im Spiegelkabinett'],
  ]) {
    const s = new GameState(content);
    s.quests[qid] = 'active';
    ['travel_nordtor', 'travel_giesserei', 'travel_ballsaal'].forEach((f) => s.flags.add(f));
    const steps = content.quests[qid].steps;
    const fertig = new Set(erledigt.map((i) => steps[i].done));
    const meets = s.meets.bind(s);
    s.meets = (c) => fertig.has(c) || meets(c);
    assert.equal(questTarget(s, qid)?.step, erwartet, qid);
  }
});

test('Ein optionaler Schritt bleibt das Ziel, solange danach noch nichts erledigt ist', () => {
  const s = new GameState(content);
  s.quests.case_06 = 'active';
  const steps = content.quests.case_06.steps;
  const fertig = new Set([0, 1, 2, 3, 4].map((i) => steps[i].done));
  const meets = s.meets.bind(s);
  s.meets = (c) => fertig.has(c) || meets(c);
  assert.match(questTarget(s, 'case_06')?.step ?? '', /^Optional|^Berichte/);
});

test('Lesestücke ohne feste Kachel liegen im Revier nicht vor dem Ausgang', () => {
  const m = content.maps.revier;
  const exit = m.interactables.find((i) => i.id === 'exit');
  const blatt = m.interactables.find((i) => i.id === 'hg_lese_ohnmacht');
  assert.ok(Math.max(Math.abs(exit.tile[0] - blatt.tile[0]), Math.abs(exit.tile[1] - blatt.tile[1])) >= 3, `Blatt bei ${blatt.tile}`);
});

test('Notizbuch: nur der Inhalt scrollt, die Leiste mit Verknüpfen/Schließen liegt nicht über der Liste', () => {
  const css = readFileSync('src/style.css', 'utf8');
  assert.match(css, /\.panel\.notebook\.journal \{ overflow: hidden; \}/);
  assert.match(css, /\.panel\.notebook\.journal > :is\(\.nb-body, \.nb-results\) \{[^}]*overflow-y: auto/);
  assert.match(css, /\.panel\.notebook\.journal > \.actions:last-child \{ position: static;/);
});
