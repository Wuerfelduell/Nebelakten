import test from 'node:test';
import assert from 'node:assert/strict';
import { bildFaktor } from '../src/core/Bildgroesse.js';
import { zugang, setZugang, _resetZugang } from '../src/core/Zugang.js';

test('Bildgröße nach verfügbarer Fläche', () => {
  for (const modus of ['auto', 'fuellend']) assert.equal(bildFaktor(1280, 800, modus), 1280 / 480);
  assert.equal(bildFaktor(1280, 800, 'scharf'), 2);
  assert.equal(bildFaktor(1366, 768, 'auto'), 768 / 270);
  assert.equal(bildFaktor(1920, 1080, 'auto'), 4);
  assert.equal(bildFaktor(2560, 1440, 'auto'), 5);
});

test('Kleine Fenster und Touch behalten ihre bisherigen Stufen', () => {
  for (const modus of ['auto', 'fuellend', 'scharf']) {
    assert.equal(bildFaktor(160, 90, modus), 0.5);
    assert.equal(bildFaktor(844, 390, modus), 1.4);
    assert.equal(bildFaktor(1280, 800, modus, true), 2.65);
    assert.equal(bildFaktor(1920, 1200, modus, true), 4);
  }
});

test('Deck-Vorgaben ergänzen ein Profil und überleben den Start ohne Steam', t => {
  const speicher = new Map();
  globalThis.nebelDesktop = { istDeck: true };
  const alt = globalThis.localStorage;
  globalThis.localStorage = { getItem: k => speicher.get(k), setItem: (k, v) => speicher.set(k, v) };
  t.after(() => { globalThis.localStorage = alt; delete globalThis.nebelDesktop; _resetZugang(); });
  assert.equal(zugang().text, 'gross');
  assert.equal(zugang().pad, 'an');
  assert.equal(zugang().bild, 'fuellend');
  globalThis.nebelDesktop.istDeck = false;
  _resetZugang();
  assert.equal(zugang().text, 'gross');
  setZugang('text', 'normal');
  setZugang('pad', 'aus');
  setZugang('bild', 'scharf');
  globalThis.nebelDesktop.istDeck = true;
  _resetZugang();
  assert.equal(zugang().text, 'normal');
  assert.equal(zugang().pad, 'aus');
  assert.equal(zugang().bild, 'scharf');
});

test('Handy: Bildschirmtastatur verkleinert das Bild nicht (Knöpfe bleiben unter dem Finger)', async () => {
  const { fitHoehe, istTextfeld } = await import('../src/core/Bildgroesse.js');
  const merk = {};
  assert.equal(fitHoehe(360, { touch: true, tippt: false }, merk), 360);
  assert.equal(fitHoehe(150, { touch: true, tippt: true }, merk), 360, 'Tastatur offen: alte Höhe bleiben');
  assert.equal(bildFaktor(863, fitHoehe(150, { touch: true, tippt: true }, merk), 'auto', true), bildFaktor(863, 360, 'auto', true));
  assert.equal(fitHoehe(360, { touch: true, tippt: false }, merk), 360, 'Tastatur zu');
  assert.equal(fitHoehe(300, { touch: true, tippt: false }, merk), 300, 'echte Größenänderung ohne Textfeld gilt');
  assert.equal(fitHoehe(150, { touch: false, tippt: true }, {} ), 150, 'Desktop unverändert');
  assert.equal(istTextfeld({ tagName: 'INPUT', type: 'email' }), true);
  assert.equal(istTextfeld({ tagName: 'INPUT', type: 'range' }), false);
  assert.equal(istTextfeld({ tagName: 'BUTTON' }), false);
  assert.equal(istTextfeld(null), false);
});
