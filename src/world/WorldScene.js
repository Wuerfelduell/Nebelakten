import { GESTEN_TAKT } from '../data/einwohnerGesten.js';
import { ladeAttach, ladeFertig } from '../ui/Ladebildschirm.js';
import { HalbgottRitual } from './HalbgottRitual.js';
import Phaser from 'phaser';
import { onZugang } from '../core/Zugang.js';
import { WetterFx } from './WetterFx.js';
import { WetterBoden } from './WetterBoden.js';
import { UnruheSpurenFx } from './UnruheSpurenFx.js';
import { OverlayFx, UNTER_TAGE } from './OverlayFx.js';
import { fxStartprobe, onFxStufe, lichtStufe, onLichtStufe } from '../core/Grafik.js';
import { createTextures } from './textures.js';
import { Lighting, DEPTH } from './Lighting.js';
import { lichtLage, ZAUBER_LICHT } from './lichtPlan.js';
import { WexmoorLife, preloadWexmoorLife } from './WexmoorLife.js';
import { VarrowmouthLife } from './VarrowmouthLife.js';
import { GearOverlay, preloadGear } from './GearOverlay.js';
import { Feste, preloadFeste } from './Feste.js';
import { DunscarLife, preloadDunscarLife } from './DunscarLife.js';
import { DunscarPassanten } from './DunscarPassanten.js';
import { KettlegateLife, preloadKettlegateLife } from './KettlegateLife.js';
import { KoopLife } from './Koop.js';
import { SektenLife } from './SektenLife.js';
import { preloadSprites, skinKeyOf } from './assets.js';
import { Roamers } from './Roamers.js';
import { installWeltGimmicks, applyGimmick } from './WeltGimmicks.js';
import { Critters } from './Critters.js';
import { Patrols } from './Patrols.js';
import { isOutdoorMap } from './assets.js';
import { p2View } from '../core/Split.js';
import { BeyonderAuras } from './BeyonderAura.js';
import { nachladenAn, inLoader } from './Nachladen.js';
import { VIEW_W, VIEW_H, DIRS, P2_TINT, PLAYER_SPEED, OVERLOAD_SPEED, LEASH_X, LEASH_Y } from './weltKonstanten.js';
import { gefahrRand } from './weltMacht.js';
import { WorldSceneKlang } from './WorldSceneKlang.js';
import { WorldSceneAufbau } from './WorldSceneAufbau.js';
import { WorldSceneSpieler } from './WorldSceneSpieler.js';
import { WorldSceneSicht } from './WorldSceneSicht.js';
import { WorldSceneMacht } from './WorldSceneMacht.js';
import { WorldSceneAktion } from './WorldSceneAktion.js';
import { mixin } from '../core/mixin.js';
import { ptMischung } from './PtMischung.js';
export { VIEW_W, VIEW_H, PLAYER_PALETTE } from './weltKonstanten.js';
export { tileIndexFor } from './weltThemen.js';
export { MACHT, gefahrRand, machtOf } from './weltMacht.js';

export class WorldScene extends Phaser.Scene {
  /** Kapitel 4: 'world2' ist die rechte Hälfte des Splitscreens in Calderwick, dort läuft Spieler 2 auf seiner eigenen Karte. */
  constructor(key = 'world') {
    super(key);
    this.splitRole = key === 'world2' ? 2 : 1;
    this.fxProbe = this.splitRole === 1 ? fxStartprobe(() => this.ui.toast('Die Bildrate ist niedrig. Die Wettereffekte stehen jetzt auf „Sparsam“. Du kannst sie in den Optionen ändern.', 'info')) : null;
  }

