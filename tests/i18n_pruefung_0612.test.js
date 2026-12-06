// EN-Prüfung K1–K3 (06.12.): Laufzeit-Texte und Satztrennung vor Zeichen/Kleinbuchstaben.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { lookup, setDict } from '../src/core/I18n.js';

const dir = new URL('../src/i18n/en/', import.meta.url);
const dict = {};
for (const f of readdirSync(dir).filter((x) => x.endsWith('.json'))) Object.assign(dict, JSON.parse(readFileSync(new URL(f, dir), 'utf8')));
setDict(dict);

test('Kampf-, Vertrauens- und Festmeldungen aus K1–K3 sind englisch', () => {
  const faelle = {
    'Bannwort: 5 Schaden. +3 Nerven.': /damage\. \+3 nerves/,
    'Schichtgriff: 12 Schaden. -2 Unruhe.': /damage\. -2 unrest/,
    'Holt: Doppelschlag (2 Schläge)': /2 blows/,
    'Hagen Wisp: Misstrauen (-1 von ±3)': /Distrust \(-1 of ±3\)/,
    'Juna „Zunder“ Fenn vertraut dir mehr.': /trusts you more/,
    'Der Streckenläufer ist jetzt dein Feind.': /is now your enemy/,
    'Laternennacht: Heute feiert Kettlegate.': /Kettlegate is celebrating today/,
    'Der Zugang zu „Krypta unter St. Ebba“ fehlt noch. Erst herausfinden: Unter dem Altar der Ruine liegt eine Krypta.': /way into/,
  };
  for (const [de, re] of Object.entries(faelle)) assert.match(lookup(de) ?? '', re, de);
});
