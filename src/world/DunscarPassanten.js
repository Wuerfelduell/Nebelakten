import Phaser from 'phaser';
import { lesedauer } from '../core/Zugang.js';
import { DEPTH } from './Lighting.js';
import { speechBubble } from './WexmoorLife.js';
import { createCharacterSheet, TILE } from './textures.js';
import { RASTER } from '../data/dunscarKulisse.js';
import {
  DICHTE, FIGUREN, DSP_FIGUREN, FARBSTICH, PALETTEN, ROLLEN, RICHTUNG, TRATSCH, EREIGNISSE, TAKT, tagesabschnitt, gemurmelFuer,
} from '../data/dunscarPassanten.js';
import { CW_FIGUREN, CW_DICHTE, CW_FARBSTICH, CW_ROLLEN, CW_TRATSCH, CW_EREIGNISSE, cwGemurmelFuer } from '../data/calderwickLeben.js';
import { PVL, PVL_DICHTE, pvlEreignisse, pvlGemurmelFuer, pvlTratsch } from '../data/pfadviertelLeben.js';
import {
  SL_DICHTE, SL_STADT, SL_ROLLEN, SL_WETTER, GAESTE, GAESTE_REGEN, WETTER_DICHTE, WETTER_TEMPO, UNTERSTAND, SCHENKE_WEG,
  slGemurmelFuer, slSchenkeFuer, slTratsch, slEreignisse,
} from '../data/stadtLeben.js';
import { egSaetze, egGespraeche, egFrisch } from '../data/einwohnerGeplauder.js';
import { EinwohnerGesten } from './EinwohnerGesten.js';

// Passanten in Dunscars Vierteln (Daten: data/dunscarPassanten.js). Reine Kulisse ohne Physik:
// Wege laufen nur über das Straßenkreuz des Viertel-Rasters (Reihen 10/11, Spalten 21/22), Haustüren und Straßenenden
// sind Start und Ziel. Wer nach Osten oder Süden geht, nimmt die rechte Spur (Reihe 11, Spalte 22), die anderen die linke.

const DIRS = ['down', 'left', 'right', 'up'];
const VIEW_W = 480;
const VIEW_H = 270;
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const rnd = (a, b) => a + Math.random() * (b - a);
const px = ([tx, ty]) => ({ x: tx * TILE + 8, y: ty * TILE + 15 });

export class DunscarPassanten {
  constructor(scene) {
    this.scene = scene;
    this.state = scene.state;
    this.def = scene.mapDef.passanten ?? scene.mapDef.stadtleben ?? null;
    this.list = [];
    this.bubbles = [];
    this.murmelT = 0;
    this.eventT = rnd(...TAKT.ereignis) * 500; // erstes Ereignis etwas früher
    this.abschnitt = null;
    this.ends = null;
    this.cw = this.def?.stadt === 'calderwick'; // Calderwick: eigene Texte, Wege frei über die Terrasse (data/calderwickLeben.js)
    this.pv = this.def?.pfadviertel ?? null; // Calderwicker Pfadviertel: Gläubige des Pfades im Gildenhof (data/pfadviertelLeben.js)
    // Tagesabläufe (data/stadtLeben.js): Straßen in Kettlegate, Wexmoor, Briarholt, Varrowmouth; Gäste in den Schenken
    this.sl = this.def?.sl ? this.def.stadt : null;
    this.schenke = this.def?.schenke ? this.def.stadt : null;
    this.slEreig = this.schenke ? slEreignisse('schenke') : this.sl ? slEreignisse(this.sl) : null;
    // Mehr Geplauder (data/einwohnerGeplauder.js): Stadt für Sätze und Gespräche, die auf Lage, Taten und Ruf reagieren
    this.egStadt = this.def?.stadt ?? (this.cw || this.pv ? 'calderwick' : 'dunscar');
    this.gehoert = []; // zuletzt gehörte Sätze und Gespräche (keine Wiederholungs-Flut)
    // Gesten (world/EinwohnerGesten.js): atmen, fegen, verkaufen, trinken, Schirm bei Regen, Zuwenden, Sprechblasen-Symbole
    this.gesten = this.def ? new EinwohnerGesten(this) : null;
  }

  /** Merkt sich einen gehörten Satz oder ein Gespräch (Schlüssel: erste Zeile). */
  merke(text) { this.gehoert = [...this.gehoert.slice(-11), text]; }

  /** Gespräch für zwei Leute: oft eines, das zur Lage passt, sonst eines aus dem festen Vorrat; beides nicht gerade gehört. */
  gespraechWahl(vorrat) {
    const bedingt = egGespraeche(this.state, this.egStadt, !!this.schenke);
    const frischB = bedingt.filter((g) => !this.gehoert.includes(g[0]));
    const z = frischB.length && Math.random() < 0.55 ? egFrisch(frischB, this.gehoert) : egFrisch(vorrat, this.gehoert) ?? egFrisch(bedingt, this.gehoert);
    if (z) this.merke(z[0]);
    return z;
  }

