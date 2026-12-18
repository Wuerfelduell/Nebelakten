// Maße und Zeiten der Kampfbühne (CombatScene und ihre Teil-Dateien).
import { kampfJetzt } from '../core/Zugang.js';

// Kampfbildschirm in Seitenansicht: Spieler links, Gegner rechts, Bodenstreifen unten.
// Die Regeln stecken in core/Combat.js, hier nur Timing, Eingabe und Animation.

// Die ganze Bühne (Kulisse + Figuren) sitzt STAGE_LIFT Pixel höher, damit das Kampfmenü unten
// die Füße von Spieler und Gegner nicht verdeckt. Den frei werdenden Streifen unten füllt ein dunkler Boden.
export const STAGE_LIFT = 32;

export const GROUND_Y = 200 - STAGE_LIFT;

/** Seb 08.12.: alle Kampffiguren (Ermittler, Gestalt, Gegner, Elite, Boss) in EINER Pixelgröße. Größenunterschiede kommen nur aus der Zeichnung. */
export const KAMPF_SKALA = 1.5;

export const PLAYER_X = 140;

export const ENEMY_X = 345;

export const RING_LEAD = 750; // so lange vor dem Einschlag erscheint der Ring

export const TELEGRAPH = 650; // Ankündigung vor der ersten Attacke

export const BAR = { x: 140, y: 96, w: 200, h: 8 };

export const now = () => kampfJetzt(); // Barrierefreiheit: Kampfuhr läuft bei langsamem Kampftempo langsamer (core/Zugang.js)

export const P2_TINT = 0x9ab8ff; // Spieler 2: gleiche Figur, kühler Mantel

// Zu zweit stehen die Spieler versetzt: Spieler 1 vorn, Spieler 2 dahinter
export const DUO_HOMES = { 1: { x: PLAYER_X + 12, y: GROUND_Y + 10 }, 2: { x: PLAYER_X - 46, y: GROUND_Y + 20 } };

// Gegnergruppen: Plätze je Gruppengröße (dx/dy zur gewohnten Gegnerposition), der Anführer steht vorn
export const FOE_SLOTS = {
  1: [{ dx: 0, dy: 0 }],
  2: [{ dx: -18, dy: 4 }, { dx: 62, dy: -8 }],
  3: [{ dx: -28, dy: 6 }, { dx: 38, dy: -10 }, { dx: 92, dy: 8 }],
};

/** Seb 17.12. (Boss-Video): Begleiter standen halb hinter dem großen Boss („steht irgendwo herum“). Bei einem Boss rückt der Boss
 * nach hinten rechts, die Begleiter stehen frei davor, Richtung Ermittler. */
export const BOSS_FOE_SLOTS = {
  2: [{ dx: 40, dy: -6 }, { dx: -72, dy: 8 }],
  3: [{ dx: 46, dy: -8 }, { dx: -64, dy: 10 }, { dx: -120, dy: 0 }],
};
