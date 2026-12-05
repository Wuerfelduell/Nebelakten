// Kampfprotokoll gegen Simulation (Seb 2026-11-29).
//
// Liest einen Export aus dem Spiel (Pausenmenü → Statistik → Kampfprotokoll → Exportieren), baut für jeden Kampf
// dieselbe Lage nach (Pfad, Sequenz, Verdauung, Gestalt, Waffe, Kleidung, Artefakte, Tränke, Leben, Begleiter,
// Wetter, Schwachstelle, Koop) und spielt ihn mit der Kettlegate-Simulation (tools/sim/kettlegate.mjs) nach:
//   - „Normal“ und „Geübt“: die Spielertypen der Sim
//   - „Du“: ein Spielertyp, dessen Abwehr- und Takt-Streuung so eingestellt ist, dass die Sim im Schnitt so oft
//     kassiert und so gut trifft wie du laut Protokoll (über alle verglichenen Kämpfe)
// Dann steht je Kampf echt gegen Sim: Ausgang, Runden, Schaden je Runde, kassierte Schläge, Tränke, Leben am Ende.
// Die Sim schreibt dafür selbst ein Protokoll (dasselbe Format), verglichen wird also Gleiches mit Gleichem.
//
// node tools/sim/protokoll_vergleich.mjs kampfprotokoll.json [--seeds 30] [--gegner miss_wren,felix_fight]
//   [--letzte 20] [--mit-test] [--kalibrieren gesamt|aus] [--json out.json] [--md bericht.md]
//
// Grenzen: Prüfungsregeln (Rituale, Seq-4/5-Prüfungen) hängen an Spielstand-Flags und werden nicht nachgebaut
// (Kampf wird markiert). Die Zugwahl der Sim ist eine Näherung (stärkster erwarteter Nutzen), nicht deine.
import { readFileSync, writeFileSync } from 'node:fs';
import { GameState } from '../../src/core/GameState.js';
import { QTE, judgeTiming } from '../../src/core/Combat.js';
import { WETTER } from '../../src/core/Wetter.js';
import { play, PROFILE, OPT } from './kettlegate.mjs';
import { loadContent, seeded } from '../../tests/helpers.js';

const content = loadContent();
const arg = (k, d = null) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };

/** Export-Datei (oder rohe Liste) → Kämpfe. */
export function kaempfeAus(text) {
  const d = typeof text === 'string' ? JSON.parse(text) : text;
  const list = Array.isArray(d) ? d : d?.kaempfe ?? d?.kampfprotokoll?.kaempfe; // auch ein Playtest-Paket (core/PlaytestModus.js)
  if (!Array.isArray(list)) throw new Error('Keine Kampfliste gefunden (erwartet: Export aus Pausenmenü → Statistik → Kampfprotokoll).');
  return list.filter((k) => k && k.gegner && k.spieler);
}

/** Lage eines Spielers aus dem Protokoll in den Spielstand übernehmen (im Kontext dieses Spielers). */
function lageSetzen(s, p) {
  const L = p.lage ?? {};
  s.pathway = L.pathway ? JSON.parse(JSON.stringify(L.pathway)) : null;
  s.inventory = { ...(L.inventory ?? {}) };
  s.weapon = L.weapon && s.inventory[L.weapon] ? L.weapon : null;
  s.gear = { ...(s.gear ?? {}), ...(L.gear ?? {}) };
  s.corrupted = { ...(L.corrupted ?? {}) };
  s.setAside = [...(L.setAside ?? [])];
  if (L.buffs !== undefined) s.buffs = JSON.parse(JSON.stringify(L.buffs));
  if (L.macken !== undefined) s.macken = JSON.parse(JSON.stringify(L.macken));
  s.unruhe = p.unruhe ?? 0;
  s.updateMaxHp();
  s.hp = Math.max(1, Math.min(s.maxHp, p.hp ?? s.maxHp));
  s.composure = Math.max(0, Math.min(s.maxComposure(), p.nerven ?? s.maxComposure()));
}

