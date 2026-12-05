// Bodenwetter im Bild (Planung in core/Bodenwetter.js): Pfützen mit Regenringen, liegender Schnee mit Fußspuren, Treibgut im Wind.
// Nur draußen. Leistung (Handy, PR #716): Pfützen und Spuren sind kleine Bilder (der Renderer überspringt sie außerhalb des Bildausschnitts,
// core/Culling.js), der Schnee wird einmal je Karte in eine Leinwand gestempelt und nur bei Frost überhaupt angelegt. Je Bild gezeichnet
// werden nur die wenigen Regenringe und das Treibgut. Pegel und Deckkraft werden nur bei spürbarer Änderung nachgezogen.
// Optionen → Wettereffekte (core/Grafik.js): aus = nichts, sparsam = weniger von allem. Barrierefreiheit „Wackeln und Blitze“
// (core/Zugang.js): sanft = weniger und langsameres Treibgut, aus = kein Treibgut.
import { DEPTH } from './Lighting.js';
import { planBoden, pegelAt, windPlan, BODEN_MAX } from '../core/Bodenwetter.js';
import { seasonAt } from '../core/Clock.js';

const TILE = 16;
const D_SCHNEE = 1; // über dem Boden (Tiles: 0), unter allem, was steht (100 + y)
const D_PFUETZE = 2;
const D_SPUR = 3;
const D_KREIS = 4;

/** Kleine Pixel-Texturen einmal je Spiel erzeugen. */
function texturen(scene) {
  if (scene.textures.exists('wb_pf0')) return;
  const g = scene.make.graphics({ x: 0, y: 0 }, false);
  const ellipse = (w, h, fn) => {
    for (let y = 0; y < h; y++) {
      const dy = (y + 0.5 - h / 2) / (h / 2);
      const half = Math.round((w / 2) * Math.sqrt(Math.max(0, 1 - dy * dy)));
      fn(Math.floor(w / 2) - half, y, half * 2);
    }
  };
  // Pfützen: Wasser spiegelt den grauen Himmel (heller als das Pflaster), unten dunkler, oben ein heller Rand, ein Lichtstreif
  for (const [i, w, h] of [[0, 22, 7], [1, 28, 9], [2, 16, 6]]) {
    g.clear();
    ellipse(w, h, (x, y, len) => { g.fillStyle(y < h / 2 ? 0x5c7290 : 0x3a4c64, 1).fillRect(x, y, len, 1); });
    ellipse(w, h, (x, y, len) => { if (y === 0) g.fillStyle(0xa8c0d8, 1).fillRect(x + 1, y, Math.max(1, len - 2), 1); if (y === h - 1) g.fillStyle(0x283444, 1).fillRect(x, y, len, 1); });
    g.fillStyle(0xd8e6f4, 1).fillRect(Math.round(w * 0.55), Math.round(h * 0.4), Math.round(w * 0.22), 1);
    g.fillStyle(0x8ca4c0, 1).fillRect(Math.round(w * 0.22), Math.round(h * 0.55), Math.round(w * 0.14), 1);
    g.generateTexture(`wb_pf${i}`, w, h);
  }
  // Schnee: dichte Kachel mit leichtem Muster und eine ausgefranste Randkachel
  const sn = (key, rand) => {
    g.clear();
    for (let y = 0; y < TILE; y++) {
      for (let x = 0; x < TILE; x++) {
        const r = ((x * 7 + y * 13 + (x * y) % 5) % 11) / 11;
        if (rand && ((x + y) % 2 === 0 ? r > 0.75 : r > 0.35)) continue;
        g.fillStyle(r > 0.8 ? 0xc4cfe0 : r < 0.12 ? 0xf8faff : r > 0.55 ? 0xdde4ee : 0xe8edf4, 1).fillRect(x, y, 1, 1);
      }
    }
    g.generateTexture(key, TILE, TILE);
  };
  sn('wb_sn0', false);
  sn('wb_sn1', true);
  // Schneewehe an Mauern
  for (const [i, w] of [[0, 18], [1, 24]]) {
    g.clear();
    ellipse(w, 6, (x, y, len) => { g.fillStyle(y >= 4 ? 0xd4deec : 0xf6f9fc, 1).fillRect(x, y, len, 1); });
    g.generateTexture(`wb_we${i}`, w, 6);
  }
  // Fußspur: zwei kleine Abdrücke nebeneinander
  g.clear();
  g.fillStyle(0x8e9cb2, 1).fillRect(0, 0, 1, 2).fillRect(3, 1, 1, 2);
  g.generateTexture('wb_spur', 4, 3);
  g.destroy();
}

