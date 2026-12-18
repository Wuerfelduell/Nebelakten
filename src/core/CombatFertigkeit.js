// Kampf: Fertigkeiten, Gegenstände, Heilung/Schild, Sonderaktionen und Flucht des Spielers.
import { SCHATTEN_ATTACKE } from './Seq4.js';
import { SKILLS, isOffensive, DODGE_COST, LATERNE_PROFAN_SEQ, LATERNE_PROFAN_MULT, GRADE_MULT, WEAK_MULT, HEAL_SCALE_PATHS, HEAL_HP_PCT, HEAL_GRADE_MULT, SHIELD_HP_REF, SHIELD_CAP_PCT, HEAL_TARGET_PATHS, isPrecise, PRECISE_GRADE_MULT, skillBars, GRADE_UP, AOE_DMG_MULT, isPerfectGrade, CONFUSE_LOCK, BURY_LOCK, ATTACK_NERVES_PERFECT, ATTACK_NERVES, ruestungsBruch, bruchStufen } from './kampfWerte.js';
import { FIGHT_DIGEST_MULT, MOOR_DIGEST, pathActions } from './Pathways.js';
import { zaehltFuerGewoehnung, gewoehnMult, gewoehnProzent } from './Gewoehnung.js';

/** Teil von Combat: die Methoden landen per mixin() auf Combat.prototype (siehe Combat.js). */
export class CombatFertigkeit {
  /** Grundfertigkeiten plus die Fähigkeiten des eigenen Pfades. */
  skillDef(id) {
    if (this.rules?.shadow) {
      if (id === 'attack') return SCHATTEN_ATTACKE;
      if (id !== this.roundSkill) return undefined;
    }
    return this.on(this.actor, () => SKILLS[id] ?? this.state.pathwaySkills()[id]);
  }

  /** Schattensteuerung: jede Runde genau eine zufällige eigene Fähigkeit. */
  pickRoundSkill() {
    const ids = Object.keys(this.on(this.actor, () => this.state.pathwaySkills()));
    this.roundSkill = ids.length ? ids[Math.floor(this.rng() * ids.length)] : null;
    if (this.roundSkill) this.state.sfx?.('schatten_auslosen'); // DS: dunkler Würfel, eine Fähigkeit für diese Runde
  }

  /** Lässt die Prüfung diese Fertigkeit zu? */
  ruleAllows(id, sk) {
    const r = this.rules;
    if (!r || !sk) return true;
    if (r.onlyAttack && id !== 'attack') return false;
    if (r.potionOnly && (id === 'attack' || isOffensive(sk))) return false;
    if (r.noHeal && (sk.heal || sk.heal_all || sk.drain)) return false;
    return true;
  }

  /** Nervenkosten einer Fertigkeit: Grundkosten nach Konzentration, Gewöhnung der Sequenz, Passive (Pfad des Echos, Artefakte). */
  composureCost(sk) {
    return this.state.skillComposureCost(sk);
  }

  /** Was Ausweichen gerade kostet (Artefakte: dodge_cost). */
  dodgeCost() {
    return Math.max(0, DODGE_COST + this.state.passive('dodge_cost'));
  }

  // --- Spieler -------------------------------------------------------------
  skills() {
    return this.on(this.actor, () => this.skillsNow());
  }

  skillsNow() {
    let all = { ...SKILLS, ...this.state.pathwaySkills() };
    if (this.rules?.shadow) all = { attack: SCHATTEN_ATTACKE, ...(this.roundSkill && all[this.roundSkill] ? { [this.roundSkill]: all[this.roundSkill] } : {}) };
    return Object.entries(all).map(([id, sk]) => ({
      id, ...sk, composure: this.composureCost(sk), forbidden: !this.ruleAllows(id, sk),
      usable: this.ap >= sk.cost && this.state.composure >= this.composureCost(sk) && this.ruleAllows(id, sk) && !(sk.once && this.onceUsed?.[`${this.cur ?? this.actor}:${id}`]),
      spent: !!(sk.once && this.onceUsed?.[`${this.cur ?? this.actor}:${id}`]),
    }));
  }

  canUse(skillId) {
    return !!this.skills().find((s) => s.id === skillId && s.usable);
  }

  /**
   * Mehrere Aktionen pro Zug, solange Konzentration reicht. Der einfache Angriff
   * (kostet nichts, bringt Konzentration) beendet den Zug.
   */
  endsTurn(skillId) {
    return !this.skillDef(skillId)?.cost;
  }

  canUseItem() {
    return !this.itemUsed && !this.rules?.noItems && !this.on(this.actor, () => this.state.passive('no_items'));
  }

