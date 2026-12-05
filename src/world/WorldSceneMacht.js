// Weltszene: Trank-, Aufstiegs-, Ritual- und Unruhe-Effekte, mythische Gestalt, Aura und Macht-Größe.
import { DIRS, VIEW_W, VIEW_H, P2_TINT } from './weltKonstanten.js';
import { playSheetAnim, pathwayArt } from './assets.js';
import Phaser from 'phaser';
import { DEPTH } from './Lighting.js';
import { formReif, FORM_SEQ } from '../core/Pathways.js';
import { machtOf } from './weltMacht.js';
import { hatNarbe } from '../core/Narbe.js';

/** Teil von WorldScene: die Methoden landen per mixin() auf WorldScene.prototype (siehe WorldScene.js). */
export class WorldSceneMacht {
  // --- Paket A: Trank, Kessel, Aura, Kontrollrisse --------------------------------------

  /** Trinkanimation und Aufstiegs-Funken (nach erfolgreichem Trank). */
  playDrinkFx(pathway, player = 1, seq = null) {
    const p = player === 2 && this.p2 ? this.p2 : this.player;
    // Paket CO: eigene Trink-Sheets für die großen Tränke (Sequenz 4 = halbgott, 2 = engel)
    const big = seq === 4 ? 'halbgott' : seq === 3 ? 'seq3' : seq === 2 ? 'engel' : seq === 1 ? 'seq1' : null; // GB1: Seq 3/1 per Skript
    if (p === this.player) {
      const done = () => { this.playerBusy = false; p.setTexture(this.playerKey, DIRS.indexOf(this.facing) * 4); this.updateAura(); };
      if ((big && playSheetAnim(p, `player_drink_${big}`, 'drink', done)) || playSheetAnim(p, 'player_drink', 'drink', done)) this.playerBusy = true;
      else this.updateAura();
    } else if (this.p2Key !== 'player') {
      // Paket AH: Spieler 2 trinkt mit seiner eigenen Figur
      const done = () => { this.p2Busy = false; p.setTexture(this.p2Key, DIRS.indexOf(this.p2Facing ?? 'down') * 4); };
      const look = this.state.p2Look();
      if ((big && playSheetAnim(p, `${look}_drink_${big}`, 'drink', done)) || playSheetAnim(p, `${look}_drink`, 'drink', done)) this.p2Busy = true;
    }
    if (!this.textures.exists('potion_ascend')) return;
    const fx = this.add.sprite(p.x, p.y - 12, 'potion_ascend').setDepth(p.depth + 1).setBlendMode(Phaser.BlendModes.ADD);
    const color = this.state.content.pathways[pathway]?.color;
    if (color) fx.setTint(Number.parseInt(color.slice(1), 16));
    this.time.delayedCall(450, () => playSheetAnim(fx, 'potion_ascend', 'ascend', () => fx.destroy()) || fx.destroy());
  }

