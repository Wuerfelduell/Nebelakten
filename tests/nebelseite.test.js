import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadContent } from './helpers.js';
import { GameState } from '../src/core/GameState.js';

const content = loadContent();

test('Seb 07.12.: keine Dünnen Stellen mehr auf den Stadtkarten, alte Stände drüben kommen trotzdem zurück', () => {
  const ns = Object.values(content.maps).filter((m) => m.nebelseite);
  assert.equal(ns.length, 9, 'Spiegelkarten bleiben für alte Spielstände');
  for (const m of Object.values(content.maps)) {
    assert.ok(!(m.interactables ?? []).some((i) => i.kind === 'nebel' || i.label === 'Dünne Stelle'), `${m.id}: Dünne Stelle übrig`);
  }
  for (const m of ns) {
    const back = m.interactables.find((i) => i.id.endsWith('_rueckweg'));
    const orig = content.maps[back.to];
    assert.ok(orig && orig.spawns[back.spawn], `${m.id}: Rückweg führt ins Leere`);
    assert.ok(m.nur_alte_staende && !m.npcs.length && !m.roamers.length, `${m.id}: drüben ist noch etwas`);
  }
});

test('Codex DH: drüben steigt die Unruhe', () => {
  const s = new GameState(content);
  s.pathway = { id: 'laterne', seq: 5, digestion: 0 };
  s.map = Object.values(content.maps).find((m) => m.nebelseite).id;
  const u = s.unruhe ?? 0;
  s.nsTick(25);
  assert.ok(s.unruhe > u);
});
