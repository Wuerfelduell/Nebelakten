// Ilse Brandt (K2-Ende) auf Seq 5 mit dem Testset „K2-Ende Wexmoor“ (Ossuarklinge, Ledermantel, Helm, Richterhammer + Spiegel, 10 Tonikum).
// node tools/sim/brandt.mjs [--seeds 12] [--kampf wx_brandt_rein,leuchtfeuer] [--seq 5]
import { play, party, PROFILE, OPT } from './kettlegate.mjs';
import { loadContent } from '../../tests/helpers.js';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const content = loadContent();
const KIT = { weapon: ['ossuarklinge'], gear: ['mantel_leder', 'hut_helm'], arts: ['richterhammer', 'rahmenloser_spiegel'], items: { tonikum: 10 } };
const seq = +arg('--seq', 5);
OPT.weak = arg('--schwachstelle', 'ja') !== 'nein'; // Schwachstelle (2 von 5 Ermittlungs-Hinweisen) kennt fast jeder, der Akt V erreicht
const seeds = Array.from({ length: +arg('--seeds', 12) }, (_, i) => i + 1);
const kaempfe = arg('--kampf', 'leuchtfeuer,wx_brandt_rein').split(',');
const pfade = arg('--pfad')?.split(',') ?? Object.keys(content.pathways);

// Probewerte ohne Datenänderung: --hp 1400 --dm 1.5 --duo 2 (Leben, Schadensfaktor, Koop-Aufschlag aller drei Fassungen)
const PROBE = { hp: arg('--hp'), dmg_mult: arg('--dm'), duo_hp_mult: arg('--duo') };
let geprobt = false;
function probe(s) {
  if (geprobt) return;
  geprobt = true;
  for (const id of ['wx_brandt_rein', 'wx_brandt_moor', 'wx_brandt_meister']) for (const [k, v] of Object.entries(PROBE)) if (v) s.content.encounters[id][k] = +v;
}

export function lauf(enc, pids, P) {
  let won = 0; let rounds = 0;
  for (const sd of seeds) {
    const s = party(pids, seq, KIT);
    probe(s);
    const stats = { def: { dodge: 0, parry: 0, miss: 0 }, skills: {}, items: {}, log: [] };
    const r = play(s, enc, P, sd, stats, { chain: true });
    if (r.won) { won += 1; rounds += r.rounds; }
  }
  return { win: won / seeds.length, rounds: won ? rounds / won : null };
}
const fmt = (p, r) => `${p} ${Math.round(r.win * 100)}%${r.rounds ? `/${r.rounds.toFixed(1)}R` : ''}`;
for (const enc of kaempfe) {
  console.log(`\n${enc} (hp ${content.encounters[enc].hp}) · Seq ${seq}`);
  for (const [name, P] of [['normal', PROFILE.normal], ['geuebt', PROFILE.geuebt]]) {
    console.log(`  solo ${name}: ` + pfade.map((p) => fmt(p, lauf(enc, [p], P))).join('  '));
  }
  if (!process.argv.includes('--nur-solo')) console.log('  koop normal (gleicher Pfad): ' + pfade.map((p) => fmt(p, lauf(enc, [p, p], PROFILE.normal))).join('  '));
}
