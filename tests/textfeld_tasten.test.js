// Seb 08.12.: Beim E-Mail-Eingeben fehlten S, R, A – Phaser fing W/A/S/D/R/F ab (preventDefault auf window).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { installTextFieldGuard, isTypingTarget } from '../src/core/Keymap.js';

function fakeDoc() {
  const ls = {};
  return { ls, addEventListener: (t, fn, cap) => { (ls[t] ??= []).push({ fn, cap }); } };
}
const ev = (target) => { const e = { target, stopped: false, stopPropagation() { e.stopped = true; } }; return e; };

test('Textfelder (E-Mail, Passwort, Koop-Code, Suche, Notiz) gelten als Tippziel', () => {
  for (const type of ['email', 'password', 'text', 'search', 'number', '', undefined]) assert.equal(isTypingTarget({ tagName: 'INPUT', type }), true, String(type));
  assert.equal(isTypingTarget({ tagName: 'TEXTAREA' }), true);
  assert.equal(isTypingTarget({ tagName: 'DIV', isContentEditable: true }), true);
  for (const type of ['checkbox', 'radio', 'range', 'button']) assert.equal(isTypingTarget({ tagName: 'INPUT', type }), false, type);
  assert.equal(isTypingTarget({ tagName: 'CANVAS' }), false);
  assert.equal(isTypingTarget(null), false);
});

test('Wächter hält Tasten aus Textfeldern vor Phaser (window, Bubble) an, Spieltasten sonst nicht', () => {
  const doc = fakeDoc();
  installTextFieldGuard(doc);
  for (const t of ['keydown', 'keyup']) {
    assert.equal(doc.ls[t]?.length, 1);
    assert.equal(doc.ls[t][0].cap, false, 'Bubble-Phase: eigene Feld-Lauscher (Enter/Esc) laufen vorher');
    const inFeld = ev({ tagName: 'INPUT', type: 'email' });
    doc.ls[t][0].fn(inFeld);
    assert.equal(inFeld.stopped, true);
    const inWelt = ev({ tagName: 'CANVAS' });
    doc.ls[t][0].fn(inWelt);
    assert.equal(inWelt.stopped, false);
  }
});

test('main.js meldet den Wächter an', () => {
  const src = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.match(src, /installTextFieldGuard\(document\)/);
});
