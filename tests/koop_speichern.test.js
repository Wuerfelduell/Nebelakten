import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { loadContent } from './helpers.js';
import { speicherLauf } from '../tools/durchspiel/speichertest.mjs';

const content = loadContent();

// Nachtlauf 16.12.: Spieler 2 verlor beim Laden die Restlast der Artefakte (p2.corruptionAcc 0,24 → 0).
// Bis dahin prüfte nur der nächtliche Durchspiel-Lauf Koop-Stände; dieser Test läuft bei jedem Push.
test('Koop-Spielstand: Restlast und Geistsicht-Verdauung bleiben für beide Spieler erhalten', () => {
  const s = new GameState(content);
  s.addP2();
  s.corruptionAcc = 0.37;
  s.visionDigest = { map: s.map, total: 7.5 };
  s.p2.corruptionAcc = 0.24;
  s.p2.visionDigest = { map: s.map, total: 3 };
  const t = new GameState(content);
  assert.equal(t.load(JSON.parse(JSON.stringify(s.serialize(null)))), true);
  assert.equal(t.corruptionAcc, 0.37);
  assert.deepEqual(t.visionDigest, { map: s.map, total: 7.5 });
  assert.equal(t.p2.corruptionAcc, 0.24);
  assert.deepEqual(t.p2.visionDigest, { map: s.map, total: 3 });
});

test('Koop-Spielstand: kaputte Werte laden als 0', () => {
  const s = new GameState(content);
  s.addP2();
  const save = JSON.parse(JSON.stringify(s.serialize(null)));
  save.corruptionAcc = 5; save.visionDigest = { map: 7, total: 'x' };
  save.p2.corruptionAcc = -1; save.p2.visionDigest = null;
  const t = new GameState(content);
  assert.equal(t.load(save), true);
  assert.equal(t.corruptionAcc, 0);
  assert.deepEqual(t.visionDigest, { map: null, total: 0 });
  assert.equal(t.p2.corruptionAcc, 0);
  assert.deepEqual(t.p2.visionDigest, { map: null, total: 0 });
});

test('Koop-Speichertest bis Ende K2: nichts geht beim Laden verloren', () => {
  const { funde, ladungen, bericht } = speicherLauf({ seed: 45, pfad: 'maske', koop: true, alle: 2, bis: 'kapitel2_done' });
  assert.ok(bericht.fertig, 'Bot kommt bis Ende K2');
  assert.ok(ladungen > 10);
  assert.deepEqual(funde, []);
});
