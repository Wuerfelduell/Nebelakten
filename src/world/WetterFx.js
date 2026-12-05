// Wetter über der Karte (core/Wetter.js): Regen, Sturm mit Blitz, Schneeflocken bei Frost, treibender Nebel.
// Selbst gezeichnet (keine Grafikdatei), nur draußen. In der Nebelnacht liegt dichter, grünlicher Nebel auch über Innenräumen.
// 2026-11-29: Tropfen landen über das ganze Bild verteilt und spritzen auf, Nebel zieht zusätzlich in langen, flachen Schwaden.
// Blitze folgen der Barrierefreiheit „Wackeln und Blitze“ (sanft = schwächer, aus = keine). Pfützen, Schnee am Boden und Treibgut: WetterBoden.js.
import { DEPTH } from './Lighting.js';
import { RUHE_FAKTOR } from '../core/Zugang.js';

const RAIN = { regen: { n: 90, speed: 260, wind: 40, len: 7, alpha: 0.45 }, sturm: { n: 170, speed: 380, wind: 150, len: 10, alpha: 0.55 } };

export class WetterFx {
  constructor(scene, width, height) {
    this.scene = scene;
    this.w = width;
    this.h = height;
    this.g = scene.add.graphics().setScrollFactor(0).setDepth(DEPTH.dark + 5); // Regen und Schnee über der Nacht
    this.fogG = scene.add.graphics().setScrollFactor(0).setDepth(DEPTH.dark - 5); // Nebel unter der Nacht, damit es dunkel bleibt
    this.veil = scene.add.rectangle(0, 0, width, height, 0x8fa89a, 0).setOrigin(0).setScrollFactor(0).setDepth(DEPTH.dark - 6);
    this.parts = [];
    this.flash = 0;
    this.key = null;
  }

  /** Wetter setzen (nur bei Änderung neu aufbauen). */
  set(art, { outdoor = true, nebelnacht = false, stufe = 'voll', ruhe = 'voll' } = {}) {
    this.blitz = (RUHE_FAKTOR[ruhe] ?? RUHE_FAKTOR.voll).flash;
    // Optionen → Wettereffekte (core/Grafik.js): aus = nichts zeichnen, sparsam = halb so viele Teilchen.
    // Die Überlagerungen (OverlayFx) tragen Regen, Schnee und Nebel mit, darum hier etwas weniger Teilchen als früher.
    const kind = stufe === 'aus' ? null : nebelnacht ? 'nebelnacht' : outdoor ? art : null;
    const k = `${kind}|${stufe}`;
    if (k === this.stamp) return;
    this.stamp = k;
    this.key = kind;
    const rnd = (n) => Math.random() * n;
    const m = stufe === 'sparsam' ? 0.45 : 0.7;
    this.parts = [];
    this.spritzer = [];
    this.spritzMax = stufe === 'sparsam' ? 10 : 24;
    this.flash = 0;
    this.veil.setFillStyle(nebelnacht ? 0x8fa89a : 0xb8c0cc, nebelnacht ? 0.18 : kind === 'nebel' ? 0.08 : kind === 'sturm' ? 0.06 : 0);
    if (RAIN[kind]) for (let i = 0; i < Math.round(RAIN[kind].n * m); i++) this.parts.push({ x: rnd(this.w), y: rnd(this.h), v: 0.8 + rnd(0.4), ziel: rnd(this.h + 20) });
    if (kind === 'frost') for (let i = 0; i < Math.round(70 * m); i++) this.parts.push({ x: rnd(this.w), y: rnd(this.h), v: 0.5 + rnd(0.8), p: rnd(6.3) });
    if (kind === 'nebel' || kind === 'nebelnacht') {
      const n = Math.round((kind === 'nebelnacht' ? 16 : 9) * (stufe === 'sparsam' ? 0.6 : 1));
      for (let i = 0; i < n; i++) this.parts.push({ x: rnd(this.w), y: rnd(this.h), r: 50 + rnd(70), v: 4 + rnd(8) });
      // Schwaden: lange, flache Streifen, die langsamer ziehen und sich leicht heben und senken
      const ns = Math.round((kind === 'nebelnacht' ? 7 : 5) * (stufe === 'sparsam' ? 0.6 : 1));
      for (let i = 0; i < ns; i++) this.parts.push({ schwade: true, x: rnd(this.w + 200) - 100, y: 30 + rnd(this.h - 40), r: 90 + rnd(110), v: 6 + rnd(10), ph: rnd(6.3) });
    }
    this.g.clear();
    this.fogG.clear();
  }

