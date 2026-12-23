// Weltszene: Spieler, Eingabe (Tastatur/Gamepad), Bewegung, Kamera und Koop-Leine.
import Phaser from 'phaser';
import { connectedScenePads, padOwner } from '../ui/PadInput.js';
import { DIRS, PLAYER_SPEED, OVERLOAD_SPEED, LEASH_X, LEASH_Y } from './weltKonstanten.js';
import { playSheetAnim, skinKeyOf } from './assets.js';
import { TapMove } from './TapMove.js';
import { padTranslate } from '../core/PadMap.js';
import { formStageKeys } from '../core/Pathways.js';
import { worldSound } from '../core/sounds.js';
import { TILE } from './textures.js';
import { aktuellesZiel } from '../core/Guide.js';

const GEIST_HINWEIS = 'Hier verbirgt sich etwas. Schalte die Geistsicht ein.';

/** Codex HI: so lange (ms) steht die Figur auf dem Stand-Frame, bevor die Stand-Animation beginnt. */
export const IDLE_DELAY = 1200;

/** Teil von WorldScene: die Methoden landen per mixin() auf WorldScene.prototype (siehe WorldScene.js). */
export class WorldSceneSpieler {
  /** Alle Spielerfiguren auf der Karte. */
  playerSprites() {
    return this.p2 ? [this.player, this.p2] : [this.player];
  }

  /** Angeschlossene Gamepads (Phaser). */
  pads() {
    return connectedScenePads(this.input.gamepad);
  }

  /** Spieler 2 sitzt an diesem Rechner (lokal zu zweit oder Splitscreen, nicht online)? */
  localKoop() {
    return !!this.realState?.hasP2?.() && !(this.uiBase ?? this.ui)?.onlineP2;
  }

  /** Welcher Spieler steuert dieses Gamepad? Allein Spieler 1, zu zweit mit einem Gamepad Spieler 2 (ui/PadInput.js padOwner). */
  padOwnerOf(pad) {
    return padOwner(pad?.index, this.pads().map((p) => p.index), this.localKoop());
  }

  /** Gamepad, das Spieler n steuert (oder null). */
  padOf(n) {
    return this.pads().find((p) => this.padOwnerOf(p) === n) ?? null;
  }

  /** Stick oder Steuerkreuz eines Gamepads als Laufrichtung. */
  padDir(pad) {
    if (!pad) return [0, 0];
    const ax = pad.leftStick?.x ?? 0;
    const ay = pad.leftStick?.y ?? 0;
    return [(pad.right || ax > 0.35 ? 1 : 0) - (pad.left || ax < -0.35 ? 1 : 0), (pad.down || ay > 0.35 ? 1 : 0) - (pad.up || ay < -0.35 ? 1 : 0)];
  }

  /** Kurze Spieleraktion (Paket C): door, pickup, read, rest, badge. Blockiert solange die Bewegung. */
  playPlayerAction(name) {
    const p = this.player;
    if (this.playerBusy || !this.textures.exists('player_extras')) return;
    const done = () => { this.playerBusy = false; p.setTexture(this.playerKey, DIRS.indexOf(this.facing) * 4); };
    if (playSheetAnim(p, 'player_extras', name, done)) this.playerBusy = true;
  }