  /** Warum gerade kein Gegenstand geht (Oberfläche). */
  itemBlockedText() {
    if (this.rules?.noItems) return 'der Schatten trägt nichts';
    return this.on(this.actor, () => this.state.passive('no_items')) ? 'ein Artefakt verbietet es' : 'schon benutzt';
  }

  /** Lässt die Prüfung diesen Gegenstand zu? (keine Heilung im Traum) */
  itemAllowed(id) {
    const it = this.state.item(id);
    return !(this.rules?.noHeal && it?.heal);
  }

  /** Neue Runde: alle Spieler dürfen wieder handeln, Spieler 1 beginnt (wenn er steht). */
  startTurn() {
    for (const f of Object.values(this.fighters)) { f.actions = 0; f.itemUsed = false; }
    for (const f of this.foes) f.struck = [];
    this.actor = this.fighters[1].down && this.duo ? 2 : 1;
  }

  /** Schaden eines Treffers mit Waffe und Bewertung. */
  /** Schadensfaktor nach Gegnerart: okkult → occult_mult, sonst bei der Laterne (ab Seq 8) LATERNE_PROFAN_MULT. */
  occultFactor() {
    if (this.enemy.occult) return this.state.passive('occult_mult');
    const p = this.state.pathway;
    return !this.enc.practice && p?.id === 'laterne' && p.seq <= LATERNE_PROFAN_SEQ ? LATERNE_PROFAN_MULT : 1;
  }

  hitDamage(mult, grade, gradeMult = GRADE_MULT) {
    const w = this.state.weaponStats();
    let dmg = w.atk * mult * gradeMult[grade];
    if (this.enemy.occult && w.occult) dmg *= w.occult;
    dmg *= this.occultFactor();
    if (this.weak) dmg *= WEAK_MULT;
    dmg *= this.state.passive('dmg_mult');
    return Math.max(1, Math.round(dmg));
  }

  /**
   * Führt eine Fertigkeit aus. grades: Bewertungen der Takt-Drücke ('meister'|'perfect'|'good'|'miss').
   * Ergebnis: { hits: [{grade, damage}], total, stunned }
   */
  useSkill(skillId, grades = []) {
    try {
      const r = this.on(this.actor, () => this.useSkillNow(skillId, grades));
      this.prot?.fertigkeit(this.actor, skillId, grades);
      return r;
    } finally {
      this.healTarget = null; // Heilziel gilt nur für diese eine Fertigkeit
    }
  }

  /**
   * Heilmenge einer Fertigkeit für den Handelnden (in on(actor) aufrufen). Moor: + HEAL_HP_PCT des Höchstlebens
   * (bei Partnerheilung zählt das Leben des Heilers) und Bonus für den besten Takt.
   */
  skillHeal(base, graded = []) {
    if (!base || !HEAL_SCALE_PATHS.has(this.state.pathway?.id)) return base;
    const best = graded.includes('meister') ? 'meister' : graded.includes('perfect') ? 'perfect' : null;
    return Math.round((base + this.state.maxHp * HEAL_HP_PCT) * (HEAL_GRADE_MULT[best] ?? 1));
  }

  /** Schutzmenge einer Fertigkeit für den Handelnden (in on(actor) aufrufen): wächst ab SHIELD_HP_REF mit dem Höchstleben. */
  skillShield(base) {
    return Math.round(base * Math.max(1, this.state.maxHp / SHIELD_HP_REF) * this.state.passive('shield_mult'));
  }

  /** Schutz aufstocken, gedeckelt auf SHIELD_CAP_PCT des Höchstlebens des Geschützten (n; ohne n der Handelnde). */
  addShield(current, amount, n = null) {
    const maxHp = n == null ? this.state.maxHp : this.asPlayer(n, () => this.state.maxHp); // Prüfbericht HX: auch aus dem Zug von Spieler 2 heraus der Geschützte
    const cap = Math.max(amount, Math.round(maxHp * SHIELD_CAP_PCT));
    return Math.max(current, Math.min(cap, current + amount));
  }

  /** Moor (Seb 2026-11-17): Den Partner im Kampf zu heilen verdaut den eigenen Trank (nur der Heiler, wie Parieren gewichtet). */
  digestPartnerHeal() {
    if (this.enc.practice) return;
    this.state.digestOwn('heal_partner', this.enc.boss ? FIGHT_DIGEST_MULT.boss : this.enc.elite ? FIGHT_DIGEST_MULT.elite : 1);
  }

