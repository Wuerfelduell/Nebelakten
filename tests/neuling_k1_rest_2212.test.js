// Neulings-Durchlauf 22.12.: Kapitel 1 ab dem Ende von Fall 3 bis zum Kapitelende im echten Spiel, dem Wegweiser folgend.
// Gefundene Brüche: Marlowe sprach in ihrem eigenen Rat über sich in der dritten Person; der Wegweiser blieb in Fall 5 bei
// Brannock stehen, obwohl erst das Auftragsbuch daneben die Frage öffnet; Fall 7 schickte ins Notizbuch des falschen Falls und
// hing nach „Lösen wir beide zusammen“ bei Marlowe fest; nach dem Ende von Fall 7+8 gab es gar kein Ziel; Fall 9 schickte zu
// Marlowe, bevor die zweiten Quellen da waren; der Rückblick zählte 8 statt 9 Fälle; Barnaby-Antwort nannte den suspendierten Holt.
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { aktuellesZiel, advice } from '../src/core/Guide.js';
import { loadContent, talk, use } from './helpers.js';
import { neuerBot, vorbereiten, schritt } from '../tools/durchspiel/bot.mjs';

const content = loadContent();

/** Bot spielt bis zum Merker und hält genau dort an (keine weiteren Effekte im selben Gespräch). */
function bis(flag, seed = 3) {
  const s = new GameState(content);
  s.reset?.();
  s.setGrad?.('normal');
  for (const f of ['training_done', 'training_nach']) s.flags.add(f);
  const ae = s.applyEffects.bind(s);
  s.applyEffects = (n, o) => { if (s.flags.has(flag)) throw new Error('STOPP'); return ae(n, o); };
  const ctx = neuerBot(s, { seed, pfad: 'eisen', bis: flag });
  vorbereiten(ctx);
  for (let i = 0; i < 60 && schritt(ctx); i++) { /* weiter */ }
  s.applyEffects = ae;
  assert.ok(s.flags.has(flag), `Bot erreicht ${flag}`);
  return s;
}

test('Marlowes eigener Rat: neuer Fall in der ersten Person, nicht „Inspektorin Marlowe hat nach dir gefragt“', () => {
  const s = bis('case_04_closed');
  s.map = 'revier';
  talk(s, 'marlowe');
  const rat = advice(s, 'marlowe').join(' ');
  assert.doesNotMatch(rat, /Inspektorin Marlowe hat nach dir gefragt/);
  assert.match(rat, /Und ich habe einen neuen Fall für dich: „Der Chor in der Glocke“\. Sprich mich gleich noch einmal an\./);
  // Andere Figuren nennen sie weiter beim Namen
  assert.match(advice(s, 'holt').join(' '), /Inspektorin Marlowe hat nach dir gefragt/);
});

test('Fall 5: Verlangt Brannocks Frage das Auftragsbuch, zeigt der Wegweiser dorthin und nicht auf Brannock', () => {
  const s = bis('briefed_05');
  for (const c of ['giessform_seen', 'chorliste_seen', 'oda_face']) s.addClue(c);
  s.combine('bell_cast', 'seven_voices');
  assert.ok(s.hasConclusion('voice_bell'));
  s.map = 'giesserei';
  const z = aktuellesZiel(s);
  assert.equal(z.map, 'giesserei');
  assert.notEqual(z.id, 'brannock', 'nicht Brannock, der ohne Auftragsbuch nichts Neues sagt');
  assert.equal(z.exact?.name, 'Das Auftragsbuch lesen');
  use(s, 'giesserei', 'ledger');
  assert.equal(aktuellesZiel(s).notebook, 'Im Notizbuch zwei Informationen verknüpfen');
});

test('Fall 7 folgt Fall 8: Notizbuch-Ziel nennt Fall 8 und öffnet dessen Reiter; „Lösen wir beide zusammen“ führt zur Erklärung', () => {
  assert.deepEqual(content.quests.case_07.steps.at(-1).ziel_aus_quests, ['case_08']);
  assert.deepEqual(content.quests.case_07.steps.at(-1).ziel_aus_quests_ab, { requires_flags: ['c7_zusammen'] });
  assert.deepEqual(content.dialogues.marlowe.nodes.wren7.sets_flags, ['c7_zusammen']);
  const wren7 = content.dialogues.marlowe.nodes.wren7.choices.find((c) => /beide zusammen/.test(c.text));
  assert.equal(wren7.next, 'accuse78');
  // Notizbuch-Ziel aus einem anderen Fall: der Wegweiser nennt den Fall und J öffnet dessen Reiter (UiHud.zielReiter)
  const hud = readFileSync(new URL('../src/ui/UiHud.js', import.meta.url), 'utf8');
  assert.match(hud, /t\.reiter \?\? s\.content\.quests/);
});

test('Nach dem Ende von Fall 7+8 zeigt der Wegweiser zu Marlowe (vorher gar kein Ziel bis zum Epilog)', () => {
  const s = bis('case_08_closed');
  s.tracked = null;
  const z = aktuellesZiel(s);
  assert.equal(z?.id, 'marlowe');
  assert.equal(z.step, 'Inspektorin Marlowe wartet auf deinen Bericht. Sprich sie im Revier an.');
});

test('Fall 9: erst beide Schlüsse mit zwei Quellen sichern, dann zu Marlowe', () => {
  const steps = content.quests.case_09.steps.map((x) => x.text);
  assert.ok(steps.indexOf('Sichere beides mit je zwei Quellen ab') < steps.indexOf('Stelle den Drahtzieher'));
});

test('Rückblick zählt ein Ende, das zwei Fälle schließt, als zwei gelöste Fälle', () => {
  const s = new GameState(content);
  s.statLauf();
  s.endings = { case_08: 'c8_perfect', case_09: 'c9_good' };
  assert.equal(s.statKapitelAbschluss(1).faelle, 3);
});

test('Barnaby frei: mit suspendiertem Holt schließt Marlowe selbst auf', () => {
  const s = new GameState(content);
  s.flags.add('holt_suspended');
  assert.match(s.nodeText(content.dialogues.marlowe.nodes.barnaby), /Ich schließe ihm selbst auf/);
  s.flags.delete('holt_suspended');
  assert.match(s.nodeText(content.dialogues.marlowe.nodes.barnaby), /Holt soll ihn rauslassen/);
});
