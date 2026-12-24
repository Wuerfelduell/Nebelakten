// Weiche Bodenkanten (Seb 23.12.: „ALLE harten Kanten glätten und Übergänge machen“).
//
// Natürliche Böden liegen auf dem 16er-Raster und stoßen sonst als harte Quadrate aneinander: Wasser an Ufer,
// Schlamm an Gras, Asche an Waldboden, Pfützen und Sand auf Steinboden. Eine Decklage über dem Boden rundet
// den schwächeren Boden (den „Fleck“) ab: Ecken rund, Uferlinie leicht unregelmäßig. An diesen Stellen malt sie
// die Pixel des stärkeren Nachbarn in den Fleck. Hat der Nachbar eine PU-Kante zu diesem Boden (Binsen, Salzrand),
// folgt diese Kante der neuen Linie; sonst bekommt Wasser eine dunkle Uferlinie und Boden einen weichen Übergang.
// Mauern, Fassaden, Stege, Kais, Gleise, Gehwege und gebaute Böden aneinander bleiben hart (dort ist die Kante echt).
// Das Raster für Kollision und Wege bleibt unverändert; das Wasser darunter animiert weiter.
import { THEME_TILE_LIST } from './assets.js';
import { belag, grundSchluessel, kantenBild, kanteGegen, ohneKante } from './kachelUebergaenge.js';
import { WEICH_LUT, WEICH_MASKEN_B64, WEICH_MASKEN_BODEN_B64 } from './weicheKantenMasken.js';
import { TILE_INDEX, TILE_KEYS, hash2 } from './textures.js';

const RICHTUNG = [[0, -1], [1, 0], [0, 1], [-1, 0], [1, -1], [1, 1], [-1, 1], [-1, -1]];
const HART = new Set(['Wand', 'Krone', 'Fassade', 'Dach', 'Tür', 'Kai', 'Steg', 'Gleis', 'Bahnsteig', 'Gehweg', 'Lichtriss']);
const NATUR = new Set(['Gras', 'Torf', 'Asche', 'Kies', 'Schlick', 'Bruchstein', 'Schotter']);
const WASSER = new Set(['water', 'deep']);
const AKZENT = new Set(['wet', 'moss', 'debris', 'sand', 'slag', 'ash', 'weeds', 'tufts', 'stain', 'wear', 'shards', 'mud', 'charred']);
// Bilder ohne Thema (textures.js): Familie aus dem Namen
const FAMILIE = { grass: 'grass', charred: 'charred', path: 'path', water: 'water', cobble: 'floor', stone: 'floor' };

let gruppen = null;
function gruppeVon(k) {
  if (!gruppen) gruppen = new Map(THEME_TILE_LIST.map((t) => [t.key, [t.theme, t.group]]));
  const g = gruppen.get(k);
  if (g) return g;
  const fam = FAMILIE[k.replace(/\d+$/, '')];
  return fam ? ['', fam] : null;
}

const materialCache = new Map();
/** Bodenart eines Kachelbilds: { name, art } mit art 0 = Wasser, 1 = Fleck (Pfütze, Moos, Schutt …), 2 = Naturboden, 3 = gebauter Boden; null = hart oder Gegenstand. */
export function material(key) {
  if (!key) return null;
  if (materialCache.has(key)) return materialCache.get(key);
  const k = grundSchluessel(key);
  const tg = gruppeVon(k);
  const b = belag(k);
  let m = null;
  if (tg && !HART.has(b)) {
    const [thema, g] = tg;
    const name = `${thema}:${g}`;
    if (WASSER.has(g)) m = { name, art: 0 };
    else if (AKZENT.has(g)) m = { name, art: 1 };
    else if (g === 'floor' || g === 'grass' || g === 'path') m = { name, art: NATUR.has(b) || g !== 'floor' ? 2 : 3 };
  }
  materialCache.set(key, m);
  return m;
}

/** Weicht Boden a dem Nachbarn b (a bekommt die Decklage)? rang: Häufigkeit auf der Karte. */
function weicht(a, b, rang) {
  if (!a || !b || a.name === b.name) return false;
  const vor = () => (rang[a.name] - rang[b.name]) || (a.name < b.name ? -1 : 1);
  if (a.art === 0) return b.art !== 0; // Wasser weicht jedem Boden
  if (b.art === 0) return false;
  if (a.art === 1) return b.art >= 2 || (b.art === 1 && vor() < 0);
  if (b.art === 1) return false;
  if (a.art === 2 && b.art === 2) return vor() < 0; // seltenerer Naturboden ist der Fleck
  return false; // gebaute Böden bleiben hart
}

