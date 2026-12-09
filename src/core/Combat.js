// Rundenbasierter Kampf mit Timing (ohne Phaser, in Node testbar).
//
// Ablauf: Du wählst eine Aktion (Angriff, Fertigkeit, Gegenstand, Flucht). Angriffe
// werden im Takt ausgeführt: Wer im richtigen Moment drückt, trifft präzise.
// Danach greift der Gegner an. Jeder Schlag kann ausgewichen (großzügiges Fenster)
// oder pariert werden (enges Fenster). Paraden bringen Konzentration und einen
// Konter; wer alle Schläge einer Attacke pariert, setzt zum Gegenschlag an.
// Konzentration (K) bezahlt Fertigkeiten.
//
// Konzentrations-Artefakte (pathways.json → artifacts, Passive):
//   ap_max (+N Höchstwert), ap_round (+N zu Beginn jeder weiteren Runde), attack_ap (+N je einfachem Angriff),
//   ap_start / parry_ap (gab es schon; negativ als Fluch).
// Flüche: ap_blood (jeder ausgegebene Punkt kostet N Leben), ap_burn (jeder am Rundenende ungenutzte Punkt kostet N Leben),
//   ap_reset (Konzentration verfällt am Rundenende), combat_drain (N Nerven pro Runde), enemy_ramp (Gegner +N Schaden pro Runde),
//   no_flee (keine Flucht), no_items (keine Gegenstände im Kampf). Lebensverlust durch Flüche tötet nie (mindestens 1 Leben).

import { MOOR_DIGEST, PATH_ACTION_DIGEST } from './Pathways.js';
export { MOOR_DIGEST, PATH_ACTION_DIGEST };
import { KampfRekorder } from './Kampfprotokoll.js';
import { Lehrstunde } from './Lehrstunde.js';
import { narbeMult } from './Narbe.js';
import { gewoehnMult, zaehltFuerGewoehnung } from './Gewoehnung.js';
import { PER_FOE, PER_FIGHTER, playerPower, ENEMY_HP_MULT, ENEMY_DMG_MULT, duoHpMult, taktRng, TAKT, FLEE_ROUNDS_TOUGH, AP_START, WEAK_MULT, CHARGE_MULT, isPrecise, PRECISE_GRADE_MULT, GRADE_MULT, AOE_DMG_MULT, skillBars, GRADE_UP, isPerfectGrade, ELITE_DMG_MULT, DUO_DMG_MULT, SWEEP_DMG_MULT, ruestungsBruch, bruchStufen } from './kampfWerte.js';
import { CombatGruppe } from './CombatGruppe.js';
import { CombatFertigkeit } from './CombatFertigkeit.js';
import { CombatGegner } from './CombatGegner.js';
import { CombatRunde } from './CombatRunde.js';
import { CombatGestalt } from './CombatGestalt.js';
import { mixin } from './mixin.js';
// Kampfwerte liegen in kampfWerte.js; hier weiter exportiert, damit alle bisherigen Importe gleich bleiben.
export {
  WINDOW, ELITE_PARRY, ENEMY_HP_MULT, ENEMY_DMG_MULT, ELITE_HP_MULT, ELITE_DMG_MULT, DUO_HP_SHARE_MIN, DUO_HP_SHARE,
  DUO_POWER_MIN, DUO_POWER_MAX, DUO_HP_MULT, DUO_DMG_MULT, HP_FLOOR_FROM_CHAPTER, HP_FLOOR, LATE_DMG_MULT,
  HP_FLOOR_CHAPTER_MULT, hpFloor, SWEEP_CHANCE, SWEEP_CHANCE_TOUGH, SWEEP_DMG_MULT, ARMOR, COUNTER_MULT,
  RIPOSTE_MULT, FOLLOWUP_CHANCE, RING_GAP, RING_FOLLOW_LEAD, JITTER, RING_CURVES, RING_CURVES_SANFT, RHYTHMS, RING_LEAD_MIN,
  CHARGE_CHANCE, CHARGE_COOLDOWN, CHARGE_MULT, CHARGE_HP_CAP, CHARGE_LEAD, TAKT, DODGE_COST, PARRY_GAIN,
  ATTACK_NERVES, ATTACK_NERVES_PERFECT, ENRAGE_AT, EARLY_LIMIT, AP_MAX, AP_START, SEQ5_AP_SEQ, SEQ5_AP_BONUS,
  AP_MAX_CAP, MEISTER_WINDOW, GRADE_MULT, isPerfectGrade, QTE, PRECISE_WINDOW, PRECISE_GRADE_MULT, HEAVY_MULT,
  HEAVY_FLAT, WEAK_MULT, SEQ_WARD_MULT, FLEE_ROUNDS_TOUGH, SLOW_MULT, LATERNE_PROFAN_MULT, LATERNE_PROFAN_SEQ,
  CONFUSE_LOCK, BURY_LOCK, TORF_RETTER_SHIELD, GRADE_UP, MAX_FOES, GROUP_HP_SHARE, GROUP_DMG_SHARE, GROUP_REWARD,
  GROUP_LOOT_BONUS, AOE_DMG_MULT, SKILLS, isPrecise, skillBars, judgeDefense, isPerfectDodge, isOffensive,
  judgeTiming, playerPower, duoHpMult, HEAL_TARGET_PATHS, HEAL_SCALE_PATHS, HEAL_HP_PCT, HEAL_GRADE_MULT,
  SHIELD_HP_REF, SHIELD_CAP_PCT, beyonderInfo, pfadZeile
} from './kampfWerte.js';

