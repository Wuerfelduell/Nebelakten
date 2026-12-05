// Überlagerungen aus PR #665 (fx/ov_*, manifest-overlays.json) im Spiel: gekoppelt an Wetter, Tag/Nacht und Nebelnacht (core/Wetter.js).
//  - Bildschirmweit (kachelbar, eine Zeichnung je Lage): Regenschleier bei Regen/Sturm, Schneefall bei Frost, Nebelbänke bei Nebel und in
//    der Nebelnacht, Mondlicht in klaren Nächten. Nur draußen; die Nebelnacht auch drinnen (dünn).
//  - Am Ort: Lichtkegel unter brennenden Laternen (nachts), Funkenflug über Feuern und Essen, Gullydampf auf den Straßen von Kettlegate,
//    Calderwick und Varrowmouth (nachts, bei Frost und Nebel), Gischt an Kaimauern (Regen/Sturm, in Varrowmouth immer: Brandung je nach Gezeit, bei Ebbe dazu Seenebel), Staub im Fensterlicht (drinnen, tagsüber).
//  - Dezent: niedrige Deckkraft, feste Obergrenzen je Karte. „Sparsam“ (Standard auf Handys) halbiert die Ortseffekte und nimmt die zweite
//    Nebellage weg, „Aus“ schaltet alles ab (core/Grafik.js). Wo eine Stadt schon eigenes Wetter malt (KettlegateLife, WexmoorLife, Karten
//    mit `weather`), legt sich nichts doppelt darüber.
// Die Planung (planOverlays) ist reine Logik ohne Phaser und wird getestet; OverlayFx setzt sie nur in Bilder um.
import { OVERLAY_SHEETS } from '../data/overlayEinsatz.js';

const TILE = 16;
/** Wie DEPTH in Lighting.js (kein Import: Lighting zieht Phaser, die Planung soll ohne laufen). */
const DEPTH = { glow: 2000, fog: 2100, dark: 2200 };
/** Bildschirmlagen: Deckkraft (voll), Mischart, Drift in px/s, Mitlaufen mit der Kamera (0 = steht am Bildschirm, 1 = klebt an der Welt). */
const LAGEN = {
  regen: [{ key: 'ov_regenschleier', alpha: 0.2, vx: 30, vy: 150, par: 0.2, fps: 10 }],
  sturm: [{ key: 'ov_regenschleier', alpha: 0.32, vx: 120, vy: 260, par: 0.2, fps: 14 }],
  frost: [{ key: 'ov_schneefall', alpha: 0.42, vx: 4, vy: 14, par: 0.4, fps: 6 }],
  nebel: [{ key: 'ov_nebelbank', alpha: 0.2, vx: 7, vy: 0, par: 0.6, fps: 3 }, { key: 'ov_nebelbank', alpha: 0.12, vx: -4, vy: 1, par: 0.8, fps: 3, dy: 32, zweite: true }],
  nebelnacht: [{ key: 'ov_nebelbank', alpha: 0.28, vx: 6, vy: 0, par: 0.6, fps: 3 }, { key: 'ov_nebelbank', alpha: 0.18, vx: -5, vy: 1, par: 0.8, fps: 3, dy: 32, zweite: true }],
  nebelnacht_innen: [{ key: 'ov_nebelbank', alpha: 0.1, vx: 4, vy: 0, par: 0.6, fps: 3 }],
  mond: [{ key: 'ov_mondlicht', alpha: 0.1, vx: 0, vy: 0, par: 0.5, fps: 2, add: true }],
  // Varrowmouth bei Ebbe: dünner Seenebel zieht über den freien Schlick
  seenebel: [{ key: 'ov_nebelbank', alpha: 0.11, vx: 5, vy: 0, par: 0.7, fps: 3 }],
};
/** Obergrenzen je Karte [voll, sparsam]. */
const MAX = { ov_lichtkegel: [28, 10], ov_funkenflug: [8, 4], ov_gullydampf: [4, 2], ov_gischt: [10, 4], ov_staubtanz: [2, 1] };
/** Deko, über der Funken fliegen. */
export const FUNKEN_RE = /brazier|campfire|fireplace|oil_drum_fire|feuer|(?:^|_)esse(?:_|$)|schmiede|glut|forge|furnace|hochofen|kohlebecken|feuerkorb/;
/** Innenräume ohne Tageslicht: dort tanzt kein Staub im Fensterlicht. */
export const UNTER_TAGE = /crypt|katakomb|keller|gruft|tunnel|kanal|mine|grube|schacht|hoehle|stollen|fundament|zelle|kerker|bunker|gewoelbe|unter/;
/** Städte mit Gullys auf den Straßen. */
const GULLY_STAEDTE = new Set(['kettlegate', 'calderwick', 'varrowmouth']);