  /**
   * Aufstiegs-Szene in der Welt, jede Stufe brutaler (asc.stufe: 1 Halbgott, 2 Heiliger, 3 Engel, 4 Engelskönig; Seb 2026-11-26).
   * Halbgott: weißer Blitz, Zoom, drei Lichtringe, Lichtkegel. Heiliger: mehr Ringe, zweiter Blitz, Lichtsplitter, Lichtsäule.
   * Engel: dazu Blitzschläge vom Himmel, Blutrot über der Karte, Kamera kippt, Schockwellen schleudern Funken. Engelskönig:
   * Schwarz, dann Weltriss: Dauerbeben, Blitzgewitter, Farbumkehr-Stöße, gewaltige Lichtsäule, zwölf Wellen, Kamera dreht sich.
   * Die Oberfläche legt dazu ihre Lichtflut mit dem Wort darüber (Ui.playAscension).
   */
  playAscension(asc, player = 1) {
    const who = player === 2 && this.p2 ? this.p2 : this.player;
    if (!who) return;
    const cam = this.cameras.main;
    const color = Number.parseInt((asc.color ?? '#e8c070').slice(1), 16);
    const st = Math.max(1, Math.min(4, asc.stufe ?? 1));
    const dauer = asc.dauer ?? 4300;
    const at = (ms, fn) => this.time.delayedCall(ms, fn);
    const fx = []; // alles, was am Ende sicher weg muss
    const g0 = (blend = Phaser.BlendModes.ADD, depth = DEPTH.vision + 1) => { const g = this.add.graphics().setDepth(depth).setBlendMode(blend); fx.push(g); return g; };
    // Paket CO: das Aufstiegs-Vollbild (240x135, acht Frames) liegt bildschirmfüllend hinter der Lichtflut der Oberfläche
    const sheet = `HG_aufstieg_${asc.seq}`;
    if (this.textures.exists(sheet)) {
      const full = this.add.sprite(VIEW_W / 2, VIEW_H / 2, sheet, 0).setScrollFactor(0).setDepth(DEPTH.vision + 2).setScale(VIEW_W / 240).setAlpha(0.92);
      if (!playSheetAnim(full, sheet, 'ascend', () => this.tweens.add({ targets: full, alpha: 0, duration: 700, onComplete: () => full.destroy() }))) full.destroy();
    }
    cam.flash(900, 255, 255, 255);
    cam.shake([1200, 2600, 4200, dauer - 600][st - 1], [0.006, 0.011, 0.018, 0.03][st - 1]);
    const zoom0 = cam.zoom;
    const zoomTw = this.tweens.add({ targets: cam, zoom: zoom0 * [1.5, 1.7, 1.9, 2.3][st - 1], duration: 1400, ease: 'Sine.easeInOut', yoyo: true, hold: [1200, 2300, 3400, 5000][st - 1] });
    let lit = true;
    this.lighting?.add({ follow: { get x() { return who.x; }, get y() { return who.y - 12; } }, radius: [120, 170, 230, 320][st - 1], intensity: 1, color, glowAlpha: [0.5, 0.65, 0.8, 1][st - 1], flicker: [0.05, 0.1, 0.2, 0.35][st - 1], active: () => lit });
    // Lichtringe: 3 / 5 / 8 / 12, immer weiter und dicker
    const nRing = [3, 5, 8, 12][st - 1];
    const rMax = [220, 300, 420, 600][st - 1];
    for (let i = 0; i < nRing; i++) {
      const g = g0();
      const ring = { r: 4 };
      const dick = 3 + st + (i % 3);
      const c = st >= 3 && i % 2 ? 0xff2030 : color;
      this.tweens.add({ targets: ring, r: rMax, delay: 300 + i * [450, 380, 330, 300][st - 1], duration: 1800, ease: 'Cubic.easeOut',
        onUpdate: () => { g.clear(); g.lineStyle(dick, c, Math.max(0, 1 - ring.r / rMax)).strokeCircle(who.x, who.y - 10, ring.r); },
        onComplete: () => g.destroy() });
    }
    if (st >= 2) {
      // Heiliger: zweiter Blitz, Lichtsäule über der Figur, Lichtsplitter fliegen weg
      at(1300, () => cam.flash(500, (color >> 16) & 255, (color >> 8) & 255, color & 255));
      const saeule = g0();
      const sp = { w: 0, a: 0 };
      const breit = [0, 18, 34, 70][st - 1];
      this.tweens.add({ targets: sp, w: breit, a: 0.85, duration: 600, delay: 200, ease: 'Back.easeOut',
        onUpdate: () => { saeule.clear(); saeule.fillStyle(color, sp.a * 0.5).fillRect(who.x - sp.w, who.y - 900, sp.w * 2, 900); saeule.fillStyle(0xffffff, sp.a).fillRect(who.x - sp.w / 3, who.y - 900, (sp.w * 2) / 3, 900); } });
      at(dauer - 1200, () => this.tweens.add({ targets: sp, a: 0, w: 0, duration: 900, onUpdate: () => { saeule.clear(); saeule.fillStyle(color, sp.a * 0.5).fillRect(who.x - sp.w, who.y - 900, sp.w * 2, 900); }, onComplete: () => saeule.destroy() }));
      const splitter = (n, weit, farbe) => {
        for (let i = 0; i < n; i++) {
          const w = Math.random() * Math.PI * 2;
          const d = weit * (0.4 + Math.random() * 0.6);
          const s = this.add.rectangle(who.x, who.y - 12, 2 + Math.random() * (st + 1), 2 + Math.random() * (st + 1), Math.random() < 0.3 ? 0xffffff : farbe)
            .setDepth(DEPTH.vision + 1).setBlendMode(Phaser.BlendModes.ADD).setAngle(Math.random() * 90);
          fx.push(s);
          this.tweens.add({ targets: s, x: who.x + Math.cos(w) * d, y: who.y - 12 + Math.sin(w) * d, angle: s.angle + 360, alpha: 0, scale: 0.3,
            duration: 900 + Math.random() * 900, ease: 'Cubic.easeOut', onComplete: () => s.destroy() });
        }
      };
      splitter([0, 40, 80, 140][st - 1], [0, 140, 220, 340][st - 1], color);
      if (st >= 3) at(2400, () => splitter(st === 4 ? 160 : 70, st === 4 ? 420 : 260, 0xff2030));
      if (st === 4) [3600, 5200, 6600].forEach((t) => at(t, () => splitter(120, 380, t % 2 ? color : 0xffffff)));
    }
    if (st >= 3) {
      // Engel: Blitzschläge vom Himmel in die Figur, Blutrot über der Karte, die Kamera kippt
      const blitz = () => {
        const g = g0(Phaser.BlendModes.ADD, DEPTH.vision + 3);
        const x0 = who.x + (Math.random() - 0.5) * 260;
        const y0 = cam.worldView.y - 20;
        const pts = [[x0, y0]];
        const n = 9;
        for (let i = 1; i < n; i++) pts.push([x0 + (who.x - x0) * (i / n) + (Math.random() - 0.5) * 40, y0 + (who.y - 14 - y0) * (i / n)]);
        pts.push([who.x, who.y - 14]);
        const zeichne = (a) => { g.clear(); for (const [w, c] of [[7, color], [3, 0xffffff]]) { g.lineStyle(w, c, a); g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(([x, y]) => g.lineTo(x, y)); g.strokePath(); } };
        zeichne(1);
        const t = { a: 1 };
        this.tweens.add({ targets: t, a: 0, duration: 380, onUpdate: () => zeichne(t.a), onComplete: () => g.destroy() });
        cam.shake(180, 0.02);
      };
      const nBlitz = st === 4 ? 26 : 9;
      for (let i = 0; i < nBlitz; i++) at(500 + i * ((dauer - 1800) / nBlitz) + Math.random() * 150, blitz);
      const rot = this.add.rectangle(VIEW_W / 2, VIEW_H / 2, VIEW_W, VIEW_H, st === 4 ? 0x300008 : 0x8a0010).setScrollFactor(0).setDepth(DEPTH.vision).setAlpha(0).setBlendMode(st === 4 ? Phaser.BlendModes.MULTIPLY : Phaser.BlendModes.ADD);
      fx.push(rot);
      this.tweens.add({ targets: rot, alpha: st === 4 ? 0.85 : 0.35, duration: 250, yoyo: true, hold: 120, repeat: st === 4 ? 9 : 4, repeatDelay: 380 });
      this.tweens.add({ targets: cam, rotation: st === 4 ? 0.09 : 0.04, duration: st === 4 ? 140 : 220, yoyo: true, repeat: st === 4 ? 24 : 6, delay: 900, ease: 'Sine.easeInOut', onComplete: () => cam.setRotation(0) });
    }
    if (st === 4) {
      // Engelskönig: erst Schwarz, dann reißt die Welt auf, Farbumkehr-Stöße, Boden bricht in Rissen
      const schwarz = this.add.rectangle(VIEW_W / 2, VIEW_H / 2, VIEW_W, VIEW_H, 0x000000).setScrollFactor(0).setDepth(DEPTH.vision + 4);
      fx.push(schwarz);
      this.tweens.add({ targets: schwarz, alpha: 0, delay: 650, duration: 120, onComplete: () => schwarz.destroy() });
      const weiss = this.add.rectangle(VIEW_W / 2, VIEW_H / 2, VIEW_W, VIEW_H, 0xffffff).setScrollFactor(0).setDepth(DEPTH.vision + 4).setAlpha(0);
      fx.push(weiss);
      [800, 1900, 3100, 4700, 6200, 7600].forEach((t) => at(t, () => { weiss.setAlpha(0.9); at(90, () => weiss.setAlpha(0)); at(160, () => weiss.setAlpha(0.9)); at(230, () => weiss.setAlpha(0)); }));
      const risse = g0(Phaser.BlendModes.ADD, DEPTH.vision + 1);
      const strahlen = Array.from({ length: 14 }, () => { const w = Math.random() * Math.PI * 2; const pts = [[who.x, who.y - 6]]; let x = who.x; let y = who.y - 6;
        for (let i = 0; i < 8; i++) { x += Math.cos(w) * 45 + (Math.random() - 0.5) * 30; y += Math.sin(w) * 45 + (Math.random() - 0.5) * 30; pts.push([x, y]); } return pts; });
      const r = { n: 0, a: 1 };
      const zeichneRisse = () => {
        risse.clear();
        for (const pts of strahlen) for (const [w, c] of [[5, 0xff2030], [2, 0xffffff]]) {
          risse.lineStyle(w, c, r.a); risse.beginPath(); risse.moveTo(pts[0][0], pts[0][1]);
          for (let i = 1; i <= Math.floor(r.n); i++) risse.lineTo(pts[i][0], pts[i][1]); risse.strokePath();
        }
      };
      this.tweens.add({ targets: r, n: 8, duration: 1400, delay: 700, ease: 'Cubic.easeOut', onUpdate: zeichneRisse });
      at(dauer - 1500, () => this.tweens.add({ targets: r, a: 0, duration: 1200, onUpdate: zeichneRisse }));
      at(dauer - 900, () => { cam.flash(1200, 255, 255, 255); cam.shake(900, 0.04); });
    }
    this.time.delayedCall(dauer, () => {
      lit = false;
      fx.forEach((o) => o.active && o.destroy());
      cam.setRotation(0);
      if (zoomTw.isPlaying?.()) zoomTw.stop();
      cam.setZoom(zoom0);
      this.updateForm();
    });
  }