export class Combat {
  constructor(state, encounterId, { pack = [] } = {}) {
    let enc = state.content.encounters[encounterId];
    if (!enc) throw new Error(`Unbekannter Kampf: ${encounterId}`);
    this.state = state;
    this.foes = [{ struck: [] }]; // Gegnergruppe: Anführer zuerst, Begleiter dahinter
    this.fi = 0; // für welchen Gegner die Werte gerade gelten
    this.aimIdx = 0; // wen die Spieler anvisieren
    this.id = encounterId;
    // Seq-4-Rituale (core/Seq4.js): Regeln der laufenden Prüfung, gelesen beim Prüfling. Solo: Spieler 2 schaut zu;
    // ist der Prüfling Spieler 2, tauschen die Werte für die Dauer des Kampfes (swapped), damit er Kämpfer 1 ist.
    let prover = state.combatBy ?? state.acting ?? 1;
    const rulesOf = (n) => (enc.practice ? null : state.withPlayer(n, () => state.verdauCombatRules?.(encounterId, enc) ?? state.pfadTaskRules?.(encounterId, enc) ?? state.seq4CombatRules?.(encounterId, enc) ?? state.hochCombatRules?.(encounterId, enc) ?? state.pfadCombatRules?.(encounterId, enc) ?? null, { quiet: true })); // Pfadgänger: Aufgaben mit Sonderregeln
    this.rules = rulesOf(prover);
    // Kartengegner startet die Welt als Spieler 1: steckt nur Spieler 2 in einer Prüfung (Echo taub, Uhr, Maske, Faden), gelten seine Regeln
    if (!this.rules && prover === 1 && state.acting === 1 && state.hasP2?.() && !state.splitOn) { // im Splitscreen kämpft jeder für sich
      const r2 = rulesOf(2);
      if (r2) { this.rules = r2; prover = 2; }
    }
    // Wetter (core/Wetter.js): nur draußen, nie in Übungen und Ritualen; Nebelnacht macht Gegner zäher und die Beute reicher
    this.wetter = state.kampfWetter?.(enc, { ritual: !!this.rules }) ?? null;
    this.swapped = false;
    if ((this.rules?.solo || state.splitOn) && prover === 2 && state.acting === 1 && state.p2) { state.swapPersonal(); this.swapped = true; } // Splitscreen: jeder kämpft allein auf seiner Karte
    if (this.rules?.scale) {
      const sc = (list) => list.map((a) => (a.action ? a : { ...a, damage: Math.max(1, Math.round(a.damage * this.rules.scale.dmg)) }));
      enc = { ...enc, hp: Math.round(enc.hp * this.rules.scale.hp), attacks: sc(enc.attacks), ...(enc.phase2?.attacks ? { phase2: { ...enc.phase2, attacks: sc(enc.phase2.attacks) } } : {}) }; // Zorn-Phase gleich mit
    }
    const ritualEnc = enc; // Gruppen im Ritual: Begleiter mit denselben Ritualwerten
    // Seq-5-Ritual der Laterne: ein Spiegelgegner (`mirror`) ist so stark wie der, der ihn gerufen hat.
    // Leben als Vielfaches seines Höchstlebens, Schaden je Angriff als Vielfaches seiner Schlagkraft (ohne die üblichen Zuschläge).
    if (enc.mirror) {
      const by = state.combatBy ?? state.acting ?? 1;
      const power = playerPower(state, by);
      const maxHp = state.withPlayer(by, () => state.maxHp, { quiet: true });
      enc = { ...enc, hp: Math.max(10, Math.round(maxHp * (enc.mirror.hp ?? 1) / ENEMY_HP_MULT)), attacks: enc.attacks.map((a) => ({ ...a, damage: Math.max(1, Math.round(a.damage * power * (enc.mirror.dmg ?? 1) / ENEMY_DMG_MULT)) })) };
    }
    const duo = !!state.hasP2?.() && !this.rules?.solo && !state.splitOn;
    this.duoHpMult = duo ? enc.duo_hp_mult ?? Math.min(duoHpMult(state), enc.duo_hp_max ?? Infinity) : 1; // `duo_hp_mult`: fester Koop-Aufschlag, ein schwacher Partner macht den Gegner nicht leichter
    this.rng = state.rng ?? Math.random;
    this.taktRng = taktRng(TAKT.seed ?? Math.floor(Math.random() * 2 ** 31));
    this.initFoe(enc, encounterId);
    enc = this.enc;
    const zone = state.content.zones?.[enc.zone];
    const rank = enc.boss ? 'boss' : enc.elite ? 'elite' : 'normal';
    const byRank = (v) => (v && typeof v === 'object' ? v[rank] : v);
    // Flucht: starke Gegner (Elite, Boss) halten dich noch FLEE_ROUNDS_TOUGH Runden fest, Daten können es überschreiben
    this.fleeRounds = enc.practice ? 0 : enc.flee_rounds ?? byRank(zone?.flee_rounds) ?? (enc.boss || enc.elite ? FLEE_ROUNDS_TOUGH : 0);
    this.fleeing = null; // { left, by }: Rückzug läuft, noch so viele Runden durchhalten (zu zweit gemeinsam)
    // Kapitel 2 (Wexmoor): das Gebiet zehrt an den Nerven (`drain` pro Runde) und lauert auf (`ambush`: Chance, dass der Gegner zuerst zuschlägt)
    this.drain = enc.practice ? 0 : enc.drain ?? zone?.drain ?? 0;
    this.ambushChance = enc.practice ? 0 : enc.ambush ?? zone?.ambush ?? 0;
    this.ambushed = null; // wird beim ersten ambush() entschieden (nach dem Setzen von rng)
    this.drainTick = 0;
    // Kämpfer: Spieler 1 und (lokaler Koop) Spieler 2, jeder mit eigener Konzentration, Schutz, Blutung, Zug.
    // ap, shield, evading, bleed, actions, itemUsed lesen sich über Zugriffe beim gerade betroffenen Kämpfer.
    // Ab Sequenz 7 beginnt man den Kampf mit mehr Konzentration (Passiv ap_start)
    const fighter = (hp, n) => ({
      ap: Math.max(0, Math.min(this.apMaxOf(n), AP_START + (this.wetter?.def?.ap ?? 0) + state.withPlayer(n, () => state.passive('ap_start'), { quiet: true }))), shield: 0, evading: false, bleed: null, actions: 0, itemUsed: false, down: false, hpBefore: hp, bleedTick: 0, focused: false,
      focusTick: 0, focusGain: 0, // Konzentrations-Artefakte: Leben, das Flüche am Rundenende kosten, und Konzentration zum Rundenstart
    });
    this.fighters = { 1: fighter(state.hp, 1) };
    if (duo) this.fighters[2] = fighter(state.p2.hp, 2);
    this.lehre = enc.training ? new Lehrstunde(Object.keys(this.fighters)) : null; // Pflicht-Kampftraining mit Holt (core/Lehrstunde.js)
    this.actor = 1; // wer am Zug ist
    this.target = 1; // wen der Gegner gerade angreift (bei Flächenangriffen der erste)
    this.targets = [1]; // alle, die der aktuelle Angriff trifft (Flächenangriff: beide)
    this.struck = []; // wen der Gegner in dieser Runde schon angegriffen hat (zu zweit jeden einmal)
    this.cur = null; // für wen die Werte gerade gelten (null = wer am Zug ist)
    this.stunned = false;
    this.round = 1;
    this.attackIndex = 0;
    this.outcome = null; // 'won' | 'lost' | 'fled'
    this.log = [];
    if (this.rules?.verdauStufe) this.log.push(state.verdauStufeText(this.rules.verdauStufe)); // Prüfstein: aktuelle Stufe zeigen
    if (this.wardMult() < 1) this.log.push(`${enc.name} ist zu mächtig für dich: Ohne Sequenz ${enc.min_seq} prallt fast alles an ${enc.name.startsWith('Die ') ? 'ihr' : 'ihm'} ab.`);
    this.confused = false; // nächster gegnerischer Angriff trifft den Gegner selbst
    this.confuseLock = 0; // Eliten/Bosse: Runden, in denen eine neue Verwirrung nicht greift (CONFUSE_LOCK)
    // Gegnergruppe: Begleiter dazu (nie in Übungen, Prüfungen oder gegen Spiegelbilder)
    if (!enc.practice && !this.rules && !enc.mirror) for (const id of (pack?.length ? pack : enc.begleiter ?? [])) this.addFoe(id); // begleiter: feste Begleiter (Rivale ab Seq 4, Wrackmutter in Kapitel 7)
    // Seq 3 bis 1 (core/SeqHoch.js, Seb 2026-11-26): Ritualketten gegen Gruppen, Begleiter gleich stark gestärkt wie der Anführer
    if (this.rules?.gruppe && !enc.practice && !enc.mirror) for (let i = 0; i < this.rules.gruppe; i++) this.addFoe(encounterId, ritualEnc);
    // Kurglocke (Kapitel 4): gewöhnliche Gegner schlafen zu Beginn und setzen ihren ersten Zug aus.
    if (!enc.boss && !enc.practice && [1, 2].some((n) => this.fighters[n] && state.withPlayer(n, () => state.passive('opening_stun'), { quiet: true }))) {
      for (const f of this.foes) if (!f.enc.boss) f.stunned = true;
      this.log.push(`${enc.name} schläft beim ersten Ton der Glocke ein.`);
    }
    this.burn = null; // { damage, rounds, source } Brand oder Gift
    // Menschliche Gegner (Sekten) haben Kniffe: Panzer, Schleier, Blutung, Einschüchterung
    this.enemyGuard = 0; // fängt Schaden am Gegner ab
    this.veiled = false; // nächste Aktion des Spielers trifft nur mit präzisem Takt
    this.lastAction = null; // { name, text } Kniff des Gegners statt eines Angriffs
    // Zweite Pfadfertigkeiten
    this.weakened = null; // { mult, rounds }: der Gegner schlägt schwächer zu
    this.slowed = false; // sein nächster Angriff kommt gedehnt
    this.readNext = false; // sein nächster Angriff lässt sich parieren, auch wenn er sonst unparierbar wäre
    this.stolen = 0; // Schilling, die ihm im Kampf abgenommen wurden
    this.curSkill = null; // { id, holy } während einer Fertigkeit, damit hurtEnemy den Todesstoß zuordnen kann
    this.killedBy = null; // womit der Gegner fiel (Seq-5-Ritual der Laterne verlangt ein Leuchten)
    this.voiceWindow = false; // Seq-5-Ritual des Echos: der Pfadgänger lag schon unter 10 % Leben
    state.seq5CombatStart?.(this);
    if (this.duo && !this.swapped) this.on(2, () => state.seq5CombatStart?.(this)); // Koop: Zeitprüfung der Uhr von Spieler 2
    this.tierSchutz = null; // Codex DF: Hund halbiert den ersten Treffer
    state.tierKampfStart?.(this);
    // Seq 4: Schatten (eigenes Leben), Uhr (Fehler zählen), Moor (Moorwasser je Runde), Ausweichzähler
    this.ruleBroken = null; // Verstoß gegen die Prüfung: der Kampf endet als Niederlage
    this.enemyAttacks = 0;
    this.dodgeErrors = 0;
    this.roundSkill = null;
    this.itemHit = false;
    state.combatRules = this.rules;
    if (this.rules?.shadow) {
      this.body = { hp: state.hp, maxHp: state.maxHp };
      state.maxHp = this.rules.shadowMax;
      state.hp = Math.max(1, Math.min(this.rules.shadowMax, this.rules.shadowHp));
      this.fighters[1].hpBefore = state.hp;
      this.pickRoundSkill();
    }
    if (this.rules?.moorwater) this.drinkMoor();
    if (this.rules?.startHp) state.hp = Math.max(1, Math.min(state.hp, Math.round(state.maxHp * this.rules.startHp))); // Seq 3 (Eisen)
    this.itemsUsedTotal = 0;
    if (!enc.practice && !enc.mirror && !this.rules?.shadow) this.vorbereitet();
    this.roundDmg = 0; // Schaden am Gegner in dieser Runde (für max_round_dmg)
    this.capped = 0; // davon abgeprallt, für die Meldung der nächsten Aktion
    // Kampfprotokoll für den Balance-Abgleich (core/Kampfprotokoll.js): nur mit Ablage (im Spiel), nie in Übungen
    this.prot = state.kprotSink && !enc.practice && !enc.training ? new KampfRekorder(this) : null;
    this.formStart(); // Pfadgestalt: einmal je Kampf, höchstens FORM_KAMPF_RUNDEN Runden (core/CombatGestalt.js)
  }

