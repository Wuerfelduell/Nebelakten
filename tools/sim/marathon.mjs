// Bot spielt den Kampf-Marathon (Testmodus, core/TestMarathon.js) mit genau denselben Stationen und Sets wie im Spiel:
// gleiche Liste (Pfad, Elite an/aus), gleiche Sequenz, Ausrüstung und Heilmittel je Kampf (testMarathonVorbereiten).
// Gekämpft wird mit der Kettlegate-Simulation (tools/sim/kettlegate.mjs: echte Spiellogik, nachgebauter Mensch
// mit Profil „normal“ oder „geübt“, Folgephasen inklusive, Pfadgestalt einmal je Kampf höchstens 4 Runden, PR #119).
//
// node tools/sim/marathon.mjs --pfad laterne [--pfad2 eisen] [--elite] [--profil normal,geuebt] [--seeds 8]
//   [--kapitel 1,2] [--von 1 --bis 120] [--gestalt bosse|immer|nie] [--grad normal] [--json out.json] [--log out.txt]
// Ausgabe: je Kampf Siegquote, Ø Runden (Siege), Ø Restleben (Siege); --log schreibt Zeilen im Format des Spiel-Logs (Seed 1).
// Vergleich mit Sebs Log: node tools/sim/marathon_vergleich.mjs seb.txt out.json --md vergleich.md
import { writeFileSync } from 'node:fs';
import { GameState } from '../../src/core/GameState.js';
import { marathonListe, marathonLogZeile } from '../../src/core/TestMarathon.js';
import { OPT, PROFILE, play } from './kettlegate.mjs';
import { loadContent } from '../../tests/helpers.js';

const content = loadContent();
const arg = (k, d = null) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };

const GESTALT_RAENGE = new Set(['Boss', 'Kapitelboss', 'Zwischenboss', 'Rivale', 'Elite']);

/** Ein Kampf des Marathons: frischer Spielstand im Testmodus, Station vorbereitet wie im Spiel, dann die Simulation. */
export function marathonKampf(e, { pfade, profil = 'normal', seed = 1, gestalt = 'bosse', grad = 'normal' }) {
  const s = new GameState(content);
  s.setGrad?.(grad);
  s.startTestmodus();
  if (pfade[2]) s.addP2();
  s.testMarathonVorbereiten(e, pfade);
  const spieler = pfade[2] ? [1, 2] : [1];
  // Pfadgestalt (ab Seq 4): bei Bossen (oder immer) zu Kampfbeginn annehmen; im Kampf gilt die neue Regel (einmal, 4 Runden)
  if (gestalt === 'immer' || (gestalt === 'bosse' && GESTALT_RAENGE.has(e.rang))) for (const p of spieler) s.withPlayer(p, () => { if (!s.formBlock?.()) s.toggleForm(); }, { quiet: true });
  const stats = { def: { dodge: 0, parry: 0, miss: 0 }, skills: {}, items: {} };
  const r = play(s, e.id, PROFILE[profil], seed, stats);
  const rest = s.letzterKampf?.rest ?? null;
  const ausgang = r.outcome === 'timeout' || r.outcome === 'chain' ? 'lost' : r.outcome;
  return { ausgang, runden: r.rounds, rest, restAnteil: rest ? Math.min(...rest.map((x) => x.hp / x.max)) : null, treffer: stats.def.miss };
}

/** Alle Kämpfe mit mehreren Startwerten. Ergebnis je Kampf: { nr, id, name, kapitel, seq, rang, je Profil { sieg, runden, rest } }. */
export function marathonBot({ pfade, elite = false, profile = ['normal'], seeds = [1, 2, 3, 4, 5, 6, 7, 8], filter = () => true, gestalt = 'bosse', grad = 'normal', onKampf = null }) {
  OPT.weak = false; // Schwachstellen kennt im Marathon niemand aus Ermittlungen
  OPT.grad = grad;
  const liste = marathonListe(content, { pfad: pfade[1], elite }).filter(filter);
  const out = [];
  for (const e of liste) {
    const zeile = { nr: e.nr, id: e.id, name: e.name, kapitel: e.kapitel, seq: e.seq, rang: e.rang, profile: {} };
    for (const profil of profile) {
      const runs = seeds.map((seed) => { try { return marathonKampf(e, { pfade, profil, seed, gestalt, grad }); } catch (err) { return { fehler: String(err?.message ?? err).slice(0, 120) }; } });
      const ok = runs.filter((x) => !x.fehler);
      const siege = ok.filter((x) => x.ausgang === 'won');
      const avg = (xs, f) => (xs.length ? xs.reduce((a, x) => a + f(x), 0) / xs.length : null);
      zeile.profile[profil] = {
        sieg: ok.length ? siege.length / ok.length : null, runden: avg(siege, (x) => x.runden), rest: avg(siege, (x) => x.restAnteil ?? 0),
        treffer: avg(ok, (x) => x.treffer), fehler: runs.find((x) => x.fehler)?.fehler ?? null,
        beispiel: ok[0] ? { ausgang: ok[0].ausgang, runden: ok[0].runden, rest: ok[0].rest } : null,
      };
    }
    out.push(zeile);
    onKampf?.(zeile);
  }
  return out;
}

const pct = (x) => (x == null ? '–' : `${Math.round(x * 100)} %`);

const main = () => {
  const pfade = { 1: arg('--pfad', 'laterne'), 2: arg('--pfad2') };
  const profile = arg('--profil', 'normal,geuebt').split(',');
  const seeds = Array.from({ length: +arg('--seeds', 8) }, (_, i) => i + 1);
  const kap = arg('--kapitel')?.split(',').map(Number);
  const von = +arg('--von', 1);
  const bis = +arg('--bis', 1e9);
  const elite = process.argv.includes('--elite');
  const gestalt = arg('--gestalt', 'bosse');
  const grad = arg('--grad', 'normal');
  const t0 = Date.now();
  const res = marathonBot({
    pfade, elite, profile, seeds, gestalt, grad,
    filter: (e) => (!kap || kap.includes(e.kapitel)) && e.nr >= von && e.nr <= bis,
    onKampf: (z) => console.log(`#${z.nr} K${z.kapitel} S${z.seq} ${z.id}\t${profile.map((p) => { const x = z.profile[p]; return x.fehler ? `${p}: FEHLER ${x.fehler}` : `${p}: ${pct(x.sieg)} Sieg, ${x.runden?.toFixed(1) ?? '–'} Runden, Rest ${pct(x.rest)}`; }).join(' | ')}`),
  });
  console.error(`${res.length} Kämpfe × ${profile.length} Profile × ${seeds.length} Startwerte in ${Math.round((Date.now() - t0) / 1000)} s`);
  const meta = { pfade, elite, profile, seeds: seeds.length, gestalt, grad, zeit: new Date().toISOString() };
  if (arg('--json')) writeFileSync(arg('--json'), JSON.stringify({ meta, kaempfe: res }, null, 1));
  if (arg('--log')) {
    const p = profile[0];
    writeFileSync(arg('--log'), res.map((z) => marathonLogZeile({ ...z, ...(z.profile[p].beispiel ?? { ausgang: 'fehler' }) })).join('\n') + '\n');
  }
};

if (import.meta.url === `file://${process.argv[1]}`) main();