  /** Mythische Gestalt: die Figur wächst, leuchtet in der Pfadfarbe und trägt ihre Aura auch ohne Geistsicht. */
  updateForm() {
    const active = !!this.state.formActive?.();
    const who = this.state.acting === 2 && this.p2 ? this.p2 : this.player;
    if (!who) return;
    const color = this.state.content.pathways[this.state.pathway?.id]?.color;
    const own = !!this.formKey(who === this.p2 ? 2 : 1); // Paket CO: echtes Formen-Sheet statt vergrößerter Figur
    if (active !== !!this.formWas && this.textures.exists('HG_kreatur_wechsel')) {
      const fx = this.add.sprite(who.x, who.y - 16, 'HG_kreatur_wechsel', 0).setDepth(who.depth + 2);
      if (!playSheetAnim(fx, 'HG_kreatur_wechsel', active ? 'transform' : 'revert', () => fx.destroy())) fx.destroy();
    }
    this.formWas = active;
    this.formAura?.destroy();
    this.formAura = null;
    if (active && own) {
      const sq = this.state.pathway?.seq ?? 4;
      const stufe = sq === 3 || sq <= 1 ? `aura_seq${sq === 3 ? 3 : 1}_${this.state.pathway?.id}` : null; // GB1: Pfadaura Seq 3, fast unsichtbarer Rand Seq 1
      const auraKey = stufe && this.textures.exists(stufe) ? stufe : sq <= 2 ? 'HG_aura_engel' : 'HG_aura_halbgott';
      if (this.textures.exists(auraKey)) {
        this.formAura = this.add.sprite(who.x, who.y, auraKey, 0).setOrigin(0.5, 1).setDepth(who.depth - 1).setBlendMode(Phaser.BlendModes.ADD).setAlpha(sq <= 1 ? 0.5 : 0.8);
        this.formAura.follow = who;
        if (!playSheetAnim(this.formAura, auraKey, 'loop')) { this.formAura.destroy(); this.formAura = null; }
      }
    }
    if (active) {
      who.machtGroesse = 0; // updateAura zieht die Größe je Sequenz nach (updateMachtGroesse)
      if (color && !own) who.setTint(Number.parseInt(color.slice(1), 16));
      if (!this.formLight) {
        // Das Licht bleibt an der Figur, solange die Gestalt steht (active fragt den Spielstand)
        this.lighting?.add({ follow: { get x() { return who.x; }, get y() { return who.y - 12; } }, radius: 80, intensity: 0.9, color: color ? Number.parseInt(color.slice(1), 16) : 0xffd98a, glowAlpha: 0.4, flicker: 0.12, active: () => !!this.state.formActive?.() });
        this.formLight = true;
      }
    } else {
      who.setScale(1);
      who.machtGroesse = 0;
      if (who === this.p2 && this.p2Key === 'player') who.setTint(P2_TINT); else who.clearTint();
    }
    this.updateAura();
  }

