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

/**
 * Fußzeilen eines Kampfblatts je Frame (Anteil der Framehöhe). Gemessen wird je Animation (Reihe):
 * die unterste deckende Zeile über alle Frames der Animation gilt für jeden ihrer Frames. So bleiben
 * Sprünge innerhalb einer Animation erhalten, aber Reihen, deren Boden höher gezeichnet ist (z. B. Treffer
 * oder Angriff), stehen trotzdem auf dem Schatten. Frames ohne Animation nehmen die Ruhe-Fußzeile.
 */
function messen(scene, sheet) {
  if (gemessen.has(sheet)) return gemessen.get(sheet);
  let wert = null;
  try {
    if (scene.textures.exists(sheet)) {
      const anims = battleSheetDef(scene, sheet)?.animations ?? {};
      const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      const boden = new Map();
      const bodenVon = (n) => {
        if (!boden.has(n)) boden.set(n, frameBoden(scene, sheet, n, ctx));
        return boden.get(n);
      };
      const jeFrame = new Map();
      let hoehe = null;
      for (const a of Object.values(anims)) {
        const m = (a?.frames ?? []).map(bodenVon).filter(Boolean);
        if (!m.length) continue;
        hoehe ??= m[0].hoehe;
        const fuss = Math.max(...m.map((x) => x.boden));
        for (const n of a.frames) jeFrame.set(String(n), Math.max(jeFrame.get(String(n)) ?? 0, fuss));
      }
      const idleFrames = anims.idle?.frames ?? [0];
      const idle = idleFrames.map(bodenVon).filter(Boolean);
      if (idle.length) {
        hoehe ??= idle[0].hoehe;
        wert = { ruhe: Math.max(...idle.map((x) => x.boden)) / hoehe, frames: new Map([...jeFrame].map(([n, b]) => [n, b / hoehe])) };
      }
    }
  } catch { wert = null; } // z. B. ohne Canvas (Tests): Ursprung bleibt
  gemessen.set(sheet, wert);
  return wert;
}

/** Fußzeile der Ruhebilder als Anteil der Framehöhe (0..1) oder null, wenn nicht messbar. */
export function fussAnteil(scene, sheet) {
  return messen(scene, sheet)?.ruhe ?? null;
}

const gesetzt = new Set();

/**
 * Ursprung nach unten nur dann anheben, wenn unter den Füßen Luft ist; schwebende Blätter bleiben.
 * Setzt zusätzlich je Frame einen eigenen Drehpunkt (Phaser übernimmt ihn bei jedem Framewechsel),
 * damit auch Angriff, Treffer und Niederlage auf dem Boden stehen.
 */
export function fussOrigin(scene, sheet, originY) {
  if (SCHWEBEN.test(sheet)) return originY;
  const m = messen(scene, sheet);
  if (!m || m.ruhe === null) return originY;
  if (!gesetzt.has(sheet)) {
    gesetzt.add(sheet);
    const tex = scene.textures.get(sheet);
    for (const name of tex.getFrameNames()) {
      const fuss = m.frames.get(String(name)) ?? m.ruhe;
      const f = tex.get(name);
      f.customPivot = true;
      f.pivotX = 0.5;
      f.pivotY = Math.min(originY, fuss);
    }
  }
  return Math.min(originY, m.ruhe);
}
