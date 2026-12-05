import { fxStufe } from '../core/Grafik.js';
import {
  FARBEN, SYMBOLE, symbolMuster, REQUISITEN, SCHIRM_STOFFE, ARBEIT, arbeitFuer, schirmChance, ZEITUNG_KOPF,
  GESPRAECH_SYMBOLE, GESTEN_TAKT as T, stufenIndex,
} from '../data/einwohnerGesten.js';

// Lebendige Einwohner (Daten: data/einwohnerGesten.js). Hängt an den Passanten (world/DunscarPassanten.js) und gilt damit
// in allen Städten mit Straßenleben und in den Schenken: Atmen beim Stehen, kleine Gesten, Tätigkeiten am Platz (fegen,
// verkaufen, Zeitung, Pfeife, trinken, hüpfen), Schirm oder Zeitung über dem Kopf bei Regen, Zuwenden im Gespräch und
// kleine Sprechblasen-Symbole. Handy: alles sind wenige Bilder ohne Physik; Staub- und Rauchwölkchen richten sich nach
// der Stufe „Wettereffekte“ (aus = keine), unsichtbare Leute rechnen keine Gesten.

const DIRS = ['down', 'left', 'right', 'up'];
const SYM_KEY = 'eg_symbole';
const reqKey = (id) => `eg_req_${id}`;
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const rnd = (a, b) => a + Math.random() * (b - a);
/** Hand je Blickrichtung: Versatz zu den Füßen und ob das Ding vor (1) oder hinter (−1) der Figur liegt. */
const HAND = { down: [5, -11, 1], up: [-5, -11, -1], left: [-5, -11, 1], right: [5, -11, 1] };

function male(ctx, muster, ox = 0, oy = 0) {
  muster.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const c = row[x];
      if (c === '.') continue;
      ctx.fillStyle = FARBEN[c.toLowerCase()];
      ctx.fillRect(ox + x, oy + y, 1, 1);
    }
  });
}

/** Symbole und Requisiten einmal je Spiel als kleine Leinwände anlegen. */
export function egTexturen(scene) {
  const tx = scene.textures;
  if (!tx.exists(SYM_KEY)) {
    const c = tx.createCanvas(SYM_KEY, 11 * SYMBOLE.length, 11);
    if (c) {
      SYMBOLE.forEach((id, i) => male(c.getContext(), symbolMuster(id), i * 11, 0));
      c.refresh();
      SYMBOLE.forEach((id, i) => c.add(id, 0, i * 11, 0, 11, 11));
    }
  }
  for (const [id, m] of Object.entries(REQUISITEN)) {
    if (tx.exists(reqKey(id))) continue;
    const c = tx.createCanvas(reqKey(id), Math.max(...m.map((r) => r.length)), m.length);
    if (!c) continue;
    male(c.getContext(), m);
    c.refresh();
  }
}

export class EinwohnerGesten {
  constructor(pass) {
    this.pass = pass;
    this.scene = pass.scene;
    egTexturen(this.scene);
    this.symT = 0;
    this.wolken = 0;
  }

  get stufe() { return stufenIndex(fxStufe()); }

  bild(id, origin = [0.5, 1]) {
    return this.scene.add.image(0, -100, reqKey(id)).setOrigin(...origin).setVisible(false);
  }

  /** Neue Figur: Regen → manche spannen den Schirm auf, andere halten eine Zeitung über den Kopf. */
  neu(p) {
    const g = { atemT: rnd(0, T.atem), atemAuf: false, gesteT: rnd(...T.geste), hub: 0, arbeit: null, hand: null, handId: null, lift: 0 };
    p.g = g;
    const pass = this.pass;
    if (!pass.schenke && pass.nass) {
      if (Math.random() < schirmChance(p.rolle, pass.wetter)) g.schirm = this.bild(`schirm${Math.floor(Math.random() * SCHIRM_STOFFE.length)}`);
      else if (p.rolle !== 'kind' && Math.random() < ZEITUNG_KOPF) g.kopf = this.bild('zeitungKopf');
    }
  }

  /** Gast in der Schenke: oft mit Krug, schaut ab und zu zum Nachbarn. */
  gast(p) {
    if (!p.g) this.neu(p);
    p.g.gastT = rnd(...T.gastTrinken);
    if (Math.random() < 0.6) this.halte(p, 'krug');
  }

