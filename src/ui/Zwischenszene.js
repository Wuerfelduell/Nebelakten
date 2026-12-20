/**
 * Zwischenszene beim Kapitelwechsel (Seb 2026-11-29, Daten in data/zwischenszenen.js): kurze Reise im Pixel-Stil vor dem Ladebild.
 *
 * Zwei Arten von Einstellungen:
 *  - Standbild (Reise-Ladebild oder Kapitel-Szene) mit langsamer Kamerafahrt, darüber Partikel (Regen, Dampf, Nebel …).
 *  - Gezeichnete Fahrt: Himmel, Ebenen mit Parallaxe, Gleis oder Wasser und das Fahrzeug (Zug, Frachtzug, Fähre) oder der Sturz
 *    durch die Wolken, alles im Code auf 240×135 Pixeln gemalt und doppelt vergrößert (keine neuen Bilddateien).
 * Unten laufen die Zeilen (Name + Text), oben steht Ort und Zeit. Esc / B überspringt alles, E / Enter / Leertaste / A / Tippen
 * nimmt die nächste Zeile. Fenster-Art 'zwischenszene' (Ui.onKey → zwKey, MenuPad: wie Meldungen).
 * Online-Gast: Die Oberfläche wird als HTML gespiegelt, das Canvas nicht; darum liegt unter jeder Fahrt ein Rückfall-Bild.
 */
import { ZW_TEXTE } from '../data/zwischenszenen.js';
import { lesedauer } from '../core/Zugang.js';
import { sceneUrl, SPRITE_BASE } from '../world/assets.js';
import { esc } from './esc.js';
import { galerieMerke } from '../core/Galerie.js';

const W = 240;
const H = 135;

export function zwBildUrl(b) {
  if (!b) return null;
  if (b.laden) return `${SPRITE_BASE}ui/laden_${b.laden}.png`;
  if (b.kern) return `${SPRITE_BASE}ui/scenes/kernszenen/${b.kern}.png`; // Kernszenen (data/kernszenen.js), Pakete OS/OT
  return b.szene ? sceneUrl(b.szene) : null;
}

/** Lesedauer einer Zeile in ms. */
export const zeilenDauer = (text) => lesedauer(Math.min(7000, Math.max(2600, 1600 + String(text ?? '').length * 42))); // Barrierefreiheit: Lesezeit

/** Dauer einer Einstellung: Vorlauf, alle Zeilen, Nachlauf. */
export function shotDauer(shot) {
  const z = shot.zeilen ?? [];
  const basis = z.length ? 1000 + z.reduce((s, l) => s + zeilenDauer(l.text), 0) + 700 : 3200;
  return shot.folge ? Math.max(basis, folgeDauer(shot.folge) + 1800) : basis; // Bildfolge: das letzte Bild steht noch eine Weile
}

/** Dauer einer Bildfolge bis zum letzten Bild (Takt = Haltezeit jedes Bildes außer dem letzten). */
export function folgeDauer(f) {
  return (f?.takt ?? []).reduce((a, b) => a + b, 0);
}

/**
 * Codex PH C1 (20.12.): Dauert das Lesen deutlich länger als die Bildfolge, stand das Schlussbild bis zu 4,5 s allein
 * (z. B. Waage am Thron). Dann wird der Takt gleichmäßig gedehnt, höchstens ×1,5, so dass die Folge etwa mit der
 * Lesezeit endet. Gleiche Lesezeit, gleiche Bilder, keine Schleife.
 */
export const FOLGE_REST_MAX = 2500;
export const FOLGE_DEHNUNG_MAX = 1.5;
export function folgeGedehnt(shot) {
  const takt = shot?.folge?.takt;
  const z = shot?.zeilen ?? [];
  if (!takt?.length || !z.length) return shot;
  const f = folgeDauer(shot.folge);
  const lesen = 1000 + z.reduce((s, l) => s + zeilenDauer(l.text), 0);
  if (!f || lesen - f <= FOLGE_REST_MAX) return shot;
  const faktor = Math.min(FOLGE_DEHNUNG_MAX, (lesen - 1500) / f);
  return { ...shot, folge: { ...shot.folge, takt: takt.map((t) => Math.round(t * faktor)) } };
}

/** Frühester Wechsel nach einer Bildfolge: alle Bilder gezeigt, das letzte steht noch kurz (Kettlegate-Folgen sind länger als ihre Zeile). */
const folgeEnde = (shot) => (shot?.folge ? folgeDauer(shot.folge) + 1500 : 0);

/** Kernszenen: Überspringen erst nach dieser Zeit (Dauerdrücker klicken die Szene nicht ungesehen weg). */
export const KS_SKIP_SPERRE = 1000;

// --- kleine Helfer -------------------------------------------------------------------------------------------------

function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
const rgb = (c, a = 1) => (a >= 1 ? `rgb(${c[0]},${c[1]},${c[2]})` : `rgba(${c[0]},${c[1]},${c[2]},${a})`);
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

function leinwand(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  return [c, g];
}

/** Verlauf mit geordnetem Dithering in `stufen` Farbstufen (wirkt wie gemalte Pixelbänder). */
function himmelMalen(g, w, h, oben, unten, stufen = 7) {
  const a = hex(oben);
  const b = hex(unten);
  for (let y = 0; y < h; y++) {
    const k = (y / (h - 1)) * (stufen - 1);
    const i = Math.floor(k);
    const frac = k - i;
    const c1 = rgb(mix(a, b, i / (stufen - 1)));
    const c2 = rgb(mix(a, b, Math.min(1, (i + 1) / (stufen - 1))));
    for (let x = 0; x < w; x++) {
      g.fillStyle = BAYER[(y % 4) * 4 + (x % 4)] / 16 < frac ? c2 : c1;
      g.fillRect(x, y, 1, 1);
    }
  }
}

