// Kampfprotokoll für den Balance-Abgleich (Seb 2026-11-29).
//
// Schreibt je echtem Kampf mit: Gegner, Ort, Kapitel, Rang, Wetter, Prüfung, Kampftempo, Lage beider Spieler
// (Pfad, Sequenz, Verdauung, Waffe, Kleidung, Artefakte, Gestalt, Tränke, Leben), Schaden je Runde, Abwehr
// (pariert, ausgewichen, kassiert), Taktbewertungen der eigenen Schläge, Fertigkeiten, Gegenstände und den Ausgang.
// tools/sim/protokoll_vergleich.mjs spielt dieselbe Lage mit der Simulation nach und stellt beides gegenüber.
//
// - Läuft nur, wenn eine Ablage gesetzt ist (state.kprotSink, im Spiel aus main.js). Simulationen und Tests ohne
//   Ablage zahlen nichts.
// - Mitschreiben sind nur Zähler-Additionen; das Speichern passiert einmal am Kampfende, verzögert (kein Ruckler).
// - Begrenzt: höchstens KPROT_MAX Kämpfe (älteste fallen raus), je Kampf höchstens KPROT_RUNDEN Runden im Detail.
// - Pro Gerät (localStorage), nicht im Spielstand und nicht in der Cloud. Ändert keine Spielwerte.

import { KAPITEL_FLAGS } from './Statistik.js';
import { tempoFaktor } from './Zugang.js';

export const KPROT_VERSION = 1;
export const KPROT_KEY = 'nebelakten-kampfprotokoll';
export const KPROT_MAX = 150;
export const KPROT_RUNDEN = 60;
/** Gegenstände dieser Arten gehören zur Lage (alles andere, z. B. Zutaten und Beweise, ändert im Kampf nichts). */
const LAGE_ARTEN = new Set(['weapon', 'gear', 'artifact', 'consumable']);
/** Passive, die für die Lesbarkeit mitgeschrieben werden (die Sim rechnet sie aus der Lage selbst nach). */
const PASSIV = ['dmg_mult', 'damage_taken', 'occult_mult', 'atk', 'dodge_window', 'heal_bonus', 'ap_start', 'ap_max'];

const rund = (v, k = 100) => Math.round(v * k) / k;
const plus = (o, k, n = 1) => { o[k] = (o[k] ?? 0) + n; };

/** Lage eines Spielers (im Kontext dieses Spielers aufrufen). */
export function spielerLage(s) {
  const inv = {};
  const artefakte = [];
  const traenke = {};
  for (const [id, n] of Object.entries(s.inventory ?? {})) {
    const kind = s.item?.(id)?.kind;
    if (!LAGE_ARTEN.has(kind) || !(n > 0)) continue;
    inv[id] = n;
    if (kind === 'artifact' && !(s.setAside ?? []).includes(id)) artefakte.push(id);
    if (kind === 'consumable') traenke[id] = n;
  }
  const pw = s.pathway?.id ? s.pathway : null;
  const passiv = {};
  for (const k of PASSIV) passiv[k] = rund(s.passive?.(k) ?? 0);
  return {
    pfad: pw?.id ?? null,
    seq: pw?.seq ?? null,
    verdauung: pw ? rund(pw.digestion ?? 0, 10) : null,
    gestalt: !!pw?.form,
    waffe: s.weapon ?? null,
    waffeAtk: s.weaponStats?.().atk ?? null,
    kleidung: { ...(s.gear ?? {}) },
    artefakte,
    traenke,
    hp: s.hp,
    maxHp: s.maxHp,
    nerven: s.composure,
    maxNerven: s.maxComposure?.() ?? null,
    unruhe: rund(s.unruhe ?? 0, 10),
    passiv,
    // Zum Nachbauen in der Simulation (tools/sim/protokoll_vergleich.mjs)
    lage: {
      pathway: pw ? JSON.parse(JSON.stringify(pw)) : null,
      inventory: inv,
      weapon: s.weapon ?? null,
      gear: { ...(s.gear ?? {}) },
      corrupted: { ...(s.corrupted ?? {}) },
      setAside: [...(s.setAside ?? [])],
      buffs: JSON.parse(JSON.stringify(s.buffs ?? {})),
      macken: JSON.parse(JSON.stringify(s.macken ?? [])),
    },
  };
}

const leereSeite = () => ({
  schaden: 0, gekappt: 0, schlaege: 0, kassiert: 0, abwehr: { parry: 0, dodge: 0, miss: 0 }, perfektAusweichen: 0,
  unparierbar: 0, erschoepft: 0, takt: { meister: 0, perfect: 0, good: 0, miss: 0 }, fertigkeiten: {}, gegenstaende: {},
  gegenschlaege: 0, zuBoden: 0,
});