  /** Moor ab Seq 5: Spieler `n` hat gerade als Moor-Wirker gehandelt? */
  moorHigh(n = this.actor) {
    if (this.enc.practice) return false;
    const p = this.asPlayer(n, () => this.state.pathway);
    return p?.id === MOOR_DIGEST.path && p.seq <= MOOR_DIGEST.fromSeq;
  }

  /** Moor ab Seq 5: feste Verdauung für Spieler n (kind 'heal' oder 'shield'), je Kampf gedeckelt. Gibt den Zuwachs zurück. */
  moorDigest(kind, n = this.actor) {
    return this.pathAct(kind === 'heal' ? 'moor_heal' : 'moor_shield', n);
  }

  /** Feste Pfadhandlungen von Spieler n ab Seq 4 (PATH_ACTION_DIGEST), oder null. */
  pathActs(n = this.actor) {
    if (this.enc.practice || !n) return null;
    return pathActions(this.asPlayer(n, () => this.state.pathway)); // Prüfbericht HX: withPlayer(1) tauscht im Kontext von 2 nicht zurück
  }

  /** Feste Pfadhandlung `kind` für Spieler n verdauen, je Kampf gedeckelt. Gibt den Zuwachs zurück (0, wenn nicht sein Pfad). */
  pathAct(kind, n = this.actor) {
    const a = this.pathActs(n)?.[kind];
    if (!a) return 0;
    this.pathDigestCount ??= {};
    const key = `${n}:${kind}`;
    if ((this.pathDigestCount[key] ?? 0) >= a.cap) return 0;
    this.pathDigestCount[key] = (this.pathDigestCount[key] ?? 0) + 1;
    return this.asPlayer(n, () => this.state.addDigestion(a.pct, kind)) ?? 0;
  }

  /** Verdaut der Schutz von Spieler n beim Abfangen (Moor, Waage)? */
  shieldDigests(n = this.actor) {
    const a = this.pathActs(n);
    return !!(a?.moor_shield || a?.waage_schutz);
  }

  /** Heilung verdauen: Moor ab Seq 5 fest (moorDigest), darunter wie bisher nur Partnerheilung über die Pfad-Tabelle. */
  digestHeal(selfGot, partnerGot) {
    if (this.moorHigh()) { if (selfGot + partnerGot > 0) this.moorDigest('heal'); return; }
    if (partnerGot > 0) this.digestPartnerHeal();
  }

  /**
   * Koop: Heilt die Fertigkeit genau ein Ziel (`heal`, nicht Lebensraub), darf der Moor-Pfad wählen, wen sie heilt.
   * Solo oder liegender Partner: keine Wahl, es heilt wie immer einen selbst.
   */
  canChooseHealTarget(skillId) {
    const sk = this.skillDef(skillId);
    if (!sk?.heal || this.partnerOf() === null) return false;
    return HEAL_TARGET_PATHS.has(this.on(this.actor, () => this.state.pathway?.id));
  }

  /** Begraben: Gift des Gegners `from` springt auf den nächsten stehenden Gegner ohne (oder mit schwächerem) Gift über. */
  spreadPoison(from, effects) {
    const burn = this.withFoe(from, () => (this.enemy.hp > 0 ? this.burn : null));
    if (!burn) return;
    const to = this.livingFoes().find((j) => j !== from && this.withFoe(j, () => !this.burn || this.burn.damage < burn.damage));
    if (to == null) return;
    this.withFoe(to, () => { this.burn = { ...burn }; effects.push(`Gift springt auf ${this.enemy.name} über`); });
  }

