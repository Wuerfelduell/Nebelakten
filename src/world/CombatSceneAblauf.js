// Kampfszene: Eingabe, Menüwahl, Takt-Leisten, Gegnerzug, Treffer, Rundenende und Verlassen.
import { connectedScenePads, padOwner } from '../ui/PadInput.js';
import { now, TELEGRAPH, RING_LEAD, KAMPF_SKALA } from './kampfSzeneWerte.js';
import { tempoFaktor } from '../core/Zugang.js';
import { gastKampfTiming, gastTastenAusgleich, gastTastenAktion, netdiagAktiv } from '../net/gastKampfTiming.js';
import { kesselWurfSound, ritualSkillSound, pfadSkillKlaenge, gegnerPfadKlang, combatSound, trefferKlang, worldSound } from '../core/sounds.js';
import { skillBars, isPrecise, QTE, MEISTER_WINDOW, PRECISE_WINDOW, judgeTiming, isPerfectGrade, EARLY_LIMIT, WINDOW, judgeDefense, isPerfectDodge } from '../core/Combat.js';
import { SKILL_FX, VM_PHASE_SHEETS, VM_PHASE_NEU, ENCOUNTER_PHASE_SHEETS, BATTLE_SHEET_SCALE, BOSS_FORMS, BOSS_FORM_BACKGROUNDS, BOSS_FORM_INTROS, ENCOUNTER_FX, playBattleAnim } from './assets.js';
import { PFAD_STIL } from './SkillFx.js';
import { VIEW_W } from './WorldScene.js';
import { combatCue } from '../core/musicCues.js';
import Phaser from 'phaser';

/** Das beim Druck sichtbare Gastbild kann älter oder jünger sein als das mittlere Bild dieses Angriffs. */
function druckFenster(gast) {
  if (!gast) return null;
  const ms = gastTastenAusgleich();
  return ms == null ? gast : { ...gast, ausgleich: ms * gast.tempo };
}

/** Teil von CombatScene: die Methoden landen per mixin() auf CombatScene.prototype (siehe CombatScene.js). */
export class CombatSceneAblauf {
  /** Welcher Spieler steuert dieses Gamepad? (ui/PadInput.js padOwner) */
  padOwnerOf(pad) {
    const pads = connectedScenePads(this.input.gamepad);
    const local = !!this.realState?.hasP2?.() && !this.registry.get('ui')?.onlineP2;
    return padOwner(pad?.index, pads.map((p) => p.index), local);
  }

  /** Kämpft man allein und hält ein Gamepad, das hier zählt? (für die Tastenhinweise) */
  soloPad() {
    const c = this.combat;
    if (!c || c.duo) return false;
    const pads = connectedScenePads(this.input.gamepad);
    return pads.some((p) => !this.splitHalf || this.padOwnerOf(p) === (c.alsP2 ? 2 : 1));
  }

  /** Gruppen: Ziel wählen (nur im Menü). */
  pickTarget(i) {
    if (this.phase !== 'menu') return;
    const previous = this.combat.aim;
    if (!this.combat.setAim(i)) return;
    if (this.combat.aim !== previous) this.sfx('ui_ziel');
    this.ui.combatRefresh();
    this.ui.combatMenuRefresh?.(); // Schadensvorschau gilt dem neuen Ziel
  }

  /** Gruppen: Ziel weiterschalten (Pfeiltasten, Schultertasten). */
  cycleTarget(dir = 1) {
    if (this.phase !== 'menu' || !this.combat.cycleAim(dir)) return false;
    this.sfx('ui_ziel');
    this.ui.combatRefresh();
    this.ui.combatMenuRefresh?.(); // Schadensvorschau gilt dem neuen Ziel
    return true;
  }

  // --- Ablauf ------------------------------------------------------------------

  /**
   * Tastendruck aus der Oberfläche: 'confirm' | 'dodge' | 'parry'. who: welcher Spieler gedrückt hat.
   * Zu zweit zählt der Takt nur für den, der am Zug ist, und die Abwehr nur für den Angegriffenen.
   */
  onKey(kind, who = 1, fromGuest = false) {
    const t = now();
    const c = this.combat;
    if (this.phase === 'intro' && kind !== 'parry') {
      // Hinterhalt (Wexmoor): der Gegner schlägt zu, bevor das Menü aufgeht
      if (c.ambush() && !this.ambushShown) {
        this.ambushShown = true;
        this.phase = 'anim';
        this.ui.combatMessage(`Hinterhalt! ${c.enemy.name} ist schneller als du.`);
        this.time.delayedCall(700, () => this.enemyTurn());
        return true;
      }
      this.toMenu(); return true;
    }
    if (this.phase === 'qte' && (kind === 'confirm' || kind === 'dodge')) {
      if ((!c.duo || who === c.actor) && (!fromGuest || this.istSpielerZwei(c.actor))) this.pressQte(t, fromGuest);
      return true;
    }
    if (this.phase === 'enemy' && (kind === 'dodge' || kind === 'parry')) {
      const n = c.duo ? who : c.target;
      if ((!c.duo || c.targets.includes(who)) && (!fromGuest || this.istSpielerZwei(n))) this.pressDefense(kind, t, n, fromGuest);
      return true;
    }
    if (this.phase === 'over' && kind !== 'parry') { this.leave(); return true; }
    return false;
  }

  toMenu() {
    this.combat.focusAim(); // Gruppen: Werte und Anzeige zeigen wieder das Ziel
    this.phase = 'menu';
    this.focusPlayer(this.combat.actor);
    this.ui.combatMenu();
    this.ritualArt?.menu();
  }