  /** Kessel-Animation nach dem Brauen (Erfolg oder Fehlschlag), danach wieder Blubbern. */
  playBrewFx(ok) {
    const k = this.interactables.find((it) => it.kind === 'brew' && it.idleAnim);
    if (!k) return;
    const back = () => playSheetAnim(k.sprite, ...k.idleAnim);
    playSheetAnim(k.sprite, ok ? 'cauldron_success' : 'cauldron_fail', ok ? 'success' : 'fail', back);
  }

  // --- Paket H: Untersuchen ----------------------------------------------------------------

  /** Spieler liest, zuckt zurück, hält den Kopf oder notiert (beim Untersuchen eines Fundstücks). */
  playInspect(name) {
    const p = this.player;
    if (!p || this.leaving) return;
    const done = () => { this.playerBusy = false; p.setTexture(this.playerKey, DIRS.indexOf(this.facing) * 4); };
    if (playSheetAnim(p, 'player_inspect', name, done)) this.playerBusy = true;
  }

  /** Risiko-Effekt über dem Bild: unrest (Unruhe), curse (Fluch), ambush (Hinterhalt), bonus_clue (Hinweis). */
  playRiskFx(kind) {
    if (!this.textures.exists('risk_fx')) return;
    this.riskFx?.destroy();
    const fx = this.add.sprite(0, 0, 'risk_fx', 0).setOrigin(0).setScrollFactor(0).setDepth(DEPTH.vision + 2);
    this.riskFx = fx;
    const end = () => { if (this.riskFx === fx) this.riskFx = null; fx.destroy(); };
    if (!playSheetAnim(fx, 'risk_fx', kind, end)) { end(); return; }
    if (kind === 'unrest') this.time.delayedCall(2000, () => this.tweens.add({ targets: fx, alpha: 0, duration: 400, onComplete: end }));
  }