  useSkillNow(skillId, grades) {
    const sk = this.skillDef(skillId);
    if (!this.canUse(skillId)) throw new Error(`Fertigkeit nicht möglich: ${skillId}`);
    this.lehre?.note(sk.cost > 0 ? 'skill' : 'attack', this.cur ?? this.actor);
    this.ap -= sk.cost;
    this.actions += 1;
    // Fluch ap_blood: jeder ausgegebene Punkt Konzentration kostet Leben
    const blood = sk.cost ? this.focusToll(sk.cost * this.state.passive('ap_blood')) : 0;
    const cc = this.composureCost(sk);
    if (cc) this.state.setComposure(this.state.composure - cc);
    const priceEffects = [];
    if (sk.cost) {
      // Artefakt-Fluch skill_unruhe: jede Fertigkeit bringt Unruhe
      const stir = this.state.passive('skill_unruhe');
      if (stir > 0 && this.state.pathway && !this.enc.practice) { this.state.setUnruhe(this.state.unruhe + stir); priceEffects.push(`+${+(stir * this.state.unruheGainMult()).toFixed(1)} Unruhe`); }
    }
    const precise = isPrecise(sk);
    const gradeMult = precise ? PRECISE_GRADE_MULT : GRADE_MULT;
    // Fokus (zweite Pfadfertigkeiten): die nächste Fertigkeit wird eine Bewertungsstufe besser getroffen
    const focused = this.focused && skillBars(sk) > 0;
    if (focused) this.focused = false;
    const graded = grades.slice(0, skillBars(sk)).map((g0) => { const g = focused ? GRADE_UP[g0] ?? g0 : g0; return sk.sure && g === 'miss' ? 'good' : g; });
    const effects = [...priceEffects];
    if (focused) effects.push('im Fokus getroffen');
    // Flächenfertigkeit: trifft jeden stehenden Gegner (dafür AOE_DMG_MULT), sonst nur das Ziel
    const aoeMult = sk.aoe ? AOE_DMG_MULT : 1;
    const main = this.fi;
    const targets = sk.aoe ? this.livingFoes() : [main];
    if (!targets.includes(main)) targets.unshift(main);
    const per = [];
    let stunned = false;
    let stunMissed = false;
    let anyLanded = false;
    let total = 0;
    let entzogen = 0; // tatsächlich genommene Leben (Lebensraub)
    const acts = new Set(); // feste Pfadhandlungen dieser Fertigkeit (PATH_ACTION_DIGEST), je Fertigkeit höchstens einmal
    const lernKey = this.cur ?? this.actor;
    const zaehlt = zaehltFuerGewoehnung(skillId, sk) && !this.enc.practice && !this.rules?.shadow;
    const gelesen = new Set(); // Gegner, gegen die diese Fertigkeit gerade lief (Reihe weiterzählen)
    for (const i of targets) this.withFoe(i, () => {
      if (i !== main && this.enemy.hp <= 0) return;
      // Gegner lernen dich kennen: dieselbe Fertigkeit mehrmals in Folge gegen diesen Gegner verliert an Wucht
      const lern = this.lernt?.[lernKey];
      const vorher = zaehlt && lern?.id === skillId ? lern.n : 0;
      const gm = zaehlt ? gewoehnMult(vorher) : 1;
      if (zaehlt) { gelesen.add(i); this.state.bestiarZug?.(this.id, skillId); }
      const hits = graded.slice(0, sk.hits).map((grade) => ({ grade, damage: this.skillHitDamage(sk, skillId, grade, gradeMult, aoeMult, gm) }));
      if (gm < 1 && hits.some((h) => h.damage)) effects.push(`${this.enemy.name} kennt diesen Zug schon (−${gewoehnProzent(vorher)} %)`);
      if (this.veiled && hits.length) {
        // Schleier: nur präzise Treffer finden das echte Gesicht
        this.veiled = false;
        let lost = false;
        for (const h of hits) if (!isPerfectGrade(h.grade) && h.damage) { h.damage = 0; lost = true; }
        if (lost) effects.push('der Schleier schluckt jeden ungenauen Treffer');
      }
      const raw = hits.reduce((n, h) => n + h.damage, 0);
      // Rüstungsdurchbruch wirkt schon auf den eigenen Schlag (vorher kam er erst danach und war gegen dicke Rüstung kaum zu spüren)
      const armorVor = this.armor;
      const landet = sk.hits === 0 || hits.some((h) => h.grade !== 'miss' && h.damage);
      const guardVor = this.enemyGuard;
      // Panzerbrecher brechen Panzer und Rüstung schon vor dem eigenen Schlag (vorher fraß der Panzer erst diesen Schlag)
      if (sk.guard_break && this.enemyGuard && landet) { effects.push(`Panzer ${this.enemyGuard} gebrochen`); this.enemyGuard = 0; }
      const stufen = bruchStufen(sk);
      if (stufen && this.armor && landet) { const cut = ruestungsBruch(stufen, this.armor, this.armorStart); this.armor -= cut; effects.push(`Rüstung -${cut}`); }
      this.curSkill = { id: skillId, holy: !!(sk.holy || skillId === 'ward') };
      this.lebenGenommen = 0;
      const dealt = this.hurtEnemy(raw, { pierce: !!sk.pierce });
      this.curSkill = null;
      total += dealt;
      entzogen += Math.min(dealt, this.lebenGenommen ?? dealt);
      per.push({ i, hits, total: dealt });
      if (raw > dealt) effects.push(`Panzer fängt ${raw - dealt} ab`);
      const landed = sk.hits === 0 || hits.some((h) => h.grade !== 'miss' && h.damage);
      anyLanded ||= landed;
      const done = this.outcome || this.enemy.hp <= 0;
      if (landed && dealt > 0 && (sk.holy || skillId === 'ward')) acts.add('laterne_licht');
      if (landed && (armorVor || guardVor) && (sk.pierce || sk.guard_break || sk.armor_break)) acts.add('schluessel_aufbrechen');
      if (sk.weak && landed) acts.add('faden_schwachstelle');
      // Betäuben gelingt nur mit einem präzisen Takt; sonst bleibt der Gegner wach
      if (sk.stun && !done) {
        if (this.unshakable()) { stunMissed = true; effects.push(`${this.enemy.name} lässt sich nicht betäuben`); }
        else if (graded.some(isPerfectGrade)) { this.stunned = true; stunned = true; acts.add('echo_verstummt'); } else { stunMissed = true; effects.push('nur ein präziser Treffer hätte betäubt'); }
      }
      if (sk.weak && landed && !this.weak) { this.weak = true; effects.push('Schwachstelle erkannt'); }
      if (sk.confuse && landed) {
        const lock = this.enc.practice ? 0 : this.enc.boss ? CONFUSE_LOCK.boss : this.enc.elite ? CONFUSE_LOCK.elite : 0;
        if (this.unshakable()) effects.push(`${this.enemy.name} lässt sich nicht verwirren`);
        else if (this.confuseLock > 0) effects.push(`${this.enemy.name} durchschaut die Täuschung noch`);
        else { this.confused = true; this.confuseLock = lock ? lock + 1 : 0; effects.push('Gegner verwirrt'); acts.add('maske_verwirrt'); }
      }
      if (sk.bury && landed && !done) {
        const lock = this.enc.practice ? 0 : this.enc.boss ? BURY_LOCK.boss : this.enc.elite ? BURY_LOCK.elite : 0;
        if (this.unshakable()) effects.push(`${this.enemy.name} lässt sich nicht begraben`);
        else if (this.buryLock > 0) effects.push(`${this.enemy.name} gräbt sich noch frei`);
        else { this.stunned = true; stunned = true; this.buryLock = lock ? lock + 1 : 0; effects.push('Gegner begraben, setzt eine Runde aus'); }
      }
      if (sk.burn && landed && !done) {
        // Ein stärkerer oder längerer Brand ersetzt den alten, ein schwächerer verlängert ihn nur (extend_burn)
        const dmg = Math.max(1, Math.round(sk.burn[0] * aoeMult));
        const old = this.burn;
        if (!old || old.damage <= dmg) { this.burn = { damage: dmg, rounds: Math.max(sk.burn[1], old?.rounds ?? 0), source: skillId }; effects.push(`${this.burn.rounds} Runden je ${dmg} Schaden`); acts.add('laterne_brand').add('kessel_brand'); }
      }
      if (sk.extend_burn && this.burn && !done) { this.burn.rounds += sk.extend_burn; effects.push(`Brand hält ${sk.extend_burn} ${sk.extend_burn === 1 ? 'Runde' : 'Runden'} länger`); }
      if (sk.read) { this.readNext = true; effects.push('nächster Angriff lesbar'); acts.add('faden_fokus').add('uhr_vorhersage'); }
      if (sk.slow && !done) { this.slowed = true; effects.push('Gegner wird langsam'); acts.add('uhr_vorhersage'); }
      if (sk.weaken && (landed || sk.hits === 0) && !done) { this.weakened = { mult: sk.weaken[0], rounds: sk.weaken[1] }; effects.push(`Gegner ${Math.round((1 - sk.weaken[0]) * 100)} % schwächer (${sk.weaken[1]} Runden)`); acts.add('waage_schuld'); }
      if (sk.steal && landed && i === main && !this.enc.practice && !this.enemy.occult) { const got = this.state.addMoney(sk.steal, { loot: true, reason: sk.name }); this.stolen += got; effects.push(`+${got} Schilling`); if (got > 0) acts.add('schluessel_stehlen'); }
    });
    // Reihen fortschreiben: gelesene Gegner zählen weiter, bei allen anderen bricht ein anderer Zug die Reihe
    for (let i = 0; i < this.foes.length; i++) this.withFoe(i, () => {
      this.lernt ??= {};
      const l = this.lernt[lernKey];
      if (gelesen.has(i)) this.lernt[lernKey] = { id: skillId, n: l?.id === skillId ? l.n + 1 : 1 };
      else if (l && l.id !== skillId) delete this.lernt[lernKey];
    });
    const hits = per.find((p) => p.i === main)?.hits ?? [];
    if (sk.bury && anyLanded) this.spreadPoison(main, effects);
    if (sk.aoe && targets.length > 1) effects.unshift(`trifft ${targets.length} Gegner`);
    if (skillId === 'attack') {
      this.gainAp((isPerfectGrade(hits[0]?.grade) ? 2 : 1) + this.state.passive('attack_ap'));
      // Atem holen: Wer nicht nur Fertigkeiten spammt, sondern im Takt schlägt, sammelt Nerven zurück
      // Seb 07.12.: wächst mit dem Nervenvorrat der Sequenz mit, sonst ist ein Atemzug auf Seq 1 nur ein Bruchteil eines Prozents
      const breath = Math.round((isPerfectGrade(hits[0]?.grade) ? ATTACK_NERVES_PERFECT : ATTACK_NERVES) * this.state.nervePoolFactor());
      const before = this.state.composure;
      this.state.setComposure(before + breath);
      if (this.state.composure > before) effects.push(`+${this.state.composure - before} Nerven`);
    }
    if (blood) effects.push(`${blood} Leben für die Konzentration`);
    if (precise && !stunned && !stunMissed && hits.length && !graded.some(isPerfectGrade)) effects.push('ungenau, nur ein Bruchteil der Wucht');
    if (sk.heal) {
      const amount = this.skillHeal(sk.heal, graded);
      // Moor im Koop: Heilung auf den Partner gelenkt (healTarget aus der Zielwahl im Menü)
      const toPartner = this.healTarget && this.healTarget !== this.actor && this.partnerOf() === this.healTarget;
      if (toPartner) {
        const got = this.state.withPartner(() => this.state.heal(amount)) ?? 0;
        effects.push(`+${got} Leben für Spieler ${this.healTarget}`);
        this.digestHeal(0, got);
        const sh = this.torfschicht(sk, amount, got, this.healTarget);
        if (sh) effects.push(`Torfschicht: Schutz +${sh} für Spieler ${this.healTarget}`);
      }
      else {
        const got = this.state.heal(amount); effects.push(`+${got} Leben`); this.digestHeal(got, 0);
        const sh = this.torfschicht(sk, amount, got, this.actor);
        if (sh) effects.push(`Torfschicht: Schutz +${sh}`);
      }
    }
    if (sk.drain && total) { effects.push(`+${this.state.heal(Math.round(entzogen * sk.drain))} Leben`); acts.add('echo_entzug'); } // Seb 06.12.: kein Lebensraub aus Überschaden
    if (sk.shield) { const leer = this.shield <= 0; this.shield = this.addShield(this.shield, this.skillShield(sk.shield)); if (this.shieldDigests()) this.fighter().shieldFrom = this.actor; else if (leer) this.fighter().shieldFrom = null; effects.push(`Schutz ${this.shield}`); }
    if (sk.evade) { this.evading = true; effects.push('nächster Angriff geht ins Leere'); }
    // Zweite Pfadfertigkeiten: Tempo, Nerven, Deckung für alle
    if (sk.ap_gain) { this.gainAp(sk.ap_gain); effects.push(`+${sk.ap_gain} Konzentration`); }
    if (sk.nerves_gain) { const before = this.state.composure; this.state.setComposure(before + sk.nerves_gain); effects.push(`+${Math.round(this.state.composure - before)} Nerven`); }
    if (sk.calm && this.state.unruhe > 0) { const got = this.state.calmUnruhe(sk.calm); if (got > 0) effects.push(`-${Math.round(got)} Unruhe`); }
    if (sk.cleanse && this.bleed) { this.bleed = null; effects.push('Blutung versiegt'); }
    if (sk.shield_all) {
      const amount = this.skillShield(sk.shield_all);
      const moor = this.shieldDigests();
      for (const n of this.standing()) { const leer = this.fighters[n].shield <= 0; this.fighters[n].shield = this.addShield(this.fighters[n].shield, amount, n); if (moor) this.fighters[n].shieldFrom = this.actor; else if (leer) this.fighters[n].shieldFrom = null; }
      effects.push(`Schutz ${amount} für ${this.standing().length > 1 ? 'alle' : 'dich'}`);
    }
    if (sk.heal_all) {
      // Wir stehen schon in on(actor): der andere Spieler ist der Partner (withPartner), egal ob er 1 oder 2 ist
      const amount = this.skillHeal(sk.heal_all, graded);
      let got = this.state.heal(amount);
      let layer = this.torfschicht(sk, amount, got, this.actor);
      let partnerGot = 0;
      for (const n of this.standing()) if (n !== this.actor) {
        const g = this.state.withPartner(() => this.state.heal(amount)) ?? 0;
        partnerGot += g;
        layer += this.torfschicht(sk, amount, g, n);
      }
      this.digestHeal(got, partnerGot);
      got += partnerGot;
      effects.push(`+${got} Leben${this.standing().length > 1 ? ' (alle)' : ''}`);
      if (layer) effects.push(`Torfschicht: Schutz +${layer}`);
    }
    if (sk.focus) { this.focused = true; effects.push('nächste Fertigkeit im Fokus'); acts.add('faden_fokus'); }
    if (sk.once) { this.onceUsed ??= {}; this.onceUsed[`${this.actor}:${skillId}`] = true; }
    if (sk.torf_ward) {
      for (const n of this.standing()) this.fighters[n].torfWard = this.actor;
      effects.push(this.standing().length > 1 ? 'Torf-Retter liegt auf euch beiden' : 'Torf-Retter liegt auf dir');
    }
    for (const kind of acts) this.pathAct(kind);
    this.log.push(`${sk.name}: ${total} Schaden`);
    return { hits, total, stunned, stunMissed, precise, effects: [...new Set(effects)], per, aoe: !!sk.aoe && targets.length > 1, main };
  }

