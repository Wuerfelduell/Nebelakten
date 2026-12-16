// Gerüchte beim Wirt (data/geruechte.js, core/Geruechte.js): ein Getränk, ein Gerücht je Versorgungstakt; Weltgerüchte stimmen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { TAKT_SECONDS } from '../src/core/Clock.js';
import { loadContent } from './helpers.js';
import { GER_WIRTE, GER_STADT, geruechteWoerterbuch } from '../src/data/geruechte.js';

const content = loadContent();
const wirtMap = (id) => Object.entries(content.maps).find(([, m]) => JSON.stringify(m.npcs ?? []).includes(`"${id}"`))?.[0];
const fresh = (npc) => { const s = new GameState(content); s.map = wirtMap(npc); s.money = 1000; return s; };

test('Gerüchte: jeder Wirt existiert mit Gespräch und steht auf einer Karte seiner Stadt', () => {
  for (const [id, w] of Object.entries(GER_WIRTE)) {
    assert.ok(content.npcs[id], id);
    assert.ok(content.dialogues[content.npcs[id].dialogue], `${id}: Gespräch`);
    const s = fresh(id);
    assert.ok(s.map, `${id}: Karte`);
    assert.equal(s.gerStadt(), w.city, `${id}: Stadt`);
    assert.ok(GER_STADT[w.city]?.length >= 5, `${w.city}: Stadtgerede`);
  }
  assert.equal(fresh('maud').gerFrage('kittering'), null, 'andere Figuren kennen keine Gerüchte');
});

test('Gerüchte: kostet ein Getränk, einmal je Takt, danach Wiederholung gratis', () => {
  const s = fresh('maud');
  assert.equal(s.gerFrage('maud'), 'Was erzählt man sich? (10 Schilling)');
  const a = s.hoereGeruecht('maud');
  assert.ok(a.ok && a.text.length > 40);
  assert.equal(s.money, 990);
  assert.equal(s.gerFrage('maud'), 'Was war das noch mal mit dem Gerücht?');
  const b = s.hoereGeruecht('maud');
  assert.ok(b.repeat);
  assert.equal(s.money, 990, 'Wiederholung kostet nichts');
  assert.ok(b.text.includes(a.text.split('\n\n').slice(1).join('\n\n')), 'dasselbe Gerücht');
  s.playTime = (s.playTime ?? 0) + TAKT_SECONDS;
  assert.ok(!s.hoereGeruecht('maud').repeat);
  assert.equal(s.money, 980);
  assert.equal([...s.flags].filter((f) => f.startsWith('ger_t_maud_')).length, 1, 'alte Takt-Merker werden aufgeräumt');
});

test('Gerüchte: ohne Geld kein Gerücht', () => {
  const s = fresh('hesper');
  s.money = 3;
  const r = s.hoereGeruecht('hesper');
  assert.equal(r.ok, false);
  assert.equal(s.money, 3);
  assert.equal(s.gerHeute('hesper'), null);
});

test('Gerüchte: Stadtgerede wiederholt sich erst, wenn alles erzählt ist', () => {
  const s = fresh('maud');
  s.gerWelt = () => [];
  const n = GER_STADT.kettlegate.length;
  const seen = [];
  for (let i = 0; i < n; i++) { s.playTime = i * TAKT_SECONDS; seen.push(s.hoereGeruecht('maud').key); }
  assert.equal(new Set(seen).size, n, seen.join(','));
});

test('Gerüchte: Weltgerüchte stimmen (Kopfgeldjäger, benannte Gegner, Wesen)', () => {
  const s = fresh('dsg_wirtin');
  s.kgjKopfgeld = () => true;
  const kgj = s.gerWeltText('kgj');
  const heute = s.kgjHeute('dunscar');
  assert.ok(kgj.endsWith(content.maps[heute.zone].name), kgj);
  // Wesen: nur unbekannte, umherziehende Nicht-Bosse dieser Stadt
  const keys = s.gerBestienKeys('dunscar');
  assert.ok(keys.length > 0);
  for (const k of keys) {
    const id = k.split('~')[1];
    assert.ok(!content.encounters[id].boss, id);
    s.bestiar = { ...(s.bestiar ?? {}), [id]: { seen: true, wins: 0 } };
  }
  assert.equal(s.gerBestienKeys('dunscar').length, 0, 'bekannte Wesen fallen weg');
  // Benannte: nur mit Seq ≤ 6, Gebiet wie beim echten Erscheinen
  s.pathway = { id: 'eisen', seq: 6, digestion: 0 };
  for (let t = 0; t < 40; t++) {
    s.playTime = t * TAKT_SECONDS;
    for (const k of s.gerBenannteKeys('dunscar')) {
      const id = k.split('~')[1];
      const zone = s.gerBenannteZone(id);
      assert.ok(s.bnWurf(id, zone));
      assert.ok(s.gerWeltText(k).endsWith(content.maps[zone].name));
    }
  }
});

test('Gerüchte: englisches Wörterbuch ist aktuell, alle Namen in Gerüchten übersetzbar', () => {
  const datei = JSON.parse(readFileSync(new URL('../src/i18n/en/geruechte.json', import.meta.url), 'utf8'));
  assert.deepEqual(datei, geruechteWoerterbuch(), 'node tools/i18n-geruechte.mjs ausführen');
  for (const [de, en] of Object.entries(datei)) {
    assert.ok(en && en !== de, de);
    assert.ok(!/\bIhnen\b|\b(haben|sind|können|sollten|wollen|müssen) Sie\b|\bSie (sich|mir|uns)\b/.test(de), `duzen: ${de}`);
  }
});
