// Kampf: Rundenende, Kampfende mit Belohnung, Wetter-Einfluss und Beute.
import { RELIKT_STAERKE } from './Artifacts.js';
import { takeLoot, rollLoot } from './Loot.js';
import { ZONE_DIGEST_STEP, FIGHT_DIGEST_MULT, UNRUHE_MAX } from './Pathways.js';
import { TOD_UNRUHE } from './kampfWerte.js';
import { GROUP_REWARD, GROUP_LOOT_BONUS } from './kampfWerte.js';
import { NEBELNACHT } from './Wetter.js';
import { KOOP_GELD_SPAET } from '../data/kapitelAusgleich.js';

/** Teil von Combat: die Methoden landen per mixin() auf Combat.prototype (siehe Combat.js). */
export class CombatRunde {
  /** Rundenende: Brand/Gift wirkt auf den Gegner, Blutung auf dich (bleedTick). Gibt den Schaden am Gegner zurück. */
  /** Codex DR: Zwischenruf des Schwellenwächters zu Beginn einer Runde (`rufe_runde` je Runde, sonst jede zweite Runde reihum). */
  ruf(round) {
    // `ohne_abwehr.zoegern` (Kapitel 7): solange niemand zuschlägt oder abwehrt, zögert die Gegnerin zu Beginn der Runde sichtbar
    const oa = this.enc.ohne_abwehr;
    const zoegern = oa?.zoegern?.[round];
    if (zoegern && !this.abgewehrt && !this.angegriffen && this.state.meets(oa)) return { text: zoegern, say: false };
    const fixed = this.enc.rufe_runde?.[round];
    if (fixed) return { text: fixed, say: false };
    const r = this.enc.rufe ?? [];
    if (!r.length || round % 2) return null;
    return { text: r[(round / 2 - 1) % r.length], say: !this.rules?.deaf };
  }

