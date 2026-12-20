import { test } from 'node:test';
import assert from 'node:assert/strict';
import { typoEn, nestQuotes } from '../src/core/typografieEn.js';
import { readFileSync } from 'node:fs';

test('Zitat im Zitat bekommt im Englischen innen einfache Anführungszeichen', () => {
  assert.equal(typoEn('“Case 1, next: “Travel to Ashgrove Lane”. Look for: “Examine lantern”.”'),
    '“Case 1, next: ‘Travel to Ashgrove Lane’. Look for: ‘Examine lantern’.”');
});

test('Aufeinanderfolgende Zitate und offene Absatz-Zitate bleiben unverändert', () => {
  const folge = '“Investigator!” Her voice is back. “I am singing tonight.”';
  assert.equal(nestQuotes(folge), folge);
  const offen = '“First paragraph without a closing mark. “Second one.”';
  assert.equal(nestQuotes(offen), offen);
  assert.equal(nestQuotes('plain text'), 'plain text');
});

test('Marlowes Rat setzt auf Deutsch innen halbe Anführungszeichen', () => {
  const src = readFileSync(new URL('../src/ui/UiDialog.js', import.meta.url), 'utf8');
  assert.match(src, /getLang\(\) === 'de' \? \(l\) => l\.replace\(\/„\/g, '‚'\)\.replace\(\/“\/g, '‘'\)/);
});
