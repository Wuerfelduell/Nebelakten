// Eingelesene JSON-Werte dürfen weder Typumwandlungen noch geerbte Tabelleneinträge auslösen.
export const hatId = (tabelle, id) => typeof id === 'string' && Object.hasOwn(tabelle ?? {}, id);
export const texte = (wert) => Array.isArray(wert) ? wert.filter((t) => typeof t === 'string') : [];
export const zahl = (wert, min, max, ersatz) => Number.isFinite(wert) ? Math.min(max, Math.max(min, wert)) : ersatz;

export function standPosition(p) {
  if (Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)) return p;
  if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) return { x: p.x, y: p.y }; // alte Stände
  return null;
}

export function standInventar(items, roh) {
  return Object.fromEntries(Object.entries(roh ?? {}).filter(([id, n]) => hatId(items, id) && Number.isSafeInteger(n) && n > 0));
}

// Die Handelsprobe benutzt beide Listen, sobald sie läuft. Andere Pfade speichern dieselben
// Felder nur, wenn die betreffende Prüfung sie schon angelegt hat.
export function standPruefungen(p) {
  const out = {};
  if (p.seq5 && typeof p.seq5 === 'object' && !Array.isArray(p.seq5)) {
    const st = { ...p.seq5 };
    for (const k of ['asked', 'convinced', 'bought', 'sold']) {
      if (Object.hasOwn(st, k) || (p.id === 'sq_waage' && st.armed && (k === 'bought' || k === 'sold'))) st[k] = texte(st[k]);
    }
    out.seq5 = st;
  }
  if (p.hoch && typeof p.hoch === 'object' && !Array.isArray(p.hoch)) {
    out.hoch = { ...p.hoch };
    if (Object.hasOwn(p.hoch, 'maps')) out.hoch.maps = texte(p.hoch.maps);
  }
  return out;
}
