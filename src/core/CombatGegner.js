// Kampf: Gegnerzug, Attacken, Aufladeschläge, Treffer und Paraden.
import { unparierbar, ELITE_PARRY, WINDOW, SEQ_WARD_MULT, pfadZeile, CHARGE_CHANCE, CHARGE_COOLDOWN, CHARGE_MULT, CHARGE_LEAD, SWEEP_CHANCE_TOUGH, SWEEP_CHANCE, ENRAGE_AT, SLOW_MULT, FOLLOWUP_CHANCE, RING_CURVES, RING_CURVES_SANFT, RHYTHMS, RING_FOLLOW_LEAD, RING_LEAD_MIN, JITTER, RING_GAP, PARRY_GAIN, COUNTER_MULT, CHARGE_HP_CAP, RIPOSTE_MULT, STARK_MULT, RAGE_VERWANDLUNG, VERWANDLUNG_TEXT, verwandlungHeilt as heiltNachVerwandlung } from './kampfWerte.js';
import { narbeMult } from './Narbe.js';
import { UHR as UHR4 } from './Seq4.js';
import { FIGHT_DIGEST_MULT } from './Pathways.js';

/** Teil von Combat: die Methoden landen per mixin() auf Combat.prototype (siehe Combat.js). */
export class CombatGegner {
  /** Gegner werden pro Runde stärker: Daten (`ramp`) plus Fluch enemy_ramp des stärksten betroffenen Spielers. */
  rampRate() {
    if (this.enc.practice) return this.enc.ramp ?? 0;
    const cursed = Math.max(0, ...this.standing().map((n) => this.state.withPlayer(n, () => this.state.passive('enemy_ramp'), { quiet: true })));
    return (this.enc.ramp ?? 0) + cursed;
  }

  /** Schaden am Gegner (Panzer fängt zuerst ab). Gibt den tatsächlichen Schaden zurück. */
  /** Parierfenster für diesen Gegner (ms). */
  parryWindow() {
    return (this.enc.elite || this.enc.boss ? ELITE_PARRY : WINDOW.parry) * this.gradFaktor('parry');
  }

  /**
   * Faktor des Schwierigkeitsgrads (core/Schwierigkeit.js): hp, dmg, parry, dodge, zutat. Normal = 1.
   * Übungskämpfe und Holts Pflichttraining bleiben auf jedem Grad gleich.
   */
  gradFaktor(key, enc = this.enc) {
    if (enc?.practice || enc?.training) return 1;
    return this.state.gradWert?.(key) ?? 1;
  }

  /** Schadensfaktor der Sequenz-Schranke für den Spieler, der gerade handelt (zu zweit zählt jeder für sich). */
  wardMult() {
    const min = this.enc.min_seq;
    // `ward: false`: höheres Wesen ohne Schranke (Grauspäher). Der Spieler macht vollen Schaden, die Härte steckt in Leben und Schlägen.
    if (!min || this.enc.practice || this.enc.ward === false) return 1;
    return (this.state.pathway?.seq ?? 99) <= min ? 1 : this.enc.ward_mult ?? SEQ_WARD_MULT;
  }

  /**
   * Höhere Wesen (`min_seq`) lassen sich von Schwächeren nicht blenden oder verwirren: Tricks, die den Gegner
   * aussetzen oder sich selbst schlagen lassen, prallen an ihrem Willen ab. Schaden kommt trotzdem voll an (`ward: false`).
   */
  unshakable() {
    const min = this.enc.min_seq;
    if (!min || this.enc.practice) return false;
    return (this.state.pathway?.seq ?? 99) > min;
  }

