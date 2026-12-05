// Bestiarium im Hauptmenü (Seb 04.12.2026): nur Gesehenes aus allen Plätzen, mit Testspielstand alle Gegner.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { UiNotizbuch } from '../src/ui/UiNotizbuch.js';
import { setTestAnzeige } from '../src/core/Testmodus.js';
import { bestiarTitelIds, bestiarTitelHtml, bestiarTitelStand, gegnerAssets } from '../src/ui/BestiarTitel.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const fakeUi = () => Object.assign(Object.create(UiNotizbuch.prototype), { state: new GameState(content) });

test('Bestiarium Hauptmenü: leer ohne Spielstand, sonst nur Gesehenes aus allen Plätzen', () => {
  const ui = fakeUi();
  assert.deepEqual(bestiarTitelIds(ui, []), []);
  assert.match(bestiarTitelHtml(ui, []), /Noch keinem Gegner/);
  const [a, b] = Object.keys(content.encounters).filter((k) => !content.encounters[k].practice && !/_elite$/.test(k)).slice(0, 2);
  const slots = [{ n: 1, save: { bestiar: { [a]: { seen: true, wins: 0 } }, flags: [] } }, { n: 2, save: { bestiar: { [a]: { seen: true, wins: 3 } }, flags: [`won_${b}`] } }, { n: 3, save: null }];
  const ids = bestiarTitelIds(ui, slots);
  assert.ok(ids.includes(a) && ids.includes(b));
  assert.equal(bestiarTitelStand(ui, slots).bestiar[a].wins, 3);
  assert.ok(ids.length < 10);
  const html = bestiarTitelHtml(ui, slots);
  assert.match(html, /class="bestiar-bilder"/);
  // Seb 05.12.: nur Bilder, keine Beute/Schwächen/Fundorte
  assert.doesNotMatch(html, /beast-weak|loot-row|beast-orte|Schwächen|Beute/);
  assert.equal(ui.state.bestiar && Object.keys(ui.state.bestiar).length, 0); // echter Stand unberührt
});

test('Bestiarium Hauptmenü: Testspielstand zeigt alle Gegner mit allen Teilen', () => {
  const ui = fakeUi();
  setTestAnzeige(() => true);
  try {
    const ids = bestiarTitelIds(ui, []);
    assert.ok(ids.length > 50, String(ids.length));
    const html = bestiarTitelHtml(ui, []);
    assert.ok(!html.includes('beast-unbekannt'));
  } finally { setTestAnzeige(null); }
});

test('Bestiarium Hauptmenü: Klick-Details listen Kampfblatt und weitere Grafiken', () => {
  const ids = Object.keys(content.encounters).filter((k) => !content.encounters[k].practice && !/_elite$/.test(k));
  for (const id of ids) {
    const a = gegnerAssets(content, id);
    assert.equal(a[0][0], 'Bestiarium');
    assert.ok(a.some(([t]) => t === 'Kampfblatt'), id);
  }
  const boss = ids.find((id) => /wrackmutter/.test(id));
  if (boss) assert.ok(gegnerAssets(content, boss).some(([t]) => t === 'Zweite Phase'), boss);
});