  /** Aus dem Menü: { type: 'skill', id } | { type: 'item', id } | { type: 'flee' } */
  choose(action) {
    if (this.phase !== 'menu') return;
    const c = this.combat;
    if (action.type === 'skill') {
      if (!c.canUse(action.id)) return;
      c.healTarget = action.target ?? null; // Moor im Koop: gewähltes Heilziel
      this.startQte(action.id);
    } else if (action.type === 'item') {
      const r = c.useItem(action.id);
      if (!r) return;
      this.ui.combatMessage(r.text);
      this.ui.combatRefresh();
      if (!this.anim(this.player, 'item')) this.flash(this.player);
      const used = c.state.item(action.id);
      // Verbrauch und Heilwirkung sind getrennte Klänge; Ritual-Moorwasser hat bereits einen eigenen Schluck.
      if (!used.damage && !c.rules?.potionOnly && !(action.id === 'moorwasser' && c.rules?.moorwater)) {
        const sound = worldSound('use', { id: action.id, item: used });
        if (sound === 'trank' || sound === 'verband') this.sfx(sound);
      }
      if (c.rules?.potionOnly) this.sfx(kesselWurfSound(action.id, used)); // DS (Kessel): Druckstoß, Eis oder Glut
      if (!this.ritualArt?.item(action.id, used)) this.hitFx(used.damage ? 'item' : used.composure ? 'nerves' : 'heal', used.damage ? 'enemy' : 'player');
      if (c.state.item(action.id).damage) { this.flash(this.enemy); this.float(`-${c.state.item(action.id).damage * (c.enemy.occult ? 2 : 1)}`, 'enemy', 'dmg'); }
      this.phase = 'anim';
      this.time.delayedCall(600, () => this.afterAction(false));
    } else if (action.type === 'spare' || action.type === 'mark') { // Seq 4: Maske verschont, Faden markiert
      const r = action.type === 'spare' ? c.spare() : c.markFate();
      if (!r) return;
      this.ui.combatMessage(r.text);
      this.ui.combatRefresh();
      if (action.type === 'spare') { const wait = this.ritualArt?.spare() ?? 0; this.phase = 'anim'; this.time.delayedCall(wait, () => this.over()); return; }
      this.ritualArt?.mark();
      this.float('Schicksalsfaden', 'enemy', 'good');
      this.toMenu();
    } else if (action.type === 'tier') { // Rabe Kessel: einmal je Kampf ablenken, kostet nichts (Seb 07.12.2026)
      const r = c.state.rabeEinsetzen?.(c);
      if (!r) return;
      this.ui.combatMessage(r.text);
      this.float('Kessel!', 'enemy', 'good');
      this.ui.combatRefresh();
      this.toMenu();
    } else if (action.type === 'voice') { // Seq-5-Ritual des Echos: verschonen und die Stimme rauben
      const r = c.stealVoice();
      if (!r) return;
      this.ui.combatMessage(r.text);
      this.ui.combatRefresh();
      this.over();
    } else if (action.type === 'form') { // Pfadgestalt: einmal je Kampf, kostet keine Aktion (core/CombatGestalt.js)
      const r = c.useForm();
      if (!r) return;
      if (!r.ok) { this.ui.combatMessage(r.text); this.time.delayedCall(900, () => this.toMenu()); return; }
      this.refreshPlayerLook(r.player);
      this.focusPlayer(r.player);
      this.float('Pfadgestalt!', 'player', 'good');
      this.ui.combatMessage(r.text);
      this.ui.combatRefresh();
      this.phase = 'anim';
      this.time.delayedCall(900, () => this.toMenu());
    } else if (action.type === 'end') {
      this.phase = 'anim';
      this.afterPlayer();
    } else if (action.type === 'flee') {
      if (!c.flee()) { this.ui.combatMessage('Kein Entkommen. Der Weg nach oben ist versperrt.'); return; }
      if (c.outcome) { this.over(); return; }
      // Starker Gegner: der Rückzug läuft, der Zug ist vorbei, der Gegner setzt nach
      this.float('Rückzug!', 'player', 'good');
      this.ui.combatMessage(c.fleeStartText());
      this.ui.combatRefresh();
      this.phase = 'anim';
      this.time.delayedCall(900, () => this.afterPlayer());
    }
  }

  // Angriff im Takt: ein Zeiger läuft über die Leiste, im goldenen Bereich drücken.
  startQte(skillId) {
    this.bossBandWeg?.(); // Namensband darf nicht über dem Taktbalken liegen
    const sk = this.combat.skillDef(skillId);
    const bars = skillBars(sk);
    if (!bars) { this.qte = { skillId, grades: [] }; this.phase = 'anim'; this.resolveSkill(); return; }
    this.phase = 'qte';
    // Präzise Fertigkeiten (Betäubung, große Wucht): das goldene Fenster ist nur ein Fünftel so breit
    const precise = isPrecise(sk);
    // `window` in den Fertigkeitsdaten vergrößert das ganze Fenster (Gold + Silber), z. B. Kehlschnitt 1.1
    this.qte = { skillId, grades: [], total: bars, bar: null, precise, win: sk.window || 1 };
    const keys = (!this.combat.duo ? (this.combat.alsP2 ? (this.splitHalf ? 'Enter' : 'Enter oder E') : 'E oder Leertaste') : this.combat.actor === 2 ? 'Enter (Gamepad A)' : 'E oder Leertaste') + (this.soloPad() ? ' (Gamepad A)' : '');
    this.ui.combatMessage(`${this.combat.duo ? `${this.who(this.combat.actor)}, ` : ''}${sk.name}: Drücke ${keys}, wenn der Zeiger im goldenen Bereich ist, im roten Kern trifft es meisterhaft.${precise ? ` Nur ein präziser Treffer ${sk.stun ? 'betäubt' : 'entfaltet die volle Wucht'}.` : ''}`);
    this.nextBar();
  }

  nextBar() {
    const i = this.qte.grades.length;
    const center = QTE.centerMin + Math.random() * QTE.centerSpan;
    this.qte.bar = { start: now() + 250, dur: QTE.dur[i === 0 ? 0 : 1], zone: { center, meister: QTE.perfect * MEISTER_WINDOW, perfect: QTE.perfect * (this.qte.precise ? PRECISE_WINDOW : 1) * this.qte.win, good: QTE.good * this.qte.win }, done: false };
    const b = this.qte.bar;
    b.gast = this.gastFenster(this.combat.actor);
    b.ende = b.start + b.dur + (b.gast?.wartezeit ?? 0);
  }