  /** Gegenstand im Kampf. Ergebnis: { text } oder null, wenn nicht möglich. */
  useItem(id) {
    const r = this.on(this.actor, () => this.useItemNow(id));
    if (r) this.prot?.gegenstand(this.actor, id);
    return r;
  }

  useItemNow(id) {
    const it = this.state.item(id);
    if (!it || it.kind !== 'consumable' || !this.state.itemCount(id) || this.itemUsed || this.state.passive('no_items') || this.rules?.noItems || !this.itemAllowed(id)) return null;
    this.itemUsed = true;
    this.lehre?.note('item', this.cur ?? this.actor);
    this.itemsUsedTotal = (this.itemsUsedTotal ?? 0) + 1;
    this.actions += 1;
    this.state.removeItem(id);
    const parts = this.state.applyConsumable(it);
    // Moorwasser von Hand getrunken: im Ritual des Moores deckt der Schluck die nächste Runde
    if (id === 'moorwasser' && this.rules?.moorwater && !this.moorPrepaid) { this.moorPrepaid = true; parts.push('zählt für die nächste Runde'); this.state.sfx?.('s4mo_moorwasser_trinken'); }
    if (it.damage) {
      this.itemHit = true;
      const dmg = this.hurtEnemy(it.damage * (this.enemy.occult ? 2 : 1) * (this.rules?.itemMult ?? 1));
      this.itemHit = false;
      parts.push(`${dmg} Schaden`);
    }
    // Wurfgift: Brand oder Gift über Runden (zählt im Ritual des Kessels als Flaschenschaden)
    if (it.burn && !this.outcome) {
      const old = this.burn;
      if (!old || old.damage <= it.burn[0]) { this.burn = { damage: it.burn[0], rounds: Math.max(it.burn[1], old?.rounds ?? 0), source: id, item: true }; this.pathAct('kessel_brand'); }
      parts.push(`${it.burn[1]} Runden je ${it.burn[0]} Gift`);
    }
    // Blitzpulver: grelles Licht, der Gegner setzt eine Runde aus
    if (it.stun && !this.outcome) { this.stunned = true; parts.push('geblendet'); }
    // Konzentration aus Verbrauchsgütern (Rangiererkaffee, Terrassentee; Preisabgleich 2026-11-13)
    if (it.ap && !this.outcome) { this.gainAp(it.ap); parts.push(`+${it.ap} Konzentration`); }
    this.pathAct('kessel_flasche'); // Kessel ab Seq 4: jede Flasche im Kampf verdaut fest
    const text = `${it.name}: ${parts.join(', ')}`;
    this.log.push(text);
    return { text };
  }

