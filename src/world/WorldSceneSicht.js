// Weltszene: Wetter-Effekte, Uhrzeit-Licht, Sichtbarkeit von Objekten, Geistsicht, Begleittier.
import { isOutdoorMap, MAP_WEATHER } from './assets.js';
import { fxStufe } from '../core/Grafik.js';
import { zugang } from '../core/Zugang.js';
import { cityOf } from '../core/Travel.js';

function entferneGeistsichtFx(kamera) {
  kamera.off('cameradestroy', entferneGeistsichtFx);
  for (const pipeline of kamera.postPipelines) {
    for (const shader of pipeline.shaders) {
      // Phaser 3.90 legt Uniforms nach Namen ab. WebGLShader.destroy() erwartet beim Freigeben eine Liste.
      shader.uniforms = Object.values(shader.uniforms);
    }
  }
  kamera.postFX.clear();
}

/** Teil von WorldScene: die Methoden landen per mixin() auf WorldScene.prototype (siehe WorldScene.js). */
export class WorldSceneSicht {
  /**
   * Tageswechsel (BD): Einwohner stehen über das Nachtflag an ihren Tag-/Nachtplätzen, Gegner, Aufseher und
   * Tiere werden neu aufgestellt. Läuft nur außerhalb von Dialogen und Fenstern (Kämpfe halten die Uhr ohnehin an).
   */
  updateWetterFx() {
    const outdoor = this.outdoor ?? isOutdoorMap(this.mapDef);
    const stufe = fxStufe();
    const nebelnacht = this.state.nebelnacht();
    const ruhe = zugang().ruhe;
    this.wetterFx?.set(this.state.wetter(), { outdoor, nebelnacht, stufe, ruhe });
    this.wetterBoden?.set({ city: cityOf(this.state, this.mapDef.id), wetter: this.state.wetter(), outdoor, nebelnacht, stufe, ruhe, playTime: this.state.playTime });
    this.overlayFx?.set({ city: cityOf(this.state, this.mapDef.id), wetter: this.state.wetter(), night: !!this.state.isNight?.(), nebelnacht, outdoor, stufe,
      gezeit: this.mapDef.city === 'varrowmouth' ? (this.flutBild ? 'flut' : 'ebbe') : null,
      ownPool: [MAP_WEATHER[this.mapDef.id], ...(this.wexLife?.def?.weather ?? []), ...(this.kgLife?.def?.weather ?? []), ...(this.dsLife?.def?.weather ?? [])].filter(Boolean) });
    this.ui.updateWetter?.();
  }

  applyClock() {
    this.clockDirty = false;
    this.updateWetterFx();
    this.refreshVisibility();
    this.roamers?.rebuild();
    this.patrols?.rebuild();
    this.dsLife?.rebuild();
    this.passanten?.rebuild();
    this.kgLife?.rebuild();
  }

  refreshVisibility() {
    for (const l of this.lamps) {
      const on = l.isLit();
      l.lit.setVisible(on);
      l.frost.setVisible(!on);
    }
    for (const c of this.conditional) {
      const on = this.state.sichtbar(c.def);
      if (c.obj) c.obj.active = on;
      for (const p of c.parts) {
        if (!p.active) continue;
        const hiddenNow = this.hidden.includes(p) && !this.state.seesHidden();
        p.setVisible(on && !hiddenNow);
      }
      if (c.obj?.blocker) c.obj.blocker.body.enable = on;
    }
  }

  /** Geistsicht auf dieser Karte: Spieler 1, oder Spieler 2, wenn er hier mitläuft (rechte Hälfte: nur Spieler 2). */
  visionOn() {
    if (this.state.spiritVision) return true;
    return !!this.p2 && !!this.realState.withPlayer(2, () => this.realState.spiritVision, { quiet: true });
  }

  applyVision(on) {
    this.visionNow = on;
    const hiddenOn = on || this.state.seesHidden(); // Welt-Fähigkeiten zeigen Spuren auch ohne Geistsicht
    for (const o of this.hidden) {
      const owner = this.conditional.find((c) => c.parts.includes(o));
      o.setVisible(hiddenOn && (!owner || this.state.sichtbar(owner.def)));
    }
    this.visionOverlay.setVisible(on);
    this.setVisionFx(on);
    const audio = this.registry.get('audio');
    if (audio) { if (on) audio.loop('geistsicht_schleife'); else audio.stopLoop('geistsicht_schleife', 400); } // Y: leises Schweben, solange die Geistsicht an ist
    this.updateAura();
    this.updateLicht();
  }

  /** Teil-Entsättigung + Vignette per WebGL-Post-FX (fällt bei Canvas-Renderer einfach weg). */
  setVisionFx(on) {
    const kamera = this.cameras.main;
    const fx = kamera.postFX;
    if (!fx || !this.game.renderer.gl) return;
    try {
      entferneGeistsichtFx(kamera);
      if (on) {
        const cm = fx.addColorMatrix();
        if (!cm) return;
        kamera.once('cameradestroy', entferneGeistsichtFx);
        cm.saturate(-0.55);
        cm.brightness(1.08, true);
        fx.addVignette(0.5, 0.5, 0.75, 0.45);
      }
    } catch (e) {
      console.warn('Post-FX nicht verfügbar', e);
    }
  }

  // --- Spielschleife ----------------------------------------------------------

  /** Codex DF: das aktive Tier läuft ein Stück hinter Spieler 1 her (nicht in Gefahrengebieten). */
  updateTier(delta) {
    const id = this.state.tierAktiv?.();
    const show = id && this.player && !this.state.tierGefahr() && this.textures.exists(id);
    if (!show) { if (this.tierSprite) { this.tierSprite.destroy(); this.tierSprite = null; } return; }
    if (!this.tierSprite || this.tierSprite.texture.key !== id) {
      this.tierSprite?.destroy();
      this.tierSprite = this.add.sprite(this.player.x - 12, this.player.y, id, 0).setOrigin(0.5, 1);
      this.tierStep = 0;
    }
    const t = this.tierSprite;
    const dx = this.player.x - t.x;
    const dy = this.player.y - t.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 120) { t.setPosition(this.player.x - 12, this.player.y); return; } // Kartenwechsel oder Sprung
    const moving = dist > 18;
    if (moving) {
      const sp = Math.min(dist - 18, (dist > 40 ? 0.11 : 0.07) * delta);
      t.x += (dx / dist) * sp;
      t.y += (dy / dist) * sp;
      this.tierStep = (this.tierStep + delta / 140) % 4;
    }
    const row = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 1) : dy > 0 ? 0 : 3;
    t.setFrame(row * 4 + (moving ? Math.floor(this.tierStep) : 0));
    t.setDepth(100 + t.y);
  }
}
