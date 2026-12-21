// Funde aus den Codex-Berichten PP (Enden-Matrix) und PO (Neulinge K2/K3), 21.12.2026
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { aktuellesZiel } from '../src/core/Guide.js';
import { zeitungEcho } from '../src/data/zeitungEcho.js';
import { EG_DATEN } from '../src/data/einwohnerGeplauder.js';
import { woher } from '../src/data/aufstiegHinweise.js';
import { kernzutat } from '../src/data/seqHoch.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const satz = (de) => EG_DATEN.SAETZE.kettlegate.find((e) => e.text[0].startsWith(de));

test('PP S2/M5/M6: Gerede über Uhr, Schatten und Kinder nur beim guten Ausgang', () => {
  assert.ok(satz('Die Uhr am Nordtor').if.requires_flags.includes('voices_returned'));
  assert.ok(satz('Die Ashcombes').if.requires_flags.includes('shadows_returned'));
  assert.ok(satz('Die Kinder von St. Brigid').if.requires_flags.includes('wren_arrested'));
  const g = EG_DATEN.GESPRAECHE.kettlegate.find((e) => e.zeilen[0][0].startsWith('Die Kinder im Waisenhaus'));
  assert.ok(g.if.requires_flags.includes('wren_arrested'));
});

test('PP S1/S3/M4: Zeitungen passen zum tatsächlichen Ausgang', () => {
  const z = zeitungEcho();
  const s = new GameState(content);
  for (const f of ['won_leuchtfeuer', 'k2_end_rein']) s.flags.add(f);
  assert.equal(s.meets(z.find((m) => m.id === 'ze_boss_leuchtfeuer')), false, 'rein: Turm brennt mit Öl');
  assert.equal(s.meets(z.find((m) => m.id === 'ze_k2_rein')), true);
  const wx = z.filter((m) => m.id.startsWith('ze_ankunft_wexmoor_beruehmt'));
  const t = new GameState(content);
  for (const f of ['kapitel1_done', 'hg_in_wexmoor', 'starling_k1_niederlage']) t.flags.add(f);
  t.honor = 60;
  const passend = wx.filter((m) => t.meets(m));
  assert.equal(passend.length, 1);
  assert.doesNotMatch(passend[0].text, /zu Fall brachte/);
  const ds = z.filter((m) => m.id.startsWith('ze_ankunft_dunscar_beruehmt'));
  const u = new GameState(content);
  for (const f of ['kapitel2_done', 'hg_in_dunscar', 'k2_end_lichtmeister']) u.flags.add(f);
  u.honor = 60;
  const d = ds.filter((m) => u.meets(m));
  assert.equal(d.length, 1);
  assert.doesNotMatch(d[0].text, /Moor zum Schweigen/);
});

test('PO D1: Vor Calderwick zeigt die Liste auch für den Nachbarkern nach Dunscar', () => {
  const nachbar = kernzutat('waage', 4);
  assert.doesNotMatch(woher(content, 'eisen', nachbar, { frueh: true }), /Stellvertretung/);
  assert.match(woher(content, 'eisen', nachbar, { frueh: false }), /Stellvertretung/);
});

test('PO D2: Gruppenschritt „alle Halbgott“ zeigt aufs Notizbuch, nicht auf die freiwillige Zugakte', () => {
  const s = new GameState(content);
  s.flags.add('k3_arrived');
  s.quests.k3_rache = 'active';
  s.tracked = 'k3_rache';
  const step = content.quests.k3_rache.steps.find((x) => x.done?.requires_alle_seq);
  assert.ok(step);
  s.meets = ((orig) => (b) => (b === step.done ? false : b?.requires_seq ? true : orig.call(s, b)))(s.meets);
  const z = aktuellesZiel(s);
  assert.ok(z?.notebook, JSON.stringify(z));
});
