// Seb 2026-11-29: Allein spielend steuert das Gamepad Spieler 1 (Welt, Kampf, Kampfmenü, Schnellleiste, Laternennacht).
import { worldSource, combatSceneSource } from './quelltext.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { padOwner } from '../src/ui/PadInput.js';
import { translateGuestKey } from '../src/net/keys.js';
import { Lehrstunde, LEHR_SCHRITTE } from '../src/core/Lehrstunde.js';

const src = (f) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');

test('padOwner: allein Spieler 1, zu zweit mit einem Gamepad Spieler 2, mit zwei Gamepads je eins', () => {
  assert.equal(padOwner(0, [0], false), 1);
  assert.equal(padOwner(1, [0, 1], false), 1); // allein: jedes Gamepad steuert dich
  assert.equal(padOwner(0, [0], true), 2); // zu zweit wie bisher
  assert.equal(padOwner(0, [0, 1], true), 1);
  assert.equal(padOwner(1, [0, 1], true), 2);
  assert.equal(padOwner(2, [1, 2], true), 2);
  assert.equal(padOwner(1, [1, 2], true), 1);
  assert.equal(padOwner(undefined, [0], false), 0);
});

test('Welt und Kampf fragen den Besitzer des Gamepads statt immer Spieler 2', () => {
  const w = worldSource();
  assert.match(w, /padOwnerOf\(pad\)/);
  assert.match(w, /this\.padDir\(this\.padOf\(this\.splitRole === 2 \? 2 : 1\)\)/);
  assert.doesNotMatch(w, /if \(!this\.p2 && this\.splitRole !== 2\) return;/);
  const c = combatSceneSource();
  assert.match(c, /combatPadMove/);
  assert.match(c, /combatPadBack/);
  const k = src('ui/UiKampf.js');
  assert.match(k, /combatPadMove\(d\)/);
  assert.match(k, /m\.padI \?\?/);
  assert.match(src('ui/UiHud.js'), /moveTalentSel\(n, d\)/);
  assert.match(src('world/HalbgottRitual.js'), /siegePad\(\)/);
});

test('Online-Gast: Steuerkreuz im Kampf wählt im Kampfmenü', () => {
  assert.deepEqual(translateGuestKey({ place: 'combat' }, 'PadDown', true), [{ act: 'combatPad', button: 13 }]);
  assert.deepEqual(translateGuestKey({ place: 'combat' }, 'PadDown', false), []);
  assert.deepEqual(translateGuestKey({ place: 'combat' }, 'ArrowUp', true).map((s) => s.code), ['ArrowUp', 'ArrowUp']);
});

test('Kampftraining zeigt allein Gamepad-Hinweise, zu zweit nicht; alle mit EN-Text', () => {
  const l = new Lehrstunde([1]);
  assert.match(l.view(false).pad, /Gamepad: A/);
  assert.equal(l.view(true).pad, '');
  const en = JSON.parse(src('i18n/en/gamepad.json'));
  for (const s of LEHR_SCHRITTE) if (s.pad) assert.ok(en[s.pad], s.pad);
});
