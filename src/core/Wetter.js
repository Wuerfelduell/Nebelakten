// Tag-Nacht- und Wetterzyklus (Seb 2026-11-26, aus dem Brainstorming):
//  1. Wetter je Stadt und Tageshälfte (5 Minuten Spielzeit, seit 09.12.; vorher 15), passend zu Stadt und Jahreszeit: klar, Regen, Sturm, Frost, Nebel.
//     Schlafen einmal je Nacht (Seb 09.12.: bleibt so beim 10-Minuten-Tag); tagsüber höchstens ein Nickerchen (halbe Heilung)
//     alle 15 Minuten.
//  2. Das Wetter wirkt im Kampf (nur draußen, nie in Übungen und Ritualen): Regen schwächt Brand und Gift, Sturm stärkt das Moor,
//     Frost verlangsamt alle, Nebel hilft Maske und Echo. Angezeigt im HUD und zu Beginn jedes Kampfes.
//  3. Nebelnächte: selten (etwa jede sechste Nacht, nie die erste) liegt dichter Nebel über der Stadt. Gegner +30 % Leben und Schaden,
//     doppelte Beutechance, mehr Geld, und auf dem Markt steht die Nebelkrämerin mit Hauptzutaten, die es sonst nur als Beute gibt.
//  4. Träume: beim Schlafen in der Nacht höchstens ein Traum. Hinweis zum laufenden Fall oder ein Wesen, das sich für den Pfad
//     interessiert. Es schenkt Traumklarheit (Schaden +), wird aber mit höherer Sequenz gefährlicher (Unruhe, Leben).
//     Erzählerisch ausgebaut (data/traeume.js, 2026-11-29): stille Träume je Stadt, Vorahnungen, Rückblicke auf Entscheidungen
//     und den Rivalen, Visionen je Pfad ab Seq 4, Hinweise auf offene Nebenspuren; im Koop träumt der Mitspieler mit (nur Text).
//     Chancen und Wirkung (Traumklarheit, Albtraum) sind unverändert: die neuen Bilder füllen nur den bisher traumlosen Teil.
// Alles hängt nur an der Spielzeit (deterministisch), gespeichert werden nur der letzte Schlaf und die letzte Traumnacht.
import { DAY_NIGHT_SECONDS, seasonAt, isNightAt } from './Clock.js';
import { isOutdoorMap } from '../world/assets.js';
import { TRAUM_STADT, TRAUM_VORAHNUNG, TRAUM_RUECKBLICK, TRAUM_RIVALE, TRAUM_PFAD_MEHR, TRAUM_VISION, TRAUM_RAHMEN, TRAUM_SPUR, TRAUM_UI, traumDe } from '../data/traeume.js';
import { RIVALEN } from '../data/rivale.js';

export const SEASON_NAMES = { herbst: 'Herbst', winter: 'Winter', fruehling: 'Frühling', sommer: 'Sommer' };
/** Uhrzeit eines Spieltags: der Tag läuft von 6 bis 18 Uhr, die Nacht von 18 bis 6 Uhr (je 5 Minuten Spielzeit). Minuten in Zehnerschritten. */
export function uhrzeitAt(playTime) {
  const t = ((playTime ?? 0) % (2 * DAY_NIGHT_SECONDS) + 2 * DAY_NIGHT_SECONDS) % (2 * DAY_NIGHT_SECONDS);
  const min = Math.floor((6 * 60 + (t / (2 * DAY_NIGHT_SECONDS)) * 24 * 60) / 10) * 10 % (24 * 60);
  return { h: Math.floor(min / 60), m: min % 60 };
}

export const WETTER_ARTEN = ['klar', 'regen', 'sturm', 'frost', 'nebel'];
/**
 * Kampfwirkung je Wetter. path: Fertigkeitsschaden je Pfad; burn: Brand und Gift; foe_dmg: Gegnerschaden;
 * slow: gegnerische Angriffe gedehnt (Ringe langsamer); ap: Konzentration zu Beginn.
 */
