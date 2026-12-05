// Spuren der Unruhe auf der Karte (Regeln in core/UnruheSpuren.js): flackernde Abdrücke hinter unruhigen Spielern
// und die Witterung für die Kartengegner (scene.spurWitterung, gelesen in Roamers.update).
import { SPUREN, spurStufe, spurWitterung, spurMeldung } from '../core/UnruheSpuren.js';

const FARBE = { 1: 0x1a1030, 2: 0x5a0f1c };
const RAND = { 1: 0x6a4aa8, 2: 0xff4050 };

export class UnruheSpurenFx {
  constructor(scene) {
    this.scene = scene;
    this.g = scene.add.graphics().setDepth(99); // über dem Boden, unter allen Figuren (100 + y)
    this.marks = [];
    this.last = {}; // je Spieler: { x, y, links }
    this.stufen = {};
    this.zeit = 0;
    scene.spurWitterung = {};
  }

  /** Unruhe des Spielers hinter Sprite i (im Splitscreen zeigt die zweite Hälfte nur Spieler 2). */
  unruheVon(i) {
    const s = this.scene;
    const n = s.splitRole === 2 ? 2 : i + 1;
    const st = s.realState ?? s.state;
    // nur die Unruhe lesen (playerView baute je Bild und Spieler Waffe, Tragkraft und Pfad mit zusammen)
    const u = st.withPlayer && (n === 1 || st.p2) ? st.withPlayer(n, () => st.unruhe, { quiet: true }) : st.playerView?.(n)?.unruhe;
    return { n, u: u ?? 0 };
  }

  update(delta, blocked) {
    const s = this.scene;
    this.zeit += delta;
    const sprites = s.playerSprites?.() ?? [s.player];
    sprites.forEach((p, i) => {
      if (!p) return;
      const { n, u } = this.unruheVon(i);
      const st = spurStufe(u);
      s.spurWitterung[i + 1] = spurWitterung(u);
      // Meldung beim Überschreiten (nur einmal je Stufe, Hauptwelt meldet für beide)
      const alt = this.stufen[n];
      if (alt !== undefined && st > alt && s.splitRole !== 2) {
        const text = spurMeldung(alt === 2 ? SPUREN.stark : alt === 1 ? SPUREN.ab : 0, u, !!s.p2, n);
        if (text) s.state.emit?.('notice', text);
      }
      this.stufen[n] = st;
      const l = this.last[i];
      if (!st || blocked || s.state.inShadow?.(i + 1)) { if (!st) delete this.last[i]; return; }
      if (!l) { this.last[i] = { x: p.x, y: p.y, links: false }; return; }
      const d = Math.hypot(p.x - l.x, p.y - l.y);
      if (d < SPUREN.abstand) return;
      // Abdruck seitlich versetzt, abwechselnd links und rechts der Laufrichtung
      const nx = -(p.y - l.y) / d;
      const ny = (p.x - l.x) / d;
      const side = l.links ? 2 : -2;
      this.marks.push({ x: p.x + nx * side, y: p.y + ny * side, t: this.zeit, st });
      this.last[i] = { x: p.x, y: p.y, links: !l.links };
    });
    this.draw();
  }

  draw() {
    const g = this.g;
    if (!this.marks.length) { if (!this.leer) { g.clear(); this.leer = true; } return; } // ohne Abdrücke nichts neu zeichnen
    this.leer = false;
    g.clear();
    this.marks = this.marks.filter((m) => this.zeit - m.t < SPUREN.dauer).slice(-80);
    for (const m of this.marks) {
      const age = (this.zeit - m.t) / SPUREN.dauer;
      const flacker = 0.75 + 0.25 * Math.sin((this.zeit + m.t) / 120);
      const a = (1 - age) * flacker;
      g.fillStyle(FARBE[m.st], 0.65 * a).fillEllipse(m.x, m.y, 6, 4);
      g.lineStyle(1, RAND[m.st], 0.45 * a).strokeEllipse(m.x, m.y, 7, 5);
    }
  }

  destroy() {
    this.g?.destroy();
    this.marks = [];
  }
}