  bindInput() {
    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
    this.input.keyboard.addCapture('TAB,SPACE');
    // Aktionen per Event statt JustDown: so geht auch ein sehr kurzer Tastendruck nicht verloren.
    this.pending = null;
    const queue = (action) => (e) => { if (!e.repeat) this.pending = action; };
    this.input.keyboard.on('keydown-E', queue('interact'));
    this.input.keyboard.on('keydown-Q', queue('vision'));
    this.input.keyboard.on('keydown-J', queue('notebook'));
    this.input.keyboard.on('keydown-TAB', queue('notebook'));
    this.input.keyboard.on('keydown-I', queue('inventory'));
    this.input.keyboard.on('keydown-P', queue('pathway'));
    this.input.keyboard.on('keydown-R', queue('gearset')); // Seb: Ausrüstungs-Set wechseln (Kampf ↔ Tragen)
    // Welt-Fähigkeiten: Zahlenreihe 1–9 für Spieler 1, Ziffernblock für Spieler 2 (allein auch für Spieler 1)
    this.input.keyboard.on('keydown', (e) => {
      if (e.code === 'NumpadAdd' && !e.repeat && (this.p2 || this.splitRole === 2)) { this.pending2 = 'gearset'; return; } // Spieler 2: Ausrüstungs-Set wechseln
      if (e.code === 'Numpad0' && !e.repeat && (this.p2 || this.splitRole === 2)) { this.pending2 = 'vision'; return; } // Seb: Ziffernblock 0 = Geistsicht von Spieler 2
      if ((e.code === 'Digit0' || e.code === 'NumpadDecimal') && !e.repeat) { // Seb: Pfadgestalt (Taste 0, Spieler 2 Ziffernblock-Komma)
        if (e.code === 'NumpadDecimal' && (this.p2 || this.splitRole === 2)) this.pending2 = 'talent:form'; else this.pending = 'talent:form';
        return;
      }
      const m = /^(Digit|Numpad)([1-9])$/.exec(e.code ?? '');
      if (!m || e.repeat) return;
      const slot = `talent:${Number(m[2]) - 1}`;
      if (m[1] === 'Numpad' && (this.p2 || this.splitRole === 2)) this.pending2 = slot;
      else this.pending = slot;
    });
    // Handy/Maus: hintippen zum Hinlaufen und Interagieren
    this.tap = new TapMove(this);
    this.setupSignalContext(); // BN: Kollision und Lauscher für Rufwege
    // Spieler 2: Enter interagiert (Pfeile laufen, siehe updateMovement)
    const p2Siege = () => !!this.hg?.siege && this.hg.siegeWho === 2; // Laternennacht von Spieler 2: Enter/A füllt nach statt zu interagieren
    this.input.keyboard.on('keydown-ENTER', (e) => { if (!e.repeat && (this.p2 || this.splitRole === 2) && !p2Siege()) this.pending2 = 'interact'; });
    // Gamepad: allein steuert es Spieler 1, zu zweit mit einem Gamepad Spieler 2, mit zwei Gamepads jeder sein eigenes (padOwnerOf)
    this.input.gamepad?.on('down', (pad, button) => {
      const owner = this.padOwnerOf(pad);
      const who = this.splitRole === 2 ? (owner === 2 ? 2 : 0) : owner === 1 ? 1 : owner === 2 && this.p2 ? 2 : 0;
      if (!who) return;
      const slot = who === 1 ? 'pending' : 'pending2';
      const siege = who === 1 ? !!this.hg?.siege && this.hg.siegeWho !== 2 : p2Siege(); // Laternennacht: A/B füllen nach bzw. lassen die Sonne aufgehen
      const idx = padTranslate(who, button.index); // eigene Gamepad-Belegung (core/PadMap.js) → Standardknopf
      if (idx === 0) { if (!siege) this[slot] = 'interact'; } // A
      else if (idx === 1) { if (!siege) this[slot] = 'vision'; } // B: Geistsicht
      else if (idx === 3) this[slot] = 'inventory'; // Y
      else if (idx === 2) this[slot] = 'talent:sel'; // X: gewählte Welt-Fähigkeit (auch die Gestalt am Ende der Leiste)
      else if (idx === 4 || idx === 5) this.ui.moveTalentSel(who, idx === 4 ? -1 : 1); // LB/RB
      else if (idx === 8) this[slot] = 'gearset'; // Select/Back: Ausrüstungs-Set wechseln
    });
  }

  /**
   * Figur steht: erst das Stand-Frame des Laufblatts, nach IDLE_DELAY ms die Stand-Animation (Codex HI), falls es für das Blatt eine gibt.
   * Ohne Idle-Blatt (Gestalt, Schatten, Zivilist) bleibt es wie bisher beim Stand-Frame.
   */
  standStill(spr, key, facing, n) {
    const slot = `standSince${n}`;
    const idle = `${key}-idle-${facing}`;
    if (this[slot] == null) this[slot] = this.time.now;
    if (this.time.now - this[slot] >= IDLE_DELAY && this.anims.exists(idle)) {
      if (spr.anims.currentAnim?.key !== idle || !spr.anims.isPlaying) spr.anims.play(idle);
      return;
    }
    spr.anims.stop();
    const frame = DIRS.indexOf(facing) * 4;
    if (spr.texture.key !== key) spr.setTexture(key, frame); else spr.setFrame(frame);
  }

