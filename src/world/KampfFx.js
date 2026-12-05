// Kampfeffekte rund um die Pfad-Signaturen (Seb 2026-11-29: „visuelle Effekte der Kampffähigkeiten aufwerten“).
// SkillFx.js spielt die Signatur einer Fertigkeit beim Wirken. Dieses Modul ergänzt, was danach am Ziel passiert:
// - Zustände bleiben sichtbar, solange sie wirken: Betäubung (kreisende Sterne), Verwirrung, Brand (Flammen),
//   Gift (Blasen), Schwächung, Verlangsamung, Panzer und Schleier des Gegners, Schutz und Blutung der Spieler.
//   Jeder Zustand hat eine eigene Pixelform (nicht nur Farbe, Farbhilfe) und, wo es Runden gibt, eine kleine Zahl.
// - Krit: Strahlenkranz in Pfadfarbe, Doppelring und ein kurzer Kamera-Stoß.
// - Heilung: grüne Kreuze und ein weiches Leuchten an jeder Figur, deren Leben steigt (Fertigkeit, Trank,
//   Moor im Koop, Kniff des Gegners), erkannt am Leben selbst, damit keine Heilquelle vergessen wird.
// - Bildschirm-Rückmeldung: roter Rand bei schweren Treffern.
// Nur Optik: Werte, Zeitfenster und Abläufe des Kampfes bleiben unberührt. Barrierefreiheit (core/Zugang.js):
// Kamera-Stoß und Rand richten sich nach „Wackeln und Blitze“ (sanft = schwächer, aus = gar nicht).
// Handy: Zustände werden seltener neu gezeichnet und Teilchen gibt es nur gut halb so viele (SkillFx.fxDichte).
import { ruheFaktor } from '../core/Zugang.js';
import { PFAD_STIL, fxDichte } from './SkillFx.js';

