import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { teststartAusUrl } from '../src/core/Teststart.js';
import { einstiegAusUrl, EINSTIEG_KEY } from '../src/core/Einstieg.js';
import { ptmAusUrl, PTM_KEY } from '../src/core/PlaytestModus.js';
import { localSignalRequested } from '../src/net/Signal.js';
import { cleanMailLink, redirectUrl } from '../src/net/Cloud.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const release = 'https://spiel.example/Nebelakten/';
const lokal = 'http://localhost:4173/Nebelakten/';

test('Lokale Kapitelproben bleiben möglich und ignorieren unbekannte Ziele, Pfade und Sequenzen', () => {
  for (const search of ['?aufstieg=unbekannt', '?varrowmouth=nein', '?probe=unbekannt', '?hoch=eisen&seq=keine', '?aufstieg=himmel&pfad=unbekannt']) {
    const s = new GameState(content);
    assert.equal(teststartAusUrl(s, new URL(search, lokal)).schnell, false, search);
    assert.equal(s.hasP2(), false);
  }
  const s = new GameState(content);
  assert.equal(teststartAusUrl(s, new URL('?aufstieg=himmel&koop=1&pfad2=maske', lokal)).schnell, true);
  assert.equal(s.map, 'hs_himmelsstadt');
  assert.equal(s.p2.pathway.id, 'maske');
});

test('Testmodus bleibt laut Seb (01.12.) auch in der veröffentlichten Fassung erreichbar, alte Teststände laden mit Spielfortschritt', () => {
  const s = new GameState(content);
  const stand = { ...s.serialize(), testmodus: true, money: 57 };
  assert.equal(s.load(stand), true);
  assert.equal(s.money, 57);
  assert.equal(s.testmodus, true);
});

test('Öffentliche Playtest- und Einstiegswahl schreiben nur erlaubte Werte', () => {
  const daten = new Map();
  const lager = { setItem: (k, v) => daten.set(k, String(v)), removeItem: (k) => daten.delete(k) };
  assert.equal(ptmAusUrl('?playtest=1', lager), true);
  assert.equal(einstiegAusUrl('?einstieg=wechsel', lager), 'wechsel');
  for (const wert of ['unbekannt', '__proto__', 'constructor']) {
    assert.equal(einstiegAusUrl('?einstieg=' + wert, lager), null);
    assert.equal(ptmAusUrl('?playtest=' + wert, lager), null);
  }
  assert.equal(daten.get(EINSTIEG_KEY), 'wechsel');
  assert.equal(daten.get(PTM_KEY), '1');
});

test('Mail-Rückkehr entfernt alle Anmeldefelder und erhält fremde Spielparameter und normale Anker', () => {
  for (const q of [
    '?code=a&playtest=1&code=b#hilfe',
    '?access_token=platzhalter&refresh_token=platzhalter&playtest=1#hilfe',
    '?playtest=1#access_token=platzhalter&refresh_token=platzhalter',
    '?playtest=1#type=recovery',
  ]) {
    const ort = new URL(q, release);
    const bereinigt = new URL(cleanMailLink(ort), ort);
    assert.equal(bereinigt.origin, ort.origin);
    assert.equal(bereinigt.pathname, ort.pathname);
    assert.deepEqual([...bereinigt.searchParams], [['playtest', '1']]);
    assert.equal(bereinigt.hash, q.endsWith('#hilfe') ? '#hilfe' : '');
  }
  assert.equal(cleanMailLink(new URL('?notiz=access_token=beispiel#hilfe', release)), null);
});

test('Nur dokumentierte lokale Signalisierung oder die alte Kurzform aktiviert den Zwei-Tab-Kanal', () => {
  for (const q of ['', '?netlocal=0', '?netlocal=nein', '?notiz=netlocal']) assert.equal(localSignalRequested(q), false, q);
  for (const q of ['?netlocal=1', '?netlocal']) assert.equal(localSignalRequested(q), true, q);
});

test('Konto-Bestätigung und Passwort-Rücksetzung gehen zur eigenen Spieladresse', () => {
  const ort = new URL('?next=https://anders.example/&redirect_to=https://anders.example/#hilfe', release);
  assert.equal(redirectUrl(ort), release);
});