  hurtEnemy(n, { pierce = false } = {}) {
    if (n > 0) this.angegriffen = true; // `ohne_abwehr` (geheimes Ende K7): wer zuschlägt, verspielt es
    // Ritual des Kessels: nur Flaschen (Wurf, Gift) richten Schaden an; Konter und Gegenschläge prallen ab
    if (this.rules?.potionOnly && !this.itemHit && !this.burnTick) return 0;
    if (n > 0) n = Math.max(1, Math.round(n * this.wardMult() * narbeMult(this.state, this.enc, 'schaden'))); // Narbe: Wesen von oben (Kapitel 6)
    if (this.armor && !pierce && n > 0) n = Math.max(1, n - this.armor);
    const absorbed = Math.min(this.enemyGuard, n);
    this.enemyGuard -= absorbed;
    let dmg = n - absorbed;
    // Feld `max_round_dmg` (Anteil der Leben): ab Fall 4 steckt ein Gegner je Runde nur so viel weg,
    // der Rest prallt ab. Kein Build erledigt ihn damit in zwei Runden, schwache Treffer bleiben unberührt.
    let gekappt = 0;
    if (this.maxRoundDmg && dmg > 0) {
      const room = Math.max(0, Math.round(this.enemy.maxHp * this.maxRoundDmg) - this.roundDmg);
      if (dmg > room) { gekappt = dmg - room; this.capped += gekappt; dmg = room; }
      this.roundDmg += dmg;
    }
    // Ritual des Eisens: vor Runde 6 fällt der Wächter nicht
    if (this.rules?.minKillRound && this.round < this.rules.minKillRound && dmg >= this.enemy.hp) { dmg = Math.max(0, this.enemy.hp - 1); this.state.sfx?.('s4r_waechter_immun', { throttle: 800 }); }
    if (this.lehre && !this.lehre.done) dmg = Math.min(dmg, Math.max(0, this.enemy.hp - 1)); // Training: Holt fällt erst nach allen Übungen
    if (this.enc.unbesiegbar) dmg = Math.min(dmg, Math.max(0, this.enemy.hp - Math.ceil(this.enemy.maxHp * 0.5))); // Himmelsstadt: oben fällt niemand (Kapitel 4)
    const hpVorher = this.enemy.hp;
    this.enemy.hp = Math.max(0, this.enemy.hp - dmg);
    this.lebenGenommen = hpVorher - this.enemy.hp; // Seb 06.12.: Lebensraub nur aus dem, was der Gegner wirklich verliert
    if (!this.enc.practice && !this.dotTick && dmg > 0) this.state.statTreffer?.(dmg, this.enemy.name); // Statistik: stärkster Schlag je Spieler
    this.prot?.treffer(dmg, gekappt, !!this.dotTick);
    if (this.enemy.hp === 0) { this.burn = null; this.stunned = false; this.confused = false; }
    // Gruppe: gewonnen ist erst, wenn der letzte Gegner fällt
    if (this.enemy.hp === 0 && !this.outcome && this.foes.every((f) => f.enemy.hp <= 0)) { this.outcome = 'won'; this.killedBy = this.curSkill ?? null; }
    if (this.enemy.hp > 0 && this.enemy.hp <= this.enemy.maxHp * 0.1 && this.state.isBeyonderFoe?.(this.id)) this.voiceWindow = true;
    if (this.phase2 && !this.phased && this.enemy.hp > 0 && this.enemy.hp <= this.enemy.maxHp * 0.5) {
      this.phased = true;
      this.enc = { ...this.enc, attacks: this.phase2.attacks };
      // Ohne eigene Vorgabe gelten die bisherigen Sperren weiter.
      if (this.enc.attacks.some(a => a.unparryable !== undefined)) this.unparryable = new Set(unparierbar(this.enc));
      this.attackIndex = 0;
      this.phaseNote = this.phase2.meldung ?? `${this.enemy.name} wechselt die Haltung.`;
      this.verwandlungHeilt();
    }
    // Verwandlung in Rage (Sektenoberhäupter, Fall-Bosse): einmal je Gegner, auch hier mit vollem Leben danach
    if (!this.phase2 && !this.verwandelt && RAGE_VERWANDLUNG.has(this.id) && !this.enc.practice && this.enemy.hp > 0 && this.enemy.hp <= this.enemy.maxHp * ENRAGE_AT) {
      this.verwandelt = true;
      this.verwandlungHeilt();
    }
    return dmg;
  }

