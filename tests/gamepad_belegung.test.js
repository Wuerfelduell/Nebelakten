// Freie Gamepad-Belegung je Spieler (Optionen → Tastenbelegung, core/PadMap.js).
import { worldSource, combatSceneSource } from './quelltext.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  setPadBinding, padBindingOf, padTranslate, padHeld, padLabel, resetPad, padConflicts, hasCustomPad, padSentences,
  capturePad, padCaptureInput, isPadCapturing, _resetPad, PAD_ROLES,
} from '../src/core/PadMap.js';
import { keysListHtml, keysMenuHtml } from '../src/ui/Tastenbelegung.js';

const src = (f) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');
const en = JSON.parse(src('i18n/en/tastenbelegung.json'));

test('Standard: nichts umbelegt, Knöpfe und Sätze bleiben gleich', () => {
  _resetPad();
  assert.equal(hasCustomPad(), false);
  for (const i of [0, 1, 2, 3, 4, 5, 6, 8, 9, 12]) assert.equal(padTranslate(1, i), i);
  assert.equal(padSentences('Gamepad: X weicht aus.'), 'Gamepad: X weicht aus.');
  assert.equal(padLabel(2, 'A'), 'A');
});

test('Umbelegen: neuer Knopf löst die Rolle aus, alter wird frei, nur für diesen Spieler', () => {
  _resetPad();
  assert.ok(setPadBinding(1, 0, 7).ok); // Aktion/Takt auf RT
  assert.equal(padBindingOf(1, 0), 7);
  assert.equal(padTranslate(1, 7), 0);
  assert.equal(padTranslate(1, 0), -1); // A ist frei
  assert.equal(padTranslate(2, 0), 0); // Spieler 2 unverändert
  assert.equal(padTranslate(1, 9), 9); // Start fest
  assert.equal(padLabel(1, 'A'), 'RT');
  const pad = { buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: i === 7 })) };
  assert.equal(padHeld(pad, 1, 0), true);
  assert.equal(padHeld(pad, 2, 0), false);
});

test('Konflikt: belegter Knopf tauscht beide Rollen, Start und Steuerkreuz sind fest', () => {
  _resetPad();
  const r = setPadBinding(2, 1, 2); // Geistsicht/Parieren auf X
  assert.equal(r.swapped.btn, 2); // Ausweichen war dort …
  assert.equal(padBindingOf(2, 2), 1); // … und liegt jetzt auf B
  assert.deepEqual(padConflicts(2), []);
  assert.equal(padTranslate(2, 2), 1);
  assert.equal(padTranslate(2, 1), 2);
  assert.equal(setPadBinding(2, 0, 9).fixed, true);
  assert.equal(setPadBinding(2, 0, 13).fixed, true);
  setPadBinding(2, 1, 1); // zurück auf B: tauscht wieder
  assert.equal(hasCustomPad(2), false);
});

test('Zurücksetzen je Spieler und ganz', () => {
  _resetPad();
  setPadBinding(1, 3, 6);
  setPadBinding(2, 8, 10);
  resetPad(1);
  assert.equal(hasCustomPad(1), false);
  assert.equal(hasCustomPad(2), true);
  resetPad();
  assert.equal(hasCustomPad(), false);
});

test('Belegen: nächster Knopf wird genommen, Start bricht ab', () => {
  _resetPad();
  let got = 'nichts';
  capturePad((b) => { got = b; });
  assert.ok(isPadCapturing());
  padCaptureInput({ down: true }); // Richtungen zählen nicht
  assert.equal(got, 'nichts');
  padCaptureInput({ rt: true });
  assert.equal(got, 7);
  assert.equal(isPadCapturing(), false);
  capturePad((b) => { got = b; });
  padCaptureInput({ start: true });
  assert.equal(got, null);
});

test('Sätze und Hinweise zeigen die eigene Belegung (auch Spieler 2 und Laternennacht), Menüs bleiben fest', () => {
  _resetPad();
  setPadBinding(1, 0, 7);
  setPadBinding(1, 2, 6);
  setPadBinding(2, 1, 3);
  assert.equal(padSentences('Gamepad: A wählt „Angriff“ und trifft im Takt.'), 'Gamepad: RT wählt „Angriff“ und trifft im Takt.');
  assert.equal(padSentences('Leertaste: ausweichen (2 Nerven) · F: parieren · Gamepad X / B'), 'Leertaste: ausweichen (2 Nerven) · F: parieren · Gamepad LT / B');
  assert.equal(padSentences('Spieler 2 · ←: ausweichen (2 Nerven) · →: parieren (Gamepad X / B)'), 'Spieler 2 · ←: ausweichen (2 Nerven) · →: parieren (Gamepad X / Y)');
  assert.equal(padSentences('Player 2 parries with → (gamepad B).'), 'Player 2 parries with → (gamepad Y).');
  assert.equal(padSentences('R/A halten: nachfüllen · F/B: Sonnenaufgang'), 'R/RT halten: nachfüllen · F/B: Sonnenaufgang');
  assert.equal(padSentences('Spieler 2: Enter/A halten: nachfüllen · Ziffernblock 0/B: Sonnenaufgang'), 'Spieler 2: Enter/A halten: nachfüllen · Ziffernblock 0/Y: Sonnenaufgang');
  assert.equal(padSentences('Gamepad in Menüs: A bestätigen · B zurück'), 'Gamepad in Menüs: A bestätigen · B zurück');
  assert.equal(padSentences('Drücke Enter (Gamepad A), wenn'), 'Drücke Enter (Gamepad A), wenn'); // Spieler 2
  // Hinweis-Spannen
  assert.match(src('ui/Ui.js'), /data-pad="A"/);
  assert.match(src('ui/uiShared.js'), /data-pad="Select" data-pp="2"/);
  assert.match(src('core/Keymap.js'), /relabelPad/);
  _resetPad();
});

test('Welt, Kampf und Laternennacht übersetzen den Knopf', () => {
  assert.match(worldSource(), /padTranslate\(who, button\.index\)/);
  assert.match(combatSceneSource(), /padTranslate\(owner === 2 \? 2 : 1, idx\)/);
  assert.match(src('world/HalbgottRitual.js'), /padHeld\(pad, who, 0\)/);
  assert.match(src('ui/MenuPad.js'), /padCaptureInput\(fresh\)/);
});

test('Einstellungen: Gamepad-Zeilen für beide Spieler, Zurücksetzen, alle neuen Texte auf Englisch', () => {
  _resetPad();
  const html = keysListHtml();
  for (const p of [1, 2]) for (const r of PAD_ROLES) assert.match(html, new RegExp(`data-pbind="${p}:${r.btn}"`));
  setPadBinding(1, 0, 7);
  const menu = keysMenuHtml((id, label) => `[${id}:${label}]`);
  assert.match(menu, /\[padreset:/);
  assert.match(keysListHtml(), /tk-changed[^>]*>RT</);
  for (const r of PAD_ROLES) {
    assert.ok(en[r.label], `EN fehlt: ${r.label}`);
    if (r.sub) assert.ok(en[r.sub], `EN fehlt: ${r.sub}`);
  }
  for (const s of ['Gamepad · Spieler 1', 'Gamepad · Spieler 2', 'Knopf drücken …', 'Gamepad zurücksetzen', 'Gamepad fest:']) assert.ok(en[s], `EN fehlt: ${s}`);
  _resetPad();
});