/** Spielstand mit der Lage eines Protokolleintrags. Der handelnde Spieler ist immer Kämpfer 1. */
export function lageAus(k) {
  const s = new GameState(content);
  const ps = Object.keys(k.spieler).map(Number).sort();
  if (k.ort && content.maps?.[k.ort]) s.map = k.ort;
  if (k.schwierigkeit) s.schwierigkeit = k.schwierigkeit; // Schwierigkeitsgrad wie im Spielstand
  lageSetzen(s, k.spieler[ps[0]]);
  if (k.koop && ps.length > 1) { s.addP2(); s.withPlayer(2, () => lageSetzen(s, k.spieler[ps[1]])); }
  // Wetter wie im Protokoll (statt der Uhr des neuen Spielstands)
  const w = k.wetter;
  s.kampfWetter = () => (w && (w.art || w.nebelnacht) ? { art: w.art ?? null, def: w.art ? WETTER[w.art] : null, nebelnacht: !!w.nebelnacht } : null);
  return s;
}

// ---------------------------------------------------------------------------------------------------------------
// Spielertyp „Du“

const gauss = (rng) => { let u = 0; while (u === 0) u = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng()); };

/** Anteil guter (oder besserer) Taktdrücke beim einfachen Angriff für eine Streuung sdAtk (wie kettlegate.mjs pressBar). */
function taktGut(sdAtk) {
  const r = seeded(7);
  const zone = { center: 0.5, meister: QTE.perfect * 0.2, perfect: QTE.perfect, good: QTE.good };
  let ok = 0;
  for (let i = 0; i < 3000; i++) if (judgeTiming(0.5 + (gauss(r) * sdAtk) / QTE.dur[1], zone) !== 'miss') ok += 1;
  return ok / 3000;
}

/** Messwerte aller Spieler über die Kämpfe: kassiert-Quote, Parier-Anteil, Takt-Anteil. */
export function messwerte(kaempfe) {
  const m = { schlaege: 0, kassiert: 0, parry: 0, dodge: 0, takt: 0, taktGut: 0 };
  for (const k of kaempfe) for (const p of Object.values(k.spieler)) {
    m.schlaege += p.schlaege ?? 0;
    m.kassiert += p.abwehr?.miss ?? 0;
    m.parry += p.abwehr?.parry ?? 0;
    m.dodge += p.abwehr?.dodge ?? 0;
    const t = p.takt ?? {};
    const n = (t.meister ?? 0) + (t.perfect ?? 0) + (t.good ?? 0) + (t.miss ?? 0);
    m.takt += n;
    m.taktGut += n - (t.miss ?? 0);
  }
  return {
    ...m,
    quoteKassiert: m.schlaege ? m.kassiert / m.schlaege : null,
    anteilParieren: m.parry + m.dodge ? m.parry / (m.parry + m.dodge) : null,
    quoteTakt: m.takt ? m.taktGut / m.takt : null,
  };
}

/** Ein Kampf in der Sim, mit Sim-Protokoll. */
function simKampf(k, P, seed) {
  const s = lageAus(k);
  const prot = [];
  s.kprotSink = (e) => prot.push(e);
  OPT.weak = !!k.schwachstelle;
  const stats = { def: { dodge: 0, parry: 0, miss: 0 }, skills: {}, items: {} };
  let r;
  try { r = play(s, k.gegner, P, seed, stats, { chain: false, pack: (k.gruppe ?? []).slice(1), waffenwahl: false }); } catch (e) { return { err: String(e.message ?? e) }; }
  return { ...r, stats, prot: prot[0] ?? null };
}

