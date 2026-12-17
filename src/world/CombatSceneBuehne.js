// Kampfszene: Bühne, Gegnerfiguren, Animationen, Effekte, Sprüche und Zeichenhilfen.
import { BOSS_INTROS, bossIntroImage, playBattleAnim, battleSheetDef, CASE_SHEETS, playCaseAnim, SKILL_FX, SELF_FX, AG_SKILL_FX, WEAPON_POSES, PATHWAY_POSES, ENCOUNTER_BACKGROUNDS, battleBackgroundFor, BATTLE_BACKGROUNDS, ritualBattleSheet, battleSheetsOf, ENCOUNTER_SHEETS, ENEMY_BATTLE_SHEETS, BATTLE_SHEET_SCALE, ENTER_ANIMS, HG_PATHS, FADING_SHEETS, ENCOUNTER_STAGE, STARLING2_HUD, kampfBlattKandidaten, GEGNER_KAMPF_FX, gegnerFxReihe } from './assets.js';
import { koopStartEvent, koopBark } from '../core/Koop.js';
import { combatSound, trefferKlang } from '../core/sounds.js';
import { VIEW_W, VIEW_H, PLAYER_PALETTE } from './WorldScene.js';
import { skillVariant, PFAD_STIL, SkillFx } from './SkillFx.js';
import { ritualBackground, ritualLook, RitualCombat } from './RitualCombat.js';
import { STAGE_LIFT, GROUND_Y, DUO_HOMES, PLAYER_X, P2_TINT, FOE_SLOTS, BOSS_FOE_SLOTS, ENEMY_X, BAR, KAMPF_SKALA } from './kampfSzeneWerte.js';
import Phaser from 'phaser';
import { formStageKeys } from '../core/Pathways.js';
import { createCharacterSheet } from './textures.js';
import { KampfFx } from './KampfFx.js';
import { fussOrigin } from './Fusslinie.js';
import { GESTALT_ANKER } from '../data/gestaltAnker.js';
import { EIGENE_BLAETTER } from '../data/skriptSheets.js';
import { vmTagKulisse } from '../data/vmTage.js';
import { speechBubble } from './WexmoorLife.js';
import { lesedauer, farbhilfe } from '../core/Zugang.js';

/**
 * Fund 17.12. (Boss-Video, „brutaler Rand“, „alle abgeschnitten“): viele Büsten (160x160) sind unten gerade abgeschnitten,
 * manche haben einen deckenden Kasten. Über dem Boss-Band stand dann eine harte Kante. Seiten, an denen das Bild deckend
 * am Rand endet, laufen jetzt auf den letzten Pixeln weich aus (einmal je Büste, als eigene Textur `<key>__weich`).
 */
/** Paket CO: Pfad-Siegel vor der Brust der Schwellen-/Grenzwächter. Aus seit 17.12. (Seb). */
export const SIEGEL_VOR_WAECHTERN = false;
const BUESTE_AUSLAUF = 22; // px im Büstenbild
/** Seb 17.12.: auf den Kulissenatlas-Bildern (bg_ka_*, tiefe Kamera, Möbel im Vordergrund) standen die Figuren halb in der Luft
 * oder mitten im Mobiliar. Diese Kulissen rutschen um so viele Pixel nach oben, dass die Füße auf dem vorderen freien Boden stehen. */
export const KULISSEN_STAND = {};
export function kulissenStand(bg) {
  return KULISSEN_STAND[bg] ?? (String(bg).startsWith('bg_ka_') ? 30 : 0);
}

export function weicheBueste(scene, key) {
  const neu = `${key}__weich`;
  if (scene.textures.exists(neu)) return neu;
  const src = scene.textures.get(key).getSourceImage();
  const w = src?.width ?? 0;
  const h = src?.height ?? 0;
  if (!w || !h || typeof document === 'undefined') return key;
  const tex = scene.textures.createCanvas(neu, w, h);
  if (!tex) return key;
  const ctx = tex.getContext();
  ctx.drawImage(src, 0, 0);
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const deckend = (x, y) => d[(y * w + x) * 4 + 3] > 8;
  const zaehle = (fn, n) => { let c = 0; for (let i = 0; i < n; i++) if (fn(i)) c++; return c; };
  // Seite gilt als hart, wenn eine der äußersten Zeilen/Spalten (bis 4 px Rand, viele Büsten enden 2–3 px vorher) breit deckend ist
  const R = 4;
  const zeile = (y) => zaehle((x) => deckend(x, y), w) > w * 0.12;
  const spalte = (x) => zaehle((y) => deckend(x, y), h) > h * 0.12;
  const irgend = (fn, von, bis) => { for (let i = von; i <= bis; i++) if (fn(i)) return true; return false; };
  const hart = { unten: irgend(zeile, h - R, h - 1), oben: irgend(zeile, 0, R - 1), links: irgend(spalte, 0, R - 1), rechts: irgend(spalte, w - R, w - 1) };
  // Auslauf zählt ab der letzten deckenden Zeile/Spalte, nicht ab dem Bildrand
  const rand = { unten: 0, oben: 0, links: 0, rechts: 0 };
  while (rand.unten < R && !zeile(h - 1 - rand.unten)) rand.unten++;
  while (rand.oben < R && !zeile(rand.oben)) rand.oben++;
  while (rand.links < R && !spalte(rand.links)) rand.links++;
  while (rand.rechts < R && !spalte(w - 1 - rand.rechts)) rand.rechts++;
  if (!Object.values(hart).some(Boolean)) { scene.textures.remove(neu); return key; }
  const L = Math.min(BUESTE_AUSLAUF, Math.floor(Math.min(w, h) / 3));
  const rampe = (abstand) => (abstand >= L ? 1 : Math.max(0, abstand / L) ** 1.5);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let f = 1;
      if (hart.unten) f *= rampe(h - 1 - rand.unten - y);
      if (hart.oben) f *= rampe(y - rand.oben);
      if (hart.links) f *= rampe(x - rand.links);
      if (hart.rechts) f *= rampe(w - 1 - rand.rechts - x);
      if (f < 1) d[(y * w + x) * 4 + 3] = Math.round(d[(y * w + x) * 4 + 3] * f);
    }
  }
  ctx.putImageData(img, 0, 0);
  tex.refresh();
  return neu;
}

