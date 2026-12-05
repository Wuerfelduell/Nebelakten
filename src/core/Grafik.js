// Grafik-Einstellung „Wettereffekte“ (Optionen im Haupt- und Pausenmenü): voll, sparsam oder aus.
// Gespeichert pro Gerät (localStorage), nicht im Spielstand. Ohne Eintrag: Handys und Tablets sparsam, sonst voll.
// Wirkt nur auf die Optik (Regen, Schnee, Nebelbänke, Lichtkegel, Funken, Dampf …), nie auf die Kampfwirkung des Wetters.
const KEY = 'nebelakten-wetterfx';
export const FX_STUFEN = ['voll', 'sparsam', 'aus'];
export const FX_NAMEN = { voll: 'Voll', sparsam: 'Sparsam', aus: 'Aus' };

function standard() {
  try {
    const touch = globalThis.matchMedia?.('(pointer: coarse)')?.matches || (globalThis.navigator?.maxTouchPoints ?? 0) > 1;
    return touch ? 'sparsam' : 'voll';
  } catch { return 'voll'; }
}

let stufe = null;
const hoerer = new Set();

export function fxStufe() {
  if (stufe) return stufe;
  let s = null;
  try { s = globalThis.localStorage?.getItem(KEY); } catch { /* kein Speicher */ }
  stufe = FX_STUFEN.includes(s) ? s : standard();
  return stufe;
}

export function setFxStufe(s) {
  if (!FX_STUFEN.includes(s)) return;
  stufe = s;
  try { globalThis.localStorage?.setItem(KEY, s); } catch { /* egal */ }
  for (const fn of hoerer) { try { fn(s); } catch { /* eine Szene darf die anderen nicht stören */ } }
}

/** Nächste Stufe (dir +1/−1, ohne Richtung reihum). */
export function stepFxStufe(dir = 1) {
  const i = FX_STUFEN.indexOf(fxStufe());
  setFxStufe(FX_STUFEN[(i + (dir < 0 ? FX_STUFEN.length - 1 : 1)) % FX_STUFEN.length]);
  return stufe;
}

/** Auf Änderungen hören; gibt die Abmeldung zurück. */
export function onFxStufe(fn) {
  hoerer.add(fn);
  return () => hoerer.delete(fn);
}

/** Nur für Tests. */
export function _resetFxStufe() { stufe = null; }

// Grafik-Einstellung „Licht“ (dynamisches Licht bei Nacht, world/lichtPlan.js): voll, sparsam oder aus.
// Voll: Dämmerung, Wetter, Flackern, Blitze hellen auf, Zauber leuchten. Sparsam: dasselbe ohne Flackern und Blitzaufhellen
// (Handy-Standard). Aus: keine Lichtkreise und Schimmer mehr, nur eine gleichmäßige, ruhige Abdunklung, die selten neu gezeichnet wird.
// Rein optisch, wirkt nie auf Kampf oder Spielwerte.
const LICHT_KEY = 'nebelakten-licht';
export const LICHT_STUFEN = FX_STUFEN;
export const LICHT_NAMEN = FX_NAMEN;
let lichtStufeNow = null;
const lichtHoerer = new Set();

export function lichtStufe() {
  if (lichtStufeNow) return lichtStufeNow;
  let s = null;
  try { s = globalThis.localStorage?.getItem(LICHT_KEY); } catch { /* kein Speicher */ }
  lichtStufeNow = LICHT_STUFEN.includes(s) ? s : standard();
  return lichtStufeNow;
}

export function setLichtStufe(s) {
  if (!LICHT_STUFEN.includes(s)) return;
  lichtStufeNow = s;
  try { globalThis.localStorage?.setItem(LICHT_KEY, s); } catch { /* egal */ }
  for (const fn of lichtHoerer) { try { fn(s); } catch { /* eine Szene darf die anderen nicht stören */ } }
}

export function stepLichtStufe(dir = 1) {
  const i = LICHT_STUFEN.indexOf(lichtStufe());
  setLichtStufe(LICHT_STUFEN[(i + (dir < 0 ? LICHT_STUFEN.length - 1 : 1)) % LICHT_STUFEN.length]);
  return lichtStufeNow;
}

export function onLichtStufe(fn) {
  lichtHoerer.add(fn);
  return () => lichtHoerer.delete(fn);
}

/** Nur für Tests. */
export function _resetLichtStufe() { lichtStufeNow = null; }