  /** Seb 2026-12-07: nach der Verwandlung volles Leben (RAGE_VERWANDLUNG, kampfWerte.js). Nie in Übungskämpfen. */
  verwandlungHeilt() {
    if (this.enc.practice || !heiltNachVerwandlung(this.id)) return;
    this.enemy.hp = this.enemy.maxHp;
    this.verwandlungHeil = (this.verwandlungHeil ?? 0) + 1;
    if (this.phaseNote) this.phaseNote = `${this.phaseNote} ${VERWANDLUNG_TEXT}`;
    this.log.push(VERWANDLUNG_TEXT.replace(/\.$/, ''));
  }

  // --- Gegner --------------------------------------------------------------
  /** Nächste Attacke des Gegners, oder null, wenn er geblendet aussetzt. */
  nextEnemyAttack() {
    this.lastAction = null;
    // Zu zweit greift der Gegner jeden stehenden Spieler einmal pro Runde an, in zufälliger Reihenfolge
    const up = this.standing();
    // Gruppe: der nächste stehende Gegner, der in dieser Runde noch jemanden angreifen darf, ist dran
    const next = this.livingFoes().find((i) => up.some((n) => !this.foes[i].struck.includes(n)));
    this.fi = next ?? this.livingFoes()[0] ?? 0;
    const fresh = up.filter((n) => !this.struck.includes(n));
    const firstOfRound = this.struck.length === 0;
    // Aufladeschlag: was angekündigt ist, kommt. Betäubung und Verwirrung unterbrechen ihn nicht, sie warten bis danach.
    if (this.charging && firstOfRound) return this.chargedStrike(up);
    const pool = fresh.length ? fresh : up;
    this.target = pool.length > 1 ? pool[Math.floor(this.rng() * pool.length)] : pool[0] ?? 1;
    this.targets = [this.target];
    this.struck.push(this.target);
    if (this.fi > 0) this.struck = [...up]; // Begleiter greifen je Runde nur einmal an
    // Geblendet oder verwirrt: die ganze Runde ist für den Gegner vorbei
    if (this.stunned) { this.stunned = false; this.struck = [...up]; return null; }
    const list = this.enc.attacks;
    const atk = list[this.attackIndex % list.length];
    this.attackIndex += 1;
    // Flächenangriff: stehen noch beide unberührt da, trifft der Schlag manchmal beide zugleich
    if (!atk.action && fresh.length > 1 && this.sweeps(atk)) {
      this.targets = [...fresh].sort();
      this.target = this.targets[0];
      this.struck = [...up];
    }
    if (this.confused) {
      // Verwirrt: der Gegner trifft sich selbst und greift diese Runde nicht an
      this.confused = false;
      this.struck = [...up];
      this.selfHit = atk.action ? 0 : atk.damage * atk.hits.length;
      this.hurtEnemy(this.selfHit);
      return null;
    }
    if (atk.action) { this.enemyAct(atk); return null; }
    this.enemyAttacks += 1;
    if (atk.pfad) this.log.push(pfadZeile(this.enemy, atk));
    if (this.rules?.uhr === 'monster' && this.enemyAttacks === 1) this.state.sfx?.('s4uh_monster_angriff_gezaehlt'); // DS: Pflichtangriff gezählt
    const out = this.prepareAttack(atk);
    if (firstOfRound && this.startsCharge()) { this.startCharge(); out.chargeStart = true; } // holt während dieses Angriffs schon sichtbar aus
    return out;
  }

  /** Darf dieser Gegner jetzt zu einem Aufladeschlag ansetzen? (würfelt nur, wenn er es überhaupt könnte) */
  startsCharge() {
    const enc = this.enc;
    if (enc.practice || enc.mirror || enc.waechter || this.lehre || this.rules || enc.charge === false) return false; // Prüfungen (Wächter, Rituale) haben eigene Mechaniken
    // Nur Bosse und Mittelbosse (Seb 2026-11-30: Eliten wieder ohne); nicht die Straßengegner von Kettlegate. Daten können es mit `charge` erzwingen.
    if (typeof enc.charge !== 'number' && (!(enc.boss || enc.mittelboss) || (enc.city && (enc.chapter ?? 1) < 2))) return false;
    if (this.round < 2 || this.chargeCool > 0 || this.charging || this.confused || this.outcome) return false;
    const next = enc.attacks[this.attackIndex % enc.attacks.length]; // aufgeladen wird die nächste Attacke seiner Reihe, kein Kniff
    if (!next || next.action || !next.hits?.length) return false;
    const chance = typeof enc.charge === 'number' ? enc.charge : enc.boss ? CHARGE_CHANCE.boss : CHARGE_CHANCE.elite;
    return this.taktRng() < chance;
  }