export class WetterBoden {
  constructor(scene, width, height) {
    this.scene = scene;
    this.w = width;
    this.h = height;
    this.pf = [];
    this.wehen = [];
    this.spuren = [];
    this.kreise = [];
    this.treib = [];
    this.schneeRT = null;
    this.pegel = { nass: -1, schnee: -1 };
    this.stamp = null;
    this.t = 0;
    this.kreisG = scene.add.graphics().setDepth(D_KREIS);
    this.windG = scene.add.graphics().setScrollFactor(0).setDepth(DEPTH.dark - 4); // unter der Nacht, damit es nachts dunkel bleibt
    this.letzte = new Map();
  }

  /** Lage setzen (nur bei Änderung neu aufbauen): city, wetter, outdoor, nebelnacht, stufe, ruhe, playTime. */
  set({ city = 'kettlegate', wetter = 'klar', outdoor = true, nebelnacht = false, stufe = 'voll', ruhe = 'voll', playTime = 0 } = {}) {
    this.city = city;
    this.outdoor = outdoor;
    this.stufe = stufe;
    this.wetter = wetter;
    const aktiv = outdoor && stufe !== 'aus' && city !== 'himmel';
    const k = `${aktiv}|${stufe}`;
    if (k !== this.stamp) {
      this.stamp = k;
      this.clearBoden();
      if (aktiv) this.aufbauen();
    }
    this.aktiv = aktiv;
    // Wind: Arten je Stadt und Jahreszeit
    const wp = aktiv ? windPlan({ city, wetter, season: seasonAt(playTime), outdoor, stufe, ruhe, nebelnacht }) : null;
    const wk = wp ? `${city}|${wetter}|${wp.n}|${wp.staerke}|${seasonAt(playTime)}` : null;
    if (wk !== this.windKey) {
      this.windKey = wk;
      this.wind = wp;
      this.treib = [];
      this.windG.clear();
      if (wp) for (let i = 0; i < wp.n; i++) this.treib.push(this.neuesTreibgut(true));
    }
    this.pegelSetzen(playTime, true);
  }

  aufbauen() {
    const s = this.scene;
    texturen(s);
    let blocked = () => false;
    try {
      const { grid, w, h } = s.tap?.blockedGrid?.() ?? {};
      if (grid) blocked = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !!grid[y * w + x];
    } catch { /* ohne Raster: nur Kartenzeilen */ }
    this.blocked = blocked;
    const plan = planBoden({ rows: s.mapDef.rows, stufe: this.stufe, blocked });
    this.planSchnee = plan;
    for (const p of plan.pfuetzen) {
      const img = s.add.image(p.x, p.y, `wb_pf${p.v}`).setDepth(D_PFUETZE).setAlpha(0).setVisible(false);
      img.flipX = p.v === 1 && p.x % 2 === 0;
      this.pf.push({ ...p, img });
    }
    for (const p of plan.wehen) this.wehen.push({ ...p, img: s.add.image(p.x, p.y, `wb_we${p.v}`).setOrigin(0.5, 0).setDepth(D_SCHNEE + 0.5).setAlpha(0).setVisible(false) });
  }

  /** Schneedecke einmal in eine Leinwand stempeln (erst wenn wirklich Schnee liegt). */
  schneeAnlegen() {
    if (this.schneeRT) return;
    const s = this.scene;
    const rows = s.mapDef.rows;
    const w = rows[0].length * TILE;
    const h = rows.length * TILE;
    const rt = s.add.renderTexture(0, 0, w, h).setOrigin(0).setDepth(D_SCHNEE).setAlpha(0);
    const boden = (x, y) => (rows[y]?.[x] === '.' || rows[y]?.[x] === ',');
    rt.beginDraw();
    rows.forEach((row, ty) => {
      for (let tx = 0; tx < row.length; tx++) {
        if (!boden(tx, ty)) continue;
        const rand = !boden(tx - 1, ty) || !boden(tx + 1, ty) || !boden(tx, ty + 1) || !boden(tx, ty - 1);
        rt.batchDrawFrame(rand ? 'wb_sn1' : 'wb_sn0', undefined, tx * TILE, ty * TILE);
      }
    });
    rt.endDraw();
    this.schneeRT = rt;
  }

