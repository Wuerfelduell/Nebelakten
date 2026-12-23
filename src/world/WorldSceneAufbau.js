// Weltszene: Karte, Lampen, Objekte, Figuren, Spieler, Wetter und Zielmarker aufbauen.
import { TILE, SOLID_KEYS, TILE_INDEX, hash2, createCharacterSheet } from './textures.js';
import { buildingFacades, facadeAtNight, VM_FLUT, WX2_TILE_ANIMS, KG_TILE_ANIMS, themeKeys, PROP_ORIGINS, playSheetAnim, DISGUISE_SHEETS, P2_LOOKS, skinKeyOf, IDLE_SKINS, idleKeyOf, HG_PATHS, MAP_WEATHER } from './assets.js';
import { tileIndexFor } from './weltThemen.js';
import { uferKey } from './uferKanten.js';
import Phaser from 'phaser';
import { dekoLicht } from './lichtPlan.js';
import { INTERACT_RANGE, DIRS, PLAYER_PALETTE, VIEW_W, VIEW_H } from './weltKonstanten.js';
import { festeSprite } from './Feste.js';
import { formStageKeys } from '../core/Pathways.js';
import { DEPTH } from './Lighting.js';
import { fxStufe } from '../core/Grafik.js';
import { aktuellesZiel, nextHop } from '../core/Guide.js';

/** Teil von WorldScene: die Methoden landen per mixin() auf WorldScene.prototype (siehe WorldScene.js). */
export class WorldSceneAufbau {
  // --- Aufbau ---------------------------------------------------------------

  buildMap() {
    const rows = this.mapDef.rows;
    this.mapW = rows[0].length * TILE;
    this.mapH = rows.length * TILE;
    // Paket BT: mehrere Fassaden je Karte, nachts die beleuchtete Variante
    const night = this.state?.isNight?.() ?? false;
    const perHouse = buildingFacades(rows, this.mapDef.facades);
    const facadeAt = (x, y) => { const f = perHouse.get(`${x},${y}`) ?? this.mapDef.facade; return f && night ? facadeAtNight(f) : f; };
    // Kapitel 7: Varrowmouth zeigt bei Flut das Flut-Blatt (Schlick und Priele stehen unter Wasser)
    this.flutBild = this.mapDef.city === 'varrowmouth' && this.state.flags.has('gezeit_flut');
    const theme = this.flutBild ? VM_FLUT(this.mapDef.tiles) : this.mapDef.tiles;
    const data = rows.map((row, y) => [...row].map((_, x) => tileIndexFor(rows, x, y, theme, facadeAt(x, y))));
    const map = this.make.tilemap({ data, tileWidth: TILE, tileHeight: TILE });
    const tileset = map.addTilesetImage('tiles', 'tiles', TILE, TILE, 0, 0);
    this.groundLayer = map.createLayer(0, tileset, 0, 0).setDepth(0);
    this.groundLayer.setCollision(SOLID_KEYS.map((k) => TILE_INDEX[k]));
    // Weiche Wasserränder: eigene Decklage, damit das Wasser darunter weiter animiert.
    const ufer = rows.map((row, y) => [...row].map((_, x) => { const k = uferKey(rows, x, y, theme); return k ? TILE_INDEX[k] ?? -1 : -1; }));
    if (ufer.some((r) => r.some((i) => i >= 0))) {
      const uMap = this.make.tilemap({ data: ufer, tileWidth: TILE, tileHeight: TILE });
      this.uferLayer = uMap.createLayer(0, uMap.addTilesetImage('tiles', 'tiles', TILE, TILE, 0, 0), 0, 0).setDepth(0);
    }
    this.physics.world.setBounds(0, 0, this.mapW, this.mapH);
    this.animateTiles();
  }

  /** Paket BT: Wasser, Geisterlicht und Lichtrisse in Wexmoor wechseln alle 260 ms zwischen vier Phasen (fx/wexmoor_v2_tileanim.png). */
  animateTiles() {
    const theme = this.mapDef.tiles;
    const spec = WX2_TILE_ANIMS[theme] ?? (theme?.startsWith('r_') || theme === 'c_bahnhof_wx' ? WX2_TILE_ANIMS.r_wexmoor : null);
    if (!spec) { this.animateKanal(); return; }
    if (!this.textures.exists('tiles')) return;
    const animOf = {};
    for (const [t, groups] of Object.entries(WX2_TILE_ANIMS)) {
      if (t !== theme && t !== 'r_wexmoor') continue; // Oberstadt, Salzmarkt, Torf, Bahnhof nutzen die Wasserzellen von r_wexmoor
      for (const [g, names] of Object.entries(groups)) themeKeys(t, g).forEach((k, i) => { if (names[i]) animOf[TILE_INDEX[k]] = names[i]; });
    }
    const cells = [];
    this.groundLayer.forEachTile((tile) => { const a = animOf[tile.index]; if (a && TILE_INDEX[`wx2anim_${a}_0`] !== undefined) cells.push([tile.x, tile.y, a]); });
    if (!cells.length) return;
    let phase = 0;
    const step = () => {
      phase = (phase + 1) % 4;
      for (const [x, y, a] of cells) this.groundLayer.putTileAt(TILE_INDEX[`wx2anim_${a}_${(phase + x + y) % 4}`], x, y, false);
    };
    step();
    this.time.addEvent({ delay: 260, loop: true, callback: step });
  }