  /**
   * Schaden eines einzelnen Treffers einer Fertigkeit gegen den aktuellen Gegner, vor Schranke, Rüstung und Panzer
   * (in on(actor) aufrufen). gm: Abschlag, weil der Gegner den Zug schon kennt. useSkillNow und previewSkill teilen ihn.
   */
  skillHitDamage(sk, skillId, grade, gradeMult, aoeMult = 1, gm = 1) {
    let damage;
    if (sk.flat) {
      const holy = sk.holy || skillId === 'ward';
      damage = sk.flat * gradeMult[grade] * (this.enemy.occult && holy ? 2 : 1) * (this.weak ? WEAK_MULT : 1);
      damage *= this.occultFactor();
      damage *= this.state.passive('dmg_mult') * aoeMult;
      damage = Math.max(1, Math.round(damage));
    } else {
      damage = Math.max(1, Math.round(this.hitDamage(sk.mult, grade, gradeMult) * aoeMult));
    }
    const wm = this.wetterSkillMult();
    if (wm !== 1 && damage) damage = Math.max(1, Math.round(damage * wm));
    if (gm !== 1 && damage) damage = Math.max(1, Math.round(damage * gm));
    return damage;
  }

  // --- Anzeige (nur lesen, verbraucht keinen Zufall, ändert keine Werte) ------------------------
  /**
   * Zugfolge der laufenden Runde für die Kampfanzeige: erst die Spieler (1, dann 2), dann jeder Gegner der Gruppe.
   * side: 'player' (Spieler wählen gerade) oder 'enemy' (die Gegner schlagen zu). Je Eintrag: done, now, down.
   */
  turnOrder(side = 'player') {
    const up = this.standing();
    const enemy = side === 'enemy';
    const players = Object.keys(this.fighters).map(Number).map((n) => {
      const down = this.fighters[n].down;
      return { kind: 'player', n, down, now: !enemy && !down && n === this.actor, done: !down && (enemy || (this.duo && n < this.actor)) };
    });
    const foes = this.foes.map((f, i) => {
      const down = f.enemy.hp <= 0;
      const now = enemy && !down && i === this.fi && !this.outcome;
      return { kind: 'foe', i, down, now, done: enemy && !down && !now && up.length > 0 && up.every((n) => f.struck.includes(n)) };
    });
    return [...players, ...foes];
  }