  /** Sheet der Spielerfigur: getragene Verkleidung (falls ihr Sheet geladen ist), sonst der Mantel. */
  skinKey() {
    if (this.splitRole === 2) return this.p2SkinKey();
    const ritual = this.ritualSkin(1);
    if (ritual) return ritual;
    const form = this.formKey(1);
    if (form) return form;
    const key = skinKeyOf('player', this.state.disguise?.());
    return this.textures.exists(key) ? key : 'player';
  }

  /** Codex DN/DO: Schatten (Schlüssel, Seq 4) oder Zivilist (Maske, Seq 4) als eigenes Laufblatt der gewählten Figur; sonst null. */
  ritualSkin(n) {
    if (n === 2 && !this.state.p2) return null;
    const kind = this.state.withPlayer(n, () => (this.state.shadowActive?.() ? 'schatten' : this.state.seq4Masked?.() ? 's4ma_zivil' : null), { quiet: true });
    const key = kind && `${kind}_${n === 2 ? this.state.p2Look?.() ?? 'p2a' : 'player'}`;
    return key && this.textures.exists(key) ? key : null;
  }

  /** Paket CO: Sheet der Kreaturform (hg_form_<pfad>), wenn dieser Spieler seine Gestalt trägt und das Sheet geladen ist; sonst null. */
  formKey(n) {
    const pid = this.state.withPlayer(n, () => (this.state.formActive?.() ? this.state.pathway?.id : null), { quiet: true });
    if (!pid) return null;
    const seq = this.state.withPlayer(n, () => this.state.pathway?.seq, { quiet: true });
    return formStageKeys(pid, seq, 'map').find((k) => this.textures.exists(k)) ?? null; // Seq 3/2 gewachsen, Seq 1 still
  }

  /** Kollisionskörper je nach Sheetgröße: Figuren 16x32, Kreaturformen 32x48 (Fußpunkt bleibt derselbe). */
  fitBody(sprite, key) {
    if (key.startsWith('hg_form_')) sprite.body.setSize(10, 6).setOffset(11, 42);
    else sprite.body.setSize(10, 6).setOffset(3, 26);
  }

  updateMovement(blocked) {
    this.updateP2Movement(blocked);
    if (this.playerBusy) { this.player.setVelocity(0, 0); this.updateCamTarget(); return; }
    const k = this.keys;
    let vx = 0;
    let vy = 0;
    if (!blocked) {
      // Zu zweit gehören die Pfeiltasten Spieler 2
      // Splitscreen: links nur WASD, rechts nur Pfeile und Gamepad
      const arrows = !this.p2 && (!this.split || this.splitRole === 2);
      const wasd = this.splitRole !== 2;
      vx = ((arrows && k.RIGHT.isDown) || (wasd && k.D.isDown) ? 1 : 0) - ((arrows && k.LEFT.isDown) || (wasd && k.A.isDown) ? 1 : 0);
      vy = ((arrows && k.DOWN.isDown) || (wasd && k.S.isDown) ? 1 : 0) - ((arrows && k.UP.isDown) || (wasd && k.W.isDown) ? 1 : 0);
      if (!vx && !vy) [vx, vy] = this.padDir(this.padOf(this.splitRole === 2 ? 2 : 1)); // allein (oder mit zwei Gamepads) läuft Spieler 1 per Gamepad
      if (vx || vy) this.tap?.cancel(); // Tastatur hat Vorrang
      else if (this.tap?.active) [vx, vy] = this.tap.steer(this.game.loop.delta) ?? [0, 0];
      [vx, vy] = this.leash(this.player, this.p2, vx, vy);
    } else this.tap?.cancel();
    const skin = this.skinKey();
    if (skin !== this.playerKey) { // Verkleidung an- oder abgelegt
      if (!skin.startsWith('hg_form_') && !this.playerKey.startsWith('hg_form_')) this.sfx(worldSound('disguise'));
      this.playerKey = skin;
      this.player.anims.stop();
      this.player.setTexture(skin, DIRS.indexOf(this.facing) * 4);
      this.fitBody(this.player, skin);
    }
    const v = new Phaser.Math.Vector2(vx, vy).normalize().scale(PLAYER_SPEED * (this.state.isOverloaded() ? OVERLOAD_SPEED : 1) * (this.state.buffOf?.('move_speed', 1) ?? 1)); // Welt-Fähigkeiten: schneller laufen
    this.player.setVelocity(v.x, v.y);
    if (vx || vy) {
      this.facing = Math.abs(vx) > Math.abs(vy) ? (vx > 0 ? 'right' : 'left') : vy > 0 ? 'down' : 'up';
      this.player.anims.play(`${this.playerKey}-walk-${this.facing}`, true);
      this.stepSound(this.game.loop.delta);
      this.standSince1 = null;
    } else this.standStill(this.player, this.playerKey, this.facing, 1);
    this.player.setDepth(100 + this.player.y);
    if (this.formAura?.follow) this.formAura.setPosition(this.formAura.follow.x, this.formAura.follow.y + 1).setDepth(this.formAura.follow.depth - 1);
    this.gearOverlay?.sync();
    this.tickMacht(this.game.loop.delta);
    this.tickNarbe();
    // Ständige Aura ab Seq 4: Stärke (50 % Verdauung) und Sichtbarkeit etwa jede Sekunde nachziehen
    if (this.time.now > (this.auraCheck ?? 0)) { this.auraCheck = this.time.now + 1000; this.updateAura(); }
    this.updateCamTarget();
  }