  /** Codex IJ-1: Kanalwasser (water0/water1) außerhalb von Wexmoor fließt im selben 260-ms-Takt; Grafikstufe „aus“ lässt es stehen. */
  animateKanal() {
    if (fxStufe() === 'aus' || !this.textures.exists('tiles')) return;
    const animOf = {};
    // Einmal je Kacheltyp auflösen, statt je Zelle alle 260 ms einen Schlüssel zu bauen.
    for (const [k, a] of Object.entries(KG_TILE_ANIMS)) {
      if (TILE_INDEX[k] === undefined || TILE_INDEX[`kganim_${a}_0`] === undefined) continue;
      animOf[TILE_INDEX[k]] = [0, 1, 2, 3].map(i => TILE_INDEX[`kganim_${a}_${i}`]);
    }
    const cells = [];
    this.groundLayer.forEachTile((tile) => { const a = animOf[tile.index]; if (a) cells.push([tile.x, tile.y, a]); });
    if (!cells.length) return;
    let phase = 0;
    const step = () => {
      phase = (phase + 1) % 4;
      for (const [x, y, bilder] of cells) this.groundLayer.putTileAt(bilder[(phase + x + y) % 4], x, y, false);
    };
    step();
    this.time.addEvent({ delay: 260, loop: true, callback: step });
  }

  /** Codex IJ-2: brennende Laterne flackert (Startbild zufällig), bei Regen/Sturm die Wind-Variante. Ohne Blatt Standbild. */
  litLamp(x, y) {
    if (fxStufe() === 'aus' || !this.anims.exists('lamp_anim')) return this.add.image(x, y, 'lamp_lit');
    const s = this.add.sprite(x, y, 'lamp_anim', 0);
    s.play({ key: 'lamp_anim', startFrame: Math.floor(Math.random() * 4) });
    this.flackerLampen.push(s);
    return s;
  }

  /** Wind-Variante der Laternen je Wetter (aus updateWetterFx). */
  lampenWind(wetter) {
    const key = (wetter === 'regen' || wetter === 'sturm') && this.anims.exists('lamp_anim_wind') ? 'lamp_anim_wind' : 'lamp_anim';
    for (const s of this.flackerLampen ?? []) if (s.active && s.anims.currentAnim?.key !== key) s.play({ key, startFrame: Math.floor(Math.random() * 4) });
  }

  forEachTile(chars, fn) {
    this.mapDef.rows.forEach((row, y) => [...row].forEach((ch, x) => chars.includes(ch) && fn(x, y, ch)));
  }

  addBlocker(x, y, w, h) {
    const zone = this.add.zone(x, y, w, h);
    this.physics.add.existing(zone, true);
    this.blockers.add(zone);
    return zone;
  }

  buildLamps() {
    const vision = () => this.state.spiritVision;
    // Zusätzliche Lichtquellen aus der Karte (z. B. Wasserschimmer am Brunnen)
    for (const l of this.mapDef.lights ?? []) {
      const [tx, ty] = l.tile;
      this.lighting.add({ x: tx * TILE + 8, y: ty * TILE + 8, radius: l.radius ?? 60, intensity: l.intensity ?? 0.6,
        color: Number.parseInt((l.color ?? '#6a9ad0').slice(1), 16), glowAlpha: l.glow ?? 0.2, flicker: l.flicker ?? 0.06 });
    }
    this.forEachTile(['L', 'X', 'O', 'K'], (tx, ty, ch) => {
      const x = tx * TILE + 8;
      const y = ty * TILE + 15;
      if (ch === 'L' || ch === 'X') {
        const lit = ch === 'L';
        (lit ? this.litLamp(x, y + 1) : this.add.image(x, y + 1, 'lamp_frost')).setOrigin(0.5, 1).setDepth(100 + y);
        this.addBlocker(x, y - 2, 6, 4);
        if (lit) this.lighting.add({ x, y: y - 36, radius: 78, intensity: 1, color: 0xffb860, glowAlpha: 0.32, flicker: 0.12 });
        else this.lighting.add({ x, y: y - 36, radius: 34, intensity: 0.55, color: 0x6fe0d0, glowAlpha: 0.35, flicker: 0.3, active: vision });
      } else if (ch === 'O') {
        this.add.image(x, y + 1, 'oil_lamp').setOrigin(0.5, 1).setDepth(100 + y);
        this.addBlocker(x, y - 2, 6, 4);
        this.lighting.add({ x, y: y - 22, radius: 70, intensity: 1, color: 0xffb060, glowAlpha: 0.28, flicker: 0.08 });
      } else {
        this.add.image(x, y - 7, 'candle').setDepth(100 + y);
        this.lighting.add({ x, y: y - 10, radius: 40, intensity: 0.9, color: 0xffa050, glowAlpha: 0.3, flicker: 0.25 });
      }
    });
  }

