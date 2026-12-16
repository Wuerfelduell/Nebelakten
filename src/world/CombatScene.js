import Phaser from 'phaser';
import { padTranslate } from '../core/PadMap.js';
import { Combat, RING_CURVES } from '../core/Combat.js';
import { createTextures } from './textures.js';
import { BOSS_INTROS, BOSS_FORM_INTROS, bossIntroImage, SPRITE_BASE } from './assets.js';
import { VIEW_W, VIEW_H } from './WorldScene.js';
import { WARN_DUCKEN } from '../core/sounds.js';
import { p2View } from '../core/Split.js';
import { farbhilfe } from '../core/Zugang.js';
import { taktAnzeige, taktAnzeigeZone } from './taktAnzeige.js';
import { now, BAR } from './kampfSzeneWerte.js';
import { CombatSceneBuehne } from './CombatSceneBuehne.js';
import { CombatSceneAblauf } from './CombatSceneAblauf.js';
import { CombatSceneFormSzene } from './CombatSceneFormSzene.js';
import { bsUebergang } from '../ui/BossSzene.js';
import { mixin } from '../core/mixin.js';

export class CombatScene extends Phaser.Scene {
  constructor(key = 'combat') {
    super(key);
  }

  /** Sprite des Gegners, für den die Kampfwerte gerade gelten (Gruppen: Ziel bzw. Angreifer). */
  get enemy() {
    return this.enemies?.[this.combat?.fi ?? 0] ?? this.enemies?.[0];
  }

  /** Kampf-Sheet bzw. Tönung des aktuellen Gegners. */
  get enemySheet() {
    return this.enemy?.foeSheet ?? null;
  }

  set enemySheet(v) {
    if (this.enemy) this.enemy.foeSheet = v;
  }

  init(data) {
    this.encounterId = data.id;
    this.onDone = data.onDone;
    this.deferLoot = !!data.deferLoot; // Gegner auf der Karte: Beute fällt als Behälter auf den Boden
    this.noLoot = !!data.noLoot; // BQ: Schreinwachen ohne eigene Beute
    this.uiFor = data.ui ?? null;
    this.splitHalf = data.splitHalf ?? 0; // Splitscreen im Pfadviertel: Kampf nur in der Hälfte dieses Spielers (1 links, 2 rechts)
    this.pack = data.pack ?? []; // Gegnergruppe: Begleiter des Anführers (Encounter-Ids)
    this.transformed = false;
  }

  preload() {
    const intro = BOSS_INTROS[this.encounterId];
    const form = BOSS_FORM_INTROS[this.encounterId];
    for (const bild of [intro && bossIntroImage(intro), form]) {
      if (bild && !this.textures.exists(bild[0])) this.load.image(bild[0], SPRITE_BASE + bild[1]);
    }
    this.formSzeneLaden(); // Zwischenszene der Verwandlung (data/bossSzenen.js, Zuordnung `form`)
  }