  /** Pfad-Aura um die Figur, sichtbar mit Geistsicht; ab Seq 4 ständig und mit jeder Sequenz brutaler (MACHT). Beide Spieler. */
  updateAura() {
    this.auras ??= {};
    for (const n of [1, 2]) {
      const who = n === 2 ? this.p2 : this.player;
      const info = who && (n === 1 || this.state.p2) ? this.state.withPlayer(n, () => ({
        pid: this.state.pathway?.id, seq: this.state.pathway?.seq ?? 9,
        hell: this.state.spiritVision || this.state.formActive?.(), reif: formReif(this.state.pathway), form: !!this.state.formActive?.(),
      }), { quiet: true }) : null;
      let aura = this.auras[n];
      const staendig = info && info.seq <= FORM_SEQ;
      const show = info?.pid && (info.hell || staendig) && this.textures.exists('aura_pfade');
      this.machtStand ??= {};
      this.machtStand[n] = info && staendig ? { seq: info.seq, form: info.form, pid: info.pid } : null;
      this.updateMachtGroesse(n, who, info);
      if (!show) { aura?.setVisible(false); continue; }
      const m = machtOf(info.seq);
      const alpha = Math.min(1, (info.hell ? 0.7 : info.reif ? 0.45 : 0.25) * m.alpha);
      if (!aura) aura = this.auras[n] = this.add.sprite(0, 0, 'aura_pfade').setOrigin(0.5, 1).setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.dark + 1); // über der Dunkelheit, wie ein Leuchten
      // Paket AG: Waage, Moor und Uhr haben eine eigene Aura (48x64), sonst die eines Bestandspfads
      const own = info.pid.startsWith('sq_') ? `sq_aura_${info.pid.slice(3)}` : null;
      if (own && this.textures.exists(own)) {
        if (aura.anims.currentAnim?.key !== `${own}-loop`) playSheetAnim(aura, own, 'loop');
      } else {
        const art = pathwayArt(info.pid);
        if (aura.anims.currentAnim?.key !== `aura_pfade-${art}`) playSheetAnim(aura, 'aura_pfade', art);
      }
      aura.machtAlpha = alpha;
      // Normale Figur: Aura wächst nur gedämpft mit und bleibt um die Körpermitte zentriert (Seb 2026-11-26);
      // in der Gestalt volle Größe, Fußpunkt unten wie bisher.
      aura.machtScale = info.form ? m.scale * m.gestalt : 1 + (m.scale - 1) * 0.35;
      aura.machtForm = info.form;
      aura.setVisible(true).setAlpha(alpha).setScale(aura.machtScale);
      this.placeAura(aura, who, aura.machtScale);
    }
    this.aura = this.auras[1] ?? null;
  }

  /**
   * Aura-Lage: Fußpunkt (Origin unten) bei who.y + 2. Ohne Gestalt wird beim Vergrößern so nach unten geschoben,
   * dass die Mitte der Aura dort bleibt, wo sie bei Größe 1 liegt (also um den Körper statt hoch über den Kopf).
   */
  placeAura(aura, who, sc) {
    const h = aura.frame?.height ?? 0;
    const dy = aura.machtForm ? 0 : ((sc - 1) * h) / 2;
    aura.setPosition(who.x, who.y + 2 + dy);
  }

  /**
   * Mythische Gestalt wächst mit jeder Sequenz (Seb 2026-11-26): Seq 4 Grundgröße, Seq 3/2/1 deutlich größer.
   * Ohne eigenes Formen-Sheet bleibt der alte Zuschlag ×1.3 obendrauf.
   */
  updateMachtGroesse(n, who, info) {
    if (!who) return;
    const busy = n === 2 ? this.p2Busy : this.playerBusy;
    if (busy) return;
    if (!info?.form) { if (who.machtGroesse) { who.setScale(1); who.machtGroesse = 0; } return; }
    const own = !!this.formKey(n);
    const ziel = (own ? 1 : 1.3) * machtOf(info.seq).gestalt;
    if (Math.abs((who.machtGroesse ?? 0) - ziel) < 0.001) return;
    who.machtGroesse = ziel;
    this.tweens.add({ targets: who, scaleX: ziel, scaleY: ziel, duration: 500, ease: 'Back.easeOut' });
  }

  /**
   * Narbe aus Licht (Kapitel 6, core/Narbe.js): wer oben verbrannt wurde, trägt einen schwachen Lichtstrich quer über der Brust.
   * Er pulsiert leise und glüht in der Himmelsstadt hell auf. Nur Code, keine Grafik (Platzhalter bis zum Grafik-Werkzeug).
   */
  tickNarbe() {
    const an = hatNarbe(this.state);
    this.narben ??= {};
    const oben = this.state.content.maps[this.state.map]?.city === 'himmel';
    for (const n of [1, 2]) {
      const who = n === 2 ? this.p2 : this.player;
      let g = this.narben[n];
      if (!an || !who || !who.visible || (n === 2 && !this.state.p2)) { g?.setVisible(false); continue; }
      if (!g) {
        g = this.narben[n] = this.add.graphics().setBlendMode(Phaser.BlendModes.ADD);
        g.fillStyle(0xfff2c8, 1).fillRect(-3, 0, 2, 1).fillRect(-1, 1, 2, 1).fillRect(1, 2, 2, 1);
      }
      const puls = 0.5 + 0.5 * Math.sin(this.time.now / (oben ? 180 : 900) + n);
      const sc = who.scaleX || 1;
      g.setVisible(true).setScale(sc).setPosition(who.x, who.y - 14 * sc).setDepth(who.depth + 0.5).setAlpha(oben ? 0.6 + 0.4 * puls : 0.18 + 0.22 * puls);
    }
  }

  /**
   * Jede Frame: Aura pulsiert, ab Seq 3 steigen Funken auf (ab Engel blutrot), ab Engel bebt der Boden in Wellen,
   * der Engelskönig zieht Blitzzacken und Risse um sich. Stärke aus MACHT, Stand aus updateAura (jede Sekunde).
   */
  tickMacht(delta) {
    const t = this.time.now;
    this.machtLichter ??= {};
    for (const n of [1, 2]) {
      const who = n === 2 ? this.p2 : this.player;
      const st = this.machtStand?.[n];
      const aura = this.auras?.[n];
      if (aura?.visible) {
        if (who) this.placeAura(aura, who, aura.machtScale ?? 1);
        const m = machtOf(st?.seq ?? 9);
        if (m.puls) {
          const w = Math.sin(t / (st.seq <= 1 ? 90 : st.seq === 2 ? 140 : 220));
          const sc = aura.machtScale * (1 + m.puls * 0.25 * w);
          aura.setAlpha(Math.min(1, aura.machtAlpha * (1 + m.puls * w))).setScale(sc);
          if (who) this.placeAura(aura, who, sc);
        }
      }
      if (!who || !st) continue;
      const m = machtOf(st.seq);
      const color = Number.parseInt((this.state.content.pathways[st.pid]?.color ?? '#e8c070').slice(1), 16);
      // Licht um die Figur, wächst mit der Stufe
      if (m.licht) {
        if (!this.machtLichter[n]) this.machtLichter[n] = this.lighting?.add({ follow: who, offsetY: -12, radius: m.licht, intensity: 0.8, color, glowAlpha: 0.35, flicker: m.puls * 0.6,
          active: () => !!this.machtStand?.[n] && machtOf(this.machtStand[n].seq).licht > 0 });
        const l = this.machtLichter[n];
        if (l) { l.radius = m.licht * (st.form ? 1.4 : 1); l.color = color; l.glow?.setTint(color); l.flicker = m.puls * 0.6; }
      }
      // Funken
      who.machtFunken = (who.machtFunken ?? 0) + (delta / 1000) * m.funken * (st.form ? 1.6 : 1);
      while (who.machtFunken >= 1) {
        who.machtFunken -= 1;
        const rot = Math.random() < m.rot;
        const f = this.add.rectangle(who.x + (Math.random() - 0.5) * 22 * m.scale, who.y - Math.random() * 26, rot ? 2 : 1 + (Math.random() < 0.4 ? 1 : 0), rot ? 2 : 1 + (Math.random() < 0.4 ? 1 : 0), rot ? 0xff2030 : Math.random() < 0.3 ? 0xffffff : color)
          .setDepth(DEPTH.dark + 1).setBlendMode(Phaser.BlendModes.ADD);
        this.tweens.add({ targets: f, y: f.y - 20 - Math.random() * 30 * m.scale, x: f.x + (Math.random() - 0.5) * 12, alpha: 0, duration: 700 + Math.random() * 700, onComplete: () => f.destroy() });
      }
      // Bodenwellen (Engel, Engelskönig) und Blitzzacken (Engelskönig)
      if (m.welle && t > (who.machtWelle ?? 0)) {
        who.machtWelle = t + m.welle * (0.7 + Math.random() * 0.6) / (st.form ? 1.5 : 1);
        const g = this.add.graphics().setDepth(who.depth - 2).setBlendMode(Phaser.BlendModes.ADD);
        const r = { r: 4 };
        const rMax = st.seq <= 1 ? 70 : 45;
        const c = st.seq <= 1 && Math.random() < 0.5 ? 0xff2030 : color;
        const x0 = who.x;
        const y0 = who.y;
        this.tweens.add({ targets: r, r: rMax, duration: 900, ease: 'Cubic.easeOut',
          onUpdate: () => { g.clear(); g.lineStyle(2, c, 0.8 * (1 - r.r / rMax)).strokeEllipse(x0, y0, r.r * 2, r.r * 0.8); }, onComplete: () => g.destroy() });
        if (st.seq <= 1) {
          const z = this.add.graphics().setDepth(DEPTH.dark + 1).setBlendMode(Phaser.BlendModes.ADD);
          for (let k = 0; k < 2; k++) {
            const w = Math.random() * Math.PI * 2;
            let x = who.x;
            let y = who.y - 14;
            z.lineStyle(k ? 1 : 2, k ? 0xffffff : 0xff2030, 1).beginPath().moveTo(x, y);
            for (let i = 0; i < 4; i++) { x += Math.cos(w) * 9 + (Math.random() - 0.5) * 10; y += Math.sin(w) * 9 + (Math.random() - 0.5) * 10; z.lineTo(x, y); }
            z.strokePath();
          }
          this.tweens.add({ targets: z, alpha: 0, duration: 260, onComplete: () => z.destroy() });
        }
      }
    }
  }

  /** Risse am Bildrand, wenn die Unruhe hoch ist (ab 50). */
  updateCracks() {
    if (!this.textures.exists('control_cracks') || this.state.acting === 2) return;
    const u = this.state.unruhe ?? 0;
    const frame = u >= 90 ? 3 : u >= 80 ? 2 : u >= 65 ? 1 : u >= 50 ? 0 : -1;
    if (frame < 0) { this.cracks?.setVisible(false); return; }
    if (!this.cracks) this.cracks = this.add.image(0, 0, 'control_cracks', 0).setOrigin(0).setScrollFactor(0).setDepth(DEPTH.vision + 1).setAlpha(0.85);
    this.cracks.setFrame(frame).setVisible(true);
  }

  /** Hilfen für automatische Tests im Browser. */
  /** Paket P: Ritualkreis des Pfads unter dem Spieler, zeichnet sich auf, leuchtet eine Weile, verblasst. */
  playRitual(pid, player = 1) {
    const key = `ritual_${pid}`;
    if (!this.textures.exists(key) || !this.player) return;
    const who = player === 2 && this.p2 ? this.p2 : this.player;
    if (!this.anims.exists(`${key}_draw`)) {
      this.anims.create({ key: `${key}_draw`, frames: this.anims.generateFrameNumbers(key, { start: 0, end: 2 }), frameRate: 8, repeat: 0 });
      this.anims.create({ key: `${key}_loop`, frames: this.anims.generateFrameNumbers(key, { start: 3, end: 7 }), frameRate: 8, repeat: -1 });
    }
    const circle = this.add.sprite(who.x, who.y - 4, key, 0).setDepth(5).setBlendMode(Phaser.BlendModes.ADD);
    circle.play(`${key}_draw`);
    circle.once('animationcomplete', () => circle.play(`${key}_loop`));
    let lit = true;
    this.lighting?.add({ follow: { get x() { return circle.x; }, get y() { return circle.y; } }, radius: 56, intensity: 0.8, color: 0xd8c8ff, glowAlpha: 0.3, flicker: 0.15, active: () => lit });
    this.tweens.add({ targets: circle, alpha: 0, delay: 6000, duration: 1500, onComplete: () => { lit = false; circle.destroy(); } });
  }

  /**
   * Kontrollverlust: Tentakel wachsen aus der Figur (Paket BP: fx/BP_tentakel_kontrollverlust.png als 'tentakel_fx',
   * zwölf 64x64-Frames, einmal abgespielt). Die Figur selbst krümmt sich, greift sich an die Schulter, kniet und
   * liegt (characters/BP_player_korruption.png, Reihe je Figur) und wird violett eingefärbt. Fehlt das Sheet,
   * zeichnet die Szene selbst wabernde Tentakel. Dazu Bildschirmzittern und ein violetter Blitz.
   */
  playCorruption(player = 1) {
    if (!this.player) return;
    const who = player === 2 && this.p2 ? this.p2 : this.player;
    const cam = this.cameras.main;
    cam.shake(700, 0.012);
    cam.flash(500, 70, 20, 110);
    who.setTint?.(0x9a6ad0);
    this.playCorruptionPose(who, player);
    this.time.delayedCall(3200, () => { if (player === 2 && this.p2Key === 'player') who.setTint?.(P2_TINT); else who.clearTint?.(); });
    let lit = true;
    this.lighting?.add({ follow: { get x() { return who.x; }, get y() { return who.y - 10; } }, radius: 64, intensity: 0.9, color: 0x8a40d0, glowAlpha: 0.35, flicker: 0.3, active: () => lit });
    const done = () => { lit = false; };
    if (this.textures.exists('tentakel_fx')) {
      const key = 'tentakel_fx';
      if (!this.anims.exists(`${key}_grow`)) {
        const n = this.textures.get(key).frameTotal - 1;
        this.anims.create({ key: `${key}_grow`, frames: this.anims.generateFrameNumbers(key, { start: 0, end: Math.max(0, n - 1) }), frameRate: 8, repeat: 0 });
      }
      // Effektmitte (32,33) laut Manifest über der Figurmitte; die Figur bleibt in der freien Mitte sichtbar
      const fx = this.add.sprite(who.x, who.y - 15, key, 0).setDepth(who.depth + 1);
      fx.play(`${key}_grow`);
      fx.once('animationcomplete', () => this.tweens.add({ targets: fx, alpha: 0, duration: 500, onComplete: () => { fx.destroy(); done(); } }));
      return;
    }
    // Platzhalter: 7 Tentakel aus Schultern und Rücken, die wachsen, wabern und sich zurückziehen
    const g = this.add.graphics().setDepth(who.depth + 1);
    const arms = Array.from({ length: 7 }, (_, i) => ({
      a: -Math.PI / 2 + (i - 3) * 0.42 + (Math.random() - 0.5) * 0.2, len: 24 + Math.random() * 20, ph: Math.random() * 6.28, w: 3 + (i % 2),
    }));
    const t0 = this.time.now;
    const total = 3000;
    const ev = this.time.addEvent({
      delay: 40, loop: true, callback: () => {
        const t = this.time.now - t0;
        const grow = t < 900 ? t / 900 : t > total - 700 ? Math.max(0, (total - t) / 700) : 1;
        g.clear();
        if (t >= total) { ev.remove(); g.destroy(); done(); return; }
        for (const arm of arms) {
          const segs = 8;
          let x = who.x + Math.cos(arm.a) * 3; let y = who.y - 16 + Math.sin(arm.a) * 4;
          g.lineStyle(arm.w, 0x3a1850, 1);
          g.beginPath(); g.moveTo(x, y);
          for (let k = 1; k <= segs; k++) {
            const f = k / segs;
            const wob = Math.sin(t / 140 + arm.ph + f * 4) * 3 * f;
            x += Math.cos(arm.a + wob * 0.12) * (arm.len * grow / segs);
            y += Math.sin(arm.a + wob * 0.12) * (arm.len * grow / segs) - 0.3;
            g.lineTo(x + wob, y);
          }
          g.strokePath();
          // Spitze in Okkult-Türkis
          if (grow > 0.2) g.fillStyle(0x6fe0d0, 0.9).fillCircle(x + Math.sin(t / 140 + arm.ph + 4) * 3, y, 1.2);
        }
      },
    });
  }

  /** Paket BP: Zusammenbruch-Posen der Figur beim Kontrollverlust; danach steht sie wieder in Blickrichtung. */
  playCorruptionPose(who, player = 1) {
    const isP1 = who === this.player;
    if (!isP1 && this.p2Key === 'player') return; // Spieler 2 ohne eigene Figur: nur Tönung
    const row = isP1 ? 'player' : this.state.p2Look?.() ?? 'p2a';
    const restore = () => {
      if (isP1) { this.playerBusy = false; who.setTexture(this.playerKey, DIRS.indexOf(this.facing) * 4); this.updateAura?.(); }
      else { this.p2Busy = false; who.setTexture(this.p2Key, DIRS.indexOf(this.p2Facing ?? 'down') * 4); }
    };
    if (!playSheetAnim(who, 'player_korruption', row, () => this.time.delayedCall(1800, restore))) return;
    who.setVelocity?.(0, 0);
    if (isP1) this.playerBusy = true; else this.p2Busy = true;
  }
}
