import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { UFER, UFER_BLAETTER, UFER_TILE_KEYS, uferKey } from '../src/world/uferKanten.js';
import { TILE_KEYS, TILE_INDEX } from '../src/world/textures.js';
import { TILE_CELLS } from '../src/world/assets.js';

const pngGroesse = (pfad) => { const b = fs.readFileSync(pfad); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };

test('Ufer-Decklage: Blätter liegen vor und haben 46 Zellen (8 Spalten à 16 px)', () => {
  for (const [blatt, datei] of Object.entries(UFER_BLAETTER)) {
    const [w, h] = pngGroesse(`public/sprites/${datei}`);
    assert.equal(w, 128, blatt);
    assert.ok(h >= Math.ceil(46 / 8) * 16, blatt);
  }
  for (const u of Object.values(UFER)) assert.ok(UFER_BLAETTER[u.blatt], u.blatt);
});

test('Ufer-Decklage: Kacheln hängen hinten im Tileset und zeigen auf ihr Blatt', () => {
  assert.deepEqual(TILE_KEYS.slice(-UFER_TILE_KEYS.length), UFER_TILE_KEYS);
  for (const k of UFER_TILE_KEYS) assert.equal(TILE_CELLS[k][0], k.replace(/_\d+$/, ''), k);
});

test('Ufer-Decklage: nur Wasser am Land bekommt eine Kante, offenes Wasser und Land nicht', () => {
  const rows = ['ggggg', 'g~~~g', 'g~~~g', 'g~~~g', 'ggggg'];
  assert.equal(uferKey(rows, 0, 0, 's_salzwatt'), null);
  assert.equal(uferKey(rows, 2, 2, 's_salzwatt'), null);
  assert.ok(TILE_INDEX[uferKey(rows, 1, 1, 's_salzwatt')] >= 0);
  assert.notEqual(uferKey(rows, 1, 1, 's_salzwatt'), uferKey(rows, 3, 3, 's_salzwatt'));
  // Steg und Pfähle stehen im Wasser: keine Uferlinie dorthin
  assert.equal(uferKey(['~P', 'Y~'], 0, 0, 's_salzwatt'), null);
  // Themen ohne Decklage bleiben unberührt
  assert.equal(uferKey(rows, 1, 1, 'r_wexmoor'), null);
});
