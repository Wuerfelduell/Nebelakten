import test from 'node:test';
import assert from 'node:assert/strict';
import { BOSS_SZENEN_AKTIV, BOSS_SZENEN_KAEMPFE, BOSS_SZENEN_ZUORDNUNG } from '../src/data/bossSzenen.js';

// Seb 05.12.2026: Boss-Zwischenszenen aus, bis neue Bilder den Spielfiguren gleichen.
test('Boss-Zwischenszenen sind im Spiel abgeschaltet, Zuordnung bleibt als Vorrat', () => {
  assert.equal(BOSS_SZENEN_AKTIV, false);
  assert.deepEqual(Object.keys(BOSS_SZENEN_KAEMPFE), []);
  assert.ok(Object.keys(BOSS_SZENEN_ZUORDNUNG).length >= 6);
});
