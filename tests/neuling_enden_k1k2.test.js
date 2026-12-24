// Neulings-Durchlauf der übrigen Kapitelenden K1 und K2 (22.12.): Stellen, an denen Pfeil oder Text nicht zum Ende passten.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { questTarget } from '../src/core/Guide.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const EN = Object.assign({}, ...readdirSync(new URL('../src/i18n/en/', import.meta.url)).filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(readFileSync(new URL(`../src/i18n/en/${f}`, import.meta.url), 'utf8'))));

/** Der Text, den ein Gesprächsknoten gerade zeigt (erste passende Variante aus `texte`, sonst `text`). */
const textOf = (s, node) => (node.texte ?? []).find((v) => s.meets(v))?.text ?? node.text;

test('Fall 9: Ohne Verhaftete im Zellengang zeigt der Pfeil auf die Briefentwürfe, nicht auf einen Gang ohne Fragen', () => {
  const s = new GameState(content);
  for (let i = 1; i <= 8; i++) { s.quests[`case_0${i}`] = 'done'; s.flags.add(`case_0${i}_closed`); }
  s.quests.case_09 = 'active';
  ['case_09_started', 'marlowe_star_seen'].forEach((f) => s.flags.add(f));
  ['police_star', 'ledger9', 'scope9', 'sternkarte9', 'marlowe_letters'].forEach((c) => s.addClue(c));
  s.addConclusion('d9_ernte');
  s.addConclusion('d9_stern');
  s.map = 'revier';
  const t = questTarget(s, 'case_09');
  assert.notEqual(t.id, 'zellen9');
  // Sitzt Miss Wren in der Zelle, ist der Gang eine echte Quelle und darf wieder vorn stehen
  s.flags.add('wren_arrested');
  assert.equal(questTarget(s, 'case_09').id, 'zellen9');
});

test('Kit in Wexmoor: Nach „Scherben am Himmel“ hat er dir die Fahrkarte selbst besorgt', () => {
  const node = content.dialogues.kit_wexmoor.nodes.start;
  const s = new GameState(content);
  assert.match(textOf(s, node), /der Einzige, der Fahrkarten besorgen kann/);
  s.flags.add('star_shattered');
  const t = textOf(s, node);
  assert.doesNotMatch(t, /der Einzige, der Fahrkarten/);
  assert.ok(EN[t], 'EN fehlt');
});

test('Kontrollverlust in Wexmoor nennt Maud Keel, nicht Varga in Kettlegate', () => {
  const s = new GameState(content);
  assert.match(s.reinigenHinweis(), /Varga/);
  s.flags.add('kapitel1_done'); s.flags.add('k2_arrived');
  const h = s.reinigenHinweis();
  assert.match(h, /Maud Keel/);
  assert.ok(EN[h], 'EN fehlt');
  for (const a of ['Dieses Stück ist jetzt korrumpiert: Es zehrt an Leben und Nerven, solange du es trägst. Ablegen geht im Inventar, bei korrumpierten Artefakten ausnahmsweise auch. ',
    'Diese Stücke sind jetzt korrumpiert: Sie zehren an Leben und Nerven, solange du sie trägst. Ablegen geht im Inventar, bei korrumpierten Artefakten ausnahmsweise auch. ']) assert.ok(EN[a + h], 'EN fehlt für den ganzen Absatz');
  s.flags.add('k3_arrived');
  assert.match(s.reinigenHinweis(), /Hanne Saum/);
  assert.ok(!readFileSync(new URL('../src/ui/Ui.js', import.meta.url), 'utf8').includes('reinigen bei Dr. Varga'), 'Fußzeile nennt wieder Varga');
});

test('Hale nach dem Lichtmeister-Ende: Sie müsste dich nicht festnehmen, du bist jetzt ihr Vorgesetzter', () => {
  const node = content.dialogues.hale.nodes.start;
  const s = new GameState(content);
  ['kapitel2_done', 'k2_end_lichtmeister'].forEach((f) => s.flags.add(f));
  const t = textOf(s, node);
  assert.doesNotMatch(t, /Ich müsste dich festnehmen/);
  assert.match(t, /Lichtmeister/);
  assert.ok(EN[t], 'EN fehlt');
});
