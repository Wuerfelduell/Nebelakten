// Sweep: Heilung bei der Verwandlung je Boss (Seb 14.12.). Anteil 0 = alte Regel (keine Heilung), 1 = volles Leben.
// Aufruf: node tools/balance/verwandlung-heilung.mjs [kapitel...] [--seeds N] [--anteile 0,0.65,0.8,1,v]
// „v“ = die eingestellten Werte aus kampfWerte VERWANDLUNG_HEIL (der Vorschlag).
// Kämpft mit den hu-szenarien-Teams (10 Pfade + 5 Paare) inkl. Folgekämpfen (on_win.combat).
import { teams } from './hu-szenarien.mjs';
import { fight } from './hu-kampf.mjs';
import { VERWANDLUNG_HEIL } from '../../src/core/kampfWerte.js';

const arg = process.argv.slice(2);
const opt = (k, d) => { const i = arg.indexOf(k); return i >= 0 ? arg[i + 1] : d; };
const seeds = Number(opt('--seeds', 2));
const anteile = opt('--anteile', '0,0.65,0.8,1,v').split(',').map(a => a === 'v' ? a : Number(a));
const kap = arg.filter((a, i) => /^\d$/.test(a) && !arg[i - 1]?.startsWith('--')).map(Number);
const vorschlag = VERWANDLUNG_HEIL.slice();

// [Kampf (Start der Kette), Kapitel, Seq, heilende Gegner darin]
export const FAELLE = [
  ['miss_wren', 1, 8], ['miriam', 1, 8], ['dreizehnter_gast', 1, 8], ['rost_vater', 1, 8],
  ['leuchtfeuer', 2, 5], ['wx_brandt_rein', 2, 5], ['wx_brandt_moor', 2, 5], ['wx_brandt_meister', 2, 5],
  ['enemy_sk_asche_haupt', 2, 5], ['enemy_sk_flut_haupt', 2, 5], ['enemy_sk_chor_haupt', 2, 5],
  ['auf_schaffner', 3, 4], ['ds_starling', 3, 4], ['sg_schlackenvorhauer', 3, 4], ['sg_schlackenbraut', 3, 4], ['dan_hueter_boss', 3, 4],
  ['rivale_eisen_4', 3, 4], ['rivale_laterne_4', 3, 4],
  ['k4s_wetherby', 4, 3], ['rivale_eisen_3', 4, 3], ['k5s_sammler', 5, 3],
  ['k6_schaffner2', 6, 2], ['hs2_engel_1', 6, 2], ['hs2_engel_3', 6, 2], ['hs2_starling', 6, 2], ['s1b_eisen', 6, 2], ['s1b_laterne', 6, 2], ['rivale_eisen_2', 6, 2],
  ['wrackmutter', 7, 2], ['leuchtfeuerwaechter', 7, 2], ['pegelherrin', 7, 2], ['ismay_koenigin', 7, 1],
];

const zeilen = [];
for (const [id, k, seq] of FAELLE) {
  if (kap.length && !kap.includes(k)) continue;
  const z = { id, k, seq };
  for (const a of anteile) {
    VERWANDLUNG_HEIL.length = 0; VERWANDLUNG_HEIL.push(...(a === 'v' ? vorschlag : [[/./, a]]));
    let won = 0, runden = 0, n = 0;
    for (const t of teams) for (let s = 1; s <= seeds; s++) {
      const r = fight(t, seq, k, id, s);
      n++; runden += r.rounds; if (r.outcome === 'won') won++;
    }
    z[a] = `${won}/${n} (${(runden / n).toFixed(1)})`;
  }
  zeilen.push(z);
  console.log(`K${k} ${id} Seq${seq}: ` + anteile.map(a => `${a}: ${z[a]}`).join(' | '));
}