/** Schreibt einen Kampf mit. Wird vom Combat-Konstruktor angelegt, wenn state.kprotSink gesetzt ist. */
export class KampfRekorder {
  constructor(c) {
    const s = c.state;
    const enc = c.enc;
    this.c = c;
    this.t0 = Date.now();
    this.sp = {};
    this.runden = [];
    this.lauf = null;
    this.ereignisse = 0;
    const real = (n) => (c.alsP2 ? 2 : n);
    const spieler = {};
    for (const n of Object.keys(c.fighters).map(Number)) {
      spieler[real(n)] = c.on(n, () => spielerLage(s));
      this.sp[n] = leereSeite();
    }
    let tempo = null;
    try { tempo = JSON.parse(globalThis.localStorage?.getItem('nebelakten-zugang') ?? 'null')?.tempo ?? 'normal'; } catch { /* egal */ }
    this.daten = {
      v: KPROT_VERSION,
      zeit: new Date(this.t0).toISOString(),
      gegner: c.id,
      name: enc.name,
      gruppe: c.foes.map((f) => f.id ?? null).filter(Boolean),
      rang: enc.boss ? 'boss' : enc.elite ? 'elite' : 'normal',
      kapitel: enc.chapter ?? KAPITEL_FLAGS.find(([, f]) => !s.flags?.has?.(f))?.[0] ?? 7, // laufendes Kapitel
      zone: enc.zone ?? null,
      ort: s.map ?? null,
      gegnerHp: c.foes.reduce((a, f) => a + (f.enemy?.maxHp ?? 0), 0) || c.enemy.maxHp,
      koop: c.duo,
      koopHpMult: rund(c.duoHpMult ?? 1),
      maxRundenSchaden: c.maxRoundDmg || 0,
      panzer: c.armor || 0,
      schwachstelle: !!c.weak,
      okkult: !!c.enemy.occult,
      wetter: c.wetter ? { art: c.wetter.art ?? null, nebelnacht: !!c.wetter.nebelnacht } : null,
      pruefung: c.rules ? Object.keys(c.rules).filter((k) => c.rules[k]) : null,
      tempo,
      schwierigkeit: s.grad?.() ?? 'normal', // Schwierigkeitsgrad des Spielstands (core/Schwierigkeit.js)
      testmodus: !!s.testmodus,
      spieler,
    };
  }

  /** Index des Kämpfers, dem gerade etwas zugeschrieben wird. */
  wer() { return this.c.cur ?? this.c.actor ?? 1; }

  runde() {
    if (!this.lauf) this.lauf = { r: this.c.round, schaden: {}, dot: 0, gekappt: 0, kassiert: {} };
    return this.lauf;
  }

  /** Netzdiagnose: echte Millisekunden zum Einschlag bzw. Goldzentrum; negative Werte sind zu früh. */
  gastEingabe(art, abstand, gast, wertung) {
    const r = this.runde();
    const tempo = gast?.tempo ?? tempoFaktor();
    (r.gastTiming ??= []).push({
      art, abstandNachAusgleichMs: Math.round(abstand / tempo), ausgleichMs: Math.round((gast?.ausgleich ?? 0) / tempo), wertung,
    });
  }

  /** Schaden am Gegner (aus hurtEnemy). */
  treffer(dmg, gekappt, dot) {
    if (!(dmg > 0) && !(gekappt > 0)) return;
    this.ereignisse += 1;
    const r = this.runde();
    if (dot) { r.dot += dmg; return; }
    const n = this.wer();
    const z = this.sp[n] ?? this.sp[1];
    z.schaden += dmg;
    z.gekappt += gekappt;
    plus(r.schaden, n, dmg);
    r.gekappt += gekappt;
  }

  /** Ein abgewehrter oder kassierter Schlag (aus resolveHit). */
  abwehr(n, attack, res) {
    if (!res) return;
    this.ereignisse += 1;
    const z = this.sp[n] ?? this.sp[1];
    z.schlaege += 1;
    const k = res.result === 'parry' || res.result === 'dodge' ? res.result : 'miss';
    z.abwehr[k] += 1;
    if (res.note === 'unparryable') z.unparierbar += 1;
    if (res.note === 'exhausted') z.erschoepft += 1;
    if (res.perfekt) z.perfektAusweichen += 1;
    if (res.damage > 0) { z.kassiert += res.damage; plus(this.runde().kassiert, n, res.damage); }
    if (res.down) z.zuBoden += 1;
  }

  /** Eine Fertigkeit oder der einfache Angriff mit den Taktbewertungen. */
  fertigkeit(n, id, grades) {
    this.ereignisse += 1;
    const z = this.sp[n] ?? this.sp[1];
    plus(z.fertigkeiten, id);
    for (const g of grades ?? []) if (g in z.takt) z.takt[g] += 1;
  }

  gegenstand(n, id) {
    this.ereignisse += 1;
    plus((this.sp[n] ?? this.sp[1]).gegenstaende, id);
  }

