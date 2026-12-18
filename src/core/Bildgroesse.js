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

/**
 * Höhe für die Bildgröße am Handy (16.12., „Konto erstellen geht nicht“): Öffnet sich die Bildschirmtastatur, schrumpft
 * visualViewport.height, und das ganze Bild würde kleiner. Tippt man dann auf einen Knopf, geht die Tastatur zu, das
 * Bild springt zurück auf volle Größe und der Tipp landet daneben: Es passiert nichts. Solange ein Textfeld den Fokus
 * hat, bleibt deshalb die letzte Höhe ohne Tastatur. merk = { voll } hält diese Höhe zwischen den Aufrufen.
 */
export function fitHoehe(hoehe, { touch = false, tippt = false } = {}, merk = {}) {
  if (touch && tippt && merk.voll > hoehe) return merk.voll;
  if (!tippt) merk.voll = hoehe;
  return hoehe;
}

/** Hat ein Textfeld den Fokus (dann ist am Handy die Bildschirmtastatur offen)? */
export function istTextfeld(el) {
  if (!el) return false;
  if (el.isContentEditable || el.tagName === 'TEXTAREA') return true;
  return el.tagName === 'INPUT' && !['range', 'checkbox', 'radio', 'button', 'submit', 'file', 'color'].includes(el.type);
}
