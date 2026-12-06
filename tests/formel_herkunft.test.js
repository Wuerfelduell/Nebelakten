import test from 'node:test';
import assert from 'node:assert/strict';
import { loadContent } from './helpers.js';
import { GameState } from '../src/core/GameState.js';
import { takeLoot } from '../src/core/Loot.js';
import { FORMEL_HERKUNFT, FORMEL_HERKUNFT_WARNUNG, halbgottFormelPfad } from '../src/core/FormelHerkunft.js';

const content = loadContent();

test('Halbgott-Formel: nur Sequenz 4 zählt', () => {
  assert.equal(halbgottFormelPfad('formel_laterne_4'), 'laterne');
  assert.equal(halbgottFormelPfad('formel_laterne_5'), null);
  assert.equal(halbgottFormelPfad('ritualformel_laterne_3'), null);
});

test('Beschreibung der Formel 4 warnt, andere Formeln nicht', () => {
  for (const [id, it] of Object.entries(content.items)) {
    if (it.kind !== 'formula' || !/^formel_/.test(id)) continue;
    assert.equal(it.desc.includes('Keine Abschrift einer Halbgott-Formel ist sauber'), it.seq === 4, id);
  }
});

test('Beute vom Toten und vom Pfadgänger meldet ihre Herkunft', () => {
  const s = new GameState(content);
  const notes = [];
  s.on('notice', (t) => notes.push(t));
  takeLoot(s, { money: 0, items: { formel_laterne_4: 1 }, herkunft: { formel_laterne_4: 'toter' } });
  assert.ok(notes.includes(FORMEL_HERKUNFT.toter));
  assert.ok(s.flags.has('fh4_laterne_toter'));
  takeLoot(s, { money: 0, items: { formel_laterne_4: 1 }, herkunft: { formel_laterne_4: 'beyonder' } });
  assert.ok(notes.includes(FORMEL_HERKUNFT.beyonder));
  assert.equal(s.formelHerkunft('formel_laterne_5', 'zirkel'), null);
});

test('Brauen der Halbgott-Formel nennt die Herkunft, ohne Werte zu ändern', () => {
  const s = new GameState(content);
  s.flags.add('fh4_laterne_zirkel');
  const t = s.formelHerkunftBrauText('laterne');
  assert.ok(t.startsWith(FORMEL_HERKUNFT_WARNUNG));
  assert.ok(t.includes('keinen Namen'));
  assert.equal(new GameState(content).formelHerkunftBrauText('laterne'), FORMEL_HERKUNFT_WARNUNG);
});