  /** Alle Teile einer Figur (für Ausblenden und Aufräumen). */
  teile(p) {
    const g = p.g;
    return g ? [g.schirm, g.kopf, g.hand, g.sym].filter(Boolean) : [];
  }

  weg(p) {
    for (const t of this.teile(p)) t.destroy();
    p.g = null;
  }

  halte(p, id) {
    const g = p.g;
    if (g.handId === id) return;
    g.hand?.destroy();
    g.hand = id ? this.bild(id, id === 'besen' ? [0.5, 0.3] : [0.5, 1]) : null;
    g.handId = id;
  }

  /** Am Platz angekommen: eine Tätigkeit passend zu Rolle und Tageszeit. Gibt die Wartezeit zurück. */
  arbeit(p) {
    if (!p.g) this.neu(p);
    const id = arbeitFuer(p.rolle, this.pass.abschnitt);
    const a = ARBEIT[id];
    p.g.arbeit = { id, symT: rnd(1200, 3500), t: 0, takt: 0 };
    this.halte(p, a.req);
    this.pass.face(p, id === 'fegen' ? pick(['left', 'right']) : id === 'zeitung' || id === 'verkaufen' || id === 'trinken' ? 'down' : pick(DIRS));
    if (id === 'gaehnen') this.symbol(p, 'schlaf', true);
    return rnd(...T.arbeitMs);
  }

  arbeitEnde(p) {
    const g = p.g;
    g.arbeit = null;
    if (!p.gast) this.halte(p, null);
    if (p.spr.angle) p.spr.setAngle(0);
  }

  /** Kleines Sprechblasen-Symbol über dem Kopf. `immer` übergeht die Pause zwischen zwei Symbolen. */
  symbol(p, id, immer = false) {
    const g = p.g;
    const s = this.scene;
    if (!g || p.fertig || !SYMBOLE.includes(id) || !s.textures.exists(SYM_KEY)) return false;
    if (!immer && this.symT > 0) return false;
    if (!this.pass.sichtbar(p.spr)) return false;
    this.symT = T.symbolPause[this.stufe];
    g.sym?.destroy();
    const img = s.add.image(p.spr.x, p.spr.y - 29, SYM_KEY, id).setOrigin(0.5, 1).setDepth(8990).setAlpha(0);
    g.sym = img;
    g.symHub = 2;
    s.tweens.add({ targets: g, symHub: 0, duration: 220 });
    s.tweens.add({ targets: img, alpha: 1, duration: 150 });
    s.tweens.add({ targets: img, alpha: 0, delay: T.symbolMs, duration: 250, onComplete: () => { img.destroy(); if (g.sym === img) g.sym = null; } });
    return true;
  }

  /** Nach einem Gespräch auf der Straße: beide zeigen eine kleine Reaktion. */
  reaktion(a, b) {
    const [sa, sb] = pick(GESPRAECH_SYMBOLE);
    this.symbol(a, sa, true);
    this.scene.time.delayedCall(350, () => this.symbol(b, sb, true));
  }

  /** Zwei Leute reden: sie wenden sich einander zu und nicken, solange das Gespräch dauert. */
  partner(a, b, ms) {
    const bis = this.scene.time.now + ms;
    if (a.g) { a.g.partner = b; a.g.partnerBis = bis; }
    if (b.g) { b.g.partner = a; b.g.partnerBis = bis; }
  }

  /** Kleines Wölkchen (Staub beim Fegen, Pfeifenrauch); Anzahl nach Stufe der Wettereffekte. */
  wolke(x, y, farbe, dy) {
    if (this.wolken >= T.wolkenMax[this.stufe]) return;
    this.wolken++;
    const s = this.scene;
    const r = s.add.rectangle(x, y, 2, 2, farbe).setDepth(101 + y).setAlpha(0.75);
    s.tweens.add({ targets: r, y: y + dy, x: x + rnd(-3, 3), alpha: 0, duration: 900, onComplete: () => { r.destroy(); this.wolken--; } });
  }

  zu(p, x, y) {
    const dx = x - p.spr.x;
    const dy = y - p.spr.y;
    return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  }

