// Gamepad-Prüfung K1–K3 (23.12., tools/gamepad/pruefen.mjs): Funde, die nur im lokalen Koop mit Gamepads auffielen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Ui } from '../src/ui/Ui.js';

const src = (f) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');

function mitPads(n, fn) {
  const alt = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const pads = Array.from({ length: n }, (_, i) => ({ index: i, connected: true }));
  Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => [...pads, null, null] }, configurable: true });
  try { return fn(); } finally { if (alt) Object.defineProperty(globalThis, 'navigator', alt); else delete globalThis.navigator; }
}
const hint = (koop, pads, key, onlineP2 = false) => mitPads(pads, () => Ui.prototype.promptPad.call({ state: { hasP2: () => koop }, onlineP2 }, key));

test('Aktionshinweis: Gamepad-Knopf nur für den Spieler, dem ein Gamepad gehört', () => {
  assert.match(hint(false, 1, 'E'), /data-pad="A"/); // allein: Gamepad = Spieler 1
  assert.equal(hint(true, 1, 'E'), ''); // zu zweit, ein Gamepad: gehört Spieler 2
  assert.match(hint(true, 2, 'E'), /data-pad="A"/); // zu zweit, zwei Gamepads: jeder seins
  assert.match(hint(true, 1, 'Enter'), /data-pad="A" data-pp="2"/); // Spieler 2 sieht A (eigene Belegung)
  assert.equal(hint(false, 1, 'Enter'), '');
  assert.equal(hint(true, 1, 'Enter', true), ''); // Online-Gast: Hinweis gehört nicht auf den Host-Bildschirm
});

test('Zu zweit öffnet Y/I bei Spieler 1 das eigene Inventar, nicht das zuletzt von Spieler 2 geöffnete', () => {
  const w = src('world/WorldSceneSpieler.js');
  assert.match(w, /action === 'inventory'\) this\.ui\.openNotebook\('items', 1\)/);
  assert.match(w, /action === 'pathway'\) this\.ui\.openNotebook\('pfad', 1\)/);
});

test('Auftragsbuch: Gamepad-Hinweis neben den Tastatur-Hinweisen, Tastatur-Zeile weicht mit Gamepad', () => {
  assert.match(src('ui/UiNotizbuch.js'), /<span class="pad-only"><span>Gamepad: Steuerkreuz wählen<\/span> · <span class="key" data-pad="A" data-pad-fest>A<\/span> <span>verfolgen\/aufklappen<\/span>/);
  assert.match(src('style.css'), /html:is\(\.pad-on, \.padhilfe-an\):not\(\.padhilfe-aus\) \.kbd-only/);
});