/** Streuungen so wählen, dass die Sim so oft kassiert wie gemessen (Abwehr) und so gut trifft (Takt). */
export function kalibrieren(kaempfe, mess, { seeds = 4, log = () => {} } = {}) {
  const base = { ...PROFILE.normal, name: 'Du' };
  if (mess.anteilParieren != null) base.parry = Math.min(0.9, Math.max(0.05, mess.anteilParieren));
  if (mess.quoteTakt != null) {
    let best = base.sdAtk; let diff = Infinity;
    for (let sd = 20; sd <= 220; sd += 5) { const d = Math.abs(taktGut(sd) - mess.quoteTakt); if (d < diff) { diff = d; best = sd; } }
    base.sdAtk = best;
  }
  if (mess.quoteKassiert == null || !kaempfe.length) return base;
  const probe = (sdDef) => {
    const P = { ...base, sdDef };
    let schl = 0; let kas = 0;
    for (const k of kaempfe) for (let i = 1; i <= seeds; i++) {
      const r = simKampf(k, P, 900 + i);
      if (r.err) continue;
      schl += r.stats.def.dodge + r.stats.def.parry + r.stats.def.miss;
      kas += r.stats.def.miss;
    }
    return schl ? kas / schl : null;
  };
  const kand = [35, 50, 65, 80, 100, 120, 145, 175, 210];
  const pts = kand.map((sd) => ({ sd, q: probe(sd) })).filter((p) => p.q != null);
  log(`Kalibrierung: gemessen ${(mess.quoteKassiert * 100).toFixed(0)} % kassiert; Sim ${pts.map((p) => `sd${p.sd}=${(p.q * 100).toFixed(0)}%`).join(' ')}`);
  // linear zwischen den Nachbarn mit der gemessenen Quote
  let sd = pts.at(-1)?.sd ?? base.sdDef;
  if (pts.length && mess.quoteKassiert <= pts[0].q) sd = pts[0].sd;
  else for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]; const b = pts[i];
    if (mess.quoteKassiert >= a.q && mess.quoteKassiert <= b.q) { sd = a.sd + (b.sd - a.sd) * ((mess.quoteKassiert - a.q) / Math.max(1e-9, b.q - a.q)); break; }
  }
  base.sdDef = Math.round(sd);
  return base;
}

// ---------------------------------------------------------------------------------------------------------------
// Vergleich

const mittel = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const summe = (o) => Object.values(o ?? {}).reduce((a, b) => a + b, 0);

/** Kennzahlen eines Protokolleintrags (echt oder Sim). */
export function kennzahlen(k) {
  const ps = Object.values(k.spieler);
  const schlaege = ps.reduce((a, p) => a + (p.schlaege ?? 0), 0);
  const kas = ps.reduce((a, p) => a + (p.abwehr?.miss ?? 0), 0);
  return {
    sieg: k.ausgang === 'won' || k.ausgang === 'spared',
    runden: k.runden,
    schadenJeRunde: Math.round(ps.reduce((a, p) => a + (p.schaden ?? 0), 0) / Math.max(1, k.runden)),
    kassiertSchlaege: kas,
    quoteKassiert: schlaege ? kas / schlaege : null,
    lebenEnde: mittel(ps.map((p) => (p.maxHp ? Math.max(0, p.hpEnde ?? 0) / p.maxHp : 0))),
    traenke: ps.reduce((a, p) => a + (p.traenkeGenutzt ?? 0), 0),
    gekappt: ps.reduce((a, p) => a + (p.gekappt ?? 0), 0),
  };
}

/** Sim-Läufe eines Kampfes zusammenfassen. */
function simReihe(k, P, seeds) {
  const runs = seeds.map((sd) => simKampf(k, P, sd));
  const err = runs.find((r) => r.err);
  if (err) return { err: err.err };
  const kz = runs.map((r) => (r.prot ? kennzahlen(r.prot) : null)).filter(Boolean);
  const siege = kz.filter((z) => z.sieg);
  const tr = runs.map((r) => summe(r.stats.items));
  return {
    sieg: siege.length / Math.max(1, kz.length),
    runden: mittel(siege.map((z) => z.runden)),
    schadenJeRunde: mittel(kz.map((z) => z.schadenJeRunde)),
    kassiertSchlaege: mittel(kz.map((z) => z.kassiertSchlaege)),
    quoteKassiert: mittel(kz.map((z) => z.quoteKassiert).filter((q) => q != null)),
    lebenEnde: mittel(siege.map((z) => z.lebenEnde)),
    traenke: mittel(tr),
  };
}