  /** Nächste Figur (Spieler oder Passant) in Reichweite r. */
  naechste(p, r, auchSpieler = true) {
    const s = this.scene;
    let best = null;
    let bd = r;
    const kand = [...(auchSpieler ? [s.player, s.p2].filter(Boolean) : []), ...this.pass.list.filter((q) => q !== p && !q.fertig).map((q) => q.spr)];
    for (const o of kand) {
      const d = Math.hypot(o.x - p.spr.x, o.y - p.spr.y);
      if (d < bd) { bd = d; best = o; }
    }
    return best;
  }

  update(delta) {
    const s = this.scene;
    const now = s.time.now;
    this.symT -= delta;
    const v = s.cameras.main.worldView;
    const spieler = [s.player, s.p2].filter(Boolean);
    for (const p of this.pass.list) {
      const g = p.g;
      if (!g || p.fertig) continue;
      const spr = p.spr;
      const sicht = spr.x > v.x - 16 && spr.x < v.right + 16 && spr.y > v.y - 8 && spr.y < v.bottom + 40;
      const steht = p.gast || p.wait > 0;
      if (!steht && g.arbeit) this.arbeitEnde(p);
      let hub = 0;
      if (steht && sicht) {
        g.atemT -= delta;
        if (g.atemT <= 0) { g.atemT = T.atem + rnd(-200, 200); g.atemAuf = !g.atemAuf; }
        hub = g.atemAuf ? 1 : 0;
        if (g.partner && now < g.partnerBis) { // im Gespräch: dem anderen zugewandt, dabei leichtes Nicken
          if (!g.partner.fertig) { const d = this.zu(p, g.partner.spr.x, g.partner.spr.y); if (d !== p.facing) this.pass.face(p, d); }
          hub = Math.floor(now / 300 + (spr.x < g.partner.spr.x ? 0 : 2)) % 5 === 0 ? 1 : hub;
        } else if (g.arbeit) hub += this.arbeitTick(p, g, delta, now, spieler);
        else if (p.gast) this.gastTick(p, g, delta);
        else this.gesteTick(p, g, delta, spieler);
      }
      if (g.lift > 0) g.lift -= delta;
      if (hub !== g.hub) { g.hub = hub; spr.setOrigin(0.5, 1 + hub / 32); }
      if (sicht || g.sym) this.folgen(p, g, now, steht);
    }
  }

  /** Warten an einer Ecke oder im Hauseingang: umschauen, zum Spieler blicken, im Regen zum Himmel schauen. */
  gesteTick(p, g, delta, spieler) {
    g.gesteT -= delta;
    if (g.gesteT > 0) return;
    g.gesteT = rnd(...T.geste);
    const pass = this.pass;
    if (p.untergestellt) {
      if (!g.unterSym) { g.unterSym = true; if (Math.random() < 0.6) this.symbol(p, 'tropfen'); }
      if (p.facing === 'up') { pass.face(p, 'down'); return; }
      if (Math.random() < 0.45) { pass.face(p, 'up'); g.gesteT = 900; return; } // schaut, ob es noch regnet
      if (Math.random() < 0.3) { // schüttelt die Nässe ab
        pass.face(p, 'left');
        this.scene.time.delayedCall(160, () => { if (!p.fertig) pass.face(p, 'right'); });
        this.scene.time.delayedCall(320, () => { if (!p.fertig) pass.face(p, 'down'); });
      }
      return;
    }
    const nah = spieler.find((pl) => Math.hypot(pl.x - p.spr.x, pl.y - p.spr.y) < T.blick);
    if (nah && Math.random() < 0.6) { pass.face(p, this.zu(p, nah.x, nah.y)); return; } // schaut zum Spieler
    if (Math.random() < 0.12) this.symbol(p, pick(['punkte', 'frage', 'schlaf'].filter((id) => id !== 'schlaf' || pass.abschnitt === 'nacht' || pass.abschnitt === 'morgen')));
    pass.face(p, pick(DIRS));
  }

