// Inhalt vorab (src/core/InhaltVorab.js, Plugin inhaltVorab in vite.config.js): Der Bau legt buildContent() als JSON in den
// Baustein. Packen + JSON + Entpacken muss genau denselben Inhalt ergeben, samt geteilter Objekte und undefined-Schlüsseln.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inhaltPacken, inhaltEntpacken, inhaltUnterschied } from '../src/core/InhaltVorab.js';
import { loadContent } from './helpers.js';

test('voller Spielinhalt übersteht Packen und Entpacken unverändert', () => {
  const content = loadContent();
  const { json, korrekturen } = inhaltPacken(content);
  const zurueck = inhaltEntpacken(JSON.parse(json), korrekturen);
  assert.equal(inhaltUnterschied(content, zurueck), null);
  assert.ok(korrekturen.some(([, q]) => q), 'der Inhalt teilt Objekte, die Prüfung soll das abdecken');
});

test('geteilte Objekte, undefined und Reihenfolge bleiben erhalten', () => {
  const geteilt = { hits: [1, 2] };
  const roh = { a: { x: 1, leer: undefined, y: 2 }, b: [geteilt, geteilt], c: { tief: { g: geteilt } } };
  const { json, korrekturen } = inhaltPacken(roh);
  const z = inhaltEntpacken(JSON.parse(json), korrekturen);
  assert.equal(inhaltUnterschied(roh, z), null);
  assert.deepEqual(Object.keys(z.a), ['x', 'leer', 'y']);
  assert.ok('leer' in z.a && z.a.leer === undefined);
  assert.equal(z.b[0], z.b[1]);
  assert.equal(z.c.tief.g, z.b[0]);
  // die Prüfhilfe erkennt fehlende Teilung
  assert.match(inhaltUnterschied(roh, { ...z, b: [{ hits: [1, 2] }, { hits: [1, 2] }] }), /geteilt/);
});

test('nicht speicherbare Werte brechen den Bau ab statt still zu verschwinden', () => {
  assert.throws(() => inhaltPacken({ f: () => 1 }), /function/);
  assert.throws(() => inhaltPacken({ m: new Map() }), /Map/);
  assert.throws(() => inhaltPacken({ n: Infinity }), /Infinity/);
});