/** Kurzes Urteil: passt die Sim zum echten Kampf? */
export function urteil(echt, du) {
  if (!du || du.err) return 'Sim-Fehler';
  const t = [];
  if (echt.sieg && du.sieg < 0.3) t.push('Sim unterschätzt dich (du gewinnst, Sim mit deinem Timing kaum)');
  else if (!echt.sieg && du.sieg > 0.8) t.push('Sim überschätzt dich (Sim gewinnt fast immer, du nicht)');
  if (echt.sieg && du.runden && Math.abs(echt.runden - du.runden) > Math.max(2, du.runden * 0.35)) t.push(echt.runden > du.runden ? 'du brauchst deutlich mehr Runden' : 'du bist deutlich schneller');
  if (du.schadenJeRunde && echt.schadenJeRunde && (echt.schadenJeRunde > du.schadenJeRunde * 1.4 || echt.schadenJeRunde < du.schadenJeRunde / 1.4)) t.push(`Schaden je Runde ${echt.schadenJeRunde > du.schadenJeRunde ? 'höher' : 'niedriger'} als Sim`);
  if (echt.traenke > (du.traenke ?? 0) + 2) t.push('mehr Tränke als die Sim');
  return t.length ? t.join('; ') : 'passt';
}

export function vergleiche(kaempfe, { seeds = 30, kalib = 'gesamt', log = console.log } = {}) {
  const seedList = Array.from({ length: seeds }, (_, i) => i + 1);
  const mess = messwerte(kaempfe);
  const du = kalib === 'aus' ? { ...PROFILE.normal, name: 'Du' } : kalibrieren(kaempfe, mess, { log });
  log(`Spielertyp „Du“: Abwehr-Streuung ${du.sdDef} ms (Normal ${PROFILE.normal.sdDef}, Geübt ${PROFILE.geuebt.sdDef}), Takt-Streuung ${du.sdAtk} ms, parieren ${Math.round(du.parry * 100)} %`);
  const rows = kaempfe.map((k, i) => {
    const echt = kennzahlen(k);
    const sim = { normal: simReihe(k, PROFILE.normal, seedList), geuebt: simReihe(k, PROFILE.geuebt, seedList), du: simReihe(k, du, seedList) };
    const row = {
      nr: i + 1, zeit: k.zeit, gegner: k.gegner, name: k.name, rang: k.rang, kapitel: k.kapitel, ort: k.ort, koop: !!k.koop,
      pfade: Object.values(k.spieler).map((p) => `${p.pfad ?? 'ohne'}${p.seq ? ` ${p.seq}` : ''}${p.gestalt ? ' (Gestalt)' : ''}`).join(' + '),
      pruefung: k.pruefung?.length ? k.pruefung : null, echt, sim, urteil: urteil(echt, sim.du),
    };
    const pct = (v) => (v == null ? '-' : `${Math.round(v * 100)}%`);
    const f = (x) => (x.err ? `ERR ${x.err}` : `${pct(x.sieg)} ${x.runden?.toFixed(1) ?? '-'}R ${Math.round(x.schadenJeRunde ?? 0)}/R ${x.kassiertSchlaege?.toFixed(1) ?? '-'}T`);
    log(`#${row.nr} ${k.gegner} (${row.pfade}${row.koop ? ', Koop' : ''}) | echt ${echt.sieg ? 'Sieg' : k.ausgang} ${echt.runden}R ${echt.schadenJeRunde}/R ${echt.kassiertSchlaege}T | du ${f(sim.du)} | normal ${f(sim.normal)} | geübt ${f(sim.geuebt)} | ${row.urteil}${row.pruefung ? ' | Prüfung nicht nachgebaut' : ''}`);
    return row;
  });
  return { du: { sdDef: du.sdDef, sdAtk: du.sdAtk, parry: du.parry }, mess, rows };
}

