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

// Seb 09.12. (Tester Hoa): „Panzerbruch funktioniert nicht“. guard_break brach nur aufgebauten Panzer, und erst nach dem
// Schlag; gegen Starling (40 Rüstung, meist kein Panzer) passierte gar nichts.
test('Panzerbrecher gegen Starling: nehmen eine Stufe Rüstung, auch ohne aufgebauten Panzer', () => {
  const c = kampf('eisen', 5, 'ds_starling');
  assert.equal(c.enemyGuard, 0);
  const vorschau = c.previewSkill('klingenbruch');
  const r = c.useSkill('klingenbruch', ['good', 'good']);
  assert.equal(c.armor, 27, 'mindestens eine Stufe (ein Drittel) Rüstung weg');
  assert.equal(r.total, Math.max(1, Math.round(r.hits.reduce((n, h) => n + h.damage, 0)) - 27));
  assert.equal(vorschau.low, r.total, 'Vorschau rechnet gleich');
  // Panzerbrecher ohne eigenes armor_break (Laterne: Nebelriss) zählt als eine Stufe
  const l = kampf('laterne', 5, 'ds_starling');
  l.useSkill('nebelriss', ['good']);
  assert.equal(l.armor, 27);
});

test('Panzer bricht schon vor dem brechenden Schlag, der volle Schaden kommt an', () => {
  const c = kampf('eisen', 5, 'ds_starling');
  c.armor = 0;
  c.enemyGuard = 50;
  const vorschau = c.previewSkill('klingenbruch');
  const r = c.useSkill('klingenbruch', ['good', 'good']);
  const raw = Math.round(r.hits.reduce((n, h) => n + h.damage, 0));
  assert.equal(c.enemyGuard, 0);
  assert.equal(r.total, raw, 'Panzer frisst den brechenden Schlag nicht mehr');
  assert.ok(r.effects.includes('Panzer 50 gebrochen'));
  assert.equal(vorschau.low, r.total);
  assert.equal(vorschau.guard, 0);
});
