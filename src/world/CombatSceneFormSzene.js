/**
 * Boss-Zwischenszene beim Gestaltwechsel mitten im Kampf (Seb 12.12.2026, Astra KU/KV: Miriam, Miss Wren).
 * Zuordnung `form` in data/bossSzenen.js. Läuft auf der Kampfbühne selbst (Phaser), damit das Kampffenster offen bleibt:
 * Kampfbild, Figur-Frames, Effekt-Ebenen und Blitz nach bossSzeneAblauf, danach erst der eigentliche Gestaltwechsel.
 * Einmal je Spielstand (Flagge wie die anderen Szenen), nicht im Splitscreen. Fehlen Bilder, gibt es einfach keine Szene.
 */
import { BOSS_SZENEN_KAEMPFE, bossSzeneBilder, bossSzeneAblauf, bossSzeneFlag } from '../data/bossSzenen.js';
import { SPRITE_BASE } from './assets.js';
import { VIEW_W, VIEW_H } from './weltKonstanten.js';

const texKey = (pfad) => `bsz_${pfad}`;

export class CombatSceneFormSzene {
  /** Schlüssel der Form-Szene dieser Begegnung, wenn sie noch nicht lief (sonst null). */
  formSzeneKey() {
    const key = BOSS_SZENEN_KAEMPFE[this.encounterId]?.form;
    const state = this.registry?.get('state');
    if (!key || this.splitHalf || !state || state.flags?.has(bossSzeneFlag(key))) return null;
    return key;
  }

  /** preload: Bilder der Form-Szene mitladen. */
  formSzeneLaden() {
    const key = this.formSzeneKey();
    if (!key) return;
    const b = bossSzeneBilder(key);
    for (const p of [b.bg, ...b.figur, ...b.fx]) if (!this.textures.exists(texKey(p))) this.load.image(texKey(p), SPRITE_BASE + p);
  }

  /**
   * Spielt die Szene und ruft danach `anwenden` (den Gestaltwechsel). Liefert die Dauer in ms oder 0, wenn keine Szene lief
   * (dann muss der Aufrufer selbst anwenden).
   */
  formSzeneSpielen(anwenden) {
    const key = this.formSzeneKey();
    if (!key) return 0;
    const b = bossSzeneBilder(key);
    if (![b.bg, ...b.figur, ...b.fx].every((p) => this.textures.exists(texKey(p)))) return 0;
    this.registry.get('state').flags.add(bossSzeneFlag(key));
    const a = bossSzeneAblauf(key);
    const tiefe = 2000; // über Schadenszahlen und Büsten
    const bild = (p, alpha = 1) => this.add.image(0, 0, texKey(p)).setOrigin(0, 0).setDisplaySize(VIEW_W, VIEW_H).setScrollFactor(0).setDepth(tiefe).setAlpha(alpha);
    const teile = [bild(b.bg)];
    const fx = b.fx.map((p) => bild(p, 0));
    const figs = b.figur.map((p) => bild(p, 0));
    teile.push(...fx, ...figs);
    const layer = this.ui?.layer;
    layer?.classList.add('bs-kampf-aus'); // Kampffenster kurz ausblenden, damit die Szene frei steht
    const timer = [];
    const nach = (ms, fn) => timer.push(this.time.delayedCall(ms, fn));
    a.frames.forEach((f, n) => nach(f.t, () => figs.forEach((img, i) => img.setAlpha(i === n ? 1 : 0))));
    for (const f of a.fx) {
      nach(f.an, () => this.tweens.add({ targets: fx[f.i], alpha: 1, duration: 120 }));
      nach(f.aus, () => this.tweens.add({ targets: fx[f.i], alpha: 0, duration: 200 }));
    }
    if (a.blitz != null) nach(a.blitz, () => { this.cameras.main.flash(160, 255, 255, 255); this.cameras.main.shake(250, 0.004); });
    let fertig = false;
    const ende = () => {
      if (fertig) return;
      fertig = true;
      timer.forEach((t) => t.remove(false));
      teile.forEach((t) => t.destroy());
      layer?.classList.remove('bs-kampf-aus');
      anwenden();
    };
    nach(a.ende, ende);
    return a.ende;
  }
}