  /** Wetter der Stadt jetzt (klar, regen, sturm, frost, nebel). */
  get wetter() { return this.state.wetter?.() ?? 'klar'; }
  get nass() { return this.wetter === 'regen' || this.wetter === 'sturm'; }

  get ereignisse() { return this.slEreig ?? (this.pv ? pvlEreignisse(this.pv) : this.cw ? CW_EREIGNISSE : EREIGNISSE); }

  // Pfadviertel: auch in der rechten Bildhälfte (im Splitscreen ist oft nur einer im Viertel)
  get aktiv() { return !!this.def && (this.scene.splitRole !== 2 || !!this.pv); }

  build() {
    if (!this.aktiv) return;
    if (this.def.frei) this.raster = this.begehbar();
    this.abschnitt = tagesabschnitt(this.state.playTime);
    if (this.schenke) { // Schenke: Gäste stehen an freien Stellen, keine Wege
      this.ends = { rand: [], tuer: [], platz: [] };
      for (let i = 0; i < this.ziel(); i++) this.gast();
      return;
    }
    this.ends = this.endpunkte();
    if (this.ends.rand.length + this.ends.tuer.length + this.ends.platz.length < 2) { this.def = null; return; }
    // Beim Betreten ist die Straße schon belebt: Leute stehen irgendwo auf ihrem Weg
    for (let i = 0; i < this.ziel(); i++) this.spawn({ mitten: true });
    // Bei Regen stehen schon ein paar Leute in den Hauseingängen unter
    if (this.nass && this.ends.tuer.length) for (let i = 0; i < Math.min(UNTERSTAND.start, this.ends.tuer.length); i++) this.unterstand();
  }

  /** Jemand steht in einem Hauseingang unter und geht nach einer Weile hinein. */
  unterstand() {
    const t = pick(this.ends.tuer);
    if (this.list.some((p) => p.untergestellt && Math.hypot(p.spr.x - px(t.tile).x, p.spr.y - px(t.tile).y) < 12)) return null;
    const pt = px(t.tile);
    const p = this.spawn({ mitten: true, pfad: [pt, { ...pt }] });
    if (!p) return null;
    p.untergestellt = true;
    p.zuTuer = true;
    p.wait = rnd(...UNTERSTAND.ms);
    this.face(p, 'down');
    return p;
  }

  /** Gast in der Schenke: freie Stelle, nicht neben Personen mit Dialog, nicht am Eingang, nicht auf anderen Gästen. */
  gast() {
    const s = this.scene;
    const belegt = [
      ...(s.interactables ?? []).map((it) => ({ x: it.x, y: it.y + 4, r: 22 })),
      ...Object.values(s.mapDef.spawns ?? {}).map((t) => ({ ...px(t), r: 30 })),
      ...this.list.map((p) => ({ x: p.spr.x, y: p.spr.y, r: 14 })),
    ];
    const kacheln = [...(this.raster ?? [])].map((k) => k.split(',').map(Number)).map(px)
      .filter((pt) => belegt.every((b) => Math.hypot(b.x - pt.x, b.y - pt.y) >= b.r));
    if (!kacheln.length) return null;
    const pt = pick(kacheln);
    const p = this.spawn({ mitten: true, pfad: [pt, { ...pt }] });
    if (!p) return null;
    p.gast = true;
    this.face(p, pick(DIRS));
    this.gesten?.gast(p);
    return p;
  }

  rebuild() {
    for (const p of this.list) this.entferne(p, true);
    this.list = [];
    this.build();
  }

  ziel() {
    if (this.schenke) return (GAESTE[this.abschnitt] ?? 2) + (this.nass ? GAESTE_REGEN : 0);
    const n = this.zielTrocken();
    return Math.max(1, Math.round(n * (WETTER_DICHTE[this.wetter] ?? 1))); // bei Regen und Sturm sind weniger Leute draußen
  }

  zielTrocken() {
    if (this.sl) return (SL_DICHTE[this.def.art] ?? SL_DICHTE.wohnen)[this.abschnitt] ?? 4;
    if (this.pv) return (PVL_DICHTE[this.abschnitt] ?? 4) + (this.def.mehr ?? []).reduce((n, m) => n + (this.state.meets?.(m.if) ? m.plus : 0), 0);
    const d = (this.cw ? CW_DICHTE : DICHTE)[this.def.art] ?? DICHTE.wohnen;
    return d[this.abschnitt] ?? 4;
  }