  /**
   * Absicht von Gegner i für seinen nächsten Zug (Anzeige). Die Attacken der Gegner laufen in fester Reihe, nur Ziel,
   * Takt und Nachsetzen sind Zufall. kind: 'attack' | 'act' (Kniff) | 'charge' (Aufladeschlag) | 'stunned' | 'confused' | 'hidden'.
   * damage: Schaden je Schlag vor Schutz und Rüstung (ohne Flächen- und Nachsetz-Zufall).
   */
  intentOf(i = this.fi) {
    if (!this.foes[i] || this.foes[i].enemy.hp <= 0 || this.outcome) return null;
    return this.withFoe(i, () => {
      if (this.rules?.deaf) return { kind: 'hidden' }; // Seq 4 (Echo): keine Ankündigung
      const list = this.enc.attacks ?? [];
      let atk = list[this.attackIndex % list.length];
      if (!atk) return null;
      if (this.charging) {
        const strikes = list.filter((a) => !a.action && a.hits?.length);
        if (atk.action && strikes.length) atk = strikes.reduce((b, a) => (a.damage * a.hits.length > b.damage * b.hits.length ? a : b));
        if (atk.action) return { kind: 'act', action: atk.action, name: atk.name, value: atk.value ?? 0, pfad: !!atk.pfad };
        return { kind: 'charge', name: atk.name, hits: atk.hits?.length ?? 1, damage: Math.max(1, Math.round(Math.max(1, Math.round(atk.damage * this.enemyDmgFactor(false))) * CHARGE_MULT)), all: this.standing().length > 1 };
      }
      if (this.stunned) return { kind: 'stunned' };
      if (this.confused) return { kind: 'confused', name: atk.name };
      if (atk.action) return { kind: 'act', action: atk.action, name: atk.name, value: atk.value ?? 0, pfad: !!atk.pfad };
      return {
        kind: 'attack', name: atk.name, hits: atk.hits?.length ?? 1, damage: Math.max(1, Math.round(atk.damage * this.enemyDmgFactor(false))),
        unparryable: this.unparryable.has(atk.name) && !this.readNext, nur_parade: !!atk.nur_parade, slowed: !!this.slowed, enraged: this.enraged(), bleed: atk.bleed ?? null, nerves: atk.nerves ?? 0, pfad: !!atk.pfad,
        sweep: atk.sweep === true && this.duo && this.standing().length > 1,
      };
    });
  }