  /** Nässe und Schnee aus der Spielzeit; Bilder nur bei spürbarer Änderung anfassen. */
  pegelSetzen(playTime, sofort = false) {
    if (!this.aktiv) return;
    const { nass, schnee } = pegelAt(playTime, this.city);
    const q = (v) => Math.round(v * 40) / 40;
    if (!sofort && q(nass) === q(this.pegel.nass) && q(schnee) === q(this.pegel.schnee)) return;
    this.pegel = { nass, schnee };
    for (const p of this.pf) {
      // Pfützen erscheinen nacheinander und wachsen in drei Stufen (ganzzahlig, damit die Pixel scharf bleiben)
      const f = Math.max(0, Math.min(1, (nass - p.ab * 0.7) / 0.3));
      p.img.setVisible(f > 0).setAlpha(0.7 * Math.min(1, f * 1.5)).setScale(f > 0.66 ? 1 : f > 0.33 ? 0.75 : 0.5, f > 0.66 ? 1 : f > 0.33 ? 0.75 : 0.5);
      p.voll = f > 0.66;
    }
    if (schnee > 0 && !this.schneeRT) this.schneeAnlegen();
    if (this.schneeRT) this.schneeRT.setAlpha(Math.pow(Math.max(0, (schnee - 0.15) / 0.85), 0.8) * 0.8).setVisible(schnee > 0.15);
    for (const p of this.wehen) {
      const f = Math.max(0, Math.min(1, (schnee - p.ab) / 0.25));
      p.img.setVisible(f > 0).setAlpha(0.95 * f);
    }
  }

  neuesTreibgut(irgendwo = false) {
    const wp = this.wind;
    const a = wp.arten[Math.floor(Math.random() * wp.arten.length)];
    const farbe = a.farben[Math.floor(Math.random() * a.farben.length)];
    return {
      art: a.art, farbe,
      x: irgendwo ? Math.random() * this.w : -6 - Math.random() * 40,
      y: Math.random() * this.h,
      v: 0.6 + Math.random() * 0.8,
      ph: Math.random() * 6.3,
      dreh: 4 + Math.random() * 8,
    };
  }

  /** Fußspuren in liegendem Schnee hinter den Spielern. */
  spurenSetzen() {
    if (this.pegel.schnee < 0.35) return;
    const s = this.scene;
    const max = BODEN_MAX.spur[this.stufe === 'sparsam' ? 1 : 0];
    for (const [id, sp] of [['p1', s.player], ['p2', s.p2]]) {
      if (!sp?.active) continue;
      const last = this.letzte.get(id);
      if (last && Math.abs(last.x - sp.x) + Math.abs(last.y - sp.y) < 7) continue;
      this.letzte.set(id, { x: sp.x, y: sp.y });
      if (!last) continue;
      let o = this.spuren.length >= max ? this.spuren.shift() : null;
      if (!o) o = { img: s.add.image(0, 0, 'wb_spur').setDepth(D_SPUR) };
      const quer = Math.abs(sp.x - last.x) > Math.abs(sp.y - last.y);
      o.img.setPosition(Math.round(sp.x), Math.round(sp.y - 1)).setAngle(quer ? 90 : 0).setVisible(true).setAlpha(0.7);
      o.t = 0;
      this.spuren.push(o);
    }
  }