export const WETTER = {
  klar: { name: 'Klar', icon: '☀', wirkung: 'Keine Wirkung auf den Kampf.' }, // neutral (auch der allererste halbe Spieltag)
  regen: { name: 'Regen', icon: '☂', burn: 0.6, path: { kessel: 0.85, sq_moor: 1.15 }, wirkung: 'Brand und Gift −40 %, Kessel −15 %, Moor +15 % Fertigkeitsschaden.' },
  sturm: { name: 'Sturm', icon: '⚡', foe_dmg: 1.1, path: { sq_moor: 1.25, echo: 0.85 }, wirkung: 'Moor +25 %, Echo −15 % Fertigkeitsschaden, Gegner schlagen 10 % härter zu.' },
  frost: { name: 'Frost', icon: '❄', slow: 1.15, ap: -1, wirkung: 'Alles wird langsamer: gegnerische Angriffe kommen gedehnt, du beginnst mit 1 Konzentration weniger.' },
  nebel: { name: 'Nebel', icon: '≋', path: { maske: 1.15, echo: 1.15, laterne: 0.9 }, wirkung: 'Maske und Echo +15 %, Laterne −10 % Fertigkeitsschaden.' },
};
/** Nebelnacht: Gegner zäher und härter, Beute reicher. */
export const NEBELNACHT = { hp: 1.3, dmg: 1.3, luck: 2, money: 1.5, wirkung: 'Nebelnacht: Gegner +30 % Leben und Schaden, doppelte Beutechance, mehr Geld.' };
export const NEBELNACHT_FLAG = 'nebelnacht';
/** Etwa jede sechste Nacht; die ersten zwei Spieltage bleiben ruhig. */
export const NEBELNACHT_TAKT = 6;
const NEBELNACHT_AB = Math.ceil(3600 / DAY_NIGHT_SECONDS); // erste mögliche Tageshälfte (Index): frühestens nach einer Stunde Spielzeit

/** Klima je Stadt (Gewichte). Jahreszeiten verschieben es; Frost gibt es nur im Winter. */
const KLIMA = {
  kettlegate: { klar: 3, regen: 3, nebel: 3, sturm: 1 },
  wexmoor: { klar: 2, regen: 4, nebel: 3, sturm: 2 },
  dunscar: { klar: 4, regen: 1, nebel: 1, sturm: 2 },
  calderwick: { klar: 3, regen: 3, nebel: 2, sturm: 1 },
  briarholt: { klar: 3, regen: 1, nebel: 2, sturm: 2 },
  himmel: { klar: 1 },
};
const SAISON = {
  herbst: { nebel: 1, sturm: 1 },
  winter: { frost: 5, regen: -1 },
  fruehling: { regen: 1 },
  sommer: { klar: 2, nebel: -1 },
};

