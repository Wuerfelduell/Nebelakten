import { VIEW_W, VIEW_H } from '../world/weltKonstanten.js';

/** Automatisch vergleicht die ganzzahlige Fläche mit dem maximal passenden 16:9-Bild. */
export function bildFaktor(breite, hoehe, modus, touch = false) {
  const passend = Math.min(breite / VIEW_W, hoehe / VIEW_H);
  const ganz = Math.floor(passend);
  if (passend < 2 || (touch && passend < 3)) return Math.max(0.5, Math.floor(passend * 20) / 20);
  if (touch) return ganz;
  if (modus === 'fuellend' || modus === 'auto' && (ganz / passend) ** 2 < 0.7) return passend;
  return ganz;
}