  /** Schaden am aktuellen Gegner nach Schranke, Rüstung und Panzer, ohne etwas zu ändern (Vorschau zu hurtEnemy). */
  previewHurt(n, pierce = false, armor = this.armor, guard = this.enemyGuard) {
    if (this.rules?.potionOnly || n <= 0) return 0;
    n = Math.max(1, Math.round(n * this.wardMult() * narbeMult(this.state, this.enc, 'schaden')));
    if (armor && !pierce) n = Math.max(1, n - armor);
    n -= Math.min(guard, n);
    return n;
  }

  /**
   * Vorschau einer Fertigkeit des Spielers am Zug gegen das Ziel (Anzeige beim Zielen, ändert nichts).
   * Schaden zusammen je Takt-Bewertung (miss/low=gut/high=präzise/master), kills: reicht schon ein guter Takt für den Todesstoß,
   * fx: weitere Wirkungen mit Zahlen ({ k, v, r }), so wie useSkillNow sie anwenden würde.
   */
  previewSkill(skillId) {
    const sk = this.skillDef(skillId);
    if (!sk) return null;
    const n = this.actor;
    return this.on(n, () => this.withFoe(this.aim, () => {
      const precise = isPrecise(sk);
      const gradeMult = precise ? PRECISE_GRADE_MULT : GRADE_MULT;
      const aoeMult = sk.aoe ? AOE_DMG_MULT : 1;
      const zaehlt = zaehltFuerGewoehnung(skillId, sk) && !this.enc.practice && !this.rules?.shadow;
      const lern = this.lernt?.[n];
      const gm = zaehlt ? gewoehnMult(lern?.id === skillId ? lern.n : 0) : 1;
      const focused = this.focused && skillBars(sk) > 0;
      const hits = sk.hits ?? 0;
      const bruch = this.armor ? ruestungsBruch(bruchStufen(sk), this.armor, this.armorStart) : 0; // wirkt schon auf diesen Schlag
      const panzerWeg = sk.guard_break ? this.enemyGuard ?? 0 : 0;
      const total = (grade0) => {
        const g1 = focused ? GRADE_UP[grade0] ?? grade0 : grade0;
        const grade = sk.sure && g1 === 'miss' ? 'good' : g1;
        let raw = 0;
        for (let h = 0; h < hits; h++) raw += this.veiled && !isPerfectGrade(grade) ? 0 : this.skillHitDamage(sk, skillId, grade, gradeMult, aoeMult, gm);
        const trifft = !(grade === 'miss' && !sk.sure);
        return this.previewHurt(raw, !!sk.pierce, this.armor - (trifft ? bruch : 0), (this.enemyGuard ?? 0) - (trifft ? panzerWeg : 0));
      };
      const out = { hits, precise, aoe: !!sk.aoe, targets: sk.aoe ? this.livingFoes().length : 1, veiled: this.veiled && hits > 0, focused, known: gm < 1, armor: sk.pierce ? 0 : (this.armor ?? 0) - bruch, guard: (this.enemyGuard ?? 0) - panzerWeg, fx: [] };
      if (hits) {
        Object.assign(out, { miss: total('miss'), low: total('good'), high: total('perfect'), master: total('meister') });
        out.kills = out.low >= this.enemy.hp;
        out.killsHigh = out.high >= this.enemy.hp;
      }
      const fx = out.fx;
      const lockOf = (lock) => (this.unshakable() ? 'immune' : lock > 0 ? 'locked' : 'ok');
      if (sk.stun) fx.push({ k: 'stun', v: lockOf(0) });
      if (sk.confuse) fx.push({ k: 'confuse', v: lockOf(this.confuseLock) });
      if (sk.bury) fx.push({ k: 'bury', v: lockOf(this.buryLock) });
      if (sk.burn) fx.push({ k: 'burn', v: Math.max(1, Math.round(sk.burn[0] * aoeMult)), r: sk.burn[1] });
      if (sk.extend_burn && this.burn) fx.push({ k: 'extend_burn', v: sk.extend_burn });
      if (sk.weaken) fx.push({ k: 'weaken', v: Math.round((1 - sk.weaken[0]) * 100), r: sk.weaken[1] });
      if (sk.weak && !this.weak) fx.push({ k: 'weak' });
      if (sk.heal) fx.push({ k: 'heal', v: this.skillHeal(sk.heal) });
      if (sk.heal_all) fx.push({ k: 'heal_all', v: this.skillHeal(sk.heal_all) });
      if (sk.shield) fx.push({ k: 'shield', v: this.skillShield(sk.shield) });
      if (sk.shield_all) fx.push({ k: 'shield_all', v: this.skillShield(sk.shield_all) });
      if (sk.drain) fx.push({ k: 'drain', v: Math.round(sk.drain * 100) });
      if (sk.slow) fx.push({ k: 'slow' });
      if (sk.read) fx.push({ k: 'read' });
      if (sk.evade) fx.push({ k: 'evade' });
      if (sk.focus) fx.push({ k: 'focus' });
      if (panzerWeg) fx.push({ k: 'guard_break', v: panzerWeg });
      if (bruch) fx.push({ k: 'armor_break', v: bruch });
      if (sk.ap_gain) fx.push({ k: 'ap', v: sk.ap_gain });
      if (sk.nerves_gain) fx.push({ k: 'nerves', v: sk.nerves_gain });
      if (skillId === 'attack') fx.push({ k: 'ap', v: 1 + this.state.passive('attack_ap'), r: 2 + this.state.passive('attack_ap') });
      return out;
    }));
  }

