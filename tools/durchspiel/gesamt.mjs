// Ganze Hauptgeschichte in Node durchspielen (ohne Browser), mit verschiedenen Startwerten = verschiedenen Entscheidungen.
// node tools/durchspiel/gesamt.mjs [--seeds 1,2,3] [--pfad eisen] [--koop] [--log] [--bis kapitel3_done]
import { GameState } from '../../src/core/GameState.js';
import { loadContent } from '../../tests/helpers.js';
import { durchspielen } from './bot.mjs';

let CONTENT;
export const content = () => (CONTENT ??= loadContent());

/** Neues Spiel wie im Hauptmenü, Holt-Training schon erledigt (das prüft der Rauchtest im Browser). */
export function neuesSpiel({ koop = false } = {}) {
  const s = new GameState(content());
  s.reset?.();
  s.setGrad?.('normal');
  if (koop) s.addP2();
  for (const f of ['training_done', 'training_nach']) s.flags.add(f);
  return s;
}

export function lauf({ seed = 1, pfad = 'eisen', koop = false, bis = 'kapitel7_done', log = false } = {}) {
  const s = neuesSpiel({ koop });
  return durchspielen(s, { seed, pfad, bis, log: log ? (m) => console.log(`  [${seed} ${pfad}${koop ? ' koop' : ''}] ${m}`) : null }).bericht;
}

export function druck(r, ms) {
  console.log(`${r.fertig ? 'OK ' : 'XX '} Startwert ${r.seed}, ${r.pfad}${r.koop ? ' (Koop)' : ''}: ${r.erreicht.join(' > ') || '–'} · ${r.runden} Runden, ${r.knoten} Knoten, ${r.karten} Karten, ${r.entscheidungen} Entscheidungen, ${r.kaempfe} Kämpfe${ms ? `, ${Math.round(ms / 1000)} s` : ''}`);
  console.log(`     Enden: ${Object.entries(r.enden).map(([k, v]) => `${k}=${v}`).join(', ') || '–'}`);
  for (const a of r.aufstiege) console.log(`     Aufstieg Seq ${a.seq} nach ${a.bei} (${a.karte})`);
  for (const a of r.notaufstiege) console.log(`     Notaufstieg auf Seq ${a.seq} nach ${a.bei}, weil verloren: ${a.verloren.join(', ')} (Balance-Hinweis)`);
  if (r.sackgasse) {
    console.log(`     SACKGASSE vor ${r.sackgasse.bei} in ${r.sackgasse.karte} (Seq ${r.sackgasse.seq}, Runde ${r.sackgasse.runde})`);
    if (r.sackgasse.kampfHuerde.length) console.log(`       wohl Kampfhürde (Balance-Hinweis): verloren gegen ${r.sackgasse.kampfHuerde.join(', ')}`);
    for (const h of r.sackgasse.haengend) console.log(`       hängt: ${h}`);
    for (const v of r.sackgasse.verloren) console.log(`       nie gewonnen: ${v}`);
  }
  for (const a of r.abstuerze) console.log(`     ABSTURZ ${a.msg}\n       ${a.stack.split('\n').slice(1, 4).join('\n       ')}`);
  for (const f of r.fehler) console.log(`     Fehler: ${f}`);
  for (const t of r.texte) console.log(`     Text: ${t}`);
}

if (process.argv[1]?.endsWith('gesamt.mjs')) {
  const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
  const seeds = (arg('--seeds') ?? '1').split(',').map(Number);
  const pfade = (arg('--pfad') ?? 'eisen').split(',');
  let schlecht = 0;
  for (const pfad of pfade) for (const seed of seeds) {
    const t0 = Date.now();
    const r = lauf({ seed, pfad, koop: process.argv.includes('--koop'), bis: arg('--bis') ?? 'kapitel7_done', log: process.argv.includes('--log') });
    druck(r, Date.now() - t0);
    if (!r.fertig || r.abstuerze.length || r.fehler.length) schlecht++;
  }
  process.exit(schlecht ? 1 : 0);
}