  endRound() {
    this.prot?.rundeZu();
    this.formEnded = [];
    this.round += 1;
    // DS (Eisen): jede der ersten fünf Runden schlägt eine Niete ein, mit Runde 6 springt der Ring
    if (this.rules?.minKillRound && !this.outcome) this.state.sfx?.(this.round === this.rules.minKillRound ? 's4ei_waechter_frei' : this.round < this.rules.minKillRound ? 's4ei_runde_ueberstanden' : null);
    for (const f of this.foes) {
      f.roundDmg = 0;
      f.capped = 0;
      if (f.weakened && --f.weakened.rounds <= 0) f.weakened = null;
      if (f.confuseLock > 0) f.confuseLock -= 1;
      if (f.buryLock > 0) f.buryLock -= 1;
      if (f.chargeCool > 0) f.chargeCool -= 1;
    }
    for (const f of Object.values(this.fighters)) { f.bleedTick = 0; f.focusTick = 0; f.focusGain = 0; }
    this.dots = [];
    // Rückzug vor einem starken Gegner: eine Runde überstanden, nach der letzten ist man weg
    if (!this.outcome && this.fleeing && --this.fleeing.left <= 0) this.outcome = 'fled';
    // BD: Gegner mit `flees_after` entziehen sich nach so vielen vollständigen Runden ohne Spielersieg (kein Sieg, keine Beute)
    if (!this.outcome && this.enc.flees_after && this.round > this.enc.flees_after) this.outcome = 'escaped';
    // `ohne_abwehr`: niemand hat angegriffen, pariert oder ist ausgewichen, und die Bedingung stimmt: der Kampf endet als Sieg mit eigenen Folgen
    const oa = this.enc.ohne_abwehr;
    if (!this.outcome && oa && !this.abgewehrt && !this.angegriffen && this.round > oa.runden && this.state.meets(oa)) { this.outcome = 'won'; this.verschont = true; }
    // Kapitel 7 (Varrowmouth): Gegner mit `gezeit` kämpfen nur in ihrem Wasserstand. Wechselt er, bricht der Kampf ab: kein Sieg, keine Beute, keine Strafe.
    const gezeit = this.foes[0].enc.gezeit;
    if (!this.outcome && gezeit && this.state.flags?.has(`gezeit_${gezeit === 'ebbe' ? 'flut' : 'ebbe'}`)) { this.outcome = 'fled'; this.flut = true; }
    // Seq 3/2 (core/SeqHoch.js): Rundenfrist und Verfall
    if (!this.outcome && this.rules?.maxRounds && this.round > this.rules.maxRounds) this.breakRule(`Runde ${this.rules.maxRounds} ist vorbei, der Gegner steht noch.`);
    if (!this.outcome && this.rules?.decayPct) this.on(1, () => { this.state.damage(Math.max(1, Math.round(this.state.maxHp * this.rules.decayPct))); if (this.state.hp === 0) this.knockOut(1); });
    if (this.outcome) { this.startTurn(); return 0; }
    for (const n of this.standing()) {
      const f = this.fighters[n];
      if (!f.bleed) continue;
      this.on(n, () => {
        f.bleedTick = this.state.damage(f.bleed.damage);
        f.bleed.rounds -= 1;
        if (f.bleed.rounds <= 0) f.bleed = null;
        if (this.state.hp === 0) this.knockOut(n);
      });
    }
    // Das Moor zehrt: jede Runde kosten die Gebiete von Wexmoor Nerven (ohne Nerven kein Ausweichen).
    // Artefakte wirken pro Runde dazu: combat_drain (Fluch) und round_nerves (± Nerven), Konzentration regelt focusRound().
    this.drainTick = 0;
    this.regenTick = 0;
    for (const n of this.standing()) this.on(n, () => {
      const drain = this.enc.practice ? 0 : this.drain + Math.max(0, this.state.passive('combat_drain'));
      const delta = (this.enc.practice ? 0 : this.state.passive('round_nerves')) - drain;
      if (!delta) return;
      const before = this.state.composure;
      this.state.setComposure(before + delta);
      if (delta < 0) this.drainTick += before - this.state.composure;
      else this.regenTick += this.state.composure - before;
    });
    this.formRound(); // Pfadgestalt: nach FORM_KAMPF_RUNDEN Runden fällt sie ab
    this.focusRound();
    this.startTurn();
    this.rufNote = this.ruf(this.round);
    if (this.rules?.shadow) this.pickRoundSkill();
    if (this.rules?.moorwater) this.drinkMoor();
    if (this.outcome) return 0;
    this.reliktRound();
    // Brand und Gift wirken auf jeden stehenden Gegner; `dots` sagt der Oberfläche, wen es wie hart traf
    let sum = 0;
    for (const i of this.livingFoes()) this.withFoe(i, () => {
      if (!this.burn || this.outcome) return;
      this.burnTick = !!this.burn.item; // Gift aus der Flasche zählt im Ritual des Kessels
      this.dotTick = true; // Statistik: Brand und Gift gehören keinem Spieler, zählen dort nicht
      const dmg = this.hurtEnemy(Math.max(1, Math.round(this.burn.damage * (this.wetter?.def?.burn ?? 1)))); // Regen dämpft Brand und Gift
      this.dotTick = false;
      this.burnTick = false;
      if (this.burn) { this.burn.rounds -= 1; if (this.burn.rounds <= 0) this.burn = null; }
      if (dmg) this.dots.push({ i, dmg });
      sum += dmg;
    });
    return sum;
  }

  /**
   * Relikt des Verfalls (Moorkern, Passiv `moor_relikt`): heilt seinen Träger (und etwas den Partner)
   * und vergiftet jeden stehenden Gegner, der noch kein Gift trägt. Wirkt für jeden Spieler, der es trägt.
   */
  reliktRound() {
    if (this.enc.practice) return;
    const R = RELIKT_STAERKE;
    for (const n of this.standing()) {
      if (!this.on(n, () => this.state.passive('moor_relikt') > 0)) continue;
      this.on(n, () => this.state.heal(Math.max(1, Math.round(this.state.maxHp * R.heal))));
      const p = this.partnerOf(n);
      if (p != null && this.standing().includes(p)) this.on(p, () => this.state.heal(Math.max(1, Math.round(this.state.maxHp * R.heal_partner))));
      for (const i of this.livingFoes()) this.withFoe(i, () => {
        if (this.burn) return;
        const big = this.foes[i]?.enc?.boss || this.foes[i]?.enc?.elite;
        this.burn = { damage: Math.max(2, Math.round(this.enemy.maxHp * (big ? R.gift_gross : R.gift))), rounds: R.gift_runden, relikt: true };
      });
    }
  }

