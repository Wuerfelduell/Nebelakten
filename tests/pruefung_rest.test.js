// Restliche OA/OB-Punkte (16.12., Seb „Ja, alles bauen“): Pflichtentscheidungen in Varrowmouth als Schritte,
// Abspann bleibt wie beim Ende, geräumte Schlickgassen leer, Briarholt-Bosse in Abschnitten, Heiligen-Pfeil,
// Felix/Greavesend nur an einem Ort.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { abspannZuZweit } from '../src/core/Abspann.js';
import { questTarget } from '../src/core/Guide.js';
import { loadContent } from './helpers.js';

const c = loadContent();
const neu = (flags = []) => { const s = new GameState(c); for (const f of flags) s.flags.add(f); return s; };

test('OB S3: die vier Pflichtentscheidungen stehen als Schritte im Varrowmouth-Auftrag', () => {
  const steps = Object.values(c.quests).filter((q) => q.case === 'kapitel6').flatMap((q) => q.steps ?? []);
  for (const f of ['k6_nell_gerettet', 'k6_vertrauen_gewaehlt', 'k6_glocke_vorbereitet', 'k6_nell_gefragt'])
    assert.ok(steps.some((s) => JSON.stringify(s.done).includes(`"${f}"`)), f);
});

test('OB S9: der Abspann bleibt so, wie er beim Ende war', () => {
  const s = neu(['abspann_allein']);
  s.hasP2 = () => true; s.p2 = {};
  assert.equal(abspannZuZweit(s), false);
  const z = neu(['abspann_zu_zweit']);
  z.p2 = {};
  assert.equal(abspannZuZweit(z), true);
});

test('OB S1: Silas verweist auf die Seilbahn, solange sie offen ist; Schritt nennt keine „Gefallenen“ mehr', () => {
  const steps = c.quests.k6_aufstieg2?.steps ?? Object.values(c.quests).find((q) => q.case === 'kapitel6_aufstieg2').steps;
  assert.ok(steps.some((s) => /^Sammle \d+ Bürgschaften in Calderwick$/.test(s.text)));
  assert.ok(Object.values(c.dialogues).some((d) => d?.nodes?.k6_buerge_zu));
});

test('OB S6: nach dem Räumen stehen Mutter und Nell nicht mehr in den Schlickgassen, sondern oben', () => {
  const npcs = (m) => (c.maps[m].npcs ?? []).filter((n) => ['vmn_mutter', 'vmn_nell_quarrie'].includes(n.id));
  const vorher = npcs('vm_schlickgassen').flatMap((n) => n.visible_if?.requires_flags ?? []);
  const s = neu([...vorher, 'k6_v_raeumen']);
  assert.ok(neu(vorher).meets(npcs('vm_schlickgassen')[0].visible_if));
  assert.ok(npcs('vm_schlickgassen').every((n) => !s.meets(n.visible_if)));
  assert.ok(npcs('vm_oberstrasse').some((n) => s.meets(n.visible_if)));
});

test('OA S6: Briarholts Bosse kämpfen in Abschnitten, der nächste erst mit offenem Ventil', () => {
  for (const [akte, boss, ventil] of [['bha_glasgaertner', 'vg_bh_boss_glasgaertner', 'bha_ventil_palm_offen'],
    ['bha_bluetenmund', 'vg_bh_boss_mutterwurzel', 'bha_ventil_wurzel_offen']]) {
    const d = c.dialogues[akte];
    const ch = d.nodes[d.start].choices.find((x) => Array.isArray(x.next));
    assert.ok(ch, akte);
    const ziel = (s) => ch.next.find((n) => s.meets(n))?.node;
    assert.equal(ziel(neu()), `${akte}_kampf`);
    assert.equal(ziel(neu([`${boss}_phase1_done`])), `${akte}_warm`);
    assert.equal(ziel(neu([`${boss}_phase1_done`, ventil])), `${akte}_kampf2`);
    assert.equal(neu([`${boss}_geloest`]).meets(ch), false);
  }
  assert.match(c.encounters.vg_bh_boss_glasgaertner.win_text, /erste Abschnitt/);
});

test('OB L11: der Heiligen-Schritt zeigt nach dem ersten Sieg auf den nächsten offenen Heiligen', () => {
  const q = Object.entries(c.quests).find(([, x]) => x.case === 'kapitel6_aufstieg2');
  const step = q[1].steps.find((s) => /Heiligen der Höfe/.test(s.text));
  const erster = step.target.id;
  const s = neu();
  s.quests[q[0]] = 'active';
  for (const x of q[1].steps) { if (x === step) break; for (const f of x.done?.requires_flags ?? []) s.flags.add(f); for (const f of x.done?.requires_n_flags?.of ?? []) s.flags.add(f); if (x.done?.requires_alle_flag) s.flags.add(`${x.done.requires_alle_flag}_p1`); }
  s.pathway = { id: 'laterne', seq: 3, digestion: 0 };
  s.flags.add(`won_${erster}`);
  const t = questTarget(s, q[0]);
  assert.ok(t, 'Ziel');
  assert.equal(t.step, step.text);
  assert.notEqual(t.id, erster);
  assert.ok((c.maps[t.map].roamers ?? []).some((r) => r.encounter === t.id), t.id);
});

test('OA L11: Felix und Greavesend stehen nie an zwei Orten zugleich', () => {
  for (const flags of [['k5_arrived'], ['k5_arrived', 'bha_akt1_done'], ['k5_arrived', 'bha_akt1_done', 'bha_akt2_done'], ['k5_arrived', 'bha_akt1_done', 'bha_akt2_done', 'bha_akt4_done']]) {
    const s = neu(flags);
    for (const id of ['bh_felix_fencrest', 'bh_greavesend']) {
      const orte = Object.entries(c.maps).filter(([m]) => !m.endsWith('__warm') && m.startsWith('bh_'))
        .filter(([, m]) => (m.npcs ?? []).some((n) => n.id === id && s.meets(n.visible_if))).map(([m]) => m);
      assert.ok(orte.length <= 1, `${id} ${flags.at(-1)}: ${orte}`);
    }
  }
});
