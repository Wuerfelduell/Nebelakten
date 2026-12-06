// Abspann nach dem Spielende (data/abspann.js, core/Abspann.js, ui/AbspannUi.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { loadContent } from './helpers.js';
import { abspannTafeln, abspannOffen, abspannVerfuegbar, abspannGesehen, standNachEnde } from '../src/core/Abspann.js';
import { abspannWoerterbuch, ABSPANN_FAELLE, ABSPANN_TAFELN, ABSPANN_OFFEN, ABSPANN_GESEHEN, CREDITS } from '../src/data/abspann.js';
import { RIVALEN, rivaleName } from '../src/data/rivale.js';
import { modeFor } from '../src/core/musicCues.js';

const content = loadContent();
const fresh = () => new GameState(content);
const ids = (s) => abspannTafeln(s).map((t) => t.id);

test('Abspann: jedes Ende in Varrowmouth setzt das Spielende und merkt den Abspann vor', () => {
  for (const id of ['k6_ende_schliessen', 'k6_ende_verbrennen', 'k6_ende_uebergeben', 'k6_ende_teilen']) {
    const s = fresh();
    assert.ok(!abspannOffen(s) && !abspannVerfuegbar(s));
    s.setEnding(id);
    assert.ok(abspannOffen(s), id);
    assert.ok(abspannVerfuegbar(s), id);
    abspannGesehen(s);
    assert.ok(!abspannOffen(s) && s.flags.has(ABSPANN_GESEHEN) && abspannVerfuegbar(s));
  }
  // Kein anderes Ende startet den Abspann
  for (const [id, e] of Object.entries(content.endings)) if (!id.startsWith('k6_ende_')) assert.ok(!(e.sets_flags ?? []).includes(ABSPANN_OFFEN), id);
});

test('Abspann: Tafeln folgen den Entscheidungen (Varrowmouth, Kettlegate, Wexmoor, Nachtzug, Briarholt)', () => {
  const s = fresh();
  s.endings = { case_09: 'c9_vey', kapitel2: 'k2_meer', k3_nachtzug: 'k3_stilllegung', kapitel5: 'bha_winter', kapitel6: 'k6_ende_verbrennen' };
  const t = Object.fromEntries(abspannTafeln(s).map((x) => [x.id, x]));
  assert.ok(t.reise.text.startsWith(ABSPANN_TAFELN.reise.text.k6_ende_verbrennen[0]));
  assert.ok(t.kettlegate.text.includes('Miriam Vey'));
  assert.deepEqual(t.kettlegate.meta, [content.endings.c9_vey.title]);
  assert.ok(t.wexmoor.text.includes('Kit und Zunder'));
  assert.ok(t.dunscar.text.includes(ABSPANN_TAFELN.dunscar.grund[0]) && t.dunscar.text.includes('Rufbrücke'));
  assert.ok(t.briarholt.text.includes('Winter'));
  assert.ok(t.calderwick.text.length > 0);
  // Ohne Nachtzug nur der Grundtext; ohne erfasste Enden die Ersatztexte
  const leer = fresh();
  const u = Object.fromEntries(abspannTafeln(leer).map((x) => [x.id, x]));
  assert.equal(u.dunscar.text, ABSPANN_TAFELN.dunscar.grund[0]);
  assert.ok(u.kettlegate.text.startsWith(ABSPANN_TAFELN.kettlegate.text._[0]));
  assert.ok(u.reise.text.startsWith(ABSPANN_TAFELN.reise.text._[0]));
});

