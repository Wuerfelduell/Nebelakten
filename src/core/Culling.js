/**
 * Unsichtbares nicht zeichnen: Bilder und Figuren außerhalb des Kamerabilds überspringt der Renderer.
 *
 * Phaser zeichnet jedes sichtbare Bild der Anzeigeliste, auch wenn es weit neben dem Bildausschnitt liegt
 * (die Grafikkarte schneidet es erst danach weg). Auf großen Karten liegt rund die Hälfte der Bilder außerhalb
 * (Quittungsmarkt: 122 von 226, Zollhafen: 49 von 71). Hier lehnt willRender() solche Bilder ab, bevor der
 * Renderer Ecken, Farben und Texturen dafür ausrechnet. Nebenbei lädt LazyTextures ihre Textur erst, wenn sie
 * wirklich ins Bild kommen.
 *
 * Nur für Image und Sprite, die direkt in der Szene liegen (nicht in Containern) und mit der Kamera mitlaufen
 * (scrollFactor 1). Der Rand ist großzügig (Breite + Höhe ab dem Ankerpunkt), damit gedrehte oder verschobene
 * Bilder nie zu früh verschwinden.
 */
export function cullOffscreen(Phaser) {
  for (const Cls of [Phaser?.GameObjects?.Image, Phaser?.GameObjects?.Sprite]) {
    const proto = Cls?.prototype;
    if (!proto || proto.__cull) continue;
    proto.__cull = true;
    const base = proto.willRender;
    proto.willRender = function willRender(camera) {
      if (!base.call(this, camera)) return false;
      return !imOff(this, camera);
    };
  }
}

/** Liegt das Objekt sicher außerhalb des Bildausschnitts der Kamera? Rein rechnerisch, ohne Phaser. */
export function imOff(o, camera) {
  if (o.parentContainer || o.scrollFactorX !== 1 || o.scrollFactorY !== 1 || !camera?.worldView) return false;
  const v = camera.worldView;
  if (!(v.width > 0) || !(v.height > 0)) return false;
  // Liegt der Anker im Bild, kann der bisherige positive Sicherheitsrand das Objekt nie ausschließen.
  // Spar die beiden Phaser-Größenabfragen für diese Bilder und Figuren.
  if (o.x >= v.x && o.x <= v.x + v.width && o.y >= v.y && o.y <= v.y + v.height) return false;
  const r = Math.abs(o.displayWidth ?? 0) + Math.abs(o.displayHeight ?? 0) + 2;
  return o.x + r < v.x || o.x - r > v.x + v.width || o.y + r < v.y || o.y - r > v.y + v.height;
}
