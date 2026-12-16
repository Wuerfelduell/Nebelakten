// Übermüdung (Seb 16.12.): wer Nacht um Nacht nicht schläft, dem steigt die Unruhe schneller (core/Wetter.js)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { DAY_NIGHT_SECONDS } from '../src/core/Clock.js';
import { MUEDE_STUFEN, verpassteNaechte } from '../src/core/Wetter.js';
import fs from 'node:fs';
import { loadContent } from './helpers.js';

const content = loadContent();
const N = DAY_NIGHT_SECONDS;
const pfad = (s) => { s.pathway = { id: 'laterne', seq: 7, digestion: 0 }; return s; };

test('verpasste Nächte: nur ganz vergangene Nächte zählen', () => {
  assert.equal(verpassteNaechte(0, 0), 0);
  assert.equal(verpassteNaechte(0, 1), 0, 'die laufende Nacht zählt noch nicht');
  assert.equal(verpassteNaechte(0, 2), 1);
  assert.equal(verpassteNaechte(1, 2), 0, 'in Nacht 1 geschlafen');
  assert.equal(verpassteNaechte(1, 4), 1);
  assert.equal(verpassteNaechte(1, 11), 4);
  assert.equal(verpassteNaechte(6, 13), 3);
});

test('Staffel: steigt mit jeder Nacht, wird nie milder, gedeckelt', () => {
  assert.equal(MUEDE_STUFEN[0].gain, 1);
  assert.equal(MUEDE_STUFEN[1].gain, 1, 'eine verpasste Nacht ist nur eine Warnung');
  for (let i = 1; i < MUEDE_STUFEN.length; i++) {
    assert.ok(MUEDE_STUFEN[i].gain >= MUEDE_STUFEN[i - 1].gain);
    assert.ok(MUEDE_STUFEN[i].decay <= MUEDE_STUFEN[i - 1].decay);
  }
  const s = pfad(new GameState(content));
  s.playTime = 40 * N + 5;
  assert.equal(s.muedigkeit().stufe, MUEDE_STUFEN.length - 1);
});

test('Ohne Schlaf steigt die Unruhe schneller; Schlafen nachts setzt zurück', () => {
  const s = pfad(new GameState(content));
  s.playTime = 5;
  s.unruhe = 0; s.setUnruhe(10);
  assert.equal(s.unruhe, 10);
  s.playTime = 6 * N + 5; // Nächte 1, 3, 5 verpasst
  assert.equal(s.muedigkeit().stufe, 3);
  s.unruhe = 0; s.setUnruhe(10);
  assert.equal(s.unruhe, 15);
  s.playTime = 7 * N + 5; // Nacht: ins Bett
  assert.equal(s.schlafStatus().kind, 'nacht');
  s.schlafMerken('nacht');
  assert.equal(s.muedigkeit().stufe, 0);
  s.unruhe = 0; s.setUnruhe(10);
  assert.equal(s.unruhe, 10);
});

test('Nickerchen zählt nicht, Abklingen wird gebremst', () => {
  const s = pfad(new GameState(content));
  s.playTime = 10 * N + 5; // 5 Nächte verpasst
  s.schlafMerken('nickerchen');
  assert.equal(s.muedigkeit().stufe, 5);
  assert.equal(s.muedigkeit().decay, 0);
  s.unruhe = 30;
  s.tickPathway(10);
  assert.equal(s.unruhe, 30, 'am Ende klingt nichts von selbst ab');
  assert.match(s.schlafStatus().text, /todmüde/);
});

test('Seq 5 und Übermüdung multiplizieren sich', () => {
  const s = new GameState(content);
  s.pathway = { id: 'laterne', seq: 5, digestion: 0 };
  const basis = s.unruheGainMult();
  s.playTime = 8 * N + 5; // 4 Nächte
  assert.ok(Math.abs(s.unruheGainMult() - basis * 2) < 1e-9);
});

test('Spielstand: Schlaf wird gemerkt; alte Stände starten ausgeruht', () => {
  const s = pfad(new GameState(content));
  s.playTime = 3 * N + 5;
  s.schlafMerken('nacht');
  s.playTime = 9 * N + 5;
  const t = pfad(new GameState(content));
  t.load(s.serialize());
  assert.equal(t.muedigkeit().naechte, 2, 'Nächte 5 und 7 verpasst, 9 läuft noch');
  const alt = s.serialize(); delete alt.schlaf;
  const u = pfad(new GameState(content));
  u.load(alt);
  assert.equal(u.muedigkeit().stufe, 0, 'kein Rückwirken über die ganze Spielzeit');
});

test('Schlaf im Nachtzug zählt als richtiger Schlaf', () => {
  const s = pfad(new GameState(content));
  s.playTime = 8 * N + 5;
  assert.ok(s.muedigkeit().stufe > 0);
  s.applyEffects({ heal: 'full', schlaf: true });
  assert.equal(s.muedigkeit().stufe, 0);
  const quelle = fs.readFileSync('src/data/uebergaenge.js', 'utf8');
  assert.equal((quelle.match(/_schlaf`?\]?: \{\n\s+heal: 'full',\n\s+schlaf: true,/g) ?? []).length, 2, 'beide Zug-Schlafknoten setzen schlaf');
});

test('Testmodus: keine Übermüdung', () => {
  const s = pfad(new GameState(content));
  s.testmodus = true;
  s.playTime = 20 * N;
  assert.equal(s.muedigkeit().stufe, 0);
});

test('Koop: Zähler gemeinsam, Faktor und Abbau für beide, auch nach Speichern und Laden', () => {
  const s = pfad(new GameState(content));
  s.addP2();
  s.p2.pathway = { id: 'eisen', seq: 7, digestion: 0 };
  s.playTime = 8 * N + 5; // 4 Nächte: ×2, Abbau 25 %
  assert.equal(s.muedigkeit().stufe, 4);
  // Zuwachs bei Spieler 2
  s.withPlayer(2, () => { s.unruhe = 0; s.setUnruhe(10); });
  assert.equal(s.p2.unruhe, 20);
  // Abbau bei Spieler 2 über tickParty
  s.p2.unruhe = 40;
  s.tickParty(4);
  assert.ok(Math.abs(s.p2.unruhe - (40 - 0.25 * 0.25 * 4)) < 1e-6, `P2 baut gebremst ab (${s.p2.unruhe})`);
  // Speichern/Laden: Stufe und Wirkung für P2 bleiben
  const t = new GameState(content);
  t.load(s.serialize());
  assert.equal(t.muedigkeit().stufe, 4);
  t.withPlayer(2, () => { t.unruhe = 0; t.setUnruhe(10); });
  assert.equal(t.p2.unruhe, 20);
  // ein Schlaf setzt beide zurück
  t.playTime = 9 * N + 5;
  t.schlafMerken('nacht');
  t.withPlayer(2, () => { t.unruhe = 0; t.setUnruhe(10); });
  assert.equal(t.p2.unruhe, 10);
  t.unruhe = 0; t.setUnruhe(10);
  assert.equal(t.unruhe, 10);
});

test('Koop: nur Spieler 2 hat einen Pfad → Anzeige und Hinweis trotzdem', () => {
  const s = new GameState(content);
  s.addP2();
  s.p2.pathway = { id: 'eisen', seq: 7, digestion: 0 };
  const notes = [];
  s.on?.('notice', (t) => notes.push(t));
  s.wetterTick();
  s.playTime = 6 * N + 5;
  s.wetterTick();
  assert.ok(notes.some((t) => /Übermüdet/.test(t)), 'Hinweis bei Stufenaufstieg, auch wenn nur P2 Pfadgänger ist');
});
