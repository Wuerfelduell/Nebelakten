// Fußlinie der Kampfgegner (Seb 14.12.: „Hund schwebt“).
// Viele Kampfblätter haben unter den Füßen leere Pixelzeilen (meist 3). Ohne Korrektur steht die Figur
// mit der untersten Bildzeile auf dem Boden und schwebt bei Skala 1,5 bis zu 9 px über ihrem Schatten.
// Hier wird die echte Fußzeile aus den Ruhebildern gemessen (unterste deckende Zeile über alle Idle-Frames).
import { battleSheetDef } from './assets.js';

/** Blätter, die absichtlich schweben (Geister, Vögel, Lichtwesen): bleiben bei ihrem Ursprung. */
export const SCHWEBEN = /geist|kraehe|moewe|spiegelschatten|grauer_schleier|nachhall|sternlicht|lichtbrut|weisslicht|irrlicht/;

const ALPHA_MIN = 40;
const gemessen = new Map();

/** Unterste deckende Zeile + 1 eines Frames, gezählt in voller Framehöhe (auch bei beschnittenen Atlas-Frames). */
function frameBoden(scene, sheet, name, ctx) {
  const f = scene.textures.getFrame(sheet, name);
  const img = f?.source?.image;
  if (!img || !f.cutWidth || !f.cutHeight) return null;
  const c = ctx.canvas;
  c.width = f.cutWidth;
  c.height = f.cutHeight;
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.drawImage(img, f.cutX, f.cutY, f.cutWidth, f.cutHeight, 0, 0, f.cutWidth, f.cutHeight);
  const d = ctx.getImageData(0, 0, c.width, c.height).data;
  const versatz = f.trimmed ? (f.data?.spriteSourceSize?.y ?? 0) : 0;
  for (let y = c.height - 1; y >= 0; y--) {
    for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > ALPHA_MIN) return { boden: versatz + y + 1, hoehe: f.realHeight };
  }
  return null;
}

/** Fußzeile eines Kampfblatts als Anteil der Framehöhe (0..1) oder null, wenn nicht messbar. */
export function fussAnteil(scene, sheet) {
  if (gemessen.has(sheet)) return gemessen.get(sheet);
  let wert = null;
  try {
    if (scene.textures.exists(sheet)) {
      const frames = battleSheetDef(scene, sheet)?.animations?.idle?.frames ?? [0];
      const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      const m = frames.map((n) => frameBoden(scene, sheet, n, ctx)).filter(Boolean);
      if (m.length) wert = Math.max(...m.map((x) => x.boden)) / m[0].hoehe;
    }
  } catch { wert = null; } // z. B. ohne Canvas (Tests): Ursprung bleibt
  gemessen.set(sheet, wert);
  return wert;
}

/** Ursprung nach unten nur dann anheben, wenn unter den Füßen Luft ist; schwebende Blätter bleiben. */
export function fussOrigin(scene, sheet, originY) {
  if (SCHWEBEN.test(sheet)) return originY;
  const fuss = fussAnteil(scene, sheet);
  return fuss !== null && fuss < originY ? fuss : originY;
}