  /** Kamera auf die Mitte zwischen beiden Spielern. */
  updateCamTarget() {
    const t = this.camTarget;
    if (!t) return;
    const p = this.player;
    t.x = this.p2 ? (p.x + this.p2.x) / 2 : p.x;
    t.y = this.p2 ? (p.y + this.p2.y) / 2 : p.y;
  }

  /** Unsichtbares Band: niemand läuft dem anderen aus dem Bild. Gibt die erlaubte Richtung zurück. */
  leash(me, other, vx, vy) {
    if (!other) return [vx, vy];
    const dx = me.x - other.x;
    const dy = me.y - other.y;
    if (Math.abs(dx) >= LEASH_X && Math.sign(vx) === Math.sign(dx)) vx = 0;
    if (Math.abs(dy) >= LEASH_Y && Math.sign(vy) === Math.sign(dy)) vy = 0;
    return [vx, vy];
  }

  updateFocus(blocked) {
    let best = null;
    let bestScore = Infinity;
    if (!blocked) {
      const px = this.player.x;
      const py = this.player.y - 3;
      for (const it of this.interactables) {
        if (!it.active || (it.hidden && !this.state.seesHidden())) continue;
        const d = Phaser.Math.Distance.Between(px, py, it.x, it.y);
        if (d < it.reach && d / it.reach < bestScore) { best = it; bestScore = d / it.reach; }
      }
    }
    this.focus = best;
    if (this.splitRole === 2) { this.ui.setPrompt2?.(best?.prompt ?? null, 'Enter', best?.kind); return; }
    this.focus2 = this.p2 && !blocked ? this.nearestInteractable(this.p2.x, this.p2.y - 3, 2) : null;
    if (best) this.ui.setPrompt(best.prompt, 'E', best.kind);
    else if (this.focus2) this.ui.setPrompt(`Spieler 2: ${this.focus2.prompt}`, 'Enter', this.focus2.kind);
    else if (!blocked && this.verborgenesZiel()) this.ui.setPrompt(GEIST_HINWEIS, 'Q', 'clue');
    else this.ui.setPrompt(null);
  }

