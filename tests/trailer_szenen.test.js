import test from 'node:test';
import assert from 'node:assert/strict';
import { loadContent } from './helpers.js';
import { szenen } from '../tools/trailer/szenen.mjs';

test('Trailer hat eindeutige Szenen mit spielbaren Orten und Kämpfen aus K1–K3', () => {
  const content = loadContent();
  assert.ok(szenen.length >= 12);
  assert.equal(new Set(szenen.map(s => s.id)).size, szenen.length);
  for (const s of szenen) {
    assert.match(s.id, /^[a-z0-9][a-z0-9_-]*$/);
    assert.ok(s.titel.trim() && Number.isFinite(s.dauer) && s.dauer >= 3 && s.dauer <= 8, s.id);
    assert.equal(typeof s.aufbau, 'function');
    assert.equal(typeof s.ablauf, 'function');
    assert.doesNotMatch(s.map, /^(cw_|bh_|vm_|hs|o3_)/);
    const map = content.maps[s.map];
    assert.ok(map, s.map);
    assert.ok(['kettlegate', 'wexmoor', 'dunscar'].includes(map.city ?? 'kettlegate'), s.map);
    if (s.encounter) {
      assert.ok(content.encounters[s.encounter], s.encounter);
      const gegner = [...(map.interactables ?? []), ...(map.roamers ?? [])];
      assert.ok(gegner.some(g => g.encounter === s.encounter), s.encounter + ' auf ' + s.map);
    }
  }
});
