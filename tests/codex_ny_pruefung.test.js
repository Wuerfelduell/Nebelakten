// Prüfung NY (Codex, 15.12., docs/qa/codex_NY.md): Wegweiser bei Gesprächs- und Kettenkämpfen, Ratsbuch-Auftrag nach
// Kapitel 2, Leuchtturm-Meldung erst nach Brandts Wahl, Zunders Abschied nach dem Ring, Hale nach dem Freispruch.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { questTarget } from '../src/core/Guide.js';
import { zeitungEcho } from '../src/data/zeitungEcho.js';
import { RUNDEN } from '../src/data/lagerfeuer.js';
import { loadContent } from './helpers.js';

const content = loadContent();

const bisSchritt = (s, qid, text) => {
  const steps = content.quests[qid].steps;
  const i = steps.findIndex((x) => x.text === text);
  assert.ok(i >= 0, text);
  const fertig = new Set(steps.slice(0, i).map((x) => x.done));
  const meets = s.meets.bind(s);
  s.meets = (c) => fertig.has(c) || meets(c);
};

test('S1: Im Lagerhaus 7 führt der Wegweiser Eiferer → Rook → Vey', () => {
  const s = new GameState(content);
  s.map = 'warehouse';
  s.quests.case_03 = 'active';
  bisSchritt(s, 'case_03', 'Stürme das Lagerhaus 7 am Kanalhafen');
  s.flags.add('case_03_raid');
  assert.equal(questTarget(s, 'case_03')?.id, 'zealots');
  s.flags.add('zealots_defeated');
  assert.equal(questTarget(s, 'case_03')?.id, 'rook');
  s.flags.add('rook_defeated');
  assert.equal(questTarget(s, 'case_03')?.id, 'miriam');
});

test('S2: In der Sternwarte führt der Wegweiser Sternlicht → Starling, nicht vorab zum Spiegel', () => {
  const s = new GameState(content);
  s.map = 'sternwarte';
  s.quests.case_09 = 'active';
  bisSchritt(s, 'case_09', 'Stelle den Drahtzieher');
  s.flags.add('case_09_showdown');
  assert.equal(questTarget(s, 'case_09')?.id, 'sternlicht9');
  s.flags.add('sternlicht_defeated');
  assert.equal(questTarget(s, 'case_09')?.id, 'starling9');
});

test('B1: Marlowes Ratsbuch-Auftrag verfällt mit dem Ende von Kapitel 2', () => {
  const s = new GameState(content);
  s.quests.k2_s_marlowe = 'active';
  s.applyEffects({ sets_flags: ['kapitel2_done'] });
  assert.notEqual(s.quests.k2_s_marlowe, 'active');
});

test('S3: „Leuchtturm dunkel“ erscheint erst nach dem Ende rein oder moor', () => {
  const m = zeitungEcho().find((z) => z.id === 'ze_boss_leuchtfeuer');
  assert.ok(m);
  const s = new GameState(content);
  s.flags.add('won_leuchtfeuer');
  assert.equal(s.meets(m), false, 'vor Brandts Wahl');
  s.flags.add('k2_end_lichtmeister');
  assert.equal(s.meets(m), false, 'Ring');
  const t = new GameState(content);
  t.flags.add('won_leuchtfeuer');
  t.flags.add('k2_end_moor');
  assert.equal(t.meets(m), true, 'Moor');
});

test('S4: Nach dem Ring kommt Zunder nicht zum Abschied auf den Kahn', () => {
  const r = RUNDEN.find((x) => x.id === 'k2_abschied');
  assert.ok(!r.ende.includes('k2_lichtmeister'));
});

test('S5: Nach „Hinaus aufs Moor“ geht es aus dem Turm zum Kahn', () => {
  const node = content.dialogues ? Object.values(content.dialogues).map((d) => d.nodes?.meer).find((n) => n?.ending === 'k2_meer') : null;
  assert.ok(node, 'Knoten meer mit Ende k2_meer');
  assert.deepEqual(node.travel, { map: 'wx_torfstich', spawn: 'wx_kahn' });
  assert.ok(content.maps.wx_torfstich, 'Karte da');
});

test('L4: Hale droht nach Freispruch oder Moor nicht mehr mit Festnahme', () => {
  const tree = Object.values(content.dialogues).find((d) => Object.values(d.nodes ?? {}).some((n) => n.text?.includes('Ich müsste dich festnehmen')));
  const start = Object.values(tree.nodes).find((n) => n.text?.includes('Ich müsste dich festnehmen'));
  const s = new GameState(content);
  assert.match(s.nodeText(start), /festnehmen\.“/);
  s.flags.add('k2_end_rein');
  assert.match(s.nodeText(start), /nicht mehr/);
});

test('L1: Die Abreise nach Fall 9 wird verfolgt, auch wenn Fall 7 noch offen ist', () => {
  const s = new GameState(content);
  s.quests.case_07 = 'active';
  s.tracked = 'case_07';
  s.startQuest('k1_abreise');
  assert.equal(s.tracked, 'k1_abreise');
  assert.equal(s.quests.case_07, 'active', 'Fall 7 bleibt wählbar');
});
