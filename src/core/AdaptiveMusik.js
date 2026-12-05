/**
 * Adaptive Musik: Schichten über dem laufenden Stück (MusicSynth.schicht), ohne Phaser und ohne Audiodateien.
 * - Übergänge: Erkundung → Kampf kurz und hart, Kampf → Erkundung lang, nach einem Sieg mit kurzer Siegesfigur.
 * - Intensität 0..1 aus Kampflage: Boss/Elite, zweite Phase oder angeschlagener Boss, mehrere Gegner, niedrige Leben.
 *   Sie verdichtet die Stadtschicht (drei Stufen), legt ab 0,55 einen Herzschlag darunter und hebt das Stück leicht an.
 * - Stadtschicht: je Stadt eine eigene Figur (Glocke, Nebelhorn, Amboss, Stempeltakt, Glas, Boje, Chor) in Grundton und
 *   Quinte der laufenden Tonart, im Takt und Tempo des Stücks, damit sie zu jedem Stück passt.
 * Umgebungsklänge (Stadtklang, sounds.js) und Ereignisstücke (Träume, Rituale, Sieg) bleiben unberührt: Während eines
 * Ereignisstücks oder Rituals schweigen alle Schichten.
 */
const NAMES = ['c', 'c#', 'd', 'd#', 'e', 'f', 'f#', 'g', 'g#', 'a', 'a#', 'b'];
/** MIDI-Nummer → Notenname der Notendaten (60 → c4). */
export const noteName = (m) => `${NAMES[((m % 12) + 12) % 12]}${Math.floor(m / 12) - 1}`;

// Krumhansl-Kessler-Profile für Dur und Moll
const DUR = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
const MOLL = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
const corr = (a, b) => {
  const ma = a.reduce((s, x) => s + x, 0) / 12, mb = b.reduce((s, x) => s + x, 0) / 12;
  let n = 0, da = 0, db = 0;
  for (let i = 0; i < 12; i++) { n += (a[i] - ma) * (b[i] - mb); da += (a[i] - ma) ** 2; db += (b[i] - mb) ** 2; }
  return da && db ? n / Math.sqrt(da * db) : 0;
};

/** Tonart eines übersetzten Stücks (Ereignisse aus compileStueck): { grundton 0..11, moll }. Ohne Töne: c-Moll. */
export function schaetzeTonart(events = []) {
  const h = new Array(12).fill(0);
  for (const e of events) for (const p of e.pitches ?? []) h[p % 12] += Math.min(e.duration ?? 0.25, 4);
  if (!h.some(Boolean)) return { grundton: 0, moll: true };
  let best = { grundton: 0, moll: true, r: -Infinity };
  for (let t = 0; t < 12; t++) {
    const rot = h.slice(t).concat(h.slice(0, t));
    const rd = corr(rot, DUR), rm = corr(rot, MOLL);
    if (rd > best.r) best = { grundton: t, moll: false, r: rd };
    if (rm > best.r) best = { grundton: t, moll: true, r: rm };
  }
  return { grundton: best.grundton, moll: best.moll };
}

const clamp01 = (n) => Math.max(0, Math.min(1, Number.isFinite(n) ? n : 0));

/**
 * Lage eines laufenden Kampfes für die Musik, aus Combat (core/Combat.js) und Spielzustand gelesen.
 * Gibt { boss, elite, phase, gegner, bossLeben, leben } zurück; `leben` ist der kleinste Lebensanteil der stehenden Spieler.
 */
export function kampfLage(combat, state) {
  if (!combat) return null;
  const foes = (combat.foes ?? []).filter((f) => f?.enemy);
  const lead = foes[0];
  const living = foes.filter((f) => f.enemy.hp > 0);
  const anteil = (hp, max) => (max > 0 ? clamp01(hp / max) : 1);
  const leben = [];
  const fighters = combat.fighters ?? {};
  // Spieler 1 steht in state.hp, Spieler 2 in state.p2 (beim Tausch umgekehrt, für die Musik egal: es zählt der Schwächste)
  if (fighters[1] && !fighters[1].down) leben.push(anteil(state?.hp, state?.maxHp));
  if (fighters[2] && !fighters[2].down) leben.push(anteil(state?.p2?.hp, state?.p2?.maxHp));
  return {
    boss: !!lead?.enc?.boss,
    elite: !!lead?.enc?.elite,
    phase: foes.some((f) => f.phased),
    gegner: living.length,
    bossLeben: lead?.enc?.boss ? anteil(lead.enemy.hp, lead.enemy.maxHp) : 1,
    leben: leben.length ? Math.min(...leben) : 1,
    ausgang: combat.outcome ?? null,
  };
}

