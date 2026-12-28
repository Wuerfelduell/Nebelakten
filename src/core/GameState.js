import { hatId, standPosition, texte, zahl } from './SpielstandWerte.js';
import { journalQuestVisible, leftKettlegate } from './journal.js';
// Reiner Spielzustand ohne Phaser-Abhängigkeit, damit er auch in Node-Tests läuft.
import { pathwayMethods } from './Pathways.js';
import { gatheringMethods } from './Gatherings.js';
import { testmodusMethods, testmodusOffen } from './Testmodus.js';
import { schwierigkeitMethods, normGrad } from './Schwierigkeit.js';
import { auctionMethods } from './Auction.js';
import { probeMethods } from './Proben.js';
import { artisanMethods } from './Artisan.js';
import { wantedMethods } from './Wanted.js';
import { kahnMethods } from './Kahn.js';
import { newspaperMethods } from './Newspapers.js';
import { signalMethods } from './Signals.js';
import { claimMethods } from './Claims.js';
import { signalRouteMethods } from './SignalRoutes.js';
import { claimEinbauMethods } from './ClaimsEinbau.js';
import { wetterMethods } from './Wetter.js';
import { clockMethods, NIGHT_FLAG, VOLATILE_FLAGS, OBSOLETE_FLAG } from './Clock.js';
import { bondMethods } from './Bonds.js';
import { lagerfeuerMethods } from './Lagerfeuer.js';
import { pfadHandelMethods } from './PfadHandel.js';
import { relationMethods } from './Relations.js';
import { artifactMethods } from './Artifacts.js';
import { partyMethods } from './Party.js';
import { gearMethods, emptyGearSets } from './Gear.js';
import { vergleichMethods } from './Vergleich.js';
import { corruptionMethods } from './Corruption.js';
import { talentMethods, CONCLUSION_SCHILLING, CONCLUSION_GELD } from './Talents.js';
import { sektenMethods } from './Sekten.js';
import { sudeMethods } from './Sude.js';
import { formelHerkunftMethods } from './FormelHerkunft.js';
import { seq5Methods } from './Seq5.js';
import { seq4Methods } from './Seq4.js';
import { erfolgeMethods } from './Erfolge.js';
import { postMethods } from './Post.js';
import { tiereMethods } from './Tiere.js';
import { fahrendeAuktionMethods } from './FahrendeAuktion.js';
import { hausMethods } from './Haus.js';
import { nebelseiteMethods } from './Nebelseite.js';
import { benannteMethods } from './Benannte.js';
import { seqHochMethods } from './SeqHoch.js';
import { verdauProbeMethods } from './VerdauProbe.js';
import { heimkehrMethods } from './Heimkehr.js';
import { HEIMKEHR_SEQ } from '../data/seq3Weg.js';
import { bedarfMethods } from './Bedarf.js';
import { invKomfortMethods, emptyInvNeu, cleanInvNeu } from './InvKomfort.js';
import { bestiarMethods } from './Bestiar.js';
import { splitMethods } from './Split.js';
import { mackenMethods } from './Macken.js';
import { launenMethods } from './Launen.js';
import { rivaleMethods } from './Rivale.js';
import { kopfgeldjaegerMethods } from './Kopfgeldjaeger.js';
import { geruechtMethods, paktMethods } from './Geruechte.js';
import { lexikonMethods } from './Lexikon.js';
import { kartennotizenMethods } from './Kartennotizen.js';
import { statistikMethods } from './Statistik.js';
import { chiffreMethods } from './Chiffre.js';
import { starlingBogenMethods } from './StarlingBogen.js';
import { CALDERWICK_WELT_FLAGS, ALTE_AKTE_FLAGS, SUCHE_FLAG, SPUR_ALT, SUCHE_QUEST, SPUREN_MELDUNG, SPUREN_MELDUNG_FLAG, SUCHE_EFFECTS, SUCHE_TEXT, K3_ENDE_FLAG, K3_ENDE_GESEHEN, K3_ZETTEL_GELESEN, STURZ_ZIEL, k3EndeKarte } from '../data/aufstieg.js';

/** Kurze Rückfrage, wenn man im selben Gespräch ins Menü einer Person zurückkehrt (statt die Begrüßung zu wiederholen). */
export const NOCH_ETWAS = ['„Noch etwas?“', '„Was willst du noch wissen?“', '„Sonst noch was?“', '„Frag ruhig weiter.“', '„Und weiter?“'];

/** Tragkraft in Pfund. Gegenstände ohne eigenes "weight" wiegen je nach Art so viel. */
export const BASE_CARRY = 40;
/** Pfund Tragkraft je Wachstumsstufe des Pfades (jede Sequenz eine, Durchbrüche mehr, siehe growthSteps). */
export const CARRY_PER_STEP = 3;
export const KIND_WEIGHT = { weapon: 4, gear: 2, artifact: 2, consumable: 1, potion: 1, ingredient: 0.5, trophy: 2, formula: 0, key: 0 };
//
// Begriffe:
// - Hinweis (clue): eine einzelne Quelle, z. B. eine Spur oder eine Zeugenaussage.
// - Information (fact): die Behauptung, die ein Hinweis stützt. Mehrere Hinweise
//   können dieselbe Information stützen. 1 Quelle = Vermutung, ab 2 Quellen = sehr
//   wahrscheinlich. Falsche Informationen können widerlegt werden.
// - Schlussfolgerung (deduction): entsteht im Notizbuch aus zwei Informationen.
//   Sie gilt als gesichert, wenn beide Informationen sehr wahrscheinlich sind.
// - Ansehen (honor): Ruf bei der Polizei. Höhere Ränge öffnen Akten und Gespräche.
// - Leben (hp) und Inventar: Gegenstände heilen, beruhigen die Nerven oder helfen im Kampf.

export const COMPOSURE_MAX = 100; // Grundwert; der echte Höchstwert ist maxComposure() (wächst mit den Sequenzen)
export const VISION_DRAIN_PER_SEC = 6; // Seb 2026-11-13: war 9, Geistsicht zog zu viel
// Gewöhnung an die Geistsicht: jede Sequenz nach der ersten senkt den Verbrauch um 10 %, höchstens auf die Hälfte.
export const VISION_HABIT_STEP = 0.1;
export const VISION_HABIT_MIN = 0.5;
export const VISION_REGEN_PER_SEC = 6;
export const LIKELY_SOURCES = 2;
/** Zwischenspeicher: Hinweise je Information, je Inhaltsobjekt (siehe factClueTotal). */
const FAKT_HINWEISE = new WeakMap();
/** Anteil, zu dem Ansehens-Gewinne zählen (Verluste zählen voll). So kommt Rang 4 etwa ab Fall 6/7, nicht schon nach Fall 3. */
export const HONOR_GAIN = 0.25;
export const SAVE_VERSION = 4;
/**
 * Stand der Lade-Migrationen (tests/alte_spielstaende.test.js). SAVE_VERSION bleibt 4, damit eine ältere, noch vom Service Worker
 * gelieferte Spielfassung neue Stände weiter lädt; `rev` zählt nur mit. Ältere Stände (ohne `rev` oder kleiner) sichert main.js vor
 * dem ersten Laden unter `<Schlüssel>-sicherung`. Hochzählen, wenn load() alte Stände umbaut.
 */
export const SAVE_REV = 1;
export const DEFAULT_HP = 40;

/** Von Seb gestrichene Aufträge (2026-11-12): Trichter und Drehscheibe in Dunscar. */
// Seb 2026-11-12: Zug-/Hör-Story in Dunscar gestrichen (k3a_akt1–5, Koop-Schleuse); Kapitel 3 = Rache an Starling (k3_rache)
export const GESTRICHENE_AUFTRAEGE = ['k3n_drehscheibe', 'koop_ds_horchen', 'koop_ds_schleuse', 'k3a_akt1', 'k3a_akt2', 'k3a_akt3', 'k3a_akt4', 'k3a_akt5'];
// Seb 2026-11-27: die Zug-Geschichte ist als freiwillige Nebengeschichte zurück (k3z_akt1–5, Start bei Pfiff, Fallakte k3_nachtzug, kein Kapitelende)
/** Flags, die Dunscars Welt so stellen, als liefe die Zug-Geschichte ohne dich weiter (öffnet Prüfungen, Aufträge, Gerede). */
export const DUNSCAR_WELT_FLAGS = ['k3a_akt1_done', 'k3a_akt2_done', 'k3a_akt3_done', 'k3a_akt4_done'];
// Seb 28.12.: Gerede, Einwohner, Zeitung und der Hüterkampf am Bahnhof folgen dem Stand der Nachtzug-Geschichte (k3w_stufe1–4,
// gesetzt mit k3z_akt1–4_done), nicht mehr der Ankunft. Prüfungen, Aufträge, Kopfgelder und Figuren bleiben ab der Ankunft offen.
export const nachtzugStufen = (flags) => [1, 2, 3, 4].filter((n) => flags.has(`k3z_akt${n}_done`) && !flags.has(`k3w_stufe${n}`)).map((n) => `k3w_stufe${n}`);

export class GameState {
  constructor(content) {
    this.content = content;
    this.listeners = new Map();
    this.reset();
  }

  reset() {
    const s = this.content.start;
    this.erfolgZaehler = {};
    this.erfolgeSlot = []; // Erfolge dieses Spielstands (core/Erfolge.js)
    this.statDaten = null; // Statistik und Kapitelrückblicke (core/Statistik.js)
    this.testmodus = false;
    this.schwierigkeit = 'normal'; // Schwierigkeitsgrad (core/Schwierigkeit.js), alte Stände ohne Feld: Normal
    this.rivalen = {}; // Rivale auf dem eigenen Pfad (core/Rivale.js)
    this.tiere = { owned: {}, aktiv: null, fundTag: -1 }; // Codex DF: Tiergefährten
    this.bestiar = {}; // Bestiarium: Begegnungen und Siege je Gegnerart (core/Bestiar.js)
    this.loadKartennotizen(null); // eigene Markierungen auf den Stadtkarten (core/Kartennotizen.js)
    this.loadLexikon(null); // Lexikon: freie und gelesene Einträge (core/Lexikon.js)
    this.loadWetter(null); // Schlaf-Abklingzeit und Traumnacht
    this.loadLagerfeuer(null); // Gespräche am Feuer (gehörte Runden)
    this.loadPost(null);
    this.map = s.map;
    this.spawn = s.spawn;
    this.clues = [];
    this.conclusions = [];
    this.flags = new Set();
    this.quests = {}; // id -> 'active' | 'done' | 'failed'
    this.honor = s.honor;
    this.honorCarry = 0;
    this.composure = COMPOSURE_MAX;
    this.spiritVision = false;
    this.endings = {}; // caseId -> endingId
    this.position = null;
    this.pfadHandel = {}; // Pfadgänger: laufende Aufgaben (core/PfadHandel.js)
    this.resetSude();
    this.maxHp = s.hp ?? DEFAULT_HP;
    this.hp = this.maxHp;
    this.inventory = { ...(s.items ?? {}) }; // id -> Anzahl
    this.storage = {}; // Lagerschrank im eigenen Büro: id -> Anzahl
    this.stashes = {}; // weitere Verstecke (z. B. der Torfkahn in Wexmoor): ort -> { id -> Anzahl }
    this.weapon = s.weapon ?? null;
    this.gear = { hut: null, mantel: null, amulett: null }; // angelegte Kleidung (Gear.js)
    this.gearSets = emptyGearSets(); // Ausrüstungs-Sets Kampf/Tragen (Gear.js)
    this.invNeu = emptyInvNeu(); // „neu“-Markierung im Inventar (InvKomfort.js)
    this.pendingCombat = null;
    this.tracked = null; // verfolgter Auftrag (Journal-Wegweiser)
    this.random = Math.random; // in Tests austauschbar
    for (const q of s.quests ?? []) this.quests[q] = 'active';
    this.tracked = s.quests?.[0] ?? null;
    this.resetCorruption();
    this.resetPathway();
    this.resetTalents(); // Welt-Fähigkeiten: Abklingzeiten, Buffs, Sichtbarkeit
    this.resetGatherings();
    this.resetWanted();
    this.resetSekten(); // BQ: Sekten-Umtriebe
    this.resetBonds();
    this.resetRelations();
    this.resetParty();
    this.resetClaims(); // Paket BG
    this.resetPapers();
    this.resetSignal();
    this.resetSignalRoutes(); // Paket BN
    this.pendingTravel = null;
  }