  preload() {
    this.registry.get('boot')?.attach(this.load); // Ladebildschirm beim ersten Start: Fortschritt anzeigen
    ladeAttach(this.load); // Ladebild beim Stadtwechsel/Spielstand: Fortschritt, weg sobald die Welt steht
    this.events.once(Phaser.Scenes.Events.CREATE, () => ladeFertig());
    preloadSprites(this);
    preloadWexmoorLife(this); // Paket AE
    preloadGear(this, this.registry.get('state')); // Paket BU: sichtbare Ausrüstung
    preloadFeste(this); // Paket BV: Jahreszeiten und Feste
    preloadDunscarLife(this); // Paket BA/BD
    preloadKettlegateLife(this); // Paket CN
    // Klänge lädt nach dem Start ein eigener Hintergrund-Loader (main.js, nachladeStart); ohne Nachladen wie früher hier
    if (!nachladenAn()) this.registry.get('audio')?.preload(this);
    this.streunerBilder();
  }

  /** Kampfblätter der Streuner dieser Karte (laufen verkleinert über die Karte) gleich mitladen statt im Hintergrund (world/Nachladen.js). */
  streunerBilder() {
    const st = this.registry.get('state');
    const mapId = st && this.splitRole === 2 ? p2View(st).map : st?.map;
    const map = st?.content?.maps?.[mapId];
    const encs = st?.content?.encounters ?? {};
    const keys = (map?.roamers ?? []).flatMap((d) => [encs[d.encounter]?.sheet, encs[`${d.encounter}_elite`]?.sheet]).filter(Boolean);
    if (keys.length) inLoader(this, keys);
  }

  /** Vorgemerkten Kampf nach dem Laden starten, sobald die Oberfläche frei ist (höchstens ~30 s warten). */
  vorgemerkterKampf(versuch) {
    this.time.delayedCall(800, () => {
      const id = this.realState.pendingCombat;
      if (!id || this.leaving || !this.sys.isActive()) return;
      if (this.uiBase.modal) { if (versuch < 40) this.vorgemerkterKampf(versuch + 1); return; } // Ui.close startet ihn sonst selbst
      const by = this.realState.combatBy ?? 1;
      const szene = by === 2 && this.split ? this.scene.get('world2') : this;
      if (!szene?.scene.isActive(szene.combatKey)) szene?.startCombat(id);
    });
  }

