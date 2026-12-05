import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { loadContent } from './helpers.js';
import { lookup, setDict } from '../src/core/I18n.js';

const read = f => JSON.parse(readFileSync(new URL('../' + f, import.meta.url)));
const directory = new URL('../src/i18n/en/', import.meta.url);
setDict(Object.assign({}, ...readdirSync(directory).filter(f => f.endsWith('.json')).sort().map(f => read('src/i18n/en/' + f))));

test('Beziehungsreaktionen reden die angesprochene Figur mit du an, auch bei eingesetztem Wunsch', () => {
  const b = read('src/data/beziehungen.json');
  const reaction = b.texte.ablehnung;
  for (const msg of [reaction, b.allgemein.freundlich[0], b.figuren.marlowe.begruessung.freundlich]) {
    assert.doesNotMatch(msg, /\b(?:Sie|Ihnen|Ihr(?:e[nrms]?)?)\b/);
    assert.ok(lookup(msg), msg);
  }
  assert.ok(reaction?.includes('{wunsch}'));
  assert.ok(lookup(reaction.replace('{wunsch}', 'Tonikum')));
});

test('Hauptfälle, Gefechte und Hausvertrag verwenden Anrede und englische Anzeige bei realen Laufzeitdaten', () => {
  const c = loadContent();
  const texts = [c.clues.owen_mews.text, c.clues.felix9.text, c.encounters.starling_stern.intro,
    c.encounters.schleier_novizin.attacks[1].text, c.encounters.kopfgeld_falschgeldpraeger.intro,
    c.dialogues.haus_maklerin.nodes.start.text.split('\n').at(-1)];
  for (const msg of texts) {
    assert.doesNotMatch(msg, /\b(?:Sie|Ihnen|Ihr(?:e[nrms]?)?)\b/);
    for (const line of msg.split(/\n+/)) assert.ok(lookup(line), line);
  }
  assert.match(c.encounters.schleier_novizin.attacks[1].text, /siehst müde aus/);
});