/** Plan je Karte: Nachbarmuster der Flecken und welche Kanten die Decklage übernimmt. */
export function weichPlan(grund) {
  const H = grund.length;
  const W = grund[0]?.length ?? 0;
  const mat = grund.map((row) => row.map(material));
  const rang = {};
  for (const row of mat) for (const m of row) if (m) rang[m.name] = (rang[m.name] ?? 0) + 1;
  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? null : mat[y][x]);
  const maske = mat.map((row, y) => row.map((a, x) => {
    if (!a) return 0;
    let m = 0;
    RICHTUNG.forEach(([dx, dy], i) => { if (weicht(a, at(x + dx, y + dy), rang)) m |= 1 << i; });
    return m;
  }));
  // Gegenstück: Ecken des stärkeren Bodens, an denen zwei Seiten Fleck sind, werden in den Fleck hinein gerundet
  // (sonst bleiben Inseln des stärkeren Bodens eckig). Nicht bei Wasser: dort liefe stehendes Wasser neben animiertem.
  const ecken = mat.map((row, y) => row.map((a, x) => {
    if (!a) return 0;
    const fleck = RICHTUNG.slice(0, 4).map(([dx, dy]) => { const b = at(x + dx, y + dy); return b && b.art !== 0 && weicht(b, a, rang); });
    let e = 0;
    for (let i = 0; i < 4; i += 1) if (fleck[i] && fleck[(i + 1) % 4]) e |= 1 << i; // Bit i: Ecke zwischen Seite i und i+1 (NO, SO, SW, NW)
    return e;
  }));
  return {
    maske,
    ecken,
    mat,
    /**
     * Zeichnet die Decklage die Kante von (x,y) zum Nachbarn (dx,dy) neu, weil der Nachbar ein Fleck dieses Bodens ist?
     * Dann entfällt die PU-Kante auf (x,y) dorthin (sie folgt als Band der neuen Linie im Fleck). Die PU-Kante im
     * Fleck selbst bleibt: ihre Grasbüschel/Salzkrusten liegen dann knapp hinter der neuen, unregelmäßigen Linie.
     */
    weich(x, y, dx, dy) {
      return weicht(at(x + dx, y + dy), at(x, y), rang);
    },
  };
}

const masken = {};
function maskenDaten(wasser) {
  const b64 = wasser ? WEICH_MASKEN_B64 : WEICH_MASKEN_BODEN_B64;
  if (!masken[b64]) {
    const bin = typeof atob === 'function' ? atob(b64) : Buffer.from(b64, 'base64').toString('binary');
    masken[b64] = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  }
  return masken[b64];
}

const ohneKantenIndex = (i) => TILE_INDEX[ohneKante(TILE_KEYS[i])] ?? i;

const ECKE = [[1, 0, 0, 1], [1, 1, 2, 1], [0, 1, 2, 3], [0, 0, 0, 3]]; // je Ecke: Ecke rechts?, unten?, Seite a, Seite b
/** Rundung der Außenecken eines stärkeren Bodens: Pixel aus dem angrenzenden Fleck (Radius 6, leicht unregelmäßig). */
function eckenPixel(plan, data, x, y, pixel, out) {
  const e = plan.ecken[y][x];
  if (!e) return;
  const R = 7;
  for (let i = 0; i < 4; i += 1) {
    if (!(e & (1 << i))) continue;
    const [rechts, unten, sa, sb] = ECKE[i];
    const cx = rechts ? 15.5 - R : R - 0.5;
    const cy = unten ? 15.5 - R : R - 0.5;
    for (let py = 0; py < 16; py += 1) for (let px = 0; px < 16; px += 1) {
      const inX = rechts ? px > cx : px < cx;
      const inY = unten ? py > cy : py < cy;
      if (!inX || !inY) continue;
      const d = Math.hypot(px - cx, py - cy);
      const n = hash2(x * 16 + px, y * 16 + py, 223);
      if (d < R - 0.5 + n * 1.2) continue;
      // Quelle: die Seite, der das Pixel näher liegt
      const abstA = sa === 0 ? py : sa === 2 ? 15 - py : sa === 1 ? 15 - px : px;
      const abstB = sb === 0 ? py : sb === 2 ? 15 - py : sb === 1 ? 15 - px : px;
      const seite = abstA <= abstB ? sa : sb;
      const [dx, dy] = RICHTUNG[seite];
      const q0 = data[y + dy]?.[x + dx];
      if (q0 === undefined) continue;
      const q = ohneKantenIndex(q0);
      const c = pixel(q, px, py);
      if (c && c[3]) out.push([py * 16 + px, c[0], c[1], c[2], 255]);
    }
  }
}