/** 7×7-Pixelformen der Zustände (X = Farbe). */
export const STATUS_ICONS = {
  weak: ['..XXX..', '..XXX..', '..XXX..', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'], // Pfeil nach unten
  slow: ['XXXXXXX', '.X...X.', '..X.X..', '...X...', '..X.X..', '.X.X.X.', 'XXXXXXX'], // Sanduhr
  confused: ['.XXXX..', 'X....X.', '.....X.', '...XX..', '...X...', '.......', '...X...'], // Fragezeichen
  guard: ['XXXXXXX', 'X.....X', 'X.XXX.X', 'X.....X', '.X...X.', '..X.X..', '...X...'], // Wappenschild
  veil: ['.......', '.......', 'X.....X', '.X...X.', '..XXX..', '.......', '.......'], // geschlossenes Auge
  burn: ['...X...', '..XX...', '..XXX.X', '.XXXXX.', 'XXX.XXX', 'XX...XX', '.XXXXX.'], // Flamme
  gift: ['...X...', '..XXX..', '.XXXXX.', 'XXX.XXX', 'XX.XXXX', '.XXXXX.', '..XXX..'], // Tropfen
  bleed: ['...X...', '...X...', '..XXX..', '.XXXXX.', '.XXXXX.', '.XXXXX.', '..XXX..'], // Blutstropfen
  shield: ['.XXXXX.', 'XX...XX', 'X.....X', 'X.....X', 'XX...XX', '.XX.XX.', '...X...'], // Sechseck
  stun: ['...X...', '...X...', 'XXXXXXX', '.XXXXX.', '..XXX..', '.XX.XX.', 'X.....X'], // Stern
};

/** 3×5-Ziffern für Runden. */
const DIGITS = {
  1: ['.X.', 'XX.', '.X.', '.X.', 'XXX'], 2: ['XX.', '..X', '.X.', 'X..', 'XXX'], 3: ['XX.', '..X', '.X.', '..X', 'XX.'],
  4: ['X.X', 'X.X', 'XXX', '..X', '..X'], 5: ['XXX', 'X..', 'XX.', '..X', 'XX.'], 6: ['.XX', 'X..', 'XX.', 'X.X', '.X.'],
  7: ['XXX', '..X', '.X.', '.X.', '.X.'], 8: ['.X.', 'X.X', '.X.', 'X.X', '.X.'], 9: ['.X.', 'X.X', '.XX', '..X', 'XX.'],
};

/** Farben der Zustände. */
export const STATUS_FARBE = {
  stun: 0xfff0a0, confused: 0xe07a8a, burn: 0xff8a30, gift: 0x9ad06a, weak: 0xd8c070, slow: 0x70e0f0,
  guard: 0xa8b4c0, veil: 0xc8b0e8, shield: 0x9fd8ff, bleed: 0xe04040,
};

const HEAL = 0x90f0a0;

/** Ist der Brand eigentlich Gift (Kessel, Relikt des Verfalls, Giftwurf)? */
export function istGift(burn, combat) {
  if (!burn) return false;
  if (burn.relikt) return true;
  const src = String(burn.source ?? '');
  if (/gift|venom|poison/i.test(src)) return true;
  try { return combat?.skillDef?.(src)?.pathway === 'kessel'; } catch { return false; }
}

/**
 * Sichtbare Zustände aller Figuren (rein lesend, für Zeichnen und Tests).
 * foes: je Gegnerplatz eine Liste [{ k, rounds? }], fighters: je Spielernummer eine Liste.
 */
export function statusListe(combat) {
  const foes = (combat?.foes ?? []).map((f) => {
    if (!f?.enemy || f.enemy.hp <= 0) return [];
    const out = [];
    if (f.stunned) out.push({ k: 'stun' });
    if (f.confused) out.push({ k: 'confused' });
    if (f.burn) out.push({ k: istGift(f.burn, combat) ? 'gift' : 'burn', rounds: f.burn.rounds });
    if (f.weakened) out.push({ k: 'weak', rounds: f.weakened.rounds });
    if (f.slowed) out.push({ k: 'slow' });
    if (f.enemyGuard > 0) out.push({ k: 'guard' });
    if (f.veiled) out.push({ k: 'veil' });
    return out;
  });
  const fighters = {};
  for (const [n, f] of Object.entries(combat?.fighters ?? {})) {
    const out = [];
    if (!f.down) {
      if (f.shield > 0) out.push({ k: 'shield' });
      if (f.bleed) out.push({ k: 'bleed', rounds: f.bleed.rounds });
    }
    fighters[n] = out;
  }
  return { foes, fighters };
}

/** Stärke des Kamera-Stoßes / Bildschirmrands nach Barrierefreiheit „Wackeln und Blitze“ (0 = aus). */
export const stossFaktor = () => ruheFaktor().shake;
export const randFaktor = () => ruheFaktor().flash;

export class KampfFx {
  /** art: SkillFx der Szene (Partikel-Bausteine), view: { w, h } der Bühne. */
  constructor(scene, art, view) {
    this.scene = scene;
    this.art = art;
    this.view = view;
    this.px = scene.splitHalf ? 2 : 1;
    this.handy = fxDichte() < 1;
    this.g = scene.add.graphics().setDepth(48); // unter den Abwehrringen (gfx, 50)
    this.rand = scene.add.graphics().setDepth(96).setAlpha(0); // Bildschirmrand
    this.seen = new Map(); // Schlüssel Figur:Zustand → Zeitpunkt des Erscheinens (für das Aufploppen)
    this.leben = new Map(); // zuletzt gesehenes Leben je Figur
    this.drawAt = 0;
    this.sampleAt = 0;
    this.emitAt = 0;
    this.baseZoom = scene.cameras.main.zoom;
    this.stoss = null;
  }

  destroy() {
    this.stoss?.stop();
    this.g?.destroy();
    this.rand?.destroy();
  }

  // --- Zeichenhilfen ---------------------------------------------------------------

  /** Pixelform mit dunklem Rand an (x, y) (Mitte), Maßstab s. */
  icon(name, x, y, col, s = 1, alpha = 1) {
    const rows = STATUS_ICONS[name];
    if (!rows) return;
    const u = s * this.px;
    const w = rows[0].length;
    const x0 = Math.round(x - (w * u) / 2);
    const y0 = Math.round(y - (rows.length * u) / 2);
    const g = this.g;
    g.fillStyle(0x0a0a12, 0.7 * alpha).fillRect(x0 - u, y0 - u, (w + 2) * u, (rows.length + 2) * u);
    g.fillStyle(col, alpha);
    rows.forEach((row, ry) => {
      for (let rx = 0; rx < row.length; rx++) if (row[rx] === 'X') g.fillRect(x0 + rx * u, y0 + ry * u, u, u);
    });
  }

  digit(d, x, y, alpha = 1) {
    const rows = DIGITS[Math.min(9, d)];
    if (!rows) return;
    const u = this.px;
    const g = this.g;
    g.fillStyle(0x0a0a12, 0.8 * alpha).fillRect(x - u, y - u, 5 * u, 7 * u);
    g.fillStyle(0xffffff, alpha);
    rows.forEach((row, ry) => { for (let rx = 0; rx < 3; rx++) if (row[rx] === 'X') g.fillRect(x + rx * u, y + ry * u, u, u); });
  }

  /** Aufploppen: 1,7× beim Erscheinen, nach 220 ms normal groß. */
  pop(key, t) {
    if (!this.seen.has(key)) {
      this.seen.set(key, t);
      return 1.7;
    }
    const age = t - this.seen.get(key);
    return age >= 220 ? 1 : 1 + 0.7 * (1 - age / 220);
  }

  // --- Jedes Bild ------------------------------------------------------------------

  update(t) {
    const s = this.scene;
    const c = s.combat;
    if (!c || !this.g) return;
    if (t - this.sampleAt >= 100) { this.sampleAt = t; this.sample(); }
    // Handy: Zustände mit 15 Bildern je Sekunde zeichnen, sonst mit 30 (Pixelkunst, ruckelt nicht sichtbar)
    if (t - this.drawAt < (this.handy ? 66 : 33)) return;
    this.drawAt = t;
    this.g.clear();
    if (s.phase === 'over') return;
    const list = statusListe(c);
    const emit = t - this.emitAt >= (this.handy ? 420 : 240);
    if (emit) this.emitAt = t;
    const live = new Set();
    list.foes.forEach((st, i) => {
      const e = s.enemies?.[i];
      if (!e || e.downed || !st.length) return;
      this.drawFigure(`f${i}`, st, e.homeX, e.homeY, t, emit, live);
    });
    for (const [n, st] of Object.entries(list.fighters)) {
      const p = s.players?.[n];
      if (!p || p.downed || !st.length) continue;
      this.drawFigure(`p${n}`, st, p.homeX, p.homeY, t, emit, live);
    }
    for (const k of [...this.seen.keys()]) if (!live.has(k)) this.seen.delete(k); // vergangene Zustände ploppen beim nächsten Mal wieder auf
  }

  /**
   * Zustände einer Figur: Zeile kleiner Formen knapp über ihren Füßen plus Wirkung am Körper. Unten, weil über den
   * Köpfen die Namensschilder der Gruppe und die Zielmarke liegen und die Blätter oben sehr verschieden viel Luft haben;
   * nicht unter den Füßen, dort liegt die Zugfolge-Leiste der Kampfanzeige (PR #751).
   */
  drawFigure(id, st, x, y, t, emit, live) {
    const u = this.px;
    const step = 11 * u;
    const row = y - 7 * u;
    st.forEach((s, j) => {
      const key = `${id}:${s.k}`;
      live.add(key);
      const sc = this.pop(key, t);
      const ix = x + (j - (st.length - 1) / 2) * step;
      const col = STATUS_FARBE[s.k];
      if (sc > 1.6) this.art.ring(ix, row, col, { r0: 4, r1: 18, w: 1, dur: 260 }); // erscheint mit kleinem Ring
      this.icon(s.k, ix, row, col, sc);
      if (s.rounds > 0 && sc === 1) this.digit(s.rounds, ix + 3 * u, row + 2 * u);
      this.body(s.k, x, y, t, emit);
    });
  }

  /** Wirkung des Zustands am Körper (Mitte etwa 44 px über den Füßen). */
  body(k, x, y, t, emit) {
    const u = this.px;
    const g = this.g;
    const cy = y - 44;
    const art = this.art;
    switch (k) {
      case 'stun': // drei Sterne kreisen um den Kopf
        for (let i = 0; i < 3; i++) {
          const a = t * 0.006 + (i / 3) * Math.PI * 2;
          const sx = x + Math.cos(a) * 13;
          const sy = y - 60 + Math.sin(a) * 4;
          g.fillStyle(0x0a0a12, 0.6).fillRect(sx - 2 * u, sy - 2 * u, 4 * u, 4 * u);
          g.fillStyle(STATUS_FARBE.stun, 1).fillRect(sx - u, sy - 2 * u, 2 * u, 4 * u).fillRect(sx - 2 * u, sy - u, 4 * u, 2 * u);
        }
        break;
      case 'confused': { // kleiner Wirbel über dem Kopf
        for (let i = 0; i < 6; i++) {
          const a = -t * 0.008 + i * 0.9;
          const r = 3 + i * 1.6;
          g.fillStyle(STATUS_FARBE.confused, 1 - i * 0.12).fillRect(x + Math.cos(a) * r - u / 2, y - 62 + Math.sin(a) * r * 0.5, u * 2, u * 2);
        }
        break;
      }
      case 'burn':
        if (emit) for (let i = 0; i < 2; i++) art.dot(x + (Math.random() - 0.5) * 22, cy + 18, i ? 0xffe080 : STATUS_FARBE.burn, { dy: -16 - Math.random() * 12, size: i ? 1 : 3, dur: 460 });
        break;
      case 'gift':
        if (emit) art.dot(x + (Math.random() - 0.5) * 20, cy + 14, STATUS_FARBE.gift, { dy: -20 - Math.random() * 10, size: 3, dur: 620, shape: 'circle', shrink: false });
        break;
      case 'weak': // matter Schleier sinkt nach unten
        if (emit) art.dot(x + (Math.random() - 0.5) * 24, cy - 14, STATUS_FARBE.weak, { dy: 22, size: 2, dur: 560, alpha: 0.8 });
        break;
      case 'slow': { // Zeiger, der träge um die Figur kreist
        const a = t * 0.0015;
        g.lineStyle(u, STATUS_FARBE.slow, 0.55).strokeEllipse(x, y - 2, 38, 9);
        g.fillStyle(STATUS_FARBE.slow, 0.9).fillRect(x + Math.cos(a) * 19 - u, y - 2 + Math.sin(a) * 4.5 - u, 2 * u, 2 * u);
        break;
      }
      case 'guard': { // Panzer: Kanten schimmern
        const al = 0.25 + 0.2 * Math.sin(t * 0.006);
        g.lineStyle(u, STATUS_FARBE.guard, al);
        g.strokeRect(x - 18, cy - 26, 6, 6).strokeRect(x + 12, cy - 26, 6, 6).strokeRect(x - 18, cy + 18, 6, 6).strokeRect(x + 12, cy + 18, 6, 6);
        break;
      }
      case 'shield': { // Schutz: Sechseck atmet um die Figur
        const al = 0.22 + 0.14 * Math.sin(t * 0.005);
        const r = 26 + Math.sin(t * 0.004) * 1.5;
        const pts = Array.from({ length: 6 }, (_, i) => ({ x: x + Math.cos(i * Math.PI / 3 + Math.PI / 6) * r, y: cy + Math.sin(i * Math.PI / 3 + Math.PI / 6) * r * 1.25 }));
        g.fillStyle(STATUS_FARBE.shield, al * 0.35).fillPoints(pts, true);
        g.lineStyle(u, STATUS_FARBE.shield, al + 0.15).strokePoints(pts, true);
        break;
      }
      case 'bleed':
        if (emit) art.dot(x + (Math.random() - 0.5) * 14, cy, STATUS_FARBE.bleed, { dy: 4, grav: 34, size: 2, dur: 520, shrink: false });
        break;
      default:
    }
  }

  // --- Leben beobachten: Heilung und schwere Treffer -----------------------------------

  /** Leben aller Figuren lesen (nur lesend, quiet, keine Meldungsschleife im Koop). */
  sample() {
    const s = this.scene;
    const c = s.combat;
    if (s.phase === 'over' || s.phase === 'intro') { this.leben.clear(); return; }
    const st = s.state;
    for (const n of Object.keys(c.fighters ?? {}).map(Number)) {
      const v = c.duo && st.withPlayer ? st.withPlayer(n, () => [st.hp, st.maxHp], { quiet: true }) : [st.hp, st.maxHp];
      this.watch(`p${n}`, v[0], v[1], () => s.playerCenter(n), s.players?.[n]);
    }
    (c.foes ?? []).forEach((f, i) => {
      if (!f?.enemy) return;
      this.watch(`f${i}`, f.enemy.hp, f.enemy.maxHp, () => s.enemyCenter(i), s.enemies?.[i], true);
    });
  }

  watch(key, hp, max, at, spr, foe = false) {
    const prev = this.leben.get(key);
    this.leben.set(key, hp);
    if (prev === undefined || !Number.isFinite(hp) || !spr || spr.downed) return;
    if (hp > prev) this.heal(at(), hp - prev, max);
    else if (!foe && max > 0 && prev - hp >= max * 0.15) this.wunde((prev - hp) / max);
  }

  // --- Einmalige Effekte -------------------------------------------------------------

  /** Heilung an p: grüne Kreuze steigen auf, weiches Leuchten, je mehr Leben desto mehr Kreuze. */
  heal(p, amount = 1, max = 100) {
    const s = this.scene;
    const share = Math.min(1, amount / Math.max(1, max));
    const n = this.art.n(4 + Math.round(share * 8));
    if (s.textures.exists('glow')) {
      const gl = s.add.image(p.x, p.y + 6, 'glow').setScale(1.6 * this.px).setTint(HEAL).setAlpha(0).setDepth(31);
      gl.setBlendMode(1); // ADD
      s.tweens.add({ targets: gl, alpha: 0.55, duration: 160, yoyo: true, hold: 180, onComplete: () => gl.destroy() });
    }
    this.art.ring(p.x, p.y + 40, HEAL, { r0: 4, r1: 30, flat: 0.25, w: 2, dur: 420 });
    for (let i = 0; i < n; i++) this.plus(p.x + (Math.random() - 0.5) * 30, p.y + 10 + Math.random() * 16, i * 55);
  }

  /** Ein kleines Pixel-Kreuz, das aufsteigt und verblasst. */
  plus(x, y, delay = 0) {
    const s = this.scene;
    const u = this.px;
    const g = s.add.graphics().setDepth(34);
    g.fillStyle(0x0a3a1a, 0.7).fillRect(-2 * u, -4 * u, 4 * u, 8 * u).fillRect(-4 * u, -2 * u, 8 * u, 4 * u);
    g.fillStyle(HEAL, 1).fillRect(-u, -3 * u, 2 * u, 6 * u).fillRect(-3 * u, -u, 6 * u, 2 * u);
    g.setPosition(x, y).setAlpha(0);
    s.tweens.add({ targets: g, alpha: 1, duration: 120, delay });
    s.tweens.add({ targets: g, y: y - 26 - Math.random() * 10, duration: 700, delay, ease: 'Sine.out' });
    s.tweens.add({ targets: g, alpha: 0, duration: 260, delay: delay + 460, onComplete: () => g.destroy() });
  }

  /** Krit / meisterhafter Treffer an p: Strahlenkranz, Doppelring, weiße Funken, Kamera-Stoß. col: Pfadfarbe. */
  crit(p, col = 0xffe8a0) {
    const s = this.scene;
    const u = this.px;
    const g = s.add.graphics().setDepth(35);
    const st = { t: 0 };
    const rays = this.handy ? 6 : 10;
    const off = Math.random() * Math.PI;
    s.tweens.add({
      targets: st, t: 1, duration: 280, ease: 'Quad.out',
      onUpdate: () => {
        g.clear();
        for (let i = 0; i < rays; i++) {
          const a = off + (i / rays) * Math.PI * 2;
          const r0 = 8 + st.t * 14;
          const r1 = r0 + (i % 2 ? 12 : 22) * (1 - st.t * 0.4);
          g.lineStyle((i % 2 ? 1 : 2) * u, i % 2 ? 0xffffff : col, 1 - st.t);
          g.lineBetween(p.x + Math.cos(a) * r0, p.y + Math.sin(a) * r0, p.x + Math.cos(a) * r1, p.y + Math.sin(a) * r1);
        }
      },
      onComplete: () => g.destroy(),
    });
    this.art.ring(p.x, p.y, col, { r0: 6, r1: 44, w: 3, dur: 320 });
    this.art.ring(p.x, p.y, 0xffffff, { r0: 4, r1: 30, w: 1, dur: 260, delay: 60 });
    this.art.burst(p.x, p.y, 0xffffff, { n: 8, r: 26, size: 2, dur: 300, shape: 'diamond' });
    this.stossen(0.035);
  }

  /** Treffer einer Pfadfertigkeit: kleiner Funkenkranz in Pfadfarbe bei jedem einzelnen Schlag. */
  impact(p, pid) {
    const st = PFAD_STIL[pid];
    if (!st) return;
    this.art.burst(p.x, p.y, st.col, { n: 5, r: 18, size: 2, dur: 260 });
    this.art.dot(p.x, p.y, st.alt, { size: 6, dur: 160, alpha: 0.9 });
  }

  /** Kurzer Kamera-Stoß (Zoom), gedämpft nach „Wackeln und Blitze“. */
  stossen(staerke = 0.03) {
    const f = stossFaktor();
    if (!f) return;
    const cam = this.scene.cameras.main;
    this.stoss?.stop();
    cam.setZoom(this.baseZoom);
    this.stoss = this.scene.tweens.add({
      targets: cam, zoom: this.baseZoom * (1 + staerke * f), duration: 70, yoyo: true, ease: 'Quad.out',
      onComplete: () => cam.setZoom(this.baseZoom), onStop: () => cam.setZoom(this.baseZoom),
    });
  }

  /** Schwerer Treffer an einem Spieler: roter Rand um die Bühne, je schwerer desto kräftiger. */
  wunde(anteil) {
    const f = randFaktor();
    if (!f || !this.rand) return;
    const { w, h } = this.view;
    const g = this.rand;
    const u = this.px;
    g.clear();
    for (let i = 0; i < 6; i++) {
      const b = (6 - i) * 3 * u;
      g.fillStyle(0xb01818, 0.14);
      g.fillRect(0, 0, w, b).fillRect(0, h - b, w, b).fillRect(0, 0, b, h).fillRect(w - b, 0, b, h);
    }
    this.scene.tweens.killTweensOf(g);
    g.setAlpha(Math.min(1, (0.5 + anteil * 1.5)) * f);
    this.scene.tweens.add({ targets: g, alpha: 0, duration: 520, delay: 80, ease: 'Sine.in' });
  }
}
