// Lexikon im Notizbuch: Einträge, Freischaltung, Speichern, Englisch.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { LEXIKON, LEXIKON_GRUPPEN, LEXIKON_BY_ID } from '../src/data/lexikon.js';
import { loadContent } from './helpers.js';

const content = loadContent();

test('Lexikon: eindeutige Ids, gültige Gruppen und Verweise, Texte vorhanden', () => {
  assert.equal(Object.keys(LEXIKON_BY_ID).length, LEXIKON.length);
  const gruppen = new Set(LEXIKON_GRUPPEN.map((g) => g.id));
  for (const e of LEXIKON) {
    assert.ok(gruppen.has(e.gruppe), e.id);
    assert.ok(e.name && e.text.length > 40, e.id);
    assert.equal(typeof e.frei, 'function', e.id);
    for (const id of e.siehe ?? []) assert.ok(LEXIKON_BY_ID[id], `${e.id} → ${id}`);
  }
});

test('Lexikon: frischer Spielstand schaltet nur die Grundbegriffe frei, still', () => {
  const s = new GameState(content);
  const events = [];
  s.on('lexikon', (e) => events.push(e.id));
  s.checkLexikon();
  assert.ok(s.lexikonFrei('nerven'));
  assert.ok(!s.lexikonFrei('gestalt'));
  assert.ok(!s.lexikonFrei('verdauung'));
  assert.deepEqual(events, [], 'erste Prüfung meldet nichts');
  assert.deepEqual(s.lexikonNeu(), ['steuerung'], 'nur der Einstiegs-Eintrag bleibt neu, damit das Lexikon auffällt');
});

test('Lexikon: Einstieg – Wegweiser nach Marlowe, Händler beim ersten Laden, Leben nach dem ersten Kampf', () => {
  const s = new GameState(content);
  s.checkLexikon();
  const events = [];
  s.on('lexikon', (e) => events.push(e.id));
  assert.ok(s.lexikonFrei('steuerung') && !s.lexikonFrei('wegweiser') && !s.lexikonFrei('haendler'));
  s.flags.add('briefed_01');
  s.flags.add('lex_laden');
  s.hp = 5;
  s.checkLexikon();
  assert.ok(events.includes('wegweiser') && events.includes('haendler') && events.includes('leben'));
});

test('Lexikon: neuer Pfad meldet seine Einträge, Gelesen-Markierung', () => {
  const s = new GameState(content);
  s.checkLexikon();
  const events = [];
  s.on('lexikon', (e) => events.push(e.id));
  s.pathway = { id: 'laterne', seq: 9, digestion: 0 };
  s.checkLexikon();
  assert.ok(events.includes('pfad') && events.includes('verdauung') && events.includes('unruhe'));
  assert.ok(!s.lexikonFrei('gestalt'));
  assert.ok(s.lexikonNeu().includes('verdauung'));
  s.lexikonGelesen();
  assert.deepEqual(s.lexikonNeu(), []);
  s.pathway.seq = 4;
  s.checkLexikon();
  assert.ok(s.lexikonFrei('gestalt') && s.lexikonFrei('nachbarpfade') && s.lexikonFrei('rituale'));
});

test('Lexikon: Spieler 2 schaltet auch frei', () => {
  const s = new GameState(content);
  s.checkLexikon();
  s.addP2();
  s.p2.pathway = { id: 'eisen', seq: 4, digestion: 0 };
  s.checkLexikon();
  assert.ok(s.lexikonFrei('gestalt'));
  assert.ok(s.lexikonFrei('koop'));
});

test('Lexikon: bleibt über Speichern und Laden frei, alte Stände ohne Lexikon laden', () => {
  const s = new GameState(content);
  s.checkLexikon();
  s.unruhe = 70;
  s.checkLexikon();
  assert.ok(s.lexikonFrei('unruhe_spuren'));
  const data = JSON.parse(JSON.stringify(s.serialize()));
  const t = new GameState(content);
  t.load(data);
  t.unruhe = 0;
  assert.ok(t.lexikonFrei('unruhe_spuren'), 'bleibt frei, auch wenn die Unruhe gesunken ist');
  delete data.lexikon;
  const alt = new GameState(content);
  assert.ok(alt.load(data));
  assert.deepEqual(alt.lexikonState().frei, []);
});

test('Lexikon: jeder Text steht im EN-Wörterbuch', () => {
  const en = JSON.parse(readFileSync(new URL('../src/i18n/en/lexikon.json', import.meta.url), 'utf8'));
  for (const g of LEXIKON_GRUPPEN) assert.ok(en[g.name], g.name);
  for (const e of LEXIKON) {
    assert.ok(en[e.name], e.name);
    assert.ok(en[e.text], `Text von ${e.id}`);
  }
});
