// Seb 2026-12-07/14: Nach einer Verwandlung (zweite Phase oder Verwandlung in Rage) heilt der Gegner, wie weit steht je Boss
// in kampfWerte VERWANDLUNG_HEIL (Standard: volles Leben).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { Combat } from '../src/core/Combat.js';
import { RAGE_VERWANDLUNG, VERWANDLUNG_TEXT, VERWANDLUNG_TEXT_TEIL, ENRAGE_AT, verwandlungsAnteil } from '../src/core/kampfWerte.js';
import { BOSS_FORMS } from '../src/world/assets.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const held = () => {
  const s = new GameState(content);
  s.pathway = { id: 'eisen', seq: 1, digestion: 0 }; // Seq 1: keine Schranke höherer Wesen
  s.updateMaxHp();
  s.hp = s.maxHp;
  return s;
};
/** Bringt den Gegner mit einem Treffer knapp unter die Schwelle (Anteil seines Höchstlebens). */
const unter = (c, anteil) => { c.maxRoundDmg = 0; c.roundDmg = 0; return c.hurtEnemy(c.enemy.hp - Math.floor(c.enemy.maxHp * anteil) + 1, { pierce: true }); };

const geheilt = (c, id) => Math.round(c.enemy.maxHp * verwandlungsAnteil(id));

test('Zweite Phase: der Boss heilt danach auf seinen Anteil, einmal', () => {
  for (const id of ['wx_brandt_rein', 'enemy_sk_asche_haupt', 'sg_schlackenvorhauer', 'ds_starling_gestalt', 'k4s_wetherby', 'hs2_starling', 'wrackmutter', 'rivale_eisen_1']) {
    const c = new Combat(held(), id);
    assert.ok(c.phase2, id);
    unter(c, 0.5);
    assert.equal(c.phased, true, id);
    assert.ok(verwandlungsAnteil(id) > 0.5, `${id}: Heilung bei der Verwandlung (Seb 14.12.: immer)`);
    assert.equal(c.enemy.hp, geheilt(c, id), `${id}: Leben nach der Verwandlung`);
    assert.ok(c.phaseNote.endsWith(verwandlungsAnteil(id) >= 1 ? VERWANDLUNG_TEXT : VERWANDLUNG_TEXT_TEIL), id);
    unter(c, 0.5);
    assert.ok(c.enemy.hp < c.enemy.maxHp * 0.5, `${id}: kein zweites Mal`);
    assert.equal(c.outcome, null);
  }
});

test('Verwandlung in Rage: Heilung auf den Anteil, einmal; das Kampfblatt kommt weiter', () => {
  for (const id of RAGE_VERWANDLUNG) {
    const c = new Combat(held(), id);
    assert.ok(!c.phase2, id);
    unter(c, 0.6);
    assert.ok(!c.verwandelt && c.enemy.hp < c.enemy.maxHp, `${id}: über der Rage-Schwelle noch nichts`);
    unter(c, ENRAGE_AT);
    assert.equal(c.verwandelt, true, id);
    assert.equal(c.enemy.hp, geheilt(c, id), id);
    assert.ok(c.enemy.hp > c.enemy.maxHp * 0.5, id);
    unter(c, ENRAGE_AT);
    assert.ok(c.enemy.hp <= c.enemy.maxHp * ENRAGE_AT, `${id}: kein zweites Mal`);
  }
});

test('Gegner ohne Verwandlung heilen nicht; ein Todesstoß über die Schwelle beendet den Kampf', () => {
  const c = new Combat(held(), 'namenlose');
  assert.ok(!c.phase2 && !RAGE_VERWANDLUNG.has('namenlose'));
  unter(c, 0.3);
  assert.ok(c.enemy.hp < c.enemy.maxHp * 0.3);
  const d = new Combat(held(), 'wx_brandt_rein');
  d.hurtEnemy(d.enemy.hp + 50, { pierce: true });
  assert.equal(d.outcome, 'won');
});

test('Liste der Rage-Verwandlungen passt zu den Kampfblättern', () => {
  assert.deepEqual([...RAGE_VERWANDLUNG].sort(), Object.keys(BOSS_FORMS).sort());
});

test('Volles Leben obendrauf (Seb 07.12.): der Balken ist so lang wie ohne Verwandlung', () => {
  const enc = content.encounters.wx_brandt_rein;
  const mit = new Combat(held(), 'wx_brandt_rein').enemy.maxHp;
  const p2 = enc.phase2;
  delete enc.phase2;
  try { assert.equal(new Combat(held(), 'wx_brandt_rein').enemy.maxHp, mit); } finally { enc.phase2 = p2; }
});

test('Ritual-Wächter verwandeln sich nicht: nach ihrer zweiten Phase kein volles Leben', () => {
  const id = Object.keys(content.encounters).find((k) => /^hg_schwellenwaechter_/.test(k) && content.encounters[k].phase2);
  const c = new Combat(held(), id);
  unter(c, 0.5);
  assert.equal(c.phased, true);
  assert.ok(c.enemy.hp < c.enemy.maxHp * 0.5);
  assert.ok(!c.phaseNote.endsWith(VERWANDLUNG_TEXT));
});

test('Heilwerte je Boss (Seb 14.12.): Standard voll, harte Ketten weniger, nie unter 60 %', () => {
  assert.equal(verwandlungsAnteil('sg_schlackenvorhauer'), 1);
  assert.equal(verwandlungsAnteil('k4s_wetherby'), 1);
  assert.equal(verwandlungsAnteil('miss_wren'), 0.75);
  assert.equal(verwandlungsAnteil('leuchtfeuer'), 0.65, 'Brandt folgt ohne Rast');
  assert.equal(verwandlungsAnteil('hg_schwellenwaechter_eisen'), 0, 'Wächter verwandeln sich nicht');
  for (const [id, enc] of Object.entries(content.encounters)) {
    if (!enc.phase2 && !RAGE_VERWANDLUNG.has(id)) continue;
    const a = verwandlungsAnteil(id);
    assert.ok(a === 0 ? /^hg_\w+waechter_/.test(id) : a >= 0.6 && a <= 1, `${id}: ${a}`);
  }
});