  istSpielerZwei(n) {
    // Beim Solo-Ritual und im Splitscreen steht Spieler 2 intern auf Platz 1.
    return this.combat.duo ? n === 2 : n === 1 && this.combat.alsP2;
  }

  /** Rein hostseitige Identität der gezeichneten Zeitaufgabe von Spieler 2. */
  gastZeitAktion(t = now()) {
    if (this.phase === 'qte' && this.istSpielerZwei(this.combat.actor)) {
      const b = this.qte?.bar;
      return b && !b.done && t >= b.start && t <= b.start + b.dur ? b : null;
    }
    if (this.phase !== 'enemy') return null;
    const n = this.combat.duo ? 2 : 1;
    if (!this.istSpielerZwei(n) || !this.combat.targets.includes(n)) return null;
    let aktion = null, abstand = Infinity;
    // Bei zwei sichtbaren Ringen gehört der Einschlag zum nächstliegenden Ring.
    for (const hit of this.hits) {
      const d = hit.by[n];
      if (!d || d.applied || d.result || t < hit.impact - hit.ring.lead) continue;
      const dt = Math.abs(t - hit.impact);
      if (dt < abstand) { abstand = dt; aktion = d; }
    }
    return aktion;
  }

  /** Die im Bild wiedererkannte Aktion muss beim Empfang immer noch für Spieler 2 offen sein. */
  gastZeitAktionOffen(aktion) {
    if (!aktion) return false;
    if (this.phase === 'qte') {
      return this.istSpielerZwei(this.combat.actor) && this.qte?.bar === aktion && !aktion.done && now() <= this.aktuelleFrist(aktion);
    }
    if (this.phase !== 'enemy') return false;
    const n = this.combat.duo ? 2 : 1;
    return this.istSpielerZwei(n) && this.combat.targets.includes(n)
      && this.hits.some(hit => hit.by[n] === aktion) && !aktion.result && !aktion.applied && now() <= this.aktuelleFrist(aktion);
  }

  /** Grundausgleich und Fensterbreite bleiben für diesen Balken bzw. Schlag fest. */
  gastFenster(n) {
    if (!this.istSpielerZwei(n)) return null;
    const { ausgleich, zuschlag, wartezeit = ausgleich } = gastKampfTiming();
    if (!ausgleich && !zuschlag && !wartezeit) return null;
    const tempo = tempoFaktor();
    return { ausgleich: ausgleich * tempo, zuschlag: zuschlag * tempo, wartezeit: Math.max(ausgleich, wartezeit) * tempo, tempo };
  }

  /** Ein vom Host wiedererkanntes älteres Bild lässt das noch offene Gastfenster länger offen. */
  aktuelleFrist(fenster) {
    const gast = fenster.gast;
    if (gast) {
      const { wartezeit } = gastKampfTiming();
      const neueWartezeit = (wartezeit ?? 0) * gast.tempo;
      if (neueWartezeit > gast.wartezeit) {
        fenster.ende += neueWartezeit - gast.wartezeit;
        gast.wartezeit = neueWartezeit;
      }
    }
    return fenster.ende;
  }

  qtePos(t) {
    const b = this.qte.bar;
    return Math.max(0, Math.min(1, (t - b.start) / b.dur));
  }

  pressQte(empfang, fromGuest = false) {
    const b = this.qte?.bar;
    if (!b || b.done) return;
    const gast = fromGuest ? druckFenster(b.gast) : null;
    const t = empfang - (gast?.ausgleich ?? 0);
    const grade = b.gast && t > b.start + b.dur ? 'miss' : judgeTiming(this.qtePos(t), b.zone, (gast?.zuschlag ?? 0) / b.dur);
    if (fromGuest && netdiagAktiv()) this.combat.prot?.gastEingabe('takt', t - (b.start + b.zone.center * b.dur), gast, t < b.start ? 'zu_frueh' : grade);
    if (t >= b.start) this.gradeBar(grade);
  }

  gradeBar(grade) {
    const b = this.qte.bar;
    b.done = true;
    b.grade = grade;
    this.qte.grades.push(grade);
    this.float({ meister: 'Meisterhaft!', perfect: 'Präzise!', good: 'Treffer', miss: 'Daneben' }[grade], 'player', grade === 'meister' ? 'perfect' : grade);
    this.time.delayedCall(320, () => {
      if (this.qte.grades.length < this.qte.total) this.nextBar();
      else this.resolveSkill();
    });
  }