  /**
   * Konzentrations-Artefakte am Rundenwechsel (ab Runde 2), für jeden stehenden Spieler:
   * ap_burn (ungenutzte Punkte kosten Leben), ap_reset (Konzentration verfällt), ap_round (neue Punkte).
   */
  focusRound() {
    if (this.enc.practice) return;
    for (const n of this.standing()) this.on(n, () => {
      const f = this.fighters[n];
      const burn = this.state.passive('ap_burn');
      if (burn > 0 && f.ap > 0) f.focusTick = this.focusToll(f.ap * burn);
      if (this.state.passive('ap_reset')) f.ap = 0;
      const gain = this.state.passive('ap_round');
      if (gain) { const before = f.ap; this.gainAp(gain); f.focusGain = f.ap - before; }
    });
  }

  // --- Ende ---------------------------------------------------------------------
  /**
   * Wendet die Folgen an. Ergebnis: { outcome, text, travel? }
   * - Sieg: on_win, beim ersten Sieg zusätzlich first_win.
   * - Niederlage: Ohnmacht, du wachst mit wenig Leben auf (lose_to: anderer Ort).
   * - Übungskämpfe: Leben wie vorher, keine Folgen.
   */
  finish({ deferLoot = false, noLoot = false } = {}) {
    this.fi = 0; // Folgen, Flaggen und Prüfungen gehören dem Anführer
    const s = this.state;
    if (this.prot) { try { const e = this.prot.ende(); if (e) s.kprotSink?.(e); } catch { /* das Protokoll darf nie einen Kampf stören */ } this.prot = null; }
    const enc = this.enc;
    const firstFlag = `won_${this.id}`;
    let text = '';
    let travel = null;
    let loot = null;
    const each = (fn) => { for (const n of Object.keys(this.fighters).map(Number)) this.on(n, () => fn(this.fighters[n], n)); };
    // Restleben vor dem Aufrappeln (Kampf-Marathon im Testmodus, Playtest-Notizen)
    const rest = Object.keys(this.fighters).map(Number).map((n) => this.on(n, () => ({ p: this.alsP2 ? 2 : n, hp: Math.max(0, Math.round(s.hp)), max: s.maxHp })));
    if (enc.practice) each((f) => { s.hp = Math.max(s.hp, f.hpBefore); });
    // Wer zu Boden ging, der Kampf aber nicht verloren ist, rappelt sich mit wenig Leben auf
    if (this.outcome !== 'lost') each((f) => { if (f.down || s.hp <= 0) s.hp = Math.max(1, Math.round(s.maxHp * 0.25)); });
    if (this.outcome === 'won') {
      const first = !s.flags.has(firstFlag);
      const onWin = this.verschont ? enc.ohne_abwehr.on_win : enc.on_win;
      s.applyEffects({ ...onWin, sets_flags: [...(onWin?.sets_flags ?? []), firstFlag, ...(enc.sieg_flag ? Object.keys(this.fighters).filter((n) => !this.fighters[n].down).map((n) => `${enc.sieg_flag}_p${this.alsP2 ? 2 : n}`) : [])] });
      if (first && enc.first_win) s.applyEffects(enc.first_win);
      if (enc.kopfgeldjaeger) s.kgjSieg?.(this.id); // Kopfgeldjäger: heute kommt keiner mehr
      if (!enc.practice) s.erfolgKampf?.(); // Codex DL: „Hundert Kämpfe“
      s.bestiarSieg?.(this.id); // Bestiarium: Siege schalten Beschreibung, Beute und Schwächen frei
      if (!enc.practice) {
        loot = noLoot ? null : this.rollLoot(first); // BQ: Schreinwachen geben keine eigene Beute, erst der Abbau
        // Bei Gegnern auf der Karte landet die Beute in einem Behälter am Boden (WorldScene)
        if (!deferLoot && loot) takeLoot(s, loot, enc.name);
        // Verdauung: Bosse und Elite zählen mehrfach, gefährliche Gebiete obendrauf; der Boss selbst verdaut jeden Pfad
        const zoneMult = 1 + Math.max(0, (this.zoneTier ?? 1) - 1) * ZONE_DIGEST_STEP;
        // `verdau_mult`: Seb 2026-11-26, Calderwick-Siege ×10 (Boss-Fixwert boss_win bleibt unberührt)
        const vm = enc.verdau_mult ?? 1;
        const fightMult = (enc.boss ? FIGHT_DIGEST_MULT.boss : enc.elite ? FIGHT_DIGEST_MULT.elite : 1) * zoneMult * vm;
        s.act('combat_win', fightMult);
        if (enc.occult) s.act('occult_win', fightMult);
        if (enc.boss) s.act('boss_win', zoneMult);
        else if (enc.elite) s.act('elite_win', zoneMult * vm);
        each(() => s.viertelVerdau?.(this.id, enc, first)); // Seq 4 im eigenen Pfadviertel (data/seq3Weg.js)
        if (first && enc.erstsieg_digest) each(() => { const pct = enc.erstsieg_digest[s.pathway?.seq]; if (pct) s.addDigestion(pct, 'k6_erstsieg'); }); // Seb 07.12.: K6-Erstsiege
        // Begleiter einer Gruppe: eigene Beute (Wiederholungstabelle) und ein Teil der Verdauung je Gegner
        for (let i = 1; i < this.foes.length; i++) this.withFoe(i, () => {
          s.flags.add(`won_${this.id}`);
          s.bestiarSieg?.(this.id);
          const extra = noLoot ? null : this.rollLoot(false);
          if (extra) {
            if (!deferLoot) takeLoot(s, extra, this.enc.name);
            loot ??= { money: 0, items: {} };
            loot.money += extra.money;
            for (const [id, n] of Object.entries(extra.items)) loot.items[id] = (loot.items[id] ?? 0) + n;
          }
          const tier = 1 + Math.max(0, (this.zoneTier ?? 1) - 1) * ZONE_DIGEST_STEP;
          const mult = GROUP_REWARD * (this.enc.elite ? FIGHT_DIGEST_MULT.elite : 1) * tier * (this.enc.verdau_mult ?? 1);
          s.act('combat_win', mult);
          if (this.enc.occult) s.act('occult_win', mult);
        });
      }
      // `win_texte`: Varianten [{text, ...bedingungen}], die erste passende ersetzt win_text (z. B. requires_seq: 1)
      text = (this.verschont ? enc.ohne_abwehr.text : null) ?? (enc.win_texte ?? []).find((v) => s.meets?.(v))?.text ?? enc.win_text ?? (this.group ? 'Die ganze Gruppe ist besiegt.' : `${enc.name} ist besiegt.`);
      if (!enc.practice) { // BG: persönliche Kernzutat aus der Hüterbeute für jeden Beteiligten
        const claimed = s.claimAfterWin?.(this.id, Object.keys(this.fighters).map(Number)) ?? [];
        if (claimed.length) text += `\n\n${claimed.join('\n')}`;
      }
    } else if (this.outcome === 'lost') {
      if (!enc.practice) {
        each(() => { s.hp = Math.max(1, Math.round(s.maxHp * 0.4)); });
        s.applyEffects(enc.on_lose);
        // Festnahme nach verlorenem Widerstand (Grauspäher): sofort in die Zelle, nicht erst nach dem Fenster
        travel = enc.lose_to ?? s.pendingTravel ?? null;
        if (travel && s.pendingTravel === travel) s.pendingTravel = null;
      } else {
        each((f) => { s.hp = Math.max(1, f.hpBefore); });
      }
      // `lose_text_varianten` [{...bedingungen, text}] am Kampf oder an seinem Gebiet: erste passende ersetzt den festen Text
      // (z. B. Wexmoor ohne Zunder, wenn sie in der Zelle sitzt oder nach dem Lichtmeister-Ende nicht mehr kommt)
      const zoneVar = enc.lose_text === s.content.zones?.[enc.zone]?.lose_text ? s.content.zones?.[enc.zone]?.lose_text_varianten : null;
      const loseVar = (enc.lose_text_varianten ?? zoneVar ?? []).find((v) => s.meets(v));
      text = (s.hasP2?.() && enc.lose_text_koop) || loseVar?.text || (enc.lose_text ?? (enc.practice ? 'Du liegst auf dem Rücken. Holt reicht dir die Hand.' : 'Dir wird schwarz vor Augen.'));
      // Seb 07.12.: Wer im Kampf fällt (zaehltAlsTod), dem sitzen die Stimmen im Nacken, nie bis zum Kontrollverlust; ohne
      // Pfad kostet es Nerven. Auf Albtraum stattdessen: Spielstand weg (albtraumTod, Text und Meldung am Ende von finish).
      this.permatod = albtraumTod(s, enc, this);
      // Seb 16.12.: Story-Niederlagen (Starling K1/K3, Ismay) sind der normale Weg der Geschichte und kosten keine Unruhe
      if (zaehltAlsTod(enc, this) && s.grad?.() !== 'albtraum' && !enc.story_niederlage) {
        const zeilen = [];
        each((f, n) => {
          const wer = this.duo || this.alsP2 ? `Spieler ${this.alsP2 ? 2 : n}: ` : '';
          const p = todesFolge(s);
          if (p.unruhe > 0) zeilen.push(`${wer}Die Stimmen nutzen deine Ohnmacht: +${p.unruhe} Unruhe.`);
          else if (p.nerven > 0) zeilen.push(`${wer}Der Sturz zerrt an deinen Nerven: −${p.nerven} Nerven.`);
        });
        if (zeilen.length) text += `\n\n${zeilen.join('\n')}`;
      }
      // Gefahrengebiete: Wer dort liegen bleibt, wird ausgeraubt
      if (!enc.practice && enc.lose_money && s.money > 0) {
        const lost = Math.max(1, Math.ceil(s.money * enc.lose_money));
        s.addMoney(-lost);
        text += `\n\nAls du zu dir kommst, fehlen dir ${lost} Schilling.`;
      }
    } else if (this.outcome === 'fled') {
      if (!enc.practice && enc.on_flee) s.applyEffects(enc.on_flee); // z. B. Grauspäher: Fahndung steigt
      text = this.flut ? (enc.flut_text ?? 'Das Wasser wechselt. Der Kampf endet von selbst.') : (enc.flee_text ?? 'Du ziehst dich zurück.');
    } else if (this.outcome === 'escaped') {
      text = enc.escape_text ?? `${enc.name} entzieht sich dir.`;
    } else if (this.outcome === 'spared') {
      text = `${enc.name} bleibt liegen, lebt und schweigt. Du lässt es dabei.`;
    }
    if (!enc.practice && this.outcome) for (const n of Object.keys(this.fighters).map(Number)) s.statKampf?.(this.alsP2 ? 2 : n, this.outcome); // Statistik je Spieler
    if (this.outcome) s.letzterKampf = { gegner: enc.name ?? null, id: this.id ?? null, ausgang: this.outcome, runden: this.round ?? null, gegnerZahl: this.foes?.length ?? 1, uebung: !!enc.practice, rest, zeit: Date.now() }; // Playtest-Notizen (core/Playtest.js), nicht gespeichert
    if (this.ruleBroken) text = `${this.ruleBroken}\n\n${text}`;
    // Schatten: sein Leben geht an die Prüfung zurück, der Körper hat nichts abbekommen
    if (this.rules?.shadow && this.body) {
      this.shadowHpLeft = this.outcome === 'lost' ? 0 : s.hp;
      s.hp = this.body.hp;
      s.maxHp = this.body.maxHp;
    }
    s.combatRules = null;
    // Seq-5-Prüfungen werten den Kampf aus (Laterne, Faden, Maske, Echo, Eisen, Schlüssel, Uhr)
    const trial = s.seq5CombatEnd?.(this);
    if (trial) text += `\n\n${trial}`;
    // Koop: auch Spieler 2 kann mitten in einer Seq-5-Prüfung stecken (z. B. Schlüssel-Diebstahl)
    const trial2 = this.duo && !this.swapped ? this.on(2, () => s.seq5CombatEnd?.(this)) : null;
    if (trial2) text += `\n\nSpieler 2: ${trial2}`;
    const hg = s.seq4CombatEnd?.(this); // Seq-4-Prüfungen (core/Seq4.js)
    if (hg) text += `\n\n${hg}`;
    const hoch = s.hochCombatEnd?.(this); // Seq 3 bis 1 (core/SeqHoch.js) und Spuren zum Ort
    if (hoch) text += `\n\n${hoch}`;
    const rivale = s.rivaleKampfEnde?.(this); // Rivale auf dem eigenen Pfad (core/Rivale.js)
    if (rivale) text += `\n\n${rivale}`;
    const hoch2 = this.duo && !this.swapped ? this.on(2, () => s.hochCombatEnd?.(this, { bystander: true })) : null;
    if (hoch2) text += `\n\nSpieler 2: ${hoch2}`;
    const vp = s.verdauCombatEnd?.(this); // Prüfstein im Pfadviertel (core/VerdauProbe.js)
    if (vp) text += `\n\n${vp}`;
    const ph = s.pfadCombatEnd?.(this); // Pfadgänger (core/PfadHandel.js)
    if (ph) text += `\n\n${ph}`;
    if (this.swapped) { s.swapPersonal(); this.swapped = false; }
    const pakt = s.paktCombatEnd?.(this); // Koop-Pakt beim Wirt (core/Geruechte.js), nach dem Zurücktauschen: beide Spieler einzeln
    if (pakt) text += `\n\n${pakt}`;
    if (this.permatod) {
      text += this.duo ? '\n\nAlbtraum: Ihr seid beide gefallen. Der gemeinsame Spielstand ist gelöscht.' : '\n\nAlbtraum: Dieser Sturz ist endgültig. Dein Spielstand ist gelöscht.';
      s.emit('permatod', { id: this.id }); // main.js: Platz, Sicherung, Autospeicher und Cloud-Stand löschen (vor 'changed': nichts darf mehr speichern)
    }
    s.emit('hp', { value: s.hp, delta: 0 });
    s.emit('party', { active: s.hasP2?.() ?? false });
    s.emit('changed');
    return { outcome: this.outcome, text, travel, loot, lootDeferred: !!loot && deferLoot, ...(this.permatod ? { permatod: true } : {}) };
  }

