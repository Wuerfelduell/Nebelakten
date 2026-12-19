import { MusicSynth } from './MusicSynth.js';
import { DAY_NIGHT_SECONDS, isNightAt } from './Clock.js';
import { intensitaet, dichteStufe, lageArt, blendeFuer, stadtSchicht, pulsSchicht, siegFigur, schichtPegel, pulsPegel, treiber, schaetzeTonart } from './AdaptiveMusik.js';

/**
 * Paket Z: Hintergrundmusik aus Notendaten (MusicSynth). Wählt alle halbe Sekunde das passende Stück
 * aus der Zuordnung der Manifeste: Titel, Kampf (Boss je Kapitel, Okkultes, Standard), Geistsicht,
 * Karte (Tag/Nacht), Gefahrengebiet und zuletzt die Stadt. Startet erst nach der ersten Eingabe.
 */
export const MUSIC_MANIFESTS = ['basis', 'kettlegate', 'wexmoor', 'dunscar', 'k4k5', 'feste', 'rituale', 'varrowmouth', 'eigen'].map((n) => `audio/manifest-musik-${n}.json`); // CL: Kapitel 4/5 und Feste; DS: Seq-4-Rituale; DA: Varrowmouth, Engel, Finale; eigen: Himmelsstadt, Pfadviertel, Nebel, Engelswächter

/** Stadtmusik, wenn eine Karte keine eigene Zuordnung hat. */
const CITY_MUSIC = {
  kettlegate: { tag: 'kettlegate_tag', nacht: 'kettlegate_nacht' },
  wexmoor: { tag: 'wexmoor_tag', nacht: 'wexmoor_nacht' },
  dunscar: { tag: 'ds_stadt_tag', nacht: 'ds_stadt_nacht' },
  calderwick: { tag: 'cw_terrassen_tag', nacht: 'cw_terrassen_nacht' },
  briarholt: { tag: 'bh_kalt', nacht: 'bh_kalt' },
  varrowmouth: { ebbe: 'vm_zollhafen_ebbe', flut: 'vm_zollhafen_flut' }, // DA: Ortsmusik folgt der Gezeit, nicht der Uhr
  himmel: { tag: 'hs_himmel', nacht: 'hs_himmel' },
};
/** CL: Kampfmusik je Stadt, wenn der Kampf kein eigenes Stück hat (Bosse stehen mit Namen in der Zuordnung). */
const CITY_COMBAT = { calderwick: 'calderwick', briarholt: 'briarholt', varrowmouth: 'varrowmouth' };
/** Festplätze (CK feste.json → karten): dort spielt am Festtag die Festmusik. */
export const FEST_MUSIC_MAPS = { laternennacht: ['altmarkt', 'docks'], salzsegen: ['wx_salzmarkt', 'wx_bojenhafen'], schichtwechsel: ['ds_kalkmarkt', 'ds_arbeiterbogen'] };
/** Tag- und Nachtfassung wechseln mit der Spieluhr (Clock.js). */
export { DAY_NIGHT_SECONDS };
/** Gegner, die keine Menschen sind, bekommen die okkulte Kampfmusik. */
const OCCULT = /geist|leiche|schatten|nebel|egel|ruf|nachhall|wurm|braut|engel|chor|hund|kraehe|motte|phantom/;

/** Fassung eines Eintrags: Ebbe/Flut (Varrowmouth, DA) oder Tag/Nacht. */
const variant = (entry, night, gezeit = 'ebbe') => {
  if (!entry || typeof entry !== 'object') return entry;
  if (entry.ebbe || entry.flut) return entry[gezeit] ?? entry.ebbe ?? entry.flut;
  return entry[night ? 'nacht' : 'tag'] ?? entry.nacht ?? entry.tag;
};
/** Wächter der Rituale 3 bis 1 (hg_<art>waechter_<pfad>) und Gildenchefs der Pfadviertel (o3_<pfad>_tiefe). */
const namedKey = (id) => /^(hg_(?:heiligen|grenz|engels)waechter)_/.exec(id)?.[1] ?? (/^o3_\w+_tiefe$/.test(id) ? 'o3_tiefe' : undefined);

/**
 * Welches Stück passt gerade? `z` ist die zusammengeführte Zuordnung aller Manifeste.
 * ctx: { title, combat: { id, enc } | null, vision, map, city, zone, playTime, fest, season, stinger, mode, gezeit, nebel, outdoor }
 * `gezeit` (ebbe/flut) wählt in Varrowmouth die Fassung, `nebel` + `outdoor` in Nebelnächten das Nebelstück.
 * `stinger` ist ein zeitlich begrenztes Ereignisstück (Sieg, Fall gelöst, Ende, Jahreszeit, Ankunft; MusicDirector.cue),
 * `mode` eine Lage, die eine Schleife aus `ereignisse` verlangt (horchen, treffen, streife), solange sie anhält.
 * `ritual` (DS) ein laufendes Seq-4-Ritual (laternennacht, schattenseite, traum): geht vor Karte, Geistsicht und Lage und
 * auch vor dem gewöhnlichen Kampf (Schattenkämpfe); Kämpfe mit eigenem Stück (Wächter, Traumgeflecht) behalten ihres.
 */
