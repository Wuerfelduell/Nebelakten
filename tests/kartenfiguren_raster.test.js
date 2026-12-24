import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { OVERWORLD_SHEETS } from '../src/world/assets.js';

const groesse = (p) => { const b = fs.readFileSync(p); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };

// Seb 23.12.: die Made in der Versunkenen Altstadt war abgeschnitten (Blatt 32 px breit, gelesen mit 16 px).
test('Kartenfiguren: jedes Blatt hat genau vier Bilder je Reihe im angegebenen Raster', () => {
  for (const [id, [datei, w, h = w]] of Object.entries(OVERWORLD_SHEETS)) {
    const pfad = `public/sprites/${datei}`;
    if (!fs.existsSync(pfad)) continue;
    const [W, H] = groesse(pfad);
    assert.equal(W / w, 4, `${id}: ${W}px breit, Bild ${w}px`);
    assert.equal(H % h, 0, `${id}: ${H}px hoch, Bild ${h}px`);
  }
});