  /** Seq-5-Ritual des Echos: der Pfadgänger liegt unter 10 % Leben, die Zutaten sind da, man kann ihm die Stimme nehmen statt ihn zu töten. */
  canStealVoice() {
    return this.on(this.actor, () => this.canStealVoiceNow());
  }

  canStealVoiceNow() {
    if (this.outcome || this.enc.practice || !this.state.seq5VoicePending?.()) return false;
    if (!this.state.isBeyonderFoe(this.id) || this.enemy.hp <= 0 || this.enemy.hp > this.enemy.maxHp * 0.1) return false;
    return this.state.ritualConsumesReady();
  }

  /** Verschont den Pfadgänger und raubt seine Stimme (Kampf endet mit 'spared': keine Beute, keine Siegesflaggen). */
  stealVoice() {
    if (!this.canStealVoice()) return null;
    const text = this.on(this.actor, () => this.state.seq5StealVoice(this.id));
    this.outcome = 'spared';
    this.log.push(text);
    return { text };
  }

  /** Seq-4-Ritual der Maske: den Pfadgänger unter 15 % Leben verschonen. */
  canSpare() {
    return !!this.rules?.spare && !this.outcome && this.enemy.hp > 0 && this.enemy.hp <= this.enemy.maxHp * 0.15;
  }

