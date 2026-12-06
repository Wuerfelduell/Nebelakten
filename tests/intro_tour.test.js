// Einführung Kapitel 1 in Phasen + Erklärung nach dem ersten Trank (Seb 2026-12-04, ui/IntroTour.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { TOUR_SCHRITTE, TRANK_SCHRITTE, introPhasen, trankTourFaellig, HUD_TOUR_FLAG, TRANK_TOUR_FLAG } from '../src/ui/IntroTour.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const enDir = new URL('../src/i18n/en/', import.meta.url);
const en = Object.assign({}, ...readdirSync(enDir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(new URL(f, enDir), 'utf8'))));

test('Intro zerfällt in drei Phasen, der dritte Absatz nennt Marlowe', () => {
  for (const key of ['intro', 'intro_fall']) {
    const p = introPhasen(content.campaign?.start?.[key] ?? JSON.parse(readFileSync(new URL('../src/data/campaign.json', import.meta.url), 'utf8')).start[key]);
    assert.equal(p.length, 3, key);
    assert.match(p[2], /Marlowe/);
  }
  assert.deepEqual(introPhasen('a\n\nb\n\nc\n\nd'), ['a', 'b', 'c\n\nd']);
});

test('Alle Erklärtexte haben eine englische Fassung', () => {
  for (const s of [...TOUR_SCHRITTE, ...TRANK_SCHRITTE]) {
    for (const t of [s.titel, s.text, s.koop].filter(Boolean)) assert.ok(en[t], `EN fehlt: ${t}`);
  }
  assert.ok(en['Überspringen'] && en['Los geht’s'] && en['Inspektorin Marlowe']);
});

test('HUD-Erklärung in der gewünschten Reihenfolge', () => {
  assert.deepEqual(TOUR_SCHRITTE.map((s) => s.id), ['leben', 'ansehen', 'nerven', 'geistsicht', 'geld', 'tipps']);
});

test('Trank-Erklärung nur einmal und nur in neuen Spielen', () => {
  const s = new GameState(content);
  s.isBeyonder = () => true;
  assert.equal(trankTourFaellig(s), false, 'alter Stand ohne HUD-Einführung');
  s.flags.add(HUD_TOUR_FLAG);
  assert.equal(trankTourFaellig(s), true);
  s.flags.add(TRANK_TOUR_FLAG);
  assert.equal(trankTourFaellig(s), false);
  const t = new GameState(content);
  t.flags.add(HUD_TOUR_FLAG);
  assert.equal(trankTourFaellig(t), false, 'ohne Trank');
});

test('Allein am Gamepad: Geistsicht und Tippleiste nennen den Knopf (Neue-Spieler-Prüfung 06.12.)', async () => {
  const { TOUR_SCHRITTE: S } = await import('../src/ui/IntroTour.js');
  assert.deepEqual(S.find((s) => s.id === 'geistsicht').pad, ['Am Gamepad:', 'B']);
  assert.deepEqual(S.find((s) => s.id === 'tipps').pad, ['Notizbuch am Gamepad:', 'Y']);
});
