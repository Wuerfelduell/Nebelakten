// Seq 2 ausgeglichen (2026-11-29, tools/sim/spaet.mjs): Laterne, Faden und Uhr (auch Echo, Waage) verloren allein
// fast jeden Bosskampf ab Heiligenstadt. Engel-Eigenheit je Pfad gleicht das aus; Seq 1 bleibt nahezu unmöglich.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Combat } from '../src/core/Combat.js';
import { ENGEL_EIGENHEIT } from '../src/core/Pathways.js';
import { HOCH, HOCH_WAECHTER } from '../src/data/seqHoch.js';
import { party, play } from '../tools/sim/spaet.mjs';
import { loadContent } from './helpers.js';

const content = loadContent();
const siege = (pid, seq, enc, n = 4) => Array.from({ length: n }, (_, i) => play(party(pid, seq, 'cwz_gleishammer', false), enc, i + 1).won).filter(Boolean).length;

test('Engel-Eigenheit hängt an Seq 2 und gilt auf Seq 1 weiter, nicht auf Seq 3', () => {
  for (const [pid, list] of Object.entries(ENGEL_EIGENHEIT)) {
    for (const p of list) assert.ok(content.pathways[pid].seqs[2].passives.some((x) => x.text === p.text), `${pid}: ${p.text}`);
  }
  assert.ok(party('faden', 2, 'cwz_gleishammer').passive('skill_composure') < 0.6);
  assert.ok(party('faden', 1, 'cwz_gleishammer').passive('skill_composure') < 0.6);
  assert.equal(party('faden', 3, 'cwz_gleishammer').passive('skill_composure'), 1);
});

test('Seq 2 allein: Laterne, Faden und Uhr schlagen den Engel des Thrones meistens, auf Seq 3 nicht', () => {
  for (const pid of ['laterne', 'faden', 'sq_uhr']) {
    assert.ok(siege(pid, 2, 'hs2_engel_3') >= 3, `${pid} Seq 2`);
    assert.ok(siege(pid, 3, 'hs2_engel_3', 2) === 0, `${pid} Seq 3 bleibt chancenlos`);
  }
});

test('Seq-1-Wächter der Laterne: reines Licht, kein Okkult-Bonus; Engelswächter brutal', () => {
  const engel = HOCH.laterne[1].steps.find((s) => s.w === 'engel');
  assert.equal(engel.rules.profan, true);
  assert.ok(HOCH_WAECHTER.engel.scale.hp >= 24);
  const s = party('laterne', 2, 'cwz_gleishammer');
  assert.equal(s.startHoch().ok, true);
  Object.assign(s.hochState(), { step: HOCH.laterne[1].steps.indexOf(engel), n: 0, t: 0 });
  s.hochGuardian();
  const c = new Combat(s, HOCH_WAECHTER.engel.id('laterne'));
  assert.equal(c.rules.profan, true);
  assert.equal(c.enemy.occult, false);
});
