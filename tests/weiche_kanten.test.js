import test from 'node:test';
import assert from 'node:assert/strict';
import { material, weichPlan, weichePixel } from '../src/world/weicheKanten.js';
import { kartenIndizes, tileIndexFor } from '../src/world/weltThemen.js';
import { TILE_INDEX, TILE_KEYS } from '../src/world/textures.js';
import { WEICH_LUT, WEICH_MASKEN_B64, WEICH_MASKEN_BODEN_B64 } from '../src/world/weicheKantenMasken.js';

test('Weiche Kanten: Bodenarten – Wasser, Fleck, Naturboden; Wände und Stege bleiben hart', () => {
  assert.equal(material('s_salzwatt_water_30').art, 0);
  assert.equal(material('g_marsch_mud_9').art, 1);
  assert.equal(material('g_marsch_floor_24').art, 2);
  assert.equal(material('grass0').art, 2);
  assert.equal(material('j_giesserei_floor_0').art, 3);
  assert.equal(material('j_giesserei_slag_54').art, 1);
  for (const k of ['wallTop', 'r_wexmoor_bridge_52', 'walk0', 'c_bahnhof_wx_rails_8']) assert.equal(material(k), null, k);
});

test('Weiche Kanten: Wasser weicht dem Ufer, gebaute Böden bleiben untereinander hart', () => {
  const plan = weichPlan([
    ['s_salzwatt_floor_0', 's_salzwatt_floor_0', 's_salzwatt_floor_0'],
    ['s_salzwatt_floor_0', 's_salzwatt_water_30', 's_salzwatt_floor_0'],
    ['s_salzwatt_floor_0', 's_salzwatt_floor_0', 's_salzwatt_floor_0'],
  ]);
  assert.equal(plan.maske[1][1], 255);
  assert.equal(plan.maske[0][0], 0);
  assert.equal(plan.weich(0, 1, 1, 0), true); // Ufer zeichnet keine eigene PU-Kante zum Fleck
  assert.equal(plan.weich(1, 1, -1, 0), false);
  const bau = weichPlan([['j_giesserei_floor_0', 'cobble0'], ['cobble0', 'j_giesserei_floor_0']]);
  assert.deepEqual(bau.maske.flat(), [0, 0, 0, 0]);
});

test('Weiche Kanten: eine einzelne Pfütze wird rund (Ecken aus dem Nachbarboden, Mitte bleibt Wasser)', () => {
  const grund = [
    ['s_salzwatt_floor_0', 's_salzwatt_floor_0', 's_salzwatt_floor_0'],
    ['s_salzwatt_floor_0', 's_salzwatt_water_30', 's_salzwatt_floor_0'],
    ['s_salzwatt_floor_0', 's_salzwatt_floor_0', 's_salzwatt_floor_0'],
  ];
  const plan = weichPlan(grund);
  const data = grund.map((r) => r.map((k) => TILE_INDEX[k]));
  const px = weichePixel(plan, data, 1, 1, () => [100, 100, 100, 255]);
  const gesetzt = new Set(px.map(([p]) => p));
  assert.ok(gesetzt.has(0) && gesetzt.has(15) && gesetzt.has(240) && gesetzt.has(255), 'alle vier Ecken Ufer');
  assert.ok(!gesetzt.has(8 * 16 + 8), 'Mitte bleibt Wasser');
  assert.ok(gesetzt.size < 160, 'nicht das ganze Feld');
});

test('Weiche Kanten: Masken vollständig (46 Muster, je 256 Pixel)', () => {
  for (const b64 of [WEICH_MASKEN_B64, WEICH_MASKEN_BODEN_B64]) assert.equal(Buffer.from(b64, 'base64').length, 46 * 256);
  assert.equal(WEICH_LUT.length, 256);
  assert.equal(Math.max(...WEICH_LUT), 45);
});

test('Weiche Kanten: kartenIndizes ändert gegenüber tileIndexFor nur Kanten an weichen Stellen', () => {
  const rows = ['ggggg', 'gg~gg', 'g~~~g', 'gg~gg', 'ggggg'];
  const { data, plan } = kartenIndizes(rows, 's_salzwatt');
  rows.forEach((r, y) => [...r].forEach((_, x) => {
    const alt = TILE_KEYS[tileIndexFor(rows, x, y, 's_salzwatt')];
    const neu = TILE_KEYS[data[y][x]];
    if (alt === neu) return;
    // Nur ein Ufer neben einem Fleck verliert seine PU-Kante (die Decklage zeichnet sie neu).
    assert.ok([[0, -1], [1, 0], [0, 1], [-1, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]].some(([dx, dy]) => plan.maske[y + dy]?.[x + dx]), `${x},${y} ${alt} → ${neu}`);
  }));
});

test('Weiche Kanten: Splitscreen – jede Weltszene hat ihre eigene Decklage (keine nimmt der anderen die Textur weg)', async () => {
  const { weicheKantenZeichnen } = await import('../src/world/weicheKanten.js');
  // Kleiner Ersatz für Phasers Texturverwaltung: beide Hälften teilen sie, wie im echten Spiel.
  const leinwand = (w, h) => ({ width: w, height: h, getContext: () => ({
    getImageData: (x, y, bw, bh) => ({ width: bw, height: bh, data: new Uint8ClampedArray(bw * bh * 4).fill(200) }),
    createImageData: (bw, bh) => ({ width: bw, height: bh, data: new Uint8ClampedArray(bw * bh * 4) }),
    putImageData: () => {},
  }) });
  const liste = { tiles: leinwand(16 * 64, 16 * 64) };
  const entfernt = [];
  const textures = {
    exists: (k) => k in liste,
    get: (k) => ({ getSourceImage: () => liste[k] }),
    remove: (k) => { entfernt.push(k); delete liste[k]; },
    createCanvas: (k, w, h) => { liste[k] = leinwand(w, h); return { getContext: () => liste[k].getContext(), refresh: () => {} }; },
  };
  const szene = (key) => ({ scene: { key }, textures, add: { image: (x, y, tex) => ({ tex, setOrigin() { return this; }, setDepth() { return this; } }) } });
  const grund = [
    ['s_salzwatt_floor_0', 's_salzwatt_floor_0', 's_salzwatt_floor_0'],
    ['s_salzwatt_floor_0', 's_salzwatt_water_30', 's_salzwatt_floor_0'],
    ['s_salzwatt_floor_0', 's_salzwatt_floor_0', 's_salzwatt_floor_0'],
  ];
  const plan = weichPlan(grund);
  const data = grund.map((r) => r.map((k) => TILE_INDEX[k]));
  const links = weicheKantenZeichnen(szene('world'), plan, data);
  const rechts = weicheKantenZeichnen(szene('world2'), plan, data);
  assert.notEqual(links.tex, rechts.tex);
  assert.ok(textures.exists(links.tex) && textures.exists(rechts.tex), 'beide Decklagen bleiben bestehen');
  assert.deepEqual(entfernt, []);
});