/** Kachelbare Höhenlinie (Summe von Sinus mit Perioden, die in die Breite passen). */
function hoehen(w, seed, rau) {
  const r = rng(seed);
  const wellen = [1, 2, 3, 5, 8, 13].map((n) => ({ n, a: (r() * 0.6 + 0.4) / n ** rau, p: r() * Math.PI * 2 }));
  const sum = wellen.reduce((s, x) => s + x.a, 0);
  return Array.from({ length: w }, (_, x) => wellen.reduce((s, q) => s + q.a * Math.sin((x / w) * Math.PI * 2 * q.n + q.p), 0) / sum);
}

// --- Welten der gezeichneten Fahrten -------------------------------------------------------------------------------

const WELTEN = {
  moor: { himmel: ['#121a26', '#3b4757'], mond: [196, 22], sterne: 40, fern: ['#2f3a4a', 64, 8, 0.8], mitte: ['#232b35', 76, 5, 1.2], boden: '#171b20', damm: '#2a2a2a', wasser: '#24303c', deko: 'birke', mast: true, nebel: 'rgba(170,185,200,' },
  kalk: { himmel: ['#141b28', '#2f3a4c'], mond: [42, 20], sterne: 30, fern: ['#b9bab2', 58, 34, 0.35], mitte: ['#8c8d86', 72, 14, 0.6], boden: '#5f605c', damm: '#3a3a38', deko: 'foerderturm', mast: true, nebel: 'rgba(220,220,210,' },
  frost: { himmel: ['#262e3c', '#59677a'], sterne: 0, fern: ['#6f7f92', 60, 14, 0.9], mitte: ['#3d4a58', 72, 8, 1.2], boden: '#c9d3dc', damm: '#59626c', deko: 'tanne', mast: true, nebel: 'rgba(210,220,232,' },
  kueste: { himmel: ['#1d2738', '#6b7a8e'], mond: [60, 26], sterne: 12, fern: ['#3a4656', 62, 16, 0.8], meer: ['#1c2d3e', '#2c4a62'], deko: 'leuchtturm', mast: false, nebel: 'rgba(200,210,220,' },
};

/** Statische Ebenen einer Welt (einmal je Einstellung): Himmel, Ferne und Mitte als kachelbare Streifen. */
function weltVorbereiten(art) {
  const p = WELTEN[art];
  const [himmel, hg] = leinwand(W, H);
  himmelMalen(hg, W, H, p.himmel[0], p.himmel[1]);
  const r = rng(art.length * 977);
  for (let i = 0; i < p.sterne; i++) { hg.fillStyle = r() < 0.2 ? '#e8e2c8' : '#8f98a8'; hg.fillRect(Math.floor(r() * W), Math.floor(r() * 60), 1, 1); }
  if (p.mond) {
    const [mx, my] = p.mond;
    hg.fillStyle = 'rgba(240,230,190,0.12)';
    hg.beginPath(); hg.arc(mx, my, 13, 0, Math.PI * 2); hg.fill();
    for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) if (x * x + y * y <= 36) { hg.fillStyle = x * x + y * y > 25 ? '#cfc6a2' : '#ece3bf'; hg.fillRect(mx + x, my + y, 1, 1); }
    hg.fillStyle = '#c9bf98'; hg.fillRect(mx - 2, my - 1, 2, 2); hg.fillRect(mx + 2, my + 2, 1, 1);
  }
  const streifen = (farbe, basis, amp, rau, seed, deko) => {
    const [c, g] = leinwand(W * 2, H);
    const hs = hoehen(W * 2, seed, rau);
    g.fillStyle = farbe;
    for (let x = 0; x < W * 2; x++) { const top = Math.round(basis - amp * (0.5 + hs[x] * 0.5)); g.fillRect(x, top, 1, H - top); }
    if (deko) dekoMalen(g, deko, hs, basis, amp, seed, farbe);
    return c;
  };
  const fern = streifen(p.fern[0], p.fern[1], p.fern[2], p.fern[3], 11, art === 'kalk' ? 'halde' : null);
  const mitte = p.mitte ? streifen(p.mitte[0], p.mitte[1], p.mitte[2], p.mitte[3], 23, p.deko) : null;
  // Leuchtturm der Küste steht auf der fernen Klippe
  if (art === 'kueste') dekoMalen(fern.getContext('2d'), 'leuchtturm', hoehen(W * 2, 11, p.fern[3]), p.fern[1], p.fern[2], 11, p.fern[0]);
  let leucht = null;
  if (art === 'kueste') { const hs = hoehen(W * 2, 11, p.fern[3]); const x = Math.round(W * 0.78); leucht = Math.round(p.fern[1] - p.fern[2] * (0.5 + hs[x] * 0.5)) - 18; }
  return { p, himmel, fern, mitte, leucht };
}

