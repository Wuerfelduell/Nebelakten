// Pfadgestalt im Kampf (Seb 2026-12-07): nur einmal je Kampf annehmbar, hält höchstens FORM_KAMPF_RUNDEN Runden.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { Combat } from '../src/core/Combat.js';
import { FORM_KAMPF_RUNDEN, FORM_MIN_DIGEST } from '../src/core/Pathways.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const BOSS = 'k4s_wetherby';

const halbgott = (s, pid = 'eisen') => {
  s.pathway = { id: pid, seq: 4, digestion: FORM_MIN_DIGEST };
  s.updateMaxHp();
  s.hp = s.maxHp;
  s.composure = s.maxComposure();
  s.unruhe = 0;
};

const hero = () => {
  const s = new GameState(content);
  halbgott(s);
  return s;
};

/** Eine volle Runde ohne Schaden am Spieler: alle Spieler setzen aus, der Gegner schlägt ins Leere. */
const runde = (c) => {
  while (c.passTurn()) { /* Spieler 2 ist auch dran */ }
  c.endRound();
};

test('Gestalt im Kampf annehmen: kostet keine Aktion, wirkt sofort, hält 4 Runden, dann fällt sie ab', () => {
  assert.equal(FORM_KAMPF_RUNDEN, 4);
  const s = hero();
  const c = new Combat(s, BOSS);
  const info = c.formInfo(1);
  assert.deepEqual({ active: info.active, used: info.used, block: info.block }, { active: false, used: false, block: null });
  const dmgVorher = s.passive('dmg_mult');
  assert.ok(c.canForm());
  const r = c.useForm();
  assert.ok(r.ok, r.text);
  assert.equal(s.formActive(), true);
  assert.equal(c.actions, 0, 'kostet keine Aktion');
  assert.ok(s.passive('dmg_mult') > dmgVorher, 'Gestaltbonus wirkt sofort');
  assert.equal(c.formInfo(1).left, 4);
  assert.equal(c.canForm(), false, 'nicht doppelt');
  for (let i = 1; i <= 3; i++) {
    runde(c);
    assert.equal(s.formActive(), true, `nach Runde ${i} noch da`);
    assert.equal(c.formInfo(1).left, 4 - i);
  }
  runde(c);
  assert.equal(s.formActive(), false, 'nach der vierten Runde fällt sie ab');
  assert.deepEqual(c.formEnded, [1]);
  assert.match(c.log.at(-1), /fällt ab/);
  // Einmal je Kampf: auch mit vollen Nerven kein zweites Mal
  s.composure = s.maxComposure();
  s.unruhe = 0; s.pathway.formUnruhe = 0;
  assert.equal(c.canForm(), false);
  assert.equal(c.formInfo(1).block, 'in diesem Kampf verbraucht');
  assert.equal(c.useForm(), null);
  // Neuer Kampf: wieder möglich
  const d = new Combat(s, BOSS);
  assert.ok(d.canForm());
});

test('Wer schon in der Gestalt in den Kampf geht, hat sie damit genutzt: Runden zählen ab Runde 1', () => {
  const s = hero();
  assert.ok(s.toggleForm().active);
  const c = new Combat(s, BOSS);
  assert.deepEqual({ active: c.formInfo(1).active, used: c.formInfo(1).used, left: c.formInfo(1).left }, { active: true, used: true, left: 4 });
  assert.equal(c.canForm(), false);
  for (let i = 0; i < 4; i++) runde(c);
  assert.equal(s.formActive(), false);
  assert.equal(c.round, 5);
});

test('Endet der Kampf vorher, bleibt die Gestalt; im nächsten Kampf zählt sie neu', () => {
  const s = hero();
  const c = new Combat(s, BOSS);
  c.useForm();
  runde(c);
  c.outcome = 'won';
  runde(c); // Rundenende nach Kampfende zählt nicht weiter
  assert.equal(s.formActive(), true);
  const d = new Combat(s, BOSS);
  assert.equal(d.formInfo(1).left, 4);
});

test('Koop: jeder Spieler hat seine eigene Gestalt mit eigenem Zähler', () => {
  const s = hero();
  s.addP2();
  s.withPlayer(2, () => halbgott(s, 'schluessel'));
  const c = new Combat(s, BOSS);
  assert.ok(c.duo);
  assert.ok(c.useForm().ok, 'Spieler 1');
  assert.equal(c.canForm(2), false, 'nur wer am Zug ist');
  runde(c); // Spieler 1: noch 3
  assert.ok(c.passTurn());
  assert.equal(c.actor, 2);
  const r2 = c.useForm();
  assert.ok(r2.ok && r2.player === 2);
  assert.match(r2.text, /^Spieler 2 nimmt/);
  assert.equal(s.withPlayer(2, () => s.formActive(), { quiet: true }), true);
  c.endRound();
  assert.equal(c.formInfo(1).left, 2);
  assert.equal(c.formInfo(2).left, 3);
  runde(c); runde(c);
  assert.equal(s.withPlayer(1, () => s.formActive(), { quiet: true }), false, 'Spieler 1 nach 4 Runden ab');
  assert.equal(s.withPlayer(2, () => s.formActive(), { quiet: true }), true, 'Spieler 2 hält noch eine Runde');
  runde(c);
  assert.equal(s.withPlayer(2, () => s.formActive(), { quiet: true }), false);
  assert.equal(c.formInfo(2).used, true);
});

test('Ohne freigeschaltete Gestalt kein Eintrag; Nerven und Unruhe gelten wie in der Welt', () => {
  const s = hero();
  s.pathway.digestion = 10;
  assert.equal(new Combat(s, BOSS).formInfo(1), null);
  s.pathway.digestion = FORM_MIN_DIGEST;
  s.composure = 5;
  const c = new Combat(s, BOSS);
  assert.match(c.formInfo(1).block, /Nerven/);
  assert.equal(c.useForm(), null);
});
