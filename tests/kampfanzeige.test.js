// Kampfanzeige für Neulinge (Seb 2026-11-29, Playtest): Zugfolge, Gegnerabsicht, Schadensvorschau beim Zielen, erklärte Zustände.
// Alles nur Anzeige: die Vorschau muss dem echten Ergebnis entsprechen und darf weder Werte noch den Zufall anfassen.
import { combatSceneSource } from './quelltext.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { Combat } from '../src/core/Combat.js';
import { intentText, previewShort, previewHtml, tipText, STATUS_TIPS, BASICS } from '../src/ui/kampfAnzeige.js';
import { loadContent, seeded, uiSource } from './helpers.js';

const content = loadContent();
const EN = JSON.parse(readFileSync(new URL('../src/i18n/en/kampfanzeige.json', import.meta.url), 'utf8'));

function hero(p2 = false) {
  const s = new GameState(content);
  s.addItem('schlagstock');
  s.equip('schlagstock');
  if (p2) { s.addP2(); s.withPlayer(2, () => { s.addItem('schlagstock'); s.equip('schlagstock'); }); }
  return s;
}

/** Zählt jeden Griff in den Zufall (Kampf- und Taktzufall). */
function counting(c) {
  const n = { rng: 0, takt: 0 };
  const r = c.rng; const t = c.taktRng;
  c.rng = () => { n.rng += 1; return r(); };
  c.taktRng = () => { n.takt += 1; return t(); };
  return n;
}

const snap = (c) => JSON.stringify({ hp: c.foes.map((f) => f.enemy.hp), ap: Object.values(c.fighters).map((f) => f.ap), idx: c.foes.map((f) => f.attackIndex), fi: c.fi, aim: c.aimIdx, cur: c.cur, guard: c.enemyGuard, round: c.round, log: c.log.length });

test('Vorschau und Absicht ändern nichts und verbrauchen keinen Zufall', () => {
  const s = hero(true);
  s.rng = seeded(7);
  const c = new Combat(s, 'laternendieb', { pack: ['glockenhund', 'papierkraehe'] });
  const n = counting(c);
  const before = snap(c);
  const hp = s.hp;
  for (const k of c.skills()) c.previewSkill(k.id);
  for (let i = 0; i < c.foes.length; i++) c.intentOf(i);
  c.turnOrder('player'); c.turnOrder('enemy');
  assert.equal(snap(c), before);
  assert.deepEqual(n, { rng: 0, takt: 0 });
  assert.equal(s.hp, hp);
});

test('Schadensvorschau trifft das echte Ergebnis (gut, präzise, meisterhaft)', () => {
  for (const grade of ['good', 'perfect', 'meister']) {
    const s = hero();
    s.rng = seeded(3);
    const c = new Combat(s, 'laternendieb');
    const p = c.previewSkill('attack');
    const r = c.useSkill('attack', [grade]);
    assert.equal(r.total, { good: p.low, perfect: p.high, meister: p.master }[grade], grade);
  }
  // Doppelschlag mit Konzentration: zwei Treffer, zusammengezählt
  const s = hero();
  const c = new Combat(s, 'laternendieb');
  c.fighters[1].ap = 6;
  const p = c.previewSkill('double');
  assert.equal(p.hits, 2);
  assert.equal(c.useSkill('double', ['good', 'good']).total, p.low);
});

test('Schadensvorschau rechnet Rüstung, Panzer und Schleier ein und gilt dem anvisierten Ziel', () => {
  const s = hero();
  const c = new Combat(s, 'laternendieb', { pack: ['glockenhund'] });
  const plain = c.previewSkill('attack');
  c.armor = 2;
  const armored = c.previewSkill('attack');
  assert.equal(armored.low, Math.max(1, plain.low - 2));
  assert.equal(armored.armor, 2);
  c.armor = 0;
  c.enemyGuard = 3;
  assert.equal(c.previewSkill('attack').low, Math.max(0, plain.low - 3));
  c.enemyGuard = 0;
  c.veiled = true;
  const v = c.previewSkill('attack');
  assert.equal(v.low, 0, 'ungenau verpufft am Schleier');
  assert.ok(v.high > 0 && v.veiled);
  c.veiled = false;
  // Zielwechsel: die Vorschau gilt dem neuen Ziel (eigene Rüstung), der alte Wert bleibt am alten
  c.setAim(1);
  c.armor = 1;
  assert.equal(c.previewSkill('attack').armor, 1);
  c.setAim(0);
  assert.equal(c.previewSkill('attack').armor, 0);
});

