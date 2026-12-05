// Englisch für das Relikt des Verfalls: Namen (Vorsilbe + Nachsilbe) und alle Texte beim Formen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadContent, seeded } from './helpers.js';
import { GameState } from '../src/core/GameState.js';
import { setDict, lookup } from '../src/core/I18n.js';
import { reliktWoerterbuch } from '../tools/i18n-relikt.mjs';

const content = loadContent();
const dict = {};
for (const f of fs.readdirSync('src/i18n/en')) Object.assign(dict, JSON.parse(fs.readFileSync(`src/i18n/en/${f}`, 'utf8')));

test('Relikt-Namen: Wörterbuch ist aus den Namensteilen erzeugt (node tools/i18n-relikt.mjs)', () => {
  assert.deepEqual(JSON.parse(fs.readFileSync('src/i18n/en/relikt_namen.json', 'utf8')), reliktWoerterbuch());
  assert.equal(reliktWoerterbuch().Moorkern, 'Bog Core');
});

test('Relikt formen: Name, Beschreibung, Eigenschaften und Meldungen sind auf Englisch vollständig', () => {
  setDict(dict);
  const arts = Object.entries(content.items).filter(([id, it]) => it.kind === 'artifact' && it.boons?.length && id !== 's4mo_relikt').map(([id]) => id);
  const fehlt = new Set();
  const chk = (s) => { for (const para of String(s ?? '').split(/\n+/)) { const t = para.trim(); if (t && /[A-Za-zÄÖÜäöüß]{2,}/.test(t) && lookup(t) == null) fehlt.add(t); } };
  for (let i = 0; i < 40; i++) {
    const s = new GameState(content);
    s.pathway = { id: 'sq_moor', seq: 5, digestion: 100 };
    const r = seeded(i);
    const pick = [...arts].sort(() => r() - 0.5).slice(0, 5);
    for (const id of pick) s.addItem(id);
    for (const id of pick) chk(s.decayItem(id).text);
    const it = s.item('s4mo_relikt');
    chk(it.name); chk(it.desc); chk(s.pathway.relikt.name);
    for (const b of [...(it.boons ?? []), ...(it.curses ?? [])]) chk(b.text);
  }
  assert.deepEqual([...fehlt], []);
});