  create() {
    this.bossBand = null; // Szene wird wiederverwendet: altes Namensband nicht mitnehmen
    this.realState = this.registry.get('state');
    // Splitscreen: Spieler 2 kämpft auf seiner eigenen Sicht (kein Tausch), damit Spieler 1 links weiterspielen kann
    this.state = this.splitHalf === 2 ? p2View(this.realState) : this.realState;
    this.ui = this.uiFor ?? this.registry.get('ui'); // Splitscreen: Fensterebene der eigenen Hälfte
    this.combat = new Combat(this.state, this.encounterId, { pack: this.pack });
    // Die ganze Kampfbühne verkleinert in der eigenen Bildhälfte; die andere Hälfte läuft weiter
    if (this.splitHalf) this.cameras.main.setViewport(this.splitHalf === 2 ? VIEW_W / 2 : 0, VIEW_H / 4, VIEW_W / 2, VIEW_H / 2).setZoom(0.5).centerOn(VIEW_W / 2, VIEW_H / 2).setBackgroundColor('#040408');
    else this.cameras.main.setViewport(0, 0, VIEW_W, VIEW_H).setZoom(1).centerOn(VIEW_W / 2, VIEW_H / 2).setBackgroundColor('rgba(0,0,0,0)');
    this.phase = 'intro';
    this.leaving = false; // Szenen-Objekt wird wiederverwendet: Zustand jedes Mal zurücksetzen
    this.attack = null;
    this.hits = [];
    this.qte = null;
    createTextures(this);
    this.buildStage();
    this.gfx = this.add.graphics().setDepth(50);
    // Gamepad: A Takt/Aktion, X ausweichen, B parieren; im Menü Steuerkreuz wählen, A einsetzen, B zurück, LB/RB Ziel, Y Erklärtafel.
    // Allein steuert das Gamepad Spieler 1, zu zweit mit einem Gamepad Spieler 2, mit zwei Gamepads jeder seins (ui/PadInput.js).
    // pad === null: Knopf des Online-Gastes (Spieler 2, net/Online.js).
    this.padHandler = (pad, button) => {
      if (this.ui.foto) return; // Fotomodus liest das Gamepad selbst
      const c = this.combat;
      let idx = button.index;
      const owner = pad ? this.padOwnerOf(pad) : 2;
      let who = 0;
      if (c.duo) who = owner;
      else if (owner === (c.alsP2 ? 2 : 1) || (pad && !this.splitHalf)) who = 1; // allein: der Kämpfer (ohne Splitscreen darf jedes Gamepad am Rechner für ihn drücken)
      if (!who) return;
      const myTurn = !c.duo || c.actor === who;
      if (pad) idx = padTranslate(owner === 2 ? 2 : 1, idx); // eigene Gamepad-Belegung (core/PadMap.js); der Online-Gast schickt Standardknöpfe
      if (idx < 0) return;
      if ((idx === 4 || idx === 5) && myTurn && this.cycleTarget(idx === 5 ? 1 : -1)) return; // Gruppen: Schultertasten wechseln das Ziel
      if (idx === 1 && this.ui.layer.querySelector('.cb-legend:not(.hidden)')) { this.ui.combatLegend(false); return; }
      if (idx === 3) { this.ui.combatLegend?.(); return; } // Y: Erklärtafel (Zustände, Absichten, Begriffe)
      if (idx === 8 && pad) { this.ui.combatFoto?.(); return; } // Select: Fotomodus (nur im eigenen Zug)
      if (this.phase === 'menu') {
        if (!myTurn || !this.ui.combatMenuOpen) return;
        if (idx === 0) this.ui.combatPadPick?.();
        else if (idx === 1) this.ui.combatPadBack?.();
        else if (idx >= 12 && idx <= 15) this.ui.combatPadMove?.(idx === 12 || idx === 14 ? -1 : 1);
        return;
      }
      const kind = { 0: 'confirm', 2: 'dodge', 1: 'parry' }[idx];
      if (kind) this.onKey(kind, who, pad === null);
    };
    this.input.gamepad?.on('down', this.padHandler);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.input.gamepad?.off('down', this.padHandler));
    this.ui.openCombat(this);
    const ward = this.combat.wardMult() < 1 ? `\n\n${this.combat.log[0]}` : ''; // Sequenz-Schranke
    const more = this.combat.foes.length - 1; // Gegnergruppe
    const pack = more === 1 ? '\n\nNicht allein: Ein weiterer Gegner tritt dazu.' : more > 1 ? `\n\nNicht allein: ${more} weitere Gegner treten dazu.` : '';
    const wt = this.combat.wetterText?.(); // Wetter und Nebelnacht (core/Wetter.js)
    if (this.combat.wetter) {
      const w = this.combat.wetter;
      const label = w.nebelnacht ? '≋ Nebelnacht' : `${w.def.icon} ${w.def.name}`;
      this.add.text(VIEW_W - 4, 4, label, { fontFamily: 'monospace', fontSize: '9px', color: w.nebelnacht ? '#9fd0b0' : '#c8d0e0', stroke: '#1a1c2c', strokeThickness: 3 }).setOrigin(1, 0).setDepth(80);
    }
    // intro_varianten [{ text, ...Bedingungen }]: andere Begrüßung, wenn die Geschichte anders lief (z. B. Heimkehr-Rache nach Kapitel-2-Ende)
    const intro = (this.combat.enc.intro_varianten ?? []).find((v) => this.combat.state.meets(v))?.text ?? this.combat.enc.intro;
    this.ui.combatMessage(intro + (this.combat.weak ? `\n\n${this.combat.enc.weak_text}` : '') + ward + pack + (wt ? `\n\n${wt}` : ''), 'Weiter mit E', this.combat.enc.scene);
    // transition_out deckt auf (Schwarz → Bild), transition_in deckt zu
    // Nach einer Boss-Zwischenszene: deren Schlussbild fliegt auf den Platz des Gegners und blendet aus, die Oberfläche blendet danach ein
    if (this.ui.bsVorhang && !this.splitHalf) {
      this.ui.layer.classList.add('bs-kampf-aus');
      const e = this.enemy;
      bsUebergang(this.ui, e ? { x: e.x, y: e.y, skala: e.scaleX } : null);
      this.time.delayedCall(950, () => this.bossIntro()); // Namensbanner erst, wenn die Figur gelandet ist
      return;
    }
    this.playTransition('transition_out', () => this.bossIntro()) || (this.cameras.main.fadeIn(250, 0, 0, 0), this.bossIntro());
  }

  /** Paket Y: Soundeffekt (still, wenn der Ton fehlt oder noch gesperrt ist). */
  sfx(id, opts) {
    if (this.combat?.rules?.deaf) return; // Seq 4 (Echo): taub, kein einziger Klang
    if (Array.isArray(id)) { id.forEach((x) => (Array.isArray(x) ? this.sfx(x[0], x[1]) : this.sfx(x))); return; } // Kampfklang: Pfadklang + Zusatz
    if (!id) return;
    // Kampfklang: derselbe Klang nicht mehrfach im selben Augenblick (Flächenfertigkeit trifft drei Gegner gleichzeitig)
    const t = now(), last = (this.klangZuletzt ??= new Map()).get(id);
    if (last !== undefined && t - last < 45) return;
    this.klangZuletzt.set(id, t);
    this.registry.get('audio')?.play(id, opts);
  }

  /** Kampfklang: die Musik weicht für einen gefährlichen Warnklang kurz zurück (Regler „Dynamische Musik“ wirkt mit). */
  musikDucken(id) {
    const tiefe = WARN_DUCKEN[id];
    if (!tiefe || this.combat?.rules?.deaf) return;
    try { this.registry.get('music')?.ducken?.(tiefe, 0.8); } catch { /* Musik fehlt: egal */ }
  }

  update(time, delta) {
    // Die Spielzeit läuft im Kampf weiter (Seb 2026-11-12); nur im Pausenmenü o. Ä. steht sie
    if (this.ui.modal === 'combat' && delta > 0) this.state.tickClock(Math.min(delta, 250) / 1000);
    this.state.statZeit?.(); // Statistik: Kampfzeit zählt zur Spielzeit (core/Statistik.js)
    const t = now();
    const g = this.gfx;
    g.clear();
    this.fog.tilePositionX += 0.15;
    const lead = this.enemies?.[0];
    for (const spr of Object.values(this.players ?? {})) this.updateFormGlow(spr, t);
    if (this.siegel && lead) this.siegel.setPosition(lead.x, lead.y + this.siegelOffset).setAlpha(lead.alpha).setVisible(lead.visible);
    if (this.stars && this.combat.round !== this.starRound) this.updateStars();
    if (this.combat.group) this.drawFoeMarks(g);
    this.kampfFx?.update(this.time.now); // Zustände am Ziel, Heilung, schwere Treffer (Szenenzeit, nicht die gedehnte Kampfuhr)

    const onlineP2 = this.registry?.get('ui')?.onlineP2;
    if (this.phase === 'qte' && this.qte?.bar) {
      const b = this.qte.bar;
      const { x, y, w, h } = BAR;
      const gast = onlineP2 && this.istSpielerZwei(this.combat.actor);
      const z = gast ? (b.anzeigeZone ??= taktAnzeigeZone(b.zone, w)) : b.zone;
      g.fillStyle(0x000000, 0.6).fillRect(x - 2, y - 2, w + 4, h + 4);
      g.fillStyle(0x3a3d48, 1).fillRect(x, y, w, h);
      g.fillStyle(0x8a6a2a, 1).fillRect(x + (z.center - z.good) * w, y, z.good * 2 * w, h);
      g.fillStyle(0xffd890, 1).fillRect(x + (z.center - z.perfect) * w, y, z.perfect * 2 * w, h);
      if (z.meister) g.fillStyle(0xd8402a, 1).fillRect(x + (z.center - z.meister) * w, y, Math.max(2, z.meister * 2 * w), h); // Meistertreffer: roter Kern
      if (farbhilfe()) this.drawQteCvd(g, z);
      const pos = b.done ? null : this.qtePos(t);
      if (pos !== null && t >= b.start) {
        // Bei kleinem Gastvideo muss der Zeiger mindestens einen Sendepixel belegen.
        const breite = gast ? 4 : 2;
        const zeiger = gast ? taktAnzeige(pos, b.zone) : pos;
        g.fillStyle(0xffffff, 1).fillRect(x + zeiger * w - breite / 2, y - 4, breite, h + 8);
        if (t >= this.aktuelleFrist(b)) this.gradeBar('miss');
      }
    }

    if (this.phase === 'enemy') {
      // Ein Ring je Getroffenem (Flächenangriff: über beiden Spielern zugleich)
      const deaf = !!this.combat.rules?.deaf; // Seq 4 (Echo): keine Angriffskreise
      for (const n of this.combat.targets) {
        const c = this.playerCenter(n);
        const gast = onlineP2 && this.istSpielerZwei(n);
        if (!deaf) g.lineStyle(1, 0xffffff, 0.35).strokeCircle(c.x, c.y, 16);
        for (const hit of this.hits) {
          const d = hit.by[n];
          if (!d || d.applied) continue;
          const left = hit.impact - t;
          if (d.result === 'miss' && left <= 0) { this.applyHit(hit, n); continue; }
          if (!d.result && t > this.aktuelleFrist(d)) { d.result = 'miss'; this.applyHit(hit, n); continue; }
          const lead = hit.ring.lead;
          if (left > lead || d.result) continue;
          const u = Math.min(1, Math.max(0, 1 - left / lead));
          const closed = (RING_CURVES[hit.ring.curve] ?? RING_CURVES.linear)(u);
          const near = Math.abs(left) <= this.combat.parryWindow();
          if (deaf) { this.drawSchallwelle(g, c, closed, near, gast); continue; } // Seq 4 (Echo, Seb 2026-11-18): Schallwelle statt Ring
          const r = 16 + Math.max(0, 1 - closed) * 60;
          const color = this.attack?.unparryable ? (near ? 0xff70ff : 0xa040e0) : near ? 0xffd890 : 0xe05050;
          if (farbhilfe()) { this.drawRingCvd(g, c, r, near, !!this.attack?.unparryable, gast); continue; }
          g.lineStyle(gast || this.attack?.unparryable ? 3 : 2, color, 0.95).strokeCircle(c.x, c.y, r);
        }
      }
      if (this.hits.every((h) => Object.values(h.by).every((d) => d.applied))) this.finishEnemyTurn();
    }
  }
}

mixin(CombatScene, CombatSceneBuehne, CombatSceneAblauf, CombatSceneFormSzene);

/** Splitscreen im Pfadviertel: zweite Kampfszene, damit beide Spieler gleichzeitig in ihrer Hälfte kämpfen können. */
export class CombatScene2 extends CombatScene {
  constructor() {
    super('combat2');
  }
}
