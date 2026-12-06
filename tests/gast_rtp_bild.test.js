import test from 'node:test';
import assert from 'node:assert/strict';
import { SendeBildpuffer, sendeBildzeiten } from '../src/net/sendeBildzeiten.js';

test('Eine Gasttaste bezeichnet auch bei einer Encoder-Warteschlange genau die ältere Zeichnung', () => {
  const puffer = new SendeBildpuffer();
  for (const t of [100, 120, 140, 160, 180]) puffer.gezeichnet(t);
  puffer.gesendet(10000, 104, null);
  puffer.gesendet(11800, 129, null);
  puffer.gesendet(13600, 179, null);
  assert.equal(puffer.alter(13600, 300), 160);
  assert.equal(puffer.alter(11800, 300), 180);
  assert.equal(puffer.alter(13000, 300), null);
  assert.equal(puffer.alter(13600, 2000), null);
});

test('RTP-Überlauf und verfügbare Aufnahmezeit bleiben auf der Hostuhr', () => {
  const puffer = new SendeBildpuffer();
  for (const t of [0, 20, 40, 60]) puffer.gezeichnet(t);
  puffer.gesendet(0xfffffff0, 3, null);
  puffer.gesendet((0xfffffff0 + 1800) >>> 0, 50, null);
  puffer.gesendet(5400, 65, 41);
  assert.equal(puffer.alter((0xfffffff0 + 1800) >>> 0, 100), 80);
  assert.equal(puffer.alter(5400, 100), 60);
  assert.equal(sendeBildzeiten(null, null), null);
});

test('RTP identifiziert den konkreten Zeitbalken oder Schlag und lässt einen Wechsel unbestätigt', () => {
  const puffer = new SendeBildpuffer();
  const balken = {}, schlag = {};
  for (const [t, aktion] of [[0, null], [16, balken], [32, balken], [48, schlag], [64, schlag]]) {
    puffer.gezeichnet(t, aktion);
  }
  for (const t of [16, 32, 48, 64]) puffer.gesendet(t * 90, t + 6, t);
  assert.equal(puffer.aktion(16 * 90, 400), undefined);
  assert.equal(puffer.aktion(32 * 90, 400), balken);
  assert.equal(puffer.aktion(48 * 90, 400), undefined);
  assert.equal(puffer.aktion(64 * 90, 400), schlag);
  assert.equal(puffer.aktion(33 * 90, 400), undefined);
  assert.equal(puffer.aktion(32 * 90, 2000), undefined);
});