  resolveSkill() {
    const { skillId, grades } = this.qte;
    this.qte = null;
    this.phase = 'anim';
    const c = this.combat;
    const sk = c.skillDef(skillId);
    const r = c.useSkill(skillId, grades);
    this.ritualArt?.skill(skillId);
    this.sfx(ritualSkillSound(skillId, sk, c.rules) ?? pfadSkillKlaenge(sk, c.on(c.actor, () => this.state.pathway?.id), { aoe: !!r.aoe })); // Y: Pfadklang (Licht, Salz, Glocke, Geist, Feuer, Schwächung); DS: Schattenattacke, Faust der Maske
    const struck = r.per.map((p) => p.i); // getroffene Gegner (Flächenfertigkeit: alle)
    const stunNote = r.stunned ? (r.aoe ? ' Die Gegner setzen eine Runde aus.' : ` ${c.enemy.name} setzt eine Runde aus.`) : '';
    if (!sk.hits) {
      if (!this.castAnim()) this.flash(this.player);
      this.skillFx(skillId, r.aoe ? struck : null);
      if (sk.heal) this.hitFx('heal', 'player');
      this.float(sk.name, 'player', isPerfectGrade(grades[0]) ? 'perfect' : 'good');
      if (r.stunned || r.aoe) for (const i of struck) this.flash(this.enemies[i]);
      this.ui.combatMessage(`${sk.name}: ${r.effects.join(', ') || 'wirkt'}.${stunNote}`);
      this.ui.combatRefresh();
      this.time.delayedCall(700, () => this.afterAction(c.endsTurn(skillId)));
      return;
    }
    if (SKILL_FX[this.fxId(skillId)]) this.castAnim(); else this.attackAnim();
    this.skillFx(skillId, r.aoe ? struck : null);
    const blade = c.on(c.actor, () => this.state.weapon) === 'stockdegen';
    const main = this.enemies[r.main] ?? this.enemy;
    this.tweens.add({
      targets: this.player, x: main.homeX - 50, duration: 160, yoyo: true, ease: 'Quad.out',
      onYoyo: () => {
        for (const p of r.per) {
          p.hits.forEach((h, k) => this.time.delayedCall(k * 140, () => {
            this.flash(this.enemies[p.i]);
            this.hitFx(h.grade === 'miss' ? 'miss' : isPerfectGrade(h.grade) ? 'critical' : blade ? 'slash' : 'blunt', p.i);
            this.float(`-${h.damage}`, p.i, isPerfectGrade(h.grade) ? 'crit' : 'dmg');
            if (h.grade === 'miss') return;
            const at = this.enemyCenter(p.i);
            if (sk.pathway) this.kampfFx?.impact(at, sk.pathway); // jeder Schlag einer Pfadfertigkeit funkt in Pfadfarbe
            if (isPerfectGrade(h.grade)) this.kampfFx?.crit(at, PFAD_STIL[sk.pathway]?.col);
          }));
        }
        this.cameras.main.shake(r.aoe ? 140 : 90, r.aoe ? 0.008 : 0.006);
      },
    });
    let msg = `${sk.name}: ${r.total} Schaden.`;
    if (r.effects.length) msg += ` ${r.effects.join(', ')}.`;
    if (r.stunned) msg += r.aoe ? stunNote : ` ${c.enemy.name} ${skillId === 'blind' ? 'ist geblendet und ' : ''}setzt aus.`;
    if (skillId === 'blind' && r.stunMissed) msg += ' Die Blende verfehlt ihr Ziel.';
    this.ui.combatMessage(msg);
    this.ui.combatRefresh();
    this.time.delayedCall(700, () => this.afterAction(c.endsTurn(skillId)));
  }

  /** Nach einer Aktion: weiter im eigenen Zug (Konzentration) oder an den Gegner abgeben. */
  afterAction(endTurn) {
    if (endTurn || this.combat.outcome) { this.afterPlayer(); return; }
    this.ui.combatRefresh();
    this.toMenu();
  }

  afterPlayer() {
    this.ui.combatRefresh();
    if (this.combat.outcome) { this.time.delayedCall(300, () => this.over()); return; }
    // Zu zweit: nach Spieler 1 ist Spieler 2 dran, erst danach der Gegner
    if (this.combat.passTurn()) { this.time.delayedCall(250, () => this.toMenu()); return; }
    const wait = this.transform();
    this.time.delayedCall(350 + wait, () => this.enemyTurn());
  }

  /** Paket I: Sektenoberhäupter verwandeln sich in Rage in ihre große Gestalt. Liefert die Dauer in ms. */
  transform() {
    // Gruppen: Phasenwechsel und Verwandlung gehören dem Gegner, der sie auslöst (Verwandlung nur der stehende Anführer)
    const c = this.combat;
    const phased = c.foes.findIndex((f) => f.phaseNote);
    if (phased >= 0) c.fi = phased;
    else if (c.group) { if (c.foes[0].enemy.hp <= 0) return 0; c.fi = 0; }
    // Codex DR: Zwischenruf des Schwellenwächters (beim Echo nur, was man sieht)
    if (this.combat.rufNote && !this.combat.phaseNote) {
      const note = this.combat.rufNote;
      this.combat.rufNote = null;
      this.ui.combatMessage(note.say ? `${this.combat.enemy.name}: „${note.text}“` : note.text);
      return 700;
    }
    // BQ: zweite Phase eines Sektenhaupts: Meldung, Ruck durchs Bild, eigene Reihe `phase2` im Sheet
    if (this.combat.phaseNote) {
      const note = this.combat.phaseNote;
      this.combat.phaseNote = null;
      this.cameras.main.shake(250, 0.005);
      this.float('Zweite Phase!', 'enemy', 'crit');
      this.ui.combatMessage(note);
      // Varrowmouth: eigenes Blatt für die zweite Phase (gleiches Raster), der Übergang ist dessen Reihe `phase2`
      // Codex EM: Starling am Thron wird in Phase 2 zur Seq-2-Gestalt (eigenes Blatt, anderes Raster: Fußlinie und Maßstab neu setzen)
      // Codex EI: das neue Blatt spielt den Übergang selbst und wechselt danach aufs _p2-Blatt
      const neuP2 = VM_PHASE_NEU[this.enemySheet];
      if (neuP2 && this.textures.exists(neuP2)) {
        this.cameras.main.flash(180, 140, 200, 190);
        const wechsel = () => { this.enemySheet = neuP2; this.enemy.setTexture(neuP2, 0).setOrigin(0.5, this.sheetOriginY(neuP2)); this.idle(this.enemy); };
        if (!playBattleAnim(this.enemy, 'phase2', wechsel, this.enemySheet)) wechsel();
        return 900;
      }
      const eigen = ENCOUNTER_PHASE_SHEETS[this.encounterId];
      const p2 = eigen ?? VM_PHASE_SHEETS[this.enemySheet];
      if (p2 && this.textures.exists(p2)) {
        this.enemySheet = p2;
        this.enemy.setTexture(p2, 0);
        if (eigen) this.enemy.setOrigin(0.5, this.sheetOriginY(p2)).setScale(BATTLE_SHEET_SCALE[p2] ?? KAMPF_SKALA);
        this.cameras.main.flash(180, 140, 200, 190);
      }
      if (!this.anim(this.enemy, 'phase2')) this.idle(this.enemy);
      return 900;
    }
    const sheet = BOSS_FORMS[this.encounterId];
    if (!sheet || this.transformed || !(this.combat.verwandelt || this.combat.enraged()) || !this.textures.exists(sheet) || !this.enemySheet) return 0;
    this.transformed = true;
    // mitSzene: die Zwischenszene hatte schon Blitz und Ruck und blendet gerade über; dann kein zweiter Blitz und keine Büste
    const anwenden = (mitSzene = false) => {
      this.enemySheet = sheet;
      this.enemy.setTexture(sheet, 0).setOrigin(0.5, this.sheetOriginY(sheet)).setScale(BATTLE_SHEET_SCALE[sheet] ?? KAMPF_SKALA);
      if (!mitSzene) {
        this.cameras.main.shake(300, 0.006);
        this.cameras.main.flash(200, 120, 60, 40);
      }
      this.float('Verwandlung!', 'enemy', 'crit');
      if (mitSzene || !this.anim(this.enemy, 'phase2')) this.idle(this.enemy);
      // Paket J: die Kulisse bricht auf, die Büste der neuen Gestalt blitzt auf
      const bg = BOSS_FORM_BACKGROUNDS[this.encounterId];
      if (bg && this.bgImage && this.textures.exists(bg)) this.bgImage.setTexture(bg);
      const [bust] = BOSS_FORM_INTROS[this.encounterId] ?? [];
      if (bust && !mitSzene && this.textures.exists(bust)) {
        const img = this.add.image(VIEW_W - 90, 135, bust).setDepth(91).setScale(0.75).setAlpha(0);
        this.tweens.add({ targets: img, alpha: 1, duration: 200, yoyo: true, hold: 700, onComplete: () => img.destroy() });
      }
    };
    // Astra KU/KV: erst die Zwischenszene der Verwandlung (world/CombatSceneFormSzene.js), dann der Wechsel
    const szene = this.formSzeneSpielen(anwenden);
    if (szene) return szene + 900;
    anwenden();
    return 900;
  }

