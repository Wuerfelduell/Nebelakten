// Kampf: Gegnergruppe, Ziel, Kämpfer im Koop, Reihenfolge, Ausfall.
import { unparierbar, hpFloor, LATE_DMG_MULT, ENEMY_HP_MULT, ELITE_HP_MULT, ARMOR, beyonderInfo, MAX_FOES, GROUP_HP_SHARE, GROUP_DMG_SHARE, SEQ5_AP_SEQ, SEQ5_AP_BONUS, AP_MAX_CAP, AP_MAX, TORF_RETTER_SHIELD } from './kampfWerte.js';
import { NEBELNACHT } from './Wetter.js';
import { gegnerSkala } from './GegnerSeqSkala.js';
import { zaehltFuerGewoehnung, gewoehnProzent } from './Gewoehnung.js';

/** Teil von Combat: die Methoden landen per mixin() auf Combat.prototype (siehe Combat.js). */
export class CombatGruppe {
  /**
   * Richtet den aktuellen Gegner (`this.fi`) ein: Gebietshärte, Leben, Panzer, Kniffe. share < 1 bei Begleitern einer Gruppe.
   */
  initFoe(enc, encounterId, share = 1) {
    const state = this.state;
    this.id = encounterId;
    // Seq 2 (core/SeqHoch.js): jeder Weltwandel macht alle Gegner der Welt dauerhaft stärker
    const welt = enc.practice ? null : state.weltMult?.();
    if (welt && welt.dmg > 1) {
      const staerker = (list) => list.map((a) => (a.action ? a : { ...a, damage: Math.max(1, Math.round(a.damage * welt.dmg)) }));
      // Seb 06.12. (Prüfbericht HX): auch die zweite Phase eines Bosses trägt den Aufschlag
      enc = { ...enc, attacks: staerker(enc.attacks), ...(enc.phase2?.attacks ? { phase2: { ...enc.phase2, attacks: staerker(enc.phase2.attacks) } } : {}) };
    }
    this.enc = enc;
    this.share = share;
    const zone = state.content.zones?.[enc.zone];
    // Härte des Gebiets (Kapitel 2, Wexmoor): `hp_mult` / `dmg_mult` auf Gegner oder Gebiet skalieren Leben und Schaden,
    // `duo_full` lässt den Gegner zu zweit ohne Abschlag zuschlagen (sonst DUO_DMG_MULT)
    // Gebietswerte gelten je Rang, wenn sie als { normal, elite, boss } angegeben sind
    const rank = enc.boss ? 'boss' : enc.elite ? 'elite' : 'normal';
    const byRank = (v) => (v && typeof v === 'object' ? v[rank] : v);
    this.hpMult = enc.practice ? 1 : enc.hp_mult ?? byRank(zone?.hp_mult) ?? 1;
    const late = hpFloor(enc) > 0;
    this.dmgMult = enc.practice ? 1 : enc.dmg_mult ?? zone?.dmg_mult ?? (late ? byRank(LATE_DMG_MULT[enc.chapter]) ?? 1 : 1);
    // Seb 07.12.: Gegner ab Seq 4 ziehen mit den stärkeren Sequenzen mit (GegnerSeqSkala.js); Begleiter wie ihr Anführer
    const skala = enc.practice ? { hp: 1, dmg: 1 } : (share < 1 && this.leitSkala) || gegnerSkala(state.content, encounterId);
    this.leitSkala ??= skala;
    this.dmgMult *= skala.dmg;
    this.duoFull = !!(enc.min_seq || (enc.duo_full ?? zone?.duo_full ?? late));
    // Seb 07.12.: keine Schadensgrenze je Runde mehr (max_round_dmg komplett entfernt), jeder Treffer kommt voll an.
    this.maxRoundDmg = 0;
    const soloHp = enc.hp * ENEMY_HP_MULT * (enc.elite ? ELITE_HP_MULT : 1) * this.hpMult;
    const floor = hpFloor(enc) * (this.rules?.scale?.hp ?? 1) * (enc.hp_floor_mult ?? 1); // `hp_floor_mult`: benannte Ziele (Anschlagbrett) über der Untergrenze; // Ritualgegner mit eigener Stärke behalten ihren Vorsprung
    const hp = enc.practice ? enc.hp : Math.max(1, Math.round(Math.max(soloHp, floor) * this.duoHpMult * (welt?.hp ?? 1) * share * (this.wetter?.nebelnacht ? NEBELNACHT.hp : 1) * this.gradFaktor('hp', enc) * (enc.deckel_leben ?? 1) * skala.hp)); // Weltwandel nach der Untergrenze · Schwierigkeitsgrad · `deckel_leben`: mehr Leben statt des alten Rundendeckels (Seb 07.12.)
    // Panzer wächst mit der Gefahrenstufe des Gebiets (Marsch 1, ...), Bosse eine Stufe mehr
    const tier = zone?.tier ?? 2;
    this.zoneTier = tier;
    this.armor = enc.practice ? 0 : enc.armor ?? (enc.boss ? Math.min(ARMOR.boss, tier) : enc.elite ? Math.min(ARMOR.elite, tier - 1) : 0);
    this.armorStart = this.armor; // Maß für den Rüstungsdurchbruch (ruestungsBruch)
    const testHp = state.testmodus && /^hg_\w+waechter_/.test(encounterId ?? '') ? 1 : hp; // Testmodus: Wächter mit 1 Leben
    state.bestiarBegegnet?.(encounterId); // Bestiarium: ab jetzt mit Name und Ort
    this.enemy = { name: enc.name, hp: testHp, maxHp: testHp, occult: !!enc.occult && !this.rules?.profan, beyonder: beyonderInfo(state.content, enc) }; // Regel profan (Seq-1-Wächter der Laterne): reines Licht ohne Schatten, kein Okkult-Bonus
    // BQ: Haupt einer Sekte wechselt bei halben Leben einmal die Angriffe (`phase2`: attacks, meldung), ohne Extra-Beute;
    // seit Seb 2026-12-07 mit vollem Leben danach (CombatGegner.verwandlungHeilt)
    this.phase2 = enc.phase2 ?? null;
    this.phased = false;
    this.phaseNote = null;
    this.verwandelt = false; // Verwandlung in Rage (RAGE_VERWANDLUNG) schon geschehen?
    // Die härteste Einzelattacke kann man nicht parieren, nur ausweichen (außer die Daten sagen es anders)
    this.unparryable = new Set(unparierbar(enc));
    this.weak = !!enc.weak_if && state.meets(enc.weak_if);
    this.stark = !!enc.stark_if && state.meets(enc.stark_if);
    // `ohne_abwehr` (Kapitel 7, geheimes Ende): greift niemand an und pariert und weicht niemand aus, endet der Kampf nach so vielen Runden anders
    this.abgewehrt = false;
    this.angegriffen = false;
    this.verschont = false;
    this.struck = [];
    this.stunned = false;
    this.confused = false;
    this.confuseLock = 0;
    this.buryLock = 0;
    this.burn = null;
    this.enemyGuard = 0;
    this.veiled = false;
    this.weakened = null;
    this.slowed = false;
    this.readNext = false;
    this.attackIndex = 0;
    this.roundDmg = 0;
    this.capped = 0;
    this.selfHit = 0;
    this.charging = null; // Aufladeschlag: { atk } zwischen Ankündigung und Einschlag
    this.chargeCool = 0;
    this.lernt = {}; // Gegner lernen dich kennen (core/Gewoehnung.js): je Spieler { id, n } = Fertigkeit und Einsätze in Folge
  }

