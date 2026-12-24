import test from 'node:test';
import assert from 'node:assert/strict';
import { kanal } from '../tools/qa/pq/kanal.mjs';

test('Kanalwasser behält Takt und Phasenversatz ohne Indexsuche im Timer', () => {
  const { timer, bild, abfragen } = kanal();
  assert.equal(timer.delay, 260);
  assert.equal(timer.loop, true);
  const soll = [];
  for (let t = 1; t <= 5; t++) {
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
      soll.push([20 + (t + x + y) % 4, x, y, false]);
    }
  }
  assert.deepEqual(bild, soll);
  assert.equal(abfragen, 0);
  assert.deepEqual(kanal({ stufe: 'aus' }).bild, []);
});