function hash(x, y, s) {
  let h = Math.imul(x * 374761393 + y * 668265263 + s * 2147483647, 1274126177);
  h ^= h >>> 13; h = Math.imul(h, 1103515245); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Ziehe bis zu n Einträge stabil (gleiche Karte → gleiche Stellen). */
function pick(list, n, seed) {
  return list.map((t) => [hash(t[0], t[1], seed), t]).sort((a, b) => a[0] - b[0]).slice(0, n).map((e) => e[1]);
}

/** Hat die Karte schon eigenes Wetter (Stadt-Leben oder Kartenfeld)? */
function eigenesWetter(map, extra = []) {
  const pool = [...(map.leben?.weather ?? []), ...(Array.isArray(map.weather) ? map.weather : map.weather ? [map.weather] : []), ...extra].join(' ');
  return { nass: /niesel|regen|rain/.test(pool), nebel: /nebel|fog/.test(pool), schnee: /schnee|snow/.test(pool) };
}

/**
 * Was soll über dieser Karte liegen? Rein aus Kartendaten und Lage.
 * @param {object} o map, city, wetter ('klar'|'regen'|'sturm'|'frost'|'nebel'), night, nebelnacht, outdoor, stufe ('voll'|'sparsam'|'aus'), size(sprite, frame) → [w, h],
 *   gezeit ('ebbe'|'flut'|null): Varrowmouth, Gischt an den Kaimauern auch ohne Regen (bei Flut stärker), bei Ebbe Seenebel,
 *   ownPool: Wetter, das die Stadt auf dieser Karte schon selbst malt (z. B. ['niesel', 'nebel'] aus WexmoorLife, 'rain_light' aus MAP_WEATHER)
 * @returns {{ lagen: object[], orte: object[] }}
 */
export function planOverlays({ map, city = 'kettlegate', wetter = 'klar', night = false, nebelnacht = false, outdoor = true, stufe = 'voll', size = () => [16, 32], ownPool = [], gezeit = null }) {
  const out = { lagen: [], orte: [] };
  if (!map?.rows || stufe === 'aus') return out;
  const spar = stufe === 'sparsam';
  const cap = (key) => MAX[key][spar ? 1 : 0];
  const eigen = eigenesWetter(map, ownPool);
  const rows = map.rows;
  const at = (x, y) => rows[y]?.[x] ?? ' ';

  // --- Bildschirmlagen ---
  let lage = null;
  if (nebelnacht) lage = outdoor ? (eigen.nebel ? null : 'nebelnacht') : 'nebelnacht_innen';
  else if (outdoor && city !== 'himmel') {
    if ((wetter === 'regen' || wetter === 'sturm') && !eigen.nass) lage = wetter;
    else if (wetter === 'frost' && !eigen.schnee) lage = 'frost';
    else if (wetter === 'nebel' && !eigen.nebel) lage = 'nebel';
    else if (night && (wetter === 'klar' || wetter === 'frost')) lage = 'mond';
    else if (city === 'varrowmouth' && gezeit === 'ebbe' && !eigen.nebel) lage = 'seenebel';
  }
  if (lage) out.lagen = LAGEN[lage].filter((l) => !(spar && l.zweite)).map((l) => ({ ...l, alpha: l.alpha * (spar ? 0.85 : 1) }));
  if (outdoor && night && wetter === 'frost' && !nebelnacht && !eigen.schnee) out.lagen.push({ ...LAGEN.mond[0], alpha: 0.08 });

  // --- Lichtkegel unter brennenden Laternen (nachts oder in der Nebelnacht) ---
  if (night || nebelnacht) {
    const lampen = [];
    rows.forEach((row, ty) => { for (let tx = 0; tx < row.length; tx++) if (row[tx] === 'L') lampen.push([tx, ty, tx * TILE + 8, ty * TILE + 15]); });
    for (const d of map.decor ?? []) {
      if (d.sprite !== 'lamp_lit' || d.visible_if) continue;
      const [, h] = size(d.sprite, d.frame);
      const [ox, oy] = d.offset ?? [0, 0];
      const oyF = d.origin?.[1] ?? 1;
      lampen.push([d.tile[0], d.tile[1], d.tile[0] * TILE + 8 + ox, d.tile[1] * TILE + 8 + oy + h * (1 - oyF)]);
    }
    for (const [tx, ty, x, foot] of pick(lampen, cap('ov_lichtkegel'), 11)) {
      out.orte.push({ key: 'ov_lichtkegel', x, y: foot - 38, origin: [0.5, 0], alpha: 0.2, add: true, depth: DEPTH.dark + 1, phase: hash(tx, ty, 3) });
    }
  }

  // --- Funken über Feuern (immer, Feuer brennen auch tagsüber) ---
  const feuer = [];
  for (const d of map.decor ?? []) {
    if (!d.tile || !FUNKEN_RE.test(d.sprite ?? '') || d.visible_if) continue;
    const [, h] = size(d.sprite, d.frame);
    const [ox, oy] = d.offset ?? [0, 0];
    const oyF = d.origin?.[1] ?? 0.5;
    const x = d.tile[0] * TILE + 8 + ox;
    const top = d.tile[1] * TILE + 8 + oy - h * oyF;
    feuer.push([d.tile[0], d.tile[1], x, top + Math.min(10, h * 0.35)]);
  }
  for (const [tx, ty, x, y] of pick(feuer, cap('ov_funkenflug'), 13)) {
    out.orte.push({ key: 'ov_funkenflug', x, y, origin: [0.5, 1], alpha: night ? 0.75 : 0.55, add: true, depth: night ? DEPTH.dark + 1 : 4000, phase: hash(tx, ty, 5) });
  }

  // --- Draußen: Gullydampf und Gischt ---
  if (outdoor) {
    if (GULLY_STAEDTE.has(city) && (night || nebelnacht || wetter === 'frost' || wetter === 'nebel')) {
      const strasse = [];
      rows.forEach((row, ty) => {
        for (let tx = 1; tx < row.length - 1; tx++) {
          if (row[tx] !== '.') continue;
          if ('.,'.includes(at(tx - 1, ty)) && '.,'.includes(at(tx + 1, ty)) && '.,'.includes(at(tx, ty - 1)) && '.,'.includes(at(tx, ty + 1)) && '.,'.includes(at(tx, ty - 2))) strasse.push([tx, ty]);
        }
      });
      const n = Math.min(cap('ov_gullydampf'), Math.floor(strasse.length / 60));
      for (const [tx, ty] of pick(strasse, n, 17)) {
        out.orte.push({ key: 'ov_gullydampf', x: tx * TILE + 8, y: ty * TILE + 14, origin: [0.5, 1], alpha: wetter === 'frost' ? 0.45 : 0.32, add: false, depth: 100 + ty * TILE + 14, phase: hash(tx, ty, 7) });
      }
    }
    const sturmGischt = wetter === 'regen' || wetter === 'sturm';
    if (sturmGischt || (city === 'varrowmouth' && gezeit)) {
      // Kaimauer: Wasser mit Land darüber; je 4 Kacheln ein Gischtstreifen (64 px breit)
      const kai = [];
      rows.forEach((row, ty) => {
        let run = 0;
        for (let tx = 0; tx < row.length; tx++) {
          const edge = row[tx] === '~' && ty > 0 && at(tx, ty - 1) !== '~';
          run = edge ? run + 1 : 0;
          if (run === 4) { kai.push([tx - 3, ty]); run = 0; }
        }
      });
      // Varrowmouth ohne Regen: die Brandung allein, bei Flut kräftiger als bei Ebbe
      const alpha = wetter === 'sturm' ? 0.55 : sturmGischt ? 0.32 : gezeit === 'flut' ? 0.26 : 0.14;
      const n = sturmGischt || gezeit === 'flut' ? cap('ov_gischt') : Math.ceil(cap('ov_gischt') / 2);
      for (const [tx, ty] of pick(kai, n, 19)) {
        out.orte.push({ key: 'ov_gischt', x: tx * TILE, y: ty * TILE + 3, origin: [0, 1], alpha, add: false, depth: DEPTH.glow - 10, phase: hash(tx, ty, 9) });
      }
    }
  } else if (!night && !nebelnacht && !UNTER_TAGE.test(map.id)) {
    // --- Drinnen am Tag: Staub tanzt im Licht, das von der Wand her (Fenster) auf den Boden fällt ---
    const boden = (ch) => '.,ws'.includes(ch);
    const fenster = [];
    rows.forEach((row, ty) => {
      for (let tx = 2; tx < row.length - 2; tx++) if (boden(row[tx]) && !boden(at(tx, ty - 1)) && boden(at(tx, ty + 1)) && boden(at(tx - 1, ty)) && boden(at(tx + 1, ty))) fenster.push([tx, ty]);
    });
    for (const [tx, ty] of pick(fenster, cap('ov_staubtanz'), 23)) {
      out.orte.push({ key: 'ov_staubtanz', x: tx * TILE + 8, y: ty * TILE + 12, origin: [0.5, 1], alpha: 0.4, add: true, depth: DEPTH.glow - 5, phase: hash(tx, ty, 11) });
    }
  }
  return out;
}

export class OverlayFx {
  constructor(scene, width, height) {
    this.scene = scene;
    this.w = width;
    this.h = height;
    this.lagen = [];
    this.orte = [];
    this.key = null;
    this.t = 0;
  }

  has(key) { return !!OVERLAY_SHEETS[key] && this.scene.textures.exists(key); }

  /** Neu planen, wenn sich Wetter, Nacht, Nebelnacht oder Stufe geändert haben. */
  set(lage) {
    const key = JSON.stringify(lage);
    if (key === this.key) return;
    this.key = key;
    this.clear();
    const s = this.scene;
    const size = (sprite, frame) => {
      const f = s.textures.exists(sprite) ? s.textures.getFrame(sprite, frame ?? 0) : null;
      return f ? [f.width, f.height] : [16, 32];
    };
    const plan = planOverlays({ ...lage, map: s.mapDef, size });
    for (const l of plan.lagen) {
      if (!this.has(l.key)) continue;
      // Je Bild der Animation eine eigene Kachelfläche, sichtbar ist nur die aktuelle. setFrame auf einer TileSprite zeichnet
      // das Bild jedes Mal neu in eine Leinwand und lädt es auf die Grafikkarte (bei Sturm 14-mal je Sekunde) – am Handy teuer.
      const frames = Math.max(1, s.textures.get(l.key).frameTotal - 1); // ohne __BASE
      const sprites = [];
      for (let f = 0; f < frames; f++) {
        const t = s.add.tileSprite(0, 0, this.w, this.h, l.key, f).setOrigin(0).setScrollFactor(0).setAlpha(l.alpha)
          .setDepth(l.key === 'ov_nebelbank' ? DEPTH.fog + 2 : DEPTH.dark + 3).setVisible(f === 0);
        if (l.add) t.setBlendMode(Phaser.BlendModes.ADD);
        sprites.push(t);
      }
      this.lagen.push({ def: l, ox: 0, oy: l.dy ?? 0, frames, sprites, cur: 0, destroy() { for (const t of this.sprites) t.destroy(); } });
    }
    for (const o of plan.orte) {
      if (!this.has(o.key)) continue;
      const spr = s.add.sprite(o.x, o.y, o.key, 0).setOrigin(...o.origin).setAlpha(o.alpha).setDepth(o.depth);
      if (o.add) spr.setBlendMode(Phaser.BlendModes.ADD);
      const anim = `${o.key}-loop`;
      if (!s.anims.exists(anim)) {
        const def = s.cache.json.get('manifestOverlays')?.assets?.find((a) => a.id === o.key)?.animations?.loop;
        if (def) s.anims.create({ key: anim, frames: def.frames.map((frame) => ({ key: o.key, frame })), frameRate: def.frameRate, repeat: -1 });
      }
      if (s.anims.exists(anim)) { spr.play(anim); spr.anims.setProgress(o.phase ?? 0); }
      this.orte.push(spr);
    }
  }

  update(delta) {
    if (!this.lagen.length) return;
    const dt = delta / 1000;
    this.t += dt;
    const cam = this.scene.cameras.main;
    for (const lage of this.lagen) {
      const l = lage.def;
      lage.ox += l.vx * dt;
      lage.oy += l.vy * dt;
      if (lage.frames > 1) {
        const f = Math.floor(this.t * l.fps) % lage.frames;
        if (f !== lage.cur) { lage.sprites[lage.cur].setVisible(false); lage.sprites[f].setVisible(true); lage.cur = f; }
      }
      const t = lage.sprites[lage.cur];
      t.tilePositionX = lage.ox + cam.scrollX * l.par;
      t.tilePositionY = lage.oy + cam.scrollY * l.par;
    }
  }

  clear() {
    for (const o of [...this.lagen, ...this.orte]) o.destroy();
    this.lagen = [];
    this.orte = [];
  }

  destroy() { this.clear(); this.key = null; }
}