  /**
   * Gegner lernen dich kennen: Gegnerarten, die du oft mit demselben Zug besiegt hast, kommen darauf vorbereitet
   * (Reihe für deinen Lieblingszug steht schon auf 1). Je Gegnerart und Spieler eine Meldung.
   */
  vorbereitet() {
    const said = new Set();
    for (let i = 0; i < this.foes.length; i++) this.withFoe(i, () => {
      for (const n of Object.keys(this.fighters).map(Number)) {
        const fav = this.on(n, () => this.state.bestiarRuf?.(this.id));
        if (!fav) continue;
        this.lernt[n] = { id: fav, n: 1 };
        const key = `${this.enemy.name}|${n}`;
        if (said.has(key)) continue;
        said.add(key);
        const name = this.on(n, () => this.state.pathwaySkills?.()[fav]?.name) ?? fav;
        this.log.push(this.duo ? `${this.enemy.name} ist auf „${name}“ von Spieler ${n} vorbereitet.` : `${this.enemy.name} ist auf deinen Lieblingszug „${name}“ vorbereitet.`);
      }
    });
  }

  /** Abschlag in Prozent, den die Fertigkeit beim nächsten Einsatz gegen das aktuelle Ziel hätte (für das Menü). */
  gewoehnung(skillId) {
    const sk = this.skillDef(skillId);
    if (!zaehltFuerGewoehnung(skillId, sk) || this.enc?.practice) return 0;
    return this.withFoe(this.aim, () => {
      const l = this.lernt?.[this.cur ?? this.actor];
      return gewoehnProzent(l?.id === skillId ? l.n : 0);
    });
  }