/**
 * Intensität 0..1. Ohne Kampf 0 (Streife 0,2), im Kampf ab 0,4; Boss/Elite, zweite Phase, Boss unter halben Leben,
 * Gruppen und vor allem niedrige Leben (unter 50 %, voll bei 15 %) heben sie an.
 */
export function intensitaet(lage, { mode = null } = {}) {
  if (!lage) return mode === 'streife' ? 0.2 : 0;
  if (lage.ausgang) return 0.3; // Kampf entschieden: schon abklingen
  let i = 0.4;
  if (lage.boss) i += 0.15; else if (lage.elite) i += 0.1;
  if (lage.phase) i += 0.2; else if (lage.boss && lage.bossLeben <= 0.5) i += 0.1;
  if (lage.gegner >= 3) i += 0.08; else if (lage.gegner === 2) i += 0.04;
  if (lage.leben < 0.5) i += 0.35 * Math.min(1, (0.5 - lage.leben) / 0.35);
  return Math.round(clamp01(i) * 100) / 100;
}

/** Verdichtungsstufe der Stadtschicht: 0 ruhig, 1 Kampf, 2 Bedrängnis (so wird die Schicht nur bei Stufenwechsel neu gebaut). */
export const dichteStufe = (i) => (i >= 0.7 ? 2 : i >= 0.35 ? 1 : 0);

/** Art der Musiklage für die Übergänge. */
export function lageArt(ctx = {}, stinger = false) {
  if (ctx.title) return 'titel';
  if (stinger) return 'ereignis';
  if (ctx.combat) return 'kampf';
  if (ctx.ritual) return 'ritual';
  return 'erkundung';
}

/** Überblendzeit in Sekunden zwischen zwei Lagen (Erkundung → Kampf schnell, Kampf → Erkundung lang, Sieg dazwischen). */
export function blendeFuer(von, nach, { ausgang = null } = {}) {
  if (nach === 'kampf') return von === 'kampf' ? 1.2 : 0.6;
  if (von === 'kampf' && nach === 'ereignis') return 0.4;
  if (von === 'kampf') return ausgang === 'lost' ? 5 : 3.5;
  if (von === 'ereignis' && nach === 'erkundung') return 3;
  if (von === 'titel') return 2;
  if (nach === 'ereignis') return 1;
  return 1.5;
}

/**
 * Figuren je Stadt. `r` ist der Grundton (MIDI) in der genannten Oktave, `q` die Quinte darüber, `o` die Oktave.
 * Jede Figur liefert für einen Takt mit `bar` Sechzehnteln eine Notenzeile (Länge genau `bar`).
 * Nur Grundton, Quinte und Oktave: das passt in Dur und Moll und zu jedem Stück der Stadt.
 */
const beats = (bar) => (bar % 4 === 0 ? bar / 4 : bar % 3 === 0 ? bar / 3 : 1); // Schläge je Takt (4/4: 4, 3/4: 3, 6/8: 2)
const beatLen = (bar) => bar / beats(bar);
/** Notenzeile aus [position, länge, token] in einem Takt; Lücken werden Pausen. */
function zeile(bar, hits) {
  const out = []; let at = 0;
  for (const [p0, len, tok] of hits.map(([p, l, t]) => [Math.floor(p), Math.floor(l), t]).filter(([p]) => p < bar).sort((a, b) => a[0] - b[0])) {
    const pos = p0;
    if (pos < at) continue;
    if (pos > at) out.push(`r:${pos - at}`);
    const l = Math.max(1, Math.min(len, bar - pos));
    out.push(tok.replace('#L', l));
    at = pos + l;
  }
  if (at < bar) out.push(`r:${bar - at}`);
  return out.join(' ');
}
/** Hilfen: Schläge 0..n-1 als Positionen, Achtel als Positionen. */
const aufSchlaegen = (bar) => Array.from({ length: beats(bar) }, (_, i) => i * beatLen(bar));
const achtel = (bar) => Array.from({ length: Math.floor(bar / 2) }, (_, i) => i * 2);

