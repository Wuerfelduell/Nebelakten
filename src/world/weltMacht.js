// Aura/Gestalt-Stärke je Sequenz und der Gefahrenrand am Bildschirm.
/**
 * Ständige Aura und Gestalt je Sequenz (Seb 2026-11-26): mit jeder Stufe ab Seq 4 brutaler, damit sich ein Aufstieg anfühlt.
 * scale/alpha der Aura, puls (Atmen), funken je Sekunde, rot = Anteil blutroter Funken, licht = Radius, welle = ms zwischen
 * Bodenwellen, gestalt = Größe der mythischen Gestalt.
 */
export const MACHT = {
  4: { scale: 1, alpha: 1, puls: 0.06, funken: 0.6, rot: 0, licht: 0, welle: 0, gestalt: 1 },
  3: { scale: 1.3, alpha: 1.3, puls: 0.15, funken: 3, rot: 0, licht: 55, welle: 0, gestalt: 1.15 },
  2: { scale: 1.65, alpha: 1.6, puls: 0.28, funken: 7, rot: 0.35, licht: 85, welle: 2600, gestalt: 1.32 },
  1: { scale: 2.1, alpha: 1.9, puls: 0.42, funken: 14, rot: 0.6, licht: 125, welle: 1300, gestalt: 1.5 },
};

const MACHT_LEER = { scale: 1, alpha: 1, puls: 0, funken: 0, rot: 0, licht: 0, welle: 0, gestalt: 1 };

/**
 * Gefahrenrand: dunkler Rost, der vom Bildschirmrand weich nach innen ausläuft (2-px-Blöcke, geordnet gerastert,
 * damit es zum Pixelbild passt). Einmal je Größe gebaut.
 */
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export function gefahrRand(scene, w, h) {
  const key = `gefahr_rand_${w}x${h}`;
  if (scene.textures.exists(key)) return key;
  const tex = scene.textures.createCanvas(key, w, h);
  const ctx = tex.getContext();
  const reach = Math.min(w, h) * 0.22; // so weit reicht der Rand ins Bild
  const B = 2;
  for (let y = 0; y < h; y += B) {
    for (let x = 0; x < w; x += B) {
      const dx = Math.min(x, w - B - x);
      const dy = Math.min(y, h - B - y);
      // innere Kante als abgerundetes Rechteck: Ecken laufen rund aus statt mit Naht
      const d = dx < reach && dy < reach ? Math.max(0, reach - Math.hypot(reach - dx, reach - dy)) : Math.min(dx, dy);
      const t = Math.max(0, 1 - d / reach);
      if (t <= 0) continue;
      const v = t * t;
      const q = (BAYER4[((y / B) % 4) * 4 + ((x / B) % 4)] + 0.5) / 16;
      const step = Math.floor(v * 4 + q) / 4; // vier Stufen, gerastert ineinander
      if (step <= 0) continue;
      ctx.fillStyle = `rgba(34, 14, 12, ${Math.min(1, step).toFixed(2)})`;
      ctx.fillRect(x, y, B, B);
    }
  }
  tex.refresh();
  return key;
}

export const machtOf = (seq) => MACHT[seq] ?? (seq < 1 ? MACHT[1] : MACHT_LEER);
