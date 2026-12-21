/**
 * Paket PT (21.12.): Codex hat 60 Requisiten in K1–K3 neu gezeichnet. Seb: „bei den Laternen geht eine Mischung auch locker“,
 * also bleiben alte und neue Fassung nebeneinander. Nach dem Kartenaufbau bekommt etwa jede zweite Platzierung eines betroffenen
 * Requisits die alte Fassung zurück (Sammelblatt props/pt_alt.png, Lage in data/ptAlt.js).
 * Die Wahl hängt nur an Karte und Lage, nicht am Zufall: dieselbe Laterne sieht bei jedem Besuch und im Koop gleich aus.
 * Animierte Objekte bleiben unberührt (dort gehört jedes Bild zu einer Reihe).
 */
import { PT_ALT } from '../data/ptAlt.js';

const QUELLE = 'src_pt_alt';

/** Fester Wert 0..1 aus Karte und Lage (FNV-1a). */
export function ptWurf(map, x, y) {
  let h = 2166136261;
  for (const c of `${map}:${Math.round(x)}:${Math.round(y)}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0) / 4294967296;
}

/** Soll diese Platzierung die alte Fassung zeigen? */
export const ptAlt = (map, x, y) => ptWurf(map, x, y) < 0.5;

function rahmen(scene) {
  if (!scene.textures.exists(QUELLE)) return null;
  const t = scene.textures.get(QUELLE);
  for (const [name, [x, y, w, h]] of Object.entries(PT_ALT)) if (!t.has(name)) t.add(name, 0, x, y, w, h);
  return t;
}

export function ptMischung(scene) {
  const t = rahmen(scene);
  if (!t) return 0;
  const map = scene.state?.map ?? scene.mapDef?.id ?? '';
  let n = 0;
  const lauf = (liste) => {
    for (const o of liste) {
      if (o.list) lauf(o.list);
      const key = o.texture?.key;
      if (!key || !PT_ALT[key] || o.anims?.isPlaying || !o.setTexture) continue;
      // Nur Einzelbilder (Blätter mit einem Bild haben __BASE und „0“), keine Reihen
      if ((o.texture.frameTotal ?? 1) > 2) continue;
      if (!ptAlt(map, o.x, o.y)) continue;
      o.setTexture(QUELLE, key);
      n++;
    }
  };
  lauf(scene.children.list);
  return n;
}