test('Absicht = der Angriff, der wirklich kommt (Name, Schläge, Schaden je Schlag)', () => {
  const s = hero();
  s.rng = seeded(11);
  const c = new Combat(s, 'laternendieb');
  for (let round = 0; round < 4; round++) {
    const it = c.intentOf(0);
    const atk = c.nextEnemyAttack();
    if (!atk) { assert.notEqual(it.kind, 'attack'); c.endEnemyTurn(); c.endRound(); continue; }
    assert.equal(it.kind, 'attack');
    assert.equal(it.name, atk.name);
    assert.equal(it.hits, c.enc.attacks.find((a) => a.name === atk.name).hits.length);
    assert.equal(it.damage, atk.damage);
    c.endEnemyTurn();
    c.endRound();
  }
  c.stunned = true;
  assert.equal(c.intentOf(0).kind, 'stunned');
  c.stunned = false;
  c.confused = true;
  assert.equal(c.intentOf(0).kind, 'confused');
  c.confused = false;
  c.charging = { round: c.round };
  assert.equal(c.intentOf(0).kind, 'charge');
  c.charging = null;
  c.rules = { deaf: true }; // Seq 4 (Echo): keine Ankündigung, auch keine Absicht
  assert.equal(c.intentOf(0).kind, 'hidden');
});

test('Zugfolge: Spieler 1, Spieler 2, dann jeder Gegner; wer dran ist, wer schon gehandelt hat', () => {
  const s = hero(true);
  s.rng = seeded(5);
  const c = new Combat(s, 'laternendieb', { pack: ['glockenhund'] });
  let o = c.turnOrder('player');
  assert.deepEqual(o.map((x) => (x.kind === 'player' ? `p${x.n}` : `f${x.i}`)), ['p1', 'p2', 'f0', 'f1']);
  assert.ok(o[0].now && !o[1].now && !o[1].done);
  c.passTurn();
  o = c.turnOrder('player');
  assert.ok(o[0].done && o[1].now);
  c.nextEnemyAttack();
  o = c.turnOrder('enemy');
  assert.ok(o[0].done && o[1].done);
  assert.ok(o[2].now, 'der Anführer greift gerade an');
  c.foes[1].enemy.hp = 0;
  assert.ok(c.turnOrder('enemy')[3].down);
});

test('Texte: Absicht, Vorschau und Zustände sind lesbar und stehen im Wörterbuch', () => {
  const it = intentText({ kind: 'attack', name: 'Biss', hits: 3, damage: 7, unparryable: true });
  assert.equal(it.meta, '×3 ≈7');
  assert.ok(it.warn && it.long.includes('Nicht parierbar'));
  assert.equal(intentText({ kind: 'charge', name: 'Biss', hits: 1, damage: 9 }).label, 'Aufladeschlag');
  assert.equal(previewShort({ hits: 1, low: 4, high: 6, fx: [] }), '≈4–6');
  assert.equal(previewShort({ hits: 0, fx: [{ k: 'shield', v: 30 }] }), 'Schutz 30');
  assert.match(previewHtml({ hits: 1, low: 4, high: 6, master: 8, kills: true, fx: [] }), /Todesstoß/);
  assert.equal(tipText('panzer', 5), 'Panzer: fängt die nächsten 5 Schaden ab, bevor er Leben verliert.');
  // Jede Erklärung und jeder Grundbegriff hat einen englischen Eintrag (Zahlen als {0})
  for (const t of Object.values(STATUS_TIPS)) assert.ok(EN[t], t);
  for (const [k, v] of BASICS) { assert.ok(EN[k], k); assert.ok(EN[v], v); }
});

test('Oberfläche: Zugfolge-Leiste, Absichtszeile, Erklärtafel per H / Gamepad Y / „?“, Zustände erklären sich', () => {
  const ui = uiSource();
  assert.match(ui, /cb-order/);
  assert.match(ui, /cb-intent/);
  assert.match(ui, /combatLegend\(/);
  assert.match(ui, /data-tip=/);
  assert.match(ui, /k === 'h'/, 'Taste H öffnet die Erklärtafel');
  const scene = combatSceneSource();
  assert.match(scene, /idx === 3\) \{ this\.ui\.combatLegend/, 'Gamepad Y öffnet die Erklärtafel');
  assert.match(scene, /combatMenuRefresh/, 'Zielwechsel rechnet die Vorschau neu');
  const i18n = readFileSync(new URL('../src/core/I18n.js', import.meta.url), 'utf8');
  assert.match(i18n, /'data-tip'/, 'Hinweise werden mit übersetzt');
});
