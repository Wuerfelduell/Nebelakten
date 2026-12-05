import test from 'node:test';
import assert from 'node:assert/strict';
import { play, party, PROFILE } from '../tools/sim/kettlegate.mjs';

// Die Kettlegate-Simulation (tools/sim/kettlegate.mjs) läuft mit der echten Kampflogik: hier nur, dass sie durchläuft.
test('Kettlegate-Sim: Starling mit zweiter Phase, allein und zu zweit', () => {
  const kit = { weapon: ['zirkel_ritualdolch', 'zirkel_bannglocke'], gear: ['mantel_leder'], arts: ['richterhammer'], items: { tonikum: 10 } };
  for (const pids of [['eisen'], ['maske', 'sq_moor']]) {
    const stats = { def: { dodge: 0, parry: 0, miss: 0 }, skills: {}, items: {}, log: [] };
    const r = play(party(pids, 7, kit), 'starling_fight', PROFILE.geuebt, 1, stats);
    assert.ok(['won', 'lost'].includes(r.outcome), r.outcome);
    if (r.won) assert.ok(stats.log.some((l) => l.includes('starling_stern')), 'zweite Phase gespielt');
    assert.ok(stats.def.dodge + stats.def.parry + stats.def.miss > 0);
  }
});