/** Teil von CombatScene: die Methoden landen per mixin() auf CombatScene.prototype (siehe CombatScene.js). */
export class CombatSceneBuehne {
  /** Paket F: Boss-Band schiebt sich ins Bild, Büste und Name, dann wieder weg. */
  bossIntro() {
    const bust = BOSS_INTROS[this.encounterId];
    // Paket AI: zu zweit sagt einer etwas zum Kampfbeginn (Boss vor normalem Beginn)
    // Paket BF: Schichtgänger, Nachhall und Prüfungen haben eigene Anfänge; bei der Prüfung spricht, wer zuschaut
    if (this.combat.duo) {
      const special = koopStartEvent(this.encounterId, this.combat.enc);
      const watcher = special === 'koop_pruefung' ? (this.state.combatBy === 2 ? 1 : 2) : null;
      this.time.delayedCall(bust ? 2400 : 600, () => this.bark(special ?? (bust || this.combat.enc.boss ? 'koop_bossbeginn' : 'koop_kampfbeginn'), watcher));
    }
    this.sfx(combatSound('start', { id: this.encounterId, boss: !!bust })); // CM: Sekten überfallen aus dem Nebel, Starling verwandelt sich
    if (this.combat.rules?.spare) this.time.delayedCall(500, () => this.sfx('s4ma_handschuh')); // DS (Maske): der Handschuh fällt auf Stein
    if (!bust || !this.textures.exists('F_08_boss_band')) return;
    const band = this.add.sprite(0, 0, 'F_08_boss_band', 0).setOrigin(0).setDepth(90);
    const key = 'F_08_boss_band-enter';
    if (!this.anims.exists(key)) {
      const def = this.cache.json.get('manifestKampf2')?.assets?.find((a) => a.id === 'F_08_boss_band')?.animations?.enter;
      this.anims.create({ key, frames: (def?.frames ?? [0, 1, 2, 3, 4, 5]).map((frame) => ({ key: 'F_08_boss_band', frame })), frameRate: def?.frameRate ?? 12, repeat: 0 });
    }
    band.play(key);
    const parts = [band];
    const [bustKey] = bossIntroImage(bust);
    if (this.textures.exists(bustKey) && this.textures.get(bustKey).getSourceImage().width >= VIEW_W) {
      // Paket W: ganzes Intro-Bild (480x270) statt Büste, blendet hinter dem Band ein
      const img = this.add.image(0, 0, bustKey).setOrigin(0).setDepth(89).setAlpha(0);
      this.tweens.add({ targets: img, alpha: 1, duration: 300 });
      parts.push(img);
    } else if (this.textures.exists(bustKey)) {
      const img = this.add.image(VIEW_W + 80, 135, weicheBueste(this, bustKey)).setDepth(91).setScale(0.75);
      this.tweens.add({ targets: img, x: VIEW_W - 90, duration: 380, delay: 200, ease: 'Cubic.out' });
      parts.push(img);
    }
    const name = this.add.text(-200, 135, this.combat.enc.name.toUpperCase(), {
      fontFamily: 'monospace', fontSize: '16px', fontStyle: 'bold', color: '#e8c070', stroke: '#1a1c2c', strokeThickness: 4,
    }).setOrigin(0, 0.5).setDepth(92);
    this.tweens.add({ targets: name, x: 40, duration: 380, delay: 250, ease: 'Cubic.out' });
    parts.push(name);
    const fade = this.tweens.add({ targets: parts, alpha: 0, delay: 1900, duration: 400, onComplete: () => { parts.forEach((o) => o.destroy()); this.bossBand = null; } });
    this.bossBand = { parts, fade };
  }

  /** Boss-Band sofort wegblenden, sobald gehandelt wird: sonst liegt es über dem Taktbalken (Fund 16.12., Steam-Screenshots). */
  bossBandWeg() {
    const bb = this.bossBand;
    if (!bb) return;
    this.bossBand = null;
    bb.fade?.remove();
    this.tweens.killTweensOf(bb.parts);
    const reste = bb.parts.filter((o) => o.active);
    if (reste.length) this.tweens.add({ targets: reste, alpha: 0, duration: 120, onComplete: () => reste.forEach((o) => o.destroy()) });
  }

  /** Vollbild-Übergang (Paket B). Liefert false, wenn das Sheet fehlt. */
  playTransition(sheet, then) {
    if (!this.textures.exists(sheet)) return false;
    const t = this.add.sprite(0, 0, sheet, 0).setOrigin(0).setDepth(100);
    const ok = playBattleAnim(t, 'play', () => {
      if (sheet === 'transition_out') t.destroy();
      then();
    });
    if (!ok) t.destroy();
    return ok;
  }

  /** Fußpunkt laut Manifest (Kampf-Sheets aus Paket B haben unten 3 px Luft). */
  sheetOriginY(sheet) {
    return fussOrigin(this, sheet, this.manifestOriginY(sheet)); // Seb 14.12.: auf die echten Füße stellen statt auf leere Zeilen
  }

  manifestOriginY(sheet) {
    const a = this.cache.json.get('manifestKampf')?.assets?.find((x) => x.id === sheet);
    if (a?.origin) return a.origin[1];
    // Paket F: Fußlinie als Pixelzeile
    const b = battleSheetDef(this, sheet);
    const base = b?.baseline ?? b?.baselineY;
    return base ? (base + 1) / b.frameHeight : 1;
  }

  /** Effekt-Streifen an einer Position abspielen und danach entfernen. */
  playFx(sheet, anim, x, y, scale = 1.5, { tint = null, flip = false } = {}) {
    if (!this.textures.exists(sheet)) return false;
    const fx = this.add.sprite(x, y, sheet, 0).setScale(scale).setDepth(30).setFlipX(flip);
    if (tint !== null) fx.setTint(tint);
    if (!playBattleAnim(fx, anim, () => fx.destroy())) { fx.destroy(); return false; }
    return true;
  }

  /** Fall-Effekt (Paket E) an Spieler oder Gegner, z. B. der Stimmenraub. */
  caseFx(sheet, who, scale = 1.5) {
    if (!sheet) return;
    const p = who === 'enemy' ? this.enemyCenter() : this.playerCenter();
    if (!CASE_SHEETS[sheet]) { const [sh, anim = 'play'] = sheet.split(':'); this.playFx(sh, anim, p.x, p.y, scale); return; } // Paket-F-Effekt, BS: "sheet:animation"
    const fx = this.add.sprite(p.x, p.y, sheet, 0).setScale(scale).setDepth(30);
    if (!playCaseAnim(fx, sheet, () => fx.destroy())) fx.destroy();
  }

