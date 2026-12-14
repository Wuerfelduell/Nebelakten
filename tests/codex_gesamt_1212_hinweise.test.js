// Codex-Gesamtprüfung 12.12.2026: Hinweise dürfen nicht nach einer zweiten Quelle suchen lassen, die es nicht gibt.
import test from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { caseHints, nextDeduction } from '../src/core/hints.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const total = (f) => Object.values(content.clues).filter((c) => c.fact === f).length;

test('factClueTotal/hasOpenSource/factCanBeLikely zählen die Quellen aus dem Spiel', () => {
  const s = new GameState(content);
  const einzel = Object.keys(content.facts).find((f) => total(f) === 1);
  const doppelt = Object.keys(content.facts).find((f) => total(f) >= 2);
  assert.ok(einzel && doppelt);
  assert.equal(s.factClueTotal(einzel), 1);
  assert.equal(s.hasOpenSource(einzel), true);
  assert.equal(s.factCanBeLikely(einzel), false);
  assert.equal(s.factCanBeLikely(doppelt), true);
  const [cid] = Object.entries(content.clues).find(([, c]) => c.fact === einzel);
  s.clues.push(cid);
  assert.equal(s.factStatus(einzel), 'suspected');
  assert.equal(s.hasOpenSource(einzel), false);
});

test('Aschenlese nennt keine Vermutung, zu der es keine zweite Quelle gibt', () => {
  const s = new GameState(content);
  s.pathway = { id: 'laterne', seq: 7, digestion: 0 };
  s.updateMaxHp();
  s.composure = 999;
  const t = Object.values(content.pathways.laterne.seqs).map((x) => x.talent).find((x) => x?.review);
  assert.ok(t, 'Laterne hat eine Welt-Fähigkeit mit review');
  // nur Vermutungen ohne zweite Quelle: alle einzigen Hinweise eines Falls geben
  const einzel = Object.keys(content.facts).filter((f) => total(f) === 1).slice(0, 5);
  for (const f of einzel) s.clues.push(Object.entries(content.clues).find(([, c]) => c.fact === f)[0]);
  s.pathway.seq = Number(Object.entries(content.pathways.laterne.seqs).find(([, x]) => x.talent?.id === t.id)[0]);
  const r = s.useTalent(t.id);
  assert.equal(r.ok, true, r.text);
  assert.doesNotMatch(r.text, /zweite Quelle fehlt noch/);
  assert.match(r.text, /alle bekannten Spuren geprüft/);
});

test('Tipps empfehlen kein Paar mit einer Information, die nie sicher werden kann', () => {
  const s = new GameState(content);
  for (const c of content.cases) {
    const t = nextDeduction(s, c.id);
    if (t && !t.deduction.offen) for (const f of t.pair) assert.ok(s.factCanBeLikely(f), `${c.id}: ${f}`);
    const h = caseHints(s, c.id, 2);
    assert.ok(h.lines.length);
  }
});

test('Price: ohne Halloways Geständnis nennt die Anklage den Keller nicht, beide Wege retten Elias', () => {
  const s = new GameState(content);
  const ids = ['frosted_lamp', 'greta_frost', 'testimony_humming', 'kit_heard', 'wax_seal', 'chapel_choir', 'greta_grey_woman', 'pawn_ledger', 'dropped_pole', 'kit_saw', 'footprints', 'wet_coat'];
  for (const id of ids) assert.ok(content.clues[id], id);
  s.clues.push(...ids);
  s.conclusions.push('unnatural_cold', 'vey_sigil', 'elias_alive');
  for (const d of ['unnatural_cold', 'vey_sigil', 'elias_alive']) assert.ok(s.isCertain(d), d);
  const choices = () => content.dialogues.price.nodes.accuse.choices.filter((c) => s.meets(c));
  const ohne = choices().map((c) => c.text);
  assert.ok(!ohne.some((t) => /Keller/.test(t)), ohne.join(' | '));
  const pfand = choices().find((c) => /Pfandhaus/.test(c.text));
  assert.equal(pfand.next.find((v) => s.meets(v)).node, 'end_good');
  s.clues.push('elias_hidden');
  const mit = choices().map((c) => c.text);
  assert.equal(mit.filter((t) => /Elias lebt/.test(t)).length, 1);
  assert.ok(mit.some((t) => /Keller des Pfandhauses/.test(t)));
});

test('Spielstand-Karte zählt Kapitel wie der Ladebildschirm (Varrowmouth = Kapitel 7)', async () => {
  const { slotZeilen } = await import('../src/ui/TitleMenu.js');
  const vm = Object.entries(content.maps).find(([, m]) => m.city === 'varrowmouth')?.[0] ?? 'revier';
  const flags = [1, 2, 3, 4, 5, 6].map((n) => `kapitel${n}_done`);
  const z = slotZeilen(content, { map: vm, flags, pathway: null, playTime: 0 });
  assert.match(z[0], /Kapitel 7/);
  assert.match(slotZeilen(content, { map: 'revier', flags: [], playTime: 0 })[0], /Kapitel 1/);
});

test('Einführung am Handy: keine Tasten- oder Klick-Anweisungen in den Touch-Texten', async () => {
  const { TOUR_SCHRITTE, TRANK_SCHRITTE } = await import('../src/ui/IntroTour.js');
  const mitTaste = [...TOUR_SCHRITTE, ...TRANK_SCHRITTE].filter((s) => /Klick|\b[JQP]\b|1 bis 9/.test(s.text));
  assert.ok(mitTaste.length >= 3);
  for (const s of mitTaste) {
    assert.ok(s.touch, `${s.id}: Touch-Text fehlt`);
    assert.doesNotMatch(s.touch, /Klick|\b[JQP]\b|1 bis 9/, s.id);
  }
});