export const STADT_SCHICHTEN = {
  // Kettlegate: Turmglocke im Nebel; im Kampf Glocke je Takt, Holzblock auf den Zählzeiten, in Bedrängnis Pauke
  kettlegate: {
    spuren: { a: { instrument: 'glocke', lautstaerke: 0.55, pan: -0.2 }, b: { instrument: 'holzblock', lautstaerke: 0.45, pan: 0.3 }, c: { instrument: 'pauke', lautstaerke: 0.6 } },
    figur: ({ bar, takt, r, q, d }) => ({
      a: zeile(bar, d === 0 ? (takt % 2 === 0 ? [[0, bar, `${noteName(r + 12)}:#L@0.5`]] : []) : [[0, bar / 2, `${noteName(r + 12)}:#L@0.7`], ...(d === 2 ? [[bar / 2, bar / 2, `${noteName(q + 12)}:#L@0.55`]] : [])]),
      b: d === 0 ? zeile(bar, []) : zeile(bar, aufSchlaegen(bar).slice(1).map((p) => [p, 1, 'x:#L@0.5'])),
      c: d < 2 ? zeile(bar, []) : zeile(bar, aufSchlaegen(bar).map((p, i) => [p, 1, `x:#L@${i === 0 ? 0.9 : 0.6}`])),
    }),
  },
  // Wexmoor: Nebelhorn über dem Watt, Zitherfunken; im Kampf Kontrabass-Ostinato und Rahmentrommel
  wexmoor: {
    spuren: { a: { instrument: 'nebelhorn', lautstaerke: 0.45 }, b: { instrument: 'zither', lautstaerke: 0.4, pan: 0.35 }, c: { instrument: 'kontrabass', lautstaerke: 0.6, pan: -0.15 }, e: { instrument: 'rahmentrommel', lautstaerke: 0.5 } },
    figur: ({ bar, takt, r, q, d }) => ({
      a: zeile(bar, d === 0 && takt % 4 === 0 ? [[0, bar, `${noteName(r - 12)}:#L@0.5`]] : d > 0 && takt % 2 === 0 ? [[0, bar, `${noteName(r - 12)}:#L@0.45`]] : []),
      b: zeile(bar, d === 0 && takt % 2 === 1 ? [[beatLen(bar), 2, `${noteName(q + 12)}:#L@0.4`], [beatLen(bar) * 2, 2, `${noteName(r + 24)}:#L@0.35`]] : []),
      c: d === 0 ? zeile(bar, []) : zeile(bar, achtel(bar).map((p, i) => [p, 2, `${noteName([r - 12, r - 12, q - 12, r - 12][i % 4])}:#L@${i % 4 === 0 ? 0.8 : 0.55}`])),
      e: d < 2 ? zeile(bar, []) : zeile(bar, aufSchlaegen(bar).map((p) => [p, 1, 'x:#L@0.6'])),
    }),
  },
  // Dunscar: Amboss und Schicht-Hammer; im Kampf auf jeder Zählzeit, in Bedrängnis mit Pauke und Holzblock-Sechzehnteln
  dunscar: {
    spuren: { a: { instrument: 'amboss', lautstaerke: 0.42, pan: 0.25 }, b: { instrument: 'pauke', lautstaerke: 0.55 }, c: { instrument: 'holzblock', lautstaerke: 0.35, pan: -0.3 }, e: { instrument: 'streicher_tief', lautstaerke: 0.4 } },
    figur: ({ bar, takt, r, d }) => ({
      a: zeile(bar, d === 0 ? [[0, 1, 'x:#L@0.45']] : aufSchlaegen(bar).map((p, i) => [p, 1, `x:#L@${i === 0 ? 0.75 : 0.5}`])),
      b: d === 0 ? zeile(bar, []) : zeile(bar, [[0, 1, 'x:#L@0.85'], ...(d === 2 ? [[bar / 2, 1, 'x:#L@0.7']] : [])]),
      c: d < 2 ? zeile(bar, []) : zeile(bar, Array.from({ length: bar }, (_, i) => [i, 1, `x:#L@${i % 4 === 0 ? 0.5 : 0.3}`])),
      e: zeile(bar, d === 0 && takt % 4 === 0 ? [[0, bar, `${noteName(r - 12)}:#L@0.4`]] : []),
    }),
  },
  // Calderwick: Stempel und Uhrwerk der Ämter; im Kampf Achtel-Stempel und Pizzicato
  calderwick: {
    spuren: { a: { instrument: 'holzblock', lautstaerke: 0.35, pan: 0.2 }, b: { instrument: 'spieluhr', lautstaerke: 0.35, pan: -0.25 }, c: { instrument: 'pizzicato', lautstaerke: 0.55 }, e: { instrument: 'pauke', lautstaerke: 0.55 } },
    figur: ({ bar, takt, r, q, d }) => ({
      a: zeile(bar, (d === 0 ? aufSchlaegen(bar) : achtel(bar)).map((p, i) => [p, 1, `x:#L@${i === 0 ? 0.55 : 0.32}`])),
      b: zeile(bar, d === 0 && takt % 4 === 3 ? [[0, 2, `${noteName(r + 24)}:#L@0.4`], [beatLen(bar), 2, `${noteName(q + 12)}:#L@0.35`]] : []),
      c: d === 0 ? zeile(bar, []) : zeile(bar, aufSchlaegen(bar).map((p, i) => [p, 2, `${noteName(i % 2 ? q : r)}:#L@0.6`])),
      e: d < 2 ? zeile(bar, []) : zeile(bar, [[0, 1, 'x:#L@0.85'], [bar - 2, 1, 'x:#L@0.6']]),
    }),
  },
  // Briarholt: Glas und Kälte; im Kampf Hackbrett-Arpeggio und Rahmentrommel
  briarholt: {
    spuren: { a: { instrument: 'pad_glas', lautstaerke: 0.4 }, b: { instrument: 'celesta', lautstaerke: 0.35, pan: 0.3 }, c: { instrument: 'hackbrett', lautstaerke: 0.45, pan: -0.2 }, e: { instrument: 'rahmentrommel', lautstaerke: 0.5 } },
    figur: ({ bar, takt, r, q, d }) => ({
      a: zeile(bar, takt % 4 === 0 ? [[0, bar, `[${noteName(r + 12)},${noteName(q + 12)}]:#L@0.4`]] : []),
      b: zeile(bar, d === 0 && takt % 2 === 1 ? [[beatLen(bar) * (beats(bar) - 1), 2, `${noteName(q + 24)}:#L@0.35`]] : []),
      c: d === 0 ? zeile(bar, []) : zeile(bar, achtel(bar).map((p, i) => [p, 2, `${noteName([r, q, r + 12, q][i % 4] + 12)}:#L@0.5`])),
      e: d < 2 ? zeile(bar, []) : zeile(bar, aufSchlaegen(bar).map((p, i) => [p, 1, `x:#L@${i === 0 ? 0.75 : 0.5}`])),
    }),
  },
  // Varrowmouth: Bojenglocke und tiefer Chor wie Brandung; im Kampf tiefe Streicherpulse und Pauke
  varrowmouth: {
    spuren: { a: { instrument: 'chor_oo', lautstaerke: 0.4 }, b: { instrument: 'glocke', lautstaerke: 0.4, pan: 0.4 }, c: { instrument: 'streicher_tief', lautstaerke: 0.5 }, e: { instrument: 'pauke', lautstaerke: 0.55 } },
    figur: ({ bar, takt, r, q, d }) => ({
      a: zeile(bar, takt % 2 === 0 ? [[0, bar * 1, `${noteName(r)}:#L@0.4`]] : []),
      b: zeile(bar, d === 0 && takt % 4 === 1 ? [[beatLen(bar), 4, `${noteName(q + 12)}:#L@0.45`]] : []),
      c: d === 0 ? zeile(bar, []) : zeile(bar, achtel(bar).filter((_, i) => i % 2 === 0 || d === 2).map((p) => [p, 2, `${noteName(r - 12)}:#L@0.6`])),
      e: d < 2 ? zeile(bar, []) : zeile(bar, [[0, 1, 'x:#L@0.9'], [bar / 2, 1, 'x:#L@0.6']]),
    }),
  },
  // Himmelsstadt: offener Chor in der Quinte, Celesta; im Kampf Pauke
  himmel: {
    spuren: { a: { instrument: 'chor_ah', lautstaerke: 0.35 }, b: { instrument: 'celesta', lautstaerke: 0.35, pan: -0.3 }, e: { instrument: 'pauke', lautstaerke: 0.5 } },
    figur: ({ bar, takt, r, q, d }) => ({
      a: zeile(bar, takt % 2 === 0 ? [[0, bar, `[${noteName(r + 12)},${noteName(q + 12)}]:#L@0.35`]] : []),
      b: zeile(bar, takt % 2 === 1 ? [[0, 2, `${noteName(q + 24)}:#L@0.35`], [beatLen(bar), 2, `${noteName(r + 24)}:#L@0.3`]] : []),
      e: d === 0 ? zeile(bar, []) : zeile(bar, d === 2 ? aufSchlaegen(bar).map((p) => [p, 1, 'x:#L@0.6']) : [[0, 1, 'x:#L@0.7']]),
    }),
  },
};