  /** Ankündigung: der Gegner beginnt aufzuladen (sichtbar bis zum Einschlag). Nächste Runde schlägt er damit zu. */
  startCharge() {
    this.charging = { round: this.round };
    this.chargeText = this.duo && this.standing().length > 1 ? 'Nächste Runde trifft es euch beide. Weicht aus, pariert oder schützt euch!' : 'Nächste Runde kommt der Schlag mit voller Wucht. Ausweichen, parieren oder schützen!';
    this.log.push(`${this.enemy.name} holt weit aus: ${this.chargeText}`);
  }

  /**
   * Der angekündigte Aufladeschlag: die nächste Attacke seiner Reihe mit voller Wucht (jeder Schlag ×CHARGE_MULT),
   * der erste Ring kommt langsam und gut lesbar. Im Koop trifft er alle Stehenden. Steht als Nächstes ein Kniff an,
   * nimmt er seine wuchtigste Attacke.
   */
  chargedStrike(up) {
    this.charging = null;
    this.chargeCool = CHARGE_COOLDOWN;
    const list = this.enc.attacks;
    let atk = list[this.attackIndex % list.length];
    this.attackIndex += 1;
    if (atk.action) atk = list.filter((a) => !a.action && a.hits?.length).reduce((b, a) => (a.damage * a.hits.length > b.damage * b.hits.length ? a : b));
    if (up.length > 1) this.sweeps(atk); // gleicher Zufallsverbrauch wie ein gewöhnlicher Angriff; getroffen werden ohnehin alle
    this.targets = [...up].sort();
    this.target = this.targets[0] ?? 1;
    this.struck = [...up];
    this.enemyAttacks += 1;
    const out = this.prepareAttack({ ...atk, charged: true });
    out.damage = Math.max(1, Math.round(out.damage * CHARGE_MULT));
    const shift = Math.max(0, CHARGE_LEAD + 150 - out.hits[0]);
    out.hits = out.hits.map((h) => h + shift);
    out.rings = [{ curve: 'linear', lead: CHARGE_LEAD }, ...out.rings.slice(1)];
    out.name = `Aufladeschlag: ${atk.name}`;
    this.log.push(`${this.enemy.name}: ${out.name}`);
    return out;
  }

  /**
   * Kniff statt Angriff (Pfad-Fähigkeiten der Sekten). action:
   * guard (Panzer +value), heal (+value Leben), veil (nächste Aktion nur präzise), taunt (-value Nerven),
   * drain (Fall 9, Starling: erntet value Konzentration des Ziels und heilt sich um `heal`, pro gestohlenem Punkt mehr).
   */
  enemyAct(atk) {
    const v = atk.value ?? 0;
    let text = atk.text ?? '';
    if (atk.action === 'guard') { this.enemyGuard += v; text ||= `Panzer ${this.enemyGuard}.`; }
    else if (atk.action === 'heal') {
      const before = this.enemy.hp;
      this.enemy.hp = Math.min(this.enemy.maxHp, this.enemy.hp + v);
      text ||= `+${this.enemy.hp - before} Leben.`;
    } else if (atk.action === 'veil') { this.veiled = true; text ||= 'Nur präzise Treffer zählen.'; }
    else if (atk.action === 'taunt') { this.on(this.target, () => this.state.setComposure(this.state.composure - v)); text ||= `-${v} Nerven.`; }
    else if (atk.action === 'drain') {
      const f = this.fighters[this.target];
      const stolen = Math.min(f.ap, v);
      f.ap -= stolen;
      const before = this.enemy.hp;
      this.enemy.hp = Math.min(this.enemy.maxHp, this.enemy.hp + (atk.heal ?? 0) + stolen * (atk.heal_per_ap ?? 0));
      text ||= `-${stolen} Konzentration, +${this.enemy.hp - before} Leben.`;
      this.lastAction = { name: atk.name, action: 'drain', value: stolen, healed: this.enemy.hp - before, text, pfad: !!atk.pfad };
      this.log.push(atk.pfad ? `${pfadZeile(this.enemy, atk)}: ${text}` : `${atk.name}: ${text}`);
      return this.lastAction;
    }
    else throw new Error(`Unbekannter Kniff: ${atk.action}`);
    this.lastAction = { name: atk.name, action: atk.action, value: v, text, pfad: !!atk.pfad };
    this.log.push(atk.pfad ? `${pfadZeile(this.enemy, atk)}: ${text}` : `${atk.name}: ${text}`);
    return this.lastAction;
  }

