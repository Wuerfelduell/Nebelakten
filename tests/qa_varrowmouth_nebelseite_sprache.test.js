import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { lookup, setDict } from '../src/core/I18n.js';

const read = path => JSON.parse(readFileSync(new URL('../' + path, import.meta.url), 'utf8'));
const en = 'src/i18n/en/';
setDict(Object.assign({}, ...readdirSync(new URL('../' + en, import.meta.url)).filter(f => f.endsWith('.json')).map(f => read(en + f))));
const pack = path => read('src/data/packs/' + path + '.json');

function rede(nodes) {
  return Object.values(nodes).flatMap(n => [n.text, ...n.choices.map(c => c.text)]);
}

test('Varrowmouth duzt im Dialog und spricht die beiden Schreiber gemeinsam an', () => {
  const dialoge = Object.values(pack('k6_figuren/dialogues')).flatMap(d => rede(d.nodes));
  for (const de of new Set(dialoge)) {
    assert.doesNotMatch(de, /[a-zäöüß,] Sie\b|\bSie (?:beide|brauchen|dürfen|haben|können|müssen|nennen|teilen|bleiben)\b|\b(?:Ihren Bericht|Ihren Unterschriften|Ihr unbequemer Leser|Ihre (?:neue Stellung|Frage|Eingabe|Überfahrt)|Ihrer Rede)\b/u);
    assert.ok(lookup(de), de);
  }
  assert.ok(dialoge.includes('„Ihr beide tragt das Register und bleibt hier.“'));
  assert.ok(dialoge.includes('„Die Suppe ist dünn. Sie ist wenigstens heiß.“'));
});

test('Nebelseite unterscheidet du, euch und Erzählpronomen in Fragen und Antworten', () => {
  const dialog = pack('nebelseite/wesen').peace_dialogue;
  assert.match(dialog.ns_spiegel_1.text, /^Du hast drei Bewegungen/);
  assert.match(dialog.ns_spiegel_7.text, /Keiner von euch/);
  const still = pack('nebelseite/stilles_wesen');
  const fragen = still.flatMap(s => s.questions.flatMap(q => [q.question, q.answer]).concat(s.refusals));
  assert.ok(fragen.some(q => q.startsWith('Ihr Rahmen lässt dich durch.')));
  assert.ok(fragen.some(q => q.startsWith('Sie tragen die Form von Steinen.')));
  for (const de of new Set([...rede(dialog), ...fragen])) {
    assert.doesNotMatch(de, /[a-zäöüß,] Sie\b|\bSie (?:müssen|bestimmen|sprechen|können|sehen|verlassen|stehen)\b|\bIhnen\b/u);
    assert.ok(lookup(de), de);
  }
});