  spare() {
    if (!this.canSpare()) return null;
    this.outcome = 'spared';
    const text = `Du senkst die Faust. ${this.enc.name} liegt da und versteht nicht, wie ein gewöhnlicher Mensch das getan hat.`;
    this.log.push(text);
    return { text };
  }

  /** Seq-4-Ritual des Fadens: einen Schicksalsfaden an dieses Wesen knüpfen (kostet die Aktion). */
  canMarkFate() {
    return !!this.rules?.mark && !this.outcome && !this.marked && !!this.on(this.actor, () => this.state.canMarkFate?.(this.id));
  }

  markFate() {
    if (!this.canMarkFate()) return null;
    const text = this.on(this.actor, () => this.state.markFate(this.id));
    this.marked = true;
    this.actions += 1;
    this.log.push(text);
    return { text };
  }

  /** Seq-4-Ritual des Moores: zu Beginn jeder Runde eine Flasche Moorwasser, sonst ist es vorbei. */
  drinkMoor() {
    if (this.outcome) return;
    if (this.moorPrepaid) { this.moorPrepaid = false; this.moorDrunk = (this.moorDrunk ?? 0) + 1; return; } // schon von Hand getrunken
    if (this.state.itemCount('moorwasser') > 0) { this.state.removeItem('moorwasser'); this.moorDrunk = (this.moorDrunk ?? 0) + 1; this.state.sfx?.('s4mo_moorwasser_trinken'); return; }
    this.state.sfx?.('s4mo_moorwasser_leer');
    this.breakRule('Kein Moorwasser mehr. Das Moor lässt dich los.');
  }

