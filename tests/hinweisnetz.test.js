// Hinweis-Netz (12.12.): Keine Schlussfolgerung darf auf eine zweite Quelle warten, die es nicht gibt.
// Entweder trägt ein Paar zwei Quellen je Information, oder die Schlussfolgerung ist bewusst offen
// (deduction.offen, Notizbuch „Offen · alle bekannten Spuren geprüft“) oder eine falsche Fährte, die sich widerlegen lässt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { GameState, LIKELY_SOURCES } from '../src/core/GameState.js';
import { clueOrigins, caseHints, deductionGap, openGuesses, schlussStatus, OFFEN_LABEL } from '../src/core/hints.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const quellen = {};
for (const c of Object.values(content.clues)) quellen[c.fact] = (quellen[c.fact] ?? 0) + 1;
const sicherbar = (d) => d.pairs.some((p) => p.every((f) => (quellen[f] ?? 0) >= LIKELY_SOURCES));
const widerlegbar = (f) => !!(content.facts[f].refuted_by?.length || content.facts[f].refuted_if_likely?.length);
const falscheFaehrte = (d) => d.pairs.every((p) => p.some(widerlegbar));

const en = {};
for (const f of readdirSync(new URL('../src/i18n/en/', import.meta.url))) Object.assign(en, JSON.parse(readFileSync(new URL(`../src/i18n/en/${f}`, import.meta.url), 'utf8')));

test('Jede Schlussfolgerung ist sicherbar, bewusst offen oder eine widerlegbare falsche Fährte', () => {
  const kaputt = content.deductions.filter((d) => !sicherbar(d) && !d.offen && !falscheFaehrte(d)).map((d) => d.id);
  assert.deepEqual(kaputt, []);
});

test('„offen“ steht nur dort, wo wirklich keine zweite Quelle existiert', () => {
  const falschMarkiert = content.deductions.filter((d) => d.offen && sicherbar(d)).map((d) => d.id);
  assert.deepEqual(falschMarkiert, []);
  assert.equal(content.deductions.filter((d) => d.offen).length, 66);
});

const NEU = ['kg_bestatter_vermerk', 'kg_wren_brief', 'k2n_gift_rein', 'k2n_gift_flaschen', 'k2n_schleuse_ladung', 'k2n_schleuse_quittung', 'k2n_kind_ritz', 'k2n_kind_knoten'];

test('Neue zweite Spuren sind im Spiel erreichbar und übersetzt', () => {
  const o = clueOrigins(content);
  for (const id of NEU) {
    const c = content.clues[id];
    assert.ok(c, id);
    assert.ok(o[id]?.length, `${id} hat keinen Fundort`);
    for (const k of ['name', 'source', 'text']) assert.ok(en[c[k]], `${id}.${k} fehlt im EN-Wörterbuch`);
  }
  for (const d of ['kg_totenbild_schluss', 'kg_kodizill_schluss', 'k2n_gift_schluss', 'k2n_schleuse_schluss', 'k2n_kind_schluss']) {
    assert.ok(sicherbar(content.deductions.find((x) => x.id === d)), d);
  }
});

test('Wexmoor: Jorins Tropfspur wird mit beiden Fundorten gesichert', () => {
  const s = new GameState(content);
  s.quests.k2n_kuestengift = 'active';
  ['k2n_gift_watt', 'k2n_gift_rein', 'k2n_gift_labor', 'k2n_gift_flaschen'].forEach((c) => s.addClue(c));
  assert.equal(s.combine('k2n_gift_spur', 'k2n_gift_abfall').result, 'new');
  assert.ok(s.isCertain('k2n_gift_schluss'));
  assert.equal(schlussStatus(s, 'k2n_gift_schluss').label, 'gesichert');
});

test('Wexmoor: Sedge bestätigt die gelbe Schlinge erst nach dem Täfelchen', () => {
  const s = new GameState(content);
  s.quests.k2n_moorkind = 'active';
  const sedge = content.dialogues.sedge;
  const frage = Object.values(sedge.nodes).flatMap((n) => n.choices ?? []).find((c) => c.next === 'k2n_kind_knoten');
  assert.ok(frage, 'Frage an Sedge fehlt');
  assert.ok(!s.meets(frage));
  s.addClue('k2n_kind_stimme'); s.addClue('k2n_kind_holz');
  assert.ok(s.meets(frage));
  assert.deepEqual(sedge.nodes.k2n_kind_knoten.gives_clues, ['k2n_kind_knoten']);
});

test('Dunscar: offener Befund bekommt das Offen-Label und keine Suche nach einer zweiten Quelle', () => {
  const s = new GameState(content);
  s.quests.k3n_grabstein_ohne_namen = 'active';
  s.addClue('k3n_grabstein_ohne_namen_spur1');
  // Vor dem Verknüpfen: Tipp sagt „verknüpfen“, nicht „zweite Quelle fehlt“
  s.addClue('k3n_grabstein_ohne_namen_spur2');
  const gap = deductionGap(s, 'k3n_grabstein_ohne_namen_schluss');
  assert.ok(gap.combinable && gap.weak.length === 0, 'vor dem Verknüpfen fehlt nur das Verknüpfen');
  assert.equal(s.combine('k3n_grabstein_ohne_namen_fakt1', 'k3n_grabstein_ohne_namen_fakt2').result, 'new');
  assert.ok(!s.isCertain('k3n_grabstein_ohne_namen_schluss'), 'Unsicherheit bleibt erhalten');
  assert.ok(s.isOpenEnded('k3n_grabstein_ohne_namen_schluss'));
  assert.ok(s.isSettled('k3n_grabstein_ohne_namen_schluss'));
  assert.equal(schlussStatus(s, 'k3n_grabstein_ohne_namen_schluss').label, OFFEN_LABEL);
  assert.equal(deductionGap(s, 'k3n_grabstein_ohne_namen_schluss'), null);
  assert.ok(!openGuesses(s, 'kapitel3').some((g) => g.deduction.id === 'k3n_grabstein_ohne_namen_schluss'));
  for (let lvl = 1; lvl <= 3; lvl++) assert.ok(!caseHints(s, 'kapitel3', lvl).key.startsWith('k3n_grabstein_ohne_namen_schluss'));
  assert.ok(en[OFFEN_LABEL]);
});

test('Offen-Label erst, wenn wirklich alle Spuren eines Paares gefunden sind', () => {
  const s = new GameState(content);
  // Spielstand-Rest: Schlussfolgerung gezogen, aber ein Hinweis fehlt (z. B. alter Stand) → bleibt Vermutung
  s.conclusions.push('k3n_grabstein_ohne_namen_schluss');
  s.addClue('k3n_grabstein_ohne_namen_spur1');
  assert.ok(!s.isOpenEnded('k3n_grabstein_ohne_namen_schluss'));
  assert.equal(schlussStatus(s, 'k3n_grabstein_ohne_namen_schluss').key, 'suspected');
});

test('Fall 5: Prices Rostbrüder-Verdacht bleibt eine falsche Fährte und zeigt sich als widerlegt', () => {
  const d = content.deductions.find((x) => x.id === 'rust_guilty');
  assert.ok(!d.offen && falscheFaehrte(d));
  const s = new GameState(content);
  s.addClue('police_rost'); s.addClue('giessform_seen');
  assert.equal(s.combine('rost_bell', 'bell_cast').result, 'new');
  assert.equal(schlussStatus(s, 'rust_guilty').key, 'suspected');
  s.addClue('ledger_mv');
  assert.equal(schlussStatus(s, 'rust_guilty').key, 'refuted');
  assert.ok(en.widerlegt);
});
