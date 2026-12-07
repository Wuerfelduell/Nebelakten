// Seb 2026-12-07: Nach einer Verwandlung (zweite Phase oder Verwandlung in Rage) hat der Gegner wieder volles Leben.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { Combat } from '../src/core/Combat.js';
import { RAGE_VERWANDLUNG, VERWANDLUNG_TEXT, ENRAGE_AT } from '../src/core/kampfWerte.js';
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

test('Zweite Phase: der Boss steht danach mit vollem Leben da, einmal', () => {
  for (const id of ['wx_brandt_rein', 'enemy_sk_asche_haupt', 'sg_schlackenvorhauer', 'ds_starling_gestalt']) {
    const c = new Combat(held(), id);
    assert.ok(c.phase2, id);
    unter(c, 0.5);
    assert.equal(c.phased, true, id);
    assert.equal(c.enemy.hp, c.enemy.maxHp, `${id}: volles Leben nach der Verwandlung`);
    assert.ok(c.phaseNote.endsWith(VERWANDLUNG_TEXT), id);
    unter(c, 0.5);
    assert.ok(c.enemy.hp < c.enemy.maxHp * 0.5, `${id}: kein zweites Mal`);
    assert.equal(c.outcome, null);
  }
});

test('Verwandlung in Rage: volles Leben, einmal; das Kampfblatt kommt weiter', () => {
  for (const id of RAGE_VERWANDLUNG) {
    const c = new Combat(held(), id);
    assert.ok(!c.phase2, id);
    unter(c, 0.6);
    assert.ok(!c.verwandelt && c.enemy.hp < c.enemy.maxHp, `${id}: über der Rage-Schwelle noch nichts`);
    unter(c, ENRAGE_AT);
    assert.equal(c.verwandelt, true, id);
    assert.equal(c.enemy.hp, c.enemy.maxHp, id);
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

test('Ab K4 vorerst ohne Heilung (Seb testet das Spätspiel selbst)', () => {
  for (const id of ['k4s_wetherby', 'k5s_sammler', 'rivale_eisen_1', 'hs2_starling', 'wrackmutter', 'ismay_koenigin']) {
    const c = new Combat(held(), id);
    unter(c, 0.5);
    assert.equal(c.phased, true, id);
    assert.ok(c.enemy.hp < c.enemy.maxHp * 0.5, id);
  }
});
