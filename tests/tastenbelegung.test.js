import test from 'node:test';
import assert from 'node:assert/strict';
import { setBinding, bindingOf, resetBindings, conflicts, keySentences, keyFor, hintLabel, _remapTable, _reset, isFixedKey } from '../src/core/Keymap.js';

test('Standard: nichts umbelegt, Sätze bleiben gleich', () => {
  _reset();
  assert.equal(_remapTable(), null);
  assert.equal(keySentences('Drücke E oder Leertaste'), 'Drücke E oder Leertaste');
  assert.equal(hintLabel(['KeyE']), null);
});

test('Umbelegen: neue Taste löst die Standardtaste aus, alte wird frei', () => {
  _reset();
  assert.ok(setBinding('p1_vision', 'KeyY').ok);
  assert.equal(bindingOf('p1_vision'), 'KeyY');
  assert.deepEqual(_remapTable(), { KeyY: 'KeyQ', KeyQ: null });
  assert.equal(keyFor('KeyQ'), 'Y');
  assert.equal(hintLabel(['KeyQ']), 'Y');
});

test('Konflikt: belegte Taste tauscht beide Aktionen', () => {
  _reset();
  const r = setBinding('p1_up', 'KeyZ');
  assert.equal(r.swapped, null);
  const r2 = setBinding('p1_left', 'KeyQ'); // AZERTY: Q links, Geistsicht bekommt A
  assert.equal(r2.swapped.id, 'p1_vision');
  assert.equal(bindingOf('p1_vision'), 'KeyA');
  assert.deepEqual(conflicts(), []);
  const t = _remapTable();
  assert.equal(t.KeyQ, 'KeyA');
  assert.equal(t.KeyA, 'KeyQ');
  assert.equal(t.KeyZ, 'KeyW');
  assert.equal(t.KeyW, null);
  assert.equal(hintLabel(['KeyW', 'KeyA', 'KeyS', 'KeyD']), 'ZQSD');
});

test('Feste Tasten lassen sich nicht belegen', () => {
  _reset();
  assert.ok(isFixedKey('Escape'));
  assert.equal(setBinding('p1_use', 'Digit3').fixed, true);
  assert.equal(setBinding('p2_use', 'Numpad5').fixed, true);
  assert.equal(bindingOf('p1_use'), 'KeyE');
});

test('Zurücksetzen je Spieler und ganz', () => {
  _reset();
  setBinding('p1_use', 'KeyK');
  setBinding('p2_use', 'ShiftRight');
  resetBindings(1);
  assert.equal(bindingOf('p1_use'), 'KeyE');
  assert.equal(bindingOf('p2_use'), 'ShiftRight');
  resetBindings();
  assert.equal(_remapTable(), null);
});

test('Sätze zeigen die gewählten Tasten', () => {
  _reset();
  setBinding('p1_use', 'KeyK');
  setBinding('p1_dodge', 'ShiftLeft');
  setBinding('p1_notebook', 'KeyN');
  setBinding('p1_set', 'KeyH');
  assert.equal(keySentences('Drücke E oder Leertaste, wenn der Zeiger'), 'Drücke K oder Umschalt links, wenn der Zeiger');
  assert.equal(keySentences('Tipp: Im Notizbuch (J) siehst du deine Aufträge.'), 'Tipp: Im Notizbuch (N) siehst du deine Aufträge.');
  assert.equal(keySentences('R halten: nachfüllen · F: Sonnenaufgang'), 'H halten: nachfüllen · F: Sonnenaufgang');
  assert.equal(keySentences('Drücke die Leertaste, wenn der Ring dich erreicht.'), 'Drücke Umschalt links, wenn der Ring dich erreicht.');
  assert.equal(keySentences('Weiter mit E'), 'Weiter mit K');
  assert.equal(keySentences('Ein Eimer und Erde'), 'Ein Eimer und Erde');
  _reset();
});