  /**
   * Steht man auf dem markierten Ziel, das nur die Geistsicht zeigt? Spielerbot NB 14.12. (Ballsaal, Fall 6): Ohne Geistsicht
   * gab es an der Markierung keinen Hinweis, man lief darüber und nichts geschah. Nur das aktuelle Ziel (das der Wegweiser
   * ohnehin markiert), keine anderen verborgenen Spuren. Das Ziel wird höchstens alle 0,5 s neu bestimmt.
   */
  verborgenesZiel() {
    if (this.state.seesHidden()) return false;
    const px = this.player.x;
    const py = this.player.y - 3;
    const nah = this.interactables.filter((it) => it.active && it.hidden && Phaser.Math.Distance.Between(px, py, it.x, it.y) < it.reach);
    if (!nah.length) return false;
    const now = this.time?.now ?? Date.now();
    if (!this.zielCache || now - this.zielCache.at > 500) {
      const t = aktuellesZiel(this.state);
      this.zielCache = { at: now, map: t?.map, id: t?.id };
    }
    return this.zielCache.map === this.state.map && nah.some((it) => it.def?.id === this.zielCache.id);
  }

  handleKeys(blocked) {
    const a2 = this.pending2;
    this.pending2 = null;
    if (this.splitRole === 2) { // rechte Hälfte: nur Spieler 2 (Enter, Ziffernblock, Gamepad)
      this.pending = null;
      if (blocked || !a2) return;
      if (a2 === 'interact' && this.focus) this.interactAs2(this.focus);
      else if (a2 === 'vision') this.state.setSpiritVision(!this.state.spiritVision);
      else if (a2 === 'inventory') this.ui.openNotebook('items', 2);
      else if (a2 === 'notebook') this.ui.openNotebook(null, 2); // Online-Gast: J / Tab
      else if (a2 === 'pathway') this.ui.openNotebook('pfad', 2); // Online-Gast: P
      else if (a2 === 'gearset') this.ui.cycleGearSet(2);
      else if (a2.startsWith('talent:')) this.useTalentKey(2, a2.slice(7));
      return;
    }
    if (!blocked && a2 && this.p2) {
      if (a2 === 'interact' && this.focus2) this.interactAs2(this.focus2);
      else if (a2 === 'vision') this.state.withPlayer(2, () => this.state.setSpiritVision(!this.state.spiritVision));
      else if (a2 === 'inventory') this.ui.openNotebook('items', 2);
      else if (a2 === 'notebook') this.ui.openNotebook(null, 2); // Online-Gast: J / Tab
      else if (a2 === 'pathway') this.ui.openNotebook('pfad', 2); // Online-Gast: P
      else if (a2 === 'gearset') this.ui.cycleGearSet(2);
      else if (a2.startsWith('talent:')) this.useTalentKey(2, a2.slice(7));
    }
    const action = this.pending;
    this.pending = null;
    const forced = this.tap?.forced;
    if (this.tap) this.tap.forced = null;
    if (blocked || !action) return;
    // P2 kann im selben Frame bereits ein Fenster, eine Reise oder einen Kampf geöffnet haben.
    if (a2 && this.p2 && (this.ui.isBlocking() || this.leaving || this.kampfStartet || this.kampfWartet)) return;
    if (action === 'interact' && (forced ?? this.focus)) this.interact(forced ?? this.focus);
    else if (action === 'vision') this.state.setSpiritVision(!this.state.spiritVision);
    else if (action === 'notebook') this.ui.openNotebook(this.ui.zielReiter?.() ?? null); // Ziel „verknüpfen“: gleich der Fall-Reiter
    else if (action === 'inventory') this.ui.openNotebook('items', 1); // zu zweit: eigenes Inventar, nicht das zuletzt von P2 geöffnete
    else if (action === 'pathway') this.ui.openNotebook('pfad', 1);
    else if (action === 'gearset') this.ui.cycleGearSet(1);
    else if (action.startsWith('talent:')) this.useTalentKey(1, action.slice(7));
  }

  /** Taste 1–9 / Ziffernblock / Gamepad-X: Welt-Fähigkeit aus der Schnellleiste. */
  useTalentKey(n, slot) {
    this.ui.useTalentSlot(n, slot === 'sel' || slot === 'form' ? slot : Number(slot));
  }

  playerPosition() {
    return [Math.round(this.player.x), Math.round(this.player.y)];
  }

  debugTeleport(tx, ty) {
    this.player.setPosition(tx * TILE + 8, ty * TILE + 15);
    this.player.body.reset(this.player.x, this.player.y);
  }
}