  /** Verstoß gegen die Prüfung: der Kampf endet als Niederlage. */
  breakRule(text) {
    if (this.outcome) return;
    this.ruleBroken = text;
    this.state.sfx?.('s4r_regel_gebrochen'); // DS: trockener Riss, danach Stille
    this.outcome = 'lost';
    this.log.push(text);
  }

  canFlee() {
    if (this.fleeing) return false; // der Rückzug läuft schon
    if (this.standing().some((n) => this.state.withPlayer(n, () => this.state.passive('no_flee'), { quiet: true }))) return false;
    return !!this.foes[0].enc.fleeable || !!this.state.withPlayer(this.actor, () => this.state.passive('always_flee'), { quiet: true });
  }

  /**
   * Fliehen. Normale Gegner: sofort vorbei (outcome 'fled'). Starke Gegner (fleeRounds > 0): der Rückzug beginnt,
   * der Zug des Spielers ist zu Ende, und erst nach so vielen überstandenen Gegnerrunden (endRound) ist man weg.
   * Zu zweit gilt das Zeichen für beide: der andere handelt in dieser Runde noch, dann hält man gemeinsam durch.
   */
  flee() {
    if (!this.canFlee()) return false;
    this.paktFlucht = true; // Koop-Pakt „Keiner weicht“ (core/Geruechte.js)
    if (this.fleeRounds <= 0) { this.outcome = 'fled'; return true; }
    this.fleeing = { left: this.fleeRounds, by: this.actor };
    this.actions += 1;
    this.log.push(`Rückzug: noch ${this.fleeRounds} Runden durchhalten`);
    return true;
  }

  /** Meldung beim Beginn des Rückzugs (Oberfläche). */
  fleeStartText() {
    const n = this.fleeing?.left ?? this.fleeRounds;
    const rounds = n === 1 ? 'eine Runde' : `${n} Runden`;
    if (this.duo) return `Spieler ${this.fleeing?.by ?? this.actor} gibt das Zeichen zum Rückzug. ${this.enemy.name} lässt euch nicht einfach gehen: Haltet noch ${rounds} durch, dann seid ihr weg.`;
    return `Du suchst den Rückzug. ${this.enemy.name} lässt dich nicht einfach gehen: Halte noch ${rounds} durch, dann bist du weg.`;
  }

  /** Kurzer Stand des Rückzugs („noch 2 Runden“) oder null. */
  fleeStatus() {
    if (!this.fleeing) return null;
    return this.fleeing.left === 1 ? 'noch 1 Runde' : `noch ${this.fleeing.left} Runden`;
  }

  gainAp(n) {
    this.ap = Math.max(0, Math.min(this.apMax, this.ap + n));
  }
}