  update(delta) {
    if (!this.key) return;
    const dt = delta / 1000;
    const g = this.g;
    g.clear();
    const rain = RAIN[this.key];
    if (rain) {
      g.lineStyle(1, 0xa8bcd8, rain.alpha);
      for (const d of this.parts) {
        d.y += rain.speed * d.v * dt;
        d.x += rain.wind * dt;
        if (d.y > d.ziel) {
          // Aufschlag: kleiner Spritzer an der Landestelle, dann oben neu
          if (d.ziel < this.h && this.spritzer.length < this.spritzMax) this.spritzer.push({ x: d.x, y: d.ziel, t: 0 });
          d.y = -10 - Math.random() * 30;
          d.x = Math.random() * this.w;
          d.ziel = Math.random() * (this.h + 20);
        }
        if (d.x > this.w) d.x -= this.w;
        g.lineBetween(d.x, d.y, d.x - rain.wind * 0.03, d.y - rain.len * d.v);
      }
      if (this.spritzer.length) {
        g.fillStyle(0xc8d8ec, 0.7);
        this.spritzer = this.spritzer.filter((sp) => (sp.t += dt) < 0.18);
        for (const sp of this.spritzer) {
          const k = sp.t / 0.18;
          const up = Math.round(Math.sin(k * Math.PI) * 2);
          const out = 1 + Math.round(k * 2);
          g.fillRect(Math.round(sp.x) - out, Math.round(sp.y) - up, 1, 1);
          g.fillRect(Math.round(sp.x) + out, Math.round(sp.y) - up, 1, 1);
          if (k < 0.5) g.fillRect(Math.round(sp.x), Math.round(sp.y) - 1 - up, 1, 1);
        }
      }
      if (this.key === 'sturm' && this.blitz > 0) {
        if (this.flash <= 0 && Math.random() < dt * 0.08) this.flash = 0.25;
        if (this.flash > 0) { this.flash -= dt; g.fillStyle(0xf0f4ff, Math.max(0, this.flash) * 1.6 * this.blitz); g.fillRect(0, 0, this.w, this.h); }
      }
    } else if (this.key === 'frost') {
      g.fillStyle(0xf4f8ff, 0.85);
      for (const f of this.parts) {
        f.p += dt * 1.5;
        f.y += 22 * f.v * dt;
        f.x += Math.sin(f.p) * 8 * dt;
        if (f.y > this.h) { f.y = -2; f.x = Math.random() * this.w; }
        g.fillRect(f.x, f.y, f.v > 1 ? 2 : 1, f.v > 1 ? 2 : 1);
      }
    } else {
      const dense = this.key === 'nebelnacht';
      const f = this.fogG;
      f.clear();
      for (const b of this.parts) {
        b.x += b.v * dt;
        if (b.x - b.r > this.w) b.x = -b.r;
        if (b.schwade) {
          b.ph += dt * 0.4;
          const y = b.y + Math.sin(b.ph) * 6;
          for (const [k, a] of [[1, 0.045], [0.7, 0.05], [0.45, 0.055]]) { f.fillStyle(dense ? 0xb0c8b8 : 0xd0d8e0, dense ? a * 1.5 : a); f.fillEllipse(b.x, y, b.r * 2 * k, b.r * 0.16 * (0.6 + k)); }
          continue;
        }
        // weicher Rand: drei Lagen, außen am blassesten
        for (const [k, a] of [[1, 0.025], [0.75, 0.03], [0.5, 0.035]]) { f.fillStyle(dense ? 0xb0c8b8 : 0xc8d0d8, dense ? a * 1.6 : a); f.fillEllipse(b.x, b.y, b.r * 2 * k, b.r * k); }
      }
    }
  }

  destroy() {
    this.g.destroy();
    this.fogG.destroy();
    this.veil.destroy();
  }
}
