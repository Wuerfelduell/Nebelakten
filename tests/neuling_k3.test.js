// Neulings-Durchlauf K3 (22.12.): Dunscar von der Ankunft bis zum Sturz, dem Wegweiser folgend wie ein Neuling
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { aktuellesZiel } from '../src/core/Guide.js';
import { K3_SIEG } from '../src/data/starlingBogen.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const suche = () => {
  const s = new GameState(content);
  s.flags.add('k3_arrived');
  s.pathway = { id: 'eisen', seq: 4, digestion: 0 };
  s.starlingSuche?.();
  if (s.quests.k3_starling !== 'active') { s.applyEffects({ sets_flags: ['k3_starling_suche'], start_quests: ['k3_starling'] }); }
  s.map = 'ds_endbahnhof';
  s.track('k3_starling');
  return s;
};

test('Finde Starling: Ziele heißen nach Person oder Objekt, nicht „Endbahnhof · hier“', () => {
  const s = suche();
  s.flags.add('k3r_gott_gehoert');
  content.starlingSpuren.slice(0, 3).forEach((f) => s.flags.add(f));
  let z = aktuellesZiel(s);
  assert.equal(z.id, 'auf_starling_bahnsteig', 'vor dem Gespräch ist der Kampf unsichtbar, also zum Mann im hellen Mantel');
  assert.equal(z.name, 'Ein Mann im hellen Mantel');
  s.flags.add('auf_starling_gesehen');
  z = aktuellesZiel(s);
  assert.equal(z.id, 'ds_starling_kampf');
  assert.notEqual(z.name, 'Endbahnhof');
  s.flags.add(K3_SIEG);
  z = aktuellesZiel(s);
  assert.equal(z.id, 'auf_schaffner_tuer');
  assert.equal(z.name, 'Der Schaffner an der Zugtür');
});

test('Finde Starling: Der Spuren-Schritt zählt mit (1/3 … 3/3)', () => {
  const s = suche();
  s.flags.add('k3r_gott_gehoert');
  const schritt = () => s.questSteps('k3_starling')[0];
  assert.equal(schritt().zaehler, '0/3');
  s.flags.add(content.starlingSpuren[0]);
  assert.equal(schritt().zaehler, '1/3');
  content.starlingSpuren.slice(1, 3).forEach((f) => s.flags.add(f));
  assert.equal(schritt().done, true);
  assert.equal(schritt().zaehler, undefined);
});

test('Pfiff spricht den Halbgott nicht mehr an, als müsse er erst stärker werden; EN hat die neuen Sätze', () => {
  const n = content.dialogues.k3_pfiff?.nodes?.k3r_starling ?? Object.values(content.dialogues).map((d) => d.nodes?.k3r_starling).find(Boolean);
  assert.ok(n, 'Pfiffs Starling-Knoten');
  assert.doesNotMatch(n.text, /musst du stärker sein/);
  assert.equal(n.choices[0].text, 'Dann finde ich es heraus.');
  const en = Object.assign({}, ...['kapitel3_akte', 'logikfehler_0712', 'neuling_k3_2212'].map((f) => JSON.parse(readFileSync(new URL(`../src/i18n/en/${f}.json`, import.meta.url)))));
  assert.ok(en[n.text], 'Pfiffs Satz auf Englisch');
  assert.ok(en['Dann finde ich es heraus.']);
  assert.ok(en['In dieser Akte gibt es nichts zu verknüpfen. Was als Nächstes zu tun ist, steht unter Aufträge und im Wegweiser oben links.']);
});