  /** Wird aus dieser Attacke ein Flächenangriff auf beide Spieler? (Daten: `sweep: true` immer, `sweep: false` nie) */
  sweeps(atk) {
    if (!this.duo || this.enc.practice) return false;
    if (atk.sweep !== undefined) return !!atk.sweep;
    const chance = this.enc.sweep ?? (this.enc.elite || this.enc.boss ? SWEEP_CHANCE_TOUGH : SWEEP_CHANCE);
    return this.rng() < chance;
  }

  /** Trifft der aktuelle Angriff beide Spieler? */
  get sweep() {
    return this.targets.length > 1;
  }

  /** Hinterhalt: schlägt der Gegner zu, bevor du handeln kannst? Wird einmal pro Kampf entschieden. */
  ambush() {
    if (this.ambushed === null) this.ambushed = this.ambushChance > 0 && this.rng() < this.ambushChance;
    return this.ambushed;
  }

  /** Zu zweit: greift der Gegner in dieser Runde noch einen anderen Spieler an? */
  moreStrikes() {
    if (this.outcome) return false;
    const up = this.standing();
    return this.livingFoes().some((i) => up.some((n) => !this.foes[i].struck.includes(n)));
  }

  /** Ist der Gegner in Rage (wenig Leben)? */
  enraged() {
    return !this.enc.practice && this.enemy.hp <= this.enemy.maxHp * ENRAGE_AT;
  }

  /**
   * Macht aus einer Attacke der Daten den konkreten Angriff dieser Runde:
   * Schaden skaliert, Takt mit Zufall (man kann ihn nicht auswendig lernen), in Rage schneller.
   */
  /** Bosse, Mittelbosse, Wächter und Rituale greifen mit allen Ringkurven und wechselnden Kombo-Takten an; alle anderen mit den alten Mustern. */
  harteMuster() {
    const enc = this.enc;
    return !enc.practice && !!(enc.boss || enc.mittelboss || enc.waechter || this.rules);
  }

