import assert from 'node:assert/strict';
import test from 'node:test';
import { imOff } from '../src/core/Culling.js';
import { _resetFxStufe, fxStartprobe, fxStufe, setFxStufe } from '../src/core/Grafik.js';

function geraet(t, wahl) {
  const daten = new Map(wahl ? [['nebelakten-wetterfx', wahl]] : []);
  const bisher = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  t.after(() => {
    if (bisher) Object.defineProperty(globalThis, 'localStorage', bisher);
    else delete globalThis.localStorage;
    _resetFxStufe();
  });
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true, value: {
      getItem: k => daten.get(k) ?? null,
      setItem: (k, v) => daten.set(k, v),
    },
  });
  _resetFxStufe();
  let hinweise = 0, zeit = 0;
  let probe = fxStartprobe(() => { hinweise++; });
  function bild(ms, spielt = true) {
    zeit += ms;
    if (probe?.(zeit, spielt)) probe = null;
  }
  bild(0);
  function laufen(ms, anzahl) {
    for (let i = 0; i < anzahl; i++) bild(ms);
  }
  return { bild, laufen, daten, hinweise: () => hinweise };
}

test('Vier langsame Fenster schalten genau einmal um und speichern die Stufe am Gerät', t => {
  const g = geraet(t);
  g.laufen(40, 499);
  assert.equal(fxStufe(), 'voll');
  g.bild(40);
  g.laufen(40, 600);
  assert.equal(fxStufe(), 'sparsam');
  assert.equal(g.hinweise(), 1);
  _resetFxStufe();
  assert.equal(fxStufe(), 'sparsam');
  assert.equal(fxStartprobe(() => assert.fail()), null);
  setFxStufe('voll');
  assert.equal(g.daten.get('nebelakten-wetterfx'), 'voll');
});

test('Menüs und lange Hintergrundpausen zählen nicht als langsame Spielzeit', t => {
  const g = geraet(t);
  g.laufen(40, 125);
  g.bild(16, false);
  g.bild(60000, false);
  g.bild(5000);
  g.laufen(20, 750);
  g.laufen(50, 500);
  assert.equal(g.hinweise(), 0);
  assert.equal(fxStufe(), 'voll');
});

test('Ein einzelner langer Frame oder 40 fps lösen keine Absenkung aus', t => {
  const g = geraet(t);
  g.bild(7000);
  g.laufen(25, 1000);
  assert.equal(g.hinweise(), 0);
  assert.equal(fxStufe(), 'voll');
});

for (const wahl of ['voll', 'sparsam', 'aus']) {
  test(`Die gespeicherte Stufe „${wahl}“ hat Vorrang`, t => {
    const g = geraet(t, wahl);
    g.laufen(80, 500);
    assert.equal(fxStufe(), wahl);
    assert.equal(g.hinweise(), 0);
  });
}

test('Eine Wahl während der Messung bleibt erhalten', t => {
  const g = geraet(t);
  g.laufen(40, 450);
  setFxStufe('voll');
  g.laufen(50, 500);
  assert.equal(fxStufe(), 'voll');
  assert.equal(g.hinweise(), 0);
});

test('Eine inzwischen in einem zweiten Fenster gespeicherte Wahl hat Vorrang', t => {
  const g = geraet(t);
  g.laufen(40, 450);
  g.daten.set('nebelakten-wetterfx', 'voll');
  g.laufen(40, 100);
  assert.equal(g.daten.get('nebelakten-wetterfx'), 'voll');
  assert.equal(g.hinweise(), 0);
});

test('Sichtbarer Anker überspringt Größenabfragen, der Sicherheitsrand außerhalb bleibt wirksam', () => {
  const camera = { worldView: { x: 100, y: 50, width: 80, height: 40 } };
  let abfragen = 0;
  const sprite = { x: 180, y: 90, scrollFactorX: 1, scrollFactorY: 1,
    get displayWidth() { abfragen++; return 16; },
    get displayHeight() { abfragen++; return 32; },
  };
  assert.equal(imOff(sprite, camera), false);
  assert.equal(abfragen, 0);
  sprite.x = 230;
  assert.equal(imOff(sprite, camera), false);
  sprite.x++;
  assert.equal(imOff(sprite, camera), true);
});