  /** Treffer-Effekt am Ziel: blunt, slash, parry, dodge, critical, heal, nerves, item, miss. */
  hitFx(kind, who, { gegenschlag = false } = {}) {
    const p = typeof who === 'number' ? this.enemyCenter(who) : who === 'enemy' ? this.enemyCenter() : this.playerCenter();
    // Paket Y / Kampfklang (sfx7): Treffer, Klinge, Abfangen, Parade und Ausweichen klingen je verschieden, mit Varianten
    const sound = combatSound('hit', { id: this.encounterId, kind, who }) // CM: gepolsterte Treffer im Fest-Boxring
      ?? trefferKlang(kind, { who: who === 'player' ? 'player' : 'enemy', schwer: who === 'player' && !!this.attack?.charged, schatten: !!this.combat?.rules?.shadow, gegenschlag, uebung: !!this.combat?.enc?.practice }); // DS: der Schatten verliert Leben
    this.sfx(sound);
    if (this.ritualArt?.hitFx(kind, who)) return; // Codex DN/DO: lautloser Staubring (Echo), Schattenfetzen (Schlüssel)
    this.playFx('hits', kind, p.x, p.y, 1);
  }

  /** Effekt einer Pfad-Fähigkeit, am Spieler oder am Gegner. */
  skillFx(skillId, foes = null) {
    const c = this.combat;
    const def = c?.skillDef(skillId);
    const fid = this.fxId(skillId);
    const variant = skillVariant(def);
    const has = !!SKILL_FX[fid];
    if (!has && !def?.pathway && !['double', 'blind', 'ward'].includes(skillId)) return; // Grundangriff: Waffenschlag genügt
    // Paket AG: Stufen ohne Treffer (Schutz, Heilung, Ruhe) wirken am Spieler; zweite Fertigkeiten richten sich nach sich selbst
    const self = variant ? !def?.hits : has ? SELF_FX.includes(fid) || (AG_SKILL_FX.includes(fid) && def && !def.hits) : !def?.hits;
    const spots = self ? [null] : foes ?? [null];
    // Zweite/dritte Fertigkeit: geliehener Streifen getönt, gespiegelt und größer, damit sie sich von der ersten abhebt
    const st = PFAD_STIL[def?.pathway];
    const look = variant ? { tint: st?.alt ?? null, flip: true } : {};
    if (has) {
      for (const i of spots) {
        const p = self ? this.playerCenter() : this.enemyCenter(i);
        this.time.delayedCall(variant ? 90 : 0, () => this.playFx(`fx_${fid}`, 'cast', p.x, p.y, variant ? 1.75 : 1.5, look));
      }
    }
    // Flächenfertigkeiten: die Signatur erscheint an jedem getroffenen Gegner
    const form = !!c.on(c.actor, () => this.state.pathway?.form) && !!def?.hg;
    this.skillArt?.play({
      pid: def?.pathway, def, variant, form, grund: def?.pathway ? null : skillId,
      from: this.playerCenter(), targets: self ? [] : spots.map((i) => this.enemyCenter(i)),
    });
  }

  /** Effekt-Id einer Fähigkeit: neue Fähigkeiten leihen sich bis zur eigenen Grafik einen Effekt (fx). */
  fxId(skillId) {
    if (AG_SKILL_FX.includes(skillId)) return skillId; // Paket AG: eigener Effekt statt des geliehenen
    return this.combat?.skillDef(skillId)?.fx ?? skillId;
  }

  /** Schlaganimation passend zur Waffe. */
  attackAnim(n = this.combat.actor) {
    const pose = WEAPON_POSES[this.combat.on(n, () => this.state.weapon)];
    if (pose && playBattleAnim(this.player, pose, () => this.idle(this.player), this.sheetsOf(this.player).weapons)) return;
    this.anim(this.player, 'attack');
  }

  /** Zauberpose des eigenen Pfades; ohne Pfad (oder ohne Sheet) die 14b-Okkult-Pose. */
  castAnim() {
    const pid = this.combat.on(this.combat.actor, () => this.state.pathway?.id);
    const sheets = this.sheetsOf(this.player);
    // Paket AH: Spieler 2 hat eigene Posen auch für die neuen Pfade (sq_waage, sq_moor, sq_uhr)
    // Paket AG: eigene Posen der neuen Pfade für die Hauptfigur (vor der geliehenen Pose)
    if (!sheets.own && pid?.startsWith('sq_') && playBattleAnim(this.player, pid, () => this.idle(this.player), 'battle_player_skills2')) return true;
    for (const pose of [sheets.own && pid?.startsWith('sq_') && pid, PATHWAY_POSES[pid]]) {
      if (pose && playBattleAnim(this.player, pose, () => this.idle(this.player), sheets.skills)) return true;
    }
    return this.anim(this.player, 'occult');
  }

  // --- Bühne -------------------------------------------------------------------

