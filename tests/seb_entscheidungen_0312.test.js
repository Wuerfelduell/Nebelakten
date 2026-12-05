// Sebs Entscheidungen zum Nacht-Schliff (03.12.2026): Sparring zählt, Kit bleibt außer nach dem Meer-Ende, Treffen-Antworten im K7-Epilog.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadContent } from './helpers.js';
import { ANTWORT } from '../src/data/varrowmouthFinale.js';

const content = loadContent();

test('Holts Sparring-Sieg (won_sparring) schwächt die Chor-Eiferer', () => {
  assert.ok(content.encounters.sparring);
  assert.deepEqual(content.encounters.choir_zealots.weak_if.requires_flags, ['won_sparring']);
});

test('Kit bleibt nach K2 am Kai, nur nach dem Meer-Ende nicht', () => {
  const kit = Object.values(content.maps).flatMap((m) => m.npcs ?? []).find((n) => n.id === 'kit' && n.dialogue === 'kit_wexmoor');
  assert.deepEqual(kit.visible_if.hide_if_flags, ['k2_end_meer']);
});

test('K7-Epilog: Antworten aus Treffen 1 und 2 haben je eine Zeile in allen drei Enden', () => {
  for (const n of [1, 2]) for (const x of 'ab') {
    const eps = content.epiloge.filter((e) => e.requires_flags?.includes(ANTWORT(n, x)));
    assert.equal(eps.length, 3, `${n}${x}`);
  }
});