export function pickTrack(z, ctx) {
  if (ctx.title) return ctx.titleTrack ?? z.ereignisse?.titel ?? 'titel';
  if (ctx.stinger && (z.ereignisse?.[ctx.stinger] || ctx.stingerTrack)) return z.ereignisse?.[ctx.stinger] ?? ctx.stingerTrack; // auch ein Kartenstück (ds_ankunft) kann als Stinger dienen
  const night = isNightAt(ctx.playTime);
  if (ctx.combat) {
    const { id, enc } = ctx.combat;
    const k = z.kampf ?? {};
    // Kapitel 3 (AY): eigene Stücke für Gallowmere und die Unterschicht (auch ihre Folgeabschnitte) und die Pfadprüfungen
    const named = k[id] ?? k[namedKey(id)] ?? k[/^k3o_(\w+?)_phase\d$/.exec(id)?.[1]] ?? k[/^(vg_\w+?)_phase\d$/.exec(id)?.[1]] ?? (id.startsWith('k3p_') ? k.pruefung : undefined);
    if (named) return named;
    if (ctx.ritual && z.ereignisse?.[ctx.ritual]) return z.ereignisse[ctx.ritual];
    // CL: Calderwick, Briarholt und die Landstraße haben eigene Kampfstücke
    const where = ctx.map === 'reise_landstrasse' ? 'landstrasse' : CITY_COMBAT[ctx.city];
    if (where && k[where]) return k[where];
    if (enc?.boss) return z.kampf?.[`boss_kapitel${enc.chapter ?? (ctx.city === 'wexmoor' ? 2 : 1)}`] ?? z.kampf?.boss_kapitel1 ?? 'kampf';
    if (k[`standard_kapitel${enc?.chapter}`]) return k[`standard_kapitel${enc.chapter}`];
    if (OCCULT.test(id)) return k.okkult ?? k.standard ?? 'kampf';
    return k.standard ?? 'kampf';
  }
  if (ctx.ritual && z.ereignisse?.[ctx.ritual]) return z.ereignisse[ctx.ritual];
  if (ctx.vision) return z.ereignisse?.geistsicht ?? 'geistsicht';
  if (ctx.mode && z.ereignisse?.[ctx.mode]) return z.ereignisse[ctx.mode];
  // CL: am Festtag spielt auf den Festplätzen die Festmusik; im Kettlegater Winter die Winterfassung des Tages
  if (ctx.fest && FEST_MUSIC_MAPS[ctx.fest]?.includes(ctx.map) && z.ereignisse?.[`fest_${ctx.fest}`]) return z.ereignisse[`fest_${ctx.fest}`];
  // CH: Briarholts warme Fassungen `<id>__warm` teilen die Zuordnung der kalten; wo dort das Kaltstück liegt, spielt das Warmstück
  const warm = !!ctx.map?.endsWith('__warm');
  const mapId = warm ? ctx.map.slice(0, -6) : ctx.map;
  // eigen: die Nebelseite (gespiegelte Karten ns_*) hat ein eigenes Stück, solange die Karte keins hat
  if (mapId?.startsWith('ns_') && !z.maps?.[mapId] && z.ereignisse?.nebelseite) return z.ereignisse.nebelseite;
  const gz = ctx.gezeit ?? 'ebbe';
  const cityTrack = variant(CITY_MUSIC[ctx.city] ?? CITY_MUSIC.kettlegate, night, gz);
  const own = variant(z.maps?.[mapId], night, gz) ?? variant(z.zonen?.[ctx.zone ?? mapId], night, gz) ?? cityTrack;
  // eigen: in Nebelnächten ersetzt das Nebelstück draußen die gewöhnliche Nachtmusik der Stadt
  if (ctx.nebel && night && ctx.outdoor && own === cityTrack && z.ereignisse?.nebelnacht) return z.ereignisse.nebelnacht;
  if (warm && own === z.ereignisse?.bh_zustand_kalt && z.ereignisse?.bh_zustand_warm) return z.ereignisse.bh_zustand_warm;
  if (own === 'kettlegate_tag' && ctx.season === 'winter' && z.ereignisse?.kettlegate_winter_tag) return z.ereignisse.kettlegate_winter_tag;
  return own;
}

