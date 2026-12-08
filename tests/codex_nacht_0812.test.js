// Funde aus den Codex-Prüfberichten JF/JG (08.12.): Wegweiser und Dialoge, an denen neue Spieler den Faden verlieren.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { advice, districtOf, lockedDistrict, questTarget } from '../src/core/Guide.js';
import { SUCHE_QUEST, SUCHE_FLAG } from '../src/data/aufstieg.js';
import { loadContent } from './helpers.js';

const content = loadContent();

function wexmoor() {
  const s = new GameState(content);
  for (const f of ['kapitel1_done', 'k2_arrived']) s.flags.add(f);
  s.map = 'wx_bahnhof';
  return s;
}

test('JF 1: Der Kahn liegt für den Wegweiser am offenen Torfstich, nicht in den gesperrten Torfbrüchen', () => {
  const s = wexmoor();
  s.flags.add('k2_met_zunder'); // Zunder hat den Weg beschrieben
  assert.equal(districtOf(content, 'wx_kahn', s), 'wx_torfstich');
});

test('JF 2: Der Güterbahnhof gilt in Wexmoor nicht als gesperrt', () => {
  const s = wexmoor();
  s.map = 'wx_torfstich';
  assert.equal(lockedDistrict(s, 'wx_bahnhof'), null);
});

test('JF 5: Lieferungen mit mehreren Stück verlangen auch so viele im Gepäck', () => {
  const s = wexmoor();
  s.flags.add('ez_brennerin_auftrag');
  const hub = Object.values(content.dialogues).flatMap((d) => Object.values(d.nodes ?? {})).flatMap((n) => n.choices ?? [])
    .find((c) => c.text === 'Hier, 2× Phiole Fremdlicht.');
  s.addItem('fremdlicht_phiole', 1);
  assert.equal(s.meets(hub), false, 'eine Phiole reicht nicht');
  s.addItem('fremdlicht_phiole', 1);
  assert.equal(s.meets(hub), true);
});

test('JF 4: Die Ankunft in Dunscar startet den Hauptfall gleich beim Aussteigen', () => {
  const ank = content.maps.ds_endbahnhof.interactables.find((i) => i.id === 'k3a_ankunft');
  assert.ok(ank.auto >= 1000, 'Auslöser deckt den ganzen Bahnsteig ab');
});

test('JG 1: Nach der ersten Starling-Spur zeigt Marlowe auf die nächste Stimme statt auf einen Nebenauftrag', () => {
  const s = new GameState(content);
  for (const f of ['k2_arrived', 'k3_arrived', SUCHE_FLAG, 'k3r_gott_gehoert']) s.flags.add(f);
  s.pathway = { id: 'eisen', seq: 4, digestion: 100 };
  s.map = 'ds_endbahnhof';
  s.startQuest(SUCHE_QUEST);
  const erste = content.starlingSpuren[0];
  s.flags.add(erste);
  const ziel = questTarget(s, SUCHE_QUEST);
  assert.ok(ziel && (ziel.map || ziel.notebook), 'Fall hat ein Ziel');
  assert.doesNotMatch(advice(s).join(' '), /Kein Fall auf dem Tisch/);
});