  // --- Events -------------------------------------------------------------
  on(event, fn) {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event).add(fn);
    return () => this.listeners.get(event)?.delete(fn);
  }

  emit(event, payload) {
    for (const fn of this.listeners.get(event) ?? []) fn(payload);
  }

  /** DS: Klang aus den Kernmodulen (Rituale, Proben, Sude). core/sounds.js wireSounds spielt ihn; opts: { variant, delay, volume }. */
  sfx(id, opts = {}) {
    if (id) this.emit('sfx', { id, ...opts });
  }

  // --- Nachschlagen ----------------------------------------------------------
  clue(id) {
    return this.content.clues[id];
  }

  fact(id) {
    return this.content.facts[id];
  }

  deduction(id) {
    return this.content.deductions.find((d) => d.id === id);
  }

  hasClue(id) {
    return this.clues.includes(id);
  }

  hasConclusion(id) {
    return this.conclusions.includes(id);
  }

  // --- Informationen & Quellen ------------------------------------------------
  factSources(factId) {
    return this.clues.filter((c) => this.clue(c).fact === factId);
  }

  /** 'unknown' | 'suspected' | 'likely' | 'refuted' */
  factStatus(factId) {
    const f = this.fact(factId);
    const n = this.factSources(factId).length;
    if (n === 0) return 'unknown';
    const refuted = (f.refuted_by ?? []).some((c) => this.hasClue(c))
      || (f.refuted_if_likely ?? []).some((other) => this.factStatus(other) === 'likely');
    if (refuted) return 'refuted';
    return n >= LIKELY_SOURCES ? 'likely' : 'suspected';
  }

  /** Anzahl aller Hinweise im Spiel, die factId belegen (Codex-Gesamtprüfung 12.12., zwischengespeichert je Inhalt). */
  factClueTotal(factId) {
    const clues = this.content.clues ?? {};
    let m = FAKT_HINWEISE.get(clues);
    if (!m || m.size0 !== Object.keys(clues).length) {
      m = new Map();
      for (const c of Object.values(clues)) if (c?.fact) m.set(c.fact, (m.get(c.fact) ?? 0) + 1);
      m.size0 = Object.keys(clues).length;
      FAKT_HINWEISE.set(clues, m);
    }
    return m.get(factId) ?? 0;
  }

  /** Gibt es zu factId noch einen Hinweis, den du nicht hast (also überhaupt eine weitere Quelle)? */
  hasOpenSource(factId) {
    return this.factClueTotal(factId) > this.factSources(factId).length;
  }

  /**
   * Kann factId noch „sehr wahrscheinlich“ werden? Nein, wenn sie widerlegt ist oder das Spiel weniger als zwei Quellen
   * dafür hat. Viele Informationen haben bewusst nur eine Quelle: Dann darf kein Tipp nach einer zweiten suchen lassen.
   */
  factCanBeLikely(factId) {
    const st = this.factStatus(factId);
    if (st === 'likely') return true;
    if (st === 'refuted') return false;
    return this.factClueTotal(factId) >= LIKELY_SOURCES;
  }

  /** Kann die Schlussfolgerung überhaupt gesichert werden (mindestens ein Paar, dessen beide Informationen es können)? */
  canBecomeCertain(deductionId) {
    const d = this.deduction(deductionId);
    return !!d && d.pairs.some((pair) => pair.every((f) => this.factCanBeLikely(f)));
  }

  knownFacts(caseId) {
    const seen = new Set(this.clues.map((c) => this.clue(c).fact));
    return Object.keys(this.content.facts).filter((f) => seen.has(f) && (!caseId || this.fact(f).case === caseId || this.crossListed(f, caseId)));
  }

  /**
   * Querverbindung: Eine Information aus einem anderen Fall taucht auch in caseId auf, sobald ihre Bedingung erfüllt ist
   * (fact.also = [{ case, ...Bedingungen }]). So hängen zwei Fälle zusammen, die erst nichts miteinander zu tun haben.
   */
  /** Alle aktiven Querverbindungen bekannter Informationen als Set "fact>case". */
  crossLinks() {
    const out = new Set();
    for (const f of this.knownFacts()) for (const a of this.fact(f).also ?? []) if (this.meets(a)) out.add(`${f}>${a.case}`);
    return out;
  }

  crossListed(factId, caseId) {
    return (this.fact(factId).also ?? []).some((a) => a.case === caseId && this.meets(a));
  }

  /** Eine Schlussfolgerung ist gesichert, wenn ein Paar komplett "sehr wahrscheinlich" ist. */
  isCertain(deductionId) {
    if (!this.hasConclusion(deductionId)) return false;
    return this.deduction(deductionId).pairs.some(([a, b]) => this.factStatus(a) === 'likely' && this.factStatus(b) === 'likely');
  }

  /** Alle geschriebenen Hinweise einer Information sind gefunden: mehr Quellen gibt es im Spiel nicht. */
  factExhausted(factId) {
    return Object.entries(this.content.clues).every(([id, c]) => c.fact !== factId || this.hasClue(id));
  }

  /**
   * Bewusst offene Schlussfolgerung (deduction.offen): gezogen, nicht gesichert, und für ein nicht widerlegtes Paar
   * sind alle geschriebenen Hinweise gefunden. Notizbuch: „Offen · alle bekannten Spuren geprüft“. Tipps schicken
   * dann nicht mehr nach einer zweiten Quelle, die es nicht gibt.
   */
  isOpenEnded(deductionId) {
    const d = this.deduction(deductionId);
    if (!d?.offen || !this.hasConclusion(deductionId) || this.isCertain(deductionId)) return false;
    return d.pairs.some((p) => p.every((f) => this.factStatus(f) !== 'refuted' && this.factExhausted(f)));
  }

  /** Gezogen, aber jedes Paar enthält inzwischen eine widerlegte Information (falsche Fährte). */
  isRefutedConclusion(deductionId) {
    const d = this.deduction(deductionId);
    if (!d || !this.hasConclusion(deductionId)) return false;
    return d.pairs.every((p) => p.some((f) => this.factStatus(f) === 'refuted'));
  }

  /** Nichts mehr zu tun: gesichert oder bewusst offen mit allen Spuren. */
  isSettled(deductionId) {
    return this.isCertain(deductionId) || this.isOpenEnded(deductionId);
  }

  /** Fügt einen Hinweis hinzu. Gibt true zurück, wenn er neu war. */
  addClue(id) {
    const clue = this.clue(id);
    if (!clue) throw new Error(`Unbekannter Hinweis: ${id}`);
    if (this.hasClue(id)) return false;
    const before = this.snapshotFacts();
    const crossBefore = this.crossLinks();
    this.clues.push(id);
    this.emit('clue', id);
    // Neue Querverbindungen zwischen Fällen melden
    for (const link of this.crossLinks()) if (!crossBefore.has(link)) this.emit('cross', { fact: link.split('>')[0], case: link.split('>')[1] });
    // Statuswechsel aller Informationen melden (auch indirekt widerlegte)
    for (const [f, old] of before) {
      const now = this.factStatus(f);
      if (now !== old) {
        this.emit('fact', { id: f, status: now, previous: old });
        if (now === 'likely') this.act('fact_likely');
        if (now === 'refuted') this.act('fact_refuted');
      }
    }
    this.act('clue');
    return true;
  }

  snapshotFacts() {
    return Object.keys(this.content.facts).map((f) => [f, this.factStatus(f)]);
  }

  addConclusion(id) {
    const d = this.deduction(id);
    if (!d) throw new Error(`Unbekannte Schlussfolgerung: ${id}`);
    if (this.hasConclusion(id)) return false;
    this.conclusions.push(id);
    this.emit('conclusion', id);
    this.addHonor((d.honor ?? 2) + (d.honor === 0 ? 0 : this.passive('conclusion_honor')), `Schlussfolgerung: ${d.name}`);
    // Ab Wexmoor zählt Ansehen nicht mehr: Wer für Schlussfolgerungen Ansehen bekäme, bekommt dort Schilling von Informanten
    const bonus = d.honor === 0 || !this.flags.has('kapitel1_done') ? 0 : this.passive('conclusion_honor');
    if (bonus > 0) this.addMoney(bonus * CONCLUSION_SCHILLING, { reason: `Informanten zahlen: ${d.name}` });
    // Pfad-Fähigkeiten ohne Ansehen (`conclusion_money`): Schilling je Schlussfolgerung, in jeder Stadt
    const geld = d.honor === 0 ? 0 : this.passive('conclusion_money');
    if (geld > 0) this.addMoney(geld * CONCLUSION_GELD, { reason: `Informanten zahlen: ${d.name}` });
    this.act('conclusion');
    return true;
  }

  /**
   * Verknüpft zwei Informationen im Notizbuch.
   * Ergebnis: { result: 'new' | 'known' | 'none' | 'refuted', deduction? }
   */
  combine(a, b) {
    if (a === b) return { result: 'none' };
    const sa = this.factStatus(a);
    const sb = this.factStatus(b);
    if (sa === 'unknown' || sb === 'unknown') return { result: 'none' };
    if (sa === 'refuted' || sb === 'refuted') return { result: 'refuted' };
    const match = this.content.deductions.find((d) =>
      d.pairs.some(([x, y]) => (x === a && y === b) || (x === b && y === a)),
    );
    if (!match) return { result: 'none' };
    if (this.hasConclusion(match.id)) return { result: 'known', deduction: match };
    this.addConclusion(match.id);
    return { result: 'new', deduction: match };
  }

  /** Auto-Verknüpfen gibt es erst ab Wexmoor (Kapitel 2): In Kettlegate soll man die Paare noch selbst finden. */
  autoLinkFrei() {
    return leftKettlegate(this);
  }

  /**
   * Auto-Verknüpfen: zieht alle Schlussfolgerungen eines Falls, deren Informationen bekannt und nicht widerlegt sind.
   * Ergebnis: { result: 'new' | 'nothing' | 'locked', deductions: [...] }
   */
  autoCombine(caseId) {
    if (!this.autoLinkFrei()) return { result: 'locked', deductions: [] };
    const usable = (f) => !['unknown', 'refuted'].includes(this.factStatus(f));
    const found = [];
    for (const d of this.content.deductions) {
      if (caseId && d.case !== caseId) continue;
      if (this.hasConclusion(d.id)) continue;
      if (d.pairs.some(([a, b]) => usable(a) && usable(b))) { this.addConclusion(d.id); found.push(d); }
    }
    return { result: found.length ? 'new' : 'nothing', deductions: found };
  }

  // --- Ansehen -----------------------------------------------------------------
  rank(honor = this.honor) {
    const ranks = this.content.ranks;
    let r = ranks[0];
    for (const x of ranks) if (honor >= x.min) r = x;
    return r;
  }

  nextRank() {
    return this.content.ranks.find((r) => r.min > this.honor) ?? null;
  }

  /**
   * Ansehen ändern. Gewinne zählen nur zu HONOR_GAIN (Rest wird mitgenommen), damit die Ränge
   * über das ganze Kapitel verteilt kommen und nicht schon nach Fall 3 voll sind. Verluste zählen voll.
   * Gibt die tatsächliche Änderung zurück.
   */
  addHonor(delta, reason) {
    if (!delta) return 0;
    if (delta < 0) delta = Math.round(delta * this.passive('honor_loss'));
    else {
      const raw = delta * HONOR_GAIN + (this.honorCarry ?? 0);
      delta = Math.floor(raw);
      this.honorCarry = raw - delta;
    }
    if (!delta) return 0;
    const before = this.rank();
    const old = this.honor;
    this.honor = Math.max(0, Math.min(100, this.honor + delta));
    delta = this.honor - old;
    this.emit('honor', { delta, reason, value: this.honor });
    const after = this.rank();
    if (after !== before) this.emit('rank', { rank: after, up: after.min > before.min });
    return delta;
  }

  // --- Bedingungen & Effekte -------------------------------------------------------
  /** Prüft alle bekannten Bedingungsschlüssel eines Objekts (Dialogoption, Objekt, ...). */
  meets(o) {
    if (!o) return true;
    const all = (list, test) => (list ?? []).every(test);
    const none = (list, test) => !(list ?? []).some(test);
    const known = (f) => this.factStatus(f) !== 'unknown';
    return (
      all(o.requires_clues, (c) => this.hasClue(c)) &&
      (!o.requires_any_clues || o.requires_any_clues.some((c) => this.hasClue(c))) &&
      all(o.requires_facts, known) &&
      all(o.requires_likely, (f) => this.factStatus(f) === 'likely') &&
      all(o.requires_suspected, (f) => this.factStatus(f) === 'suspected') &&
      all(o.requires_conclusions, (c) => this.hasConclusion(c)) &&
      all(o.requires_certain, (c) => this.isCertain(c)) &&
      all(o.requires_flags, (f) => this.flags.has(f)) &&
      (!o.requires_n_flags || o.requires_n_flags.of.filter((f) => this.flags.has(f)).length >= o.requires_n_flags.n) && // mindestens n dieser Flags
      all(o.requires_quests_active, (q) => this.quests[q] === 'active') &&
      (!o.requires_any_quests_active || o.requires_any_quests_active.some((q) => this.quests[q] === 'active')) &&
      all(o.requires_quests_done, (q) => this.quests[q] === 'done') &&
      (o.requires_honor === undefined || this.honor >= o.requires_honor) &&
      (o.max_honor === undefined || this.honor < o.max_honor) &&
      (o.requires_season === undefined || o.requires_season.includes(this.season())) && // CN: Kastanienröster nur Herbst/Winter
      none(o.hide_if_clues, (c) => this.hasClue(c)) &&
      none(o.hide_if_flags, (f) => this.flags.has(f)) &&
      none(o.hide_if_conclusions, (c) => this.hasConclusion(c)) &&
      none(o.hide_if_quests, (q) => this.quests[q] !== undefined) &&
      all(o.requires_items, (i) => this.itemCount(i) > 0) &&
      (o.requires_money === undefined || this.money >= o.requires_money) &&
      (o.requires_money_below === undefined || this.money < o.requires_money_below) &&
      (o.requires_beyonder === undefined || this.isBeyonder() === o.requires_beyonder) &&
      none(o.hide_if_items, (i) => this.itemCount(i) > 0) &&
      (o.requires_nerves === undefined || this.composure >= o.requires_nerves) &&
      (o.max_nerves === undefined || this.composure < o.max_nerves) &&
      (o.requires_gathering === undefined || this.gatheringOpen(o.requires_gathering) && this.isMember(o.requires_gathering)) &&
      (o.requires_gatherings_unlocked === undefined || this.gatheringsUnlocked() === o.requires_gatherings_unlocked) &&
      this.meetsPathway(o.requires_pathway) &&
      (o.requires_einer_pfad === undefined || [this.pathway, ...(this.hasP2?.() ? [this.p2?.pathway] : [])].some((p) => p && o.requires_einer_pfad.includes(p.id))) && // Nebenaufgaben: einer der Spieler geht einen dieser Pfade
      (o.requires_seq === undefined || (!!this.pathway && this.pathway.seq <= o.requires_seq)) && // Halbgott-Prüfung: Sequenz N oder besser, egal welcher Pfad
      (o.requires_seq_ab === undefined || (!!this.pathway && this.pathway.seq >= o.requires_seq_ab)) && // nur bis Sequenz N (z. B. Prüfstein nur Seq 4)
      (o.requires_wanted === undefined || this.wanted >= o.requires_wanted) && // Zelle: ab dieser Fahndungsstufe
      (o.max_wanted === undefined || this.wanted < o.max_wanted) &&
      this.meetsSignal(o) &&
      this.meetsBond(o) &&
      this.meetsRelation(o) &&
      this.meetsClaims(o) && // Paket BG: requires_claim, requires_claim_missing, requires_p2, requires_replacement
      this.meetsSignalRoutes(o) && // Paket BN: requires_route, requires_pattern, requires_binding
      this.meetsDaily(o) && // DR: requires_daily / hide_if_daily (einmal je Spieltag)
      this.meetsPfad(o) && // Pfadgänger: requires_item_counts, requires_artifacts, requires_ph_step
      this.meetsAufstieg(o) && // Zug nach oben: requires_alle_flag, hide_if_alle_flag, requires_einer_unter_seq
      (o.requires_heimkehr === undefined || this.heimkehr() === o.requires_heimkehr) && // Rückreise ab Seq 3 (data/heimkehr.js)
      (o.requires_einer_seq === undefined || this.besteSeq() <= o.requires_einer_seq) && // ein Spieler mindestens Sequenz N (Gebete aus Dunscar ab Seq 2)
      this.meetsGesehen(o) // Gesprächsverlauf: requires_gesehen, requires_any_gesehen, hide_if_gesehen
    );
  }

  /**
   * Gesprächsverlauf (Seb 2026-12-02): Antworten und Texte hängen davon ab, was schon gefragt und erzählt wurde.
   * Schlüssel sind besuchte Gesprächsknoten „dialog.knoten“ (seenNodes, gilt für beide Spieler, auch frühere Gespräche).
   * `requires_gesehen`: alle besucht, `requires_any_gesehen`: mindestens einer, `hide_if_gesehen`: keiner davon besucht.
   */
  meetsGesehen(o) {
    const seen = (k) => !!this.seenNodes?.has(k);
    if (o.requires_gesehen && !o.requires_gesehen.every(seen)) return false;
    if (o.requires_any_gesehen && !o.requires_any_gesehen.some(seen)) return false;
    if (o.hide_if_gesehen && o.hide_if_gesehen.some(seen)) return false;
    return true;
  }

  /**
   * Zug nach oben (data/aufstieg.js): `requires_alle_flag: f` verlangt f_p1 und, wenn Spieler 2 mitspielt, auch f_p2
   * (jeder hat den Schaffner selbst besiegt). `requires_einer_unter_seq: n`: mindestens ein Spieler ist schwächer als
   * Sequenz n (Rückweg für alte Spielstände, die zu früh nach Calderwick kamen). Beide Spieler, egal wer gerade handelt.
   */
  meetsAufstieg(o) {
    const alle = (f) => this.flags.has(`${f}_p1`) && (!this.hasP2?.() || this.flags.has(`${f}_p2`));
    if (o.requires_alle_flag !== undefined && !alle(o.requires_alle_flag)) return false;
    if (o.hide_if_alle_flag !== undefined && alle(o.hide_if_alle_flag)) return false;
    if (o.requires_alle_seq !== undefined) { // Seb 2026-11-18: alle Spieler mindestens Sequenz n (Lock für „Finde Starling“)
      const seqs = [this.pathway, ...(this.hasP2?.() ? [this.p2?.pathway] : [])].map((p) => p?.seq ?? 9);
      if (!seqs.every((q) => q <= o.requires_alle_seq)) return false;
    }
    // Seb 2026-11-27: Verzicht auf Seq 1 (Varrowmouth) nur, solange noch niemand Sequenz n erreicht hat
    if (o.hide_if_einer_seq !== undefined && Math.min(...[this.pathway, ...(this.hasP2?.() ? [this.p2?.pathway] : [])].map((p) => p?.seq ?? 9)) <= o.hide_if_einer_seq) return false;
    if (o.requires_einer_unter_seq !== undefined) {
      const seqs = [this.pathway, ...(this.hasP2?.() ? [this.p2?.pathway] : [])].map((p) => p?.seq ?? 9);
      if (!seqs.some((q) => q > o.requires_einer_unter_seq)) return false;
    }
    return true;
  }

  /**
   * Kapitel 3 (AU/AS): `requires_pathway: [pfad, grenze]` verlangt diesen Pfad mit Sequenz grenze oder besser,
   * ein bloßer Pfadname nur den Pfad. Ohne Pfad gilt die Bedingung als nicht erfüllt.
   */
  meetsPathway(req) {
    if (req === undefined) return true;
    const [pid, max] = Array.isArray(req) ? req : [req, 9];
    return this.pathway?.id === pid && this.pathway.seq <= max;
  }

  /** Erste passende Variante aus einer Liste [{node, ...bedingungen}] oder ein fester String. */
  pick(spec) {
    if (typeof spec === 'string' || spec === undefined || spec === null) return spec;
    // "chance" (0..1) macht eine Variante zum Wagnis: sie greift nur mit dieser Wahrscheinlichkeit.
    // Ein Name statt einer Zahl ("zelle_schloss") holt die Chance aus der Spiellogik (Wanted.js: Pfad, Fahndung).
    return spec.find((v) => this.meets(v) && (v.chance === undefined || this.random() < this.chanceOf(v.chance)))?.node;
  }

  /**
   * Text eines Dialogknotens (Seb 2026-11-13: Gespräche sollen sich nicht gleich anfühlen; 2026-12-02: bedingte Texte).
   * `texte`: Varianten [{text | zufall: [...], ...bedingungen, chance?, erneut?, frueher?}], die erste passende gewinnt.
   *   `erneut: true` gilt nur, wenn man im selben Gespräch zum Knoten zurückkehrt, `erneut: false` nur beim ersten Mal.
   *   `frueher: true` gilt nur, wenn man den Knoten schon in einem früheren Gespräch gesehen hat, `false` nur beim allerersten Mal.
   *   `zufall` wählt zufällig einen Satz aus der Liste (Alltagsvarianten).
   * Kurzformen ohne Liste: `text_erneut` (zurück im selben Gespräch), `text_wieder` (früheres Gespräch, z. B. „Du schon wieder“).
   * Reihenfolge: Varianten mit ausdrücklichem `erneut` > Rückkehr im selben Gespräch (`text_erneut`, sonst bei `auto`
   * ein kurzes „Noch etwas?“ statt der ganzen Begrüßung) > übrige Varianten > `text_wieder` > `text`.
   * `auto` setzt die Oberfläche nur für das Menü einer Person; `erneut_gleich: true` am Knoten schaltet das ab.
   */
  nodeText(node, { erneut = false, frueher = false, auto = false } = {}) {
    const passt = (v) => (v.erneut === undefined || v.erneut === erneut) && (v.frueher === undefined || v.frueher === frueher)
      && this.meets(v) && (v.chance === undefined || this.random() < this.chanceOf(v.chance));
    const satz = (v) => (v.zufall?.length ? v.zufall[Math.floor(this.random() * v.zufall.length) % v.zufall.length] : v.text);
    const varianten = node?.texte ?? [];
    for (const v of varianten) if (v.erneut !== undefined && passt(v) && satz(v)) return satz(v);
    if (erneut && node?.text_erneut) return node.text_erneut;
    if (erneut && auto && !node?.erneut_gleich && !varianten.length) return satz({ zufall: NOCH_ETWAS });
    for (const v of varianten) if (v.erneut === undefined && passt(v) && satz(v)) return satz(v);
    if (frueher && !erneut && node?.text_wieder) return node.text_wieder;
    return node?.text;
  }

  /** Chance einer Wagnis-Variante: Zahl oder benannte Chance (Wanted.escapeChance). */
  chanceOf(c) {
    return typeof c === 'string' ? this.escapeChance(c) : c;
  }

  /**
   * Wendet Effekte an (Dialogknoten, Objekte, Enden). Gibt die neuen Hinweise zurück.
   * nodeKey ("dialog.knoten"): Beziehungswirkungen (`relation`) zählen nur beim ersten Besuch des Knotens.
   */
  applyEffects(e, { nodeKey = null, commandId = null } = {}) {
    if (!e) return [];
    const gained = (e.gives_clues ?? []).filter((c) => this.addClue(c));
    this.erfolgAbschluss(e.sets_flags ?? []);
    for (const f of e.sets_flags ?? []) { this.flags.add(f); this.openClaims(f); } // BG: bewältigte Quelle öffnet Ansprüche
    if (e.signal || e.signal_reserve) this.applySignal(e); // Kapitel 3: Rufladungen
    if (e.learn_pattern || e.reveal_route || e.enter_lock) this.applySignalRoutes(e); // BN: Rufwissen, Route, Schleuse
    for (const f of e.clears_flags ?? []) this.flags.delete(f);
    for (const c of e.gives_conclusions ?? []) this.addConclusion(c); // Überspringen-Knöpfe: Schluss direkt ziehen
    for (const q of e.start_quests ?? []) this.startQuest(q);
    for (const q of e.complete_quests ?? []) this.finishQuest(q, 'done');
    for (const q of e.fail_quests ?? []) this.finishQuest(q, 'failed');
    if (e.honor) this.addHonor(e.honor, e.honor_reason ?? '');
    if (e.tier_claim) this.tierClaim(e.tier_claim); // Codex DF
    for (const [id, n] of Object.entries(e.gives_items ?? {})) this.addItem(id, n);
    if (e.gives_items) this.settleClaims(e.gives_items); // BG: Bestandsauszahlung erfüllt den eigenen Anspruch
    if (e.claim || e.replacement) this.applyClaims(e, { commandId }); // BG: persönliche Abholung bzw. Ersatzprobe (nur mit bestätigtem Befehl)
    for (const [id, n] of Object.entries(e.takes_items ?? {})) this.removeItem(id, n);
    if (e.heal) { this.heal(e.heal === 'full' ? this.maxHp : e.heal); this.healPartner(e.heal); }
    if (e.schlaf) this.ausschlafen?.(); // richtiger Schlaf außerhalb des Betts (Nachtzug): Übermüdung weg (core/Wetter.js)
    if (e.gives_money) this.addMoney(e.gives_money, { loot: true, reason: e.honor_reason ?? '' });
    if (e.takes_money) this.addMoney(-e.takes_money);
    if (e.ending) this.setEnding(e.ending);
    if (e.daily) this.markDaily(e.daily); // DR: tägliche Arbeit oder Fundstelle erledigt
    if (e.damage) this.damage(Math.min(e.damage, this.hp - 1)); // außerhalb des Kampfes nie tödlich
    if (e.nerves) this.setComposure(this.composure + e.nerves);
    // Unruhe trifft nur Pfadgänger; wer keinen Trank hat, verliert stattdessen Nerven.
    if (e.unruhe) { if (this.isBeyonder()) this.setUnruhe(this.unruhe + e.unruhe); else this.setComposure(this.composure - e.unruhe); }
    if (e.combat) this.startCombat(e.combat);
    if (e.digest_pct) this.digestFixed(e.digest_pct); // feste Verdauung aus großen Taten (Dunscar-Anschläge)
    if (e.verdau_probe) this.startVerdauProbe(e.verdau_probe); // Prüfstein im Pfadviertel (core/VerdauProbe.js)
    if (e.nachhall) this.nachhall(e.nachhall); // Nachhall in den alten Städten (data/heimkehr.js)
    if (e.glaeubiger) this.glaeubigerWerden(e.glaeubiger); // Gebete: wem du hilfst, der glaubt an dich
    if (e.starling_beute) this.starlingBeute(e.starling_beute); // Starlings Bogen: Belohnung für den fast unmöglichen Sieg
    if (e.pfad) this.pfadEffect(e.pfad); // Pfadgänger (Wexmoor): Aufgaben, Schritte, Pfand
    // Fahndung: Zahl ≥ 0 = Mindeststufe (Ausbruch, Flucht), negative Zahl = um so viele Stufen senken (Paket AB)
    if (Number.isFinite(e.wanted) && this.policeRules()) this.setWanted(e.wanted < 0 ? Math.max(0, this.wanted + e.wanted) : Math.max(this.wanted, e.wanted), e.wanted_reason ?? '');
    for (const [id, n] of Object.entries(e.bond ?? {})) this.changeBond(id, n); // Einzelgänger: Freund oder Feind; Gefährten (Zunder): nur Vertrauen
    if (e.relation && !(nodeKey && this.seenNodes?.has(nodeKey))) for (const [id, n] of Object.entries(e.relation)) this.changeRelation(id, n); // Beziehung (Stimmung der Figur)
    if (e.travel) this.pendingTravel = e.travel; // Ortswechsel nach dem Fenster (z. B. aus der Zelle)
    // Festnahme aus einem Gespräch oder nach verlorenem Kampf gegen die Streife: Zelle nach dem Fenster
    if (e.arrest && this.policeRules()) { const r = this.arrest(e.arrest === true ? {} : e.arrest); this.pendingTravel = { map: r.map, spawn: r.spawn }; }
    if (e.sets_flags || e.ending) this.checkPapers(); // Paket AD: neue Zeitungsausgabe?
    this.questsAusSchritten();
    this.starlingSpurenMeldung();
    if (gained.length || e.sets_flags || e.start_quests || e.complete_quests || e.honor || e.gives_items || e.takes_items || e.gives_money || e.takes_money || e.daily) this.emit('changed');
    return gained;
  }

  /**
   * Aufträge mit `ende_bei_schritten: true` schließen sich selbst, sobald alle Schritte erfüllt sind
   * (Prüfbericht HQ 05.12.: Kasse der Gefallenen, Heimkehr und Alte Feinde blieben mit allen Häkchen offen). Lohn nur einmal.
   */
  questsAusSchritten() {
    if (this.schrittPruefung) return;
    this.schrittPruefung = true;
    try {
      for (const [id, st] of Object.entries(this.quests)) {
        const q = st === 'active' ? this.quest(id) : null;
        const ohne = q ? this.abschlussOhneAbgabe(q) : null;
        if (q?.ende_bei_schritten && q.steps?.length && q.steps.every((x) => this.meets(x.done))) this.finishQuest(id, 'done');
        // Seb 22.12. (Zunders Mutter): `abschluss_ohne_abgabe` { wenn, title, text, status? } (oder eine Liste davon) schließt einen Auftrag
        // ehrlich ab, wenn die Abgabe nicht mehr möglich ist. Ohne status: erledigt (die Sache wurde gefunden); status "failed": offen
        // geblieben, ohne Lohn. Der Text steht danach im Notizbuch unter „Ausgang“ (questZusammenfassung).
        else if (ohne) this.finishQuest(id, ohne.status === 'failed' ? 'failed' : 'done');
        // Prüfung NY (15.12.): Nebenaufträge, deren Abgabestelle mit dem Kapitelende verschwindet, verfallen statt ewig offen zu bleiben
        else if (q?.verfaellt_mit && this.flags.has(q.verfaellt_mit)) this.finishQuest(id, 'failed');
      }
    } finally { this.schrittPruefung = false; }
  }

  /** Erste passende Fassung von `abschluss_ohne_abgabe` (Objekt oder Liste) oder null. */
  abschlussOhneAbgabe(q) {
    const liste = q?.abschluss_ohne_abgabe;
    if (!liste) return null;
    return (Array.isArray(liste) ? liste : [liste]).find((v) => this.meets(v.wenn)) ?? null;
  }

  /** Seb 07.12. (Entscheidung 4): Die dritte Spur meldet den Bahnsteig, einmal je Spielstand. */
  starlingSpurenMeldung() {
    if (this.quests[SUCHE_QUEST] !== 'active' || this.flags.has(SPUREN_MELDUNG_FLAG) || this.flags.has('auf_starling_gesehen')) return;
    const schritt = this.quest(SUCHE_QUEST)?.steps?.[0];
    if (!schritt || !this.meets(schritt.done)) return;
    this.flags.add(SPUREN_MELDUNG_FLAG);
    this.emit('notice', SPUREN_MELDUNG);
  }

  // --- Aufträge ---------------------------------------------------------------------
  quest(id) {
    return this.content.quests[id];
  }

  startQuest(id) {
    if (!this.quest(id)) throw new Error(`Unbekannter Auftrag: ${id}`);
    if (this.quests[id]) return false;
    this.quests[id] = 'active';
    // Neuer Hauptfall oder gerade nichts verfolgt: direkt als Ziel übernehmen
    // `verfolgen: true` (Kapitelabreise) übernimmt das Ziel immer, sonst verdrängt ein aufgeschobener Fall die Abfahrt (Prüfung NY L1)
    if (this.quest(id).verfolgen || !this.tracked || !journalQuestVisible(this, this.tracked) || (this.quest(id).kind === 'main' && this.quest(this.tracked)?.kind !== 'main')) this.tracked = id;
    this.emit('quest', { id, status: 'active' });
    return true;
  }

  /**
   * Dunscar (Seb, 2026-11-12): alle Gebiete offen, die Hör-Fährte „Der Ruf durch die Wand“ ist gestrichen und gilt als erledigt,
   * der Schichtbund nimmt dich gleich bei der Ankunft auf. Die Ankunft setzt das für neue Stände, hier für alte.
   */
  dunscarOffen() {
    if (!this.flags.has('k3_arrived')) return;
    // Seb 2026-11-12: Trichter-/Drehscheiben-Aufträge und die ganze Zug-/Hör-Story gestrichen, laufende verschwinden aus dem Notizbuch
    for (const q of GESTRICHENE_AUFTRAEGE) if (this.quests[q] === 'active') { delete this.quests[q]; if (this.tracked === q) this.tracked = null; }
    const neu = ['treffen_schichtbund', 'k3h_aufnahme_done', ...DUNSCAR_WELT_FLAGS].filter((f) => !this.flags.has(f));
    for (const f of nachtzugStufen(this.flags)) this.flags.add(f); // alte Stände mit gespielten Nachtzug-Akten
    if (neu.length) this.applyEffects({ sets_flags: neu });
    // Stände mit Aufnahmeflag schließt load() schon still (ohne zweiten Lohn); nur historische Stände ohne Flag bekommen hier den Abschluss.
    if (this.quests.k3h_aufnahme === 'active') this.finishQuest('k3h_aufnahme', 'done');
    if (this.quest('k3_rache') && this.quests.k3_rache === undefined && !this.flags.has('kapitel3_done')) this.startQuest('k3_rache'); // neues Kapitelziel auch für alte Stände
    // Seb 2026-11-18: keine Starling-Hinweise vor „Finde Starling“; wer Starling schon gesehen hat, ist mitten in der Suche
    if (!this.flags.has(SUCHE_FLAG) && !this.flags.has('auf_starling_gesehen')) this.flags.delete('k3r_gott_gehoert');
    // Storybericht 02.12.: Der Bahnsteig verlangt drei Spuren. Alte Stände, denen ein Gerücht reichte, behalten ihren Zugang.
    if (this.flags.has('k3r_gott_gehoert') && !(this.content.starlingSpuren ?? []).some((f) => this.flags.has(f))) this.flags.add(SPUR_ALT);
    this.starlingSuche();
  }

  /** „Finde Starling“ startet, sobald alle Spieler Halbgott sind (zu zweit beide), oder für alte Stände, die Starling schon sahen. */
  starlingSuche() {
    if (!this.flags.has('k3_arrived') || this.flags.has('kapitel3_done') || this.flags.has(SUCHE_FLAG) || !this.content.quests?.[SUCHE_QUEST]) return;
    if (!this.flags.has('auf_starling_gesehen') && !this.meets({ requires_alle_seq: 4 })) return;
    this.applyEffects(SUCHE_EFFECTS);
    if (!this.flags.has('auf_starling_gesehen')) this.emit('notice', SUCHE_TEXT); // Starling weiß, dass du aufgestiegen bist
  }

  /**
   * Kapitel 4 (Seb, 2026-11-12): Calderwick ohne die Detektivgeschichte als Hauptstory. Wer schon dort ist (alte Stände), bekommt die
   * offenen Viertel und das neue Kapitelziel; die Akte selbst ist seit 2026-11-27 eine Nebenakte (data/calderwickAkte.js).
   */
  calderwickOffen() {
    if (!this.flags.has('k4_arrived')) return;
    // Seb 2026-11-27: Die Akte ist als Nebenakte zurück. Stände von vorher bekamen ihre Akt-Flags beim Sturz geschenkt und hätten
    // sonst Akt I bis IV übersprungen; einmalig zurücknehmen (alte, liegengebliebene cwa_-Aufträge gleich mit).
    if (!this.flags.has('cwa_nebenakte_v1')) {
      for (const f of ALTE_AKTE_FLAGS) this.flags.delete(f);
      for (const q of Object.keys(this.quests)) if (q.startsWith('cwa_')) { delete this.quests[q]; if (this.tracked === q) this.tracked = null; }
    }
    const neu = CALDERWICK_WELT_FLAGS.filter((f) => !this.flags.has(f));
    if (neu.length) this.applyEffects({ sets_flags: neu });
    // Seb 02.12.2026: Seit dem EA-Ende nach Kapitel 3 beginnt Kapitel 4 erst an der Aufschlagstelle (Marke k3_ende_karte); alte Stände bekommen den Auftrag wie bisher
    if (this.quest('k4_aufstieg') && this.quests.k4_aufstieg === undefined && !this.flags.has('kapitel4_done')
      && (!this.flags.has(K3_ENDE_FLAG) || this.flags.has(K3_ENDE_GESEHEN) || this.flags.has('auf_cw_aufgewacht'))) this.startQuest('k4_aufstieg');
    // Kapitel 6 (data/zweiterAufstieg.js): alte Stände, die die Leitung in Briarholt schon abgedreht haben, bekommen den zweiten Aufstieg
    if (this.flags.has('k5s_leitung_kalt') && this.quest('k6_aufstieg2') && this.quests.k6_aufstieg2 === undefined) this.startQuest('k6_aufstieg2');
  }

  // --- Ende von Kapitel 3 (EA-Ende, Seb 02.12.2026; Texte in data/aufstieg.js) ---
  /** Die Kapitelende-Karte steht noch aus (zwischen Sturz und Aufprall wartet auch der Rückblick auf sie). */
  kapitelendeWartet() {
    return this.flags.has(K3_ENDE_FLAG) && !this.flags.has(K3_ENDE_GESEHEN);
  }

  /**
   * Nach dem Aufprall in Calderwick: die Karte { title, text, footer, epilog }, sonst null. Gesehen ist sie erst, wenn sie weggeklickt
   * wurde (kapitelendeGesehen); Pfiffs Zettel ebenso (kapitelendeZettelGelesen). Story-Review 03.12.2026: Die Marke wurde schon beim
   * Nehmen gespeichert, wer während des Zettels neu lud, sah die Karte nie.
   */
  kapitelendeNehmen() {
    if (!this.kapitelendeWartet() || this.content.maps[this.map]?.city !== 'calderwick') return null;
    const karte = k3EndeKarte((f) => this.flags.has(f), !!this.hasP2?.());
    if (this.flags.has(K3_ZETTEL_GELESEN)) delete karte.epilog;
    return karte;
  }

  /** Pfiffs Zettel wurde weggeklickt (kommt nach einem Neuladen nicht noch einmal). */
  kapitelendeZettelGelesen() { this.flags.add(K3_ZETTEL_GELESEN); }

  /** Die Kapitelende-Karte wurde weggeklickt: erst jetzt gilt sie als gesehen. */
  kapitelendeGesehen() {
    this.flags.add(K3_ZETTEL_GELESEN); this.flags.add(K3_ENDE_GESEHEN);
    // Seb 07.12. (Entscheidung 11): Kapitel 4 beginnt beim Wegklicken, der erste Schritt zeigt auf die Aufschlagstelle
    if (this.quest('k4_aufstieg') && this.quests.k4_aufstieg === undefined && !this.flags.has('kapitel4_done')) this.startQuest('k4_aufstieg');
  }

  /** Gestürzt, aber noch in Dunscar (Spiel zwischen Kampf und Sturz beendet und neu geladen): Ziel des Sturzes, sonst null. */
  sturzOffen() {
    return this.kapitelendeWartet() && this.content.maps[this.map]?.city === 'dunscar' ? STURZ_ZIEL : null;
  }

  /** Bonusakte nach Kapitel 2: zeigt je nach Ende, wo die Nachricht nach Dunscar liegt. */
  startBonusakteK2() {
    if (!this.flags.has('kapitel2_done') || this.flags.has('k3_arrived')) return;
    for (const k of ['rein', 'moor', 'lichtmeister', 'meer']) {
      const id = `k2_weiter_${k}`;
      if (this.flags.has(`k2_end_${k}`) && this.quest(id) && this.quests[id] === undefined) this.startQuest(id);
    }
  }

  finishQuest(id, status) {
    const q = this.quest(id);
    if (!q) throw new Error(`Unbekannter Auftrag: ${id}`);
    if (this.quests[id] === 'done' || this.quests[id] === 'failed') return false;
    this.quests[id] = status;
    // Erledigt: weiter mit einem offenen Hauptfall. Sonst übernahm der nächste Nebenauftrag den Wegweiser
    // (Einstieg 2026-12-01: nach „Erster Tag im Revier“ zeigte Gretas Taschendieb statt Fall 1 oben links).
    if (this.tracked === id) this.tracked = Object.keys(this.quests).find((q) => q !== id && this.quests[q] === 'active' && this.quest(q)?.kind === 'main' && journalQuestVisible(this, q)) ?? null;
    this.emit('quest', { id, status });
    if (status === 'done' && q.reward) this.applyEffects(q.reward);
    if (status === 'done') {
      const money = q.reward?.gives_money === undefined ? this.content.market?.quest_money?.[q.kind] ?? 0 : 0;
      if (money) this.addMoney(money, { loot: true, reason: q.title });
      this.act('quest');
      if (q.kind !== 'main') this.act('side_quest');
      this.act(q.kind === 'main' ? 'fall_main' : 'fall_side'); // Seb 07.12.: fest auf Seq 5 und 4
    }
    return true;
  }

  /** Auftrag im Journal verfolgen (Wegweiser im HUD, im Ort und auf der Stadtkarte). */
  track(id) {
    this.tracked = id && this.quests[id] === 'active' && journalQuestVisible(this, id) ? id : null;
    this.emit('track', this.tracked);
  }

  questSteps(id) {
    // Codex PH B1 (Seb 20.12.): Künftige Schritte mit `text_vorher` bleiben neutral, bis `konkret_ab` erfüllt ist (kein Täter/Ort vor dem Beleg)
    return (this.quest(id).steps ?? []).map((s) => {
      const done = this.meets(s.done);
      // Neulings-Durchlauf K3 (22.12.): Schritte, die mehrere Spuren sammeln („Trag drei Spuren zusammen“), zeigen den Stand
      const nf = s.done?.requires_n_flags;
      const zaehler = !done && nf?.n > 1 ? `${Math.min(nf.n, nf.of.filter((f) => this.flags.has(f)).length)}/${nf.n}` : null;
      return { text: s.text_vorher && !done && !this.meets(s.konkret_ab) ? s.text_vorher : s.text, done, ...(zaehler ? { zaehler } : {}) };
    });
  }

  /**
   * Offene Spuren: Aufträge, die noch nicht angenommen sind, aber schon abgeholt werden können
   * (Feld `lead` im Auftrag, einzeln oder als Liste von Varianten). Fall 8 kommt z. B. nicht von
   * Marlowe, sondern von Nan Kettle am Nachtmarkt. Ergebnis: [{ quest, title, text, target }].
   */
  openLeads() {
    const out = [];
    for (const [id, q] of Object.entries(this.content.quests)) {
      if (!q.lead || this.quests[id] !== undefined || !journalQuestVisible(this, id)) continue;
      const lead = (Array.isArray(q.lead) ? q.lead : [q.lead]).find((l) => this.meets(l));
      if (lead) out.push({ quest: id, title: q.title, text: lead.text, target: lead.target ?? null });
    }
    return out;
  }

  /** Nächster offener Schritt des wichtigsten aktiven Auftrags (für Tipps); sonst die nächste offene Spur. */
  nextHint() {
    const active = Object.keys(this.quests).filter((q) => this.quests[q] === 'active' && journalQuestVisible(this, q));
    active.sort((a, b) => (this.quest(a).kind === 'main' ? -1 : 1) - (this.quest(b).kind === 'main' ? -1 : 1));
    for (const q of active) {
      const step = this.questSteps(q).find((s) => !s.done);
      if (step) return { quest: this.quest(q).title, text: step.text };
    }
    const lead = this.openLeads()[0];
    return lead ? { quest: lead.title, text: lead.text, lead: true } : null;
  }

  // --- Leben & Inventar ----------------------------------------------------------------
  item(id) {
    if (id === 's4mo_relikt' && this.pathway?.relikt) return this.reliktItem(); // Relikt des Verfalls: Wirkung je Spieler
    return this.content.items[id];
  }

  reliktItem() {
    const base = this.content.items.s4mo_relikt;
    const w = this.reliktWirkung();
    if (this._reliktItem?.w !== w || this._reliktItem?.base !== base) {
      this._reliktItem = { w, base, it: { ...base, boons: w.boons, curses: w.curses, desc: this.pathway.relikt.desc || base?.desc } };
    }
    return this._reliktItem.it;
  }

  loadItemCounts(entries) {
    const counts = {};
    for (const [id, raw] of Object.entries(entries ?? {})) {
      const n = typeof raw === 'string' ? Number(raw) : raw;
      if (Object.hasOwn(this.content.items, id) && Number.isSafeInteger(n) && n > 0) counts[id] = n;
    }
    return counts;
  }

  itemCount(id) {
    return this.inventory[id] ?? 0;
  }

  addItem(id, n = 1) {
    const it = this.item(id);
    if (!it) throw new Error(`Unbekannter Gegenstand: ${id}`);
    const wasHeavy = this.isOverloaded();
    const had = this.itemCount(id);
    this.inventory[id] = had + n;
    // Bessere Waffe automatisch ausrüsten
    if (it.kind === 'weapon' && (!this.weapon || it.atk > this.item(this.weapon).atk)) this.weapon = id;
    if (n > 0) this.gearPickedUp(id);
    if (n > 0) this.noteItemGot(id); // „neu“ im Inventar
    if (n > 0) this.recordClaimItem?.(id); // BG: Erwerbsquittung für Kernzutat oder Trank
    this.emit('item', { id, delta: n });
    if (it.kind === 'artifact' && !had && n > 0) this.artifactPickedUp(id);
    // Beute geht nie verloren: wer zu viel trägt, wird nur langsamer.
    if (!wasHeavy && this.isOverloaded()) this.emit('notice', `Zu schwer beladen (${this.carryText()}). Du kommst nur langsam voran. Lagere etwas ein oder wirf es weg.`);
  }

  removeItem(id, n = 1) {
    if (this.itemCount(id) < n) return false;
    this.inventory[id] -= n;
    if (this.inventory[id] <= 0) delete this.inventory[id];
    if (this.weapon === id && !this.inventory[id]) this.weapon = null;
    this.gearDropped(id);
    if (!this.inventory[id] && this.item(id)?.kind === 'artifact') this.dropArtifactIfGone(id);
    this.corruptionDropped(id);
    this.emit('item', { id, delta: -n });
    return true;
  }

  /** Liste für das Inventar: [{id, count, ...gegenstand}] */
  items() {
    return Object.keys(this.inventory).map((id) => ({ id, count: this.inventory[id], ...this.item(id) }));
  }

  // --- Tragkraft --------------------------------------------------------------------
  /** Gewicht eines Stücks in Pfund. Beweisstücke und Rezepte wiegen nichts. */
  itemWeight(id) {
    const it = this.item(id);
    if (!it) return 0;
    return it.weight ?? KIND_WEIGHT[it.kind] ?? 1;
  }

  carryWeight() {
    let w = 0;
    for (const [id, n] of Object.entries(this.inventory)) w += this.itemWeight(id) * n;
    return Math.round(w * 10) / 10;
  }

  /** Was die erreichten Sequenzen an Tragkraft bringen (Spieler 2 rechnet mit seinem eigenen Pfad). */
  carryFromSeq() {
    return CARRY_PER_STEP * this.growthSteps();
  }

  /** Grundlast plus Sequenzen plus Boni (Pfad des Eisens, Kleidung, Artefakte). */
  carryCapacity() {
    return BASE_CARRY + this.carryFromSeq() + this.passive('carry');
  }

  /** Woher die Tragkraft kommt, für Inventar und Pfad: "40 Grundlast + 6 Sequenzen + 15 Boni". */
  carryBreakdown() {
    const parts = [`${BASE_CARRY} Grundlast`];
    if (this.carryFromSeq()) parts.push(`${this.carryFromSeq()} Sequenzen`);
    if (this.passive('carry')) parts.push(`${this.passive('carry')} Boni`);
    return parts.join(' + ');
  }

  isOverloaded() {
    if (this.testmodus) return false; // Testmodus: keine Tragkraftgrenze
    return this.carryWeight() > this.carryCapacity() || this.cocoonActive?.(); // Seq-5-Ritual des Fadens: im Kokon läuft man schwer
  }

  carryText() {
    const f = (v) => String(Math.round(v * 10) / 10).replace('.', ',');
    return `${f(this.carryWeight())}/${f(this.carryCapacity())} Pfund`;
  }

  /** Wegwerfen: weg ist weg. Beweisstücke und geliehene Artefakte gehen nicht. */
  canDrop(id) {
    const it = this.item(id);
    return !!it && it.kind !== 'key' && !(this.borrowed ?? []).includes(id);
  }

  dropItem(id, n = 1) {
    if (!this.canDrop(id)) return { ok: false, text: 'Das kannst du nicht einfach wegwerfen.' };
    n = Math.min(n, this.itemCount(id));
    if (n <= 0) return { ok: false, text: 'Davon hast du nichts dabei.' };
    this.removeItem(id, n);
    this.emit('changed');
    return { ok: true, text: `Weggeworfen: ${this.item(id).name}${n > 1 ? ` ×${n}` : ''}.` };
  }

  // --- Lager im eigenen Büro ------------------------------------------------------
  /** Beweisstücke (Art "key") bleiben beim Ermittler, alles andere darf in den Schrank. */
  canStore(id) {
    const it = this.item(id);
    return !!it && it.kind !== 'key';
  }

  /** Inhalt eines Lagers. 'buero' ist der Asservatenschrank, alles andere ein eigenes Versteck. */
  stash(where = 'buero') {
    if (where === 'buero') return this.storage;
    return (this.stashes[where] ??= {});
  }

  storedCount(id, where = 'buero') {
    return this.stash(where)[id] ?? 0;
  }

  /** Liste für den Schrank: [{id, count, ...gegenstand}] */
  storedItems(where = 'buero') {
    const st = this.stash(where);
    return Object.keys(st).map((id) => ({ id, count: st[id], ...this.item(id) }));
  }

  storeItem(id, n = 1, where = 'buero') {
    if (!this.canStore(id)) return { ok: false, text: 'Beweisstücke behältst du lieber bei dir.' };
    n = Math.min(n, this.itemCount(id));
    if (n <= 0) return { ok: false, text: 'Davon hast du nichts dabei.' };
    // Erst in den Schrank, dann aus der Tasche: so bleibt ein geliehenes Artefakt Revier-Eigentum.
    const st = this.stash(where);
    st[id] = (st[id] ?? 0) + n;
    this.removeItem(id, n);
    this.emit('changed');
    return { ok: true, text: `Eingelagert: ${this.item(id).name}${n > 1 ? ` ×${n}` : ''}.` };
  }

  retrieveItem(id, n = 1, where = 'buero') {
    const st = this.stash(where);
    n = Math.min(n, st[id] ?? 0);
    if (n <= 0) return { ok: false, text: 'Das liegt nicht im Schrank.' };
    st[id] -= n;
    if (st[id] <= 0) delete st[id];
    this.addItem(id, n);
    this.emit('changed');
    return { ok: true, text: `Herausgenommen: ${this.item(id).name}${n > 1 ? ` ×${n}` : ''}.` };
  }

  weaponStats() {
    const w = this.weapon ? this.item(this.weapon) : { name: 'Fäuste', atk: 3 };
    // Eine korrumpierte Waffe beißt besser, aber sie beißt auch dich (Corruption.js)
    const bonus = this.passive('atk') + (this.weapon && this.isCorrupted(this.weapon) ? this.corruptionRules().weapon_atk_bonus : 0);
    return bonus ? { ...w, atk: w.atk + bonus } : w;
  }

  equip(id) {
    if (this.item(id)?.kind !== 'weapon' || !this.itemCount(id)) return false;
    this.weapon = id;
    this.emit('changed');
    return true;
  }

  heal(n) {
    if (this.healBlocked?.()) { // Seq-4-Prüfungen: im Traum und als Schatten heilt nichts
      if (n > 0) this.sfx(this.combatRules?.shadow ? 'schatten_heilung_versagt' : 's4fa_heilung_versagt', { throttle: 3000 });
      return 0;
    }
    const before = this.hp;
    this.hp = Math.min(this.maxHp, this.hp + n);
    if (this.hp !== before) this.emit('hp', { value: this.hp, delta: this.hp - before });
    if (this.hp > before) this.seq5Heal?.(this.hp - before); // Kampfprüfung des Eisens verbietet jede Heilung
    return this.hp - before;
  }

  /** Schaden am Spieler. Artefakte und Passive verändern ihn (damage_taken). */
  damage(n) {
    if (n > 0) n = Math.max(1, Math.round(n * this.passive('damage_taken')));
    const before = this.hp;
    this.hp = Math.max(0, this.hp - n);
    if (this.hp !== before) this.emit('hp', { value: this.hp, delta: this.hp - before });
    return before - this.hp;
  }

  setComposure(v) {
    this.composure = Math.max(0, Math.min(this.maxComposure(), v));
    this.emit('composure', this.composure);
  }

  /** Verbraucht einen Gegenstand außerhalb des Kampfes. Gibt eine Meldung zurück oder null. */
  useItem(id) {
    const it = this.item(id);
    const denied = (text = null) => { this.sfx('ui_fehler'); return text; };
    if (!it || it.kind !== 'consumable' || !this.itemCount(id)) return denied();
    if (it.combat_only) return denied(`${it.name} hilft nur im Kampf.`);
    if (it.cleanse) return denied(this.corruptedItems().length ? 'Reibe damit das korrumpierte Stück ein: Im Inventar steht bei ihm „Reinigen“.' : 'Nichts an dir ist korrumpiert. Heb das Salz auf.');
    if (it.heal && this.hp >= this.maxHp && !it.composure && !it.calm && !this.kahnFoodHelps(id)) return denied('Du bist unverletzt.');
    if (it.composure && this.composure >= this.maxComposure() && !it.heal && !(it.calm && this.unruhe > 0)) return denied('Deine Nerven sind ruhig.');
    this.removeItem(id);
    const parts = this.applyConsumable(it);
    parts.push(...this.kahnItemBonus(id));
    this.emit('item_used', { id, item: it });
    this.emit('changed');
    return `${it.name}: ${parts.join(', ')}`;
  }

  /** Wirkung eines Verbrauchsguts (auch im Kampf). Gibt Textteile zurück. */
  applyConsumable(it) {
    const parts = [];
    if (it.heal) parts.push(`+${this.heal(Math.max(1, Math.round(it.heal * this.passive('heal_bonus') * (this.sektenHeilFaktor?.() ?? 1))))} Leben`); // BQ: vergifteter Brunnen halbiert Tränke vor Ort
    if (it.composure) { this.setComposure(this.composure + it.composure); parts.push(`+${it.composure} Nerven`); }
    const calm = (it.calm ?? 0) + (it.heal ? this.passive('use_calm') : 0);
    if (calm && this.unruhe > 0) { const got = this.calmUnruhe(calm); parts.push(got > 0 ? `-${Math.round(got)} Unruhe` : 'die Unruhe der Gestalt weicht nicht'); }
    const buff = this.applySudBuff?.(it); // eigene Sude wirken auf Zeit
    if (buff) parts.push(buff);
    this.act('use_item');
    return parts;
  }

  /** Merkt einen Kampf vor. Die Oberfläche startet ihn, sobald das aktuelle Fenster zu ist. */
  startCombat(id) {
    if (!this.content.encounters[id]) throw new Error(`Unbekannter Kampf: ${id}`);
    this.pendingCombat = id;
    this.combatBy = this.acting; // Paket BF: wer den Kampf ausgelöst hat (Prüfling), der andere schaut zu
    this.emit('combat', id);
  }

  // --- Enden -------------------------------------------------------------------------
  setEnding(id) {
    const end = this.content.endings[id];
    if (!end) throw new Error(`Unbekanntes Ende: ${id}`);
    if (this.endings[end.case] === id) return; // Wiederholte Bestätigung löst Lohn und Endbild nur einmal aus.
    this.endings[end.case] = id;
    // Codex OB S9: Wer beim Spielende dabei war, bleibt im Abspann so (ein später dazugeholter Spieler 2 schreibt ihn nicht um)
    if (end.case === 'kapitel6') this.flags.add(this.hasP2?.() ? 'abspann_zu_zweit' : 'abspann_allein');
    if (end.case === 'kapitel6') this.schlickTotPruefen();
    this.emit('ending', id);
    const before = this.honor;
    this.applyEffects({ ...end, ending: undefined, honor_reason: end.title });
    this.lastEndingHonor = this.honor - before; // fürs Endbild: tatsächlich gewonnenes Ansehen
    if (end.honor > 0) this.addMoney(end.honor * 2, { loot: true, reason: end.title });
  }

  /** Seb 19.12. (Codex OE NS102): schlechter Ausgang in Varrowmouth ohne Räumung und Rettung → die Leute der Schlickgassen sind tot. */
  schlickTotPruefen() {
    // wie SCHLICK_TOT_BEDINGUNG in data/varrowmouthFinale.js (hier ohne Import, GameState lädt keine Inhaltsmodule)
    if (this.endings?.kapitel6 && this.flags.has('k6_stadt_schlecht') && !this.flags.has('k6_v_raeumen') && !this.flags.has('k6_v_retten')) this.flags.add('k6_schlick_tot');
  }

  /** AP/AR: Epilogszenen zum Ende, deren Bedingungen erfüllt sind, in Dateireihenfolge. */
  epilogue(endId) {
    return (this.content.epiloge ?? []).filter((e) => e.ending === endId
      && (e.requires_flags ?? []).every((f) => this.flags.has(f))
      && !(e.hide_if_flags ?? []).some((f) => this.flags.has(f)));
  }

  // --- Geistsicht & Nerven -------------------------------------------------------------
  setSpiritVision(active) {
    if (active && this.composure < 10) {
      this.emit('notice', 'Deine Nerven sind zu angespannt für die Geistsicht.');
      return false;
    }
    if (this.spiritVision === active) return true;
    this.spiritVision = active;
    this.emit('vision', active);
    return true;
  }

  /** Nervenverbrauch der Geistsicht pro Sekunde: Grundwert, Gewöhnung über die Sequenzen, Passive (Amulette usw.). */
  visionDrainPerSec() {
    const steps = this.pathway ? Math.max(0, this.seqSteps() - 1) : 0;
    return VISION_DRAIN_PER_SEC * Math.max(VISION_HABIT_MIN, 1 - VISION_HABIT_STEP * steps) * this.passive('vision_cost');
  }

  tick(dtSeconds) {
    if ((this.acting ?? 1) === 1) this.starlingSuche(); // Halbgott-Lock: zu zweit erst, wenn beide Sequenz 4 sind
    this.tickTalents(dtSeconds);
    this.tierTick?.(); // Codex DF: Tagesfund des Katers
    this.nsTick?.(dtSeconds); // Codex DH: Nebelseite
    this.fa2Tick?.(); // Codex DE: Fahrende Auktion hält 2 von 5 Spieltagen
    this.tickSekten(); // BQ: Fristen und per Dialog aufgelöste Ereignisse
    this.gebeteTick?.(); // Gebete an den Halbgott (core/Heimkehr.js)
    const before = this.composure;
    if (this.spiritVision) {
      this.composure = Math.max(0, this.composure - this.visionDrainPerSec() * dtSeconds);
      if (this.composure === 0) {
        this.setSpiritVision(false);
        this.emit('notice', 'Ein stechender Kopfschmerz reißt dich aus der Geistsicht.');
        if (this.pathway) this.setUnruhe(this.unruhe + 15);
      }
    } else if (!this.formActive?.()) { // in der Pfadgestalt erholen sich die Nerven nicht (Pathways.tickForm zehrt)
      const calmMind = this.unruhe >= 60 ? 0.5 : 1;
      this.composure = Math.min(this.maxComposure(), this.composure + VISION_REGEN_PER_SEC * this.passive('composure_regen') * calmMind * dtSeconds);
    }
    if (this.composure !== before) this.emit('composure', this.composure);
    this.tickPathway(dtSeconds);
    this.tickSignalRoutes(dtSeconds); // BN: Alarmdauer in Spielzeit
    this.tickGatherings(dtSeconds);
    this.tickWanted(dtSeconds);
    this.tickParty(dtSeconds);
    this.seq5Tick?.();
    this.seq4Tick?.();
    this.hochTick?.(dtSeconds);
    this.gildeTick?.(); // Seq 3: Gilden des Pfades ab Calderwick
    this.testTick(dtSeconds); // Testmodus: Zutaten und Formeln nachfüllen
    this.splitTick(); // Kapitel 4: Splitscreen in Calderwick, bis beide Seq 3 haben
    if (this.hasP2?.()) this.withPlayer(2, () => { this.seq5Tick?.(); this.seq4Tick?.(); this.hochTick?.(dtSeconds); }, { quiet: true }); // Koop: Prüfungen von Spieler 2
  }

  /**
   * Während eines Kampfs (WorldScene pausiert) läuft nur die Uhr der Stadt weiter: Tageszeit, geheime Treffen,
   * Sektenfristen und Alarmdauer. Fahndung, Nerven, Verdauung und Ritual-Auslöser bleiben bewusst beim Welt-Tick.
   */
  tickClock(dtSeconds) {
    if (!Number.isFinite(dtSeconds) || dtSeconds <= 0) return;
    this.tickSekten();
    this.tickSignalRoutes(dtSeconds);
    this.tickGatherings(dtSeconds);
  }

  /**
   * Kapitel 5 (CH): Briarholts Orte haben eine warme Zwillingskarte `<id>__warm`, deren Bedingung `warm_if` am Ventilkreis hängt
   * (Bügelraum: immer warm). Jede Reise und jede Tür landet über diese Funktion auf der passenden Fassung.
   */
  variantOf(mapId) {
    const base = mapId?.endsWith('__warm') ? mapId.slice(0, -6) : mapId;
    const warm = this.content.maps[`${base}__warm`];
    if (!warm) return mapId;
    return this.meets(warm.warm_if ?? {}) ? `${base}__warm` : base;
  }

  // --- Speichern -------------------------------------------------------------------------
  serialize(position) {
    // Koop: Mitten in einem Tausch (withPlayer(2), Rivale von Spieler 2, Ritual von Spieler 2) stehen die Werte von Spieler 2
    // in this und die von Spieler 1 in this.p2. Ein Autospeichern genau dann (z. B. „Vor dem Kampf“, synchron aus startCombat)
    // hätte beide Spieler vertauscht gespeichert. Darum wird immer aus Sicht von Spieler 1 gespeichert.
    if (this.acting === 2 && this.p2 && !this.isP2View) return this.withPartner(() => this.serialize(position));
    return {
      v: SAVE_VERSION,
      rev: SAVE_REV,
      map: this.map,
      position: position ?? null,
      ...(!position && this.spawn && Object.hasOwn(this.content.maps[this.map]?.spawns ?? {}, this.spawn) ? { spawn: this.spawn } : {}), // nur gültige Einstiegspunkte (load prüft dasselbe)
      clues: this.clues,
      conclusions: this.conclusions,
      flags: [...this.flags].filter((f) => !VOLATILE_FLAGS(f)),
      quests: this.quests,
      honor: this.honor,
      honorCarry: this.honorCarry,
      endings: this.endings,
      hp: this.hp,
      composure: this.composure,
      inventory: this.inventory,
      storage: this.storage,
      stashes: this.stashes,
      weapon: this.weapon,
      gear: this.gear,
      gearSets: this.gearSets,
      invNeu: this.invNeu,
      tracked: this.tracked,
      erfolgZaehler: this.erfolgZaehler ?? {},
      erfolge: this.erfolgeSlot ?? [],
      ...(this.testmodus ? { testmodus: true } : {}),
      schwierigkeit: this.grad(),
      ...this.serializePost(),
      ...this.serializeTiere(),
      ...this.serializeBestiar(),
      ...this.serializeLexikon(),
      ...this.serializeKartennotizen(),
      ...this.serializePathway(),
      ...this.serializeTalents(),
      ...this.serializeCorruption(),
      ...this.serializeGatherings(),
      ...this.serializeWanted(),
      bonds: this.serializeBonds(),
      ...this.serializeRelations(),
      ...this.serializeParty(),
      papers: this.papers,
      ...this.serializeSignal(),
      ...this.serializeSignalRoutes(),
      ...this.serializeClaims(),
      ...this.serializeSekten(),
      ...this.serializeSude(),
      ...this.serializePfadHandel(),
      ...this.serializeRivalen(),
      ...this.serializeWetter(),
      ...this.serializeLagerfeuer(),
      ...this.serializeStatistik(),
    };
  }

  load(data) {
    if (!data || ![2, 3, SAVE_VERSION].includes(data.v)) return false;
    this.reset();
    this.testmodus = data.testmodus === true && testmodusOffen();
    this.schwierigkeit = normGrad(data.schwierigkeit); // fehlt in allen Ständen vor dem 29.11.2026: Normal
    this.map = hatId(this.content.maps, data.map) ? data.map : this.content.start.map;
    this.spawn = typeof data.spawn === 'string' && Object.hasOwn(this.content.maps[this.map]?.spawns ?? {}, data.spawn) ? data.spawn : null;
    this.position = this.map === data.map ? standPosition(data.position) : null;
    // Nur noch existierende Inhalte übernehmen (falls sich die Daten geändert haben)
    // Unvollständige Stände (z. B. eine von Hand bearbeitete oder abgeschnittene Import-Datei) laden mit leeren Listen statt zu werfen
    this.clues = texte(data.clues).filter((c) => hatId(this.content.clues, c));
    this.conclusions = texte(data.conclusions).filter((c) => this.deduction(c));
    this.flags = new Set(texte(data.flags).filter((f) => !OBSOLETE_FLAG(f)));
    this.quests = Object.fromEntries(Object.entries(data.quests && typeof data.quests === 'object' ? data.quests : {}).filter(([q, status]) => hatId(this.content.quests, q) && ['active', 'done', 'failed'].includes(status)));
    // Der Beitritt ist schon erfolgt. Den offenen Journaleintrag vor der Zielauswahl berichtigen, ohne die Aufnahme erneut zu belohnen.
    if (this.flags.has('k3_arrived') && this.flags.has('k3h_aufnahme_done') && this.quests.k3h_aufnahme === 'active') this.quests.k3h_aufnahme = 'done';
    this.honor = zahl(data.honor, 0, 100, this.honor);
    this.honorCarry = Number.isFinite(data.honorCarry) && data.honorCarry >= 0 && data.honorCarry < 1 ? data.honorCarry : 0;
    this.endings = Object.fromEntries(Object.entries(data.endings && typeof data.endings === 'object' && !Array.isArray(data.endings) ? data.endings : {}).filter(([, id]) => hatId(this.content.endings, id)));
    this.erfolgZaehler = data.erfolgZaehler ?? {};
    this.erfolgeSlot = Array.isArray(data.erfolge) ? data.erfolge : [];
    this._erfolgPrimed = false; // nach dem Laden trägt die erste Prüfung still nach
    this.loadPost(data);
    this.loadTiere(data);
    this.loadBestiar(data);
    this.loadLexikon(data);
    this.loadKartennotizen(data);
    // Freischaltungen aus erreichten Enden nachtragen (z. B. der Kanalhafen nach dem falschen Ende von Fall 3,
    // das ihn in älteren Ständen nicht freigeschaltet hat). Ortsfreigaben werden nie zurückgenommen.
    for (const id of Object.values(this.endings)) {
      for (const f of this.content.endings[id]?.sets_flags ?? []) if (f.startsWith('travel_')) this.flags.add(f);
    }
    // AP Akt V: alte Stände mit besiegtem Leuchtfeuer überspringen die neuen Turmschritte (ohne Belohnungen
    // oder Zunders Vertrauen); wer die Insel schon erreicht hat, behält die Überfahrt
    if (this.flags.has('won_leuchtfeuer') || this.flags.has('kapitel2_done')) for (const f of K2_AKT5_STEPS) this.flags.add(f);
    else if (this.flags.has('k2_am_turm')) this.flags.add('k2v_boot_bereit');
    // Kein Zurück nach Kettlegate: Stände, die nach der Ankunft in Wexmoor noch dort stehen (alter Nachtzug), wachen im Unterschlupf auf
    if (!this.testmodus && this.flags.has('k2_arrived') && (this.content.maps[this.map]?.city ?? 'kettlegate') === 'kettlegate'
      && !(this.flags.has('k4_arrived') && [data.pathway?.seq, data.p2?.pathway?.seq].some((q) => q != null && q <= HEIMKEHR_SEQ))) { // ab Seq 3 darf man zurück (data/heimkehr.js)
      this.map = this.content.maps.wx_kahn ? 'wx_kahn' : this.map;
      this.spawn = 'default';
      this.position = null;
    }
    this.tracked = this.quests[data.tracked] === 'active' ? data.tracked : null;
    // Ab Version 3: Leben und Inventar (ältere Stände behalten die Startausrüstung)
    if (data.v >= 3) {
      this.hp = zahl(data.hp, 1, this.maxHp, this.maxHp);
      this.inventory = this.loadItemCounts(data.inventory);
      this.weapon = hatId(this.inventory, data.weapon) ? data.weapon : null;
      this.gear = this.cleanGear(data.gear, this.inventory);
      this.gearSets = this.cleanGearSets(data.gearSets);
      this.invNeu = cleanInvNeu(data.invNeu, this.inventory);
      this.storage = this.loadItemCounts(data.storage);
      this.stashes = Object.fromEntries(Object.entries(data.stashes ?? {}).map(([w, st]) => [w, this.loadItemCounts(st)]));
    }
    // Ab Version 4: Schilling, Pfad und Unruhe
    if (Number.isFinite(data.composure)) this.composure = Math.max(0, data.composure);
    if (data.v >= 4) this.loadPathway(data);
    this.loadTalents(data);
    this.loadCorruption(data);
    this.loadGatherings(data);
    this.loadRivalen(data);
    this.loadWanted(data);
    this.loadBonds(data.bonds);
    this.loadRelations(data);
    this.loadParty(data);
    this.seq4WaechterFortsetzen?.(); // Laden mitten im Wächterkampf einer Seq-4-Prüfung: der Kampf beginnt erneut
    this.loadClaims(data);
    if (data.claims === undefined) this.migrateLegacyClaims(); // BG: alte Spielstände ohne Register
    this.loadPapers(data);
    this.loadSignal(data);
    this.loadSignalRoutes(data); // BN: nach loadSignal, Ladungen bleiben
    this.loadSekten(data); // BQ: Umtriebe-Stufen und laufende Ereignisse
    this.loadSude(data);
    this.loadPfadHandel(data);
    this.loadWetter(data);
    this.loadLagerfeuer(data);
    this.syncClock(); // Tag/Nacht folgt der Spielzeit, nicht dem Spielstand
    if (this.flags.has('kapitel1_done') && !this.flags.has('k2_arrived') && this.quest('k1_abreise') && this.quests.k1_abreise === undefined) this.startQuest('k1_abreise'); // alte Stände: Wegweiser zum Zug
    // Stände aus der Ankunftsszene eines Kapitelübergangs (vor dem Fix 21.12.): Auftrag schon erledigt, Reise nie angetreten →
    // Wegweiser wieder öffnen, der Zug bzw. „Die Reise nach Dunscar“ steht ja noch bereit
    // (nur, wenn die Karte noch in der Abfahrtsstadt liegt: wer schon ausgestiegen ist, aber die Ankunft noch nicht gelesen hat, ist richtig)
    const stadt = this.content.maps[this.map]?.city ?? 'kettlegate';
    if (this.flags.has('kapitel1_done') && !this.flags.has('k2_arrived') && stadt === 'kettlegate' && this.quests.k1_abreise === 'done') this.quests.k1_abreise = 'active';
    if (this.flags.has('kapitel2_done') && !this.flags.has('k3_arrived') && stadt === 'wexmoor') {
      for (const k of ['rein', 'moor', 'lichtmeister', 'meer']) if (this.flags.has(`k2_end_${k}`) && this.quests[`k2_weiter_${k}`] === 'done') this.quests[`k2_weiter_${k}`] = 'active';
    }
    // alte Stände: Kapitel 1 vorbei, aber die Fahrkarte fehlt (z. B. bei Spieler 2 gelandet) → ohne sie gibt es keinen Zug nach Wexmoor
    if (this.flags.has('kapitel1_done') && !this.flags.has('k2_arrived') && this.item('fahrkarte_wexmoor') && !this.itemCount('fahrkarte_wexmoor')) {
      if (this.p2?.inventory?.fahrkarte_wexmoor) delete this.p2.inventory.fahrkarte_wexmoor;
      this.inventory.fahrkarte_wexmoor = 1;
    }
    // alte Stände (vor dem Umbau 02.12.): Starling auf dem Thron besiegt, aber sein Rest fehlt → nachreichen, sonst fehlt er für Ismay
    if (this.flags.has('won_hs2_starling') && !this.flags.has('k6_enthuellt') && this.item('rest_koenig_starling')
      && !this.itemCount('rest_koenig_starling') && !this.p2?.inventory?.rest_koenig_starling) this.inventory.rest_koenig_starling = 1;
    this.startBonusakteK2(); // alte Stände: Kapitel 2 fertig, aber noch kein Wegweiser nach Dunscar
    // Prüfung K4–K7 (16.12.): alte Stände nach dem Thron bzw. nach Bilanz V bekommen die neuen Wegweiser-Aufträge nachgereicht
    for (const [id, schon, noch] of [['k7_kuestenbahn', 'kapitel6_done', 'k6_arrived'], ['k7_schlusszeile', 'k6_akt5_done', 'k6_done']])
      if (this.flags.has(schon) && !this.flags.has(noch) && this.quest(id) && this.quests[id] === undefined) this.startQuest(id);
    // Codex OB B1: Gespeichert mitten in der Zollkontrolle (Ankunft gesetzt, Ortswechsel noch offen) → Fahrt beim Laden abschließen
    // (nur im Bügelraum, wo die Abfahrt steht, und solange in Varrowmouth noch nichts geschehen ist)
    if (this.flags.has('k6_arrived') && !this.flags.has('k6_akt1_done') && this.content.maps.vm_zollhafen
      && (this.map === 'bh_buegelraum' || this.map === 'bh_buegelraum__warm')) { this.map = 'vm_zollhafen'; this.spawn = 'default'; this.position = null; }
    // Codex OE S9: Altstand mit K7-Ende, aber ohne Abspann-Besetzung: beim ersten Laden festhalten, wer gerade dabei ist
    if (this.endings?.kapitel6 && !this.flags.has('abspann_zu_zweit') && !this.flags.has('abspann_allein')) this.flags.add(this.hasP2?.() ? 'abspann_zu_zweit' : 'abspann_allein');
    this.schlickTotPruefen(); // Seb 19.12.: Altstände nach dem schlechten Ausgang
    // Codex OE S4: Altstände mit Nells Antwort, die nicht zur Lesung passt (Antwort nach der Enthüllung gewechselt): die Lesung gilt
    const nellNach = { k6_lesen_ja: 'k6_nell_stimmt_zu', k6_lesen_nein: 'k6_nell_lehnt_ab', k6_lesen_ohne: null };
    for (const [gelesen, nell] of Object.entries(nellNach)) {
      if (!this.flags.has(gelesen)) continue;
      for (const f of ['k6_nell_stimmt_zu', 'k6_nell_lehnt_ab']) if (f !== nell) this.flags.delete(f);
      if (nell) this.flags.add(nell);
      break;
    }
    // Codex OB B2: Kapitel 5 beendet, aber die Endmarke fehlt (Abfahrt am Bügelraum hängt daran) → aus dem gespeicherten Ende
    const k5ende = this.endings?.kapitel5;
    if (this.flags.has('kapitel5_done') && !['wahl', 'winter', 'verwahrt', 'schmerzlos'].some((e) => this.flags.has(`bha_end_${e}`))) {
      // Codex OE NS5: ohne gespeichertes Ende die schon erschienene Briarholt-Zeitung als Beleg nehmen, sonst schriebe die Abfahrt ein zweites Ende
      const ausZeitung = (this.papers ?? []).find((id) => /^bha_zeitung_(wahl|winter|verwahrt|schmerzlos)$/.test(id))?.slice(12);
      const e = typeof k5ende === 'string' && k5ende.startsWith('bha_') ? k5ende.slice(4) : ausZeitung ?? null;
      this.flags.add(`bha_end_${['wahl', 'winter', 'verwahrt', 'schmerzlos'].includes(e) ? e : 'wahl'}`);
    }
    this.dunscarOffen(); // Seb 2026-11-12: Hör-Fährte gestrichen, Schichtbund offen
    this.questsAusSchritten(); // Altstände: schon erfüllte Aufträge (Kasse, Heimkehr, Alte Feinde) schließen
    this.calderwickOffen(); // Kapitel 4: Calderwick ohne Akte, alle Viertel offen
    this.splitReparieren(); // Seb 2026-11-26: nie in zwei Städten
    this.map = this.variantOf(this.map); // CH: Briarholt kalt oder warm, je nach Ventilkreis
    this.testAuffuellen(); // Testmodus: Zutaten und Formeln liegen bereit
    this.loadStatistik(data); // nach allen Umbauten: schon beendete Kapitel alter Stände gelten als gesehen
    return true;
  }
}