  // Gegnerzug: Ankündigung, dann ein Ring pro Schlag. Leertaste weicht aus, F pariert.
  enemyTurn() {
    this.bossBandWeg?.();
    this.ui.combatTurn?.('enemy');
    const c = this.combat;
    const atk = c.nextEnemyAttack();
    if (!atk) {
      if (c.selfHit) {
        this.ui.combatMessage(`${c.enemy.name} schlägt verwirrt nach einem Trugbild und trifft sich selbst: ${c.selfHit} Schaden.`);
        this.flash(this.enemy);
        this.float(`-${c.selfHit}`, 'enemy', 'dmg');
        c.selfHit = 0;
        this.ui.combatRefresh();
        this.time.delayedCall(900, () => (c.outcome ? this.over() : this.afterStrike()));
        return;
      }
      if (c.lastAction) {
        // Kniff der Sekten: Panzer, Heilung, Schleier, Einschüchterung
        const a = c.lastAction;
        this.sfx(gegnerPfadKlang(a, c.enemy?.beyonder?.pid) ?? combatSound('act', a)); // Kampfklang: Pfadfähigkeit des Gegners klingt nach seinem Pfad
        if (a.pfad && !c.rules?.deaf) this.pfadFx(a.name, a.action === 'taunt' || a.action === 'drain');
        this.ui.combatMessage(a.pfad && c.enemy.beyonder ? `${c.enemy.name}: ${a.name}\n\n✦ Pfadfähigkeit\n${a.text}` : `${c.enemy.name}: ${a.name}\n\n${a.text}`);
        const float = { guard: [`Panzer +${a.value}`, 'good'], heal: [`+${a.value}`, 'good'], veil: ['Schleier', 'miss'], taunt: [`-${a.value} Nerven`, 'hurt'], drain: [`-${a.value} Konzentration`, 'hurt'] }[a.action];
        if (a.action === 'taunt' || a.action === 'drain') this.focusPlayer(c.target);
        if (float) this.float(float[0], a.action === 'taunt' || a.action === 'drain' ? 'player' : 'enemy', float[1]);
        if (a.action === 'drain' && a.healed) this.float(`+${a.healed}`, 'enemy', 'good');
        this.anim(this.enemy, 'special');
        this.ui.combatRefresh();
        this.time.delayedCall(1100, () => this.afterStrike());
        return;
      }
      this.ui.combatMessage(`${c.enemy.name} taumelt und greift nicht an.`);
      this.time.delayedCall(900, () => this.afterStrike());
      return;
    }
    this.phase = 'enemy';
    this.attack = atk;
    this.focusPlayer(c.target);
    const warn = combatSound('telegraph', { atk, boss: !!c.enc?.boss, elite: !!c.enc?.elite }); // Y/Kampfklang: Warnsignal nach Gefahr gestuft
    this.sfx(warn);
    this.musikDucken(warn);
    if (atk.charged) { this.chargeAura(this.enemy, false); this.cameras.main.shake(TELEGRAPH * 0.8, 0.006); this.cameras.main.flash(120, 200, 40, 30); }
    if (atk.chargeStart) { this.chargeAura(this.enemy, true); this.time.delayedCall(250, () => this.float('Lädt auf!', 'enemy', 'crit')); } // nächste Runde kommt der Aufladeschlag
    const t0 = now() + TELEGRAPH;
    // Jeder Schlag hat je Getroffenem ein eigenes Ergebnis (Flächenangriff: beide wehren denselben Ring ab)
    this.hits = atk.hits.map((h, i) => ({
      impact: t0 + h, ring: atk.rings?.[i] ?? { curve: 'linear', lead: RING_LEAD },
      by: Object.fromEntries(c.targets.map((n) => [n, this.abwehrStand(n, t0 + h)])),
    }));
    const deaf = !!c.rules?.deaf; // Seq 4 (Echo): keine Ankündigung, kein Hinweis
    const tags = deaf ? '' : [atk.charged ? '⚡ Aufladeschlag: volle Wucht!' : '', atk.chargeStart ? '⚡ holt dabei weit aus: nächste Runde kommt der Aufladeschlag!' : '', atk.sweep ? '⚠ Flächenangriff: trifft beide!' : '', atk.unparryable ? '⚠ nicht parierbar, ausweichen!' : '', atk.nur_parade ? '⚠ nicht ausweichbar, parieren!' : '', atk.enraged ? 'in Rage' : '', atk.followup ? 'setzt nach!' : '', atk.bleed ? 'Treffer bluten nach' : '', atk.nerves ? `Treffer kosten ${atk.nerves} Nerven` : ''].filter(Boolean).join(' · ');
    const evading = c.targets.every((n) => c.fighters[n].evading);
    const dodge = (n) => c.on(n, () => c.dodgeCost());
    const help1 = `Spieler 1 · Leertaste: ausweichen (${dodge(1)} Nerven) · F: parieren`;
    const help2 = `Spieler 2 · ←: ausweichen (${dodge(2)} Nerven) · →: parieren (Gamepad X / B)`;
    const help = !c.duo ? (c.alsP2 ? (this.splitHalf ? `←: ausweichen (${dodge(1)} Nerven) · →: parieren` : `Leertaste oder ←: ausweichen (${dodge(1)} Nerven) · F oder →: parieren`) : `Leertaste: ausweichen (${dodge(1)} Nerven) · F: parieren`)
      + (this.soloPad() ? ' · Gamepad X / B' : '')
      : atk.sweep ? `${help1}\n${help2}` : c.target === 2 ? help2 : help1;
    const whom = !c.duo ? '' : atk.sweep ? ' → beide Spieler' : ` → ${this.who(c.target)}`;
    if (deaf) this.ui.combatMessage(`${c.enemy.name} holt aus. Du hörst nichts, du siehst nur die Welle.`, help);
    else if (atk.pfad && c.enemy.beyonder) {
      this.pfadFx(atk.name, atk.sweep ? 'all' : true);
      this.ui.combatMessage(`${c.enemy.name}: ${atk.name}${whom}${atk.hits.length > 1 ? ` (${atk.hits.length} Schläge)` : ''}\n\n✦ Pfadfähigkeit${tags ? `\n${tags}` : ''}${evading ? '\n\nDu weißt schon, wohin er schlägt.' : ''}`, help);
    } else this.ui.combatMessage(`${c.enemy.name}: ${atk.name}${whom}${atk.hits.length > 1 ? ` (${atk.hits.length} Schläge)` : ''}${tags ? `\n\n${tags}` : ''}${evading ? '\n\nDu weißt schon, wohin er schlägt.' : ''}`, help);
    this.tweens.add({ targets: this.enemy, x: this.enemy.homeX + 8, duration: TELEGRAPH * 0.6, ease: 'Sine.out' });
    if (atk.sweep) this.cameras.main.shake(TELEGRAPH * 0.5, 0.003); // der Boden bebt: gleich trifft es beide
    // Paket-B-Gegner haben zwei Angriffe: mehrteilige Attacken und Flächenangriffe nutzen 'special'
    // Bosse mit eigener Reihe für den schweren Schlag (Alias `heavy`): einzelne, nicht parierbare Schläge zeigen sie
    const heavy = atk.hits.length === 1 && atk.unparryable && this.anim(this.enemy, 'heavy');
    if (!heavy && !((atk.hits.length > 1 || atk.sweep) && this.anim(this.enemy, 'special'))) this.anim(this.enemy, 'attack');
    const efx = ENCOUNTER_FX[this.encounterId];
    if (efx) this.caseFx(atk.hits.length > 2 ? efx.multi ?? efx.attack : atk.hits.length === 1 && atk.damage >= 10 ? efx.heavy ?? efx.attack : efx.attack, 'player');
  }

