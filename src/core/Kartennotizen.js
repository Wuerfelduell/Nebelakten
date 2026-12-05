// Eigene Kartenmarkierungen (Seb 2026-11-29): Auf der Stadtkarte jeder Stadt setzt man eigene Markierungen mit einem
// Symbol und einer kurzen Notiz („Händler mit Moorwurz“, „Hier Elite gesehen“), bearbeitet, verschiebt und löscht sie.
// Sie gehören zum Spielstand und beiden Spielern gemeinsam: Im lokalen wie im Online-Koop sehen beide dieselben
// Markierungen (der Online-Gast sieht die Karte des Hosts). Keine Spielwirkung, reine Merkhilfe.
//
// Koordinaten wie die Ortsmarker der Stadtkarte: 480×270 (travel.json pins).

/** Symbole als 8×8-Pixelbilder (x = gesetzt), damit sie unabhängig von der Schrift scharf im Pixel-Stil bleiben. */
export const KARTEN_SYMBOLE = [
  { id: 'stern', name: 'Stern', farbe: '#f2c94c', px: ['...xx...', '...xx...', 'xxxxxxxx', '.xxxxxx.', '..xxxx..', '.xxxxxx.', '.xx..xx.', 'x......x'] },
  { id: 'gefahr', name: 'Gefahr', farbe: '#e0503c', px: ['...xx...', '..xxxx..', '..x..x..', '.xx..xx.', '.xxxxxx.', 'xxx..xxx', 'xxxxxxxx', '........'] },
  { id: 'frage', name: 'Frage', farbe: '#7fb6e8', px: ['..xxxx..', '.xx..xx.', '.....xx.', '....xx..', '...xx...', '...xx...', '........', '...xx...'] },
  { id: 'kreuz', name: 'Kreuz', farbe: '#d8d0c0', px: ['xx....xx', 'xxx..xxx', '.xxxxxx.', '..xxxx..', '..xxxx..', '.xxxxxx.', 'xxx..xxx', 'xx....xx'] },
  { id: 'handel', name: 'Handel', farbe: '#e8b04a', px: ['..xxxx..', '.xxxxxx.', 'xxx..xxx', 'xx.xx.xx', 'xx.xx.xx', 'xxx..xxx', '.xxxxxx.', '..xxxx..'] },
  { id: 'freund', name: 'Freund', farbe: '#e87aa0', px: ['.xx..xx.', 'xxxxxxxx', 'xxxxxxxx', 'xxxxxxxx', '.xxxxxx.', '..xxxx..', '...xx...', '........'] },
  { id: 'auge', name: 'Auge', farbe: '#9ad08a', px: ['........', '..xxxx..', '.x....x.', 'x..xx..x', 'x..xx..x', '.x....x.', '..xxxx..', '........'] },
  { id: 'fahne', name: 'Fahne', farbe: '#b48ae8', px: ['xxxxxx..', 'xxxxxxx.', 'xxxxxx..', 'xxxxx...', 'x.......', 'x.......', 'x.......', 'x.......'] },
];
/** Höchstens so viele Markierungen je Stadt und so viele Zeichen je Notiz. */
export const KARTEN_NOTIZ_MAX = 30;
export const KARTEN_NOTIZ_LAENGE = 40;
const W = 480;
const H = 270;
const RAND = 6;