/** Kleine, stabile Zufallszahl 0..1 aus einem Text. */
function hash01(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

/** Nummer der Tageshälfte (jede Tag- und Nachtphase zählt einzeln). */
export const phaseAt = (playTime) => Math.floor((playTime ?? 0) / DAY_NIGHT_SECONDS);

/** Ist die Nacht dieser Spielzeit eine Nebelnacht? Gilt für alle Städte außer der Himmelsstadt. */
export function nebelnachtAt(playTime, city = 'kettlegate') {
  if (city === 'himmel' || !isNightAt(playTime)) return false;
  const p = phaseAt(playTime);
  return p >= NEBELNACHT_AB && hash01(`nebelnacht|${p}`) < 1 / NEBELNACHT_TAKT;
}

/** Wetter einer Stadt zur Spielzeit (eine Art aus WETTER_ARTEN). */
export function wetterAt(playTime, city = 'kettlegate') {
  if (nebelnachtAt(playTime, city)) return 'nebel';
  if (phaseAt(playTime) === 0) return 'klar'; // Spielbeginn: ruhiges Wetter
  const base = { ...(KLIMA[city] ?? KLIMA.kettlegate) };
  if (city !== 'himmel') for (const [k, v] of Object.entries(SAISON[seasonAt(playTime)] ?? {})) base[k] = Math.max(0, (base[k] ?? 0) + v);
  const list = WETTER_ARTEN.filter((k) => base[k] > 0);
  const sum = list.reduce((n, k) => n + base[k], 0);
  let r = hash01(`wetter|${city}|${phaseAt(playTime)}`) * sum;
  for (const k of list) { r -= base[k]; if (r < 0) return k; }
  return list[list.length - 1];
}

// --- Schlafen ---------------------------------------------------------------------------
/** Nickerchen frühestens so lange nach der letzten Rast (15 Minuten, unabhängig von der Tageslänge). */
export const NAP_COOLDOWN = 15 * 60;
export const NAP_HEAL = 0.5;

/**
 * Übermüdung (Seb 16.12.): Wer Nacht um Nacht nicht schläft, dem steigt die Unruhe schneller und sie klingt schlechter ab.
 * Index = verpasste Nächte seit dem letzten richtigen Schlaf (Bett nachts oder Schlaf auf der Reise); ab 5 bleibt es bei der letzten Stufe.
 * Nickerchen zählen nicht. Gemeinsam im Koop (beide schlafen im selben Bett), wirkt auf die Unruhe beider Spieler.
 */
export const MUEDE_STUFEN = [
  { name: null, gain: 1, decay: 1 },
  { name: 'Müde', gain: 1, decay: 1 },
  { name: 'Übernächtigt', gain: 1.25, decay: 0.75 },
  { name: 'Übermüdet', gain: 1.5, decay: 0.5 },
  { name: 'Erschöpft', gain: 2, decay: 0.25 },
  { name: 'Am Ende', gain: 2.5, decay: 0 },
];
/**
 * Seb 16.12. abends: ab 3 verpassten Nächten steigt die Unruhe auch von selbst, leicht, und mit jeder weiteren Nacht mehr.
 * Roh je Sekunde (vor Zuwachs-Faktor, Seq-5-Halbierung und Grad): 0,5 je Minute für jede Nacht ab der dritten, ab 10 Nächten fest.
 * Solange sie von selbst steigt, klingt sie nicht mehr ab.
 */
export const MUEDE_ANSTIEG_AB = 3;
export const MUEDE_ANSTIEG_PRO_NACHT = 0.5 / 60;
export const MUEDE_ANSTIEG_MAX_NAECHTE = 10;
export const muedeAnstieg = (naechte) => (naechte >= MUEDE_ANSTIEG_AB ? (Math.min(naechte, MUEDE_ANSTIEG_MAX_NAECHTE) - MUEDE_ANSTIEG_AB + 1) * MUEDE_ANSTIEG_PRO_NACHT : 0);
/** Wie viele Nächte (ungerade Phasen) liegen ganz zwischen Phase `ruhe` und Phase `jetzt`? */
export const verpassteNaechte = (ruhe, jetzt) => {
  const ungeradeBis = (x) => Math.max(0, Math.floor((x + 1) / 2)); // ungerade Zahlen in [0, x]
  return Math.max(0, ungeradeBis(jetzt - 1) - ungeradeBis(ruhe));
};
/** Chance auf einen Traum beim Schlafen in der Nacht. */
export const TRAUM_CHANCE = 0.6;

// --- Träume -----------------------------------------------------------------------------
/** Gefahr je Sequenz (niedrigere Zahl = höher aufgestiegen): Traumklarheit, Chance auf Albtraum, Unruhe, Lebensverlust. */
export function traumStufe(seq) {
  if (seq == null || seq >= 7) return { mult: 1.1, risk: 0, unruhe: 0, hp: 0 };
  if (seq >= 5) return { mult: 1.15, risk: 0.3, unruhe: 10, hp: 0 };
  if (seq >= 3) return { mult: 1.2, risk: 0.45, unruhe: 20, hp: 0.25 };
  return { mult: 1.25, risk: 0.6, unruhe: 30, hp: 0.4 };
}
export const TRAUM_KLARHEIT_SEK = DAY_NIGHT_SECONDS;

/** Laufendes Kapitel aus den Flags (höchstes `kapitel<n>_done` plus eins, 1 bis 7), wie im Ladebildschirm. */
export function traumKapitel(flags) {
  let k = 1;
  for (let n = 1; n <= 6; n++) if (flags?.has?.(`kapitel${n}_done`)) k = n + 1;
  return k;
}

/** Wesen, die sich im Traum für den Pfad interessieren (je Pfad ein Satz). */
export const TRAUM_PFAD = {
  laterne: 'Eine Laterne ohne Träger schwebt vor dir her. Wo ihr Licht hinfällt, werfen die Dinge keine Schatten. Sie wartet, bis du ihr folgst, und will wissen, wie hell du schon brennst.',
  schluessel: 'Du stehst in einem Flur voller Türen. Hinter einer klopft jemand im Takt deines Herzens. Ein Schlüsselbund klirrt in einer Hand, die nicht deine ist.',
  echo: 'Jemand spricht deine Gedanken nach, kurz bevor du sie denkst. Die Stimme ist freundlich und sehr, sehr alt.',
  maske: 'Ein Gesicht ohne Züge sitzt dir gegenüber und probiert deines an. Es steht ihm besser als dir.',
  faden: 'Fäden laufen von deinen Fingern in die Dunkelheit. Am anderen Ende zieht etwas, geduldig, als hätte es Zeit bis zum Ende der Welt.',
  sq_uhr: 'Ein Uhrwerk tickt in deiner Brust. Eine Gestalt aus Zeigern beugt sich über dich und stellt es nach.',
  sq_waage: 'Eine Waage steht in einem leeren Saal. In der einen Schale liegt dein Name, in der anderen etwas, das schwerer ist.',
  eisen: 'Ein Amboss glüht im Dunkeln. Jemand mit Händen aus Eisen misst dich ab wie ein Stück Stahl, das noch gehärtet werden muss.',
  kessel: 'Ein Kessel brodelt ohne Feuer. Aus dem Dampf formt sich ein Mund, der deine Rezepte kennt und eines dazuflüstert.',
  sq_moor: 'Moorwasser steigt dir bis zur Brust. Aus der Tiefe sieht dich etwas an, das dich schon lange kennt, und lädt dich ein, tiefer zu kommen.',
};
export const TRAUM_TEXT = {
  ruhig: ['Du schläfst tief und traumlos.', 'Du träumst von Regen auf Dachziegeln und wachst ruhig auf.', 'Ein Traum von einer Zugfahrt ohne Ziel. Nichts davon bleibt hängen.'],
  fall: 'Im Traum blätterst du in deiner Akte. Die Seiten sind leer bis auf eine, und die leuchtet:',
  fall_ende: 'Du wachst auf und weißt noch genau, was dort stand.',
  geschenk: 'Als du aufwachst, ist dein Kopf klar wie lange nicht. Das Wesen hat dir etwas von seiner Aufmerksamkeit dagelassen.',
  albtraum: 'Dann schaut es genauer hin. Zu genau. Du wachst schweißnass auf, und etwas von seinem Blick ist noch in dir.',
  fremd: 'Eine Gestalt ohne Gesicht steht am Fußende deines Bettes. Sie sagt nichts. Als du aufwachst, steht dort niemand.',
};

export const wetterMethods = {
  /** Stadt der aktuellen Karte. */
  wetterStadt(mapId = this.map) {
    return this.content.maps[mapId]?.city ?? 'kettlegate';
  },
  /** Wetter hier und jetzt (Art). */
  wetter(mapId = this.map) {
    return wetterAt(this.playTime, this.wetterStadt(mapId));
  },
  nebelnacht(mapId = this.map) {
    return nebelnachtAt(this.playTime, this.wetterStadt(mapId));
  },
  uhrzeit() {
    return uhrzeitAt(this.playTime);
  },
  /** Kurztext fürs HUD, z. B. „Nacht · Regen“ oder „Nebelnacht“. */
  wetterHud() {
    if (this.nebelnacht()) return `${WETTER.nebel.icon} Nebelnacht`;
    const w = WETTER[this.wetter()];
    return `${this.isNight() ? 'Nacht' : 'Tag'} · ${w.icon} ${w.name}`;
  },

  /**
   * Wetter für einen Kampf: nur draußen, nie in Übungen und Ritualen. outdoor: ob die Karte draußen liegt.
   * Ergebnis: { art, def, nebelnacht } oder null.
   */
  kampfWetter(enc, { ritual = false, outdoor = isOutdoorMap(this.content.maps[this.map] ?? {}) } = {}) {
    if (!enc || enc.practice || enc.mirror || ritual) return null;
    const city = this.wetterStadt();
    if (city === 'himmel') return null;
    const nn = nebelnachtAt(this.playTime, city);
    if (!outdoor && !nn) return null;
    const art = outdoor ? this.wetter() : null;
    return { art, def: art ? WETTER[art] : null, nebelnacht: nn };
  },

  /** Flags für Sichtbarkeit (Nebelkrämerin) und Bedingungen: `nebelnacht`, `wetter_<art>`. Flüchtig, nie gespeichert. */
  wetterTick() {
    const nn = this.nebelnacht();
    const art = this.wetter();
    let changed = false;
    for (const f of [...this.flags]) if (f.startsWith('wetter_') && f !== `wetter_${art}`) { this.flags.delete(f); changed = true; }
    if (!this.flags.has(`wetter_${art}`)) { this.flags.add(`wetter_${art}`); changed = true; }
    if (nn !== this.flags.has(NEBELNACHT_FLAG)) {
      if (nn) this.flags.add(NEBELNACHT_FLAG); else this.flags.delete(NEBELNACHT_FLAG);
      changed = true;
      if (nn && this.wetterGesehen) this.emit('notice', 'Nebelnacht. Dichter Nebel kriecht durch die Gassen. Die Monster sind stärker, die Beute reicher, und auf dem Markt steht die Nebelkrämerin.');
    }
    if (changed && this.wetterGesehen) this.emit('wetter', { art, nebelnacht: nn });
    if (changed) this.emit('changed');
    this.wetterGesehen = true;
    this.muedeMelden();
  },

  // --- Schlafen ------------------------------------------------------------------------
  /**
   * Darf man jetzt ins Bett? { kind: 'nacht' | 'nickerchen' | null, text }.
   * Nachts einmal je Nacht richtig schlafen (Seb 09.12.: auch beim 10-Minuten-Tag einmal je Spieltag); tagsüber ein Nickerchen
   * frühestens NAP_COOLDOWN nach der letzten Rast.
   */
  schlafStatus() {
    if (this.testmodus) return { kind: this.isNight() ? 'nacht' : 'nickerchen' };
    const t = this.playTime ?? 0;
    const p = phaseAt(t);
    const s = this.schlaf ?? {};
    const toNext = DAY_NIGHT_SECONDS - (t % DAY_NIGHT_SECONDS);
    const min = (sec) => `${Math.max(1, Math.ceil(sec / 60))} Min`;
    const waitNap = (s.rast ?? -Infinity) + NAP_COOLDOWN - t;
    if (this.isNight()) {
      if (s.nacht !== p) return { kind: 'nacht' };
      return { kind: null, text: `Du hast diese Nacht schon geschlafen. Der Morgen kommt in ${min(toNext)}.` };
    }
    if (waitNap <= 0) return { kind: 'nickerchen' };
    const muede = this.pathway && this.muedeNaechte() > 0; // Übermüdung: „nicht müde“ wäre gelogen
    return { kind: null, text: `${muede ? 'Du bist todmüde, aber am hellen Tag findest du keinen richtigen Schlaf.' : 'Du bist nicht müde.'} Ein Nickerchen geht in ${min(waitNap)}, richtig schlafen kannst du nachts (in ${min(toNext)}).` };
  },

  /** Merkt sich die Rast (für Abklingzeit und „einmal je Nacht“). */
  schlafMerken(kind) {
    const t = this.playTime ?? 0;
    this.schlaf = { ...(this.schlaf ?? {}), rast: t, ...(kind === 'nacht' ? { nacht: phaseAt(t), ruhe: phaseAt(t) } : {}) };
    if (kind === 'nacht') this.muedeMelden();
  },

  /**
   * Erholung durch Schlaf: nachts volles Leben und volle Nerven, beim Nickerchen die Hälfte und mindestens 60 Nerven.
   * Zu zweit schlafen beide (die Nacht zählt gemeinsam), also erholen sich auch beide. Gibt das geheilte Leben zurück.
   */
  schlafErholung(kind) {
    const nap = kind === 'nickerchen';
    const nerven = () => this.setComposure(nap ? Math.max(this.composure, 60) : this.maxComposure());
    const healed = this.heal(Math.round(this.maxHp * (nap ? NAP_HEAL : 1)));
    nerven();
    if (this.hasP2?.()) {
      this.healPartner(0, { pct: nap ? NAP_HEAL : 1 });
      this.withPartner(nerven);
      this.emit('composure', this.composure); // der Tausch hat die Werte des Partners gemeldet
      this.emit('party', { active: true });
    }
    return healed;
  },

  /** Richtig ausgeschlafen ohne Bett (Schlaf im Zug, Effekt `schlaf` in Gesprächen/Übergängen): setzt die Übermüdung zurück. */
  ausschlafen() {
    this.schlaf = { ...(this.schlaf ?? {}), ruhe: phaseAt(this.playTime ?? 0) };
    this.muedeMelden();
  },

  /** Verpasste Nächte seit dem letzten richtigen Schlaf (0 im Testmodus). */
  muedeNaechte() {
    if (this.testmodus) return 0;
    const jetzt = phaseAt(this.playTime ?? 0);
    return verpassteNaechte(this.schlaf?.ruhe ?? jetzt, jetzt);
  },

  /** Aktuelle Übermüdungsstufe { stufe, name, gain, decay, naechte }. */
  muedigkeit() {
    const naechte = this.muedeNaechte();
    const stufe = Math.min(MUEDE_STUFEN.length - 1, naechte);
    const anstieg = muedeAnstieg(naechte);
    return { stufe, naechte, ...MUEDE_STUFEN[stufe], ...(anstieg ? { decay: 0 } : {}), anstieg };
  },

  /** Text für Tooltip/Hinweis: Stufe und Wirkung. */
  muedeText(m = this.muedigkeit()) {
    if (!m.stufe) return '';
    if (m.gain === 1) return `${m.name}: Du hast letzte Nacht nicht geschlafen. Schlaf nachts in einem Bett, sonst wird die Unruhe bald schneller steigen.`;
    const pct = (x) => `${Math.round(x * 100)} %`;
    if (m.anstieg) return `${m.name}: ${m.naechte} Nächte ohne Schlaf. Unruhe steigt um ${pct(m.gain - 1)} schneller und steigt von selbst, mit jeder Nacht mehr. Schlaf nachts in einem Bett.`;
    return `${m.name}: ${m.naechte} Nächte ohne Schlaf. Unruhe steigt um ${pct(m.gain - 1)} schneller${m.decay < 1 ? (m.decay > 0 ? `, klingt nur zu ${pct(m.decay)} ab` : ' und klingt nicht mehr von selbst ab') : ''}. Schlaf nachts in einem Bett.`;
  },

  /** Meldet einen Stufenwechsel einmal (aus wetterTick und nach dem Schlafen). */
  muedeMelden() {
    const m = this.muedigkeit();
    const vorher = this.muedeGemeldet;
    const jetzt = Math.min(m.naechte, MUEDE_ANSTIEG_MAX_NAECHTE); // auch nach Stufe 5 wird jede weitere Nacht gemeldet (der Anstieg wächst weiter)
    this.muedeGemeldet = jetzt;
    if (vorher == null || vorher === jetzt) return;
    if (jetzt > vorher && (this.pathway || this.p2?.pathway)) this.emit('notice', this.muedeText(m));
    this.emit('muede', m);
    this.emit('changed');
  },

  /**
   * Traum beim Schlafen in der Nacht (höchstens einer je Nacht). hint: Text zum laufenden Fall (oder null);
   * mainId: verfolgter Hauptfall (für Vorahnungen in Kettlegate); spur: Text zu einer offenen Nebenspur (oder null).
   * Ergebnis: { kind, text, titel?, tafel } oder null (kein Traum möglich). Wendet Wirkung (Traumklarheit, Albtraum) gleich an.
   * Chancen und Wirkung wie seit PR #557: 60 % Traum (Fall-Hinweis oder Pfadwesen mit Traumklarheit/Albtraum), sonst ein
   * Traum ohne Wirkung (Vorahnung, Rückblick, Nebenspur oder Stadtbild).
   */
  traeumen({ hint = null, mainId = null, spur = null, rng = Math.random } = {}) {
    const p = phaseAt(this.playTime);
    if (!this.isNight() || (this.schlaf?.traum === p && !this.testmodus)) return null;
    this.schlaf = { ...(this.schlaf ?? {}), traum: p };
    const stadt = this.wetterStadt();
    if (!this.testmodus && rng() >= TRAUM_CHANCE) return this.traumOhneWirkung({ mainId, spur, rng });
    const pid = this.pathway?.id;
    const pfad = pid && TRAUM_PFAD[pid];
    const useHint = hint && (!pfad || rng() < 0.5);
    if (useHint) {
      const [vor, nach] = TRAUM_RAHMEN[stadt] ? TRAUM_RAHMEN[stadt].map((x) => traumDe(x)) : [TRAUM_TEXT.fall, TRAUM_TEXT.fall_ende];
      return { kind: 'fall', text: `${vor}\n\n„${hint}“\n\n${nach}`, tafel: { art: 'fall', stadt, kapitel: traumKapitel(this.flags) } };
    }
    const st = traumStufe(pid ? this.pathway.seq : null);
    const { bild, vision } = this.traumPfadBild(rng);
    this.buffs ??= [];
    this.buffs = this.buffs.filter((b) => b.source !== 'traum');
    this.buffs.push({ key: 'dmg_mult', value: st.mult, until: (this.talentTime ?? 0) + TRAUM_KLARHEIT_SEK, source: 'traum' });
    const lines = [bild, TRAUM_TEXT.geschenk, `Traumklarheit: +${Math.round((st.mult - 1) * 100)} % Schaden für 15 Min.`];
    const tafel = { art: vision ? 'vision' : 'pfad', pid: pid ?? null, seq: pid ? this.pathway.seq : null, stadt, kapitel: traumKapitel(this.flags) };
    if (st.risk && rng() < st.risk) {
      const parts = [];
      if (st.unruhe && this.pathway) { const before = this.unruhe; this.setUnruhe(this.unruhe + st.unruhe); const d = Math.round(this.unruhe - before); if (d > 0) parts.push(`+${d} Unruhe`); }
      if (st.hp) { const loss = Math.min(this.hp - 1, Math.round(this.maxHp * st.hp)); if (loss > 0) { this.hp -= loss; this.emit('hp', { value: this.hp, delta: -loss }); parts.push(`−${loss} Leben`); } }
      lines.push(TRAUM_TEXT.albtraum);
      if (parts.length) lines.push(`Albtraum: ${parts.join(', ')}.`);
      return { kind: 'albtraum', text: lines.join('\n\n'), tafel: { ...tafel, art: 'albtraum' } };
    }
    return { kind: 'pfad', text: lines.join('\n\n'), ...(vision ? { titel: traumDe(TRAUM_UI.vision) } : {}), tafel };
  },

  /** Bild des Pfadwesens: ab Seq 4 eine Vision der eigenen Stufe, darunter eines der Wesen des Pfads. */
  traumPfadBild(rng = Math.random) {
    const pid = this.pathway?.id;
    if (!pid || !TRAUM_PFAD[pid]) return { bild: TRAUM_TEXT.fremd, vision: false };
    const seq = this.pathway.seq;
    const v = TRAUM_VISION[pid];
    if (v && seq <= 4) return { bild: traumDe(v[seq >= 4 ? 4 : seq === 3 ? 3 : 2]), vision: true };
    const alle = [TRAUM_PFAD[pid], ...(TRAUM_PFAD_MEHR[pid] ?? []).map((x) => traumDe(x))];
    return { bild: alle[Math.floor(rng() * alle.length) % alle.length], vision: false };
  },

  /** Nummer des gerade handelnden Spielers (für den eigenen Rivalen). */
  traumSpieler() {
    return this.acting === 2 ? 2 : 1;
  },

  /** Noch nicht geträumte Rückblicke (Entscheidungen und eigener Rivale): [{ id, text }]. */
  traumRueckblicke() {
    const gesehen = new Set(this.schlaf?.gesehen ?? []);
    const enden = new Set(Object.values(this.endings ?? {}));
    const out = [];
    for (const [key, pair] of Object.entries(TRAUM_RUECKBLICK)) {
      const ok = key.startsWith('flag:') ? this.flags?.has(key.slice(5)) : enden.has(key);
      if (ok && !gesehen.has(key)) out.push({ id: key, text: traumDe(pair), art: 'rueckblick' });
    }
    const nr = this.traumSpieler();
    const r = this.rivalen?.[nr === 2 ? 'p2' : 'p1'];
    const status = ['verbuendet', 'erledigt', 'fort'].includes(r?.status) ? r.status : 'rivale';
    if (r?.pid && RIVALEN[r.pid] && (r.getroffen || status !== 'rivale')) {
      const name = nr === 2 ? RIVALEN[r.pid].name2 : RIVALEN[r.pid].name;
      (TRAUM_RIVALE[status] ?? []).forEach((pair, i) => {
        const id = `rivale:${status}:${i}#${nr}`;
        if (!gesehen.has(id)) out.push({ id, text: traumDe(pair, name), art: 'rivale', pid: r.pid });
      });
    }
    return out;
  },

  /** Vorahnung zum Kommenden oder null: in Kettlegate je verfolgtem Fall, danach je Kapitel. */
  traumVorahnung(mainId, rng = Math.random) {
    const k = traumKapitel(this.flags);
    const key = mainId && TRAUM_VORAHNUNG[mainId] ? mainId : k >= 2 ? `kapitel${k}` : null;
    const list = key ? TRAUM_VORAHNUNG[key] : null;
    if (!list?.length) return null;
    const naechste = key.startsWith('kapitel') || key === 'case_09' || key === 'k1_abreise'; // sonst: nächster Fall in derselben Stadt
    return { id: key, text: traumDe(list[Math.floor(rng() * list.length) % list.length]), kapitel: naechste ? Math.min(6, k + 1) : k };
  },

  /** Merkt einen Rückblick als geträumt (höchstens 200 Einträge). */
  traumGesehen(id) {
    const g = [...(this.schlaf?.gesehen ?? []).filter((x) => x !== id), id].slice(-200);
    this.schlaf = { ...(this.schlaf ?? {}), gesehen: g };
  },

  /** Traum ohne Wirkung (der bisher traumlose Teil): Vorahnung, Rückblick, Nebenspur oder ein stilles Bild der Stadt. */
  traumOhneWirkung({ mainId = null, spur = null, rng = Math.random } = {}) {
    const stadt = this.wetterStadt();
    const k = traumKapitel(this.flags);
    const w = rng();
    const vor = w < 0.3 ? this.traumVorahnung(mainId, rng) : null;
    if (vor) return { kind: 'vorahnung', titel: traumDe(TRAUM_UI.vorahnung), text: vor.text, tafel: { art: 'vorahnung', stadt, kapitel: vor.kapitel } };
    const rb = w < 0.6 ? this.traumRueckblicke() : [];
    if (rb.length) {
      const pick = rb[Math.floor(rng() * rb.length) % rb.length];
      this.traumGesehen(pick.id);
      return { kind: 'rueckblick', titel: traumDe(TRAUM_UI.rueckblick), text: pick.text, tafel: { art: pick.art, pid: pick.pid ?? null, stadt, kapitel: k } };
    }
    if (spur && w < 0.75) {
      const [a, b] = TRAUM_SPUR.map((x) => traumDe(x));
      return { kind: 'spur', titel: traumDe(TRAUM_UI.spur), text: `${a}\n\n„${spur}“\n\n${b}`, tafel: { art: 'spur', stadt, kapitel: k } };
    }
    const bilder = TRAUM_STADT[stadt] ?? TRAUM_STADT.kettlegate;
    const alle = [...TRAUM_TEXT.ruhig, ...bilder.map((x) => traumDe(x))];
    return { kind: 'ruhig', text: alle[Math.floor(rng() * alle.length) % alle.length], tafel: { art: 'ruhig', stadt, kapitel: k } };
  },

  /**
   * Koop: der Mitspieler träumt in derselben Nacht mit, passend zu seinem Pfad und seinem Rivalen. Nur Text, keine Wirkung
   * (Traumklarheit und Albtraum gibt es weiter nur für den Schlafenden). Ergebnis { kind, titel, text, tafel } oder null.
   */
  traumPartner({ mainId = null, rng = Math.random } = {}) {
    if (!this.hasP2?.() || this.splitOn) return null;
    const ich = this.traumSpieler();
    const wer = traumDe(ich === 2 ? TRAUM_UI.partner1 : TRAUM_UI.partner);
    return this.withPartner(() => {
      const stadt = this.wetterStadt();
      const w = rng();
      const pid = this.pathway?.id;
      if (pid && w < 0.45) {
        const { bild, vision } = this.traumPfadBild(rng);
        return { kind: vision ? 'vision' : 'pfad', titel: wer, text: bild, tafel: { art: vision ? 'vision' : 'pfad', pid, seq: this.pathway.seq, stadt, kapitel: traumKapitel(this.flags) } };
      }
      const rb = w < 0.75 ? this.traumRueckblicke().filter((x) => x.art === 'rivale') : [];
      if (rb.length) {
        const pick = rb[Math.floor(rng() * rb.length) % rb.length];
        this.traumGesehen(pick.id);
        return { kind: 'rueckblick', titel: wer, text: pick.text, tafel: { art: 'rivale', pid: pick.pid, stadt, kapitel: traumKapitel(this.flags) } };
      }
      const vor = this.traumVorahnung(mainId, rng);
      if (vor && w < 0.9) return { kind: 'vorahnung', titel: wer, text: vor.text, tafel: { art: 'vorahnung', stadt, kapitel: vor.kapitel } };
      const bilder = TRAUM_STADT[stadt] ?? TRAUM_STADT.kettlegate;
      return { kind: 'ruhig', titel: wer, text: traumDe(bilder[Math.floor(rng() * bilder.length) % bilder.length]), tafel: { art: 'ruhig', stadt, kapitel: traumKapitel(this.flags) } };
    }) ?? null;
  },

  serializeWetter() {
    return this.schlaf ? { schlaf: this.schlaf } : {};
  },
  loadWetter(data) {
    const s = data?.schlaf;
    this.schlaf = s && typeof s === 'object' ? { ...(Number.isFinite(s.rast) ? { rast: s.rast } : {}), ...(Number.isFinite(s.nacht) ? { nacht: s.nacht } : {}), ...(Number.isFinite(s.traum) ? { traum: s.traum } : {}), ...(Number.isFinite(s.ruhe) ? { ruhe: s.ruhe } : {}), ...(Array.isArray(s.gesehen) ? { gesehen: s.gesehen.filter((x) => typeof x === 'string').slice(-200) } : {}) } : null;
    // Alte Stände und neues Spiel: die Übermüdung zählt ab jetzt (kein Rückwirken über die ganze bisherige Spielzeit)
    if (!Number.isFinite(this.schlaf?.ruhe)) this.schlaf = { ...(this.schlaf ?? {}), ruhe: phaseAt(this.playTime ?? 0) };
    this.muedeGemeldet = null;
    this.wetterGesehen = false;
  },
};