  prepareAttack(atk) {
    const rage = this.enraged();
    const weak = this.weakened?.rounds > 0 ? this.weakened.mult : 1;
    const dmgMult = this.enemyDmgFactor(this.sweep);
    const slowed = this.slowed;
    this.slowed = false;
    const readable = this.readNext;
    this.readNext = false;
    const speed = (rage ? 0.85 : 1) * (slowed ? SLOW_MULT : 1) * (this.wetter?.def?.slow ?? 1); // Frost dehnt jeden Angriff
    const hits = [];
    const src = [...atk.hits];
    // Eliten und Bosse setzen manchmal nach
    const tough = !this.enc.practice && (this.enc.elite || this.enc.boss);
    const followup = tough && this.rng() < FOLLOWUP_CHANCE;
    if (followup) src.push(src.at(-1) + 330 + Math.round(this.rng() * 200));
    // Jeder Ring bekommt ein eigenes Tempo und eine eigene Vorlaufzeit (Übung bleibt gleichmäßig).
    // Folgeschläge einer Kombo haben kürzeren Vorlauf.
    const hart = this.harteMuster();
    const names = hart ? Object.keys(RING_CURVES) : RING_CURVES_SANFT;
    // Takt der Kombo: gleichmäßig, anziehend, bremsend, mit Pause vor dem letzten Schlag oder als Salve
    const rhythmNames = Object.keys(RHYTHMS);
    const rhythm = !hart || src.length < 2 || atk.charged ? 'gleich' : rhythmNames[Math.floor(this.taktRng() * rhythmNames.length)];
    const beat = src.map((_, i) => RHYTHMS[rhythm](i, src.length));
    const rings = src.map((_, i) => (this.enc.practice
      ? { curve: 'linear', lead: i ? RING_FOLLOW_LEAD : 750 }
      : {
        curve: names[Math.floor(this.rng() * names.length)],
        lead: Math.max(RING_LEAD_MIN, Math.round((i ? 380 + this.rng() * 180 : 560 + this.rng() * 360) * (slowed ? SLOW_MULT : 1) * beat[i].lead)),
      }));
    for (const [i, h] of src.entries()) {
      let t = h * speed + (this.enc.practice ? 0 : (this.rng() * 2 - 1) * JITTER);
      // Ein Ring erscheint erst, wenn der vorige eingeschlagen hat: keine Überlappung
      const prev = hits.at(-1);
      t = Math.max(450, t, prev === undefined ? 0 : prev + rings[i].lead + RING_GAP + beat[i].gap);
      hits.push(Math.round(t));
    }
    return { ...atk, damage: Math.max(1, Math.round(atk.damage * dmgMult)), hits, rings, rhythm, followup, unparryable: this.unparryable.has(atk.name) && !readable, readable, slowed, weakened: weak < 1, enraged: rage, sweep: this.sweep, targets: [...this.targets] };
  }

  /**
   * Wertet einen einzelnen Schlag aus. result: 'parry' | 'dodge' | 'miss'.
   * n: welcher Spieler abwehrt (Flächenangriff: jeder Getroffene für sich).
   * Ergebnis: { damage, counter }
   */
  resolveHit(attack, given, n = this.target, perfect = false) {
    const r = this.on(n, () => this.resolveHitNow(attack, given, n, perfect));
    if (this.prot) this.prot.abwehr(n, attack, { ...r, perfekt: r?.result === 'dodge' && (perfect || given === 'perfect') });
    return r;
  }

