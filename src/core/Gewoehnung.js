// Gegner lernen dich kennen (Ideensammlung 2026-11-26, gebaut 2026-11-29). Ohne Phaser, in Node testbar.
//
// Im Kampf: Wer dieselbe Fertigkeit mehrmals hintereinander gegen denselben Gegner einsetzt, wird durchschaut.
// Die ersten drei Einsätze in Folge wirken voll, danach verliert jeder weitere GEWOEHNUNG.schritt
// seiner Wucht (bis GEWOEHNUNG.min). Ein anderer Zug (auch der einfache Angriff) bricht die Reihe. Jeder
// Spieler hat seine eigene Reihe, im Koop liest der Gegner beide getrennt.
//
// Über Kämpfe hinweg: Das Bestiarium zählt, welche Fertigkeit du gegen eine Gegnerart einsetzt. Hast du die Art
// oft besiegt (RUF.wins) und eine Fertigkeit oft genug gegen sie benutzt (RUF.uses), hat sich das herumgesprochen:
// Gegner dieser Art kommen vorbereitet in den Kampf, ihre Reihe für deinen Lieblingszug steht schon auf 1.
// Der Lieblingszug wird also schon beim dritten Einsatz in Folge schwächer. Wechselst du ab, merkst du nichts.

export const GEWOEHNUNG = { frei: 3, schritt: 0.1, min: 0.7 };
export const RUF = { wins: 8, uses: 15 };

/** Wirkfaktor eines Einsatzes, wenn dieselbe Fertigkeit schon `vorher`-mal in Folge gegen diesen Gegner kam. */
export function gewoehnMult(vorher) {
  if (!(vorher >= GEWOEHNUNG.frei)) return 1;
  return Math.max(GEWOEHNUNG.min, Math.round((1 - GEWOEHNUNG.schritt * (vorher - GEWOEHNUNG.frei + 1)) * 100) / 100);
}

/** Abschlag in Prozent (für Anzeigen), 0 wenn voll. */
export const gewoehnProzent = (vorher) => Math.round((1 - gewoehnMult(vorher)) * 100);

/** Zählt die Fertigkeiten keiner Wirkung (Fertigkeiten ohne Schaden lesen Gegner nicht mit). */
export const zaehltFuerGewoehnung = (skillId, sk) => skillId !== 'attack' && (sk?.hits ?? 0) > 0;

/**
 * Lieblingszug gegen eine Gegnerart aus den Bestiar-Zählungen: die meistgenutzte der übergebenen Fertigkeiten,
 * wenn die Art oft genug besiegt und der Zug oft genug benutzt wurde. Sonst null.
 */
export function lieblingszug(eintrag, skillIds) {
  if (!eintrag || (eintrag.wins ?? 0) < RUF.wins) return null;
  let best = null;
  for (const id of skillIds) {
    const n = eintrag.zuege?.[id] ?? 0;
    if (n >= RUF.uses && (!best || n > best.n)) best = { id, n };
  }
  return best?.id ?? null;
}