export class MusicDirector {
  constructor({ audio, base = import.meta.env?.BASE_URL ?? './' } = {}) {
    this.audio = audio;
    this.base = base.endsWith('/') ? base : `${base}/`;
    this.synth = null;
    this.ready = null;
    this.current = null;
    this.failed = false;
    this.stinger = null; // { id, until } aus cue()
    this.gezeit = null; // DA: letzte Gezeit in Varrowmouth, ihr Wechsel spielt die Überleitung
    this.art = null; // Adaptive Musik: letzte Lage (titel, erkundung, kampf, ritual, ereignis) für die Überblendzeit
    this.ausgang = null; // Ausgang des letzten Kampfes (won, lost, fled), solange er noch zu hören ist
    this.siegCity = null; // Stadt des letzten Kampfes, für die Siegesfigur
    this.intensitaet = 0; // zuletzt berechnete Intensität 0..1 (Anzeige und Tests)
    this.faerbung = null;
    this.now = () => (globalThis.performance?.now?.() ?? Date.now()) / 1000;
  }

  /**
   * Ereignisstück (Schlüssel aus `zuordnung.ereignisse`) für `seconds` Sekunden vor alles andere legen; ohne Angabe so lange,
   * wie das Stück dauert (Schleifen höchstens 60 s). Danach kehrt die laufende Lage zurück.
   */
  cue(id, seconds = null) {
    if (!id) return;
    const key = this.synth?.zuordnung?.ereignisse?.[id] ?? id;
    const data = this.synth?.tracks?.get(key);
    const dur = Number.isFinite(seconds) ? seconds : data ? (data.score?.loop ? 60 : Math.min(90, (data.duration ?? 20) + 1)) : 20;
    this.stinger = { id, track: data ? key : null, until: this.now() + dur };
    if (this.current === key) this.current = null; // dasselbe Stück noch einmal von vorn
  }

  /** Ereignisstück vorzeitig beenden (z. B. Abgleich abgeschlossen). */
  clearCue(id = null) {
    if (!this.stinger || (id && this.stinger.id !== id)) return;
    this.stinger = null;
  }

  /** Nach der ersten Eingabe (Browser verlangen eine Geste für Web Audio). */
  start() {
    if (this.ready || this.failed) return this.ready;
    try {
      this.synth = new MusicSynth();
      this.applyVolume();
      this.synth.entsperren(); // noch in der Geste: Audio-Element für Aufnahmen (Titelstück als MP3) freischalten
      this.ready = Promise.all(MUSIC_MANIFESTS.map((m) => this.synth.ladeManifest(`${this.base}${m}`))).catch((e) => {
        this.failed = true;
        console.warn('Musik nicht verfügbar', e);
      });
    } catch (e) {
      this.failed = true;
      console.warn('Musik nicht verfügbar', e);
    }
    return this.ready;
  }

  applyVolume() {
    if (!this.synth) return;
    const l = this.audio?.levels ?? { master: 0.8, musik: 0.65 };
    // Die Notenmusik ist leise gemischt; 1,5-fach ergibt bei Standardpegeln etwa die Lautstärke der Effekte
    this.synth.lautstaerke = Math.max(0, Math.min(1, l.master * l.musik * 1.5));
  }

  /** Wechselt das Stück, wenn sich die Lage geändert hat. */
  update(ctx) {
    if (!this.synth || this.failed || !this.synth.zuordnung || !this.synth.tracks.size) return;
    this.synth.spurFaktor = ctx.spuren ?? null; // DS: Laternenmusik dünnt mit jeder erloschenen Laterne aus
    if (this.stinger && this.now() >= this.stinger.until) this.stinger = null;
    // DA: Gezeitenwechsel in Varrowmouth → 12 s Überleitung, dann die Fassung der neuen Gezeit
    if (ctx.city === 'varrowmouth' && ctx.gezeit && !ctx.combat) {
      if (this.gezeit && this.gezeit !== ctx.gezeit) this.cue('vm_gezeitenwechsel', 12);
      this.gezeit = ctx.gezeit;
    } else if (ctx.city !== 'varrowmouth') this.gezeit = null;
    let id = pickTrack(this.synth.zuordnung, this.stinger ? { ...ctx, stinger: this.stinger.id, stingerTrack: this.stinger.track } : ctx);
    if (ctx.title && ctx.titleTrack && !this.synth.tracks.has(id)) {
      id = pickTrack(this.synth.zuordnung, { ...ctx, titleTrack: null });
    }
    // Adaptive Musik: Lage und Kampfausgang merken, Überblendzeit danach wählen
    const art = lageArt(ctx, !!this.stinger);
    if (ctx.combat) { this.ausgang = ctx.combat.lage?.ausgang ?? this.ausgang; this.siegCity = ctx.city; }
    const vorher = this.art;
    if (art !== vorher) {
      // gewöhnlicher Sieg (Bosse und Eliten haben das Siegstück als Ereignis): kurze Siegesfigur über dem Ausklang
      if (vorher === 'kampf' && art === 'erkundung' && this.ausgang === 'won') this.siegesFigur();
      if (art !== 'kampf' && vorher === 'kampf') this.ausgangDanach = this.ausgang;
      if (art === 'kampf') this.ausgang = null;
      this.art = art;
    }
    if (id && id !== this.current && this.synth.tracks.has(id)) {
      this.current = id;
      const blende = vorher ? blendeFuer(vorher, art, { ausgang: this.ausgangDanach }) : 1.5;
      this.synth.spiele(id, { blende }).catch((e) => console.warn('Musik', id, e));
      try { this.onSpiel?.(id); } catch { /* Galerie: egal */ }
    }
    this.schichten(ctx, art);
  }

