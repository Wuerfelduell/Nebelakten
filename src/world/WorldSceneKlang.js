// Weltszene: Schritte, Wetter- und Zufallsklänge, Gerede, Stadtklang.
import { TILE } from './textures.js';
import { footstepSound, weatherLoop, ambienceFor, randomSoundsFor } from '../core/sounds.js';
import { cityOf } from '../core/Travel.js';
import { egLage, egPasst } from '../data/einwohnerGeplauder.js';
import Phaser from 'phaser';
import { speechBubble } from './WexmoorLife.js';
import { lesedauer } from '../core/Zugang.js';
import { isOutdoorMap } from './assets.js';

/** Teil von WorldScene: die Methoden landen per mixin() auf WorldScene.prototype (siehe WorldScene.js). */
export class WorldSceneKlang {
  /** Paket Y: Schritte im Takt der Laufanimation, Klang je nach Boden. */
  stepSound(delta) {
    this.stepT = (this.stepT ?? 0) - delta;
    if (this.stepT > 0) return;
    this.stepT = 300;
    const tx = Math.floor(this.player.x / TILE);
    const ty = Math.floor(this.player.y / TILE);
    // CM: im Winter Schnee, im Herbst Laub unter den Schritten im Freien
    // DS: der Schatten (Seq-4-Ritual des Schlüssels) streift nur leise über den Boden
    const shadow = !!this.state.shadowActive?.();
    const step = shadow ? 'schatten_schritt' : footstepSound(this.mapDef.tiles, this.mapDef.rows?.[ty]?.[tx], { season: this.state.season?.(), outdoor: this.outdoor, flut: !!this.flutBild, wetter: this.state.wetter?.() ?? null, mapId: this.state.map });
    this.registry.get('audio')?.play(step, { volume: 0.6 });
    // DS: unter doppelter Last (Ritual des Eisens) ächzt das Metall bei jedem dritten, vierten Schritt
    if (!shadow && this.state.seq4Kind?.() === 'eisen' && this.state.eisenConditions?.().load >= 1 && Math.random() < 0.25) this.sfx('s4ei_last_aechzt', { volume: 0.7 });
    if (step === 'schritt_laub' && Math.random() < 0.15) this.sfx('saison_laub', { volume: 0.4 }); // Herbstlaub raschelt hin und wieder lauter
  }

  /** Y/CM: Soundeffekt der Welt (still ohne Audio). */
  sfx(id, opts) {
    if (id) this.registry.get('audio')?.play(id, opts);
  }

  /** CM: zweite Schleife für Wetter und Feste neben der Ortsatmo; wechselt mit Jahreszeit und Festtag. */
  updateWeatherLoop() {
    const audio = this.registry.get('audio');
    if (!audio || this.splitRole === 2) return;
    const id = weatherLoop({ mapId: this.state.map, outdoor: this.outdoor, season: this.state.season?.(), fest: this.state.festAktiv?.(cityOf(this.state, this.state.map)) ?? null, wetter: this.state.wetter?.(), ambience: audio.ambience ?? null });
    if (audio.weather === id) return;
    if (audio.weather) audio.stopLoop(audio.weather, 800);
    audio.weather = id;
    if (id) audio.loop(id);
  }

  /** Y/CM: Zufallsklänge des Ortes (Glocke fern, Frösche, Ratten, Kalk rieselt, Kondensat …), jeder in seinem eigenen Takt. */
  updateRandomSounds(delta) {
    if (!this.randomSounds?.length) return;
    for (const r of this.randomSounds) {
      r.t -= delta / 1000;
      if (r.t > 0) continue;
      r.t = r.every * (0.5 + Math.random());
      this.sfx(r.id, { volume: 0.55 });
      if (r.then) for (let i = 0; i < (r.then[2] ?? 1); i++) this.time.delayedCall(r.then[1] + i * 450, () => this.sfx(r.then[0], { volume: 0.6 }));
      if (r.id === 'fest_feuerwerk_start') this.registry.get('music')?.cue?.('fest_feuerwerk'); // CL: Feuerwerksstück zur Festnacht
    }
  }