  abwehrStand(n, impact) {
    const c = this.combat;
    const gast = this.gastFenster(n);
    let fenster = WINDOW.dodge * c.gradFaktor('dodge');
    if (gast) fenster = Math.max(c.parryWindow(), fenster * c.on(n, () => this.state.passive('dodge_window')));
    const ende = impact + fenster + (gast?.wartezeit ?? 0) + (gast?.zuschlag ?? 0);
    return { result: null, applied: false, gast, ende };
  }

  /** Abwehrdruck von Spieler n (allein: der Angegriffene). */
  pressDefense(kind, empfang, n = this.combat.target, fromGuest = false) {
    const bildAktion = fromGuest ? gastTastenAktion() : null;
    for (const hit of this.hits) {
      const d = hit.by[n];
      if (!d || d.result || (bildAktion && bildAktion !== d) || (d.gast && empfang > this.aktuelleFrist(d))) continue;
      const gast = fromGuest ? druckFenster(d.gast) : null;
      const abstand = empfang - (gast?.ausgleich ?? 0) - hit.impact;
      if (abstand < -EARLY_LIMIT) {
        // Die Einschläge stehen zeitlich geordnet. Der nächste Ring bleibt für die spätere Abwehr offen.
        if (fromGuest && netdiagAktiv()) this.combat.prot?.gastEingabe(kind, abstand, gast, 'zu_frueh');
        return;
      }
      const zuschlag = gast?.zuschlag ?? 0;
      d.result = judgeDefense(kind, abstand, this.combat.on(n, () => this.state.passive('dodge_window')) * this.combat.gradFaktor('dodge'), this.combat.parryWindow(), zuschlag);
      d.perfect = isPerfectDodge(kind, abstand, zuschlag); // Seq 4 (Uhr): perfektes Ausweichen
      if (fromGuest && netdiagAktiv()) this.combat.prot?.gastEingabe(kind, abstand, gast, d.result);
      if (d.result === 'miss') d.early = abstand < 0;
      else this.applyHit(hit, n);
      return;
    }
  }

