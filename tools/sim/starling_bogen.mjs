// Starlings Bogen (Seb 2026-11-30): Sind die Starling-Kämpfe „machbar, aber fast unmöglich“?
// node tools/sim/starling_bogen.mjs [--kampf starling_stern|ds_starling|ds_starling_gestalt] [--seeds 20]
// Profile: perfekt (jede Parade sitzt), geuebt (wie die Kettlegate-Sim). Ausgabe je Pfad: Siegquote, Runden, wie weit sein Leben fiel.
import { play, party, PROFILE } from './kettlegate.mjs';
import { loadContent } from '../../tests/helpers.js';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const content = loadContent();
export const PERFEKT = { name: 'Perfekt', sdDef: 0, sdAtk: 0, parry: 1, read: 1, healAt: 0.45, plan: true, sloppy: 0, nerveReserve: 15 };
const KIT = {
  7: { weapon: ['zirkel_ritualdolch', 'zirkel_bannglocke'], gear: ['mantel_leder'], arts: ['richterhammer'], items: { tonikum: 10 } },
  4: { weapon: ['zirkel_ritualdolch', 'zirkel_bannglocke'], gear: ['mantel_leder'], arts: ['richterhammer'], items: { tonikum: 10 } },
};
const SEQ = { starling_stern: 7, ds_starling: 4, ds_starling_gestalt: 4 };

export function lauf(enc, pids, profil, seeds) {
  const seq = SEQ[enc];
  let won = 0; let rounds = 0; let rest = 0;
  for (const sd of seeds) {
    const s = party(pids, seq, KIT[seq]);
    const stats = { def: { dodge: 0, parry: 0, miss: 0 }, skills: {}, items: {}, log: [] };
    const r = play(s, enc, profil, sd, stats, { chain: false });
    if (r.won) { won += 1; rounds += r.rounds; }
    const m = stats.log.join('\n').match(/Leben (\d+)\/(\d+)/);
    rest += m ? +m[1] / +m[2] : 0;
  }
  return { win: won / seeds.length, rounds: won ? rounds / won : null };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const enc = arg('--kampf', 'starling_stern');
  const seeds = Array.from({ length: +arg('--seeds', 12) }, (_, i) => i + 1);
  const pfade = arg('--pfad')?.split(',') ?? Object.keys(content.pathways);
  for (const [name, P] of [['perfekt', PERFEKT], ['geuebt', PROFILE.geuebt]]) {
    const rows = pfade.map((p) => [p, lauf(enc, [p], P, seeds)]);
    console.log(`${enc} · ${name}: ` + rows.map(([p, r]) => `${p} ${Math.round(r.win * 100)}%${r.rounds ? `/${r.rounds.toFixed(0)}R` : ''}`).join('  '));
  }
}
