import test from 'node:test';
import assert from 'node:assert/strict';
import { reglerWert, reglerStil } from '../src/ui/regler.js';

test('Regler: Klickposition ergibt die Stufe unter dem Zeiger, Knopfbreite herausgerechnet', () => {
  // Schiene 100..300 px, Knopf 20 px: Knopfmitte läuft von 110 bis 290
  assert.equal(reglerWert(110, 100, 200, 20, 10), 0);
  assert.equal(reglerWert(290, 100, 200, 20, 10), 10);
  assert.equal(reglerWert(200, 100, 200, 20, 10), 5);
  assert.equal(reglerWert(164, 100, 200, 20, 10), 3);
});

test('Regler: Ziehen über die Enden hinaus bleibt bei 0 bzw. voll', () => {
  assert.equal(reglerWert(-500, 100, 200, 20, 10), 0);
  assert.equal(reglerWert(5000, 100, 200, 20, 10), 10);
  assert.equal(reglerWert(150, 100, 0, 0, 10), 10); // Schiene ohne Breite: kein NaN
});

test('Regler: Lage als CSS-Variable 0..1, nie außerhalb', () => {
  assert.equal(reglerStil(5, 10), '--p:0.5');
  assert.equal(reglerStil(12, 10), '--p:1');
  assert.equal(reglerStil(-1, 10), '--p:0');
});
