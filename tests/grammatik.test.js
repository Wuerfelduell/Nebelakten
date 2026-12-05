// PR #678-Befund: „Lichtloser Glasmotte“, „Ein Mitglied von Das Haus …“ – zusammengesetzte Texte grammatisch richtig, DE und EN
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { adjektiv, mitArtikel, praep, genus } from '../src/core/Grammatik.js';
import { lookup, setDict } from '../src/core/I18n.js';
import { loadContent } from './helpers.js';

const c = loadContent();

test('Grammatik: Geschlecht, Adjektiv, Artikel, Präposition', () => {
  assert.equal(adjektiv('lichtlos', 'Glasmotte'), 'Lichtlose Glasmotte');
  assert.equal(adjektiv('lichtlos', 'Blütenkopf'), 'Lichtloser Blütenkopf');
  assert.equal(adjektiv('verknotet', 'Durchschlag'), 'Verknoteter Durchschlag');
  assert.equal(adjektiv('gewogen', 'Nachhall'), 'Gewogener Nachhall');
  assert.equal(genus('Wandernder Grenzstein'), 'm');
  assert.equal(genus('Stempelhand'), 'f');
  assert.equal(mitArtikel('Grenzwächter der Laterne'), 'der Grenzwächter der Laterne');
  assert.equal(mitArtikel('Der Leuchtfeuerwächter'), 'der Leuchtfeuerwächter');
  assert.equal(mitArtikel('Bronzener Engel', 'akk'), 'den Bronzenen Engel');
  assert.equal(mitArtikel('Die Versunkene Altstadt', 'dat'), 'der Versunkenen Altstadt');
  assert.equal(mitArtikel('Ansgar Lumen, Großlampenmeister'), 'Ansgar Lumen, Großlampenmeister');
  assert.equal(praep('zu', 'Die Spinnergilde'), 'zur Spinnergilde');
  assert.equal(praep('zu', 'Das Haus der rechten Waage'), 'zum Haus der rechten Waage');
  assert.equal(praep('in', 'Das Dunkelglasviertel'), 'im Dunkelglasviertel');
});

test('Gilden: keine Artikel mitten im Satz, Gegnernamen dekliniert', () => {
  const texte = [];
  for (const [id, e] of Object.entries(c.encounters)) if (id.startsWith('o3_')) texte.push(e.name, e.intro ?? '', e.win_text ?? '');
  for (const [id, m] of Object.entries(c.maps)) if (id.startsWith('o3_')) for (const i of m.interactables ?? []) texte.push(i.prompt ?? '', i.title ?? '', i.text ?? '');
  const alle = texte.join('\n');
  assert.doesNotMatch(alle, /\b(von|zu|in|der|des|dich|tötest|lässt|Ende) (Der|Die|Das) /);
  assert.doesNotMatch(alle, /(Lichtloser|Verknoteter|Stummer|Gewogener) \S*(motte|wespe|fracht|krähe|hand|ratte)\b/);
  assert.equal(c.encounters.o3_laterne_g1.name, 'Lichtlose Glasmotte');
  assert.equal(c.encounters.o3_sq_waage_siegel1.name, '1. Rangprüfung: Gewogene Lohnlistenmotte');
  assert.match(c.encounters.o3_sq_waage_tiefe.name, /Erster Wäger des Hauses der rechten Waage$/);
  const bote = c.maps.o3_sq_waage.interactables.find((i) => i.id === 'o3_sq_waage_bote');
  assert.equal(bote.title, 'Ein Mitglied des Hauses der rechten Waage');
  const beitritt = c.maps.o3_faden.interactables.find((i) => i.id === 'o3_faden_beitritt');
  assert.equal(beitritt.prompt, 'Der Spinnergilde beitreten');
  assert.match(beitritt.text, /gehörst du zur Spinnergilde\. .* am Ende wartet die Erste Spinnerin\./);
});

test('EN: Gildenansprache und Rangprüfungen übersetzt', () => {
  const dict = {};
  for (const f of fs.readdirSync(new URL('../src/i18n/en/', import.meta.url))) Object.assign(dict, JSON.parse(fs.readFileSync(new URL(`../src/i18n/en/${f}`, import.meta.url), 'utf8')));
  setDict(dict);
  assert.equal(lookup('Ein Mitglied des Hauses der rechten Waage'), 'A member of the House of the True Scales');
  const ansprache = Object.keys(dict).find((k) => k.startsWith('Ein Mitglied des Hauses der rechten Waage spricht dich an'));
  assert.ok(ansprache, 'Ansprache Kapitel 4 fehlt im Wörterbuch');
  assert.match(ansprache, /mitten im Gewichtsviertel\./);
  for (const id of ['o3_laterne_siegel1', 'o3_faden_g1', 'o3_sq_waage_siegel1', 'o3_echo_g1']) assert.ok(lookup(c.encounters[id].name), `${c.encounters[id].name} ohne Englisch`);
  setDict({});
});