const symbolOf = (id) => KARTEN_SYMBOLE.find((s) => s.id === id) ?? KARTEN_SYMBOLE[0];
const klemm = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(Number(v) || 0)));
const text = (t) => String(t ?? '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, KARTEN_NOTIZ_LAENGE);
const stadt = (c) => (typeof c === 'string' && !Object.hasOwn(Object.prototype, c) && /^[a-z0-9_]{1,40}$/.test(c) ? c : null);

/** Eine Markierung säubern (aus dem Spielstand oder einer Eingabe); null, wenn sie nicht taugt. */
function sauber(n) {
  if (!n || typeof n !== 'object') return null;
  const id = typeof n.id === 'string' && /^[a-z0-9]{1,16}$/.test(n.id) ? n.id : null;
  if (!id) return null;
  return { id, x: klemm(n.x, RAND, W - RAND), y: klemm(n.y, RAND, H - RAND), sym: symbolOf(n.sym).id, text: text(n.text) };
}

/** Pixelbild eines Symbols als kleines SVG (skaliert ohne Weichzeichnen, mit dunklem Rand für jede Kartenfarbe). */
export function symbolSvg(id, cls = 'ksym') {
  const s = symbolOf(id);
  const rects = [];
  s.px.forEach((row, y) => [...row].forEach((c, x) => { if (c === 'x') rects.push(`M${x + 1} ${y + 1}h1v1h-1z`); }));
  const d = rects.join('');
  return `<svg class="${cls}" viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true">`
    + `<path d="${d}" fill="#120e10" transform="translate(0.5 0.5)"/><path d="${d}" fill="${s.farbe}"/></svg>`;
}

export const kartennotizenMethods = {
  /** Markierungen einer Stadt (Kopie, sortiert wie gesetzt). */
  kartenNotizen(city) {
    return (this.kartennotizen?.[city] ?? []).map((n) => ({ ...n }));
  },

  /** Neue Markierung setzen. Liefert { ok, notiz } oder { ok: false, text }. */
  setzeKartenNotiz(city, { x, y, sym = 'stern', text: t = '' } = {}) {
    const c = stadt(city);
    if (!c) return { ok: false, text: 'Keine Stadtkarte.' };
    this.kartennotizen ??= {};
    const list = this.kartennotizen[c] ?? (this.kartennotizen[c] = []);
    if (list.length >= KARTEN_NOTIZ_MAX) return { ok: false, text: `Höchstens ${KARTEN_NOTIZ_MAX} Markierungen je Stadt. Lösche zuerst eine alte.` };
    let id;
    do {
      this.kartenNotizNr = this.kartenNotizNr < Number.MAX_SAFE_INTEGER ? this.kartenNotizNr + 1 : 1;
      id = `m${this.kartenNotizNr.toString(36)}`;
    } while (list.some((n) => n.id === id));
    const notiz = sauber({ id, x, y, sym, text: t });
    list.push(notiz);
    this.emit?.('changed');
    return { ok: true, notiz: { ...notiz } };
  },

  /** Symbol, Notiz oder Ort einer Markierung ändern. */
  aendereKartenNotiz(city, id, patch = {}) {
    const list = this.kartennotizen?.[city];
    const i = list?.findIndex((n) => n.id === id) ?? -1;
    if (i < 0) return { ok: false, text: 'Markierung nicht gefunden.' };
    list[i] = sauber({ ...list[i], ...patch, id });
    this.emit?.('changed');
    return { ok: true, notiz: { ...list[i] } };
  },

  loescheKartenNotiz(city, id) {
    const list = this.kartennotizen?.[city];
    const i = list?.findIndex((n) => n.id === id) ?? -1;
    if (i < 0) return { ok: false };
    list.splice(i, 1);
    if (!list.length) delete this.kartennotizen[city];
    this.emit?.('changed');
    return { ok: true };
  },

  serializeKartennotizen() {
    const out = {};
    for (const [c, list] of Object.entries(this.kartennotizen ?? {})) if (list?.length) out[c] = list.map((n) => ({ ...n }));
    return Object.keys(out).length ? { kartennotizen: out, kartenNotizNr: this.kartenNotizNr ?? 0 } : {};
  },

  /** Laden (auch alte Stände ohne Markierungen): alles Unbrauchbare fällt weg, doppelte Kennungen auch. */
  loadKartennotizen(data) {
    this.kartennotizen = {};
    this.kartenNotizNr = Number.isSafeInteger(data?.kartenNotizNr) ? Math.max(0, data.kartenNotizNr) : 0;
    const raw = data?.kartennotizen;
    if (!raw || typeof raw !== 'object') return;
    for (const [c, list] of Object.entries(raw)) {
      if (!stadt(c) || !Array.isArray(list)) continue;
      const seen = new Set();
      const clean = list.map(sauber).filter((n) => n && !seen.has(n.id) && seen.add(n.id)).slice(0, KARTEN_NOTIZ_MAX);
      if (clean.length) this.kartennotizen[c] = clean;
    }
  },
};