  /** Start-/Zielpunkte: Straßenenden (Rand) und Haustüren, deren Weg zur Straße frei ist. */
  endpunkte() {
    const free = (t) => { const { x, y } = px(t); return s.critters?.free(x, y - 2); };
    const s = this.scene;
    if (this.def.frei) { // Calderwick: Ränder und Türen kommen aus den Kartendaten, erreichbar über freie Kacheln
      const ok = (e) => free(e.tile) && this.raster?.has(e.tile.join(','));
      const rand = (this.def.raender ?? []).filter(ok);
      const tuer = (this.def.tueren ?? []).filter(ok);
      const platz = (this.def.plaetze ?? []).filter(ok);
      const schenkeTuer = this.def.schenkeTuer && ok(this.def.schenkeTuer) ? this.def.schenkeTuer : null;
      return { rand, tuer, platz, schenkeTuer };
    }
    const [y0] = RASTER.strasseY;
    const [x0] = RASTER.strasseX;
    // Straßenenden: Leute kommen vom Kartenrand (meist außerhalb des Bildes) und gehen dorthin
    const rand = [[[1, y0], 'W'], [[RASTER.W - 2, y0], 'E'], [[x0, 1], 'N'], [[x0, RASTER.H - 2], 'S']]
      .filter(([t]) => free(t)).map(([tile, seite]) => ({ tile, seite }));
    const tuer = [];
    for (const hx of RASTER.haeuser) {
      const t = [hx, RASTER.hausY + 1];
      const a = px(t);
      const b = px([hx, y0]);
      if (free(t) && s.critters?.clearPath(a.x, a.y - 2, b.x, b.y - 2)) tuer.push({ tile: t, seite: 'H' });
    }
    return { rand, tuer, platz: [] };
  }

  /** Freie Kacheln der Karte (einmal je Betreten), für die Wegsuche ohne Straßenkreuz. */
  begehbar() {
    const s = this.scene;
    const rows = s.mapDef.rows ?? [];
    const set = new Set();
    const bereich = this.def.bereich; // nur in diesen Rechtecken [x0, y0, x1, y1] laufen (Pfadviertel: Gildenhof und Boulevard-Anfang)
    const drin = (x, y) => !bereich || bereich.some(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
    rows.forEach((row, y) => { for (let x = 0; x < row.length; x++) { if (!drin(x, y)) continue; const { x: wx, y: wy } = px([x, y]); if (s.critters?.free(wx, wy - 2)) set.add(`${x},${y}`); } });
    return set;
  }

  /** Breitensuche über freie Kacheln; zurück kommen nur die Eckpunkte. */
  wegFrei(a, b) {
    const ziel = b.tile.join(',');
    const von = new Map([[a.tile.join(','), null]]);
    const q = [a.tile];
    while (q.length) {
      const [x, y] = q.shift();
      if (`${x},${y}` === ziel) break;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = `${x + dx},${y + dy}`;
        if (von.has(k) || !this.raster.has(k)) continue;
        von.set(k, [x, y]);
        q.push([x + dx, y + dy]);
      }
    }
    if (!von.has(ziel)) return null;
    const pfad = [];
    for (let t = b.tile; t; t = von.get(t.join(','))) pfad.unshift(t);
    const ecken = pfad.filter((t, i) => i === 0 || i === pfad.length - 1
      || (pfad[i - 1][0] - t[0]) !== (t[0] - pfad[i + 1][0]) || (pfad[i - 1][1] - t[1]) !== (t[1] - pfad[i + 1][1]));
    return ecken.map(px);
  }

  /** Weg in Kacheln von a nach b über das Straßenkreuz, mit Spur je Richtung. */
  weg(a, b) {
    if (this.def.frei) return this.wegFrei(a, b);
    const [y0, y1] = RASTER.strasseY;
    const [x0, x1] = RASTER.strasseX;
    const onRow = (e) => e.seite === 'W' || e.seite === 'E' || e.seite === 'H';
    const pts = [a.tile];
    if (onRow(a) && onRow(b)) {
      const y = b.tile[0] >= a.tile[0] ? y1 : y0;
      pts.push([a.tile[0], y], [b.tile[0], y]);
    } else if (!onRow(a) && !onRow(b)) {
      const x = b.tile[1] >= a.tile[1] ? x1 : x0;
      pts.push([x, a.tile[1]], [x, b.tile[1]]);
    } else if (onRow(a)) { // Zeile → Spalte: erst zur Kreuzung, dann hoch oder runter
      const x = b.tile[1] >= y0 ? x1 : x0;
      const y = x >= a.tile[0] ? y1 : y0;
      pts.push([a.tile[0], y], [x, y], [x, b.tile[1]]);
    } else { // Spalte → Zeile
      const x = a.tile[1] < y0 ? x1 : x0;
      const y = b.tile[0] >= x ? y1 : y0;
      pts.push([x, a.tile[1]], [x, y], [b.tile[0], y]);
    }
    pts.push(b.tile);
    return pts.filter((p, i) => i === 0 || p[0] !== pts[i - 1][0] || p[1] !== pts[i - 1][1]).map(px);
  }

