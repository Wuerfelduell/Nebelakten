// Bodenwetter (2026-11-29): was das Wetter auf der Straße hinterlässt und was der Wind herumträgt. Nur Optik, nie Kampfwirkung.
//  - Nässe: bei Regen und Sturm füllen sich Pfützen (nach etwa 40 Sekunden voll), danach trocknen sie in rund anderthalb Minuten.
//  - Schnee: bei Frost bleibt Schnee liegen (nach etwa einer Minute geschlossen), danach taut er; Regen auf Schnee taut schneller.
//    Beides hängt nur an der Spielzeit und dem Wetter der laufenden und der vorigen Tageshälfte (core/Wetter.js): gleich nach
//    Kartenwechsel, Laden und im Koop, ohne etwas zu speichern.
//  - Wind treibt je Stadt und Jahreszeit eigenes Zeug: Laub und Zeitungsfetzen in Kettlegate, Quittungen in Calderwick, Ried-Flaum in
//    Wexmoor, Kalkasche in Dunscar, Blätter und Blüten in Briarholt, Salzflocken und Federn in Varrowmouth.
//  - Stellen für Pfützen und Schneewehen werden stabil aus den Kartenzeilen gezogen (gleiche Karte → gleiche Stellen).
// Reine Logik ohne Phaser (getestet in tests/bodenwetter.test.js); world/WetterBoden.js setzt sie in Bilder um.
import { DAY_NIGHT_SECONDS, seasonAt } from './Clock.js';
import { wetterAt, phaseAt } from './Wetter.js';

const TILE = 16;
const NASS = new Set(['regen', 'sturm']);
/** Sekunden bis voll bzw. leer. */
export const PEGEL_ZEIT = { nassAuf: 40, nassAb: 100, schneeAuf: 60, schneeAb: 150, schneeRegen: 60 }; // passend zu 5-Minuten-Tageshälften (09.12.)

/**
 * Nässe und Schneedecke (je 0..1) einer Stadt zur Spielzeit.
 * @returns {{ nass: number, schnee: number }}
 */
export function pegelAt(playTime, city = 'kettlegate') {
  const t = Math.max(0, playTime ?? 0);
  if (city === 'himmel') return { nass: 0, schnee: 0 };
  const p = phaseAt(t);
  const el = t - p * DAY_NIGHT_SECONDS;
  const cur = wetterAt(t, city);
  const prev = p > 0 ? wetterAt((p - 1) * DAY_NIGHT_SECONDS + 1, city) : 'klar';
  const z = PEGEL_ZEIT;
  const nass0 = NASS.has(prev) ? 1 : 0;
  const schnee0 = prev === 'frost' ? 1 : 0;
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const nass = NASS.has(cur) ? clamp(nass0 + (el / z.nassAuf) * (cur === 'sturm' ? 1.4 : 1)) : cur === 'frost' ? 0 : clamp(nass0 - el / z.nassAb);
  const schnee = cur === 'frost' ? clamp(schnee0 + el / z.schneeAuf) : clamp(schnee0 - el / (NASS.has(cur) ? z.schneeRegen : z.schneeAb));
  return { nass, schnee };
}