function dekoMalen(g, deko, hs, basis, amp, seed, farbe) {
  const r = rng(seed * 31);
  const top = (x) => Math.round(basis - amp * (0.5 + hs[((x % hs.length) + hs.length) % hs.length] * 0.5));
  const dunkler = rgb(mix(hex(farbe), [0, 0, 0], 0.35));
  if (deko === 'birke') {
    for (let x = 6; x < W * 2; x += 9 + Math.floor(r() * 18)) {
      const t = top(x); const h = 6 + Math.floor(r() * 9);
      g.fillStyle = '#5a5f63'; g.fillRect(x, t - h, 1, h);
      g.fillStyle = '#8b9094'; for (let y = t - h; y < t; y += 3) g.fillRect(x, y, 1, 1);
      if (r() < 0.5) { g.fillStyle = '#5a5f63'; g.fillRect(x + 1, t - h + 2, 2, 1); }
    }
    g.fillStyle = '#24303c'; // Tümpel im Moor
    for (let x = 0; x < W * 2; x += 30 + Math.floor(r() * 40)) { const w = 8 + Math.floor(r() * 14); g.fillRect(x, basis + 2 + Math.floor(r() * 4), w, 1); g.fillStyle = '#4a5a6a'; g.fillRect(x + 2, basis + 2, 2, 1); g.fillStyle = '#24303c'; }
  } else if (deko === 'foerderturm') {
    for (let x = 30; x < W * 2; x += 90 + Math.floor(r() * 60)) {
      const t = top(x);
      g.fillStyle = '#2f3138';
      for (let y = 0; y < 22; y++) { const w = Math.max(1, Math.round(6 - y * 0.22)); g.fillRect(x - w, t - y, 1, 1); g.fillRect(x + w, t - y, 1, 1); if (y % 5 === 0) g.fillRect(x - w, t - y, w * 2 + 1, 1); }
      g.fillRect(x - 3, t - 24, 7, 2); // Seilscheibe
      g.fillStyle = '#e6b860'; g.fillRect(x, t - 26, 1, 1);
    }
  } else if (deko === 'halde') {
    g.fillStyle = dunkler;
    for (let x = 0; x < W * 2; x += 3) if (r() < 0.25) g.fillRect(x, top(x) + 1 + Math.floor(r() * 6), 2, 1);
  } else if (deko === 'tanne') {
    for (let x = 4; x < W * 2; x += 6 + Math.floor(r() * 10)) {
      const t = top(x); const h = 7 + Math.floor(r() * 7);
      for (let y = 0; y < h; y++) { const w = Math.floor((y / h) * 3.5); g.fillStyle = y % 3 === 0 ? '#c8d2dc' : '#2c3844'; g.fillRect(x - w, t - h + y, w * 2 + 1, 1); }
    }
  } else if (deko === 'leuchtturm') {
    const x = Math.round(W * 0.78);
    const t = top(x);
    g.fillStyle = '#2a3340'; g.fillRect(x - 2, t - 16, 5, 16);
    g.fillStyle = '#c9c2b0'; for (let y = t - 16; y < t; y += 4) g.fillRect(x - 2, y, 5, 2);
    g.fillStyle = '#1b2230'; g.fillRect(x - 3, t - 19, 7, 3);
  }
}

/** Ein Zug (Lok + Wagen) nach rechts; front = x der Lokspitze, y = Schienenoberkante. */
function zugMalen(g, front, y, t, { fracht = false, wagen = 3 } = {}) {
  const lx = front - 34;
  const rad = (cx, cy, r) => {
    g.fillStyle = '#0d0e12';
    for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) if (xx * xx + yy * yy <= r * r) g.fillRect(cx + xx, cy + yy, 1, 1);
    const a = t * 0.02;
    g.fillStyle = '#6c6f78';
    g.fillRect(cx + Math.round(Math.cos(a) * (r - 1)), cy + Math.round(Math.sin(a) * (r - 1)), 1, 1);
    g.fillRect(cx, cy, 1, 1);
  };
  // Lok
  g.fillStyle = '#1d2027'; g.fillRect(lx + 4, y - 14, 25, 9);
  g.fillStyle = '#353a46'; g.fillRect(lx + 4, y - 14, 25, 1);
  g.fillStyle = '#121419'; g.fillRect(lx + 29, y - 13, 4, 8);
  g.fillStyle = '#1d2027'; g.fillRect(lx + 25, y - 20, 4, 6); g.fillRect(lx + 24, y - 21, 6, 1);
  g.fillStyle = '#8a6a3a'; g.fillRect(lx + 16, y - 16, 4, 2);
  g.fillStyle = '#23262e'; g.fillRect(lx, y - 19, 10, 14);
  g.fillStyle = '#121419'; g.fillRect(lx - 1, y - 20, 12, 1);
  g.fillStyle = (Math.floor(t / 900) % 7) ? '#f2c96a' : '#d9a94e'; g.fillRect(lx + 3, y - 17, 4, 4);
  g.fillStyle = '#3a2020'; g.fillRect(lx + 4, y - 6, 29, 1);
  g.fillStyle = '#121419'; for (let i = 0; i < 4; i++) g.fillRect(lx + 33 + i, y - 4 + i, 1, 4 - i); // Schienenräumer
  rad(lx + 7, y - 3, 3); rad(lx + 14, y - 3, 3); rad(lx + 21, y - 3, 3); rad(lx + 28, y - 2, 2);
  // Stirnlampe mit Lichtkegel
  g.fillStyle = 'rgba(255,220,140,0.10)';
  g.beginPath(); g.moveTo(lx + 33, y - 11); g.lineTo(lx + 80, y - 20); g.lineTo(lx + 80, y + 2); g.closePath(); g.fill();
  g.fillStyle = '#fff1c0'; g.fillRect(lx + 32, y - 12, 2, 2);
  // Wagen
  for (let i = 0; i < wagen; i++) {
    const wx = lx - 3 - (i + 1) * 31;
    g.fillStyle = '#0d0e12'; g.fillRect(wx + 29, y - 8, 3, 1); // Kupplung
    if (fracht) {
      g.fillStyle = '#26221e'; g.fillRect(wx, y - 7, 29, 3);
      const r = rng(i + 7);
      for (let k = 0; k < 3; k++) { const kh = 4 + Math.floor(r() * 4); const kx = wx + 2 + k * 9; g.fillStyle = '#5a4630'; g.fillRect(kx, y - 7 - kh, 7, kh); g.fillStyle = '#7a6040'; g.fillRect(kx, y - 7 - kh, 7, 1); g.fillStyle = '#3e3022'; g.fillRect(kx + 3, y - 7 - kh, 1, kh); }
      if (i === 1) { // jemand sitzt auf einer Kiste
        const sx = wx + 12; const sy = y - 15;
        g.fillStyle = '#14161b'; g.fillRect(sx, sy - 6, 3, 6); g.fillRect(sx - 1, sy - 9, 4, 3); g.fillRect(sx + 3, sy - 2, 3, 1);
      }
    } else {
      g.fillStyle = '#2a2230'; g.fillRect(wx, y - 17, 29, 12);
      g.fillStyle = '#3b3044'; g.fillRect(wx, y - 17, 29, 1);
      g.fillStyle = '#16131b'; g.fillRect(wx - 1, y - 19, 31, 2);
      for (let k = 0; k < 4; k++) {
        const flacker = (Math.floor(t / 400) + k * 3 + i) % 11 === 0;
        g.fillStyle = flacker ? '#b98a40' : '#e9b85a'; g.fillRect(wx + 3 + k * 7, y - 15, 4, 4);
        g.fillStyle = 'rgba(233,184,90,0.18)'; g.fillRect(wx + 3 + k * 7, y - 11, 4, 5);
      }
      g.fillStyle = '#1a1520'; g.fillRect(wx, y - 6, 29, 1);
    }
    rad(wx + 5, y - 2, 2); rad(wx + 10, y - 2, 2); rad(wx + 19, y - 2, 2); rad(wx + 24, y - 2, 2);
  }
  return { schlot: [lx + 27, y - 21] };
}