  buildStage() {
    const map = this.state.content.maps[this.state.map];
    // Paket BU: vier Kulissen haben eine Nachtfassung; K7: die drei Tage vor dem Duell haben eigene Kulissen (data/vmTage.js)
    const bg = [ritualBackground(this, this.combat), ENCOUNTER_BACKGROUNDS[this.encounterId], vmTagKulisse(map.id, this.state.flags), battleBackgroundFor(map.id, this.state.isNight?.() ?? false, !!this.state.flags?.has('gezeit_flut')), BATTLE_BACKGROUNDS[map.id]].find((k) => k && this.textures.exists(k));
    this.bgImage = null;
    if (bg && this.textures.exists(bg)) {
      const dy = kulissenStand(bg);
      this.add.rectangle(0, VIEW_H - STAGE_LIFT - 2 - dy, VIEW_W, STAGE_LIFT + 2 + dy, 0x0b0a0c).setOrigin(0);
      this.bgImage = this.add.image(0, -STAGE_LIFT - dy, bg).setOrigin(0);
      if (dy) { // weicher Übergang statt harter Unterkante der hochgerückten Kulisse
        const unten = VIEW_H - STAGE_LIFT - dy;
        this.add.graphics().fillGradientStyle(0x0b0a0c, 0x0b0a0c, 0x0b0a0c, 0x0b0a0c, 0, 0, 1, 1).fillRect(0, unten - 26, VIEW_W, 28);
      }
    } else {
      const ground = { revier: 0x3a2e24, crypt: 0x2e2e36, ebba: 0x26301e }[map.id] ?? 0x343744;
      this.add.rectangle(0, 0, VIEW_W, VIEW_H, 0x080a12).setOrigin(0);
      // Ferne Silhouetten
      for (let i = 0; i < 12; i++) {
        const w = 30 + ((i * 37) % 40);
        const h = 40 + ((i * 53) % 70);
        this.add.rectangle(i * 44 - 10, GROUND_Y - h, w, h, 0x111522).setOrigin(0);
      }
      this.add.rectangle(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y, ground).setOrigin(0);
      this.add.rectangle(0, GROUND_Y, VIEW_W, 2, 0x000000, 0.5).setOrigin(0);
    }
    const glow = this.add.image(VIEW_W / 2, GROUND_Y - 20, 'glow').setScale(7, 3).setAlpha(0.18).setTint(0xffb860);
    glow.setBlendMode(Phaser.BlendModes.ADD);
    this.fog = this.add.tileSprite(0, 0, VIEW_W, VIEW_H, 'fog_a').setOrigin(0).setAlpha(0.2).setDepth(40);

    this.players = {};
    this.homes = this.combat.duo ? DUO_HOMES : { 1: { x: PLAYER_X, y: GROUND_Y + 14 } };
    for (const n of Object.keys(this.homes).map(Number)) {
      const h = this.homes[n];
      let spr;
      const { sheets, formPid } = this.playerSheetsFor(n);
      if (this.textures.exists(sheets.base)) {
        // Kampf-Sheet (48x48, Blick nach rechts); Füße liegen am unteren Zellrand. Kreaturformen (96x96) in Originalgröße.
        spr = this.add.sprite(h.x, h.y, sheets.base, 0).setOrigin(0.5, 1).setScale(KAMPF_SKALA).setDepth(n === 2 ? 11 : 10);
      } else {
        createCharacterSheet(this, 'player', PLAYER_PALETTE);
        spr = this.add.sprite(h.x, h.y, 'player', 8).setOrigin(0.5, 1).setScale(2).setDepth(n === 2 ? 11 : 10);
      }
      spr.homeX = h.x;
      spr.homeY = h.y;
      spr.sheets = sheets;
      spr.baseTint = this.combat.rules?.shadow && !sheets.ritual ? 0x2a2238 : n === 2 && !sheets.own ? P2_TINT : null; // Seq 4: der Schatten kämpft
      if (spr.baseTint) spr.setTint(spr.baseTint);
      this.players[n] = spr;
      this.add.ellipse(h.x, h.y, 34, 8, 0x000000, 0.35).setDepth(9);
      if (this.textures.exists(sheets.base)) this.idle(spr);
      if (sheets.form) this.formGlow(spr, formPid);
    }
    this.player = this.players[1];

    // Gegner: einer oder eine Gruppe (Anführer vorn, Begleiter dahinter)
    const c = this.combat;
    const slots = (c.foes[0]?.enc?.boss && BOSS_FOE_SLOTS[c.foes.length]) || FOE_SLOTS[c.foes.length] || FOE_SLOTS[1];
    this.enemies = c.foes.map((f, i) => this.buildFoe(f.enc, i ? f.id : this.encounterId, ENEMY_X + slots[i].dx, GROUND_Y + 14 + slots[i].dy, i));
    this.ritualArt = new RitualCombat(this);
    this.skillArt = new SkillFx(this); // Pfad-Signaturen zu jeder Fertigkeit
    this.kampfFx = new KampfFx(this, this.skillArt, { w: VIEW_W, h: VIEW_H }); // Zustände am Ziel, Krit, Heilung, roter Rand
    this.events.once('shutdown', () => { this.ritualArt?.destroy(); this.kampfFx?.destroy(); this.kampfFx = null; });
    this.ritualArt.start();
  }