  /**
   * Beute dieses Sieges (Tabelle `loot` aus market.json/wilds.json):
   * Geld und Drops beim ersten Sieg oder immer (repeat), feste Items nur beim ersten Sieg.
   */
  /** Wetter: Fertigkeitsschaden je Pfad des Handelnden. */
  wetterSkillMult() {
    const path = this.wetter?.def?.path;
    if (!path) return 1;
    return path[this.on(this.actor, () => this.state.pathway?.id)] ?? 1;
  }

  /** Wetter und Nebelnacht: Schaden der Gegner. */
  wetterFoeMult() {
    return (this.wetter?.def?.foe_dmg ?? 1) * (this.wetter?.nebelnacht ? NEBELNACHT.dmg : 1);
  }

  /** Zeile für den Kampfbeginn: Wetter und Wirkung (oder null). */
  wetterText() {
    const w = this.wetter;
    if (!w) return null;
    const parts = [];
    if (w.nebelnacht) parts.push(NEBELNACHT.wirkung);
    if (w.def && w.art !== 'klar') parts.push(`Wetter ${w.def.name}: ${w.def.wirkung}`);
    return parts.join('\n\n');
  }

  rollLoot(first) {
    const table = this.state.content.loot?.[this.id];
    const loot = { money: 0, items: {} };
    if (table && (first || table.repeat)) {
      const nn = this.wetter?.nebelnacht;
      const grp = 1 + GROUP_LOOT_BONUS * Math.max(0, this.foes.length - 1); // Gruppenkampf: reichere Beute
      const koop = this.duo && (this.enc.chapter ?? 0) >= 4 ? KOOP_GELD_SPAET : 1; // Koop ab Kapitel 4: gemeinsame Kasse, zwei Formeln
      const zutat = this.gradFaktor('zutat'); // Schwierigkeitsgrad: Zutaten droppen öfter oder seltener
      const items = this.state.content.items ?? {};
      const rolled = rollLoot(table, this.rng, { luck: (nn ? NEBELNACHT.luck : 1) * grp, moneyMult: (nn ? NEBELNACHT.money : 1) * grp * koop, luckFor: zutat === 1 ? null : (id) => (items[id]?.kind === 'ingredient' ? zutat : 1) }); // Nebelnacht: reichere Beute
      loot.money = rolled.money;
      loot.items = rolled.items;
      if (first) for (const [id, n] of Object.entries(table.items ?? {})) loot.items[id] = (loot.items[id] ?? 0) + n;
      // Koop: Geisteressenz brauchen beide, darum würfelt Spieler 2 sie noch einmal (data/zutatDrops.js applyGeistessenz)
      const ge = this.duo && table.drops?.find((d) => d.item === 'geisteressenz');
      if (ge && this.rng() < Math.min(1, (ge.chance ?? 1) * (nn ? NEBELNACHT.luck : 1) * grp * zutat)) loot.items.geisteressenz = (loot.items.geisteressenz ?? 0) + 1;
    }
    this.state.pfadExtraLoot?.(this, loot); // Pfadgänger: Hinweis-Beute, Torfproben, Seq-4-Formel bei Eliten
    this.state.seq5ExtraLoot?.(this, loot); // violette Spinnenfäden, solange der Kokon gesucht wird
    if (this.duo && !this.swapped) this.on(2, () => this.state.seq5ExtraLoot?.(this, loot)); // Koop: auch für Spieler 2
    // Halbgott-Formel aus dem Kampf: vom Pfadgänger, der oben nicht ankam, oder vom Toten (core/FormelHerkunft.js)
    for (const id of Object.keys(loot.items)) if (/^formel_.+_4$/.test(id)) (loot.herkunft ??= {})[id] = this.enc.beyonder ? 'beyonder' : 'toter';
    return loot;
  }
}

