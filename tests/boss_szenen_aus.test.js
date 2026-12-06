import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { BOSS_SZENEN, BOSS_SZENEN_AKTIV, BOSS_SZENEN_KAEMPFE, BOSS_SZENEN_ZUORDNUNG, bossSzeneBilder } from '../src/data/bossSzenen.js';

// Seb 05./06.12.2026: Boss-Zwischenszenen je Kapitel-Ordner schaltbar; nur geprüfte Ordner laufen im Spiel.
test('nur eingeschaltete Ordner landen in BOSS_SZENEN_KAEMPFE', () => {
  for (const z of Object.values(BOSS_SZENEN_KAEMPFE)) for (const key of Object.values(z)) assert.equal(BOSS_SZENEN_AKTIV[key.split('/')[0]], true, key);
  assert.equal(BOSS_SZENEN_AKTIV.k1_starling, false);
  assert.ok(Object.keys(BOSS_SZENEN_ZUORDNUNG).length >= 8);
});

test('jede zugeordnete Szene hat ihre Bilder', () => {
  for (const z of Object.values(BOSS_SZENEN_ZUORDNUNG)) for (const key of Object.values(z)) {
    assert.ok(BOSS_SZENEN[key], key);
    const b = bossSzeneBilder(key);
    for (const f of [b.bg, ...b.figur, ...b.fx, b.nah].filter(Boolean)) assert.ok(existsSync(`public/sprites/${f}`), f);
  }
});