  /** Tätigkeit am Platz; gibt zusätzlichen Hub (Pixel nach oben) zurück. */
  arbeitTick(p, g, delta, now, spieler) {
    const a = g.arbeit;
    const pass = this.pass;
    a.takt -= delta;
    a.symT -= delta;
    if (a.symT <= 0) {
      a.symT = rnd(3500, 7000);
      const sy = ARBEIT[a.id].symbole;
      if (sy.length && Math.random() < 0.5) this.symbol(p, pick(sy));
    }
    switch (a.id) {
      case 'fegen':
        if (a.takt <= 0) {
          a.takt = 650;
          const dir = p.facing === 'left' ? -1 : 1;
          this.wolke(p.spr.x + dir * 8, p.spr.y - 1, 0xb8a888, -3);
        }
        return 0;
      case 'pfeife':
        if (a.takt <= 0) { a.takt = 1100; this.wolke(p.spr.x + (p.facing === 'left' ? -6 : 6), p.spr.y - 22, 0xc8ccd4, -8); }
        return 0;
      case 'verkaufen':
        if (a.takt <= 0) { // wendet sich Kundschaft zu (Spieler oder Passanten in der Nähe)
          a.takt = rnd(2200, 3600);
          const k = this.naechste(p, 60);
          if (k) pass.face(p, this.zu(p, k.x, k.y));
        }
        return 0;
      case 'zeitung':
        if (a.takt <= 0) { a.takt = rnd(2500, 4500); if (Math.random() < 0.3) { const pl = spieler.find((q) => Math.hypot(q.x - p.spr.x, q.y - p.spr.y) < T.blick); if (pl) pass.face(p, this.zu(p, pl.x, pl.y)); } else pass.face(p, 'down'); }
        return 0;
      case 'trinken':
        if (a.takt <= 0) { a.takt = rnd(2200, 3400); g.lift = 500; }
        return 0;
      case 'huepfen':
        return Math.round(Math.abs(Math.sin(now / 130)) * 4);
      case 'umschauen':
      case 'gaehnen':
      default:
        if (a.takt <= 0) { a.takt = rnd(1100, 2000); pass.face(p, pick(DIRS)); }
        return 0;
    }
  }

  /** Schenke: trinken, zum Nachbarn drehen, abends ab und zu ein Lied oder ein Herz. */
  gastTick(p, g, delta) {
    g.gastT -= delta;
    if (g.gastT > 0) return;
    g.gastT = rnd(...T.gastTrinken);
    const spaet = this.pass.abschnitt === 'abend' || this.pass.abschnitt === 'nacht';
    if (g.handId === 'krug' && Math.random() < 0.5) { g.lift = 500; this.pass.face(p, 'down'); }
    else {
      const n = this.naechste(p, 56);
      if (n) this.pass.face(p, this.zu(p, n.x, n.y));
    }
    if (Math.random() < (spaet ? 0.18 : 0.06)) this.symbol(p, pick(spaet ? ['note', 'herz', 'punkte'] : ['punkte', 'idee']));
  }

  /** Schirm, Zeitung, Requisit in der Hand und Symbol folgen der Figur. */
  folgen(p, g, now, steht) {
    const spr = p.spr;
    const x = spr.x;
    const y = spr.y - g.hub;
    const d = spr.depth;
    const gehWipp = !steht ? Math.floor(now / 180) % 2 : 0;
    const nass = this.pass.nass;
    if (g.schirm) {
      const an = nass && !p.untergestellt;
      g.schirm.setVisible(an);
      if (an) g.schirm.setPosition(x + 2, y - 21 - gehWipp).setDepth(d + 0.6);
    }
    if (g.kopf) {
      const an = nass && !steht;
      g.kopf.setVisible(an);
      if (an) g.kopf.setPosition(x, y - 24 - gehWipp).setDepth(d + 0.6);
    }
    if (g.hand) {
      const id = g.handId;
      const [hx, hy, vorn] = HAND[p.facing] ?? HAND.down;
      let px = x + hx;
      let py = y + hy;
      let angle = 0;
      if (id === 'besen') { angle = Math.sin(now / 170) * 26 * (g.arbeit ? 1 : 0); py = y - 14; }
      else if (id === 'zeitung') { px = x + (p.facing === 'left' ? -3 : p.facing === 'right' ? 3 : 0); py = y - 9; }
      else if (id === 'pfeife') { px = x + (p.facing === 'left' ? -5 : 5); py = y - 19; }
      else if (id === 'krug' && g.lift > 0) { py -= 5; px += p.facing === 'left' ? 2 : -2; }
      const hinten = id === 'zeitung' ? p.facing === 'up' : vorn < 0;
      g.hand.setVisible(!(id === 'pfeife' && p.facing === 'up')).setPosition(px, py).setAngle(angle).setFlipX(p.facing === 'left').setDepth(d + (hinten ? -0.5 : 0.5));
    }
    if (g.sym) g.sym.setPosition(x, y - 29 - (g.symHub ?? 0));
  }
}