/** Bericht als Markdown. */
export function bericht(erg) {
  const pct = (v) => (v == null ? '–' : `${Math.round(v * 100)} %`);
  const z = (v, d = 1) => (v == null ? '–' : (+v).toFixed(d).replace('.', ','));
  const L = [];
  L.push('# Kampfprotokoll gegen Simulation', '');
  const m = erg.mess;
  L.push(`Gemessen über ${erg.rows.length} Kämpfe: ${m.schlaege} Schläge abgewehrt oder kassiert, davon ${pct(m.quoteKassiert)} kassiert, ${pct(m.anteilParieren)} der Abwehr per Parade, ${pct(m.quoteTakt)} gute oder bessere Taktdrücke.`, '');
  L.push(`Spielertyp „Du“ für die Sim: Abwehr-Streuung ${erg.du.sdDef} ms (Normal ${PROFILE.normal.sdDef}, Geübt ${PROFILE.geuebt.sdDef}), Takt-Streuung ${erg.du.sdAtk} ms.`, '');
  L.push('| # | Gegner | Pfade | echt | Sim „Du“ | Sim Normal | Sim Geübt | Urteil |', '|---|---|---|---|---|---|---|---|');
  const f = (x) => (x.err ? 'Fehler' : `${pct(x.sieg)} Sieg, ${z(x.runden)} R, ${z(x.schadenJeRunde, 0)}/R, ${z(x.kassiertSchlaege)} T`);
  for (const r of erg.rows) {
    const e = r.echt;
    L.push(`| ${r.nr} | ${r.name} (${r.rang}) | ${r.pfade}${r.koop ? ' · Koop' : ''} | ${e.sieg ? 'Sieg' : 'kein Sieg'}, ${e.runden} R, ${e.schadenJeRunde}/R, ${e.kassiertSchlaege} T, ${e.traenke} Tr. | ${f(r.sim.du)} | ${f(r.sim.normal)} | ${f(r.sim.geuebt)} | ${r.urteil}${r.pruefung ? ' (Prüfung nicht nachgebaut)' : ''} |`);
  }
  L.push('', 'R = Runden (bei Siegen), /R = Schaden je Runde, T = kassierte Schläge je Kampf, Tr. = Heiltränke.');
  return L.join('\n');
}

const main = () => {
  const file = process.argv[2];
  if (!file || file.startsWith('--')) { console.error('Aufruf: node tools/sim/protokoll_vergleich.mjs kampfprotokoll.json [--seeds 30] [--gegner a,b] [--letzte 20] [--md bericht.md] [--json out.json]'); process.exit(1); }
  let kaempfe = kaempfeAus(readFileSync(file, 'utf8'));
  const unbekannt = kaempfe.filter((k) => !content.encounters[k.gegner]);
  if (unbekannt.length) console.error(`Übersprungen (Gegner unbekannt): ${[...new Set(unbekannt.map((k) => k.gegner))].join(', ')}`);
  kaempfe = kaempfe.filter((k) => content.encounters[k.gegner]);
  if (!process.argv.includes('--mit-test')) kaempfe = kaempfe.filter((k) => !k.testmodus);
  const nur = arg('--gegner')?.split(',');
  if (nur) kaempfe = kaempfe.filter((k) => nur.includes(k.gegner));
  if (arg('--letzte')) kaempfe = kaempfe.slice(-Number(arg('--letzte')));
  if (!kaempfe.length) { console.error('Keine passenden Kämpfe im Protokoll.'); process.exit(1); }
  const erg = vergleiche(kaempfe, { seeds: +arg('--seeds', 30), kalib: arg('--kalibrieren', 'gesamt') });
  if (arg('--json')) writeFileSync(arg('--json'), JSON.stringify(erg, null, 1));
  if (arg('--md')) writeFileSync(arg('--md'), bericht(erg));
};

if (import.meta.url === `file://${process.argv[1]}`) main();