  /** Baut die Figur eines Gegners (i: Platz in der Gruppe) samt Schatten, Aura und Siegel. */
  buildFoe(enc, encId, x, y, i) {
    const spr = enc.sprite;
    const battleSheet = kampfBlattKandidaten(encId, enc).find((k) => k && this.textures.exists(k));
    let e;
    if (battleSheet) {
      e = this.add.sprite(x, y, battleSheet, 0).setOrigin(0.5, this.sheetOriginY(battleSheet)).setScale(KAMPF_SKALA);
    } else if (spr.startsWith('npc:')) {
      const id = spr.slice(4);
      createCharacterSheet(this, `npc_${id}`, this.state.content.npcs[id].palette);
      e = this.add.sprite(x, y, `npc_${id}`, 4).setOrigin(0.5, 1).setScale(2);
    } else {
      e = this.add.image(x, y + 4, spr).setOrigin(0.5, 1).setScale(1.35);
      this.tweens.add({ targets: e, y: y + 1, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
    e.foeSheet = battleSheet ?? null;
    e.foeIndex = i;
    e.homeX = x;
    e.homeY = y;
    e.setDepth(i ? 9.5 - i * 0.1 + (y > GROUND_Y + 14 ? 0.6 : 0) : 10);
    if (battleSheet) this.idle(e);
    // Gefahrengebiete: Platzhalter-Sheets werden getönt, Elite und Boss sind größer
    // Benannte tragen eigene Blätter in ihren Farben (Codex DJ, tools/art/vm_kampf): kein Elite-Rot darüber; ebenso Elite mit eigenem Blatt (Codex EI)
    e.foeTint = enc.elite && !enc.eigenes_blatt && !EIGENE_BLAETTER.has(battleSheet) && !(enc.benannt && !enc.tint) ? 0xff9080 : enc.tint ? Number.parseInt(enc.tint.slice(1), 16) : null;
    if (e.foeTint !== null) e.setTint(e.foeTint);
    // Elite und Boss werden nicht mehr aufgebläht (Seb 08.12.: eine Pixelgröße je Kampf); Elite erkennt man an Tönung/Aura, Bosse an der Zeichnung.
    if (battleSheet && BATTLE_SHEET_SCALE[battleSheet]) e.setScale(BATTLE_SHEET_SCALE[battleSheet]);
    if (battleSheet && ENTER_ANIMS[battleSheet]) this.anim(e, ENTER_ANIMS[battleSheet]); // BS: Starling fährt als Sternsammler ein
    if (i === 0) {
      // Paket CO: der Schwellen-/Grenzwächter trägt das Siegel des geprüften Pfades vor der Brust (eigenes Overlay, 32x32)
      this.siegel = null;
      // Seb 17.12. (Boss-Video): das Siegel schwebte bei jedem Wächter als rundes Icon vor dem Kopf und wirkte wie ein Fehler → aus.
      if (SIEGEL_VOR_WAECHTERN && enc.waechter && this.textures.exists('hg_siegel') && HG_PATHS.includes(enc.pathway)) {
        this.siegel = this.add.image(e.x, e.y, 'hg_siegel', HG_PATHS.indexOf(enc.pathway)).setDepth(11).setScale(0.75);
        this.siegelOffset = -Math.round(e.displayHeight * 0.55);
      }
      this.buildStageExtras();
    }
    e.shadow = this.add.ellipse(x, y, 50, 10, 0x000000, 0.35).setDepth(e.depth - 1);
    if (enc.occult) {
      e.aura = this.add.image(x, y - 44, 'glow').setScale(2.5).setTint(0x6fe0d0).setAlpha(0.25).setDepth(8);
      e.aura.setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({ targets: e.aura, alpha: 0.4, duration: 900, yoyo: true, repeat: -1 });
    }
    // Gruppen: Gegner anklicken bzw. antippen wählt das Ziel
    if (this.combat.group) e.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.pickTarget(i));
    return e;
  }

  /** Kampfblätter von Spieler n: Ritualfigur, Kreaturform oder Ermittler. Ergebnis { sheets, formPid }. */
  playerSheetsFor(n) {
    // Paket AH: Spieler 2 kämpft mit seiner eigenen Figur, sonst getönt mit dem Ermittler-Sheet
    const look = n === 2 ? this.state.p2Look?.() : null;
    // Paket CO: wer seine Kreaturform trägt, kämpft mit ihrem 96er-Blatt (hg_battle_<pfad>), ohne eigene Posen-Sheets
    const formPid = this.state.withPlayer?.(n, () => (this.state.formActive?.() ? this.state.pathway?.id : null), { quiet: true });
    const formSeq = formPid && this.state.withPlayer?.(n, () => this.state.pathway?.seq, { quiet: true });
    const formSheet = formStageKeys(formPid, formSeq, 'battle').find((k) => this.textures.exists(k)) ?? null; // Seq 3/2 gewachsen, Seq 1 still
    // Codex DN/DO: in der Maskenprüfung kämpft der Zivilist, beim Schlüssel der Schatten (eigene 6x9-Blätter je Figur)
    const ritualSheet = ritualBattleSheet(ritualLook(this.state, this.combat, n), n === 2 ? look ?? 'p2a' : 'player');
    const sheets = ritualSheet && this.textures.exists(ritualSheet) ? { base: ritualSheet, skills: ritualSheet, weapons: ritualSheet, own: true, ritual: true }
      : formSheet ? { base: formSheet, skills: formSheet, weapons: formSheet, own: true, form: true }
      : look && this.textures.exists(`${look}_battle`) ? { ...battleSheetsOf(look), own: true } : battleSheetsOf(null);
    return { sheets, formPid };
  }

  /**
   * Gestalt mitten im Kampf angenommen oder abgefallen (core/CombatGestalt.js): Figur von Spieler n auf das passende Blatt
   * umstellen, mit kurzem Aufblitzen. Ohne ladbares Blatt bleibt die Figur, wie sie ist.
   */
  refreshPlayerLook(n) {
    const spr = this.players?.[n];
    if (!spr) return;
    const { sheets, formPid } = this.playerSheetsFor(n);
    if (!this.textures.exists(sheets.base) || sheets.base === spr.sheets?.base) return;
    for (const k of ['formGlow', 'formHalo']) { spr[k]?.destroy(); spr[k] = null; }
    spr.formAnker = null;
    spr.sheets = sheets;
    spr.anims?.stop();
    spr.setTexture(sheets.base, 0).setScale(KAMPF_SKALA);
    spr.baseTint = this.combat.rules?.shadow && !sheets.ritual ? 0x2a2238 : n === 2 && !sheets.own ? P2_TINT : null;
    if (spr.baseTint) spr.setTint(spr.baseTint); else spr.clearTint();
    if (!spr.downed) this.idle(spr);
    if (sheets.form) this.formGlow(spr, formPid);
    if (this.textures.exists('glow')) {
      const blitz = this.add.image(spr.x, spr.y - 40, 'glow').setScale(2.4).setAlpha(0.8).setDepth(spr.depth + 0.2);
      blitz.setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({ targets: blitz, alpha: 0, scale: 4, duration: 500, onComplete: () => blitz.destroy() });
    }
  }

  /**
   * Gestalt Seq 3/2: das Brustzeichen glüht im Takt und wandert mit dem Körper (Ankerpunkte je Bild aus
   * tools/art/claude_code/gestalt_zusaetze.py); die Engelsform (Seq 2) trägt dazu einen langsam atmenden Schein hinter sich.
   */
  formGlow(spr, pid) {
    const anker = GESTALT_ANKER[spr.sheets.base];
    const engel = spr.sheets.base.endsWith('_s2');
    if ((!anker && !engel) || !this.textures.exists('glow')) return;
    const col = (PFAD_STIL[pid] ?? PFAD_STIL.grund).col;
    if (anker) { // Codex EK: neu gezeichnete Engel leuchten selbst, nur der Schein dahinter bleibt
      spr.formGlow = this.add.image(spr.x, spr.y, 'glow').setScale(0.55).setTint(col).setAlpha(0).setDepth(spr.depth + 0.1);
      spr.formGlow.setBlendMode(Phaser.BlendModes.ADD);
    }
    if (engel) {
      spr.formHalo = this.add.image(spr.x, spr.y, 'glow').setScale(3.4, 2.8).setTint(col).setAlpha(0).setDepth(spr.depth - 0.5);
      spr.formHalo.setBlendMode(Phaser.BlendModes.ADD);
    }
    spr.formAnker = anker ?? [];
  }

  /** Glühen der Gestalt nachführen (je Bild aus update()). */
  updateFormGlow(spr, t) {
    if (!spr?.formAnker) return;
    const frame = spr.texture.key === spr.sheets.base ? Number(spr.frame.name) : 0;
    const a = spr.formAnker[frame] ?? null;
    const dir = spr.flipX ? -1 : 1;
    const vis = spr.visible && spr.alpha > 0.05;
    if (spr.formGlow) {
      spr.formGlow.setVisible(vis && !!a);
      if (a) {
        const puls = 0.5 + 0.5 * Math.sin(t / 260);
        spr.formGlow.setPosition(spr.x + (a[0] - 48) * spr.scaleX * dir, spr.y - (96 - a[1]) * spr.scaleY)
          .setAlpha((0.22 + 0.28 * puls) * spr.alpha).setScale(0.5 + 0.12 * puls);
      }
    }
    if (spr.formHalo) {
      const atem = 0.5 + 0.5 * Math.sin(t / 900);
      spr.formHalo.setVisible(vis && !spr.downed).setPosition(spr.x, spr.y - 56 * spr.scaleY)
        .setAlpha((0.1 + 0.08 * atem) * spr.alpha).setScale(3.2 + 0.3 * atem, 2.6 + 0.25 * atem);
    }
  }

  /** Aufladeschlag: pulsierendes rotes Glühen um den Gegner, solange er auflädt. */
  chargeAura(e, on) {
    if (!e) return;
    if (e.chargeGlow) { this.tweens.killTweensOf(e.chargeGlow); e.chargeGlow.destroy(); e.chargeGlow = null; }
    if (!on || e.downed || !this.textures.exists('glow')) return;
    const g = this.add.image(e.homeX, e.homeY - 40, 'glow').setScale(3.2).setTint(0xff3020).setAlpha(0.3).setDepth(e.depth - 0.5);
    g.setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({ targets: g, alpha: 0.65, scale: 3.8, duration: 420, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    e.chargeGlow = g;
  }

  /** Ein Gegner der Gruppe fällt (letzter Sieg: über(); vorher mitten im Kampf). */
  foeDown(e) {
    if (!e || e.downed) return;
    e.downed = true;
    this.chargeAura(e, false);
    e.disableInteractive?.();
    const f = this.combat.foes[e.foeIndex];
    const human = e.foeSheet ? !FADING_SHEETS.includes(e.foeSheet) : f.enc.sprite.startsWith('npc:');
    this.sfx(combatSound('defeated', { id: f.id, sheet: e.foeSheet ?? f.enc.sprite, human }));
    const fade = [e.shadow, e.aura].filter(Boolean);
    if (playBattleAnim(e, 'defeated', null, e.foeSheet ?? e.texture.key)) { if (!human || this.combat.outcome !== 'won') this.tweens.add({ targets: [e, ...fade], alpha: 0, delay: 900, duration: 700 }); }
    else this.tweens.add({ targets: [e, ...fade], alpha: 0, y: '+=10', duration: 700 });
    if (!this.combat.outcome) this.float('Besiegt!', e.foeIndex, 'good');
  }

  /** BS: Kuppel-Overlay, Bodenstreifen, Sternen-HUD und Koop-Marken für Begegnungen mit eigener Bühne (ENCOUNTER_STAGE). */
  buildStageExtras() {
    const st = ENCOUNTER_STAGE[this.encounterId];
    this.stars = null;
    if (!st) return;
    if (st.dome && this.textures.exists(st.dome[0])) {
      const dome = this.add.sprite(0, -STAGE_LIFT, st.dome[0], 0).setOrigin(0).setDepth(5).setAlpha(0.9);
      playBattleAnim(dome, st.dome[1], null, st.dome[0]);
    }
    if (st.ground && this.textures.exists(st.ground)) this.add.image(0, VIEW_H - STAGE_LIFT, st.ground).setOrigin(0, 1).setDepth(12);
    if (st.hud && this.textures.exists(st.hud) && this.textures.exists('starling2_sterne')) {
      const H = STARLING2_HUD;
      // Die Leiste liegt auf dem Boden zwischen den Kämpfern, wo weder Meldung noch Gegnerkarte sie verdecken
      const x0 = Math.round(VIEW_W / 2 - H.bar[2] / 2);
      const y0 = GROUND_Y - 46;
      this.add.image(x0, y0, st.hud).setOrigin(0).setCrop(...H.bar).setDepth(60).setAlpha(0.9);
      this.stars = H.sockets.map(([sx, sy, sw], i) => {
        const star = this.add.sprite(x0 + sx + sw / 2, y0 + sy + 2, 'starling2_sterne', i).setDepth(61).setAlpha(0);
        return star;
      });
      this.starRound = 0;
      this.updateStars();
    }
    if (st.koop && this.combat.duo && this.textures.exists(st.koop)) {
      for (const n of Object.keys(this.players).map(Number)) {
        const p = this.players[n];
        const mark = this.add.image(p.homeX, p.homeY - 70, st.koop, n === 2 ? 1 : 0).setDepth(12).setScale(0.5).setAlpha(0.85);
        this.tweens.add({ targets: mark, y: p.homeY - 74, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      }
    }
  }

  /** Ein Stern je Kampfrunde leuchtet auf: Starling sammelt die acht Fälle in sich, je länger der Kampf dauert. */
  updateStars() {
    if (!this.stars) return;
    const lit = Math.min(this.stars.length, this.combat.round);
    this.starRound = this.combat.round;
    this.stars.forEach((star, i) => {
      if (i >= lit || star.lit) return;
      star.lit = true;
      this.sfx('starling_stern', { variant: i + 1 }); // CM: acht Sterne, tonal gestuft D4 bis D5
      this.tweens.add({ targets: star, alpha: 1, scale: { from: 1.6, to: 1 }, duration: 400, ease: 'Back.out' });
    });
  }

  /** Kampfanimation abspielen, danach zurück in die Idle-Schleife. Ohne Kampf-Sheet: nichts. */
  anim(sprite, name, back = true) {
    const ok = playBattleAnim(sprite, name, back ? () => this.idle(sprite) : null, this.baseSheet(sprite));
    if (ok && sprite.foeSheet) this.gegnerFx(sprite, name);
    return ok;
  }

  /**
   * Seb 15.12.: Boss-Effekte dürfen über die Figurenzelle hinausgehen. Eigene Effekt-Ebene (Codex `kampfEffekte`)
   * läuft Bild für Bild mit der Körperreihe mit, an derselben Fußlinie, und verschwindet danach.
   */
  gegnerFx(sprite, name) {
    const reihe = gegnerFxReihe(sprite.foeSheet, name);
    const fx = GEGNER_KAMPF_FX[sprite.foeSheet];
    if (!reihe || !this.textures.exists(fx.key)) return;
    sprite.fxEbene?.destroy();
    const z = sprite.frame.realWidth ?? sprite.width;
    const Z = this.textures.get(fx.key).get(0).realWidth;
    const ox = (fx.versatz[0] + z * sprite.originX) / Z;
    const oy = (fx.versatz[1] + z * sprite.originY) / Z;
    const e = this.add.sprite(sprite.x, sprite.y, fx.key, 0).setOrigin(ox, oy).setScale(sprite.scaleX, sprite.scaleY)
      .setFlipX(sprite.flipX).setDepth(sprite.depth + 0.3);
    sprite.fxEbene = e;
    e.on('animationupdate', () => e.setPosition(sprite.x, sprite.y)); // folgt dem Ausfallschritt der Figur
    const weg = () => { if (sprite.fxEbene === e) sprite.fxEbene = null; e.destroy(); };
    if (!playBattleAnim(e, reihe, weg)) weg();
  }

  idle(sprite) {
    if (sprite.downed) return; // wer K.o. ist, bleibt liegen
    if (this.phase !== 'over' || !this.combat.outcome) playBattleAnim(sprite, 'idle', null, this.baseSheet(sprite));
  }

  /** Grund-Sheet einer Figur (Zusatz-Sheets wie Waffen oder Zauber kehren hierher zurück). */
  baseSheet(sprite) {
    if (Object.values(this.players ?? {}).includes(sprite)) return this.sheetsOf(sprite).base;
    return sprite.foeSheet ?? sprite.texture.key;
  }

  /**
   * Paket AI: ein Kampfspruch zu zweit, als Sprechblase über dem Sprecher. Nur stehende Spieler sprechen,
   * vier Sekunden Pause dazwischen (force: wichtige Anlässe wie K.o. oder Sieg gehen vor).
   */
  bark(event, speaker = null, force = false) {
    const c = this.combat;
    if (!c.duo) return;
    const now = this.time.now;
    if (!force && now - (this.barkAt ?? -Infinity) < 4000) return;
    const standing = c.standing();
    const n = speaker && standing.includes(speaker) ? speaker : standing[Math.floor(Math.random() * standing.length)];
    const spr = this.players?.[n];
    if (!spr) return;
    const text = koopBark(this.state, event, n, this.lastBark);
    if (!text) return;
    this.barkAt = now;
    this.lastBark = text;
    this.barkBubble?.destroy();
    const b = speechBubble(this, text, { x: spr.homeX ?? spr.x, y: (spr.homeY ?? spr.y) - 40 }, this.cameras.main.worldView).setDepth(95);
    this.barkBubble = b;
    this.tweens.add({ targets: b, alpha: 0.95, duration: 150 });
    this.tweens.add({ targets: b, alpha: 0, delay: lesedauer(2400), duration: 300, onComplete: () => b.destroy() });
  }

  /** Kampf-Sheets eines Spieler-Sprites (Paket AH). */
  sheetsOf(sprite) {
    return sprite?.sheets ?? battleSheetsOf(null);
  }

  /**
   * Seq 4 (Echo): taub gibt es keinen Ring und keinen Klang. Stattdessen fliegt eine stumme Schallwelle vom Gegner zum Spieler
   * und trifft genau im Moment des Einschlags (gleiche Vorlaufzeit und Kurve wie der Ring). p: 0 beim Gegner, 1 am Spieler.
   */
  drawSchallwelle(g, target, p, near, gast = false) {
    const from = this.enemyCenter();
    const x = from.x + (target.x - from.x) * p;
    const y = from.y + (target.y - from.y) * p;
    const color = near ? 0xffffff : 0x9fd8ff;
    for (let i = 0; i < 3; i++) {
      const r = 10 + i * 7 + (1 - p) * 8;
      g.lineStyle(near || gast ? 3 : 2, color, (0.95 - i * 0.25) * (0.4 + 0.6 * p));
      g.beginPath();
      g.arc(x + i * 6, y, r, Math.PI * 0.7, Math.PI * 1.3); // nach links offen: die Welle läuft auf den Spieler zu
      g.strokePath();
    }
  }

  playerCenter(n = null) {
    const p = n ? this.players?.[n] ?? this.player : this.player;
    return { x: p?.homeX ?? PLAYER_X, y: (p?.homeY ?? GROUND_Y + 14) - 44 };
  }

  /** Spieler n rückt in den Mittelpunkt: Animationen, Ringe und Zahlen gelten ihm. */
  focusPlayer(n) {
    this.player = this.players[n] ?? this.players[1];
    this.ui.combatRefresh();
  }

  /** Kurzer Name für Meldungen zu zweit. */
  who(n) {
    return this.combat.duo ? `Spieler ${n}` : 'Du';
  }

  /** Mitte eines Gegners (i: Platz in der Gruppe, sonst der aktuelle). */
  enemyCenter(i = null) {
    const e = i === null ? this.enemy : this.enemies?.[i];
    return { x: e?.homeX ?? ENEMY_X, y: (e?.homeY ?? GROUND_Y + 14) - 44 };
  }

  /** who: 'enemy' (aktueller Gegner), eine Zahl (Gegner dieses Platzes) oder sonst der Spieler im Mittelpunkt. */
  float(text, who, cls = '') {
    if (who === 'enemy' || typeof who === 'number') {
      const p = this.enemyCenter(typeof who === 'number' ? who : null);
      this.ui.combatFloat(text, (p.x / VIEW_W) * 100, ((p.y - 30) / VIEW_H) * 100, cls);
      return;
    }
    // Zahlen stehen direkt über dem Kopf der getroffenen Figur; zu zweit mit Namensschild
    const spr = this.player;
    const x = spr?.homeX ?? PLAYER_X;
    const top = (spr?.homeY ?? GROUND_Y + 14) - (spr?.displayHeight || 72) - 6;
    const n = Number(Object.keys(this.players ?? {}).find((k) => this.players[k] === spr)) || 1;
    this.ui.combatFloat(text, (x / VIEW_W) * 100, (top / VIEW_H) * 100, cls, this.combat.duo ? n : null);
  }

  flash(target) {
    if (this.phase !== 'over' && !target.downed) this.anim(target, 'hurt');
    target.setTintFill(0xffffff);
    // Fund 17.12. (Boss-Video, Schmugglerkönigin): bei großen, starren Blättern sah man vom Treffer fast nichts.
    // Kurzes Zurückzucken vom Angreifer weg, danach wieder genau auf dem Platz (nur wenn die Figur gerade steht).
    if (!target.downed && target.homeX !== undefined && !this.tweens.isTweening(target)) {
      const weg = target.homeX >= VIEW_W / 2 ? 1 : -1;
      this.tweens.add({ targets: target, x: target.homeX + weg * 4, duration: 50, yoyo: true, repeat: 1, ease: 'Sine.out', onComplete: () => { target.x = target.homeX; } });
    }
    this.time.delayedCall(80, () => {
      if (target.foeTint !== undefined && target.foeTint !== null) target.setTint(target.foeTint);
      else if (target.baseTint) target.setTint(target.baseTint);
      else target.clearTint();
    });
  }

  /**
   * Pfad-Fähigkeit eines Pfadgänger-Gegners sichtbar machen: Name in Pfadfarbe über dem Gegner,
   * kurzes Aufglühen der Figur und ein Ring, der sich ausbreitet.
   */
  pfadFx(name, onPlayer = false) {
    this.foeSkillFx(this.combat.enemy?.beyonder, name, onPlayer);
    const hex = '#c8b0e8'; // ohne Pfadfarbe: welcher Pfad, erfährt man nur im Gespräch
    const col = Number.parseInt(hex.slice(1), 16);
    const p = this.enemyCenter();
    this.ui.combatFloat(name, (p.x / VIEW_W) * 100, ((p.y - 62) / VIEW_H) * 100, 'pfad', null, hex);
    const e = this.enemy;
    if (e && !e.downed) {
      e.setTint(col);
      this.time.delayedCall(420, () => {
        if (e.foeTint !== undefined && e.foeTint !== null) e.setTint(e.foeTint);
        else if (e.baseTint) e.setTint(e.baseTint);
        else e.clearTint();
      });
    }
    const ring = this.add.graphics().setDepth(49);
    const fx = { r: 10, a: 0.9 };
    this.tweens.add({
      targets: fx, r: 70, a: 0, duration: 520, ease: 'Sine.out',
      onUpdate: () => { ring.clear(); ring.lineStyle(3, col, fx.a).strokeCircle(p.x, p.y, fx.r); },
      onComplete: () => ring.destroy(),
    });
  }

  /**
   * Pfadgänger-Gegner: neutrale Signatur seiner Fertigkeit (Geschoss bzw. Schutz), ohne Pfadfarbe und ohne
   * den Pfad-Streifen, damit man den Pfad weiterhin nur im Gespräch erfährt.
   */
  foeSkillFx(b, name, onPlayer) {
    const seq = this.state.content.pathways?.[b?.pid]?.seqs?.[b?.seq];
    if (!seq || !this.skillArt) return;
    const def = [seq.skill, seq.skill2, seq.skill3].find((sk) => sk?.name === name);
    if (!def) return;
    const targets = onPlayer ? (onPlayer === 'all' && this.combat.duo ? Object.keys(this.players ?? {}).map((n) => this.playerCenter(Number(n))) : [this.playerCenter()]) : [];
    this.skillArt.play({ pid: 'grund', def: onPlayer ? { ...def, hits: def.hits || 1 } : { ...def, hits: 0 }, from: this.enemyCenter(), targets });
  }

  // --- Zeichnen & Timing ---------------------------------------------------------

  /** Gruppen: gefallene Gegner abräumen, Zielmarke (Gold) im Menü und Takt, Angreifermarke (Rot) im Gegnerzug. */
  drawFoeMarks(g) {
    const c = this.combat;
    this.enemies.forEach((e, i) => {
      if (c.foes[i].enemy.hp <= 0 && !e.downed && this.phase !== 'over') this.foeDown(e);
      e.shadow?.setPosition(e.x, e.homeY);
    });
    const mark = this.phase === 'menu' || this.phase === 'qte' ? [c.aim, 0xffd890] : this.phase === 'enemy' ? [c.fi, 0xe05050] : null;
    const e = mark && this.enemies[mark[0]];
    if (!e || e.downed) return;
    const top = e.homeY - 88 + Math.sin(this.time.now * 0.008) * 2; // über dem Kopf (Sheets haben viel Leerraum, darum fest)
    g.fillStyle(0x000000, 0.6).fillTriangle(e.homeX - 6, top - 7, e.homeX + 6, top - 7, e.homeX, top + 1);
    g.fillStyle(mark[1], 1).fillTriangle(e.homeX - 4, top - 6, e.homeX + 4, top - 6, e.homeX, top - 1);
    // Farbhilfe: Angreifer zusätzlich mit Ausrufezeichen über dem Pfeil (Ziel = nur Pfeil), nicht nur Rot gegen Gelb
    if (farbhilfe() && this.phase === 'enemy') {
      g.fillStyle(0x000000, 0.7).fillRect(e.homeX - 2, top - 19, 4, 11);
      g.fillStyle(0xffffff, 1).fillRect(e.homeX - 1, top - 18, 2, 6).fillRect(e.homeX - 1, top - 10, 2, 2);
    }
  }

  /**
   * Farbhilfe: Abwehrring mit Formen statt nur Farbe. Fern = einfacher dünner Ring, im Abwehrfenster = Doppelring
   * mit vier Kerben, nicht parierbar = gestrichelt (Ausweichen!).
   */
  drawRingCvd(g, c, r, near, unparryable, gast = false) {
    const col = near ? 0xffffff : 0xffd890;
    const lw = near || gast ? 3 : 2;
    if (unparryable) {
      const n = 16;
      g.lineStyle(lw, col, 0.95);
      for (let i = 0; i < n; i += 2) {
        g.beginPath();
        g.arc(c.x, c.y, r, (i / n) * Math.PI * 2, ((i + 1) / n) * Math.PI * 2);
        g.strokePath();
      }
    } else g.lineStyle(lw, col, 0.95).strokeCircle(c.x, c.y, r);
    if (near) {
      g.lineStyle(1, 0x000000, 0.9).strokeCircle(c.x, c.y, r + 3);
      g.lineStyle(1, col, 0.95).strokeCircle(c.x, c.y, r + 4);
      g.fillStyle(col, 1);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.fillRect(c.x + dx * (r + 6) - 1.5, c.y + dy * (r + 6) - 1.5, 3, 3);
    }
  }

  /** Farbhilfe: Taktleiste mit Kanten (gut/präzise) und gestreiftem Meisterkern statt nur Farbstufen. */
  drawQteCvd(g, z) {
    const { x, y, w, h } = BAR;
    const tick = (u, len) => { g.fillStyle(0x000000, 1).fillRect(x + u * w - 1, y - len, 2, h + len * 2); g.fillStyle(0xffffff, 1).fillRect(x + u * w - 0.5, y - len, 1, h + len * 2); };
    tick(z.center - z.good, 1);
    tick(z.center + z.good, 1);
    tick(z.center - z.perfect, 3);
    tick(z.center + z.perfect, 3);
    if (z.meister) {
      const x0 = x + (z.center - z.meister) * w;
      const mw = Math.max(2, z.meister * 2 * w);
      g.fillStyle(0x000000, 1).fillRect(x0, y, mw, h);
      g.fillStyle(0xffffff, 1);
      for (let yy = 0; yy < h; yy += 2) g.fillRect(x0, y + yy, mw, 1);
    }
  }
}