/** Die Fähre nach rechts; x = Bug, y = Wasserlinie. */
function faehreMalen(g, bug, y, t) {
  const b = Math.round(Math.sin(t / 700) * 1.2);
  const x = bug - 58;
  const yy = y + b;
  g.fillStyle = '#15191f';
  for (let i = 0; i < 6; i++) g.fillRect(x + i, yy - 6 + i, 58 - i * 2 + (i < 3 ? i : 3), 1);
  g.fillRect(x, yy - 8, 60, 2);
  g.fillStyle = '#6a2a24'; g.fillRect(x + 1, yy - 4, 55, 1);
  g.fillStyle = '#2c2a30'; g.fillRect(x + 14, yy - 16, 28, 8);
  g.fillStyle = '#3e3b44'; g.fillRect(x + 13, yy - 17, 30, 1);
  for (let k = 0; k < 5; k++) { g.fillStyle = (Math.floor(t / 500) + k) % 9 ? '#e9b85a' : '#a8803c'; g.fillRect(x + 16 + k * 5, yy - 14, 3, 3); }
  g.fillStyle = '#121216'; g.fillRect(x + 30, yy - 26, 5, 10);
  g.fillStyle = '#8a2a22'; g.fillRect(x + 30, yy - 23, 5, 2);
  g.fillStyle = '#2a2a30'; g.fillRect(x + 8, yy - 28, 1, 20); g.fillRect(x + 50, yy - 22, 1, 14);
  g.fillStyle = '#e04030'; if (Math.floor(t / 600) % 2) g.fillRect(x + 50, yy - 23, 1, 1);
  g.fillStyle = '#fff1c0'; g.fillRect(x + 8, yy - 29, 1, 1);
  return { schlot: [x + 32, yy - 27], heck: [x, yy] };
}

/** Figur im Sturz (oder sanft sinkend); cx/cy Mitte. */
function figurMalen(g, cx, cy, t, sanft) {
  const pose = sanft ? 0 : Math.abs(Math.floor(t / 260)) % 3;
  g.fillStyle = sanft ? '#2a2620' : '#120f12';
  g.fillRect(cx - 1, cy - 5, 3, 3); // Kopf
  g.fillRect(cx - 1, cy - 2, 3, 6); // Leib
  const arme = [[[-4, -3], [4, -4]], [[-4, -1], [4, -2]], [[-3, -4], [4, -1]]][pose];
  for (const [ax, ay] of arme) { g.fillRect(cx + Math.min(0, ax), cy + ay, Math.abs(ax) + 1, 1); }
  const beine = [[[-2, 4, 6], [2, 4, 5]], [[-1, 4, 6], [2, 4, 6]], [[-2, 4, 5], [1, 4, 6]]][pose];
  for (const [bx, by, bl] of beine) g.fillRect(cx + bx, cy + by, 1, bl);
  if (sanft) { g.fillStyle = 'rgba(255,240,190,0.35)'; g.fillRect(cx - 3, cy - 7, 7, 1); }
}

// --- Partikel ------------------------------------------------------------------------------------------------------

function partikelNeu(fx, r) {
  const p = [];
  const n = { regen: 70, dampf: 14, nebel: 6, staub: 26, schnee: 50, glut: 34, funken: 18, licht: 30, gischt: 24 };
  for (const art of fx) for (let i = 0; i < (n[art] ?? 0); i++) p.push(partikelStart(art, r, true));
  return p;
}

function partikelStart(art, r, irgendwo = false) {
  const x = r() * W;
  switch (art) {
    case 'regen': return { art, x, y: irgendwo ? r() * H : -4, vx: -0.06, vy: 0.32 + r() * 0.1 };
    case 'dampf': return { art, x: r() * W, y: irgendwo ? H - r() * 50 : H + 6, vx: 0.004, vy: -0.012 - r() * 0.01, s: 2 + r() * 3, a: 0.06 + r() * 0.07 };
    case 'nebel': return { art, x: r() * W * 1.5 - W * 0.25, y: 60 + r() * 70, vx: 0.006 + r() * 0.006, w: 50 + r() * 70, h: 4 + r() * 6, a: 0.06 + r() * 0.07 };
    case 'staub': return { art, x, y: r() * H, vx: 0.004 + r() * 0.006, vy: -0.002 + r() * 0.004, ph: r() * 6 };
    case 'schnee': return { art, x, y: irgendwo ? r() * H : -2, vx: -0.012, vy: 0.02 + r() * 0.02, ph: r() * 6 };
    case 'glut': return { art, x, y: irgendwo ? r() * H : H + 2, vx: (r() - 0.5) * 0.01, vy: -0.03 - r() * 0.04, ph: r() * 6, rot: r() < 0.4 };
    case 'funken': return { art, x: 150 + (r() - 0.5) * 80, y: 40 + r() * 60, vx: (r() - 0.5) * 0.004, vy: -0.004 - r() * 0.006, ph: r() * 6 };
    case 'licht': return { art, x, y: irgendwo ? r() * H : H + 2, vx: (r() - 0.5) * 0.004, vy: -0.01 - r() * 0.012, ph: r() * 6 };
    case 'gischt': return { art, x, y: H - r() * 20, vx: 0.01 + r() * 0.02, vy: -0.03 - r() * 0.02, g: 0.00006, leben: 1 };
    default: return { art: 'staub', x, y: r() * H, vx: 0, vy: 0, ph: 0 };
  }
}

