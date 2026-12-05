// Gegner lernen dich kennen (core/Gewoehnung.js): Wiederholung wird durchschaut, Lieblingszug spricht sich herum.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { Combat } from '../src/core/Combat.js';
import { gewoehnMult, lieblingszug, RUF, GEWOEHNUNG } from '../src/core/Gewoehnung.js';
import { loadContent } from './helpers.js';

const content = loadContent();
function beyonder(pid = 'laterne', seq = 5) {
  const s = new GameState(content);
  s.pathway = { id: pid, seq, digestion: 0 };
  s.updateMaxHp();
  s.addItem('dsz_rangiersaebel'); s.equip('dsz_rangiersaebel'); // kräftige Waffe, damit 10 % nicht im Runden verschwinden
  s.composure = s.maxComposure();
  return s;
}
const ruhig = (c) => { c.enemy.hp = 1e6; c.enemy.maxHp = 1e6; c.armor = 0; c.maxRoundDmg = 0; };

test('Faktor: drei Einsätze frei, dann in Schritten bis zur Untergrenze', () => {
  assert.equal(gewoehnMult(0), 1);
  assert.equal(gewoehnMult(GEWOEHNUNG.frei - 1), 1);
  assert.equal(gewoehnMult(GEWOEHNUNG.frei), 1 - GEWOEHNUNG.schritt);
  assert.ok(gewoehnMult(GEWOEHNUNG.frei + 1) < gewoehnMult(GEWOEHNUNG.frei));
  assert.equal(gewoehnMult(50), GEWOEHNUNG.min);
});

test('Im Kampf: dieselbe Fertigkeit in Folge wird schwächer, ein anderer Zug bricht die Reihe', () => {
  const s = beyonder();
  const c = new Combat(s, 'archive_rats');
  ruhig(c);
  const use = (id) => { c.ap = 20; c.roundDmg = 0; s.composure = s.maxComposure(); return c.useSkill(id, ['perfect', 'perfect', 'perfect']); };
  const a = use('weissglut');
  let b = a;
  for (let i = 1; i < GEWOEHNUNG.frei; i++) b = use('weissglut');
  const d = use('weissglut');
  assert.equal(a.total, b.total);
  assert.ok(d.total < b.total, `${d.total} < ${b.total}`);
  assert.ok(d.effects.some((e) => /kennt diesen Zug schon/.test(e)));
  assert.ok(c.gewoehnung('weissglut') > 0);
  use('lichtbann');
  assert.equal(c.gewoehnung('weissglut'), 0, 'Wechsel setzt zurück');
  assert.ok(!use('weissglut').effects.some((e) => /kennt diesen Zug/.test(e)), 'nach dem Wechsel wieder voll');
});

test('Bestiarium zählt Züge, und oft besiegte Gegnerarten sind auf den Lieblingszug vorbereitet', () => {
  assert.equal(lieblingszug({ wins: RUF.wins - 1, zuege: { x: 99 } }, ['x']), null);
  assert.equal(lieblingszug({ wins: RUF.wins, zuege: { x: RUF.uses, y: RUF.uses + 3 } }, ['x', 'y']), 'y');
  const s = beyonder();
  for (let i = 0; i < RUF.uses; i++) s.bestiarZug('archive_rats', 'weissglut');
  for (let i = 0; i < RUF.wins; i++) s.bestiarSieg('archive_rats');
  assert.equal(s.bestiarRuf('archive_rats'), 'weissglut');
  // bleibt beim Speichern erhalten
  const t = new GameState(content);
  t.load(JSON.parse(JSON.stringify(s.serialize())));
  assert.equal(t.bestiar.archive_rats.zuege.weissglut, RUF.uses);
  const c = new Combat(s, 'archive_rats');
  ruhig(c);
  assert.ok(c.log.some((l) => /vorbereitet/.test(l)));
  for (let i = 1; i < GEWOEHNUNG.frei; i++) { c.ap = 20; c.roundDmg = 0; s.composure = s.maxComposure(); c.useSkill('weissglut', ['perfect', 'perfect', 'perfect']); }
  assert.ok(c.gewoehnung('weissglut') > 0, 'einen Einsatz früher durchschaut');
});

test('Speichern + Laden: Gegner, die es nur als Elite oder nur in Phasen gibt, behalten Bestiarium und Gewöhnung', () => {
  const s = beyonder('eisen', 4);
  const nur = (re) => Object.keys(content.encounters).find((i) => re.test(i) && !content.encounters[i.replace(re, '')]);
  const ids = [nur(/_elite$/), nur(/_phase\d+$/)];
  assert.ok(ids.every(Boolean), 'es gibt Gegner nur als Elite bzw. nur in Phasen');
  for (const id of ids) {
    s.bestiarBegegnet(id);
    s.bestiarSieg(id);
    for (let i = 0; i < 5; i++) s.bestiarZug(id, 'schulterstoss');
  }
  const neu = new GameState(content);
  assert.equal(neu.load(JSON.parse(JSON.stringify(s.serialize(null)))), true);
  for (const id of ids) {
    const base = id.replace(/_elite$|_phase\d+$/, '');
    assert.deepEqual(neu.bestiar[base], s.bestiar[base], base);
    assert.equal(neu.bestiar[base].zuege.schulterstoss, 5);
  }
});