  /** Start und Ziel nach Tagesablauf: morgens aus den Häusern hinaus, abends heim. */
  route(von = null) {
    const { rand, tuer, platz = [], schenkeTuer } = this.ends;
    const alle = [...rand, ...tuer, ...platz];
    const r = RICHTUNG[this.abschnitt];
    let a; let b;
    const draussen = [...rand, ...platz];
    if (von) { a = von; b = pick(alle.filter((e) => e !== von && e.seite !== 'P')); } // vom Platz weiter, nicht zum nächsten Platz
    else if (this.nass && tuer.length && draussen.length && Math.random() < UNTERSTAND.tuerWeg) { a = pick(draussen); b = pick(tuer); } // Regen: schnell unters Dach
    else if (schenkeTuer && Math.random() < (SCHENKE_WEG[this.abschnitt] ?? 0)) { a = pick(alle.filter((e) => e !== schenkeTuer)); b = schenkeTuer; } // abends in die Schenke
    else if (r === 'raus' && tuer.length && rand.length && Math.random() < 0.7) { a = pick(tuer); b = pick(rand); }
    else if (r === 'heim' && tuer.length && rand.length && Math.random() < 0.7) { a = pick(rand); b = pick(tuer); }
    else { a = pick(alle); b = pick(alle.filter((e) => e !== a)); }
    this.letztesZiel = b;
    return a && b ? this.weg(a, b) : null;
  }

  /** Figur wählen: Lauf-Blatt aus alten Gebieten, in Dunscar immer eingefärbt (Kalk, Ruß, Rost). */
  look(rolle) {
    const s = this.scene;
    if (this.sl || this.schenke) { // eigene Figurenauswahl je Stadt (ohne Figuren, die dort als Person mit Dialog stehen)
      const st = SL_STADT[this.sl ?? this.schenke] ?? SL_STADT.kettlegate;
      const alle = (this.def.figuren ?? st.figuren).filter((f) => s.textures.exists(f.sheet));
      const passend = alle.filter((f) => f.rollen.includes(rolle));
      const pool = passend.length ? passend : alle;
      if (pool.length) { const f = pick(pool); return { key: f.sheet, tint: f.eigen ? 0xffffff : pick(st.stich) }; }
    }
    if (this.pv) { // Gläubige: meist Figuren, die zum Pfad passen, sonst Calderwicker, leicht in der Pfadfarbe
      const eigen = (PVL[this.pv]?.figuren ?? []).filter((k) => s.textures.exists(k));
      const cw = CW_FIGUREN.map((f) => f.sheet).filter((k) => s.textures.exists(k));
      const pool = eigen.length && (Math.random() < 0.65 || !cw.length) ? eigen : cw;
      if (pool.length) return { key: pick(pool), tint: this.pfadStich() };
    }
    // Codex HC: in Dunscar eigene Straßenleute ohne Farbstich; die alten Leihblätter nur, falls die neuen nicht geladen sind
    const dsp = this.cw ? [] : DSP_FIGUREN.filter((f) => f.rollen.includes(rolle) && s.textures.exists(f.sheet));
    if (dsp.length) return { key: pick(dsp).sheet, tint: 0xffffff };
    const blaetter = (this.cw ? CW_FIGUREN : FIGUREN).filter((f) => f.rollen.includes(rolle) && s.textures.exists(f.sheet));
    if (blaetter.length) return { key: pick(blaetter).sheet, tint: pick(this.cw ? CW_FARBSTICH : FARBSTICH) };
    // nur falls keine Lauf-Blätter geladen sind: Arbeitskleidung aus dem Zeichner
    const pal = PALETTEN.filter((p) => p.rollen.includes(rolle));
    const i = PALETTEN.indexOf(pick(pal.length ? pal : PALETTEN));
    const key = `dsp_passant_${i}`;
    createCharacterSheet(s, key, PALETTEN[i].palette);
    return { key, tint: 0xffffff };
  }

  /** Pfadviertel: blasser Stich mit etwas Pfadfarbe (zur Hälfte ins Weiß gemischt). */
  pfadStich() {
    const hex = this.state.content?.pathways?.[this.pv]?.color;
    const c = hex ? Number.parseInt(hex.slice(1), 16) : 0xd6dbe6;
    const mix = (sh) => { const v = (c >> sh) & 0xff; return Math.round(255 - (255 - v) * (0.25 + Math.random() * 0.2)); };
    return (mix(16) << 16) | (mix(8) << 8) | mix(0);
  }

  spawn({ mitten = false, rolle = null, pfad = null, rufe = null, langsam = false, licht = false } = {}) {
    const s = this.scene;
    const pts = pfad ?? this.route();
    if (!pts || pts.length < 2) return null;
    const rl = this.sl || this.schenke ? SL_ROLLEN : this.cw ? CW_ROLLEN : ROLLEN;
    const r = rolle ?? pick(rl[this.abschnitt] ?? rl.mittag);
    const { key, tint } = this.look(r);
    let seg = 0;
    let start = { ...pts[0] };
    if (mitten) { // irgendwo auf dem Weg einsetzen
      seg = Math.floor(Math.random() * (pts.length - 1));
      const t = Math.random();
      start = { x: pts[seg].x + (pts[seg + 1].x - pts[seg].x) * t, y: pts[seg].y + (pts[seg + 1].y - pts[seg].y) * t };
    }
    const spr = s.add.sprite(start.x, start.y, key, 0).setOrigin(0.5, 1).setDepth(100 + start.y).setTint(tint).setAlpha(mitten ? 1 : 0);
    if (!mitten) s.tweens.add({ targets: spr, alpha: 1, duration: 500 });
    const eile = this.schenke ? 1 : WETTER_TEMPO[this.wetter] ?? 1; // bei Regen eilen die Leute
    const speed = (langsam ? rnd(9, 12) : r === 'kind' ? rnd(30, 38) : this.abschnitt === 'morgen' ? rnd(22, 30) : rnd(14, 22)) * (langsam ? 1 : eile);
    const p = { spr, key, pts, seg: seg + 1, speed, wait: 0, murmelt: false, rolle: r, rufe, wobble: langsam, facing: 'down', licht: null, fertig: false };
    if (licht && s.lighting) p.licht = s.lighting.add({ x: start.x, y: start.y, follow: spr, offsetY: -18, radius: 46, intensity: 0.9, color: 0xffc070, glowAlpha: 0.3, flicker: 0.15 });
    if (!pfad) { p.zuTuer = this.letztesZiel?.seite === 'H'; p.zuPlatz = this.letztesZiel?.seite === 'P' ? this.letztesZiel : null; }
    this.list.push(p);
    this.gesten?.neu(p);
    return p;
  }