function partikelSchritt(list, dt, t, r, g) {
  for (let i = 0; i < list.length; i++) {
    const q = list[i];
    q.x += (q.vx ?? 0) * dt;
    q.y += (q.vy ?? 0) * dt;
    if (q.g) q.vy += q.g * dt;
    const raus = q.y > H + 8 || q.y < -10 || q.x < -W * 0.4 || q.x > W * 1.4 || (q.art === 'gischt' && q.vy > 0 && q.y > H - 2);
    if (raus) { list[i] = partikelStart(q.art, r); continue; }
    switch (q.art) {
      case 'regen': g.fillStyle = 'rgba(170,190,215,0.45)'; g.fillRect(Math.round(q.x), Math.round(q.y), 1, 3); break;
      case 'dampf': g.fillStyle = `rgba(220,225,232,${q.a})`; g.beginPath(); g.arc(q.x, q.y, q.s + (H - q.y) * 0.03, 0, Math.PI * 2); g.fill(); break;
      case 'nebel': {
        g.fillStyle = `rgba(190,200,212,${q.a})`;
        for (let yy = 0; yy < q.h; yy++) for (let xx = 0; xx < q.w; xx += 2) if (BAYER[(yy % 4) * 4 + ((xx + Math.round(q.x)) % 4)] < 9) g.fillRect(Math.round(q.x + xx + (yy % 2)), Math.round(q.y + yy), 1, 1);
        if (q.x > W) q.x = -q.w;
        break;
      }
      case 'staub': g.fillStyle = `rgba(230,224,200,${0.25 + 0.2 * Math.sin(t / 500 + q.ph)})`; g.fillRect(Math.round(q.x + Math.sin(t / 900 + q.ph) * 2), Math.round(q.y), 1, 1); break;
      case 'schnee': g.fillStyle = 'rgba(240,244,250,0.85)'; g.fillRect(Math.round(q.x + Math.sin(t / 600 + q.ph) * 2), Math.round(q.y), 1, 1); break;
      case 'glut': g.fillStyle = q.rot ? 'rgba(255,110,50,0.85)' : `rgba(255,200,90,${0.5 + 0.4 * Math.sin(t / 120 + q.ph)})`; g.fillRect(Math.round(q.x + Math.sin(t / 300 + q.ph)), Math.round(q.y), 1, 1); break;
      case 'funken': case 'licht': g.fillStyle = `rgba(255,236,170,${0.3 + 0.5 * Math.abs(Math.sin(t / 400 + q.ph))})`; g.fillRect(Math.round(q.x), Math.round(q.y), 1, 1); break;
      case 'gischt': g.fillStyle = 'rgba(235,242,248,0.8)'; g.fillRect(Math.round(q.x), Math.round(q.y), 1, 1); break;
      default: break;
    }
  }
}

// --- Fahrt zeichnen ------------------------------------------------------------------------------------------------