  /** Wendet einen Schlag auf Spieler n an (Flächenangriff: einmal je Getroffenem). */
  applyHit(hit, n = this.combat.target) {
    const d = hit.by[n];
    if (!d || d.applied) return;
    d.applied = true;
    this.player = this.players[n] ?? this.player; // Zahlen und Animationen am Getroffenen
    const errorsBefore = this.combat.dodgeErrors ?? 0;
    const r = this.combat.resolveHit(this.attack, d.result, n, !!d.perfect);
    d.result = r.result;
    this.ritualArt?.defense(r.result, !!d.perfect, r.note, errorsBefore);
    if (this.combat.rules?.uhr && d.perfect && r.result === 'dodge') this.float('Perfekt!', 'player', 'perfect');
    if (!this.attack?.sweep || n === this.combat.target) this.tweens.add({ targets: this.enemy, x: this.player.homeX + 70, duration: 90, yoyo: true, ease: 'Quad.in' });
    if (d.result === 'parry') {
      this.float('Parade!', 'player', 'perfect');
      this.bark('koop_parade', n);
      this.anim(this.player, 'parry');
      this.hitFx('parry', 'player');
      this.time.delayedCall(90, () => { this.flash(this.enemy); this.float(`-${r.counter}`, 'enemy', 'dmg'); });
      this.cameras.main.flash(60, 255, 240, 200);
    } else if (d.result === 'dodge') {
      if (r.note === 'imperfect') this.float('Nicht perfekt', 'player', 'miss');
      else this.float('Ausgewichen', 'player', 'good');
      this.anim(this.player, 'dodge');
      this.hitFx('dodge', 'player');
      this.tweens.add({ targets: this.player, x: this.player.homeX - 26, duration: 110, yoyo: true, ease: 'Quad.out' });
    } else {
      const struck = this.player; // bei Flächenangriffen wechselt this.player vor Ablauf der Verzögerung
      this.time.delayedCall(90, () => { this.player = struck; this.flash(struck); if (r.damage) this.hitFx('blunt', 'player'); else this.sfx(trefferKlang('block')); // Kampfklang: abgefangen (Schild, Panzer) klingt nach Holz und Eisen
        this.float(r.damage ? `-${r.damage}` : 'Abgefangen', 'player', r.damage ? 'hurt' : 'good'); if (r.damage) this.cameras.main.shake(120, 0.01); });
      if (d.early) this.float('Zu früh', 'player', 'miss');
      else if (r.note === 'unparryable') this.float('Nicht parierbar!', 'player', 'miss');
      else if (r.note === 'nur_parade') this.float('Nicht ausweichbar!', 'player', 'miss');
      else if (r.note === 'exhausted') this.float('Erschöpft', 'player', 'miss');
      else if (r.note === 'forbidden') this.float('Verboten!', 'player', 'miss');
      if (r.down && !this.combat.outcome) this.knockedOut(this.player);
      if (r.rescued) this.time.delayedCall(260, () => this.float('Der Torf hält!', 'player', 'perfect'));
    }
    this.ui.combatRefresh();
  }

  /** Zu zweit: ein Spieler bleibt liegen, der andere kämpft weiter. */
  knockedOut(sprite) {
    if (sprite.downed) return;
    sprite.downed = true;
    this.bark('koop_partner_ko', null, true);
    this.time.delayedCall(200, () => {
      if (!this.anim(sprite, 'defeated', false)) this.tweens.add({ targets: sprite, angle: -90, y: '+=4', duration: 500 });
      sprite.setAlpha(0.7);
      this.float('K.o.!', 'player', 'miss');
    });
    const n = Number(Object.keys(this.players).find((k) => this.players[k] === sprite));
    this.ui.combatMessage(`${this.who(n)} geht zu Boden! ${this.who(n === 1 ? 2 : 1)} muss den Kampf allein beenden.`);
  }

  finishEnemyTurn() {
    const c = this.combat;
    this.phase = 'anim';
    // Wer alle Schläge pariert hat, setzt zum Gegenschlag an (Flächenangriff: jeder für sich)
    const parried = c.targets.filter((n) => !c.fighters[n].down && this.hits.every((h) => h.by[n]?.result === 'parry'));
    c.endEnemyTurn();
    this.tweens.add({ targets: this.enemy, x: this.enemy.homeX, duration: 200 });
    if (parried.length && !c.outcome) {
      const dmgs = parried.map((n) => c.riposte(n));
      const total = dmgs.reduce((a, b) => a + b, 0);
      this.ui.combatMessage(parried.length > 1 ? `Beide parieren alles! Doppelter Gegenschlag: ${total} Schaden.` : `Alles pariert! Gegenschlag: ${total} Schaden.`);
      if (parried.length > 1) this.bark('koop_kombi', null, true);
      parried.forEach((n, i) => {
        const spr = this.players[n];
        this.player = spr;
        this.attackAnim(n);
        this.tweens.add({
          targets: spr, x: this.enemy.homeX - 50 - i * 18, duration: 140, yoyo: true, delay: i * 160,
          onYoyo: () => { this.flash(this.enemy); this.hitFx('critical', 'enemy', { gegenschlag: true }); this.float(`-${dmgs[i]}`, 'enemy', 'crit'); this.kampfFx?.crit(this.enemyCenter()); this.cameras.main.shake(120, 0.008); },
        });
      });
      this.ui.combatRefresh();
      this.time.delayedCall(800 + (parried.length - 1) * 160, () => this.afterStrike());
      return;
    }
    this.time.delayedCall(400, () => this.afterStrike());
  }

  /** Zu zweit greift der Gegner danach noch den anderen Spieler an, sonst ist die Runde vorbei. */
  afterStrike() {
    if (this.combat.outcome) { this.over(); return; }
    if (this.combat.moreStrikes()) { this.time.delayedCall(250, () => this.enemyTurn()); return; }
    this.endRound();
  }

