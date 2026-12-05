// Laufender Pfad-Stand übersteht Speichern und Laden (Seb 30.11.: Rundung und Verluste sind auf hohen Sequenzen nicht harmlos).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const neu = () => { return new GameState(content); };
const rundreise = (s) => { const n = new GameState(content); assert.equal(n.load(JSON.parse(JSON.stringify(s.serialize(null)))), true); return n; };

function mitKoop(s) {
  if (!s.hasP2()) s.addP2();
  assert.ok(s.p2, 'Spieler 2 vorhanden');
}

test('Seq-4-Prüfung, Relikt, Gestalt-Unruhe und Verdau-Probe von Spieler 1 bleiben erhalten', () => {
  const s = neu();
  s.pathway = { id: 'sq_moor', seq: 5, digestion: 100, form: true, formUnruhe: 7.25, verdauPending: 'x_probe',
    seq4: { decayed: ['a'], marks: ['m1'] }, relikt: { boons: ['b'], curses: ['c'], name: 'Torfherz', desc: 'd' } };
  s.unruhe = 12.5;
  const n = rundreise(s);
  assert.deepEqual(n.pathway.seq4, { decayed: ['a'], marks: ['m1'] });
  assert.equal(n.pathway.relikt.name, 'Torfherz');
  assert.equal(n.pathway.formUnruhe, 7.25);
  assert.equal(n.pathway.verdauPending, 'x_probe');
  assert.equal(n.unruhe, 12.5);
  assert.equal(n.pendingCombat ?? null, null);
});

test('Gespeichert mit gerufenem Wächter: nach dem Laden wird der Wächterkampf wieder vorgemerkt', () => {
  const s = neu();
  s.pathway = { id: 'sq_moor', seq: 5, digestion: 100, seq4: { guardian: true } };
  const n = rundreise(s);
  assert.ok(n.seq4Kind(), 'Seq-4-Prüfung aktiv');
  assert.equal(n.pendingCombat, n.hgGuardianId());
  assert.ok(content.encounters[n.pendingCombat]);
  assert.equal(n.combatBy, 1);
});

test('Koop: Spieler 2 behält Gestalt, Seq-5/Hoch-Stand, Prüfstein und Seq-4-Prüfung', () => {
  const s = neu();
  mitKoop(s);
  s.p2.pathway = { id: 'eisen', seq: 5, digestion: 80, form: true, hoch: { x: 1 }, seq5: { y: 2 }, verdauSiege: 3,
    seq4: { guardian: true }, relikt: { name: 'Amboss' } };
  s.p2.unruhe = 33.5;
  const n = rundreise(s);
  const p = n.p2.pathway;
  assert.equal(p.form, true);
  assert.deepEqual(p.hoch, { x: 1 });
  assert.deepEqual(p.seq5, { y: 2 });
  assert.equal(p.verdauSiege, 3);
  assert.deepEqual(p.seq4, { guardian: true });
  assert.equal(p.relikt.name, 'Amboss');
  assert.equal(n.p2.unruhe, 33.5);
  assert.equal(n.pendingCombat, n.withPlayer(2, () => n.hgGuardianId()));
  assert.equal(n.combatBy, 2);
});

test('Beschädigter Pfad-Stand wird beim Laden verworfen statt übernommen', () => {
  const s = neu();
  s.pathway = { id: 'sq_moor', seq: 5, digestion: 100, seq4: 'kaputt', relikt: [1], formUnruhe: -3, verdauPending: 4 };
  const n = rundreise(s);
  for (const k of ['seq4', 'relikt', 'formUnruhe', 'verdauPending']) assert.ok(!(k in n.pathway), k);
});
