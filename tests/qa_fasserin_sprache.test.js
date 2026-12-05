import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { artisanMethods } from '../src/core/Artisan.js';
import { lookup, setDict } from '../src/core/I18n.js';

const json = (path) => JSON.parse(readFileSync(new URL('../' + path, import.meta.url), 'utf8'));
const dir = 'src/i18n/en/';
setDict(Object.assign({}, ...readdirSync(new URL('../' + dir, import.meta.url)).filter(f => f.endsWith('.json')).map(f => json(dir + f))));

function zeilen(x) {
  return typeof x === 'string' ? [x] : Object.entries(x).filter(([k]) => !k.startsWith('_')).flatMap(([, v]) => zeilen(v));
}

test('Oda und die Gastgeber duzen den Spieler bei Bestellung und Abholung, jede Zeile hat eine Übersetzung', () => {
  const bas = 'src/data/packs/';
  const gastgeber = json(bas + 'fasserin_auftrag/gastgeber.json');
  const texte = [
    json(bas + 'fasserin/texte.json'), json(bas + 'fasserin_auftrag/oda.json'),
    ...Object.values(gastgeber).map(({ host, ...rede }) => rede),
    ...json(bas + 'fasserin_auftrag/artefakte.json').map(a => a.oda_zeile),
    ...[...json('src/data/treffen.json').artisan.recipes, ...json(bas + 'fasserin/rezepte.json').recipes].map(r => r.line),
  ];
  for (const de of texte.flatMap(zeilen)) {
    // „Sie sagt“ (Oda) und „Sie wird schlagen“ (die Fassung) sind Erzählung.
    assert.doesNotMatch(de, /[a-zäöüß] Sie\b|\bSie (?:geben|haben|sind|sehen|werden)\b|\bIhnen\b|\bIhr(?:e[rmns]?|en)?\b/u);
    assert.ok(lookup(de), de);
  }
});

test('Oda duzt den Spieler auch ohne ergänzende Textpakete', () => {
  const r = { id: 'test' };
  const s = { ...artisanMethods, artisanTexts: () => ({}), auction: { phase: 'artisan', cycle: 0 }, artisanRecipes: () => [r],
    faTexte: () => null, maxOpenOrders: () => 2, recipeCheck: () => ({ missing: [{ item: 'rattenkrone', have: 0, n: 1 }] }), item: () => ({ name: 'Rattenkrone' }) };
  assert.equal(s.artisanGreeting('waage', 0), 'Zeig mir, was du hast.');
  const fehlt = s.orderArtifact('test').text;
  assert.match(fehlt, /Bring den Rest\./);
  assert.match(lookup(fehlt), /Bring the rest.*Missing: Rat crown \(0\/1\)/);
  s.artisanOrders = [{}, {}];
  const voll = s.orderArtifact('test').text;
  assert.match(voll, /Hol erst ein Ergebnis ab\./);
  assert.match(lookup(voll), /collect a result first/);
  for (const de of ['Zeig mir, was du hast.', 'Bring den Rest.', 'Zwei Aufträge sind schon offen. Hol erst ein Ergebnis ab.']) assert.ok(lookup(de), de);
});
