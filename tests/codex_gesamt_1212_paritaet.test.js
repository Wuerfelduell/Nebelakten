// Codex-Gesamtprüfung 12.12.2026: Der Test-Lader (tests/helpers.js) muss dieselben Inhalte in derselben Reihenfolge
// bauen wie das Spiel (src/data/index.js). Sonst bedeutet dieselbe Optionsnummer in Tests und im Spiel etwas anderes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { loadContent } from './helpers.js';

register(new URL('./helpers/jsonHook.mjs', import.meta.url));

test('Spiel-Lader und Test-Lader bauen identische Inhalte (Schlüssel, Werte und Reihenfolge)', async () => {
  const { content: spiel } = await import('../src/data/index.js');
  const t = loadContent();
  assert.deepEqual(Object.keys(t).sort(), Object.keys(spiel).sort(), 'gleiche Bereiche');
  const abweichend = Object.keys(spiel).filter((k) => JSON.stringify(spiel[k]) !== JSON.stringify(t[k]));
  assert.deepEqual(abweichend, [], `abweichende Bereiche: ${abweichend.join(', ')}`);
});