function fahrtMalen(g, vorrat, shot, t, p, ruhig) {
  const { welt: art, fahrzeug } = shot;
  if (art === 'himmel') return sturzMalen(g, vorrat, fahrzeug === 'sinken', t, p);
  const w = vorrat.welt;
  const pal = w.p;
  const v = fahrzeug === 'faehre' ? 0.018 : 0.06; // Pixel je ms Vordergrund
  const s = t * v;
  g.drawImage(w.himmel, 0, 0);
  const lauf = (img, k, dy = 0) => { const o = -Math.floor((s * k) % (W * 2)); g.drawImage(img, o, dy); g.drawImage(img, o + W * 2, dy); };
  lauf(w.fern, 0.08);
  // Lichtkegel des Leuchtturms über dem Meer
  if (art === 'kueste') {
    const lx = Math.round(W * 0.78) - Math.floor((s * 0.08) % (W * 2));
    const a = (t / 1600) % (Math.PI * 2);
    if (Math.cos(a) > 0.2) { g.fillStyle = 'rgba(255,240,190,0.10)'; g.beginPath(); const ly = w.leucht ?? 40; g.moveTo(lx, ly); g.lineTo(lx + Math.sin(a) * 140, ly - 10); g.lineTo(lx + Math.sin(a) * 140, ly + 12); g.closePath(); g.fill(); }
    g.fillStyle = '#fff3c4'; if (Math.cos(a) > 0) g.fillRect(lx, w.leucht ?? 40, 1, 1);
  }
  if (w.mitte) lauf(w.mitte, 0.3);
  const yGleis = 88;
  let fz;
  if (art === 'kueste') {
    // Meer: Wellenbänder in zwei Tönen, die Linien laufen mit
    const [m1, m2] = pal.meer;
    g.fillStyle = m1; g.fillRect(0, 62, W, H - 62);
    g.fillStyle = m2;
    for (let y = 66; y < H; y += 5) { const o = Math.floor((s * (0.2 + (y - 62) / 60) + y * 7) % 12); for (let x = -o; x < W; x += 12) g.fillRect(x, y, 5, 1); }
    g.fillStyle = 'rgba(230,236,240,0.5)';
    for (let y = 70; y < H; y += 9) { const o = Math.floor((s * (0.4 + (y - 62) / 40) + y * 13) % 31); for (let x = -o; x < W; x += 31) g.fillRect(x, y, 2, 1); }
    fz = faehreMalen(g, 160, 70, t);
    // Kielwasser
    g.fillStyle = 'rgba(235,242,248,0.6)';
    for (let i = 0; i < 18; i++) { const x = fz.heck[0] - 3 - i * 4 - Math.floor(s % 4); g.fillRect(x, fz.heck[1] + (i % 2), 2 + (i % 3), 1); }
  } else {
    g.fillStyle = pal.boden; g.fillRect(0, 78, W, H - 78);
    if (pal.wasser) { // Moor: Wasserflächen mit Glanz unter dem Damm
      g.fillStyle = pal.wasser;
      for (let x = -Math.floor((s * 0.6) % 60); x < W; x += 60) g.fillRect(x + 10, 100 + (x & 8), 34, 2);
      g.fillStyle = '#5a6a7a';
      for (let x = -Math.floor((s * 0.6) % 60); x < W; x += 60) g.fillRect(x + 16, 100 + (x & 8), 3, 1);
    }
    g.fillStyle = pal.damm; g.fillRect(0, yGleis, W, 6);
    g.fillStyle = '#1a1a1c';
    for (let x = -Math.floor(s % 6); x < W; x += 6) g.fillRect(x, yGleis + 1, 3, 2); // Schwellen
    g.fillStyle = '#7d7f86'; g.fillRect(0, yGleis, W, 1);
    const ruck = !ruhig && Math.floor(t / 330) % 4 === 0 ? 1 : 0; // Schienenstoß
    fz = zugMalen(g, 178, yGleis - ruck, t, { fracht: fahrzeug === 'fracht', wagen: fahrzeug === 'fracht' ? 4 : 3 });
    if (pal.mast) { // Telegrafenmasten rasen vorbei
      for (let x = -Math.floor((s * 1.7) % 90); x < W; x += 90) {
        g.fillStyle = '#0d0e12'; g.fillRect(x, 48, 2, 87); g.fillRect(x - 4, 50, 10, 1); g.fillRect(x - 3, 54, 8, 1);
      }
      g.fillStyle = 'rgba(13,14,18,0.6)'; g.fillRect(0, 51, W, 1);
    }
  }
  // Rauch aus dem Schlot
  const r = vorrat.r;
  vorrat.rauch ??= [];
  if (t - (vorrat.rauchT ?? -999) > 80) {
    vorrat.rauchT = t;
    vorrat.rauch.push({ x: fz.schlot[0], y: fz.schlot[1], s: 1, a: 0.45, vx: -(v * 0.85) - r() * 0.01, vy: -0.012 - r() * 0.008 });
  }
  const dt = vorrat.dt ?? 16;
  vorrat.rauch = vorrat.rauch.filter((q) => q.a > 0.02 && q.x > -20);
  for (const q of vorrat.rauch) {
    q.x += q.vx * dt; q.y += q.vy * dt; q.s = Math.min(7, q.s + 0.0035 * dt); q.a *= 0.985 ** (dt / 16);
    g.fillStyle = art === 'kalk' ? `rgba(96,98,106,${q.a})` : `rgba(140,146,156,${q.a})`;
    g.beginPath(); g.arc(Math.round(q.x), Math.round(q.y), q.s, 0, Math.PI * 2); g.fill();
  }
  // Nebelbänder der Welt
  g.fillStyle = `${pal.nebel}0.10)`;
  for (let i = 0; i < 3; i++) { const o = Math.floor((s * (0.15 + i * 0.1) + i * 80) % (W + 120)) - 120; g.fillRect(W - o - 120, 74 + i * 9, 120, 3); }
}

function sturzMalen(g, vorrat, sanft, t, p) {
  // Himmel: oben hell (Licht der Himmelsstadt), beim Sturz wird es Nacht, beim Hinunterschicken bleibt es Morgen
  if (!vorrat.himmel) {
    const [a, ag] = leinwand(W, H);
    himmelMalen(ag, W, H, sanft ? '#f3e6bf' : '#f6e2a4', sanft ? '#8a9ab0' : '#c87a3c');
    const [b, bg] = leinwand(W, H);
    himmelMalen(bg, W, H, sanft ? '#9fb0c4' : '#1a1622', sanft ? '#3e4a5e' : '#0b0c12');
    vorrat.himmel = [a, b];
    const r = vorrat.r;
    vorrat.wolken = Array.from({ length: 14 }, () => ({ x: r() * W, y: r() * H * 1.6, w: 20 + r() * 40, k: 0.5 + r() }));
  }
  g.globalAlpha = 1;
  g.drawImage(vorrat.himmel[0], 0, 0);
  g.globalAlpha = Math.min(1, p * 1.25);
  g.drawImage(vorrat.himmel[1], 0, 0);
  g.globalAlpha = 1;
  const v = sanft ? 0.025 : 0.11;
  const dt = vorrat.dt ?? 16;
  for (const w of vorrat.wolken) {
    w.y -= v * w.k * dt;
    if (w.y < -12) { w.y = H + 8 + vorrat.r() * 30; w.x = vorrat.r() * W; }
    const hell = sanft ? 'rgba(255,250,235,0.55)' : `rgba(${Math.round(240 - p * 170)},${Math.round(210 - p * 160)},${Math.round(180 - p * 120)},0.5)`;
    g.fillStyle = hell;
    for (let yy = 0; yy < 6; yy++) { const ww = w.w * (1 - Math.abs(yy - 2.5) / 4); g.fillRect(Math.round(w.x - ww / 2), Math.round(w.y + yy), Math.round(ww), 1); }
  }
  // Stadtlichter tauchen unten auf
  if (p > 0.45) {
    const k = (p - 0.45) / 0.55;
    const top = Math.round(H - k * 28);
    g.fillStyle = sanft ? '#2c3442' : '#0e0f15'; g.fillRect(0, top, W, H - top);
    const r = rng(5);
    for (let i = 0; i < 70; i++) { const x = Math.floor(r() * W); const y = top + 2 + Math.floor(r() * 26); if (y < H) { g.fillStyle = r() < 0.7 ? '#e9b85a' : '#f6d48a'; g.fillRect(x, y, 1, 1); } }
  }
  const cx = 120 + Math.round(Math.sin(t / 900) * (sanft ? 3 : 6));
  const cy = 58 + Math.round(Math.sin(t / 1300) * 2);
  if (!sanft) { // Glutspur nach oben
    vorrat.spur ??= [];
    vorrat.spur.push({ x: cx + (vorrat.r() - 0.5) * 4, y: cy - 4, a: 1 });
    vorrat.spur = vorrat.spur.filter((q) => q.a > 0.05);
    for (const q of vorrat.spur) { q.y -= 0.05 * dt; q.a *= 0.96 ** (dt / 16); g.fillStyle = `rgba(255,${Math.round(120 + q.a * 100)},60,${q.a})`; g.fillRect(Math.round(q.x), Math.round(q.y), 1, 1); }
  } else {
    g.fillStyle = 'rgba(255,244,200,0.18)'; g.beginPath(); g.arc(cx, cy, 10, 0, Math.PI * 2); g.fill();
  }
  figurMalen(g, cx, cy, t, sanft);
}

