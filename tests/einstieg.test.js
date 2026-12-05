// Einstieg für neue Spieler (2026-11-29): Marlowes Rat deckt ab, was kein Auftrag sagt (Nachtmarkt, Heilmittel, Ausruhen).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { advice, einstiegsRat, questTarget } from '../src/core/Guide.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const en = JSON.parse(readFileSync(new URL('../src/i18n/en/einstieg.json', import.meta.url), 'utf8'));

function frisch() {
  const s = new GameState(content);
  s.flags.add('briefed_01');
  s.quests.arrival = 'done';
  s.startQuest('case_01');
  return s;
}

test('Einstieg: ohne Trank schickt Marlowe zum Nachtmarkt, nach Sabeth zu Kittering und Nell', () => {
  const s = frisch();
  assert.ok(advice(s, 'marlowe').some((l) => l.includes('Krähenbrücke') && l.includes('Sabeth Orr')));
  s.flags.add('met_sabeth');
  assert.ok(advice(s, 'marlowe').some((l) => l.includes('Kittering') && l.includes('Nell')));
  s.pathway = { id: 'eisen', seq: 9, digestion: 0 };
  assert.ok(!advice(s, 'marlowe').some((l) => l.includes('Nachtmarkt')), 'mit Pfad kein Hinweis mehr');
});

test('Einstieg: vor dem Kampf in der Krypta rät Marlowe zu Verbänden und Bannsalz, bei wenig Leben zum Ausruhen', () => {
  const s = frisch();
  const t = { map: 'crypt', id: 'warden' };
  assert.ok(content.maps.crypt.interactables.some((i) => i.id === 'warden' && i.kind === 'combat'));
  assert.ok(einstiegsRat(s, [t]).some((l) => l.includes('Bannsalz')));
  s.addItem('bannsalz', 1);
  s.addItem('verband', 2);
  assert.ok(!einstiegsRat(s, [t]).some((l) => l.includes('Bannsalz')), 'gut ausgerüstet: kein Einkaufstipp');
  s.hp = 1;
  s.map = 'revier';
  assert.ok(einstiegsRat(s, [], 'marlowe').some((l) => l.includes('Pritsche')));
});

test('Einstieg: ab Wexmoor schweigt der Einstiegsrat', () => {
  const s = frisch();
  s.flags.add('k2_arrived');
  assert.deepEqual(einstiegsRat(s, [{ map: 'crypt', id: 'warden' }]), []);
});

test('Einstieg: erster Fall-Schritt nennt die Laterne, alle Ratsätze stehen im EN-Wörterbuch', () => {
  const s = frisch();
  assert.match(questTarget(s, 'case_01').step, /Laterne/);
  const s2 = frisch();
  s2.hp = 1;
  s2.map = 'revier';
  const saetze = [...einstiegsRat(s2, [{ map: 'crypt', id: 'warden' }], 'marlowe'), ...einstiegsRat(s2, [], 'holt')];
  s2.flags.add('met_sabeth');
  saetze.push(...einstiegsRat(s2, []));
  for (const l of saetze) assert.ok(en[l], l);
});
