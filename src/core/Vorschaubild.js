import { THUMB_MAX } from './Spielstaende.js';

/**
 * Vorschaubild für die Spielstand-Karten: der aktuelle Spielbildschirm, verkleinert auf 160×90 und als JPEG.
 * Genommen direkt nach einem gezeichneten Bild (postrender), damit der WebGL-Puffer gültig ist. Fast schwarze Bilder
 * (Überblendung beim Ortswechsel) werden verworfen. Ergebnis: Daten-URL ≤ THUMB_MAX oder null.
 */
export const THUMB_W = 160;
export const THUMB_H = 90;

/** Mittlere Helligkeit (0–255) aus RGBA-Pixeldaten; jedes 4. Pixel reicht. */
export function helligkeit(px) {
  let sum = 0, n = 0;
  for (let i = 0; i < px.length; i += 16) { sum += px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11; n++; }
  return n ? sum / n : 0;
}

export function grabThumb(game, { minHell = 10 } = {}) {
  const canvas = game?.canvas;
  if (!canvas || typeof document === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    let done = false;
    const take = () => {
      if (done) return;
      done = true;
      game.events.off('postrender', take);
      try {
        const w = canvas.width, h = canvas.height;
        if (!w || !h) { resolve(null); return; }
        // Ausschnitt im Seitenverhältnis 16:9 aus der Mitte (Handy hochkant o. Ä. wird beschnitten statt verzerrt)
        const ziel = THUMB_W / THUMB_H;
        const sw = Math.min(w, h * ziel), sh = Math.min(h, w / ziel);
        const c = Object.assign(document.createElement('canvas'), { width: THUMB_W, height: THUMB_H });
        const ctx = c.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'medium';
        ctx.drawImage(canvas, (w - sw) / 2, (h - sh) / 2, sw, sh, 0, 0, THUMB_W, THUMB_H);
        if (helligkeit(ctx.getImageData(0, 0, THUMB_W, THUMB_H).data) < minHell) { resolve(null); return; }
        for (const q of [0.72, 0.55, 0.4]) {
          const url = c.toDataURL('image/jpeg', q);
          if (url.startsWith('data:image/jpeg') && url.length <= THUMB_MAX) { resolve(url); return; }
        }
        resolve(null);
      } catch { resolve(null); }
    };
    game.events.on('postrender', take);
    setTimeout(take, 250); // Spiel steht (gedrosselter Tab): direkt nehmen
  });
}