/** Grundton in Oktave 3 (MIDI 48..59), daraus Quinte. */
const lage3 = (grundton) => 48 + (((grundton % 12) + 12) % 12);

/** Taktmaß eines Stücks → Sechzehntel je Takt. */
const barOf = (takt = [4, 4]) => (takt[0] * 16) / takt[1];

/**
 * Notenstück (nebel-musik-1) der Stadtschicht: vier Takte, Schleife, im Tempo/Takt des laufenden Stücks.
 * Gibt null zurück, wenn die Stadt keine Schicht hat.
 */
export function stadtSchicht(city, { bpm = 100, takt = [4, 4], tonart = { grundton: 0 }, dichte = 0 } = {}) {
  const def = STADT_SCHICHTEN[city];
  if (!def) return null;
  const bar = barOf(takt), r = lage3(tonart.grundton), q = r + 7, takte = 4;
  const rows = Object.fromEntries(Object.keys(def.spuren).map((k) => [k, []]));
  for (let t = 0; t < takte; t++) {
    const f = def.figur({ bar, takt: t, r, q, d: dichte });
    for (const k of Object.keys(rows)) rows[k].push(f[k] ?? zeile(bar, []));
  }
  const muster = Object.fromEntries(Object.entries(rows).map(([k, z]) => [`m_${k}`, { spur: k, takte, noten: z.join(' | ') }]));
  return {
    format: 'nebel-musik-1', id: `schicht_${city}_${Math.round(bpm)}_${takt.join('_')}_${tonart.grundton}_${dichte}`, art: 'musik',
    bpm: Math.max(20, Math.min(300, bpm)), takt, loop: true, lautstaerke: 0.6, hall: 0.35,
    spuren: def.spuren, muster, abschnitte: { a: Object.keys(muster) }, ablauf: ['a'],
  };
}