  entferne(p, sofort = false) {
    if (p.fertig && !sofort) return;
    p.fertig = true;
    const teile = this.gesten?.teile(p) ?? [];
    const weg = () => {
      if (p.licht) this.scene.lighting?.remove?.(p.licht);
      this.gesten?.weg(p);
      p.spr.destroy();
    };
    if (sofort) weg();
    else this.scene.tweens.add({ targets: [p.spr, ...teile], alpha: 0, duration: 450, onComplete: weg });
  }

  /** Sprechblase über einer Figur (ohne Kamera-Bewegung: an der Figur festgemacht). */
  sag(who, text, ms = 2600) {
    const s = this.scene;
    if (!text || !who?.active) return;
    const b = speechBubble(s, text, who, s.cameras.main.worldView);
    const dx = b.x - who.x;
    const dy = b.y - who.y;
    const entry = { b, who, dx, dy };
    this.bubbles.push(entry);
    s.tweens.add({ targets: b, alpha: 0.95, duration: 180 });
    s.tweens.add({ targets: b, alpha: 0, delay: lesedauer(ms) - 350, duration: 300, onComplete: () => { b.destroy(); this.bubbles = this.bubbles.filter((e) => e !== entry); } });
  }

  sichtbar(spr) {
    const v = this.scene.cameras.main.worldView;
    return spr.x > v.x + 8 && spr.x < v.right - 8 && spr.y > v.y + 24 && spr.y < v.bottom;
  }

  face(p, dir) {
    p.facing = dir;
    p.spr.anims?.stop();
    p.spr.setFrame(DIRS.indexOf(dir) * 4);
  }

  walkAnim(p, dir) {
    const s = this.scene;
    const anim = `${p.key}-walk-${dir}`;
    if (!s.anims.exists(anim) && s.textures.get(p.key).frameTotal > DIRS.indexOf(dir) * 4 + 3) {
      s.anims.create({ key: anim, frames: s.anims.generateFrameNumbers(p.key, { start: DIRS.indexOf(dir) * 4, end: DIRS.indexOf(dir) * 4 + 3 }), frameRate: 6, repeat: -1 });
    }
    if (s.anims.exists(anim) && p.spr.anims?.currentAnim?.key !== anim) p.spr.play(anim);
    p.facing = dir;
  }

