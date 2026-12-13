/**
 * Boss-Zwischenszene beim Gestaltwechsel mitten im Kampf (Seb 12.12.2026, Astra KU/KV: Miriam, Miss Wren).
 * Zuordnung `form` in data/bossSzenen.js. Läuft auf der Kampfbühne selbst (Phaser), damit das Kampffenster offen bleibt:
 * Kampfbild, Figur-Frames, Effekt-Ebenen und Blitz nach bossSzeneAblauf, danach erst der eigentliche Gestaltwechsel.
 * Einmal je Spielstand (Flagge wie die anderen Szenen), nicht im Splitscreen. Fehlen Bilder, gibt es einfach keine Szene.
 */
import { BOSS_SZENEN_KAEMPFE, bossSzeneBilder, bossSzeneAblauf, bossSzeneFlag, FX_AUSBLENDEN } from '../data/bossSzenen.js';
import { SPRITE_BASE, BOSS_FORMS, BATTLE_SHEET_SCALE } from './assets.js';
import { STAGE_LIFT, KAMPF_SKALA } from './kampfSzeneWerte.js';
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
    for (const p of [b.bg, ...b.figur, ...b.fx, ...b.fxStufen.map((x) => x.pfad)]) if (!this.textures.exists(texKey(p))) this.load.image(texKey(p), SPRITE_BASE + p);
  }

  /**
   * Spielt die Szene und ruft danach `anwenden` (den Gestaltwechsel). Liefert die Dauer in ms oder 0, wenn keine Szene lief
   * (dann muss der Aufrufer selbst anwenden).
   */
  formSzeneSpielen(anwenden) {
    const key = this.formSzeneKey();
    if (!key) return 0;
    const b = bossSzeneBilder(key);
    const stufenPfade = b.fxStufen.map((x) => x.pfad);
    if (![b.bg, ...b.figur, ...b.fx, ...stufenPfade].every((p) => this.textures.exists(texKey(p)))) return 0;
    this.registry.get('state').flags.add(bossSzeneFlag(key));
    const a = bossSzeneAblauf(key);
    const tiefe = 2000; // über Schadenszahlen und Büsten
    const bild = (p, alpha = 1) => this.add.image(0, 0, texKey(p)).setOrigin(0, 0).setDisplaySize(VIEW_W, VIEW_H).setScrollFactor(0).setDepth(tiefe).setAlpha(alpha);
    const hg = bild(b.bg);
    const fx = b.fx.map((p, i) => ({ i, st: '', img: bild(p, 0) }));
    const fxSt = b.fxStufen.map((x) => ({ i: x.i, st: x.st, img: bild(x.pfad, 0) }));
    // Figur-Ebenen mit Drehpunkt an den Füßen (300/240), damit das Schlussbild auf den Kampfplatz fliegen kann
    const figs = b.figur.map((p) => bild(p, 0).setOrigin(300 / VIEW_W, 240 / VIEW_H).setPosition(300, 240));
    const teile = [hg, ...fx.map((x) => x.img), ...fxSt.map((x) => x.img), ...figs];
    const layer = this.ui?.layer;
    layer?.classList.add('bs-kampf-aus'); // Kampffenster kurz ausblenden, damit die Szene frei steht
    const timer = [];
    const nach = (ms, fn) => timer.push(this.time.delayedCall(ms, fn));
    a.frames.forEach((f, n) => nach(f.t, () => figs.forEach((img, i) => img.setAlpha(i === n ? 1 : 0))));
    // Effekte: Stufenbilder hart, Hauptbild weich ein, zum Schluss weich aus (Seb 12.12.: nicht aufploppen, nicht zack weg)
    const alle = [...fx, ...fxSt];
    for (const f of a.fx) {
      for (const sch of f.schritte) nach(sch.t, () => alle.filter((x) => x.i === f.i).forEach((x) => {
        const an = x.st === sch.st;
        this.tweens.killTweensOf(x.img);
        if (an) this.tweens.add({ targets: x.img, alpha: 1, duration: x.st || (a.lauf && sch.t > f.an) ? 40 : 260 });
        else if (x.img.alpha > 0) this.tweens.add({ targets: x.img, alpha: 0, duration: a.lauf && sch.st !== null ? 30 : x.st ? 120 : FX_AUSBLENDEN });
      }));
    }
    if (a.blitz != null) nach(a.blitz, () => { this.cameras.main.flash(160, 255, 255, 255); this.cameras.main.shake(250, 0.004); });
    let fertig = false;
    const ende = () => {
      if (fertig) return;
      fertig = true;
      timer.forEach((t) => t.remove(false));
      // Übergang statt Schnitt: Schlussbild fliegt auf Platz und Größe der neuen Gestalt, Kulisse rückt auf die Kampfhöhe
      const sheet = BOSS_FORMS[this.encounterId];
      const e = this.enemy;
      const fig = figs.at(-1);
      const flug = 520;
      if (e && fig) this.tweens.add({ targets: fig, x: e.x, y: e.y, scale: (BATTLE_SHEET_SCALE[sheet] ?? KAMPF_SKALA) / a.faktor * fig.scaleX, duration: flug, ease: 'Sine.inOut' });
      this.tweens.add({ targets: hg, y: -STAGE_LIFT, duration: flug, ease: 'Sine.inOut' });
      this.time.delayedCall(flug, () => {
        anwenden(true); // neue Gestalt steht jetzt darunter an derselben Stelle
        this.tweens.add({ targets: teile, alpha: 0, duration: 360, onComplete: () => {
          teile.forEach((t) => t.destroy());
          layer?.classList.remove('bs-kampf-aus'); // Kampfoberfläche blendet ein (CSS)
        } });
      });
    };
    nach(a.ende, ende);
    return a.ende + 520 + 360;
  }
}