/** Pixel der Decklage für ein Fleckfeld: [index im Feld, r, g, b, a] über `pixel(kachelIndex, px, py)`. */
export function weichePixel(plan, data, x, y, pixel) {
  const out = [];
  eckenPixel(plan, data, x, y, pixel, out);
  const z = WEICH_LUT[plan.maske[y][x]];
  if (z === undefined || z < 0) return out;
  const wasser = plan.mat[y][x]?.art === 0;
  const M = maskenDaten(wasser);
  const band = new Map();
  for (let p = 0; p < 256; p += 1) {
    const code = M[z * 256 + p];
    if (!code) continue;
    const i = (code >> 4) - 1;
    const t = code & 15;
    const [dx, dy] = RICHTUNG[i];
    const px = p & 15;
    const py = p >> 4;
    const nIndex = data[y + dy]?.[x + dx];
    if (nIndex === undefined) continue;
    // Ohne Band: dasselbe Pixel im Nachbarbild (die Bodenbilder kacheln nahtlos, gespiegelte Randzeilen gäben Ringe).
    // Mit Band: die Zeile/Spalte der PU-Kante mit demselben Abstand zur neuen Linie, damit die Kante der Linie folgt.
    const tiefe = Math.min(15, t - 1);
    let sx = px;
    let sy = py;
    // Grundbild des Nachbarn ohne seine PU-Kanten (sonst wandern Mauer- oder Sockelkanten als Striche in den Fleck)
    let quelle = ohneKantenIndex(nIndex);
    let mitBand = false;
    if (i < 4) {
      if (!band.has(i)) {
        const basis = ohneKante(TILE_KEYS[nIndex]);
        // Seite des Nachbarn, die zum Fleck zeigt; nur Kanten, die gegen diesen Boden gezeichnet sind
        const kante = kanteGegen(basis, TILE_KEYS[data[y][x]]) ? kantenBild(basis, (i + 2) % 4) : null;
        band.set(i, kante ? TILE_INDEX[kante] : null);
      }
      if (band.get(i) != null) {
        quelle = band.get(i);
        mitBand = true;
        if (i === 0) sy = 15 - tiefe;
        else if (i === 2) sy = tiefe;
        else if (i === 1) sx = tiefe;
        else sx = 15 - tiefe;
      }
    }
    const c = pixel(quelle, sx, sy);
    if (!c || c[3] === 0) continue;
    let [r, g, b] = c;
    if (!mitBand) {
      const n = hash2(x * 16 + px, y * 16 + py, 211);
      if (wasser) {
        const f = t === 1 ? 0.62 : t === 2 && n > 0.5 ? 0.84 : 1;
        r *= f; g *= f; b *= f;
      } else if (t === 1 && n < 0.5) continue; // weicher Übergang: an der Linie nur jedes zweite Pixel
    }
    out.push([p, r | 0, g | 0, b | 0, 255]);
  }
  return out;
}

/**
 * Flache Bodenflecken aus der Kulisse (decor mit `boden`): Form wie bei Bodenflecken (Ecken rund, Rand unregelmäßig),
 * Nachbarfelder mit Flecken desselben Blatts gehören zur selben Fläche. Gibt [index im Feld, r, g, b, a] zurück.
 */
export function decalPixel(gleich, x, y, pixel) {
  let m = 0;
  RICHTUNG.forEach(([dx, dy], i) => { if (!gleich(x + dx, y + dy)) m |= 1 << i; });
  const z = WEICH_LUT[m];
  const M = z >= 0 ? maskenDaten(false) : null;
  const out = [];
  for (let p = 0; p < 256; p += 1) {
    if (M && M[z * 256 + p]) continue;
    const c = pixel(p & 15, p >> 4);
    if (c && c[3]) out.push([p, c[0], c[1], c[2], c[3]]);
  }
  return out;
}

const bildPixel = new Map();
function quellPixel(scene, key) {
  if (bildPixel.has(key)) return bildPixel.get(key);
  const src = scene.textures.get(key).getSourceImage();
  let bild = null;
  if (src?.getContext) bild = src.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, src.width, src.height);
  else if (src?.width && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = src.width; c.height = src.height;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(src, 0, 0);
    bild = ctx.getImageData(0, 0, src.width, src.height);
  }
  bildPixel.set(key, bild);
  return bild;
}

