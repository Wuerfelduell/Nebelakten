import assert from 'node:assert/strict';
import test from 'node:test';
import { pruefeEintrag, pruefeGlossar } from '../tools/i18n-glossar.mjs';

test('Alle englischen Wörterbücher entsprechen dem Glossar', () => {
  assert.deepEqual(pruefeGlossar(), []);
});

test('Meldet alte Begriffe, US-Schreibweisen und deutsche Wörter im selben Wert', () => {
  const text = 'Beyonders: color, armor, center und der Weg über die Pathways in das Tal.';
  const funde = pruefeEintrag('Die Pfadgänger', text);
  assert.deepEqual(funde.map(fund => fund.treffer).sort(),
    ['Beyonders', 'Pathways', 'color', 'armor', 'center', 'und', 'der', 'über', 'die', 'das'].sort());
});

test('Erhält Eigennamen, englisches „die“ und Wortgrenzen', () => {
  assert.deepEqual(pruefeEintrag('Hilde Schöpfer wirft den Würfel.',
    'Hilde Schöpfer rolls the die under the archway.'), []);
  assert.deepEqual(pruefeEintrag('Du wirst sterben.', 'You are going to die.'), []);
  assert.deepEqual(pruefeEintrag('Die Tür', 'Die Tür').map(fund => fund.treffer), ['Die', 'Tür']);
});

test('Vergleicht Platzhalter mit Syntax und Häufigkeit, auch bei anderer Wortfolge', () => {
  const de = '${figur} {0} %s {1} {0} {tür}';
  assert.deepEqual(pruefeEintrag(de, '{1} {tür} ${figur} {0} {0} %s'), []);
  for (const en of [
    '${name} {0} %s {1} {0} {tür}', '{figur} {0} %s {1} {0} {tür}',
    '${figur} {0} %s {1} {tür}', '${figur} {0} {1} {0} {tür}',
    '${figur} {0} %s {1} {0} {tür} %s',
  ]) {
    assert.deepEqual(pruefeEintrag(de, en).map(fund => fund.art), ['Platzhalter']);
  }
});
