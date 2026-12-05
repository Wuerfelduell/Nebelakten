/**
 * Überlagerungen und Effekte in der Spielpalette (tools/art/overlays/overlays.py, manifest-overlays.json, Bilder docs/art/agent-overlays/).
 * Alpha im Bild binär; Deckkraft und Mischart stehen im Manifest (wie bei den Wetterkacheln C_08, die das Spiel mit setAlpha zeichnet).
 * Eingesetzt: Glühwürmchen nachts über dem Vergessmoor (Deko mit Schleifenanimation, nur mit Nachtflag sichtbar).
 * Alle übrigen Blätter setzt world/OverlayFx.js je nach Wetter, Tageszeit, Nebelnacht und Ort (abschaltbar unter Optionen → Wettereffekte).
 */
import { NIGHT_FLAG } from '../core/Clock.js';

/** Schlüssel → [Bildbreite, Bildhöhe] je Einzelbild */
export const OVERLAY_SHEETS = { ov_regenschleier: [64, 64], ov_schneefall: [64, 64], ov_nebelbank: [64, 64], ov_lichtkegel: [48, 64], ov_gluehwuermchen: [64, 64],
  ov_funkenflug: [32, 64], ov_gullydampf: [32, 48], ov_mondlicht: [64, 64], ov_staubtanz: [32, 48], ov_gischt: [64, 32] };

/** Glühwürmchen über offenen Moorflächen des Vergessmoors (Kachelmitte, 64er-Flecken) */
export const GLUEHWUERMCHEN_ORTE = { wx_vergessmoor: [[8, 10], [22, 20], [34, 26], [46, 6], [12, 25], [50, 19]] };

export function applyOverlayEinsatz(content) {
  for (const [id, orte] of Object.entries(GLUEHWUERMCHEN_ORTE)) {
    const m = content.maps?.[id];
    if (!m?.rows) continue;
    m.decor ??= [];
    for (const tile of orte) {
      m.decor.push({ sprite: 'ov_gluehwuermchen', anim: ['ov_gluehwuermchen', 'loop'], tile, offset: [0, 0], origin: [0.5, 0.5], alpha: 0.9, depth: 3900,
        kulisse: 'overlay', visible_if: { requires_flags: [NIGHT_FLAG] } });
    }
  }
}