  update(delta, playTime) {
    if (!this.aktiv) return;
    const dt = Math.min(0.1, delta / 1000);
    this.t += dt;
    // Pegel etwa zweimal je Sekunde nachziehen
    this.pegelT = (this.pegelT ?? 0) + dt;
    if (this.pegelT > 0.5) { this.pegelT = 0; this.pegelSetzen(playTime); }

    // Regenringe in vollen Pfützen, die im Bild liegen
    const regnet = this.wetter === 'regen' || this.wetter === 'sturm';
    const g = this.kreisG;
    if (regnet && this.pegel.nass > 0.3 && this.pf.length) {
      const cap = BODEN_MAX.kreis[this.stufe === 'sparsam' ? 1 : 0];
      const v = this.scene.cameras.main.worldView;
      if (this.kreise.length < cap && Math.random() < dt * (this.wetter === 'sturm' ? 18 : 10)) {
        const sicht = this.pf.filter((p) => p.voll && p.x > v.x - 16 && p.x < v.right + 16 && p.y > v.y - 8 && p.y < v.bottom + 8);
        const p = sicht[Math.floor(Math.random() * sicht.length)];
        if (p) this.kreise.push({ x: p.x + (Math.random() - 0.5) * 12, y: p.y + (Math.random() - 0.5) * 3, t: 0 });
      }
    }
    if (this.kreise.length || this.kreiseGemalt) {
      g.clear();
      this.kreise = this.kreise.filter((k) => (k.t += dt) < 0.6);
      for (const k of this.kreise) {
        const r = 1 + k.t * 7;
        g.lineStyle(1, 0xd8e6f4, 0.85 * (1 - k.t / 0.6));
        g.strokeEllipse(k.x, k.y, r * 2, r * 0.8);
      }
      this.kreiseGemalt = this.kreise.length > 0;
    }

    // Fußspuren verblassen langsam
    this.spurenSetzen();
    for (const o of this.spuren) {
      o.t += dt;
      const a = Math.max(0, 0.7 - o.t / 40);
      o.img.setAlpha(a).setVisible(a > 0 && this.pegel.schnee > 0.2);
    }

    // Treibgut im Wind (bildschirmfest)
    if (this.wind) {
      const w = this.windG;
      w.clear();
      const st = this.wind.staerke;
      for (let i = 0; i < this.treib.length; i++) {
        const b = this.treib[i];
        b.ph += dt * b.dreh * (0.5 + st);
        const leicht = b.art === 'flaum' || b.art === 'asche' || b.art === 'salz' || b.art === 'feder';
        b.x += (30 + 120 * st) * b.v * dt;
        b.y += (Math.sin(b.ph * 0.5) * (leicht ? 14 : 22) + (leicht ? -2 : 6)) * dt;
        if (b.x > this.w + 8 || b.y > this.h + 8 || b.y < -8) { this.treib[i] = this.neuesTreibgut(); continue; }
        const [hell, dunkel] = b.farbe;
        const kant = Math.cos(b.ph);
        const x = Math.round(b.x);
        const y = Math.round(b.y);
        if (b.art === 'papier' || b.art === 'quittung') {
          // Blatt dreht sich: flach 4×3 mit Schriftzeile, hochkant 1×3
          if (Math.abs(kant) > 0.4) { w.fillStyle(hell, 0.95).fillRect(x, y, 4, 3); w.fillStyle(dunkel, 0.9).fillRect(x + 1, y + 1, 2, 1); } else { w.fillStyle(dunkel, 0.95).fillRect(x, y, 1, 3); }
        } else if (b.art === 'laub') {
          if (Math.abs(kant) > 0.5) { w.fillStyle(hell, 0.95).fillRect(x, y, 3, 2); w.fillStyle(dunkel, 0.95).fillRect(x + (kant > 0 ? 2 : 0), y + 1, 1, 1); } else { w.fillStyle(dunkel, 0.95).fillRect(x, y, 2, 1); }
        } else if (b.art === 'feder') {
          w.fillStyle(hell, 0.9).fillRect(x, y, 3, 1); w.fillStyle(dunkel, 0.9).fillRect(x + (kant > 0 ? 3 : -1), y, 1, 1);
        } else {
          w.fillStyle(kant > 0 ? hell : dunkel, leicht ? 0.75 : 0.9).fillRect(x, y, 1, 1);
        }
      }
    }
  }

  clearBoden() {
    for (const p of [...this.pf, ...this.wehen, ...this.spuren]) p.img.destroy();
    this.pf = [];
    this.wehen = [];
    this.spuren = [];
    this.kreise = [];
    this.kreisG.clear();
    this.schneeRT?.destroy();
    this.schneeRT = null;
    this.pegel = { nass: -1, schnee: -1 };
  }

  destroy() {
    this.clearBoden();
    this.kreisG.destroy();
    this.windG.destroy();
  }
}
