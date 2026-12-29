// Paket PT (Seb 21.12.): alte und neue Requisiten gemischt
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PT_ALT } from '../src/data/ptAlt.js';
import { ptWurf, ptAlt } from '../src/world/PtMischung.js';

test('PT-Mischung: feste Wahl je Karte und Lage, ungefähr halb alt', () => {
  assert.equal(ptAlt('ds_endbahnhof', 120, 64), ptAlt('ds_endbahnhof', 120, 64));
  let alt = 0;
  for (let i = 0; i < 400; i++) if (ptAlt('ds_endbahnhof', (i % 20) * 32, Math.floor(i / 20) * 32)) alt++;
  assert.ok(alt > 140 && alt < 260, String(alt));
  assert.ok(ptWurf('a', 1, 2) >= 0 && ptWurf('a', 1, 2) < 1);
});

test('PT-Mischung: alle Ausschnitte liegen im Sammelblatt, durchgehende Kacheln bleiben neu', () => {
  const png = readFileSync(new URL('../public/sprites/props/pt_alt.png', import.meta.url));
  const w = png.readUInt32BE(16);
  const h = png.readUInt32BE(20);
  for (const [k, [x, y, bw, bh]] of Object.entries(PT_ALT)) assert.ok(x >= 0 && y >= 0 && x + bw <= w && y + bh <= h, k);
  for (const k of ['r_bahnhof_gleis', 'r_oberstadt_hecke', 'r_torfstich_graben_north']) assert.ok(!PT_ALT[k], k);
  // Paket QI (28.12.): zwölf Requisiten mit neuer QI-Fassung sind aus der Mischung genommen
  assert.ok(Object.keys(PT_ALT).length >= 38);
});
