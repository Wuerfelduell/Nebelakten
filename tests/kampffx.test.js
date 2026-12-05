// Kampfeffekte (world/KampfFx.js, SkillFx.js): Zustände am Ziel, Krit, Heilung, Bildschirmrand.
// Nur Optik: die Tests prüfen, dass die Zustandsliste aus dem Kampf richtig gelesen wird, nichts am Kampf ändert,
// die Barrierefreiheit respektiert und die Handy-Obergrenzen gelten.
import { combatSceneSource } from './quelltext.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { Combat } from '../src/core/Combat.js';
import { statusListe, istGift, STATUS_ICONS, STATUS_FARBE, stossFaktor, randFaktor } from '../src/world/KampfFx.js';
import { MAX_TEILCHEN, fxDichte } from '../src/world/SkillFx.js';
import { setZugang, _resetZugang } from '../src/core/Zugang.js';
import { loadContent } from './helpers.js';

const content = loadContent();

test('KampfFx: Zustände der Gegner und Spieler werden gelesen', () => {
  const s = new GameState(content);
  const c = new Combat(s, 'moorleiche');
  assert.deepEqual(statusListe(c).foes[0], []);
  c.stunned = true;
  c.confused = true;
  c.burn = { damage: 3, rounds: 2, source: 'x' };
  c.weakened = { mult: 0.8, rounds: 3 };
  c.slowed = true;
  c.enemyGuard = 5;
  c.veiled = true;
  c.fighters[1].shield = 10;
  c.fighters[1].bleed = { damage: 2, rounds: 4 };
  const l = statusListe(c);
  assert.deepEqual(l.foes[0].map((x) => x.k), ['stun', 'confused', 'burn', 'weak', 'slow', 'guard', 'veil']);
  assert.equal(l.foes[0].find((x) => x.k === 'burn').rounds, 2);
  assert.equal(l.foes[0].find((x) => x.k === 'weak').rounds, 3);
  assert.deepEqual(l.fighters[1].map((x) => x.k), ['shield', 'bleed']);
  c.enemy.hp = 0; // Gefallene zeigen nichts mehr
  c.fighters[1].down = true;
  const l2 = statusListe(c);
  assert.deepEqual(l2.foes[0], []);
  assert.deepEqual(l2.fighters[1], []);
});

test('KampfFx: Gift wird vom Brand unterschieden (Relikt, Giftname, Kessel-Fertigkeit)', () => {
  const s = new GameState(content);
  const c = new Combat(s, 'moorleiche');
  assert.equal(istGift(null, c), false);
  assert.equal(istGift({ relikt: true }, c), true);
  assert.equal(istGift({ source: 'giftphiole' }, c), true);
  assert.equal(istGift({ source: 'laterne_unknown' }, c), false);
  const kessel = Object.entries(content.pathways.kessel.seqs).map(([, q]) => q.skill).find((sk) => sk?.burn);
  if (kessel) {
    const id = Object.entries(s.pathwaySkills?.() ?? {}).find(([, v]) => v === kessel)?.[0];
    if (id) assert.equal(istGift({ source: id }, c), true);
  }
});

test('KampfFx: jede Zustandsform ist 7×7 und hat eine Farbe (Farbhilfe: Form statt nur Farbe)', () => {
  const forms = new Set();
  for (const [k, rows] of Object.entries(STATUS_ICONS)) {
    assert.equal(rows.length, 7, k);
    for (const r of rows) assert.equal(r.length, 7, k);
    assert.ok(STATUS_FARBE[k], k);
    forms.add(rows.join('|'));
  }
  assert.equal(forms.size, Object.keys(STATUS_ICONS).length, 'keine zwei Zustände teilen sich eine Form');
});

test('KampfFx: Kamera-Stoß und roter Rand folgen „Wackeln und Blitze“', () => {
  _resetZugang();
  globalThis.localStorage = { getItem: () => null, setItem: () => {} };
  setZugang('ruhe', 'voll');
  assert.equal(stossFaktor(), 1);
  setZugang('ruhe', 'sanft');
  assert.ok(stossFaktor() > 0 && stossFaktor() < 1);
  assert.ok(randFaktor() > 0 && randFaktor() < 1);
  setZugang('ruhe', 'aus');
  assert.equal(stossFaktor(), 0);
  assert.equal(randFaktor(), 0);
  _resetZugang();
  delete globalThis.localStorage;
});

test('KampfFx: Handy hat weniger Teilchen und eine niedrigere Obergrenze', () => {
  assert.ok(MAX_TEILCHEN.sparsam < MAX_TEILCHEN.voll);
  assert.equal(fxDichte(), 1); // Node: kein Touch
  const nav = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  Object.defineProperty(globalThis, 'navigator', { value: { maxTouchPoints: 5 }, configurable: true });
  assert.ok(fxDichte() < 1);
  if (nav) Object.defineProperty(globalThis, 'navigator', nav); else delete globalThis.navigator;
});

test('KampfFx: Kampfszene bindet die Effekte ein, ohne Kampfwerte anzufassen', () => {
  const src = readFileSync(new URL('../src/world/KampfFx.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /\.(hp|damage|shield|ap)\s*[-+*/]?=[^=]/, 'KampfFx schreibt keine Kampfwerte');
  assert.match(src, /quiet: true/, 'Leben von Spieler 2 nur leise lesen (keine HUD-Schleife)');
  const scene = combatSceneSource();
  assert.match(scene, /new KampfFx\(/);
  assert.match(scene, /kampfFx\?\.update\(/);
  assert.match(scene, /kampfFx\?\.crit\(/);
});