  gegenschlag(n) { (this.sp[n] ?? this.sp[1]).gegenschlaege += 1; }

  /** Rundenende: Zwischenstand der Runde festhalten. */
  rundeZu() {
    const r = this.lauf;
    this.lauf = null;
    if (!r) return;
    const c = this.c;
    r.hp = {};
    for (const n of Object.keys(c.fighters).map(Number)) r.hp[n] = c.on(n, () => c.state.hp);
    r.gegnerHp = c.foes.reduce((a, f) => a + Math.max(0, f.enemy?.hp ?? 0), 0);
    if (this.runden.length < KPROT_RUNDEN) this.runden.push(r);
    else this.gekuerzt = true;
  }

  /** Kampfende (vor den Aufräumarbeiten in finish). Gibt den fertigen Eintrag zurück oder null (Sofortsieg ohne Kampf). */
  ende() {
    const c = this.c;
    if (!this.ereignisse && !this.runden.length) return null; // Gestalt-Sofortsieg, Zusammenbruch ohne Kampf
    this.rundeZu();
    const real = (n) => (c.alsP2 ? 2 : n);
    const d = this.daten;
    d.ausgang = c.outcome ?? 'abgebrochen';
    d.regelbruch = c.ruleBroken ?? null;
    d.runden = c.round;
    d.dauerSek = Math.round((Date.now() - this.t0) / 1000);
    d.ueberfall = !!c.ambushed;
    d.gegnerHpRest = c.foes.reduce((a, f) => a + Math.max(0, f.enemy?.hp ?? 0), 0);
    for (const n of Object.keys(c.fighters).map(Number)) {
      const z = this.sp[n];
      const p = d.spieler[real(n)];
      const ab = z.abwehr;
      const takt = Object.values(z.takt).reduce((a, v) => a + v, 0);
      Object.assign(p, z, {
        hpEnde: c.on(n, () => c.state.hp),
        quote: {
          pariert: z.schlaege ? rund(ab.parry / z.schlaege) : null,
          ausgewichen: z.schlaege ? rund(ab.dodge / z.schlaege) : null,
          kassiert: z.schlaege ? rund(ab.miss / z.schlaege) : null,
          taktGut: takt ? rund((z.takt.good + z.takt.perfect + z.takt.meister) / takt) : null,
          taktPerfekt: takt ? rund((z.takt.perfect + z.takt.meister) / takt) : null,
        },
        schadenJeRunde: c.round ? Math.round(z.schaden / c.round) : 0,
        traenkeGenutzt: Object.entries(z.gegenstaende).reduce((a, [id, k]) => a + (c.state.item?.(id)?.heal ? k : 0), 0),
      });
    }
    d.verlauf = this.runden.map((r) => ({ ...r, schaden: mapReal(r.schaden, real), kassiert: mapReal(r.kassiert, real), hp: mapReal(r.hp, real) }));
    if (this.gekuerzt) d.verlaufGekuerzt = true;
    return d;
  }
}

const mapReal = (o, real) => Object.fromEntries(Object.entries(o ?? {}).map(([n, v]) => [real(Number(n)), v]));

// ---------------------------------------------------------------------------------------------------------------
// Ablage (pro Gerät)

/** Ablage über einen Speicher mit getItem/setItem/removeItem (im Spiel localStorage). */
export function kampfprotokollAblage(store, { max = KPROT_MAX, key = KPROT_KEY, later = (fn) => setTimeout(fn, 0) } = {}) {
  let liste = null;
  let offen = false;
  const laden = () => {
    if (liste) return liste;
    try { const v = JSON.parse(store?.getItem(key) ?? '[]'); liste = Array.isArray(v) ? v : []; } catch { liste = []; }
    return liste;
  };
  const schreiben = () => {
    offen = false;
    try { store?.setItem(key, JSON.stringify(liste)); } catch {
      // Speicher voll: ältere Hälfte opfern und noch einmal versuchen
      liste = liste.slice(Math.floor(liste.length / 2));
      try { store?.setItem(key, JSON.stringify(liste)); } catch { /* dann eben nur bis zum Neuladen */ }
    }
  };
  return {
    add(eintrag) {
      if (!eintrag) return;
      const l = laden();
      l.push(eintrag);
      if (l.length > max) l.splice(0, l.length - max);
      if (!offen) { offen = true; later(schreiben); }
    },
    alle: () => laden().slice(),
    anzahl: () => laden().length,
    leeren() { liste = []; try { store?.removeItem(key); } catch { /* egal */ } },
    /** Datei-Inhalt für den Export. */
    exportText() {
      return JSON.stringify({ art: 'nebelakten-kampfprotokoll', v: KPROT_VERSION, erstellt: new Date().toISOString(), kaempfe: laden() }, null, 1);
    },
  };
}