/** Herzschlag ab Intensität 0,55: Doppelschlag je halbem Takt (bei schnellen Stücken je Takt), im Tempo des Stücks. */
export function pulsSchicht({ bpm = 100, takt = [4, 4] } = {}) {
  const bar = barOf(takt);
  const half = bpm > 130 || bar < 8 ? bar : bar / 2;
  const hits = [];
  for (let p = 0; p < bar; p += half) { hits.push([p, 1, 'x:#L@0.9']); if (half >= 4) hits.push([p + Math.min(3, half - 1), 1, 'x:#L@0.6']); }
  const noten = zeile(bar, hits);
  return {
    format: 'nebel-musik-1', id: `schicht_puls_${Math.round(bpm)}_${takt.join('_')}`, art: 'musik',
    bpm: Math.max(20, Math.min(300, bpm)), takt, loop: true, lautstaerke: 0.7, hall: 0.1,
    spuren: { herz: { instrument: 'pauke', lautstaerke: 0.8 } }, muster: { herz: { spur: 'herz', takte: 1, noten } }, abschnitte: { a: ['herz'] }, ablauf: ['a'],
  };
}

/** Kurze Siegesfigur nach gewöhnlichen Siegen (Bosse und Eliten haben das Siegstück): Grundton, Quinte, Oktave. */
export function siegFigur(city, { tonart = { grundton: 0 } } = {}) {
  const inst = { kettlegate: 'glocke', wexmoor: 'zither', dunscar: 'amboss', calderwick: 'spieluhr', briarholt: 'celesta', varrowmouth: 'glocke', himmel: 'celesta' }[city] ?? 'celesta';
  const r = lage3(tonart.grundton) + 12, pitched = inst !== 'amboss';
  const noten = pitched ? `${noteName(r)}:2@0.6 ${noteName(r + 7)}:2@0.6 ${noteName(r + 12)}:8@0.7 r:4 | r:16` : 'x:2@0.7 x:2@0.6 x:8@0.8 r:4 | r:16';
  return {
    format: 'nebel-musik-1', id: `schicht_sieg_${city ?? 'x'}_${tonart.grundton}`, art: 'musik', bpm: 112, takt: [4, 4], loop: false, lautstaerke: 0.6, hall: 0.4,
    spuren: { s: { instrument: inst, lautstaerke: 0.7 } }, muster: { s: { spur: 's', takte: 2, noten } }, abschnitte: { a: ['s'] }, ablauf: ['a'],
  };
}

/** Lautstärke der Stadtschicht nach Lage (vor dem Schichtregler): leise beim Erkunden, kräftiger mit der Intensität. */
export const schichtPegel = (art, i) => (art === 'kampf' ? 0.55 + 0.45 * clamp01(i) : art === 'erkundung' ? 0.4 : 0);
/** Lautstärke des Herzschlags: ab 0,55 einblenden, ab 0,9 voll. */
export const pulsPegel = (i) => clamp01((i - 0.55) / 0.35);
/** Anhebung des ganzen Stücks im Kampf (Treiber vor dem Limiter), höchstens +18 %. */
export const treiber = (art, i) => (art === 'kampf' ? 1 + 0.18 * clamp01(i) : 1);
