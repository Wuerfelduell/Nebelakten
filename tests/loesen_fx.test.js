// Lösen belohnender (Seb 11.12., Playtest Redleng): Stempel, Bilanz, „richtige Spur“ – nur Darstellung, keine Mechanik.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { loadContent } from './helpers.js';
import { spurSchwelle, spurSprecher, fallStempelArt, fallBilanzHtml, fallSchluesse, SPUR_SAETZE } from '../src/ui/LoesenFx.js';

const content = loadContent();
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('Richtige Spur meldet sich genau beim Erreichen der Hälfte und beim letzten Schluss', () => {
  assert.equal(spurSchwelle(0, 1, 3), null);
  assert.equal(spurSchwelle(1, 2, 3), 'halb');
  assert.equal(spurSchwelle(2, 3, 3), 'voll');
  assert.equal(spurSchwelle(0, 3, 3), 'voll'); // Auto-Verknüpfen auf einmal: nur die höchste Stufe
  assert.equal(spurSchwelle(2, 3, 6), 'halb');
  assert.equal(spurSchwelle(3, 4, 6), null);
  assert.equal(spurSchwelle(0, 1, 2), null); // kleine Fälle: nur am Ende
  assert.equal(spurSchwelle(1, 2, 2), 'voll');
});

test('Marlowe spricht nur bei den Kettlegate-Fällen, sonst der eigene Gedanke', () => {
  assert.equal(spurSprecher('case_01'), 'marlowe');
  assert.equal(spurSprecher('case_09'), 'marlowe');
  assert.equal(spurSprecher('kapitel2'), 'gedanke');
  assert.equal(spurSprecher('k2a_tinte'), 'gedanke');
});

test('Stempel: gelöst mit Phrase, falsch gelöst und dunkle Enden ohne Phrase', () => {
  assert.equal(fallStempelArt(content.endings.c1_good, false).text, 'GELÖST');
  assert.equal(fallStempelArt(content.endings.c1_good, false).klang, 'ui_fall_geloest');
  assert.equal(fallStempelArt(content.endings.c1_drowned, true).text, 'UNGELÖST');
  assert.equal(fallStempelArt(content.endings.k2_lichtmeister, false).text, 'ABGESCHLOSSEN');
});

test('Bilanz zählt wie die Fallakte und nennt gezogene Schlussfolgerungen', () => {
  const s = new GameState(content);
  const { alle } = fallSchluesse(s, 'case_01');
  assert.ok(alle.length >= 3);
  s.addConclusion(alle[0].id);
  const html = fallBilanzHtml(s, 'case_01');
  assert.match(html, new RegExp(`Gezogene Schlussfolgerungen: 1 von ${alle.length}`));
  assert.match(html, new RegExp(alle[0].name));
  assert.equal(fallBilanzHtml(s, 'kapitel3_starling'), '');
});

test('Alle neuen Texte stehen im englischen Wörterbuch, Klänge liegen vor und werden geladen', () => {
  const en = JSON.parse(read('src/i18n/en/loesen.json'));
  const saetze = Object.values(SPUR_SAETZE).flatMap((x) => [...x.halb, ...x.voll]);
  for (const t of [...saetze, 'Spur bestätigt', 'GELÖST', 'UNGELÖST', 'ABGESCHLOSSEN', 'Dein Gedanke', 'Gezogene Schlussfolgerungen: {0} von {1}']) assert.ok(en[t], t);
  const sfx8 = JSON.parse(read('public/audio/manifest-sfx8.json')).sounds;
  for (const id of ['ui_spur_klick', 'ui_fall_geloest', 'ui_fall_zu', 'ui_richtige_spur']) {
    assert.ok(sfx8[id], id);
    for (const ext of ['ogg', 'mp3']) assert.ok(readFileSync(new URL(`../public/audio/sfx/${id}.${ext}`, import.meta.url)).length > 1000);
  }
  assert.match(read('src/main.js'), /'sfx8'/);
  for (const t of saetze) assert.doesNotMatch(t, /\b(Sie|Ihnen|Ihr)\b/); // immer duzen
});
