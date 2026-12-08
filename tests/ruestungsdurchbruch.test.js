// Seb 08.12.: „Rüstungsdurchbruch funktioniert nicht“. armor_break 1/2 nahm gegen Starling (40 Rüstung) nur 1–2 Punkte
// und wirkte erst nach dem eigenen Schlag. Jetzt: je Stufe ein Drittel der Anfangsrüstung, schon auf den brechenden Schlag.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { Combat } from '../src/core/Combat.js';
import { ruestungsBruch } from '../src/core/kampfWerte.js';
import { loadContent, seeded } from './helpers.js';

const content = loadContent();

function kampf(pid, seq, enc) {
  const s = new GameState(content);
  s.pathway = { id: pid, seq, digestion: 0 };
  s.updateMaxHp();
  s.composure = 999;
  const c = new Combat(s, enc);
  c.rng = seeded(3);
  c.ap = 20;
  return c;
}

test('ruestungsBruch: eine Stufe = ein Drittel der Anfangsrüstung, mindestens der angegebene Wert', () => {
  assert.equal(ruestungsBruch(1, 40, 40), 13);
  assert.equal(ruestungsBruch(2, 40, 40), 27);
  assert.equal(ruestungsBruch(1, 3, 3), 1);
  assert.equal(ruestungsBruch(2, 2, 2), 2);
  assert.equal(ruestungsBruch(2, 5, 40), 5, 'nie mehr als noch da ist');
  assert.equal(ruestungsBruch(0, 40, 40), 0);
});

test('Starling K3 (40 Rüstung): Rüstungsdurchbruch spürbar, schon auf den eigenen Schlag', () => {
  const c = kampf('sq_moor', 5, 'ds_starling');
  assert.equal(c.armor, 40);
  const vorschau = c.previewSkill('moor_luecke');
  const r = c.useSkill('moor_luecke', ['good', 'good', 'good', 'good']);
  assert.equal(c.armor, 13, 'Stufe 2 nimmt zwei Drittel der Rüstung');
  assert.ok(r.effects.includes('Rüstung -27'));
  const raw = r.hits.reduce((n, h) => n + h.damage, 0);
  assert.ok(raw > 13);
  assert.equal(r.total, Math.round(raw) - 13, 'der brechende Schlag trifft schon gegen die gesenkte Rüstung');
  assert.equal(vorschau.low, r.total, 'Vorschau zeigt denselben Schaden');
  assert.ok(vorschau.fx.some((f) => f.k === 'armor_break' && f.v === 27));
  // Ein zweiter Durchbruch nimmt den Rest
  c.useSkill('moor_luecke', ['good', 'good', 'good', 'good']);
  assert.equal(c.armor, 0);
});

test('Durchschlagende Fertigkeiten (pierce) ignorieren Starlings Rüstung ganz', () => {
  const c = kampf('eisen', 5, 'ds_starling');
  const r = c.useSkill('ambossschlag', ['good', 'good', 'good']);
  assert.equal(r.total, Math.round(r.hits.reduce((n, h) => n + h.damage, 0)));
  assert.equal(c.armor, 40);
});