  resolveHitNow(attack, given, n = this.target, perfect = false) {
    // 'perfect' (Tests, Ritual der Uhr) ist ein perfektes Ausweichen
    if (given === 'perfect') { given = 'dodge'; perfect = true; }
    let result = this.evading && given === 'miss' ? 'dodge' : given;
    let note = null;
    if (this.rules?.noDodge && result === 'dodge') { result = 'miss'; note = 'forbidden'; this.state.sfx?.('s4ei_ausweichen_verboten'); }
    if (this.rules?.noParry && result === 'parry') { result = 'miss'; note = 'forbidden'; }
    // Feld `nur_parade` (Starlings Ernte in Dunscar): Lichtfäden folgen dir, Ausweichen (auch per Fertigkeit) hilft nicht, nur Parieren
    if (attack.nur_parade && result === 'dodge') { result = 'miss'; note = 'nur_parade'; }
    if (this.rules?.uhr) {
      const clean = result === 'dodge' && given === 'dodge' && perfect;
      this.state.sfx?.(clean ? 's4uh_perfekt' : 's4uh_fehler');
      if (!clean) {
        this.dodgeErrors += 1;
        note ??= 'imperfect';
        const max = this.rules.uhr === 'guardian' ? UHR4.guardianMisses : 0;
        if (this.dodgeErrors > max) this.breakRule(this.rules.uhr === 'guardian' ? `Der ${this.dodgeErrors}. verfehlte Augenblick. Die Uhr bleibt stehen.` : 'Ein Schlag, der nicht im perfekten Augenblick ausgewichen war. Die Uhr verlangt keinen einzigen Fehler.');
      }
    }
    if (result === 'parry' && attack.unparryable) { result = 'miss'; note = 'unparryable'; }
    if (result === 'dodge' && given === 'dodge' && !this.evading) {
      const cost = this.dodgeCost();
      if (this.state.composure < cost) { result = 'miss'; note = 'exhausted'; }
      else this.state.setComposure(this.state.composure - cost);
    }
    if (this.lehre && (result === 'parry' || result === 'dodge') && !this.evading) this.lehre.note(result, n);
    if (result === 'parry' || result === 'dodge') this.abgewehrt = true;
    if (result === 'parry') {
      this.pathAct('eisen_parade', n);
      if (!this.enc.practice) this.state.act('parry', this.enc.boss ? FIGHT_DIGEST_MULT.boss : this.enc.elite ? FIGHT_DIGEST_MULT.elite : 1);
      this.state.setComposure(this.state.composure + Math.max(0, PARRY_GAIN + this.state.passive('parry_nerves')));
      this.gainAp(1 + this.state.passive('parry_ap'));
      const counter = this.hurtEnemy(this.hitDamage(COUNTER_MULT, 'good'));
      return { damage: 0, counter, result };
    }
    if (result === 'dodge') {
      if (perfect && given === 'dodge') this.pathAct('uhr_perfekt', n);
      if (this.evading && given === 'miss') this.pathAct('maske_ins_leere', n); // Täuschung (evade) lockt den Schlag ins Leere
      return { damage: 0, counter: 0, result };
    }
    let incoming = attack.damage;
    if (this.stark) incoming = Math.round(incoming * STARK_MULT);
    if (attack.charged) incoming = Math.min(incoming, Math.max(1, Math.round(this.state.maxHp * CHARGE_HP_CAP))); // Aufladeschlag: hart, aber kein Sofort-K.o.
    const absorbed = Math.min(this.shield, incoming);
    this.shield -= absorbed;
    incoming -= absorbed;
    // Moor ab Seq 5: abgefangener Schaden verdaut den Trank dessen, der den Schutz gewirkt hat
    if (absorbed > 0 && this.fighters[n].shieldFrom) { this.pathAct('moor_shield', this.fighters[n].shieldFrom); this.pathAct('waage_schutz', this.fighters[n].shieldFrom); }
    if (this.shield <= 0) this.fighters[n].shieldFrom = null; // Prüfbericht HX: verbrauchter Schutz gehört keinem Wirker mehr
    if (this.tierSchutz === n && incoming > 0) { incoming = Math.max(1, Math.floor(incoming * 0.5)); this.tierSchutz = null; } // Codex DF: Hund
    if (this.lehre) incoming = Math.min(incoming, Math.max(0, this.state.hp - 1)); // Training: niemand geht zu Boden
    const damage = this.state.damage(incoming);
    if (damage && attack.bleed) this.bleed = { damage: attack.bleed[0], rounds: attack.bleed[1] };
    // Treffer kosten Nerven: manche Angriffe von sich aus, manche Artefakte bei jedem Treffer (hit_nerves)
    const shock = (attack.nerves ?? 0) + Math.max(0, this.state.passive('hit_nerves'));
    if (damage && shock) this.state.setComposure(this.state.composure - shock);
    this.rescued = null;
    // Feld `ernte` (Starling, data/starlingBogen.js): Ein Treffer, der durchgeht, heilt den Gegner um diesen Anteil seines Lebens
    if (damage > 0 && attack.ernte && this.enemy?.hp > 0) this.enemy.hp = Math.min(this.enemy.maxHp, this.enemy.hp + Math.round(this.enemy.maxHp * attack.ernte));
    if (this.state.hp === 0) this.knockOut(n);
    else if (damage > 0) this.pathAct('eisen_standhaft', n); // Eisen ab Seq 4: Treffer eingesteckt und stehen geblieben
    return { damage, counter: 0, result, absorbed, note, down: this.fighters[n].down, rescued: this.rescued };
  }

  /** Ende des gegnerischen Zuges: Ausweichen verfällt. */
  endEnemyTurn() {
    this.lehre?.note('enemyTurn');
    for (const f of Object.values(this.fighters)) f.evading = false;
  }

  /** Alle Schläge pariert: Gegenschlag (n: wer ihn führt). */
  riposte(n = this.target) {
    const dmg = this.on(n, () => this.hurtEnemy(this.hitDamage(RIPOSTE_MULT, 'good')));
    this.prot?.gegenschlag(n);
    this.log.push(`Gegenschlag: ${dmg} Schaden`);
    return dmg;
  }
}