  endRound() {
    this.ui.combatRefresh();
    if (this.combat.outcome) { this.over(); return; }
    const dot = this.combat.endRound();
    this.ritualArt?.round();
    if (this.combat.outcome === 'fled') { this.ui.combatRefresh(); this.over(); return; } // Rückzug durchgehalten
    const bleed = this.combat.bleedTick;
    for (const n of this.combat.formEnded ?? []) { // Pfadgestalt nach der letzten Runde abgefallen
      this.refreshPlayerLook(n);
      this.focusPlayer(n);
      this.float('Gestalt fällt ab', 'player', 'hurt');
    }
    if (this.combat.drainTick) { this.focusPlayer(this.combat.actor); this.float(`-${this.combat.drainTick} Nerven`, 'player', 'hurt'); }
    if (this.combat.regenTick) { this.focusPlayer(this.combat.actor); this.float(`+${this.combat.regenTick} Nerven`, 'player', 'good'); }
    for (const [n, f] of Object.entries(this.combat.fighters)) {
      if (!f.bleedTick && !f.focusTick && !f.focusGain) continue;
      this.focusPlayer(Number(n));
      if (f.bleedTick || f.focusTick) this.flash(this.player);
      if (f.bleedTick) this.float(`-${f.bleedTick}`, 'player', 'hurt');
      if (f.focusTick) this.float(`-${f.focusTick} (Konzentration)`, 'player', 'hurt'); // Fluch ap_burn
      if (f.focusGain) this.float(`+${f.focusGain} K`, 'player', 'good'); // Segen ap_round
      if (f.down) this.knockedOut(this.player);
    }
    if (dot || bleed) {
      for (const d of this.combat.dots ?? []) { this.flash(this.enemies[d.i]); this.float(`-${d.dmg}`, d.i, 'dmg'); }
      this.ui.combatRefresh();
      this.ui.combatMessage([dot ? (this.combat.dots?.length > 1 ? `Brand und Gift fressen an den Gegnern: ${dot} Schaden.` : `${this.combat.withFoe(this.combat.dots?.[0]?.i ?? this.combat.fi, () => this.combat.enemy.name)} leidet unter Brand und Gift: ${dot} Schaden.`) : '', bleed ? `${this.combat.duo ? 'Wunden bluten' : 'Deine Wunde blutet'}: ${bleed} Schaden.` : ''].filter(Boolean).join('\n\n'));
      this.time.delayedCall(700, () => (this.combat.outcome ? this.over() : this.toMenu()));
      return;
    }
    if (this.combat.outcome) this.over();
    else this.toMenu();
  }

  over() {
    // Nur einmal: ein noch ausstehender Zeitgeber (z. B. nach dem letzten Schlag) darf das Kampfende nicht ein zweites Mal
    // auslösen, schon gar nicht, während die Szene schon geht (dann ist ui.combatScene weg und der Kampf hinge).
    if (this.phase === 'over' || this.leaving) return;
    this.phase = 'over';
    const c = this.combat;
    this.sfx(combatSound('over', { id: this.encounterId, outcome: c.outcome }));
    this.registry.get('music')?.cue?.(combatCue(c.outcome, c.enc)); // Z: Bosssieg und Flucht als Ereignisstück
    // Menschen (z. B. Holt beim Training) geben auf und bleiben stehen, Wesen vergehen (foeDown); in Gruppen jeder, der noch stand
    if (c.outcome === 'won') for (const e of this.enemies) this.foeDown(e);
    c.fi = 0; // Siegesfolgen und Effekte gehören dem Anführer
    if (c.outcome === 'won') for (const n of c.standing()) playBattleAnim(this.players[n], 'victory', null, this.sheetsOf(this.players[n]).weapons);
    if (c.outcome === 'won') {
      const efx = ENCOUNTER_FX[this.encounterId];
      this.caseFx(efx?.won, 'enemy');
      if (efx?.after) this.time.delayedCall(700, () => this.caseFx(efx.after, 'enemy', 1));
    }
    if (c.outcome === 'lost' && !this.anim(this.player, 'defeated', false)) this.tweens.add({ targets: this.player, angle: -90, y: '+=4', duration: 500 });
    if (c.outcome !== 'lost') for (const n of c.standing()) this.players[n].setAlpha(1);
    if (c.outcome === 'won') {
      const close = Object.keys(c.fighters).map(Number).some((n) => c.fighters[n].down || this.state.playerView(n).hp <= this.state.playerView(n).maxHp * 0.25);
      this.bark(close ? 'koop_knapper_sieg' : 'koop_sieg', null, true);
    } else if (c.outcome === 'fled') this.bark('koop_flucht', null, true);
    if (c.outcome === 'escaped') this.tweens.add({ targets: this.enemy, alpha: 0, x: '-=40', duration: 600 }); // BD: der Gegner macht sich davon
    if (c.outcome === 'spared') this.tweens.add({ targets: this.enemy, y: '+=6', angle: -8, duration: 700 }); // verschont: sackt zusammen, bleibt sichtbar (er lebt)
    const title = { won: 'Sieg', lost: 'Ohnmacht', fled: 'Rückzug', escaped: 'Entkommen', spared: 'Verschont' }[c.outcome];
    this.ui.combatOver(title);
  }

  leave() {
    if (this.leaving) return;
    this.leaving = true;
    const result = this.combat.finish({ deferLoot: this.deferLoot, noLoot: this.noLoot });
    const done = () => {
      this.ui.closeCombat(result, this.combat.enc, this.encounterId);
      this.onDone?.(result);
      const ende = { id: this.encounterId, enc: this.combat.enc, outcome: result?.outcome ?? this.combat.outcome, travel: result?.travel };
      // stop() ist vorgemerkt. Erst beim Shutdown darf main.js den fertigen Stand schreiben.
      this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.game.events.emit('kampf-ende', ende));
      this.scene.stop();
    };
    if (this.playTransition('transition_in', done)) return;
    this.cameras.main.fadeOut(250, 0, 0, 0);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, done);
  }
}