function hash(x, y, s) {
  let h = Math.imul(x * 374761393 + y * 668265263 + s * 2147483647, 1274126177);
  h ^= h >>> 13; h = Math.imul(h, 1103515245); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Obergrenzen je Karte [voll, sparsam]. */
export const BODEN_MAX = { pfuetze: [44, 18], schnee: [130, 55], wehe: [60, 24], spur: [28, 12], kreis: [10, 4], treibgut: [22, 10] };
const BODEN = (ch) => ch === '.' || ch === ',';

/**
 * Stellen für Pfützen, Schneeflecken und Schneewehen auf einer Karte (nur draußen).
 * blocked(tx, ty): optional, true für Kacheln, auf denen etwas steht (Möbel, Wände).
 * @returns {{ pfuetzen: {x,y,v}[], schnee: {x,y,v}[], wehen: {x,y,v}[] }}
 */
export function planBoden({ rows, stufe = 'voll', blocked = () => false }) {
  const out = { pfuetzen: [], schnee: [], wehen: [] };
  if (!rows?.length || stufe === 'aus') return out;
  const i = stufe === 'sparsam' ? 1 : 0;
  const at = (x, y) => rows[y]?.[x] ?? ' ';
  const frei = (x, y) => BODEN(at(x, y)) && !blocked(x, y);
  const pf = [];
  const sn = [];
  const we = [];
  rows.forEach((row, ty) => {
    for (let tx = 0; tx < row.length; tx++) {
      if (!frei(tx, ty)) continue;
      // Pfützen brauchen freien Boden links und rechts (sie sind breiter als eine Kachel)
      if (frei(tx - 1, ty) && frei(tx + 1, ty)) pf.push([tx, ty]);
      sn.push([tx, ty]);
      // Schneewehen sammeln sich unten an Mauern und Hindernissen
      if (!BODEN(at(tx, ty - 1)) || blocked(tx, ty - 1)) we.push([tx, ty]);
    }
  });
  const pick = (list, n, seed) => list.map((t) => [hash(t[0], t[1], seed), t]).sort((a, b) => a[0] - b[0]).slice(0, n).map((e) => e[1]);
  // Pfützen nicht dicht an dicht: höchstens eine je 3×3-Kachelblock
  const belegt = new Set();
  for (const [tx, ty] of pick(pf, pf.length, 31)) {
    if (out.pfuetzen.length >= BODEN_MAX.pfuetze[i]) break;
    const k = `${Math.floor(tx / 3)}|${Math.floor(ty / 3)}`;
    if (belegt.has(k)) continue;
    belegt.add(k);
    out.pfuetzen.push({ x: tx * TILE + 8 + Math.round((hash(tx, ty, 32) - 0.5) * 6), y: ty * TILE + 10, v: Math.floor(hash(tx, ty, 33) * 3) });
  }
  // Größere Pfützen füllen sich zuerst: Reihenfolge = Schwelle, ab der sie bei steigender Nässe erscheinen
  out.pfuetzen.forEach((p, n) => { p.ab = n / Math.max(1, out.pfuetzen.length); });
  for (const [tx, ty] of pick(sn, BODEN_MAX.schnee[i], 41)) out.schnee.push({ x: tx * TILE + 8, y: ty * TILE + 8, v: Math.floor(hash(tx, ty, 42) * 3), ab: hash(tx, ty, 43) });
  for (const [tx, ty] of pick(we, BODEN_MAX.wehe[i], 51)) out.wehen.push({ x: tx * TILE + 8, y: ty * TILE + 3, v: Math.floor(hash(tx, ty, 52) * 2), ab: hash(tx, ty, 53) * 0.6 });
  return out;
}

/** Treibgut je Stadt: Arten mit Farben [hell, dunkel] und Gewicht. */
const TREIBGUT = {
  kettlegate: [['laub', 3], ['papier', 2]],
  calderwick: [['quittung', 4], ['laub', 1]],
  wexmoor: [['flaum', 3], ['laub', 1]],
  dunscar: [['asche', 5]],
  briarholt: [['laub', 4]],
  varrowmouth: [['salz', 3], ['feder', 1], ['papier', 1]],
};
const LAUB = {
  herbst: [[0xc8782c, 0x7a3e18], [0xd8a038, 0x8a5a1c], [0xa8402c, 0x5e2014]],
  winter: [[0x8a7258, 0x4e3e2e]],
  fruehling: [[0x9cc860, 0x4e7a2c], [0xf0c8d8, 0xb87890]], // in Briarholt auch Blüten
  sommer: [[0x7aa848, 0x3e6424]],
};
export const TREIBGUT_FARBEN = {
  papier: [[0xe8e2d0, 0x8a8478]],
  quittung: [[0xf0e6c8, 0xa89870], [0xe8d8b0, 0x8a7850]],
  flaum: [[0xf0ece0, 0xb8b4a8]],
  asche: [[0xb8b4ac, 0x5a5650], [0x6a6660, 0x34322e]],
  salz: [[0xf4f8fc, 0xb8c8d8]],
  feder: [[0xf0f0ec, 0x9a9a94]],
};

/**
 * Wind: wie stark und was er treibt. Nur draußen, nie in der Himmelsstadt.
 * ruhe: Barrierefreiheit „Wackeln und Blitze“ (voll | sanft | aus): sanft halbiert Menge und Tempo, aus schaltet das Treibgut ab.
 * @returns {{ staerke: number, n: number, arten: {art: string, farben: number[][]}[] } | null}
 */
export function windPlan({ city = 'kettlegate', wetter = 'klar', season = 'herbst', outdoor = true, stufe = 'voll', ruhe = 'voll', nebelnacht = false }) {
  if (!outdoor || city === 'himmel' || stufe === 'aus' || ruhe === 'aus') return null;
  const base = { sturm: 1, regen: 0.35, klar: 0.25, nebel: 0.1, frost: 0.15 }[wetter] ?? 0;
  // Offene, windige Städte: Hafen, Moor und Tagebau
  const offen = ['varrowmouth', 'wexmoor', 'dunscar'].includes(city) ? 1.4 : 1;
  let staerke = Math.min(1.2, base * offen * (nebelnacht ? 0.5 : 1));
  if (wetter === 'frost' && city !== 'dunscar') staerke *= 0.5; // im Schnee fliegt wenig (Dunscars Asche schon)
  if (staerke < 0.12) return null;
  const arten = [];
  for (const [art, w] of TREIBGUT[city] ?? TREIBGUT.kettlegate) {
    const farben = art === 'laub' ? LAUB[season] ?? LAUB.herbst : TREIBGUT_FARBEN[art];
    for (let k = 0; k < w; k++) arten.push({ art, farben });
  }
  const max = BODEN_MAX.treibgut[stufe === 'sparsam' ? 1 : 0];
  const n = Math.max(1, Math.round(max * Math.min(1, staerke) * (ruhe === 'sanft' ? 0.5 : 1)));
  return { staerke: ruhe === 'sanft' ? staerke * 0.6 : staerke, n, arten };
}

export { seasonAt };
