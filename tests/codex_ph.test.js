import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadContent } from './helpers.js';
import { GameState } from '../src/core/GameState.js';
import { kernszeneBauen } from '../src/data/kernszenen.js';

// Codex PH (docs/qa/codex_PH.md), Seb 20.12.: „Alle“ umsetzen. Keine Enthüllung vor ihrem Beleg.
const c = loadContent();
const de = (s) => JSON.stringify(s);

test('PH A1: Fall 8 nennt das Kanalwasser erst mit dem Wasserbeleg', () => {
  const a = new GameState(c);
  a.flags.add('briefed_08');
  a.startQuest('case_07'); a.startQuest('case_08');
  for (const id of ['pfaendung_letter', 'clara_protest', 'tea_tin', 'molly_tea']) a.addClue(id);
  const r = a.combine('foreclosure', 'sleep_tea');
  assert.equal(r.result, 'new');
  assert.equal(a.factStatus('canal_water'), 'unknown');
  assert.doesNotMatch(r.deduction.text, /Kanal/);
  const benji = JSON.parse(fs.readFileSync(new URL('../src/data/case_08.json', import.meta.url))).deductions.find((d) => d.id === 'link_benji');
  assert.doesNotMatch(benji.text, /Kanal/);
});

test('PH A4: Die Briefentwürfe zeigen selbst das Stern-Wasserzeichen', () => {
  const k9 = JSON.parse(fs.readFileSync(new URL('../src/data/case_09.json', import.meta.url)));
  assert.match(k9.clues.letters9.text, /Wasserzeichen: einen kleinen Stern/);
});

test('PH A2/A3/A5: Auftakt-Szenen stellen Fragen statt Antworten', () => {
  const zeilen = (id) => kernszeneBauen(id).shots.flatMap((s) => s.zeilen.map((z) => z.text)).join(' ');
  assert.doesNotMatch(zeilen('k2_a2'), /Brandt|hinausgeworfen/);
  assert.doesNotMatch(zeilen('k3z_3'), /tot ist/);
  assert.doesNotMatch(zeilen('k3z_4'), /vertuscht|wächst/);
  assert.doesNotMatch(zeilen('k4_auftakt'), /Zwölf|Tinte/);
  assert.match(zeilen('k4_auftakt'), /Starling/, 'Starling-Spur bleibt als Lockmittel');
  assert.doesNotMatch(de(c.quests.k3z_akt3.summary) + de(c.quests.k3z_akt4.summary), /tot ist|vertuscht/);
  assert.doesNotMatch(c.quests.k4_aufstieg.summary, /Zwölf|Tinte/);
});

test('PH B1: Künftige Schritte nennen Täter und Ort erst nach dem Beleg', () => {
  const s = new GameState(c);
  s.flags.add('briefed_08');
  s.startQuest('case_08');
  const texte = () => s.questSteps('case_08').map((x) => x.text).join(' | ');
  assert.doesNotMatch(texte(), /Miss Wren/);
  assert.match(texte(), /Stell, wer die Kinder führt/);
  for (const d of ['d8_tea', 'd8_thread']) s.addConclusion(d);
  assert.match(texte(), /stell Miss Wren/);
  const s4 = new GameState(c); s4.startQuest('case_04');
  assert.ok(s4.questSteps('case_04').some((x) => x.text === 'Stell den Täter'));
  const s3 = new GameState(c); s3.startQuest('case_03');
  assert.doesNotMatch(s3.questSteps('case_03').map((x) => x.text).join(' '), /Lagerhaus/);
});

test('PH B2: Jede K1-Anklage warnt vorher, dass die Antwort in die Akte kommt', () => {
  const lies = (f) => JSON.parse(fs.readFileSync(new URL(`../src/data/dialogues/${f}.json`, import.meta.url)));
  const m = lies('revier').marlowe.nodes ?? lies('revier').marlowe;
  for (const n of ['accuse', 'accuse3', 'accuse4', 'accuse5', 'accuse6', 'accuse7', 'accuse78', 'accuse9']) assert.match(m[n].text, /kommt so in die Akte/, n);
  const p = lies('ashgrove').price.nodes ?? lies('ashgrove').price;
  assert.match(p.accuse.text, /kommt so in die Akte/);
});

test('PH B3/B4: Akt-I-Schritt optional, Bahnsteig-Meldung ohne Doppelung', async () => {
  const schritt = c.quests.k2_akt1.steps.find((x) => x.done?.requires_conclusions?.includes('dk2_erwartet'));
  assert.match(schritt.text, /^Optional/);
  const { SPUREN_MELDUNG } = await import('../src/data/aufstieg.js');
  assert.doesNotMatch(SPUREN_MELDUNG, /letztes Gleis/);
});