// --- Ablauf --------------------------------------------------------------------------------------------------------

/** Startet die Szene. onDone wird genau einmal gerufen (fertig, übersprungen oder Fenster weg). */
export function zeigeZwischenszene(ui, szene, onDone) {
  const zw = { szene, i: -1, zeile: -1, onDone, fertig: false, raf: 0, timer: [], skipAb: szene.kern ? performance.now() + KS_SKIP_SPERRE : 0 };
  galerieMerke('szenen', szene.id); // Galerie: Szene und ihre Kapitelbilder
  for (const s of szene.shots ?? []) if (s.bild?.szene) galerieMerke('bilder', s.bild.szene);
  ui.zw = zw;
  const el = ui.open('zwischenszene', `
    <div class="zw-buehne">
      <img class="zw-bild" alt="" onerror="this.style.visibility='hidden'">
      <canvas class="zw-canvas" width="${W * 2}" height="${H * 2}"></canvas>
      <div class="zw-balken oben"></div><div class="zw-balken unten"></div>
      <div class="zw-ort"><span class="zw-ort-name"></span><span class="zw-zeit"></span></div>
      <div class="zw-zeile"><span class="zw-wer"></span><span class="zw-text"></span></div>
      <div class="zw-punkte" aria-hidden="true">${szene.shots.map(() => '<i></i>').join('')}</div>
      <div class="zw-knoepfe">
        <button class="zw-skip${szene.kern ? ' gesperrt' : ''}" data-act="skip">${esc(ZW_TEXTE.ueberspringen)} <span class="key">Esc</span><span class="key pad-only" data-pad="B" data-pad-fest>B</span></button>
        <button class="zw-weiter" data-act="weiter">${esc(ZW_TEXTE.weiter)} <span class="key">E</span><span class="key pad-only" data-pad="A" data-pad-fest>A</span></button>
      </div>
    </div>`, 'zw');
  zw.el = el;
  zw.canvas = el.querySelector('.zw-canvas');
  zw.g = zw.canvas.getContext('2d');
  zw.g.imageSmoothingEnabled = false;
  [zw.welt, zw.wg] = leinwand(W, H);
  el.querySelector('[data-act=skip]').onclick = (e) => { e.stopPropagation(); zwUeberspringen(ui); };
  el.querySelector('[data-act=weiter]').onclick = (e) => { e.stopPropagation(); zwWeiter(ui); };
  el.querySelector('.zw-buehne').onclick = () => zwWeiter(ui);
  // Bildfolgen vorladen, damit beim ersten Wechsel nichts aufblitzt
  for (const s of szene.shots ?? []) for (const b of s.folge?.bilder ?? []) { const v = new Image(); v.src = zwBildUrl(b); }
  if (szene.kern) zw.timer.push(setTimeout(() => el.querySelector('.zw-skip')?.classList.remove('gesperrt'), KS_SKIP_SPERRE));
  naechsteEinstellung(ui);
  let last = performance.now();
  const tick = (now) => {
    if (zw.fertig) return;
    if (ui.zw !== zw || ui.modal !== 'zwischenszene' || !zw.el.isConnected) { abschluss(ui, zw, false); return; }
    const dt = Math.min(50, now - last);
    last = now;
    malen(zw, now, dt);
    zeitplan(ui, zw, now);
    zw.raf = requestAnimationFrame(tick);
  };
  zw.raf = requestAnimationFrame(tick);
  return zw;
}