  /** Nimmt einen Begleiter in die Gruppe auf (höchstens MAX_FOES Gegner). */
  addFoe(encounterId, encOverride = null) {
    const enc = encOverride ?? this.state.content.encounters[encounterId];
    if (!enc || this.foes.length >= MAX_FOES) return false;
    this.foes.push({});
    this.withFoe(this.foes.length - 1, () => this.initFoe(enc, encounterId, GROUP_HP_SHARE));
    this.foes.at(-1).dmgShare = GROUP_DMG_SHARE;
    return true;
  }

  // --- Gegnergruppen -----------------------------------------------------------
  /** Mehr als ein Gegner? */
  get group() {
    return this.foes.length > 1;
  }

  /** Führt fn für Gegner i aus (Leben, Panzer, Zustände gehören dann ihm). */
  withFoe(i, fn) {
    const prev = this.fi;
    this.fi = i;
    try {
      return fn();
    } finally {
      this.fi = prev;
    }
  }

  /** Indizes der noch stehenden Gegner. */
  livingFoes() {
    return this.foes.map((f, i) => (f.enemy.hp > 0 ? i : -1)).filter((i) => i >= 0);
  }

  /** Wen die Spieler gerade anvisieren (immer ein stehender Gegner, solange einer steht). */
  get aim() {
    if (this.foes[this.aimIdx]?.enemy.hp > 0) return this.aimIdx;
    return this.livingFoes()[0] ?? 0;
  }

  /** Ziel wählen (Index eines stehenden Gegners). true, wenn es geklappt hat. */
  setAim(i) {
    if (!(this.foes[i]?.enemy.hp > 0)) return false;
    this.aimIdx = i;
    this.fi = i;
    return true;
  }

  /** Nächstes stehendes Ziel (dir: +1 / -1). */
  cycleAim(dir = 1) {
    const live = this.livingFoes();
    if (live.length < 2) return false;
    const k = live.indexOf(this.aim);
    return this.setAim(live[(k + dir + live.length) % live.length]);
  }

  /** Werte (Name, Leben, Zustände) zeigen wieder das Ziel der Spieler. */
  focusAim() {
    this.aimIdx = this.aim;
    this.fi = this.aimIdx;
  }

  // --- Zwei Spieler -----------------------------------------------------------
  /** Spielen zwei mit? */
  get duo() {
    return !!this.fighters[2];
  }

  fighter(n = this.cur ?? this.actor) {
    return this.fighters[n] ?? this.fighters[1];
  }

  /** Höchstwert der Konzentration eines Spielers (Grundwert plus Artefakte, höchstens AP_MAX_CAP, mindestens 1). */
  apMaxOf(n) {
    const bonus = this.state.withPlayer(n, () => this.state.passive('ap_max') + ((this.state.pathway?.seq ?? 9) <= SEQ5_AP_SEQ ? SEQ5_AP_BONUS : 0), { quiet: true });
    return Math.max(1, Math.min(AP_MAX_CAP, AP_MAX + bonus));
  }

  get apMax() {
    return this.apMaxOf(this.cur ?? this.actor);
  }