let tilesPixel = null;
/** Decklage für die Karte zeichnen (Phaser-Szene); gibt das Bild zurück oder null, wenn nichts weich wird. */
export function weicheKantenZeichnen(scene, plan, data, decals = []) {
  const H = data.length;
  const W = data[0]?.length ?? 0;
  const zellen = [];
  plan.maske.forEach((row, y) => row.forEach((m, x) => { if ((m && WEICH_LUT[m] >= 0) || plan.ecken[y][x]) zellen.push([x, y]); }));
  const flecken = decals.filter((d) => d.tile[1] >= 0 && d.tile[1] < H && d.tile[0] >= 0 && d.tile[0] < W);
  for (const d of flecken) zellen.push(d.tile);
  if (!zellen.length || !scene.textures.exists('tiles')) return null;
  const quelle = scene.textures.get('tiles').getSourceImage();
  if (!tilesPixel || tilesPixel.quelle !== quelle) {
    const ctx = quelle.getContext?.('2d', { willReadFrequently: true });
    if (!ctx) return null;
    tilesPixel = { quelle, bild: ctx.getImageData(0, 0, quelle.width, quelle.height) };
  }
  const { bild } = tilesPixel;
  const spalten = Math.floor(bild.width / 16);
  const pixel = (index, px, py) => {
    const o = (((Math.floor(index / spalten) * 16 + py) * bild.width) + (index % spalten) * 16 + px) * 4;
    return [bild.data[o], bild.data[o + 1], bild.data[o + 2], bild.data[o + 3]];
  };
  // Nur der Ausschnitt mit Flecken bekommt eine Leinwand.
  let x0 = W; let y0 = H; let x1 = 0; let y1 = 0;
  for (const [x, y] of zellen) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const bw = (x1 - x0 + 1) * 16;
  const bh = (y1 - y0 + 1) * 16;
  // Eigener Schlüssel je Szene: im Splitscreen (Kapitel 4) bauen 'world' und 'world2' gleichzeitig ihre Karte,
  // ein gemeinsamer Schlüssel würde der anderen Hälfte die Decklage unter den Füßen wegnehmen.
  const key = `weicheKanten_${scene.scene?.key ?? 'world'}`;
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const tex = scene.textures.createCanvas(key, bw, bh);
  const ctx = tex.getContext();
  const img = ctx.createImageData(bw, bh);
  const setze = (x, y, [p, r, g, b, a]) => {
    const o = (((y - y0) * 16 + (p >> 4)) * bw + (x - x0) * 16 + (p & 15)) * 4;
    const d = img.data;
    if (a >= 255 || !d[o + 3]) { d[o] = r; d[o + 1] = g; d[o + 2] = b; d[o + 3] = a; return; }
    const f = a / 255; // halbdurchsichtig über schon gesetztem Pixel: darüberlegen
    d[o] = r * f + d[o] * (1 - f); d[o + 1] = g * f + d[o + 1] * (1 - f); d[o + 2] = b * f + d[o + 2] * (1 - f); d[o + 3] = 255;
  };
  for (const [x, y] of zellen.slice(0, zellen.length - flecken.length)) {
    for (const px of weichePixel(plan, data, x, y, pixel)) setze(x, y, px);
  }
  let decalsOk = true;
  const fleckAn = new Map(flecken.map((d) => [`${d.tile[0]},${d.tile[1]}`, d.sprite]));
  for (const d of flecken) {
    const q = quellPixel(scene, d.sprite);
    const frame = scene.textures.getFrame(d.sprite, d.frame ?? 0);
    if (!q || !frame) { decalsOk = false; continue; }
    const [x, y] = d.tile;
    const gleich = (i, j) => (i < 0 || j < 0 || i >= W || j >= H ? true : fleckAn.get(`${i},${j}`) === d.sprite);
    const fx = frame.cutX;
    const fy = frame.cutY;
    const pix = (px, py) => {
      const o = ((fy + py) * q.width + fx + px) * 4;
      return [q.data[o], q.data[o + 1], q.data[o + 2], Math.round(q.data[o + 3] * (d.alpha ?? 1))];
    };
    for (const px of decalPixel(gleich, x, y, pix)) setze(x, y, px);
  }
  ctx.putImageData(img, 0, 0);
  tex.refresh();
  const bildObj = scene.add.image(x0 * 16, y0 * 16, key).setOrigin(0, 0).setDepth(0);
  bildObj.decals = decalsOk && flecken.length > 0;
  return bildObj;
}