test('Abspann: Sequenz, Verzicht auf Sequenz 1 und Rivale je Ausgang', () => {
  const s = fresh();
  s.pathway = { id: 'laterne', seq: 2, digestion: 0 };
  let du = abspannTafeln(s).find((x) => x.id === 'du1');
  assert.ok(du.text.includes('Engel') && du.text.includes('Sequenz 1 wartet'));
  assert.deepEqual(du.meta, [content.pathways.laterne.name, 'Sequenz 2', content.pathways.laterne.seqs[2].name]);
  s.flags.add('k6_seq1_verzicht');
  du = abspannTafeln(s).find((x) => x.id === 'du1');
  assert.ok(du.text.includes('verzichtet') && !du.text.includes('Letzte Register'));
  s.pathway.seq = 1;
  assert.ok(abspannTafeln(s).find((x) => x.id === 'du1').text.includes('Sequenz 1'));
  // Rivale nur nach einer Begegnung
  assert.ok(!ids(s).includes('rivale1'));
  for (const status of ['rivale', 'verbuendet', 'erledigt', 'fort']) {
    s.rivalen = { p1: { pid: 'laterne', seq: 1, status, getroffen: true } };
    const r = abspannTafeln(s).find((x) => x.id === 'rivale1');
    assert.ok(r.text.includes(rivaleName('laterne', 1)), status);
    assert.ok(!r.text.includes('{name}'));
  }
});

test('Abspann: Koop zeigt Rivale und Weg von Spieler 2 und eine gemeinsame Tafel', () => {
  const s = fresh();
  s.pathway = { id: 'eisen', seq: 3, digestion: 0 };
  s.addP2();
  s.p2.pathway = { id: 'schluessel', seq: 4, digestion: 0 };
  s.rivalen = { p1: { pid: 'eisen', seq: 3, status: 'erledigt', getroffen: true }, p2: { pid: 'schluessel', seq: 4, status: 'verbuendet', getroffen: true } };
  const t = Object.fromEntries(abspannTafeln(s).map((x) => [x.id, x]));
  assert.ok(t.du1.text.includes('Heiliger') && t.du2.text.includes('Halbgott'));
  assert.equal(t.du2.meta[0], content.pathways.schluessel.name);
  assert.ok(t.rivale2.text.includes(rivaleName('schluessel', 2)));
  assert.ok(t.koop);
  assert.deepEqual(ids(s).slice(-5), ['rivale1', 'rivale2', 'du1', 'du2', 'koop']);
  s.endings = { ...(s.endings ?? {}), [ABSPANN_FAELLE.varrowmouth]: 'k6_ende_koenig' };
  const reise = abspannTafeln(s).find((x) => x.id === 'reise');
  assert.ok(reise.text.includes('zu zweit') && !reise.text.includes('allein'), 'Koop-Sieg endet nicht „allein“');
});

test('Abspann: Hauptmenü erkennt durchgespielte Stände, Musik im Abspann', () => {
  const s = fresh();
  assert.ok(!standNachEnde(s.serialize()));
  s.setEnding('k6_ende_teilen');
  assert.ok(standNachEnde(s.serialize()));
  assert.equal(modeFor({ modal: 'abspann' }), 'abspann_k6');
  const manifest = JSON.parse(readFileSync(new URL('../public/audio/manifest-musik-varrowmouth.json', import.meta.url), 'utf8'));
  assert.ok(manifest.tracks.abspann_k6 && manifest.zuordnung.ereignisse.abspann_k6);
});

test('Abspann: englisches Wörterbuch ist aktuell, Mitwirkende vollständig', () => {
  const en = JSON.parse(readFileSync(new URL('../src/i18n/en/abspann.json', import.meta.url), 'utf8'));
  assert.deepEqual(en, abspannWoerterbuch(RIVALEN));
  for (const pid of Object.keys(RIVALEN)) assert.ok(Object.keys(en).some((k) => k.includes(RIVALEN[pid].name2)), pid);
  const namen = CREDITS.flatMap(([, n]) => n.map((x) => x[0])).join(' ');
  for (const wer of ['Seb', 'Würfelduell', 'Claude', 'Codex', 'Grok', 'Phaser 3', 'Pixelify Sans']) assert.ok(namen.includes(wer), wer);
});