/**
 * Folge einer Niederlage für den gerade handelnden Spieler (Seb 07.12.): Pfadgänger +TOD_UNRUHE Unruhe (Grad und
 * Seq-5-Halbierung wirken wie immer), höchstens bis knapp unter den Kontrollverlust; ohne Pfad −TOD_UNRUHE Nerven.
 * Ergebnis { unruhe, nerven }: tatsächlich gestiegen bzw. verloren (gerundet).
 */
export function todesFolge(s) {
  if (s.testmodus) return { unruhe: 0, nerven: 0 };
  if (s.isBeyonder?.()) {
    const vorher = s.unruhe ?? 0;
    const mult = s.unruheGainMult?.() ?? 1;
    if (mult <= 0) return { unruhe: 0, nerven: 0 };
    const roh = Math.max(0, Math.min(TOD_UNRUHE, (UNRUHE_MAX - 1 - vorher) / mult));
    if (roh > 0) s.setUnruhe(vorher + roh);
    return { unruhe: Math.round(s.unruhe - vorher), nerven: 0 };
  }
  if (typeof s.setComposure !== 'function') return { unruhe: 0, nerven: 0 };
  const vorher = s.composure ?? 0;
  s.setComposure(Math.max(0, vorher - TOD_UNRUHE));
  return { unruhe: 0, nerven: Math.round(vorher - s.composure) };
}

/** Ein echter Sturz: nicht in Übungen, Holts Training, der Himmelsstadt (niemand fällt) oder Prüfungskämpfen (Rituale, Schatten). */
export const zaehltAlsTod = (enc, combat) => !enc.practice && !enc.training && !enc.unbesiegbar && !combat.rules;

/**
 * Albtraum: löscht diese Niederlage den Spielstand? Festnahmen (on_lose.arrest, Grauspäher → Zelle) und der Testmodus nicht.
 * Seb 14.12.: auch keine Story-Niederlagen (`story_niederlage`: Starling K1 Phase 2, Starling K3 Gestalt, Ismay). Die sind
 * fast unschaffbar gebaut, die Niederlage ist dort der normale Weg der Geschichte.
 */
export const albtraumTod = (s, enc, combat) => s.grad?.() === 'albtraum' && !s.testmodus && zaehltAlsTod(enc, combat) && !enc.on_lose?.arrest && !enc.story_niederlage;