function naechsteEinstellung(ui) {
  const zw = ui.zw;
  zw.i += 1;
  const shot = folgeGedehnt(zw.szene.shots[zw.i]);
  if (!shot) { abschluss(ui, zw, true); return; }
  const el = zw.el;
  zw.shot = shot;
  zw.start = performance.now();
  zw.dauer = shotDauer(shot);
  zw.zeile = -1;
  zw.zeileBis = zw.start + 1000;
  zw.r = rng(1234 + zw.i * 77);
  zw.partikel = partikelNeu(shot.fx ?? [], zw.r);
  zw.vorrat = { r: rng(99 + zw.i), welt: shot.welt && shot.welt !== 'himmel' ? weltVorbereiten(shot.welt) : null };
  const img = el.querySelector('.zw-bild');
  for (const t of zw.folgeTimer ?? []) clearTimeout(t);
  zw.folgeTimer = [];
  const url = zwBildUrl(shot.folge ? shot.folge.bilder[0] : shot.bild);
  if (shot.folge) { // Bildfolge: harte Wechsel im selben Bild-Element, die Kamerafahrt läuft weiter (keine Überblendung, keine Schleife)
    let t = 0;
    shot.folge.bilder.slice(1).forEach((b, k) => {
      t += shot.folge.takt[k] ?? 180;
      zw.folgeTimer.push(setTimeout(() => { if (!zw.fertig && zw.shot === shot) img.src = zwBildUrl(b); }, t));
    });
  }
  // PH C2: Während einer Bildfolge nimmt „Weiter“ nichts an (zwWeiter); der Knopf zeigt das gedimmt, statt kaputt zu wirken
  const weiterKnopf = el.querySelector('[data-act=weiter]');
  weiterKnopf?.classList.toggle('wartet', !!shot.folge);
  if (shot.folge) zw.folgeTimer.push(setTimeout(() => { if (zw.shot === shot) weiterKnopf?.classList.remove('wartet'); }, folgeDauer(shot.folge)));
  img.style.visibility = url ? '' : 'hidden';
  if (url) img.src = url;
  img.classList.toggle('fahrt', !!shot.welt);
  img.style.animation = 'none';
  void img.offsetWidth; // Kamerafahrt neu starten
  img.style.animation = `zw-kamera ${zw.dauer}ms linear both`;
  img.style.setProperty('--zw-x', `${(zw.i % 2 ? 1 : -1) * 2.5}%`);
  el.querySelector('.zw-ort-name').textContent = shot.ort ?? '';
  el.querySelector('.zw-zeit').textContent = shot.zeit ?? '';
  const ort = el.querySelector('.zw-ort');
  ort.classList.remove('an'); void ort.offsetWidth; ort.classList.add('an');
  el.querySelector('.zw-zeile').classList.remove('an');
  el.querySelectorAll('.zw-punkte i').forEach((p, k) => p.classList.toggle('an', k <= zw.i));
  const buehne = el.querySelector('.zw-buehne');
  buehne.classList.remove('blende'); void buehne.offsetWidth; buehne.classList.add('blende');
  // Klang: Pfiff beim Zug, Horn bei der Fähre
  const klang = { zug: 'zug_pfeife', fracht: 'zug_pfeife', faehre: 'vm_faehre_horn' }[shot.fahrzeug];
  try { if (klang) ui.sfx(klang, { volume: 0.5 }); } catch { /* Klang fehlt: egal */ }
}

function zeigeZeile(zw, n) {
  const z = zw.shot.zeilen?.[n];
  const box = zw.el.querySelector('.zw-zeile');
  if (!z) { box.classList.remove('an'); return; }
  const wer = box.querySelector('.zw-wer');
  wer.textContent = z.wer;
  wer.className = `zw-wer${z.p ? ` p${z.p}` : ''}${z.rival ? ' rival' : ''}`;
  if (z.name) wer.setAttribute('data-no-tr', ''); else wer.removeAttribute('data-no-tr');
  box.querySelector('.zw-text').textContent = z.text;
  box.classList.remove('an'); void box.offsetWidth; box.classList.add('an');
}

function zeitplan(ui, zw, now) {
  if (now < zw.zeileBis) return;
  const zeilen = zw.shot.zeilen ?? [];
  if (zw.zeile + 1 < zeilen.length) {
    zw.zeile += 1;
    zeigeZeile(zw, zw.zeile);
    zw.zeileBis = now + zeilenDauer(zeilen[zw.zeile].text);
  } else if ((zeilen.length || now >= zw.start + zw.dauer) && now >= zw.start + folgeEnde(zw.shot)) naechsteEinstellung(ui); // letzte Zeile gelesen (ohne Zeilen: Dauer um), Bildfolge durch
}

function malen(zw, now, dt) {
  const g = zw.g;
  const t = Math.max(0, now - zw.start); // rAF-Zeit kann knapp vor dem Start der Einstellung liegen
  const p = Math.min(1, t / zw.dauer);
  const ruhig = document.documentElement.classList.contains('fx-aus');
  const wg = zw.wg;
  wg.clearRect(0, 0, W, H);
  if (zw.shot.welt) {
    zw.vorrat.dt = dt;
    fahrtMalen(wg, zw.vorrat, zw.shot, t, p, ruhig);
  }
  partikelSchritt(zw.partikel, dt, t, zw.r, wg);
  g.clearRect(0, 0, W * 2, H * 2);
  g.drawImage(zw.welt, 0, 0, W * 2, H * 2);
}

/** Nächste Zeile, sonst nächste Einstellung. */
export function zwWeiter(ui) {
  const zw = ui.zw;
  if (!zw || zw.fertig) return;
  if (zw.shot?.folge && performance.now() < zw.start + folgeDauer(zw.shot.folge)) return; // Bildfolge erst zu Ende laufen lassen
  const zeilen = zw.shot?.zeilen ?? [];
  if (zw.zeile + 1 < zeilen.length) {
    zw.zeile += 1;
    zeigeZeile(zw, zw.zeile);
    zw.zeileBis = performance.now() + zeilenDauer(zeilen[zw.zeile].text);
  } else naechsteEinstellung(ui);
}

export function zwUeberspringen(ui) {
  if (!ui.zw || performance.now() < ui.zw.skipAb) return; // Kernszenen: erst nach 1 s
  abschluss(ui, ui.zw, true);
}

function abschluss(ui, zw, schliessen) {
  if (zw.fertig) return;
  zw.fertig = true;
  cancelAnimationFrame(zw.raf);
  for (const t of [...zw.timer, ...(zw.folgeTimer ?? [])]) clearTimeout(t);
  if (ui.zw === zw) ui.zw = null;
  if (schliessen && ui.modal === 'zwischenszene') ui.close();
  try { zw.onDone?.(); } catch (e) { console.warn('Zwischenszene:', e); }
}

/** Tasten: E / Enter / Leertaste weiter, Esc überspringen. */
export function zwKey(ui, k) {
  if (!ui.zw) { ui.close(); return true; }
  if (k === 'e' || k === 'enter' || k === ' ') { zwWeiter(ui); return true; }
  if (k === 'escape') { zwUeberspringen(ui); return true; }
  return false;
}
