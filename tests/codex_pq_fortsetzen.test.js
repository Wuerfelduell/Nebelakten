import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('Die Ladezeitmessung wartet auf den aktiven Platz, auch bei verzögertem Spielstart', () => {
  const src = readFileSync(new URL('../tools/ladezeit/interaktion.mjs', import.meta.url), 'utf8');
  const funktion = src.match(/function fortsetzenBereit\(\) \{[^}]+\}/)?.[0];
  assert.ok(funktion);
  assert.match(src, /waitForFunction\(fortsetzenBereit,/);
  const bereit = new Function('window', funktion + '\nreturn fortsetzenBereit();');
  const plaetze = [{ n: 1, save: {} }, { n: 2, save: null }];
  const fenster = { __nebel: { ui: { activeSlot: () => 2, slots: () => plaetze } } };
  assert.equal(bereit(fenster), false);
  plaetze[1].save = {};
  assert.equal(bereit(fenster), true);
});
