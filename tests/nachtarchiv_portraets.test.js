import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { NA_PORTRAETS, NB2_PORTRAETS, portraitFor } from '../src/world/assets.js';
import { loadContent } from './helpers.js';

// Codex-Eingang nachtarchiv-178: 64er-Einzelporträts (aus 256 verkleinert) für Figuren ohne eigenes Porträt
const content = loadContent();
const npcIds = new Set(Object.values(content.maps).flatMap((m) => (m.npcs ?? []).map((n) => n.id)));

test('Nachtarchiv: jede Zuordnung zeigt auf eine echte Figur und ein vorhandenes 64er-Bild', () => {
  // Codex HD/HE (05.12.): die meisten Vorrats-Zuordnungen sind durch eigene Porträts ersetzt (HD_PORTRAETS); die übrigen müssen weiter stimmen
  for (const [id, motiv] of Object.entries(NA_PORTRAETS)) {
    assert.ok(npcIds.has(id), `Figur ${id}`);
    assert.ok(!NB2_PORTRAETS[id], `${id} hat schon ein Stadtarchiv-Porträt`);
    const file = new URL(`../public/sprites/nachtarchiv/portraits/na200_${motiv}.png`, import.meta.url);
    assert.ok(existsSync(file), motiv);
    const b = readFileSync(file);
    assert.deepEqual([b.readUInt32BE(16), b.readUInt32BE(20)], [64, 64], motiv);
    const p = portraitFor(id, 'wuetend');
    assert.ok(p?.url.endsWith(`na200_${motiv}.png`) && p.single, id);
  }
});
