// Speichern + Laden mitten im Durchspiel: Der Durchspiel-Bot spielt die Hauptgeschichte, und alle N Runden wird der Stand
// wie im Spiel gespeichert (serialize → JSON-Text), in einen frischen GameState geladen und der Bot spielt mit DIESEM
// geladenen Stand weiter. Gemeldet wird, wenn ein Stand nicht lädt, wenn beim Laden + erneuten Speichern etwas verloren geht
// (Feld, Listeneintrag, kleinere Zahl) oder wenn der Bot danach nicht mehr durchkommt.
//
// node tools/durchspiel/speichertest.mjs [--seeds 1,2] [--pfad eisen,laterne] [--koop] [--alle 3] [--bis kapitel7_done]
import { GameState } from '../../src/core/GameState.js';
import { neuerBot, vorbereiten, schritt, bericht, KAPITEL } from './bot.mjs';
import { content, neuesSpiel, druck } from './gesamt.mjs';

const ohneStempel = (d) => { const { savedAt, ...rest } = d; return rest; };

// Gewollte Umbauten beim Laden (siehe GameState.load): „neu“-Marken verbrauchter Gegenstände, Stadt-Merker hg_in_<stadt>,
// Saison-Merker, leere seq4-Angaben und die Unruhe-Obergrenze beim Laden. Alles andere, was beim Laden verschwindet, ist ein Fund.
const GEWOLLT = [/^(p2\.)?invNeu\.got\./, /^flags: hg_in_/, /^flags: fs_saison_stand_/, /seq4: \{\} → undefined$/,
  /^(p2\.)?unruhe: (99\.\d+|100) → 99$/]; // Laden setzt Unruhe absichtlich höchstens auf 99 (kein Kontrollverlust direkt nach dem Laden)

/** Was beim Laden verloren geht: Schlüssel, die fehlen, Listeneinträge, die fehlen, oder Zahlen, die kleiner werden. */
function verluste(a, b, pfad = '', aus = []) {
  if (aus.length >= 12 || JSON.stringify(a) === JSON.stringify(b)) return aus;
  const merke = (t) => { if (!GEWOLLT.some((g) => g.test(t))) aus.push(t); };
  if (Array.isArray(a) && a.every((x) => typeof x === 'string')) {
    const bb = new Set(Array.isArray(b) ? b : []);
    for (const x of a) if (!bb.has(x)) merke(`${pfad}: ${x}`);
  } else if (a && typeof a === 'object' && !Array.isArray(a)) {
    if (!b || typeof b !== 'object') merke(`${pfad}: ${JSON.stringify(a).slice(0, 100)} → ${JSON.stringify(b)}`);
    else for (const k of Object.keys(a)) verluste(a[k], b[k], pfad ? `${pfad}.${k}` : k, aus);
  } else if (b === undefined || (typeof a === 'number' && typeof b === 'number' && b < a - 1e-6) || (typeof a !== 'number' && typeof a !== typeof b)) {
    merke(`${pfad}: ${JSON.stringify(a)?.slice(0, 100)} → ${JSON.stringify(b)?.slice(0, 100)}`);
  }
  return aus;
}

export function speicherLauf({ seed = 1, pfad = 'eisen', koop = false, alle = 3, bis = 'kapitel7_done' } = {}) {
  const ctx = neuerBot(neuesSpiel({ koop }), { seed, pfad, bis });
  const funde = [];
  let ladungen = 0;
  vorbereiten(ctx);
  while (schritt(ctx)) {
    if (ctx.runde % alle) continue;
    const s = ctx.s;
    s.tick?.(0); // wie die Weltszene vor jedem Speichern: zeitgesteuerte Auslöser sind schon gelaufen
    const pos = s.position ?? null;
    const text = JSON.stringify(s.serialize(pos));
    const daten = JSON.parse(text);
    const neu = new GameState(content());
    let ok = false;
    try { ok = neu.load(JSON.parse(text)); } catch (e) { funde.push(`Runde ${ctx.runde} (${s.map}): load() wirft: ${e?.message ?? e}`); continue; }
    if (!ok) { funde.push(`Runde ${ctx.runde} (${s.map}): load() lehnt den Stand ab`); continue; }
    ladungen++;
    const wieder = JSON.parse(JSON.stringify(neu.serialize(pos)));
    const diff = verluste(ohneStempel(daten), ohneStempel(wieder));
    if (diff.length) funde.push(`Runde ${ctx.runde} (${s.map}, ${ctx.stand()}): beim Laden verloren ${diff.join(' | ')}`);
    // Mit dem geladenen Stand weiterspielen, wie nach „Fortsetzen“
    neu.kprotSink = s.kprotSink;
    ctx.s = neu;
    ctx.stand = () => KAPITEL.filter((k) => neu.flags.has(k.flag)).map((k) => k.name).pop() ?? 'K1-Anfang';
  }
  return { bericht: bericht(ctx), funde, ladungen };
}

if (process.argv[1]?.endsWith('speichertest.mjs')) {
  const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
  const seeds = (arg('--seeds') ?? '1').split(',').map(Number);
  const pfade = (arg('--pfad') ?? 'eisen').split(',');
  const alle = Number(arg('--alle') ?? 3);
  let schlecht = 0;
  for (const pfad of pfade) for (const seed of seeds) {
    const t0 = Date.now();
    const { bericht: r, funde, ladungen } = speicherLauf({ seed, pfad, koop: process.argv.includes('--koop'), alle, bis: arg('--bis') ?? 'kapitel7_done' });
    druck(r, Date.now() - t0);
    console.log(`     Gespeichert und neu geladen: ${ladungen}×, Speicherfunde: ${funde.length}`);
    for (const f of [...new Set(funde)].slice(0, 30)) console.log(`     SPEICHER ${f}`);
    if (!r.fertig || r.abstuerze.length || r.fehler.length || funde.length) schlecht++;
  }
  process.exit(schlecht ? 1 : 0);
}
