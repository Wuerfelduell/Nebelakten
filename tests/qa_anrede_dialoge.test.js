import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { lookup, setDict } from '../src/core/I18n.js';

const dialoge = new URL('../src/data/dialogues/', import.meta.url);
const woerter = new URL('../src/i18n/en/', import.meta.url);
function dateien(ordner) {
  return readdirSync(ordner).filter((f) => f.endsWith('.json')).map((f) =>
    [f, JSON.parse(readFileSync(new URL(f, ordner), 'utf8'))]);
}

// Mitten im Satz ist das förmliche Pronomen groß. Am Satzanfang sind nur
// kontextuell eindeutige Anreden erfasst: „Sie fressen“ kann zum Beispiel die Ratten meinen.
const foermlich = /(?:[\p{Ll},] (?:Sie|Ihnen|Ihr(?:e[nrms]?)?)\b|\b(?:Sie sind der Ermittler|Sie kommen mit aufs Revier|Ihre Würfel sind gezinkt)\b)/u;

test('Basisdialoge und Antwortoptionen meiden förmliche Anrede', () => {
  const treffer = [];
  for (const [file, bogen] of dateien(dialoge)) {
    for (const [id, dialog] of Object.entries(bogen)) for (const [node, n] of Object.entries(dialog.nodes)) {
      const texte = [n.text, ...(n.choices ?? []).map((ch) => ch.text), ...(n.texte ?? []).flatMap((t) => t.zufall ?? t.text)];
      for (const t of texte.flat().filter((t) => typeof t === 'string')) {
        const part = t.match(foermlich)?.[0];
        if (part) treffer.push(`${file}/${id}/${node}: ${part}`);
      }
    }
  }
  assert.deepEqual(treffer, []);
});

test('Gemischte Dialogzeilen behalten die dritte Person und ihre englische Fassung', () => {
  setDict(Object.assign({}, ...dateien(woerter).map(([, d]) => d)));
  const revier = Object.fromEntries(dateien(dialoge))['revier.json'];
  const ratten = revier.pimm.nodes.rats.text;
  const hester = revier.hester_awake.nodes.start.text;
  assert.match(ratten, /Sie fressen.*Wenn du/s);
  assert.match(hester, /Ihre Augen sind klar.*Du bist der/s);
  for (const t of [ratten, hester, revier.pimm.nodes.lost.text, revier.fenwick.nodes.start.text]) {
    for (const absatz of t.split(/\n+/)) assert.ok(lookup(absatz), absatz);
  }
});

test('Marlowes Koop-Antwort im ersten Revier behält dieselbe Übersetzung wie in Dunscar', () => {
  const zusatz = new URL('../src/data/packs/koop/dialog_zusaetze.json', import.meta.url);
  const option = JSON.parse(readFileSync(zusatz, 'utf8')).marlowe.choices_add.find((ch) => ch.next === 'koop_reaktion_marlowe');
  setDict(Object.assign({}, ...dateien(woerter).map(([, d]) => d)));
  assert.equal(lookup(option.text), 'You notice my companion.');
  assert.equal(option.text, 'Du bemerkst meine Begleitung.');
});
