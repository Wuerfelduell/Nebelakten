// Eigene Laufblätter Runde 2 (tools/art/figuren/figuren2.py): Calderwicker Zirkelfiguren und Dunscarer Figuren mit Leihbild
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { loadContent } from './helpers.js';
import { CHARACTER_SHEETS, SHEETS, FIGUREN_EIGEN2, KO_LAUFBLAETTER } from '../src/world/assets.js';

const content = loadContent();
const man = JSON.parse(readFileSync(new URL('../public/sprites/manifest-figuren-eigen2.json', import.meta.url), 'utf8'));
const datei = (id) => SHEETS[CHARACTER_SHEETS['npc_' + id]];

test('Figuren Runde 2: zehn Blätter 64x128, registriert, Datei vorhanden, Hash wie im Manifest', () => {
  assert.equal(FIGUREN_EIGEN2.length, 10);
  assert.deepEqual(man.assets.map((a) => a.npc).sort(), [...FIGUREN_EIGEN2].sort());
  for (const a of man.assets) {
    assert.deepEqual([a.width, a.height, a.frameWidth, a.frameHeight], [64, 128, 16, 32], a.npc);
    // Codex KO (Seb 09.12.): einzelne Figuren laufen inzwischen mit neuem ko_-Blatt
    assert.equal(datei(a.npc), KO_LAUFBLAETTER.includes(a.npc) ? `characters/ko_${a.npc}_walk.png` : a.file);
    const url = new URL('../public/sprites/' + a.file, import.meta.url);
    assert.ok(existsSync(url), a.file);
    assert.equal(createHash('sha256').update(readFileSync(url)).digest('hex'), a.sha256, a.file);
    assert.ok(content.npcs[a.npc], a.npc);
  }
});

test('Figuren Runde 2: stehen auf Karten und teilen ihr Blatt mit niemandem', () => {
  const aufKarte = new Set(Object.values(content.maps).flatMap((m) => (m.npcs ?? []).map((n) => n.id ?? n)));
  for (const id of FIGUREN_EIGEN2) {
    assert.ok(aufKarte.has(id), id);
    assert.deepEqual([...aufKarte].filter((o) => o !== id && datei(o) === datei(id)), [], id);
  }
});

test('Calderwicker Zirkel: kein Blatt mehr doppelt vergeben', () => {
  const by = {};
  for (const [k, s] of Object.entries(CHARACTER_SHEETS)) if (/^npc_cw/.test(k)) (by[SHEETS[s] ?? s] ??= []).push(k);
  assert.deepEqual(Object.entries(by).filter(([, l]) => l.length > 1), []);
});