  update(delta, blocked) {
    if (!this.aktiv || !this.ends) return;
    const s = this.scene;
    for (const e of this.bubbles) if (e.who.active) e.b.setPosition(e.who.x + e.dx, e.who.y + e.dy);
    if (blocked) { for (const p of this.list) p.spr.anims?.pause(); return; }
    const jetzt = tagesabschnitt(this.state.playTime);
    if (jetzt !== this.abschnitt) {
      this.abschnitt = jetzt;
      if (!this.cw && !this.sl && !this.schenke && (jetzt === 'morgen' || jetzt === 'abend')) this.ereignis('schichtglocke'); // Schichtbeginn und Feierabend
    }
    // Leute laufen ihren Weg ab
    for (const p of this.list) {
      if (p.fertig || p.gast) continue; // Gäste in der Schenke bleiben stehen
      if (p.wait > 0) { p.wait -= delta; continue; }
      const t = p.pts[p.seg];
      const dx = t.x - p.spr.x;
      const dy = t.y - p.spr.y;
      const dist = Math.hypot(dx, dy);
      const step = (p.speed * delta) / 1000;
      if (dist <= step) {
        p.spr.setPosition(t.x, t.y);
        p.seg++;
        if (p.seg >= p.pts.length) {
          if (p.zuPlatz) { // am Platz kurz stehen bleiben, dann weiter
            const von = p.zuPlatz;
            const r = this.route(von);
            p.zuPlatz = null;
            if (r) {
              p.pts = r;
              p.seg = 1;
              p.zuTuer = this.letztesZiel?.seite === 'H';
              p.zuPlatz = null;
              p.wait = this.gesten ? this.gesten.arbeit(p) : rnd(2500, 7000); // am Platz: fegen, verkaufen, Zeitung, Pfeife …
              if (!this.gesten) this.face(p, pick(DIRS));
              continue;
            }
          }
          if (p.zuTuer && !p.untergestellt && !p.g?.schirm && this.nass && this.def.frei && Math.random() < UNTERSTAND.bleiben) { // Regen: im Eingang unterstehen
            p.untergestellt = true;
            p.seg = p.pts.length - 1;
            p.wait = rnd(...UNTERSTAND.ms);
            this.face(p, 'down');
            continue;
          }
          const insHaus = this.def.frei ? p.zuTuer : p.pts.length > 2 && t.y <= (RASTER.hausY + 1) * TILE + 15;
          if (insHaus && this.sichtbar(p.spr)) s.sfx?.('tuer_zu', { volume: 0.3 }); // geht ins Haus
          this.entferne(p);
          continue;
        }
        // an der Kreuzung bleibt mancher kurz stehen und schaut sich um
        if (Math.random() < (this.def.frei ? 0.04 : 0.12)) { p.wait = rnd(900, 2600); this.face(p, pick(DIRS)); }
      } else {
        this.walkAnim(p, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
        p.spr.anims?.resume();
        const wob = p.wobble ? Math.sin(s.time.now / 260) * 0.6 : 0;
        p.spr.setPosition(p.spr.x + (dx / dist) * step + (Math.abs(dy) > Math.abs(dx) ? wob : 0), p.spr.y + (dy / dist) * step + (Math.abs(dx) >= Math.abs(dy) ? wob : 0));
      }
      p.spr.setDepth(100 + p.spr.y);
    }
    this.list = this.list.filter((p) => !p.fertig);
    this.gesten?.update(delta);
    // Nachschub nach Tagesablauf
    const zahl = this.list.filter((p) => !p.event).length;
    if (this.schenke) { // Gäste kommen und gehen langsam
      if (zahl < this.ziel() && Math.random() < delta / 9000) this.gast();
      else if (zahl > this.ziel() && Math.random() < delta / 12000) { const g = this.list.find((p) => p.gast && !p.fertig); if (g) this.entferne(g); }
    } else if (zahl < this.ziel() && Math.random() < delta / (this.sl ? 1200 : 1800)) this.spawn();
    this.murmeln(delta);
    this.tratschen();
    this.eventT -= delta / 1000;
    if (this.eventT <= 0) {
      this.eventT = rnd(...TAKT.ereignis);
      const art = this.def.art;
      const passend = Object.entries(this.ereignisse).filter(([id, e]) => id !== 'schichtglocke' && e.wann.includes(this.abschnitt) && (!e.arten.length || e.arten.includes(art)));
      if (passend.length) this.ereignis(pick(passend)[0]);
    }
  }

  /** Wer nah an Spieler 1 oder 2 vorbeigeht, sagt einen Satz (mit Pause dazwischen). */
  murmeln(delta) {
    this.murmelT -= delta;
    if (this.murmelT > 0) return;
    const s = this.scene;
    const spieler = [s.player, s.p2].filter(Boolean);
    for (const p of this.list) {
      if (p.murmelt || p.fertig || p.event) continue;
      const nah = spieler.find((pl) => Math.hypot(pl.x - p.spr.x, pl.y - p.spr.y) < TAKT.gemurmelReichweite);
      if (!nah) continue;
      p.murmelt = true;
      const { normal, bedingt = [] } = this.schenke ? slSchenkeFuer(this.schenke, this.abschnitt, this.nass ? this.wetter : 'klar')
        : this.sl ? slGemurmelFuer(this.sl, this.def.art, this.abschnitt, this.wetter)
          : this.pv ? pvlGemurmelFuer(this.state, this.pv, this.abschnitt) : (this.cw ? cwGemurmelFuer : gemurmelFuer)(this.state, this.def.art, this.abschnitt);
      // Wettersätze: in der Schenke nur bei Regen/Sturm draußen, auf der Straße bei jedem Wetter außer klar
      const wetter = (this.schenke ? (this.nass ? SL_WETTER[this.wetter] : null) : SL_WETTER[this.wetter])?.map((e) => e[0]) ?? [];
      const eg = egSaetze(this.state, this.egStadt).filter((t) => !this.gehoert.includes(t)); // Lage, Taten, Kapitel, Ruf
      const text = wetter.length && Math.random() < (p.untergestellt ? 0.8 : 0.35) ? egFrisch(wetter, this.gehoert)
        : eg.length && Math.random() < 0.4 ? egFrisch(eg, this.gehoert)
          : bedingt.length && Math.random() < 0.45 ? egFrisch(bedingt, this.gehoert) : egFrisch(normal, this.gehoert);
      if (!text) continue;
      this.merke(text);
      this.face(p, Math.abs(nah.x - p.spr.x) > Math.abs(nah.y - p.spr.y) ? (nah.x > p.spr.x ? 'right' : 'left') : (nah.y > p.spr.y ? 'down' : 'up'));
      if (!p.untergestellt) p.wait = 1400;
      this.sag(p.spr, text);
      this.murmelT = TAKT.gemurmelPause;
      return;
    }
  }

  /** Zwei Passanten, die sich begegnen, bleiben manchmal stehen und tratschen. */
  tratschen() {
    if (this.tratschLaeuft) return;
    const frei = this.list.filter((p) => !p.fertig && !p.event && !p.getratscht && p.wait <= 0 && this.sichtbar(p.spr));
    for (let i = 0; i < frei.length; i++) {
      for (let j = i + 1; j < frei.length; j++) {
        const a = frei[i];
        const b = frei[j];
        if (Math.hypot(a.spr.x - b.spr.x, a.spr.y - b.spr.y) > 18) continue;
        a.getratscht = b.getratscht = true;
        if (Math.random() > TAKT.tratschChance) continue;
        const z = this.gespraechWahl(this.schenke ? slTratsch('schenke') : this.sl ? slTratsch(this.sl) : this.pv ? pvlTratsch(this.pv) : this.cw ? CW_TRATSCH : TRATSCH);
        if (z) this.gespraech(a, b, z);
        return;
      }
    }
  }

  gespraech(a, b, zeilen) {
    const ms = TAKT.tratschZeile;
    this.tratschLaeuft = true;
    a.wait = b.wait = zeilen.length * ms + 300;
    this.face(a, Math.abs(b.spr.x - a.spr.x) > Math.abs(b.spr.y - a.spr.y) ? (b.spr.x > a.spr.x ? 'right' : 'left') : (b.spr.y > a.spr.y ? 'down' : 'up'));
    this.face(b, Math.abs(a.spr.x - b.spr.x) > Math.abs(a.spr.y - b.spr.y) ? (a.spr.x > b.spr.x ? 'right' : 'left') : (a.spr.y > b.spr.y ? 'down' : 'up'));
    this.gesten?.partner(a, b, zeilen.length * ms);
    zeilen.forEach((z, i) => this.scene.time.delayedCall(i * ms, () => this.sag((i % 2 ? b : a).spr, z, ms)));
    this.scene.time.delayedCall(zeilen.length * ms, () => {
      this.tratschLaeuft = false;
      if (!a.fertig && !b.fertig && Math.random() < 0.6) this.gesten?.reaktion(a, b); // kleine Reaktion zum Schluss
    });
  }

  /** Straßenereignisse. Liefert true, wenn etwas passiert ist. */
  ereignis(id) {
    const e = this.ereignisse[id];
    const s = this.scene;
    if (!e || !this.ends) return false;
    if (e.ton) s.sfx?.(e.ton, { volume: 0.5 });
    const rufe = Array.isArray(e.rufe) ? e.rufe : e.rufe?.[this.abschnitt] ?? [];
    const naechster = () => this.list.filter((p) => !p.fertig && this.sichtbar(p.spr)).sort((a, b) => Math.hypot(a.spr.x - s.player.x, a.spr.y - s.player.y) - Math.hypot(b.spr.x - s.player.x, b.spr.y - s.player.y))[0];
    switch (e.typ ?? id) {
      case 'gaeste': { // Schenke: zwei Gäste, die nah beieinander stehen, reden miteinander
        if (this.tratschLaeuft) return false;
        const g = this.list.filter((p) => p.gast && !p.fertig && this.sichtbar(p.spr));
        let paar = null;
        for (const a of g) for (const b of g) if (a !== b && Math.hypot(a.spr.x - b.spr.x, a.spr.y - b.spr.y) < 48 && (!paar || Math.random() < 0.3)) paar = [a, b];
        if (!paar) return false;
        const z = this.gespraechWahl(slTratsch('schenke'));
        if (!z) return false;
        this.gespraech(paar[0], paar[1], z);
        return true;
      }
      case 'ausruf': { // Calderwick: Rohrpost, Fallglocke, Zug oben – alle schauen kurz auf, einer ruft
        if (e.wackeln) s.cameras.main.shake(900, 0.001);
        for (const p of this.list.filter((q) => !q.fertig && this.sichtbar(q.spr)).slice(0, 4)) { p.wait = 1600; this.face(p, 'up'); }
        const p = naechster();
        if (p) this.gesten?.symbol(p, 'ausruf', true);
        if (p) s.time.delayedCall(600, () => this.sag(p.spr, pick(rufe)));
        return !!p;
      }
      case 'schichtglocke': {
        for (let i = 0; i < 4; i++) s.time.delayedCall(i * 700, () => this.spawn({ rolle: 'arbeiter' }));
        const p = naechster();
        if (p) this.sag(p.spr, pick(rufe));
        else s.time.delayedCall(1200, () => { const q = naechster(); if (q) this.sag(q.spr, pick(rufe)); });
        return true;
      }
      case 'zeitung': {
        const titel = this.schlagzeilen();
        const p = this.spawn({ rolle: 'kind', pfad: this.querweg() });
        if (!p) return false;
        p.event = true;
        p.speed = 20;
        const rufe2 = [...rufe, ...titel];
        for (let i = 0; i < 4; i++) s.time.delayedCall(800 + i * 4200, () => { if (!p.fertig && this.sichtbar(p.spr)) this.sag(p.spr, pick(rufe2), 3000); });
        return true;
      }
      case 'kalkboe': {
        const veil = s.add.rectangle(0, 0, VIEW_W, VIEW_H, 0xe8e0cc).setOrigin(0).setScrollFactor(0).setDepth(DEPTH.dark + 3).setAlpha(0);
        s.tweens.add({ targets: veil, alpha: 0.38, duration: 900, yoyo: true, hold: 1400, onComplete: () => veil.destroy() });
        s.cameras.main.shake(500, 0.0015);
        for (const p of this.list.filter((q) => !q.fertig && this.sichtbar(q.spr)).slice(0, 3)) { p.wait = 2200; this.face(p, 'down'); }
        const p = naechster();
        if (p) s.time.delayedCall(700, () => this.sag(p.spr, pick(rufe)));
        return true;
      }
      case 'streit': {
        const zeilen = pick(e.zeilen);
        let y0 = RASTER.strasseY[0];
        let mx = Phaser.Math.Clamp(Math.floor(s.player.x / TILE), 3, RASTER.W - 4);
        if (this.def.frei) { // Calderwick: auf der Reihe des Spielers, wenn dort fünf Felder frei sind
          mx = Math.floor(s.player.x / TILE);
          y0 = Math.floor((s.player.y - 2) / TILE);
          for (let dx = -2; dx <= 2; dx++) if (!this.raster.has(`${mx + dx},${y0}`)) return false;
        }
        const a = this.spawn({ pfad: [px([mx - 2, y0]), px([mx - 1, y0])], rolle: 'arbeiter' });
        const b = this.spawn({ pfad: [px([mx + 2, y0]), px([mx + 1, y0])], rolle: 'markt' });
        if (!a || !b) { for (const p of [a, b]) if (p) this.entferne(p, true); return false; }
        a.event = b.event = true;
        s.time.delayedCall(1500, () => {
          if (a.fertig || b.fertig) return;
          this.gespraech(a, b, zeilen);
          // danach gehen beide getrennt weiter
          s.time.delayedCall(zeilen.length * TAKT.tratschZeile + 400, () => {
            for (const p of [a, b]) if (!p.fertig) { if (this.def.frei) { this.entferne(p); continue; } const r = this.route(); if (r) { p.pts = [{ x: p.spr.x, y: p.spr.y }, ...r.slice(1)]; p.seg = 1; } }
          });
        });
        return true;
      }
      case 'nachtwache': {
        const p = this.spawn({ rolle: 'nacht', pfad: this.querweg(), licht: true });
        if (!p) return false;
        p.event = true;
        p.speed = 13;
        for (let i = 0; i < 3; i++) s.time.delayedCall(1500 + i * 6000, () => { if (!p.fertig && this.sichtbar(p.spr)) this.sag(p.spr, pick(rufe), 3000); });
        return true;
      }
      case 'betrunken': {
        const p = this.spawn({ rolle: 'nacht', langsam: true });
        if (!p) return false;
        p.event = true;
        for (let i = 0; i < 3; i++) s.time.delayedCall(2000 + i * 7000, () => { if (!p.fertig && this.sichtbar(p.spr)) this.sag(p.spr, pick(rufe), 3200); });
        return true;
      }
      case 'gueterzug': {
        s.time.delayedCall(600, () => s.sfx?.('zug_pfeife', { volume: 0.4 }));
        s.cameras.main.shake(2200, 0.0012);
        for (const p of this.list.filter((q) => !q.fertig && this.sichtbar(q.spr))) { p.wait = 1800; this.face(p, 'down'); }
        const p = naechster();
        if (p) this.gesten?.symbol(p, 'ausruf', true);
        if (p) s.time.delayedCall(1200, () => this.sag(p.spr, pick(rufe)));
        return true;
      }
      default: return false;
    }
  }

  /** Einmal quer über die Hauptstraße, von einem Rand zum anderen (oder Tür zu Rand). */
  querweg() {
    const { rand, tuer } = this.ends;
    const w = rand.find((r) => r.seite === 'W');
    const o = rand.find((r) => r.seite === 'E');
    if (w && o) return Math.random() < 0.5 ? this.weg(w, o) : this.weg(o, w);
    const alle = [...rand, ...tuer];
    if (alle.length < 2) return null;
    const a = pick(alle);
    return this.weg(a, pick(alle.filter((x) => x !== a)));
  }

  /** Schlagzeilen aus dem Dunscarer Kalkblatt, die gerade gelten (k3_leben zeitung). */
  schlagzeilen() {
    const st = this.state;
    if (this.sl) return []; // andere Städte: nur die eigenen Rufe
    return (st.content?.newspapers ?? []).filter((n) => /kalkblatt|dunscar/.test(n.zeitung ?? '') && st.meets?.(n)).map((n) => n.title).filter(Boolean).slice(-6);
  }
}