  /**
   * Schadensfaktor eines Angriffs des aktuellen Gegners (ohne Zufall): Grundzuschlag, Rage, Elite, Koop, Fläche, Steigerung,
   * Gruppenanteil, Wetter, Härtegrad, Schwächung, Narbe. prepareAttack und die Absichts-Vorschau (intentOf) teilen ihn.
   */
  enemyDmgFactor(sweep = false) {
    const rage = this.enraged();
    const tough0 = this.enc.elite;
    // Feld `ramp`: der Gegner wird mit jeder Runde stärker (gegen endloses Abwarten hinter Schilden)
    const ramp = 1 + this.rampRate() * Math.max(0, this.round - 1);
    const weak = this.weakened?.rounds > 0 ? this.weakened.mult : 1;
    return (this.enc.practice ? 1 : ENEMY_DMG_MULT * (rage ? 1.2 : 1) * (tough0 ? ELITE_DMG_MULT : 1) * (this.duo && !this.duoFull ? DUO_DMG_MULT : 1) * (sweep ? SWEEP_DMG_MULT : 1) * ramp * this.dmgMult * (this.foes[this.fi]?.dmgShare ?? 1) * this.wetterFoeMult() * this.gradFaktor('dmg')) * weak * narbeMult(this.state, this.enc, 'erlitten'); // höhere Wesen und Wexmoor (duo_full) schlagen zu zweit nicht schwächer
  }
}

mixin(Combat, CombatGruppe, CombatFertigkeit, CombatGegner, CombatRunde, CombatGestalt);

// Gegnerwerte: gehören dem gerade betroffenen Gegner (this.fi)
for (const key of PER_FOE) {
  Object.defineProperty(Combat.prototype, key, {
    get() { return (this.foes[this.fi] ?? this.foes[0])[key]; },
    set(v) { (this.foes[this.fi] ?? this.foes[0])[key] = v; },
  });
}

// ap, shield, evading, bleed, actions, itemUsed: gehören dem gerade betroffenen Kämpfer
for (const key of PER_FIGHTER) {
  Object.defineProperty(Combat.prototype, key, {
    get() { return this.fighter()[key]; },
    set(v) { this.fighter()[key] = v; },
  });
}
Object.defineProperty(Combat.prototype, 'bleedTick', {
  get() { return Object.values(this.fighters).reduce((n, f) => n + (f.bleedTick ?? 0), 0); },
});
