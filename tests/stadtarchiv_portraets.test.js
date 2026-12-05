import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { NB2_PORTRAETS, portraitFor } from '../src/world/assets.js';
import { loadContent } from './helpers.js';

// Codex-Eingang stadtarchiv-157: Einzelporträts für Figuren ohne eigenes Porträt
const content = loadContent();
const npcIds = new Set(Object.values(content.maps).flatMap((m) => (m.npcs ?? []).map((n) => n.id)));

test('Stadtarchiv: jede Zuordnung zeigt auf eine echte Figur und ein vorhandenes Bild', () => {
  assert.ok(Object.keys(NB2_PORTRAETS).length >= 30);
  for (const [id, motiv] of Object.entries(NB2_PORTRAETS)) {
    assert.ok(npcIds.has(id), `Figur ${id}`);
    assert.ok(existsSync(new URL(`../public/sprites/nb2/portraits/nb2_npc_${motiv}.png`, import.meta.url)), motiv);
    const p = portraitFor(id, 'wuetend');
    assert.ok(p?.url.endsWith(`nb2_npc_${motiv}.png`) && p.single, id);
  }
});