  /** Lebensverlust durch einen Konzentrations-Fluch: schwächt, tötet aber nie. Gibt den Verlust zurück. */
  focusToll(n) {
    if (n <= 0) return 0;
    const s = this.state;
    const before = s.hp;
    s.hp = Math.max(1, s.hp - Math.round(n));
    if (s.hp !== before) s.emit('hp', { value: s.hp, delta: s.hp - before });
    return before - s.hp;
  }

  /** Noch stehende Spieler (1 und/oder 2). */
  standing() {
    return Object.keys(this.fighters).map(Number).filter((n) => !this.fighters[n].down);
  }

  /** Führt fn für Spieler n aus: Leben, Inventar, Waffe und Kampfwerte gehören dann ihm. */
  /** Kämpft Spieler 2 allein (Solo-Prüfung mit Tausch oder Splitscreen-Kampf auf seiner eigenen Sicht p2View)? */
  get alsP2() {
    return this.swapped || (!!this.state.isP2View && !this.duo);
  }

  on(n, fn) {
    const prev = this.cur;
    this.cur = n;
    try {
      return this.state.withPlayer(n, fn);
    } finally {
      this.cur = prev;
    }
  }

  /** Nach dem Zug von Spieler 1 ist Spieler 2 dran (falls er steht). true = noch ein Spielerzug. */
  passTurn() {
    if (this.actor === 1 && this.duo && !this.fighters[2].down && !this.outcome) { this.actor = 2; return true; }
    return false;
  }

  /** Ein Spieler geht zu Boden. Erst wenn alle liegen, ist der Kampf verloren. */
  knockOut(n) {
    if (this.torfRetter(n)) return;
    this.fighters[n].down = true;
    this.fighters[n].bleed = null;
    if (!this.standing().length) this.outcome = 'lost';
  }

  /**
   * Torf-Retter: Steht ein Moor-Halbgott (er selbst oder sein Partner) mit unverbrauchtem Retter, bleibt Spieler n
   * mit 1 Leben und Schutz stehen. Gibt true zurück, wenn der Torf gehalten hat (rescued merkt sich, wen, für die Anzeige).
   */
  torfRetter(n) {
    const by = this.fighters[n]?.torfWard;
    if (by == null) return false;
    this.fighters[n].torfWard = null;
    this.asPlayer(n, () => {
      this.state.hp = Math.max(1, this.state.hp); // auch dort, wo nichts heilen darf
      this.state.emit?.('hp', { value: this.state.hp, delta: 1 });
      const f = this.fighters[n];
      f.shield = this.addShield(f.shield, Math.round(this.state.maxHp * TORF_RETTER_SHIELD * this.asPlayer(by, () => this.state.passive('shield_mult'))), n);
      f.shieldFrom = by;
    });
    this.rescued = { n, by };
    this.log.push(n === by ? 'Der Torf hält dich' : `Der Torf hält Spieler ${n}`);
    return true;
  }

  /** Spieler n, egal ob gerade Spieler 1 oder 2 eingetauscht ist (withPlayer(1) tauscht im Kontext von 2 nicht zurück). */
  asPlayer(n, fn) {
    const acting = this.state.acting ?? 1;
    if (acting === n || !this.state.p2) return fn();
    return acting === 2 ? this.state.withPartner(fn) : this.state.withPlayer(n, fn, { quiet: true });
  }

  /** Torfschicht: was über das Höchstleben hinaus geheilt würde, wird Schutz für den Geheilten (in on(actor) aufrufen). */
  torfschicht(sk, amount, got, n) {
    const over = amount - got;
    if (over <= 0 || this.enc.practice || !sk.overheal_shield) return 0;
    const f = this.fighters[n];
    if (!f || f.down) return 0;
    const before = f.shield;
    f.shield = this.addShield(f.shield, over, n);
    if (f.shield > before) f.shieldFrom = this.actor;
    return f.shield - before;
  }

  /** Stehender Mitspieler des Handelnden (Koop), sonst null. */
  partnerOf(n = this.actor) {
    return this.duo ? this.standing().find((m) => m !== n) ?? null : null;
  }
}