  /**
   * Paket AD: Gerede. Alle 9–16 Sekunden sagt eine sichtbare Figur in der Nähe einen kurzen Satz,
   * passend zu Karte und Spielstand, ohne die letzten Sätze zu wiederholen.
   */
  updateGossip(delta, blocked) {
    this.gossipT = (this.gossipT ?? 6000) - delta;
    // Gespräch, Karte oder Menü offen: eine laufende Blase verschwindet (sie lag sonst halb unter dem Dialogfenster)
    if (blocked && this.gossipBubble?.active) { this.tweens.killTweensOf(this.gossipBubble); this.gossipBubble.destroy(); this.gossipBubble = null; }
    if (this.gossipT > 0 || blocked) return;
    this.gossipT = 9000 + Math.random() * 7000;
    const city = this.mapDef.city ?? 'kettlegate';
    const lage = egLage(this.state);
    const lines = (this.state.content.gossip?.[city]?.[this.state.map] ?? []).filter((g) => this.state.meets(g) && (!g.eg || egPasst(this.state, g, lage)));
    if (!lines.length) return;
    const near = this.interactables.filter((i) => i.kind === 'npc' && i.active && i.sprite?.visible
      && Phaser.Math.Distance.Between(i.x, i.y, this.player.x, this.player.y) < 150);
    if (!near.length) return;
    this.gossipSeen ??= [];
    const fresh = lines.filter((g) => !this.gossipSeen.includes(g.text));
    // Mehr Geplauder (data/einwohnerGeplauder.js): was gerade passt (Tageszeit, Wetter, Taten, Ruf), kommt öfter dran
    const bedingt = fresh.filter((g) => g.eg === 'bedingt');
    const pool = bedingt.length && Math.random() < 0.45 ? bedingt : (fresh.length ? fresh : lines);
    const line = pool[Math.floor(Math.random() * pool.length)];
    this.gossipSeen = [...this.gossipSeen.slice(-10), line.text];
    const who = near[Math.floor(Math.random() * near.length)];
    this.gossipBubble?.destroy();
    // Paket AE: gezeichnete Sprechblase mit Zipfel, im Bild gehalten (oben zu knapp → unter die Figur)
    const bubble = speechBubble(this, line.text, who.sprite, this.cameras.main.worldView);
    this.gossipBubble = bubble;
    this.tweens.add({ targets: bubble, alpha: 0.95, duration: 200 });
    this.tweens.add({ targets: bubble, alpha: 0, delay: lesedauer(3800), duration: 400, onComplete: () => bubble.destroy() });
  }

  /**
   * Ortsschleife, Wetterschleife und Zufallsklänge neu bestimmen (Kartenwechsel, Tag/Nacht, Wetter, Gezeit).
   * Stadtklang (data/stadtKlang.js): Gassen klingen tags anders als nachts, Schenken füllen sich abends, Regen trommelt drinnen aufs Dach.
   * Laufende Zufallsklänge behalten ihren Takt, damit ein Wechsel nichts doppelt auslöst.
   */
  refreshAmbience() {
    const audio = this.registry.get('audio');
    if (!audio || this.splitRole === 2) return;
    const gezeit = this.state.flags.has('gezeit_flut') ? 'flut' : 'ebbe'; // Varrowmouth: Hafen, Stege, Schlick klingen bei Ebbe und Flut verschieden
    const night = this.state.isNight?.() ?? false;
    const city = cityOf(this.state, this.state.map);
    const id = ambienceFor(this.state.map, this.mapDef, { gezeit, night, city });
    if (audio.ambience && audio.ambience !== id) audio.stopLoop(audio.ambience, 1200);
    if (audio.weather && audio.weather === id) { audio.weather = null; } // gleiche Schleife: die Ortsschleife übernimmt
    if (id && audio.ambience !== id) audio.loop(id);
    audio.ambience = id;
    this.updateWeatherLoop();
    const alt = new Map((this.randomSounds ?? []).map((r) => [r.id, r.t]));
    this.randomSounds = randomSoundsFor(this.state.map, this.mapDef, { night, fest: this.state.festAktiv?.(city) ?? null, gezeit, wetter: this.state.wetter?.() ?? null, city, outdoor: this.outdoor })
      .map((r) => ({ ...r, t: alt.get(r.id) ?? r.every * (0.3 + Math.random()) }));
  }

  /** Paket Y: Hintergrundgeräusch des Ortes (eine Schleife, wechselt mit der Karte). */
  startAmbience() {
    const audio = this.registry.get('audio');
    if (!audio || this.splitRole === 2) return; // Klang folgt Spieler 1

    this.outdoor = isOutdoorMap(this.mapDef);
    this.randomSounds = null; // neue Karte: Zufallsklänge starten mit eigenem Takt
    this.refreshAmbience();
    // Y: Geistsicht summt, solange sie an ist (Kartenwechsel schaltet sie aus)
    if (audio.loops?.has('geistsicht_schleife')) audio.stopLoop('geistsicht_schleife', 300);
  }
}
