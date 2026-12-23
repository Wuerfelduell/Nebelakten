// Weiche Wasserränder: eine Decklage über dem Boden rundet eckige Wasserflächen ab.
// Das Wasser darunter bleibt unverändert (und animiert weiter); die Decklage malt nur
// Ufer, Salzkruste und abgerundete Ecken auf die Randfelder des Wassers.
// Blatt erzeugt mit tools/kulisse/ufer_kanten.py (8 Spalten à 16 px, eine Zelle je Nachbarmuster).

/**
 * Thema → Blatt, Wasserzeichen, Zeichen, die als nass gelten (Steg und Pfähle stehen im Wasser), und
 * Bodenbeläge, deren PU-Wasserkante entfällt (die Decklage malt die Uferlinie selbst, sonst käme sie doppelt).
 */
export const UFER = {
  s_salzwatt: { blatt: 'ufer_salzwatt', wasser: '~', nass: '~PY', ohneKante: ['Schlick'] },
  w_altstadt: { blatt: 'ufer_altstadt', wasser: '~', nass: '~PY', ohneKante: ['Schlick'] },
};
// Vergessmoor geprüft (23.12.): dort wirkte es nicht klar besser (Binsenkante ging verloren) → bleibt wie es ist.
export const UFER_BLAETTER = {
  ufer_salzwatt: 'tilesets/ufer_salzwatt.png', ufer_altstadt: 'tilesets/ufer_altstadt.png',
};
const ZELLEN = 46;

// Bit 0–3 = N, O, S, W Land; Bit 4–7 = NO, SO, SW, NW Land. Zelle je Muster, -1 = kein Ufer.
const LUT = [-1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0, 1, 2, 16, 4, 5, 6, 17, 8, 9, 10, 18, 12, 13, 14, 19, 20, 1, 2, 3, 4, 5, 6, 21, 22, 9, 10, 11, 12, 13, 14, 23, 20, 1, 2, 16, 4, 5, 6, 24, 22, 9, 10, 18, 12, 13, 14, 25, 26, 27, 28, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 29, 26, 27, 28, 16, 4, 5, 6, 17, 8, 9, 10, 18, 12, 13, 14, 30, 31, 27, 28, 3, 4, 5, 6, 21, 22, 9, 10, 11, 12, 13, 14, 32, 31, 27, 28, 16, 4, 5, 6, 24, 22, 9, 10, 18, 12, 13, 14, 33, 0, 34, 2, 35, 4, 36, 6, 7, 8, 9, 10, 11, 12, 13, 14, 37, 0, 34, 2, 38, 4, 36, 6, 17, 8, 9, 10, 18, 12, 13, 14, 39, 20, 34, 2, 35, 4, 36, 6, 21, 22, 9, 10, 11, 12, 13, 14, 40, 20, 34, 2, 38, 4, 36, 6, 24, 22, 9, 10, 18, 12, 13, 14, 41, 26, 42, 28, 35, 4, 36, 6, 7, 8, 9, 10, 11, 12, 13, 14, 43, 26, 42, 28, 38, 4, 36, 6, 17, 8, 9, 10, 18, 12, 13, 14, 44, 31, 42, 28, 35, 4, 36, 6, 21, 22, 9, 10, 11, 12, 13, 14, 45, 31, 42, 28, 38, 4, 36, 6, 24, 22, 9, 10, 18, 12, 13, 14];
const RICHTUNG = [[0, -1], [1, 0], [0, 1], [-1, 0], [1, -1], [1, 1], [-1, 1], [-1, -1]];

export const UFER_TILE_KEYS = Object.keys(UFER_BLAETTER).flatMap((b) => Array.from({ length: ZELLEN }, (_, i) => `${b}_${i}`));
export const UFER_TILE_CELLS = Object.fromEntries(UFER_TILE_KEYS.map((k) => [k, [k.replace(/_\d+$/, ''), Number(k.match(/\d+$/)[0]), null]]));

/** Decklagen-Schlüssel für ein Feld oder null. Kartenrand zählt als Wasser (offenes Meer). */
export function uferKey(rows, x, y, theme) {
  const u = UFER[theme];
  if (!u || rows[y][x] !== u.wasser) return null;
  let maske = 0;
  RICHTUNG.forEach(([dx, dy], i) => {
    const c = rows[y + dy]?.[x + dx];
    if (c !== undefined && !u.nass.includes(c)) maske |= 1 << i;
  });
  const z = LUT[maske];
  return z < 0 ? null : `${u.blatt}_${z}`;
}
