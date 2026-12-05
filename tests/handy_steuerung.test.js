// Handy-Steuerung für neue Funktionen (2026-11-29): Steuerstick des Online-Gastes, Tastenhinweise ohne Tastatur.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { stickCodes, PAD_BUTTONS, STICK_DEAD } from '../src/net/GuestPad.js';
import { translateGuestKey } from '../src/net/keys.js';
import { uiSource } from './helpers.js';

const arr = (s) => [...s].sort();

test('Stick: Totzone, vier Achsen und Diagonalen', () => {
  assert.deepEqual(arr(stickCodes(0, 0, 10)), []);
  assert.deepEqual(arr(stickCodes(STICK_DEAD * 10 - 0.5, 0, 10)), []);
  assert.deepEqual(arr(stickCodes(0, -10, 10)), ['KeyW']);
  assert.deepEqual(arr(stickCodes(0, 10, 10)), ['KeyS']);
  assert.deepEqual(arr(stickCodes(-10, 0, 10)), ['KeyA']);
  assert.deepEqual(arr(stickCodes(10, 1, 10)), ['KeyD']); // leicht schräg bleibt gerade
  assert.deepEqual(arr(stickCodes(7, -7, 10)), ['KeyD', 'KeyW']);
  assert.deepEqual(arr(stickCodes(-7, 7, 10)), ['KeyA', 'KeyS']);
});

test('Gast-Knöpfe kommen beim Host als Tasten von Spieler 2 an', () => {
  const codes = PAD_BUTTONS.map((b) => b.code);
  for (const c of ['KeyE', 'Space', 'KeyF', 'KeyQ', 'KeyI', 'KeyJ']) assert.ok(codes.includes(c), c);
  const keys = (place, code) => translateGuestKey({ place }, code, true).map((s) => s.code ?? s.act);
  assert.deepEqual(keys('world', 'KeyE'), ['Enter', 'Enter']);
  assert.deepEqual(keys('world', 'KeyQ'), ['Numpad0', 'Numpad0']);
  assert.deepEqual(keys('world', 'KeyI'), ['inventory']);
  assert.deepEqual(keys('world', 'KeyJ'), ['notebook']);
  assert.deepEqual(keys('combat', 'KeyE'), ['Enter', 'Enter']);
  assert.deepEqual(keys('combat', 'Space'), ['ArrowLeft', 'ArrowLeft']); // ausweichen
  assert.deepEqual(keys('combat', 'KeyF'), ['ArrowRight', 'ArrowRight']); // parieren
  // Stick: Laufen in der Welt als gehaltene Pfeiltaste
  assert.deepEqual(translateGuestKey({ place: 'world' }, 'KeyW', true), [{ type: 'keydown', code: 'ArrowUp', key: 'ArrowUp', keyCode: 38 }]);
});

test('Neue Handy-Texte stehen im englischen Wörterbuch', () => {
  const dict = {};
  for (const f of readdirSync('src/i18n/en')) Object.assign(dict, JSON.parse(readFileSync(`src/i18n/en/${f}`, 'utf8')));
  const texts = [...PAD_BUTTONS.map((b) => b.label), 'Laufen', 'Verlassen', 'Sicher? Nochmal tippen'];
  const menu = readFileSync('src/ui/TitleMenu.js', 'utf8');
  const block = menu.slice(menu.indexOf('pm-touch'), menu.indexOf('</div>`;', menu.indexOf('pm-touch')));
  for (const m of block.matchAll(/<(?:div|h4)>([^<]+)<\/(?:div|h4)>/g)) texts.push(m[1].trim());
  assert.ok(texts.length > 15);
  for (const t of texts) assert.ok(dict[t], `fehlt im Wörterbuch: ${t}`);
});

test('Ohne Tastatur bleibt kein „Wechseln mit …“ ohne Taste stehen', () => {
  const ui = uiSource();
  for (const m of ui.matchAll(/<span class="([^"]*)">Wechseln mit/g)) assert.match(m[1], /no-touch/);
});