  /** Schichtregler 0..1 aus den Lautstärke-Optionen (0 = nur das Stück wie früher). */
  get regler() {
    const v = this.audio?.levels?.schichten;
    return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 1;
  }

  /** Stadtschicht, Herzschlag und Färbung passend zur Lage über das laufende Stück legen (oder ausblenden). */
  schichten(ctx, art) {
    const synth = this.synth;
    if (!synth?.schicht) return;
    const i = Number.isFinite(ctx.intensitaet) ? ctx.intensitaet : intensitaet(ctx.combat?.lage ?? (ctx.combat ? {} : null), { mode: ctx.mode });
    this.intensitaet = art === 'kampf' || art === 'erkundung' ? i : 0;
    const main = synth.current && !synth.current.retired && synth.current.data?.score?.id === this.current ? synth.current : null;
    const regler = this.regler;
    // Schichten nur über Stadt- und Kampfmusik; Geistsicht, Horchen, Treffen, Feste, Rituale und Ereignisstücke (Träume, Sieg) bleiben rein
    const frei = main && !main.data.score.datei && regler > 0 && (art === 'kampf' || (art === 'erkundung' && !ctx.vision && (!ctx.mode || ctx.mode === 'streife')));
    if (!frei) {
      synth.schicht('stadt', null); synth.schicht('puls', null);
      this.faerben(1, 20000);
      return;
    }
    const data = main.data;
    data.tonart ??= schaetzeTonart(data.events);
    const opts = { bpm: data.score.bpm, takt: data.score.takt, tonart: data.tonart };
    const dichte = art === 'kampf' ? Math.max(1, dichteStufe(i)) : 0;
    const innen = art === 'erkundung' && ctx.outdoor === false ? 0.6 : 1; // drinnen leiser
    synth.schicht('stadt', stadtSchicht(ctx.city, { ...opts, dichte }), { pegel: schichtPegel(art, i) * regler * innen, blende: art === 'kampf' ? 0.6 : 2 });
    synth.schicht('puls', art === 'kampf' ? pulsSchicht(opts) : null, { pegel: pulsPegel(i) * regler, blende: 1 });
    const leben = ctx.combat?.lage?.leben ?? 1;
    this.faerben(1 + (treiber(art, i) - 1) * regler, art === 'kampf' && leben < 0.2 && !ctx.combat?.lage?.ausgang ? 2600 + 12000 * (leben / 0.2) * (1 - regler * 0.5) : 20000);
  }

  faerben(t, ton) {
    const key = `${t.toFixed(2)}|${Math.round(ton / 100)}`;
    if (key === this.faerbung) return;
    this.faerbung = key;
    this.synth?.faerbe?.({ treiber: t, ton });
  }

  /** Kurze Siegesfigur in Grundton und Quinte des Kampfstücks, über dem Ausklang. */
  siegesFigur() {
    const regler = this.regler;
    if (!regler || !this.synth?.einmal) return;
    const data = this.synth.current?.data;
    const tonart = data ? (data.tonart ??= schaetzeTonart(data.events)) : { grundton: 0 };
    this.synth.einmal(siegFigur(this.siegCity, { tonart }), { pegel: 0.8 * regler });
  }

  /** Kampfklang: für einen gefährlichen Warnklang kurz zurückweichen; der Regler „Dynamische Musik“ skaliert die Tiefe (0 = nie). */
  ducken(tiefe = 0.35, dauer = 0.8) {
    const t = tiefe * this.regler;
    if (t > 0.01) this.synth?.ducke?.(t, dauer);
    return t;
  }

  pause() { this.synth?.pause(); }
  resume() { if (this.synth) this.synth.weiter().catch(() => {}); }
}