  create() {
    this.realState = this.registry.get('state');
    // Splitscreen (core/Split.js): die rechte Welt sieht den Spielstand dauerhaft als Spieler 2
    this.state = this.splitRole === 2 ? p2View(this.realState) : this.realState;
    this.split = !!this.realState.splitOn;
    this.uiBase = this.registry.get('ui');
    // Splitscreen: jede Hälfte hat ihre eigene Fensterebene (Ui.half), Kampf je Hälfte in 'combat' bzw. 'combat2'
    this.ui = this.split ? this.uiBase.half(this.splitRole) : this.uiBase;
    this.combatKey = this.split && this.splitRole === 2 ? 'combat2' : 'combat';
    // Geladen mit vorgemerktem Kampf (Seq-4-Wächter, core/Seq4.js seq4WaechterFortsetzen): beginnt, sobald kein Fenster offen ist
    if (this.splitRole === 1) this.vorgemerkterKampf(0);
    const hausGedanke = this.state.hausBetreten?.(this.state.map); // Codex DG: Gast, Trophäen, Heimkehrgedanke
    if (hausGedanke) this.time.delayedCall(600, () => this.state.emit('notice', hausGedanke));
    // Rivale auf dem eigenen Pfad (core/Rivale.js): ab Wexmoor manchmal auf der Straße oder auf einem Treffen
    const rivale = this.splitRole === 2 ? null : this.state.rivaleBegegnung?.(this.state.map);
    if (rivale) this.time.delayedCall(900, () => { if (!this.ui.isBlocking() && !this.scene.isActive('combat') && !this.leaving) this.ui.openRivale?.(rivale.nr, rivale.treffen); });
    this.mapDef = this.state.content.maps[this.state.map];
    this.interactables = [];
    this.conditional = []; // Objekte mit visible_if
    this.visitRolls = {}; // CN: Zufallsereignisse werden je Kartenbesuch einmal gewürfelt
    this.lamps = []; // Laternen, die per Bedingung an- oder ausgehen
    this.flackerLampen = []; // Codex IJ-2: flackernde Laternen (Wind je Wetter)
    this.hidden = []; // nur in der Geistsicht sichtbar
    this.cleanups = [];
    this.coverRects = []; // Sichtschutz vor Grauspähern (Deko mit cover)
    this.leaving = false;
    this.kampfStartet = false;
    this.focus = null;
    this.pending = null;
    this.playerBusy = false;
    this.p2 = null; // Sprite von Spieler 2 (lokaler Koop)
    this.p2Facing = 'down';
    this.focus2 = null;
    this.pending2 = null;
    this.aura = null;
    this.auras = {};
    this.machtLichter = {};
    this.narben = {};
    this.machtStand = {};
    this.cracks = null;

    createTextures(this);
    this.freshVisit = !this.state.position; // Reise oder Start (kein geladener Stand): zählt als echter Kartenbesuch (BQ)
    this.buildMap();
    const amb = this.mapDef.ambient ?? {};
    this.lighting = new Lighting(this, { width: VIEW_W, height: VIEW_H });
    // Kartendunkel bei Nacht; Karten mit `day` haben ein eigenes Tagesdunkel (Dunscar: Kalkstadt im Tageslicht).
    // Dazwischen, mit Dämmerung und Wetter, rechnet world/lichtPlan.js (updateLicht).
    this.baseNight = amb.night ?? 0.88;
    this.baseDay = amb.day;
    this.baseNightSekten = undefined; // Szenen werden bei Reisen neu gestartet, behalten aber ihre Felder: sonst nähme SektenLife das Dunkel der ersten Karte mit
    this.blockers = this.physics.add.staticGroup();
    this.critters = new Critters(this);
    this.buildLamps();
    this.buildWindows();
    this.buildObjects();
    ptMischung(this); // Paket PT: alte und neue Requisiten gemischt (Seb 21.12.)
    this.startAmbience();
    this.beyAuras = new BeyonderAuras(this); // Geistsicht: Aura um alle Pfadgänger (Figuren und Gegner)
    this.buildNpcs();
    this.buildPlayer();
    this.roamers = new Roamers(this);
    this.roamers.build();
    this.roamers.buildCaches();
    this.patrols = new Patrols(this);
    this.patrols.build();
    installWeltGimmicks(this); // Welt-Fähigkeiten ab Seq 4: eigene Kniffe auf der Karte
    this.buildAtmosphere(amb);
    this.buildWeather();
    this.gearOverlay = new GearOverlay(this); // Paket BU: Hut, Mantel, Waffe, Amulett über der Figur
    this.wexLife = new WexmoorLife(this); // Paket AE: Nieselregen, Nebelbänke und Tiere in Wexmoor
    this.wexLife.build();
    this.dsLife = new DunscarLife(this); // Paket BA/BD: Kalkstaub, Nachtnebel, Krähen, Ziegen, Motten in Dunscar
    this.dsLife.build();
    this.passanten = new DunscarPassanten(this); // Dunscar: Leute auf den Straßen, Tagesablauf, Gemurmel, Straßenereignisse
    this.passanten.build();
    this.kgLife = new KettlegateLife(this); // Paket CN: Nebel, Niesel, Rußschnee, Tauben, Katzen, Stände und Nachtfenster in Kettlegate
    this.kgLife.build();
    this.vmLife = new VarrowmouthLife(this); // Kapitel 7: Uferlinie steigt und fällt, Schaum, Möwen, Pegelglocke vor dem Wechsel, Einwohner rufen
    this.vmLife.build();
    // Paket AI: Koop-Rätsel, Platz-Flags und Geplauder zu zweit (Platz-Flags fallen beim Kartenwechsel weg)
    this.state.syncKoop?.();
    this.koop = new KoopLife(this);
    this.sekten = new SektenLife(this); // BQ/BR: Sekten-Ereignisse, abgeworbene Figuren, Sabotage
    this.sekten.build(this.freshVisit);
    this.feste = new Feste(this); // BV: Jahreszeit draußen, Fest in der Stadt
    this.hg = this.splitRole === 2 ? null : new HalbgottRitual(this); // Seq-4-Rituale: Laternennacht, Schatten, Taubheit, Wächter des Eisens
    this.feste.build();
    this.bindInput();
    this.bindState();
    this.refreshVisibility();
    this.buildGoalMarker();
    this.wetterFx = new WetterFx(this, VIEW_W, VIEW_H); // Wetter und Nebelnacht über der Karte
    this.unruheSpuren = new UnruheSpurenFx(this); // Spuren der Unruhe (core/UnruheSpuren.js)
    this.overlayFx = new OverlayFx(this, VIEW_W, VIEW_H); // Überlagerungen: Regenschleier, Schnee, Nebelbänke, Mondlicht, Lichtkegel, Funken, Dampf, Gischt, Staub
    this.wetterBoden = new WetterBoden(this, VIEW_W, VIEW_H); // Pfützen, liegender Schnee, Fußspuren, Treibgut im Wind (core/Bodenwetter.js)
    this.cleanups.push(onFxStufe(() => this.updateWetterFx()));
    this.cleanups.push(onZugang((k) => { if (k === 'ruhe') this.updateWetterFx(); }));
    this.cleanups.push(onLichtStufe(() => this.updateLicht()));
    this.updateLicht();
    this.updateWetterFx();

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.cleanups.forEach((fn) => fn()));
    this.cameras.main.fadeIn(350, 0, 0, 0);
    this.layoutSplit();
    if (this.splitRole === 2) this.uiBase.scene2 = this;
    else this.uiBase.onSceneReady(this);
    if (this.ui !== this.uiBase) this.ui.scene = this;
  }

  /**
   * Kapitel 4: Splitscreen. Die Hauptwelt zeigt Spieler 1 links, 'world2' Spieler 2 rechts auf seiner eigenen Karte.
   * Ändert sich der Zustand (Ankunft in Calderwick zu zweit, beide Seq 3), baut sich die Hauptwelt neu auf.
   */
  layoutSplit() {
    const half = VIEW_W / 2;
    if (this.splitRole === 2) {
      this.koop = null;
      this.tap = null;
      this.cameras.main.setViewport(half, 0, half, VIEW_H);
      this.add.rectangle(0, 0, 1, VIEW_H, 0x000000, 1).setOrigin(0).setScrollFactor(0).setDepth(100000); // Trennlinie
      this.cleanups.push(this.realState.on('split', (on) => { if (!on) this.scene.stop(); }));
      return;
    }
    this.cleanups.push(this.realState.on('split', () => { if (!this.leaving) this.scene.restart(); }));
    const running = this.scene.isActive('world2') || this.scene.isPaused('world2');
    if (this.split) {
      this.cameras.main.setViewport(0, 0, half, VIEW_H);
      if (!running && this.scene.get('world2')) this.scene.launch('world2');
    } else if (running) this.scene.stop('world2');
    this.ui.setSplit?.(this.split);
  }

  /** Die andere Hälfte des Splitscreens (oder null). */
  splitOther() {
    if (!this.split) return null;
    const other = this.scene.get(this.splitRole === 2 ? 'world' : 'world2');
    return other?.sys?.isActive() || other?.sys?.isPaused() ? other : null;
  }

  /**
   * Figuren mit Dialog schauen zum Spieler, wenn er nah herankommt, und danach wieder in ihre Richtung
   * (Einwohner-Gesten, data/einwohnerGesten.js). Nicht bei festen Figuren, beim Gehen oder während eines Handlungs-Streifens.
   */
  updateNpcBlick(blocked) {
    if (blocked) return;
    const spieler = [this.player, this.p2].filter(Boolean);
    for (const it of this.interactables) {
      if (it.kind !== 'npc' || !it.active || it.def?.static || !it.sprite?.visible || it.extra?.busy) continue;
      if (it.roam?.target) { it.blickt = null; continue; }
      const spr = it.sprite;
      if (spr.texture.key !== `npc_${it.def.id}`) continue; // Sonderpose oder fremdes Blatt
      let nah = null;
      let nd = GESTEN_TAKT.npcLos;
      for (const pl of spieler) { const d = Math.hypot(pl.x - spr.x, pl.y - spr.y); if (d < nd) { nd = d; nah = pl; } }
      if (nah && (nd < GESTEN_TAKT.npcBlick || it.blickt)) {
        const dx = nah.x - spr.x;
        const dy = nah.y - spr.y;
        const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
        it.blickt = dir;
        if (spr.frame?.name !== DIRS.indexOf(dir) * 4) { spr.anims?.stop(); spr.setFrame(DIRS.indexOf(dir) * 4); }
      } else if (it.blickt) {
        it.blickt = null;
        spr.setFrame(DIRS.indexOf(it.facing) * 4);
      }
    }
  }

  // --- Spieler 2 (lokaler Koop) -----------------------------------------------------

  /** Spieler 2 erscheint neben dem Ermittler. */
  spawnP2() {
    if (this.p2) return;
    const p = this.player;
    const x = p.x + 14;
    const y = p.y + 2;
    this.p2Key = this.p2SkinKey();
    this.p2 = this.physics.add.sprite(x, y, this.p2Key, 0).setOrigin(0.5, 1);
    if (this.p2Key === 'player') this.p2.setTint(P2_TINT);
    this.p2.body.setSize(10, 6).setOffset(3, 26);
    this.p2.setCollideWorldBounds(true);
    this.p2Colliders = [this.physics.add.collider(this.p2, this.groundLayer), this.physics.add.collider(this.p2, this.blockers)];
    // Steckt er in einer Wand? Dann direkt auf den Ermittler
    if (this.groundLayer?.getTileAtWorldXY?.(x, y - 3)?.collides) this.p2.body.reset(p.x, p.y);
    this.p2Tag = this.add.text(x, y - 34, '2', { fontFamily: 'monospace', fontSize: '8px', color: '#9ab8ff', stroke: '#000', strokeThickness: 2 })
      .setOrigin(0.5, 1).setResolution(2);
    this.tweens.add({ targets: this.p2, alpha: { from: 0, to: 1 }, duration: 300 });
  }

  despawnP2() {
    if (!this.p2) return;
    this.p2Colliders?.forEach((c) => c.destroy());
    this.p2Tag?.destroy();
    this.p2.destroy();
    this.p2 = null;
    this.focus2 = null;
  }

  bindState() {
    const s = this.state;
    const refresh = () => this.refreshVisibility();
    this.cleanups.push(
      s.on('vision', () => this.time.delayedCall(0, () => this.applyVision(this.visionOn()))), // nach einem Tausch: wer hier gerade sieht (Spieler 2 per Ziffernblock 0)
      s.on('talent', (e) => { if (e.effect === 'scout') this.scoutEnemies(); else if (e.effect === 'gimmick') this.time.delayedCall(0, () => applyGimmick(this, e)); }), // erst nach withPlayer(2) zurück
      s.on('clue', (id) => {
        for (const it of this.interactables) {
          if (it.def.clue === id && it.glint) { it.glint.destroy(); it.parts = it.parts.filter((p) => p !== it.glint); it.glint = null; }
        }
        refresh();
      }),
      s.on('changed', refresh),
      s.on('conclusion', refresh),
      s.on('clock', () => { this.clockDirty = true; }), // BD: Tageswechsel erst, wenn kein Gespräch/Fenster offen ist
      s.on('gezeit', () => { this.gezeitDirty = true; }), // Kapitel 7: Gezeitenwechsel in Varrowmouth
      s.on('signal_route', (r) => this.showSignalRoute(r)), // BN: Ruflinie, Nischen, Suchzone
      s.on('signal_alarm_end', () => this.roamers?.alarmEnd()),
      s.on('signal_lock', () => this.roamers?.alarmEnd()),
      s.on('quest', refresh),
      s.on('ascend', ({ pathway, player, ascension, seq }) => { this.playDrinkFx(pathway, player, seq); if (ascension) this.playAscension(ascension, player); }),
      s.on('form', () => this.updateForm()),
      s.on('unruhe', () => this.updateCracks()),
      s.on('party', () => { if (s.hasP2() && !this.split && this.splitRole !== 2) this.spawnP2(); else this.despawnP2(); }),
    );
    this.updateCracks();
    if (this.state.formActive?.()) this.updateForm();
    // Paket G: pulsierender Rand in Gefahrengebieten
    // (Seb 2026-11-26: die Bilder aus G_01_gefahr.png saßen versetzt im Rahmen und zeigten harte Kanten mitten im Bild,
    // darum ein selbst gezeichneter Rand, der weich vom Bildschirmrand nach innen ausläuft)
    if (this.mapDef.danger) {
      const cam = this.cameras.main;
      const key = gefahrRand(this, cam.width, cam.height);
      const a = Math.min(0.9, 0.35 + 0.08 * Number(this.mapDef.danger));
      const rand = this.add.image(0, 0, key).setOrigin(0).setScrollFactor(0).setDepth(DEPTH.vision + 1).setAlpha(a);
      this.tweens.add({ targets: rand, alpha: a * 0.7, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
    // Bereits bekannte Hinweise: kein Funkeln mehr
    for (const it of this.interactables) {
      if ((it.def.clue && s.hasClue(it.def.clue)) || (it.def.done_flag && s.flags.has(it.def.done_flag))) {
        it.glint?.destroy();
        it.parts = it.parts.filter((p) => p !== it.glint);
        it.glint = null;
      }
    }
  }

  /** Dynamisches Licht: Dunkelheit, Farbe und Lichtfaktoren aus Tageszeit, Dämmerung, Wetter und Geistsicht (world/lichtPlan.js). */
  updateLicht() {
    if (!this.lighting) return;
    const outdoor = this.outdoor ?? isOutdoorMap(this.mapDef);
    this.lighting.setLage(lichtLage({
      nacht: this.baseNight, tag: this.baseDay, outdoor, unterTage: UNTER_TAGE.test(this.mapDef.id ?? ''),
      playTime: this.state.playTime ?? 0, wetter: this.state.wetter?.() ?? 'klar', nebelnacht: !!this.state.nebelnacht?.(),
      vision: !!this.visionNow, stufe: lichtStufe(),
    }));
  }

  /** Zauberlicht: eine Welt-Fähigkeit wirkt, kurz leuchtet es um die Figur in der Pfadfarbe. */
  zauberLicht(n = 1) {
    const eigen = n !== 2 || this.splitRole === 2; // Splitscreen: in der rechten Hälfte ist Spieler 2 die Hauptfigur
    const who = eigen ? this.player : this.p2;
    if (!who || !this.lighting) return;
    const st = this.realState ?? this.state;
    const pid = (eigen ? this.state.pathway?.id : st.withPlayer?.(2, () => st.pathway?.id, { quiet: true })) ?? null; // Lesen für P2 immer quiet
    const color = Number.parseInt((this.state.content.pathways?.[pid]?.color ?? '#e8d8a0').slice(1), 16);
    this.lighting.puls({ follow: who, offsetY: -12, color, radius: ZAUBER_LICHT.radius, intensity: ZAUBER_LICHT.intensity,
      glowAlpha: ZAUBER_LICHT.glowAlpha, flicker: ZAUBER_LICHT.flicker }, ZAUBER_LICHT.ms);
  }

  update(time, delta) {
    const blocked = this.ui.isBlocking() || this.leaving;
    if (this.fxProbe?.(time, !blocked && !globalThis.document?.hidden)) this.fxProbe = null;
    if (!blocked && this.splitRole !== 2) this.state.tick(delta / 1000); // im Splitscreen tickt nur die Hauptwelt // im Splitscreen tickt nur die Hauptwelt
    // Codex DL: Erfolge alle 1,5 s prüfen (die erste Prüfung trägt still nach)
    this.erfTimer = (this.erfTimer ?? 0) + delta;
    if (this.splitRole !== 2) this.state.statZeit?.(); // Statistik: Spielzeit nach Wanduhr (core/Statistik.js)
    if (this.erfTimer > 1500 && this.splitRole !== 2) {
      this.erfTimer = 0; this.state.checkPost?.(); this.state.checkErfolge?.(); this.state.checkLexikon?.();
      this.state.checkStatistik?.(); // Kapitelende: Rückblick vormerken, er kommt, sobald kein Fenster offen ist
      // Ende von Kapitel 3: nach dem Aufprall die Kapitelende-Karte (danach der Rückblick); wer vor dem Sturz neu geladen hat, stürzt jetzt
      if (!blocked && this.splitRole !== 2 && this.state.kapitelendeWartet?.()) {
        const sturz = this.state.sturzOffen?.();
        if (sturz) this.travelTo(sturz.map, sturz.spawn); else this.ui.kapitelendeZeigen?.();
      } else if (!blocked && this.state.statRueckblickOffen?.()) this.ui.showRueckblick?.();
      if (!blocked) this.state.checkPapers?.(); // Zeitungs-Echo: Ruf, Fahndung, Sequenz und Ankunft ändern sich ohne Flag-Effekt
      this.ui.checkEinstieg?.(blocked); // Einstiegstipps für neue Spieler (core/Einstiegstipps.js)
    }
    this.updateMovement(blocked);
    this.updateTier(delta);
    // Schlüssel Seq 5: die Schattengestalt ist durchscheinend
    this.playerSprites().forEach((q, i) => q.setAlpha(this.state.inShadow?.(i + 1) ? 0.4 : 1));
    const frozen = !!this.hg?.freezesWorld(); // Laternennacht: nur ihre eigenen Wesen bewegen sich
    this.unruheSpuren?.update(delta, blocked || this.leaving); // Spuren der Unruhe: Abdrücke + Witterung vor den Gegnern
    this.roamers.update(time, delta, blocked || this.leaving || frozen);
    this.beyAuras?.update(time, !!this.visionNow);
    this.patrols.update(time, delta, blocked || this.leaving || frozen);
    this.critters.update(time, delta, blocked);
    this.updateNpcRoam(delta, blocked || frozen);
    this.updateNpcExtras(delta, blocked || frozen);
    this.updateNpcBlick(blocked || frozen);
    this.wexLife?.update(delta);
    this.dsLife?.update(delta);
    this.passanten?.update(delta, blocked || frozen);
    this.kgLife?.update(delta);
    this.vmLife?.update(delta, blocked || this.leaving);
    if (this.clockDirty && !blocked) { this.applyClock(); this.refreshAmbience(); }
    if (this.gezeitDirty && !blocked && !this.leaving) this.gezeitWechsel();
    this.wetterFx?.update(delta);
    this.wetterBoden?.update(delta, this.state.playTime);
    this.overlayFx?.update(delta);
    if (!blocked && this.splitRole !== 2) this.updateRandomSounds(delta);
    if (!blocked && this.splitRole !== 2 && !this.leaving) this.checkTraining();
    this.koop?.update(delta, blocked);
    this.feste?.update(delta, blocked);
    this.hg?.update(delta, blocked || this.leaving);
    if (!blocked) this.checkLocks(delta); // BN: Schallschleusen an den Ausgängen
    this.updateFocus(blocked);
    this.checkAuto(blocked);
    this.handleKeys(blocked);
    this.lichtTakt = (this.lichtTakt ?? 0) - delta;
    if (this.lichtTakt <= 0) { this.lichtTakt = 250; this.updateLicht(); } // Dämmerung läuft über Minuten: viermal je Sekunde reicht
    this.lighting.blitz = this.wetterFx?.flash > 0 ? Math.min(1, this.wetterFx.flash / 0.25) : 0;
    this.lighting.update(time);
    this.updateGoalMarker(time);
    this.updateGossip(delta, blocked);
    const cam = this.cameras.main;
    this.fogA.setTilePosition(cam.scrollX * 0.9 + time * 0.006, cam.scrollY * 0.9 + time * 0.002);
    this.fogB.setTilePosition(cam.scrollX * 1.1 - time * 0.004, cam.scrollY * 1.1);
  }

  /** Paket AH: Sheet von Spieler 2 (gewählte Figur, ggf. verkleidet); ohne Sheet der getönte Ermittler. */
  p2SkinKey() {
    const ritual = this.ritualSkin(2);
    if (ritual) return ritual;
    const form = this.formKey(2);
    if (form) return form;
    const look = this.state.p2Look?.();
    if (!look || !this.textures.exists(look)) return 'player';
    const key = skinKeyOf(look, this.state.withPlayer(2, () => this.state.disguise?.(), { quiet: true }));
    return this.textures.exists(key) ? key : look;
  }

  /** Spieler 2: Pfeiltasten oder Gamepad (Stick/Steuerkreuz). */
  updateP2Movement(blocked) {
    const p = this.p2;
    if (!p) return;
    let vx = 0;
    let vy = 0;
    if (!blocked && !this.playerBusy && !this.p2Busy) {
      const k = this.keys;
      vx = (k.RIGHT.isDown ? 1 : 0) - (k.LEFT.isDown ? 1 : 0);
      vy = (k.DOWN.isDown ? 1 : 0) - (k.UP.isDown ? 1 : 0);
      if (!vx && !vy) [vx, vy] = this.padDir(this.padOf(2));
      [vx, vy] = this.leash(p, this.player, vx, vy);
    }
    const heavy = this.state.withPlayer(2, () => this.state.isOverloaded(), { quiet: true });
    const v = new Phaser.Math.Vector2(vx, vy).normalize().scale(PLAYER_SPEED * (heavy ? OVERLOAD_SPEED : 1) * (this.state.buffOf?.('move_speed', 2) ?? 1));
    p.setVelocity(v.x, v.y);
    const skin = this.p2Busy ? this.p2Key : this.p2SkinKey();
    if (skin !== this.p2Key) { // andere Figur gewählt oder Verkleidung gewechselt
      this.p2Key = skin;
      p.anims.stop();
      p.setTexture(skin, DIRS.indexOf(this.p2Facing) * 4);
      this.fitBody(p, skin);
      if (skin === 'player') p.setTint(P2_TINT); else p.clearTint();
    }
    if (this.p2Busy) {
      // Trinkanimation läuft
    } else if (vx || vy) {
      this.p2Facing = Math.abs(vx) > Math.abs(vy) ? (vx > 0 ? 'right' : 'left') : vy > 0 ? 'down' : 'up';
      p.anims.play(`${this.p2Key}-walk-${this.p2Facing}`, true);
      this.standSince2 = null;
    } else this.standStill(p, this.p2Key, this.p2Facing, 2);
    p.setDepth(100 + p.y);
    this.p2Tag?.setPosition(p.x, p.y - 33).setDepth(p.depth + 1);
    // Abgehängt (z. B. hinter einer Tür hängen geblieben)? Zurück zum Ermittler
    if (Math.abs(p.x - this.player.x) > LEASH_X + 40 || Math.abs(p.y - this.player.y) > LEASH_Y + 40) p.body.reset(this.player.x, this.player.y);
  }

  /** Spieler 2 benutzt etwas: Beute, Käufe und Gesprächsbelohnungen landen in seiner Tasche. */
  interactAs2(it) {
    this.ui.actor = 2;
    this.state.withPlayer(2, () => this.interact(it));
    if (!this.ui.modal) this.ui.actor = 1;
  }
}

mixin(WorldScene, WorldSceneKlang, WorldSceneAufbau, WorldSceneSpieler, WorldSceneSicht, WorldSceneMacht, WorldSceneAktion);

/** Kapitel 4: rechte Hälfte des Splitscreens (Spieler 2 auf seiner eigenen Karte). */
export class WorldScene2 extends WorldScene {
  constructor() {
    super('world2');
  }

  preload() { // die Hauptwelt hat schon alles geladen, nur die Streuner der eigenen Karte (Spieler 2) noch nicht unbedingt
    this.streunerBilder();
  }
}