  buildWindows() {
    // Elendsviertel und Fabriken: die meisten Fenster sind dunkel oder vernagelt
    const dim = { slum: 0.18, fabrik: 0.3 }[this.mapDef.facade] ?? 0.5;
    this.mapDef.rows.forEach((row, ty) => {
      for (const m of row.matchAll(/W+/g)) {
        const x = (m.index + m[0].length / 2) * TILE;
        this.lighting.add({ x, y: ty * TILE + 8, radius: 22 + m[0].length * 6, intensity: dim, color: 0xffa040, glowAlpha: 0.14, flicker: 0.04, nacht: 0.85 }); // Fenster gehen erst in der Dämmerung an
      }
    });
  }

  registerVisibility(obj, def, parts) {
    if (def.visible_if) this.conditional.push({ obj, def, parts });
  }

  buildObjects() {
    for (const def of this.mapDef.decor ?? []) {
      const [tx, ty] = def.tile;
      if (!this.textures.exists(def.sprite)) continue; // nur PNG-Deko ohne Platzhalter
      const [ox, oy] = def.offset ?? [0, 0];
      const x = tx * TILE + 8 + ox;
      const y = ty * TILE + 8 + oy;
      const img = this.add.sprite(x, y, def.sprite, def.frame ?? 0).setAlpha(def.alpha ?? 0.85);
      if (def.origin) img.setOrigin(...def.origin);
      else if (PROP_ORIGINS[def.sprite]) img.setOrigin(0.5, PROP_ORIGINS[def.sprite]);
      if (def.flip) img.setFlipX(true);
      // ysort: Tiefe nach Fußpunkt, damit Figuren davor oder dahinter stehen können
      img.setDepth(def.ysort ? 100 + img.y + img.displayHeight * (1 - img.originY) : def.depth ?? 50);
      if (def.anim) {
        playSheetAnim(img, ...def.anim);
        this.critters.add(img, def);
      } else if (def.sprite === 'lamp_lit' && fxStufe() !== 'aus' && this.anims.exists('lamp_anim')) { // Codex IJ-2: Kulissen-Laternen flackern mit
        img.play({ key: 'lamp_anim', startFrame: Math.floor(hash2(tx, ty, 1) * 4) });
        this.flackerLampen.push(img);
      } else if (this.anims.exists(def.sprite)) img.play({ key: def.sprite, startFrame: Math.floor(hash2(tx, ty, 1) * (img.texture.frameTotal - 1)) });
      if (def.solid) this.addBlocker(x + (def.solid[2] ?? 0), y + (def.solid[3] ?? 0), def.solid[0], def.solid[1]);
      // Kapitel 2: Deko mit `cover` verdeckt die Sicht der Grauspäher (Fläche des Bildes, unteres Drittel bis Fuß)
      if (def.cover) this.coverRects.push(new Phaser.Geom.Rectangle(img.x - img.displayWidth / 2, img.y - img.displayHeight * img.originY, img.displayWidth, img.displayHeight));
      if (def.light) {
        const l = def.light;
        this.lighting.add({ x: x + (l.dx ?? 0), y: y + (l.dy ?? 0), radius: l.radius ?? 50, intensity: l.intensity ?? 0.8,
          color: Number.parseInt((l.color ?? '#ffb060').slice(1), 16), glowAlpha: l.glow ?? 0.25, flicker: l.flicker ?? 0.12,
          ...(l.if ? { active: () => this.state.meets(l.if) } : {}) }); // Licht nur unter Bedingung (z. B. geweihte Gildenzeichen, pfadviertelLeben.js)
      }
      else if (!def.hidden) {
        // Dynamisches Licht: Feuer, Laternen und Kerzen unter der Deko leuchten von selbst (lichtPlan.dekoLicht), solange sie sichtbar sind
        const auto = dekoLicht(def.sprite);
        if (auto) this.lighting.add({ x, y: y + auto.dy, radius: auto.radius, intensity: auto.intensity, color: auto.color, glowAlpha: auto.glowAlpha, flicker: auto.flicker, active: () => img.visible });
      }
      if (def.hidden) this.hidden.push(img);
      this.registerVisibility(null, def, [img]);
    }
    for (const def of this.mapDef.interactables ?? []) {
      if (!this.visitAllows(def)) continue;
      const [tx, ty] = def.tile;
      const x = tx * TILE + 8;
      const y = ty * TILE + 8;
      const item = { kind: def.kind ?? 'clue', def, x, y, hidden: !!def.hidden, prompt: def.prompt, reach: def.reach ?? INTERACT_RANGE, active: true, parts: [] };
      if (def.sprite?.startsWith('npc:')) {
        // Gegner in Menschengestalt: Figur aus dem Lauf-Sheet (Frame 0 = nach unten)
        const id = def.sprite.slice(4);
        createCharacterSheet(this, `npc_${id}`, this.state.content.npcs[id].palette);
        item.sprite = this.add.sprite(x, y + 7, `npc_${id}`, 0).setOrigin(0.5, 1).setDepth(100 + y + 7);
        item.parts.push(item.sprite);
      } else if (def.sprite) {
        const fest = !this.textures.exists(def.sprite) ? festeSprite(this, def.sprite, tx * 7 + ty) : null; // Festdeko: Manifest-Id → Blatt + Ausschnitt
        item.sprite = fest ? this.add.sprite(x, y, ...fest).setOrigin(0.5, 0.85).setDepth(100 + y) : this.add.sprite(x, y, def.sprite, def.frame).setDepth(50);
        if (PROP_ORIGINS[def.sprite]) item.sprite.setOrigin(0.5, PROP_ORIGINS[def.sprite]).setDepth(100 + y + 8);
        // Animiertes PNG (z. B. blubbernder Kessel); fehlt es, bleibt das Standbild
        if (def.anim) {
          item.idleAnim = def.anim;
          playSheetAnim(item.sprite, ...def.anim);
        }
        item.parts.push(item.sprite);
        if (item.hidden) this.hidden.push(item.sprite);
      }
      if (def.lamp) this.buildLamp(x, ty * TILE + 16, def.lamp);
      // Dunscar-Kulisse: Ausgänge tragen ein Schild mit dem Ziel
      if (def.label) {
        const tag = this.add.text(x, y - (def.label_dy ?? 10), def.label, { fontFamily: 'monospace', fontSize: '8px', color: '#f0ce80', stroke: '#1a1c2c', strokeThickness: 3 })
          .setOrigin(0.5, 1).setDepth(4900).setResolution(2);
        item.parts.push(tag);
      }
      const isClue = item.kind === 'clue' || item.kind === 'read';
      if (def.marker ?? isClue) {
        item.glint = this.add.image(x + 3, y - 5, 'glint').setDepth(60).setAlpha(0).setBlendMode(Phaser.BlendModes.ADD);
        item.parts.push(item.glint);
        this.tweens.add({ targets: item.glint, alpha: 0.9, duration: 700, yoyo: true, repeat: -1, repeatDelay: 1800 + Math.random() * 1500, delay: Math.random() * 2000 });
      }
      if (item.kind === 'combat') {
        this.lighting.add({ x, y: y - 4, radius: 30, intensity: 0.6, color: 0x6fe0d0, glowAlpha: 0.35, flicker: 0.25, active: () => item.active });
      }
      if (def.solid) item.blocker = this.addBlocker(x, y + 2, def.solid[0] ?? 16, def.solid[1] ?? 12);
      if (def.sprite_scale) item.sprite?.setScale(def.sprite_scale).setOrigin(0.5, 0.75);
      if (item.hidden) {
        item.light = this.lighting.add({ x, y, radius: 22, intensity: 0.7, color: 0x6fe0d0, glowAlpha: 0.4, flicker: 0.2, active: () => this.state.seesHidden() && item.active });
        if (def.sprite === 'footprint' && item.sprite) { // Geistsicht-Fußspuren leuchten und pulsieren leise
          item.sprite.setBlendMode(Phaser.BlendModes.ADD).setDepth(60);
          this.tweens.add({ targets: item.sprite, alpha: { from: 1, to: 0.55 }, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
        }
      }
      this.interactables.push(item);
      this.registerVisibility(item, def, item.parts);
    }
  }

  /** Laterne, die brennt, sobald die Bedingung `litIf` erfüllt ist (sonst vereist). */
  buildLamp(x, y, litIf) {
    const isLit = () => this.state.meets(litIf);
    const frost = this.add.image(x, y, 'lamp_frost').setOrigin(0.5, 1).setDepth(100 + y);
    const lit = this.litLamp(x, y).setOrigin(0.5, 1).setDepth(100 + y);
    this.addBlocker(x, y - 3, 6, 4);
    this.lighting.add({ x, y: y - 37, radius: 78, intensity: 1, color: 0xffb860, glowAlpha: 0.32, flicker: 0.12, active: isLit });
    this.lighting.add({ x, y: y - 37, radius: 34, intensity: 0.55, color: 0x6fe0d0, glowAlpha: 0.35, flicker: 0.3, active: () => !isLit() && this.state.spiritVision });
    this.lamps.push({ frost, lit, isLit });
  }

  buildNpcs() {
    this.roamingNpcs = [];
    this.npcsWithExtras = [];
    const zahl = {};
    for (const def of this.mapDef.npcs ?? []) zahl[def.id] = (zahl[def.id] ?? 0) + 1;
    const doppelt = new Set(Object.keys(zahl).filter((id) => zahl[id] > 1));
    for (const def of this.mapDef.npcs ?? []) {
      const npc = this.state.content.npcs[def.id];
      if (!npc) throw new Error(`Unbekannte Figur: ${def.id}`);
      const key = `npc_${def.id}`;
      createCharacterSheet(this, key, npc.palette);
      const [tx, ty] = def.tile;
      const x = tx * TILE + 8;
      const y = ty * TILE + 15;
      const facing = def.facing ?? 'down';
      const sprite = this.add.sprite(x, y, key, DIRS.indexOf(facing) * 4).setOrigin(0.5, 1).setDepth(100 + y);
      const blocker = this.addBlocker(x, y - 3, 10, 6);
      const item = {
        kind: 'npc', def: { ...npc, ...def, dialogue: def.dialogue ?? npc.dialogue }, sprite, blocker, x, y: y - 4,
        prompt: `Mit ${npc.name} sprechen`, facing, reach: def.reach ?? INTERACT_RANGE, active: true, parts: [sprite],
      };
      // Schild über dem Kopf (Dunscarer Einzelgänger: Name und Pfad, damit man sie zwischen den Leuten findet)
      if (def.label) {
        const tag = this.add.text(x, y - 18, def.label, { fontFamily: 'monospace', fontSize: '8px', color: '#f0ce80', stroke: '#1a1c2c', strokeThickness: 3 })
          .setOrigin(0.5, 1).setDepth(4900).setResolution(2);
        item.parts.push(tag);
      }
      if (this.state.isBeyonderNpc?.(def.id)) {
        const pc = () => { const pid = this.state.npcPfadBekannt?.(def.id); const c = pid && this.state.content.pathways?.[pid]?.color; return c ? Number.parseInt(c.slice(1), 16) : null; };
        this.beyAuras.add(sprite, pc);
      }
      // Vorrat BK: Figuren mit eigenem Handlungs-Streifen spielen ihn ab und zu (Hesk hebt ein Paket, Vera blättert im Fallbuch …)
      if (this.textures.exists(`extra_${key}`)) {
        item.extra = { key: `extra_${key}`, wait: 3000 + Math.random() * 7000, busy: false };
        this.npcsWithExtras.push(item);
      }
      if (def.roam) {
        item.roam = { home: [tx, ty], speed: def.roam.speed ?? 12, radius: def.roam.radius ?? 3, wait: 1500 + Math.random() * 3000, target: null, key };
        this.roamingNpcs.push(item);
      }
      this.interactables.push(item);
      // Dieselbe Figur steht teils mehrfach in der Karte (Stellen aus mehreren Paketen): auch Einträge ohne visible_if prüfen,
      // damit refreshVisibility je Figur nur einen Eintrag zeigt (Prüfung K4–K7, 16.12.: Klammer, Vera, Frost … doppelt im Raum).
      if (def.visible_if || doppelt.has(def.id)) this.conditional.push({ obj: item, def, parts: item.parts });
    }
  }

  /**
   * Figuren mit `roam` (Einwohner mit Tagesplan, Pfadgänger in Wexmoor) schlendern um ihre Stelle herum:
   * Pause, dann ein paar Felder in eine Richtung, nie auf feste Kacheln, nie weiter als `radius` von zu Hause.
   */
  updateNpcRoam(delta, blocked) {
    for (const it of this.roamingNpcs) {
      const r = it.roam;
      if (!it.active || !it.sprite.visible) continue;
      if (blocked) { if (r.target) { r.target = null; it.sprite.anims?.stop(); } continue; }
      if (!r.target) {
        r.wait -= delta;
        if (r.wait > 0) continue;
        r.wait = 2000 + Math.random() * 4000;
        const [hx, hy] = r.home;
        const tx = hx + Math.round((Math.random() * 2 - 1) * r.radius);
        const ty = hy + Math.round((Math.random() * 2 - 1) * Math.max(1, Math.floor(r.radius / 2)));
        const tile = this.groundLayer.getTileAt(tx, ty);
        if (!tile || tile.collides) continue;
        r.target = { x: tx * TILE + 8, y: ty * TILE + 15 };
      }
      const dx = r.target.x - it.sprite.x;
      const dy = r.target.y - it.sprite.y;
      const dist = Math.hypot(dx, dy);
      const step = (r.speed * delta) / 1000;
      if (dist <= step) {
        it.sprite.setPosition(r.target.x, r.target.y);
        r.target = null;
        it.sprite.anims?.stop();
        it.sprite.setFrame(DIRS.indexOf(it.facing) * 4);
      } else {
        const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
        const anim = `${r.key}-walk-${dir}`;
        if (!this.anims.exists(anim) && this.textures.exists(r.key) && this.textures.get(r.key).frameTotal > DIRS.indexOf(dir) * 4 + 3) {
          this.anims.create({ key: anim, frames: this.anims.generateFrameNumbers(r.key, { start: DIRS.indexOf(dir) * 4, end: DIRS.indexOf(dir) * 4 + 3 }), frameRate: 6, repeat: -1 });
        }
        if (this.anims.exists(anim) && it.sprite.anims?.currentAnim?.key !== anim) it.sprite.play(anim);
        it.facing = dir;
        it.sprite.setPosition(it.sprite.x + (dx / dist) * step, it.sprite.y + (dy / dist) * step);
      }
      it.sprite.setDepth(100 + it.sprite.y);
      it.x = it.sprite.x;
      it.y = it.sprite.y - 4;
      it.blocker.setPosition(it.sprite.x, it.sprite.y - 3);
      it.blocker.body.updateFromGameObject();
    }
  }

  /** Handlungs-Streifen der Vorrat-Figuren: alle 8–16 s einmal abspielen, nur sichtbar, nicht beim Gehen oder im Gespräch. */
  updateNpcExtras(delta, blocked) {
    if (blocked) return;
    for (const it of this.npcsWithExtras) {
      const e = it.extra;
      if (e.busy || !it.active || !it.sprite.visible || it.roam?.target) continue;
      e.wait -= delta;
      if (e.wait > 0) continue;
      e.wait = 8000 + Math.random() * 8000;
      const v = this.cameras.main.worldView;
      if (!v.contains(it.sprite.x, it.sprite.y - 8)) continue;
      const anim = `${e.key}-action`;
      if (!this.anims.exists(anim)) this.anims.create({ key: anim, frames: this.anims.generateFrameNumbers(e.key, { start: 0, end: Math.max(0, this.textures.get(e.key).frameTotal - 2) }), frameRate: 5, repeat: 0 });
      const back = it.sprite.texture.key;
      e.busy = true;
      it.sprite.play(anim);
      it.sprite.once(`animationcomplete-${anim}`, () => {
        this.time.delayedCall(500, () => {
          e.busy = false;
          if (!it.sprite.active) return;
          if (it.sprite.texture.key === e.key) it.sprite.setTexture(back);
          it.sprite.setFrame(DIRS.indexOf(it.facing) * 4);
        });
      });
    }
  }

  buildPlayer() {
    createCharacterSheet(this, 'player', PLAYER_PALETTE);
    // Lauf-Animationen für den Mantel und jede Verkleidung (Paket R), Schlüssel <sheet>-walk-<dir>
    // Paket AH: dazu die beiden Figuren von Spieler 2 mit ihren Verkleidungen
    const worn = Object.keys(DISGUISE_SHEETS);
    // Paket CO: die zehn Kreaturformen (32x48) laufen mit demselben Schlüsselschema, etwas langsamer (6 fps)
    // Codex DN/DO: Zivilistengestalt der Maske und der Schatten des Schlüssels, je Spielfigur
    const ritualSkins = ['player', ...Object.keys(P2_LOOKS)].flatMap((b) => [`s4ma_zivil_${b}`, `schatten_${b}`]);
    for (const key of [...['player', ...Object.keys(P2_LOOKS)].flatMap((b) => [b, ...worn.map((w) => skinKeyOf(b, w))]), ...HG_PATHS.flatMap((p) => formStageKeys(p, 1, 'map')), ...ritualSkins]) {
      if (!this.textures.exists(key)) continue;
      DIRS.forEach((dir, row) => {
        if (this.anims.exists(`${key}-walk-${dir}`)) return;
        this.anims.create({ key: `${key}-walk-${dir}`, frames: this.anims.generateFrameNumbers(key, { start: row * 4, end: row * 4 + 3 }), frameRate: key.startsWith('hg_form_') ? 6 : 8, repeat: -1 });
      });
    }
    // Codex HI: Stand-Animation je Richtung, Schlüssel <skin>-idle-<dir>. Ruhig: meist Atmen, jedes zweite Mal Blinzeln (Spalte 3).
    for (const skin of IDLE_SKINS) {
      const tex = idleKeyOf(skin);
      if (!this.textures.exists(tex)) continue;
      DIRS.forEach((dir, row) => {
        if (this.anims.exists(`${skin}-idle-${dir}`)) return;
        const f = (n, duration) => ({ key: tex, frame: row * 4 + n, duration });
        this.anims.create({ key: `${skin}-idle-${dir}`, frames: [f(0, 700), f(1, 450), f(0, 450), f(3, 450), f(0, 900), f(1, 450), f(2, 220), f(3, 450)], repeat: -1 });
      });
    }
    this.playerKey = this.skinKey();
    let px;
    let py;
    // Gespeicherte Stelle nur, wenn sie noch Boden ist (Karten können neu angeordnet worden sein, z. B. Dunscar-Raster)
    const pos = this.state.position;
    const onFloor = pos && /[^I#WDRf~]/.test(this.mapDef.rows?.[Math.floor((pos[1] - 1) / TILE)]?.[Math.floor(pos[0] / TILE)] ?? 'I');
    this.state.position = null;
    if (pos && onFloor) {
      [px, py] = pos;
    } else {
      const spawns = this.mapDef.spawns;
      const [tx, ty] = spawns[this.state.spawn] ?? spawns.default;
      px = tx * TILE + 8;
      py = ty * TILE + 15;
    }
    this.player = this.physics.add.sprite(px, py, this.playerKey, 0).setOrigin(0.5, 1);
    this.player.body.setSize(10, 6).setOffset(3, 26);
    this.player.setCollideWorldBounds(true);
    this.facing = 'down';
    this.physics.add.collider(this.player, this.groundLayer);
    this.physics.add.collider(this.player, this.blockers);

    const cam = this.cameras.main;
    cam.setBounds(0, 0, Math.max(this.mapW, VIEW_W), Math.max(this.mapH, VIEW_H));
    if (this.mapW < VIEW_W || this.mapH < VIEW_H) {
      cam.setBounds(-(VIEW_W - Math.min(this.mapW, VIEW_W)) / 2, -(VIEW_H - Math.min(this.mapH, VIEW_H)) / 2, Math.max(this.mapW, VIEW_W), Math.max(this.mapH, VIEW_H));
    }
    // Die Kamera folgt der Mitte zwischen beiden Spielern (allein: dem Ermittler)
    this.camTarget = { x: px, y: py };
    cam.startFollow(this.camTarget, true, 0.12, 0.12);
    cam.setRoundPixels(true);
    cam.setBackgroundColor('#06070d');

    this.lighting.add({ follow: this.player, offsetX: 0, offsetY: -14, radius: 46, intensity: 0.6, color: 0xffc888, glowAlpha: 0.12, flicker: 0.06 });
    // Spieler 2 trägt seine eigene Laterne (leuchtet nur, solange er mitspielt)
    const scene = this;
    this.p2Light = { get x() { return scene.p2?.x ?? scene.player.x; }, get y() { return scene.p2?.y ?? scene.player.y; } };
    this.lighting.add({ follow: this.p2Light, offsetX: 0, offsetY: -14, radius: 40, intensity: 0.5, color: 0xc8d8ff, glowAlpha: 0.1, flicker: 0.06, active: () => !!scene.p2 });
    if (this.state.hasP2() && !this.split) this.spawnP2();
  }

  buildAtmosphere(amb) {
    const fog = amb.fog ?? 0.4;
    this.fogA = this.add.tileSprite(0, 0, VIEW_W, VIEW_H, 'fog_a').setOrigin(0).setScrollFactor(0).setDepth(DEPTH.fog).setAlpha(fog);
    this.fogB = this.add.tileSprite(0, 0, VIEW_W, VIEW_H, 'fog_b').setOrigin(0).setScrollFactor(0).setDepth(DEPTH.fog).setAlpha(fog * 0.6);
    const welt = this.state.weltTint?.(); // Seq 2: der Weltwandel färbt jede Karte
    if (welt) this.add.rectangle(0, 0, VIEW_W, VIEW_H, welt.color, welt.alpha).setOrigin(0).setScrollFactor(0).setDepth(DEPTH.vision - 1);
    this.visionOverlay = this.add.rectangle(0, 0, VIEW_W, VIEW_H, 0x30c0a8, 0.1)
      .setOrigin(0).setScrollFactor(0).setDepth(DEPTH.vision).setBlendMode(Phaser.BlendModes.ADD).setVisible(false);
    this.applyVision(this.visionOn());
  }

  /** Wetter (Paket C): Raster aus 64er-Kacheln über dem Bild, z. B. Regen am Hafen. */
  buildWeather() {
    const kind = this.mapDef.weather ?? MAP_WEATHER[this.mapDef.id];
    if (!kind) return;
    if (kind === 'fog') {
      // Die Nebelkacheln aus C_08 sind nicht nahtlos (harte 64er-Kanten): stattdessen den Nebel dichter machen
      this.fogA.setAlpha(Math.min(0.9, this.fogA.alpha * 1.8 + 0.15));
      this.fogB.setAlpha(Math.min(0.7, this.fogB.alpha * 1.8 + 0.1));
      return;
    }
    if (!this.textures.exists('weather')) return;
    for (let gy = 0; gy < Math.ceil(VIEW_H / 64); gy++) {
      for (let gx = 0; gx < Math.ceil(VIEW_W / 64); gx++) {
        const w = this.add.sprite(gx * 64, gy * 64, 'weather', 0).setOrigin(0).setScrollFactor(0).setDepth(DEPTH.dark + 2)
          .setAlpha(0.35);
        if (!playSheetAnim(w, 'weather', kind)) { w.destroy(); return; }
        w.anims.setProgress(hash2(gx, gy, 3));
      }
    }
  }

  // --- Wegweiser (verfolgter Auftrag aus dem Journal) -----------------------------

  buildGoalMarker() {
    if (!this.textures.exists('goal_arrow')) {
      const g = this.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(0x000000, 1).fillTriangle(0, 0, 10, 0, 5, 7);
      g.fillStyle(0xe8c070, 1).fillTriangle(2, 1, 8, 1, 5, 5);
      g.generateTexture('goal_arrow', 10, 8);
      g.destroy();
    }
    this.goalArrow = this.add.image(0, 0, 'goal_arrow').setDepth(DEPTH.vision + 2).setVisible(false);
    // Paket E: gemaltes Auftragszeichen über dem Ziel, solange es im Bild ist
    this.goalMark = this.anims.exists('e_quest_in_progress')
      ? this.add.sprite(0, 0, 'e_quest_in_progress').play('e_quest_in_progress').setDepth(DEPTH.vision + 2).setVisible(false) : null;
    this.goalPos = null;
    this.goalCheck = 0;
    this.kanalBand = undefined; // neu je Karte (goalUeberBruecke)
  }

  /** Weltposition des Ziels auf dieser Karte (oder der Tür/Stadtkarte dorthin). */
  findGoalPosition() {
    const s = this.state;
    // Ein laufendes geheimes Treffen hat Vorrang (es dauert nur ein paar Minuten)
    const t = s.gatheringTarget?.() ?? aktuellesZiel(s);
    if (!t || !t.map) return null;
    const id = t.map === s.map ? t.id : nextHop(s.content, s.map, t.map, { state: s.realState ?? s })?.via;
    if (!id) return null;
    const it = this.interactables.find((x) => x.def.id === id && x.active);
    if (!it) {
      // Prüfung OB L11 (16.12.): Ziel ist ein Gegner auf der Karte (Heilige der Höfe heißen hs2_hoefe_N, das Ziel nennt den Kampf)
      const r = t.map === s.map ? (this.roamers?.list ?? []).find((x) => x.alive && (x.id === id || x.def?.encounter === id)) : null;
      return r ? this.goalUeberBruecke({ x: r.body.x, y: r.body.y - 20 }) : null;
    }
    return this.goalUeberBruecke({ x: it.x, y: it.y - (it.kind === 'npc' ? 26 : 12) });
  }

  /**
   * Seb 07.12. (Entscheidung 10): Trennt ein Kanal über die ganze Kartenbreite Spieler und Ziel (Nordtor), zeigt der Pfeil erst
   * auf die nächste Brücke („=“ durch alle Kanalzeilen), dann aufs Ziel.
   */
  goalUeberBruecke(p) {
    this.kanalBand ??= kanalBand(this.mapDef?.rows ?? []);
    const k = this.kanalBand;
    if (!k || !k.bruecken.length || !this.player) return p;
    const py = this.player.y / TILE;
    const gy = p.y / TILE;
    const seite = (y) => (y < k.von ? -1 : y > k.bis + 1 ? 1 : 0);
    if (seite(py) === 0 || seite(gy) === 0 || seite(py) === seite(gy)) return p;
    const px = this.player.x / TILE;
    const b = k.bruecken.reduce((a, c) => (Math.abs(c - px) < Math.abs(a - px) ? c : a));
    return { x: b * TILE, y: ((k.von + k.bis + 1) / 2) * TILE };
  }

  updateGoalMarker(time) {
    if (!this.goalArrow) return;
    if (time > this.goalCheck) { this.goalPos = this.findGoalPosition(); this.goalCheck = time + 400; }
    const p = this.goalPos;
    this.goalArrow.setVisible(!!p && !this.leaving);
    this.goalMark?.setVisible(false);
    if (!p) return;
    const view = this.cameras.main.worldView;
    const m = 10;
    const inside = p.x > view.x + m && p.x < view.right - m && p.y > view.y + m && p.y < view.bottom - m;
    if (inside && this.goalMark) {
      this.goalArrow.setVisible(false);
      this.goalMark.setVisible(true).setPosition(p.x, p.y - 4 + Math.sin(time / 180) * 2);
    } else if (inside) {
      this.goalArrow.setPosition(p.x, p.y + Math.sin(time / 180) * 2).setRotation(0);
    } else {
      // Am Bildrand, Spitze zeigt zum Ziel
      const x = Phaser.Math.Clamp(p.x, view.x + m, view.right - m);
      const y = Phaser.Math.Clamp(p.y, view.y + m, view.bottom - m);
      const ang = Math.atan2(p.y - this.player.y, p.x - this.player.x);
      this.goalArrow.setPosition(x, y).setRotation(ang - Math.PI / 2);
    }
  }
}

/** Kanal über die ganze Breite: zusammenhängende Zeilen nur aus Wasser (~), Ufer (f) und Brücke (=); Brücken = Spaltenmitten mit „=“ in jeder Zeile. */
export function kanalBand(rows) {
  const voll = rows.map((r) => !!r && /~/.test(r) && /^[~=f]+$/.test(r));
  const von = voll.indexOf(true);
  if (von < 0) return null;
  let bis = von;
  while (voll[bis + 1]) bis++;
  const breite = rows[von].length;
  const spalten = [];
  for (let x = 0; x < breite; x++) if (rows.slice(von, bis + 1).every((r) => r[x] === '=')) spalten.push(x);
  const bruecken = [];
  for (const x of spalten) {
    const last = bruecken.at(-1);
    if (last && x === last.bis + 1) last.bis = x; else bruecken.push({ von: x, bis: x });
  }
  return { von, bis, bruecken: bruecken.map((b) => (b.von + b.bis + 1) / 2) };
}