/** Fortschrittsflags der verlängerten Akt-V-Fassung (AP), in Spielreihenfolge. */
export const K2_AKT5_STEPS = ['k2v_boot_bereit', 'k2v_keller_passiert', 'k2v_aufstieg_passiert', 'k2v_abschied_done'];

Object.assign(GameState.prototype, chiffreMethods, starlingBogenMethods, bestiarMethods, partyMethods, gearMethods, vergleichMethods, corruptionMethods, pathwayMethods, artifactMethods, gatheringMethods, wantedMethods, bondMethods, relationMethods, auctionMethods, probeMethods, artisanMethods, kahnMethods, newspaperMethods, signalMethods, clockMethods, claimMethods, claimEinbauMethods, signalRouteMethods, talentMethods, sektenMethods, sudeMethods, seq5Methods, seq4Methods, seqHochMethods, bedarfMethods, invKomfortMethods, splitMethods, pfadHandelMethods, erfolgeMethods, postMethods, benannteMethods, tiereMethods, fahrendeAuktionMethods, hausMethods, nebelseiteMethods, testmodusMethods, schwierigkeitMethods, mackenMethods, launenMethods, kopfgeldjaegerMethods, wetterMethods, lagerfeuerMethods, rivaleMethods, verdauProbeMethods, heimkehrMethods, lexikonMethods, kartennotizenMethods, statistikMethods, formelHerkunftMethods, geruechtMethods, paktMethods);
