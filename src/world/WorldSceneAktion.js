// Weltszene: Interaktion, Reisen, Sperren, Signale, Training und Kampfstart.
import Phaser from 'phaser';
import { worldSound } from '../core/sounds.js';
import { ritualFx } from './ritualArt.js';
import { DEPTH } from './Lighting.js';
import { DIRS } from './weltKonstanten.js';
import { NAP_HEAL } from '../core/Wetter.js';
import { questTarget } from '../core/Guide.js';
import { galerieMerke } from '../core/Galerie.js';
import { traumTafelHtml, traumPartnerHtml } from '../ui/TraumTafel.js';
import { lagerfeuerHtml } from '../ui/LagerfeuerUi.js';
import { leseSceneOf, HG_FURCHT, playSheetAnim } from './assets.js';
import { gezeitWechselStimmung } from './VarrowmouthLife.js';
import { zwischenszeneFuer, ZW_FLAG } from '../data/zwischenszenen.js';
import { BOSS_SZENEN_KAEMPFE, bossSzeneFlag } from '../data/bossSzenen.js';
import { TILE } from './textures.js';
import { trainingVorKampf, trainingAmAusgang, TRAINING_NEIN_FLAG } from '../core/Lehrstunde.js';
import { einstiegDialog, einstiegMessen } from '../core/Einstieg.js';
import { komplett as kampfbilderDa, alles as alleKampfbilder } from './Nachladen.js';
import { Combat } from '../core/Combat.js';
import { rueckSetzen, rueckVon } from '../core/Split.js';

/** Teil von WorldScene: die Methoden landen per mixin() auf WorldScene.prototype (siehe WorldScene.js). */
export class WorldSceneAktion {
  /** Welt-Fähigkeit „scout“: zählt die Gegner dieser Karte (Streifen und Kreaturen). */
  scoutEnemies() {
    const list = (this.roamers?.list ?? []).filter((r) => r.alive);
    const elites = list.filter((r) => r.elite || r.boss).length;
    const text = !list.length ? 'Hier lauert niemand. Die Karte ist frei von Gegnern.'
      : `${list.length} ${list.length === 1 ? 'Gegner lauert' : 'Gegner lauern'} auf dieser Karte${elites ? `, davon ${elites} ${elites === 1 ? 'Elite oder Boss' : 'Eliten oder Bosse'}` : ''}.`;
    this.state.emit('notice', text);
  }

  nearestInteractable(px, py, n = 1) {
    let best = null;
    let bestScore = Infinity;
    // Spieler 2 findet verborgene Spuren mit seiner eigenen Geistsicht (Seb: vorher zählte nur die von Spieler 1)
    const sees = n === 2 ? !!this.realState.withPlayer(2, () => this.realState.seesHidden(), { quiet: true }) : this.state.seesHidden();
    for (const it of this.interactables) {
      if (!it.active || (it.hidden && !sees)) continue;
      const d = Phaser.Math.Distance.Between(px, py, it.x, it.y);
      if (d < it.reach && d / it.reach < bestScore) { best = it; bestScore = d / it.reach; }
    }
    return best;
  }

  /** Objekte mit "auto" lösen von selbst aus (z. B. ein Hinterhalt), sobald man nah genug ist. */
  checkAuto(blocked) {
    if (blocked) return;
    for (const it of this.interactables) {
      if (!it.def.auto || !it.active) continue;
      if (this.playerSprites().some((p) => Phaser.Math.Distance.Between(p.x, p.y - 3, it.x, it.y) < it.def.auto)) { this.interact(it); return; }
    }
  }

  interact(it) {
    const def = it.def;
    const refused = this.koop?.refuse(it, this.state.acting);
    if (refused) { this.ui.showMessage(def.title ?? def.prompt, refused); return; }
    // Ab Fall 5 bleibt Lagerhaus 7 auch in bestehenden Spielständen zugänglich.
    const warehouseOpen = def.to === 'warehouse'
      && (this.state.flags.has('briefed_05') || ['active', 'done'].includes(this.state.quests.case_05));
    if (def.lock && !warehouseOpen && !this.state.meetsLock(def.lock)) {
      // Knackbare Schlösser (lock.pick): Pfad des Schlüssels, Brecheisen oder Haarnadel öffnen sie trotzdem (Ritual des Schlüssels zählt mit)
      const picked = this.state.tryPick(def.lock, `${this.state.map}:${def.id}`);
      if (!picked) {
        this.sfx(def.lock.pick ? 'schloss_misslungen' : worldSound('locked')); // DS: knackbar, aber ohne Werkzeug springt der Stift zurück
        this.ui.showMessage(def.title ?? def.prompt, def.lock.text, { footer: [def.lock.footer, def.lock.pick ? this.state.pickHint() : ''].filter(Boolean).join(' ') });
        return;
      }
      if (picked.first) this.ui.toast(picked.text, 'good'); // DS: Dietrich/Brecheisen klingen aus tryPick
      ritualFx(this, { pfad: 'schloss_knacken', brecheisen: 'schloss_brecheisen', haarnadel: 'schloss_haarnadel' }[picked.tool] ?? 'schloss_knacken', it.x ?? this.player.x, (it.y ?? this.player.y) - 18, { depth: DEPTH.vision + 1 }); // Codex DQ
    }
    switch (it.kind) {
      case 'npc': {
        const dx = this.player.x - it.sprite.x;
        const dy = this.player.y - it.sprite.y;
        const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
        if (!def.static) it.sprite.setFrame(DIRS.indexOf(dir) * 4);
        // Paket CN: Sonderpose, solange das Gespräch läuft (characters/<id>_pose.png), danach wieder die Blickrichtung
        const pose = `pose_${def.id}`;
        if (!def.static && this.textures.exists(pose)) it.sprite.setTexture(pose, 0);
        this.ui.openDialogue({ ...def, start: this.fahndungNode(def) }, () => { if (it.sprite.texture.key === pose) it.sprite.setTexture(`npc_${def.id}`); it.sprite.setFrame(DIRS.indexOf(it.facing) * 4); });
        break;
      }
      case 'dialogue':
        this.ui.openDialogue({ name: def.title ?? def.prompt ?? '', role: def.role ?? '', dialogue: def.dialogue, start: this.fahndungNode(def) }); // JF 08.12.: ohne Titel stand "undefined" als Sprecher
        break;
      case 'travel': {
        this.playPlayerAction('door');
        // Seb 2026-12-04: Holt hält dich beim ersten Verlassen des Reviers auf, wenn du noch nicht mit ihm trainiert hast
        const halt = trainingAmAusgang(this.state);
        if (halt) {
          const npc = this.state.content.npcs?.holt ?? {};
          this.ui.openDialogue({ ...npc, id: 'holt', name: npc.name ?? 'Sergeant Holt', dialogue: 'holt', start: halt }, (r) => {
            if (!r?.combat && this.state.flags.has(TRAINING_NEIN_FLAG)) this.ui.openTravel(this.state.map); // „Nein“: gleich weiter zur Stadtkarte
          });
          break;
        }
        this.ui.openTravel(this.state.map);
        break;
      }
      case 'signal': // BN: Horchstelle
        this.playPlayerAction('read');
        this.ui.openSignalStation(def.station);
        break;
      case 'brew':
        this.ui.openBrew();
        break;
      case 'ort3_exit': { // Ort der Sequenz 3: zurück, woher man kam
        this.playPlayerAction('door');
        const back = rueckVon(this.state.flags, this.state.isP2View ? 2 : 1); // je Spieler (Prüfbericht HQ)
        this.travelTo(back && this.state.content.maps[back] ? back : 'ds_speisewagen', 'default');
        break;
      }
      case 'storage':
        this.playPlayerAction('pickup');
        this.ui.openStorage('', def.store ?? 'buero', def.store_title);
        break;
      case 'chiffre': // Minispiel Geheimschrift (data/chiffren.js, ui/ChiffreUi.js): Fund geht an den Spieler, der den Zettel aufhebt
        this.playPlayerAction('read');
        this.sfx(worldSound('read'));
        this.ui.openChiffre(def.chiffre, this.splitRole === 2 ? 2 : (this.state.acting ?? 1));
        break;
      case 'casewall':
        this.ui.showCaseWall();
        break;
      case 'rivale_viertel': // Pfadviertel-Geschichte: der eigene Rivale hält das letzte Stück (data/pfadviertelGeschichte.js)
        { // Codex OD NS14: der Rivale gehört zum Pfad des Viertels, nicht zu dem, der gerade drückt
          const rs = this.realState ?? this.state;
          const pid1 = rs.pathway?.id;
          const pid2 = rs.p2?.pathway?.id;
          const nr = pid1 === def.viertel && pid2 !== def.viertel ? 1 : pid2 === def.viertel && pid1 !== def.viertel ? 2 : (this.splitRole === 2 ? 2 : (rs.acting ?? 1));
          this.ui.openRivaleViertel?.(nr, def);
        }
        break;
      case 'combat':
        this.startCombat(def.encounter, def.after ?? null, { noLoot: !!def.no_loot }); // BQ: Schreinwachen ohne Beute, mit Folge
        break;
      case 'loot':
        this.playPlayerAction('pickup');
        this.sfx(worldSound('loot'));
        this.roamers.open(it);
        break;
      case 'rest': {
        // Schlafen (core/Wetter.js): nachts einmal je Nacht, tagsüber nur ein Nickerchen mit Abklingzeit
        const st = this.state.schlafStatus();
        if (!st.kind) { this.ui.showMessage(def.title, st.text); break; }
        const nap = st.kind === 'nickerchen';
        this.playPlayerAction('rest');
        this.sfx(worldSound('rest'));
        const muedeVorher = !nap && (this.state.pathway || this.state.p2?.pathway) ? this.state.muedigkeit?.().stufe ?? 0 : 0; // Übermüdung (core/Wetter.js)
        this.state.schlafMerken(st.kind);
        const healed = this.state.heal(Math.round(this.state.maxHp * (nap ? NAP_HEAL : 1)));
        this.state.setComposure(nap ? Math.max(this.state.composure, 60) : 100);
        if (this.state.cityPolice()) this.state.restWanted(); // Untertauchen senkt die Fahndung (Wexmoor, nach Fall 9 auch Kettlegate)
        const calm = this.state.kahnRestBonus(); // Paket AB: Waschtisch im Kahn
        const dream = this.state.seq4Rest?.(); // Seq 4 (Faden): mit fünf Fäden zieht der Schlaf in den Traum
        // Träume: höchstens einer je Nacht, Hinweis zum verfolgten Fall oder ein Wesen des Pfads
        const main = this.state.tracked && this.state.content.quests[this.state.tracked]?.kind === 'main' ? this.state.tracked : Object.keys(this.state.quests).find((q) => this.state.quests[q] === 'active' && this.state.content.quests[q]?.kind === 'main');
        // Erzählerischer Ausbau (data/traeume.js): Vorahnung je Fall/Kapitel, Rückblicke, offene Nebenspur; im Koop träumt der Mitspieler mit
        const neben = Object.keys(this.state.quests).find((q) => this.state.quests[q] === 'active' && q !== main && this.state.content.quests[q] && this.state.content.quests[q].kind !== 'main' && questTarget(this.state, q)?.step);
        const traum = !dream && !nap ? this.state.traeumen({ hint: main ? questTarget(this.state, main)?.step ?? null : null, mainId: main ?? null, spur: neben ? questTarget(this.state, neben).step : null }) : null;
        const partner = traum ? this.state.traumPartner({ mainId: main ?? null }) : null;
        if (traum) this.state.emit('traum', { kind: traum.kind, partner: partner?.kind ?? null });
        for (const t of [traum, partner]) if (t?.text) galerieMerke('traeume', null, { titel: t.titel ?? (t.kind === 'albtraum' ? 'Albtraum' : ''), text: t.text, tafel: t.tafel }); // Galerie: Traumbild
        const text = [nap ? 'Du döst eine Weile, richtig schlafen kannst du erst nachts.' : def.text, dream, traum?.text].filter(Boolean).join('\n\n');
        const footer = (healed > 0 ? `+${healed} Leben, Nerven beruhigt.` : 'Du bist ausgeruht.') + (calm ? ` Am Waschtisch: -${calm} Unruhe.` : '') + (muedeVorher >= 2 ? ' Die Übermüdung fällt von dir ab.' : '');
        const titel = traum && traum.kind !== 'ruhig' ? traum.titel ?? (traum.kind === 'albtraum' ? 'Albtraum' : 'Ein Traum') : traum?.titel ?? def.title;
        const schlaf = () => {
          this.ui.showMessage(titel, text, { footer, ...(traum ? { aside: traumTafelHtml(traum.tafel), extra: partner ? traumPartnerHtml(partner) : '' } : {}) });
          if (traum) this.ui.layer.querySelector('.panel.message')?.classList.add('traum', `traum-${traum.tafel?.art ?? traum.kind}`);
        };
        // Gespräche am Feuer (core/Lagerfeuer.js): beim Begleiter erst noch eine Weile am Ofen sitzen, dann Schlaf und Traum
        const feuer = this.state.lagerfeuer?.() ?? null;
        if (!feuer) { schlaf(); break; }
        this.ui.showMessage(feuer.titel, feuer.intro, { extra: lagerfeuerHtml(feuer, (id) => this.ui.portraitHtml(id)), footer: 'Danach schläfst du ein.', onClose: schlaf });
        this.ui.layer.querySelector('.panel.message')?.classList.add('lagerfeuer', `lagerfeuer-${feuer.art}`);
        break;
      }
      case 'nebel': // Codex DH: Übergang zur Nebelseite (keine Straßentür)
      case 'door':
        this.playPlayerAction('door');
        this.sfx(worldSound('door', { to: def.to, from: this.state.map }));
        this.travelTo(def.to, def.spawn);
        break;
      case 'read': {
        this.playPlayerAction('read');
        this.sfx(worldSound('read'));
        const isNew = !def.done_flag || !this.state.flags.has(def.done_flag);
        // `texte` [{ text, ...Bedingungen }]: andere Fassung, wenn die Geschichte anders lief (wie bei Gesprächsknoten); sonst `text`
        const text = (def.texte ?? []).find((v) => this.state.meets(v))?.text ?? ((this.state.hasP2?.() && def.text_koop) || def.text); // text_koop: Fassung zu zweit (Seb 07.12.)
        this.ui.showMessage(def.title, text, { footer: def.footer ?? '', scene: def.scene ?? leseSceneOf(`${def.title ?? ''} ${def.prompt ?? ''}`) }); // BW: Lesestellen-Bild
        if (isNew) this.state.applyEffects({ ...def.effects, sets_flags: [...(def.effects?.sets_flags ?? []), ...(def.done_flag ? [def.done_flag] : [])] });
        if (isNew && def.lock && def.done_flag) this.state.act('lock');
        break;
      }
      default: { // 'clue'
        this.playPlayerAction('pickup');
        const clue = this.state.clue(def.clue);
        const isNew = this.state.addClue(def.clue);
        if (isNew && it.hidden) this.state.act('hidden_clue');
        this.state.applyEffects(def.effects);
        this.ui.showClue(def.clue, isNew);
        if (!isNew && !clue) throw new Error(`Hinweis fehlt: ${def.clue}`);
      }
    }
  }

  /**
   * Kapitel 7: Ebbe und Flut wechseln (core/Clock.js, alle 6 Minuten). In Varrowmouth wird die Karte mit dem anderen Blatt neu gebaut.
   * Bei Flut läuft das Wrackfeld voll und die Schlickgassen werden zu Prielen: Tam holt dich ins Stegviertel.
   */
  gezeitWechsel() {
    this.gezeitDirty = false;
    if (this.mapDef.city !== 'varrowmouth') return;
    const flut = this.state.flags.has('gezeit_flut');
    if (this.splitRole !== 2) gezeitWechselStimmung(this, flut); // Rauschen der Flut / ablaufendes Wasser, Einwohner reagieren nach dem Neuaufbau
    const raus = flut && this.mapDef.flut_raus;
    if (raus) {
      this.ui.toast?.(raus.text, 'warn');
      this.travelTo(raus.map ?? 'vm_stegviertel', raus.spawn);
      return;
    }
    if (flut === !!this.flutBild) { this.startAmbience(); this.updateWetterFx(); return; } // trockene Karten: nur Klang und Überlagerung wechseln
    this.ui.toast?.(flut ? 'Die Flut kommt. Das Wasser steigt in die Gassen.' : 'Ebbe. Das Wasser zieht sich zurück und gibt den Schlick frei.', 'info');
    this.leaving = true;
    this.state.position = this.player ? this.playerPosition() : null;
    this.cameras.main.fadeOut(400, 0, 0, 0);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => this.scene.restart());
  }

  travelTo(mapId, spawn, byPlayer, reiseszene = null) {
    if (this.leaving || this.kampfStartet || this.kampfWartet) return;
    const wer = this.splitRole === 2 ? 2 : (byPlayer ?? this.state.acting ?? 1);
    // Seb 2026-11-26: ins Pfadviertel nur, wer auf diesem Pfad Seq 4 oder besser ist (je Spieler, data/aufstieg.js)
    const tor = this.state.content.travel.find((t) => t.map === mapId && t.requires_pathway && mapId.startsWith('o3_'));
    if (tor && !this.state.testmodus && !this.realState.withPlayer(wer, () => this.realState.meetsPathway(tor.requires_pathway), { quiet: true })) {
      this.ui.toast?.('Dieses Pfadviertel lässt nur Pfadgänger seines eigenen Pfades ab Sequenz 4 ein.', 'warn');
      return;
    }
    const hold = this.hg?.blocksTravel(); // Seq 4: Laternennacht und Schatten halten dich auf der Karte
    if (hold && !this.state.pendingTravel) { this.ui.toast?.(hold, 'warn'); return; }
    if (!this.state.content.maps[mapId]) throw new Error(`Unbekannter Ort: ${mapId}`);
    mapId = this.state.variantOf?.(mapId) ?? mapId; // CH: Briarholt kalt oder warm
    // Codex OD NB1: Kämpft die andere Hälfte gerade, wartet die Fahrt in eine andere Stadt (sonst hing deren Kampf fest)
    if (this.realState.splitOn && this.realState.splitKampf && this.realState.splitWechseltStadt?.(mapId)) {
      this.ui.toast?.('Warte, bis dein Mitspieler seinen Kampf beendet hat. Ohne ihn fährt der Zug nicht.', 'warn');
      return;
    }
    // Kapitelwechsel: erst die Reise als Zwischenszene (data/zwischenszenen.js), einmal je Wechsel; danach geht es hier weiter
    const zwState = this.realState ?? this.state;
    const zw = !reiseszene && this.ui?.zwischenszene ? zwischenszeneFuer(zwState, this.state.content.maps[this.state.map]?.city ?? 'kettlegate', this.state.content.maps[mapId]?.city ?? 'kettlegate') : null;
    if (zw) {
      const aufbau = this.cleanups;
      this.leaving = true; // Welt steht still, solange die Szene läuft
      this.ui.zwischenszene(zw, () => {
        if (this.cleanups !== aufbau || !(this.sys?.isActive?.() || this.sys?.isPaused?.())) return;
        this.leaving = false;
        this.travelTo(mapId, spawn, byPlayer, zw.id);
      });
      return;
    }
    // Splitscreen, einer fährt in eine andere Stadt: beide fahren, das Bild wird eins (core/Split.js). 'split' baut die Hauptwelt neu, world2 hört auf.
    if (this.realState.splitOn && this.realState.splitStadtwechsel?.(mapId, spawn)) {
      const toCity = this.state.content.maps[mapId]?.city ?? 'kettlegate';
      this.ui.showLoading?.(toCity, mapId);
      this.realState.setSpiritVision?.(false);
      if (reiseszene) zwState.flags.add(ZW_FLAG(reiseszene));
      this.realState.emit('travel', mapId);
      this.realState.emit('split', false);
      return;
    }
    // Pfadviertel in Calderwick (core/Split.js): im gemeinsamen Bild geht nur der hinein, der die Tür benutzt; der Bildschirm teilt sich
    if (this.splitRole === 1 && !this.realState.splitOn && this.state.hasP2?.()) {
      const by = wer;
      const pos2 = this.p2 ? [Math.round(this.p2.x), Math.round(this.p2.y)] : null;
      if (this.state.splitBetreten?.(by, mapId, spawn, pos2)) {
        rueckSetzen(this.state.flags, by === 2 ? 2 : 1, this.state.map); // nur wer hineingeht, merkt sich seinen Rückweg
        this.state.position = this.player ? this.playerPosition() : null;
        return; // splitTick schaltet gleich um und baut die Szene neu
      }
    }
    this.leaving = true;
    this.state.cancelPrivateAnswer?.(1); // BN: offene Namensantwort verfällt beim Kartenwechsel
    this.state.cancelPrivateAnswer?.(2);
    this.state.setSpiritVision(false);
    const maps = this.state.content.maps;
    const toCity = maps[mapId]?.city ?? 'kettlegate';
    if (toCity !== (maps[this.state.map]?.city ?? 'kettlegate')) this.ui.showLoading?.(toCity, mapId); // Codex DM: Ladebild beim Stadtwechsel
    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      if (mapId.startsWith('o3_') && !this.state.map.startsWith('o3_')) { // Ort der Sequenz 3: Rückweg merken
        // Im Splitscreen geht nur der Spieler dieser Hälfte, im gemeinsamen Bild gehen beide
        const wer3 = this.realState.splitOn ? [this.state.isP2View ? 2 : 1] : [1, 2];
        for (const n of wer3) rueckSetzen(this.state.flags, n, this.state.map);
      }
      // Codex OD S7: Flags, die erst nach dem Verlassen eines Ortes gelten (z. B. Noel merkt Idas Verschwinden beim nächsten Besuch)
      for (const r of this.state.content.kartenwechsel ?? []) if (this.realState.meets(r.wenn)) for (const f of r.sets_flags ?? []) this.realState.flags.add(f);
      this.state.map = mapId;
      if (reiseszene) zwState.flags.add(ZW_FLAG(reiseszene));
      this.state.spawn = spawn ?? 'default';
      this.state.position = null;
      this.state.emit('travel', mapId);
      this.scene.restart();
    });
  }

  /** Paket CN: Einwohner und Stände weichen ab Fahndungsstufe `fahndung.min` aus – das Gespräch beginnt dann nur mit dem genannten Knoten. */
  fahndungNode(def) {
    const f = def.fahndung;
    return f && (this.state.wanted ?? 0) >= (f.min ?? 2) ? f.node : undefined;
  }

  /** Paket CN: Ereignisse mit `visit_chance` erscheinen je Kartenbesuch nur mit dieser Wahrscheinlichkeit; einmal begonnen (`visit_started`) immer. */
  visitAllows(def) {
    if (def.visit_chance === undefined || (def.visit_started && this.state.flags.has(def.visit_started))) return true;
    this.visitRolls[def.id] ??= Math.random() < def.visit_chance;
    return this.visitRolls[def.id];
  }

  /** Paket BN: aktuelle Kollision (Boden + Hindernisse) und lebende Gegner für Rufvorschau und Hörweite. */
  setupSignalContext() {
    let cache = null;
    const grid = () => {
      const now = this.time.now;
      if (!cache || now - cache.at > 100) cache = { ...this.tap.blockedGrid(), at: now };
      return cache;
    };
    const ctx = {
      isWalkable: (map, x, y) => { if (map !== this.state.map) return false; const g = grid(); return x >= 0 && y >= 0 && x < g.w && y < g.h && !g.grid[y * g.w + x]; },
      listeners: (map) => (map !== this.state.map ? [] : this.roamers.list.filter((r) => r.alive).map((r) => ({ id: r.def.id ?? r.id, encounter: r.id, alive: true, tile: [Math.floor(r.body.x / TILE), Math.floor(r.body.y / TILE)] }))),
    };
    this.state.signalRouteContext = ctx;
    this.cleanups.push(() => { if (this.state.signalRouteContext === ctx) this.state.signalRouteContext = null; });
  }

  /** BN: Ruflinie (gold richtig, rot falsch), sichere Nischen grün, Suchzone rot umrandet; verblasst nach ein paar Sekunden. */
  showSignalRoute(r) {
    if (r.map !== this.state.map) return;
    this.signalGfx?.destroy();
    const g = this.add.graphics().setDepth(DEPTH.dark - 1);
    const color = r.form === 'linie_fehl' ? 0xe07a8a : r.form === 'linie_aktiv' ? 0xe8b860 : 0xabb3ae;
    g.fillStyle(color, 0.45);
    for (const [x, y] of r.tiles ?? []) g.fillRect(x * TILE + 5, y * TILE + 5, 6, 6);
    g.lineStyle(1, 0x9ad06a, 0.9);
    for (const [x, y] of r.safeTiles ?? []) g.strokeRect(x * TILE + 1, y * TILE + 1, TILE - 2, TILE - 2);
    g.lineStyle(1, 0xe07a8a, 0.9);
    for (const [x, y] of r.alarm?.tiles ?? []) g.strokeRect(x * TILE + 3, y * TILE + 3, TILE - 6, TILE - 6);
    this.signalGfx = g;
    this.tweens.add({ targets: g, alpha: 0, delay: 6000, duration: 1500, onComplete: () => { if (this.signalGfx === g) this.signalGfx = null; g.destroy(); } });
    if (r.alarm) this.roamers?.alarm(r);
  }

  /** BN: Schallschleusen liegen an den Ausgängen; wer hindurchgeht, verliert Bindung und Alarm. */
  checkLocks(delta) {
    const sr = this.state.content.signalRoutes;
    if (!sr || !this.player) return;
    this.lockT = (this.lockT ?? 0) - delta;
    if (this.lockT > 0) return;
    this.lockT = 300;
    const s = this.state;
    const px = Math.floor(this.player.x / TILE);
    const py = Math.floor((this.player.y - 3) / TILE);
    this.locksNear ??= new Set();
    for (const st of sr.stationen) {
      const l = st.lock;
      if (l.map !== s.map) continue;
      const near = Math.abs(l.tile[0] - px) + Math.abs(l.tile[1] - py) <= 2; // Ankunftsplatz und Türzugang liegen zwei Kacheln auseinander
      if (!near) { this.locksNear.delete(l.id); continue; }
      if (this.locksNear.has(l.id)) continue;
      this.locksNear.add(l.id);
      const r = s.enterLock(l.map, l.id);
      if (r.ok && r.ended.length) this.ui.showMessage('Schallschleuse', [r.text, ...r.ended.map((e) => e.text)].join('\n\n'));
    }
  }

  /** Pausiert die Welt und startet den Kampfbildschirm. `after(result)` läuft nach dem Kampf, `roamer` ist ein Gegner auf der Karte. */
  /** Pflicht-Kampftraining mit Holt (core/Lehrstunde.js) und Story-Einstieg (core/Einstieg.js): Gespräche, die von selbst starten. */
  checkTraining({ kampf = false } = {}) {
    einstiegMessen(this.state);
    const d = einstiegDialog(this.state, { kampf });
    if (!d || this.scene.isActive(this.combatKey) || this.state.pendingCombat) return;
    const npc = this.state.content.npcs?.[d.npc] ?? {};
    const name = npc.name ?? (d.npc === 'holt' ? 'Sergeant Holt' : 'Inspektorin Marlowe');
    this.ui.openDialogue({ ...npc, id: d.npc, name, dialogue: d.dialogue, start: d.node });
  }

  startCombat(id, after = null, { roamer = null, noLoot = false, pack = [], durch = 1 } = {}) {
    // Prüfbericht HW: Sofortsieg durch die Gestalt prüft den Spieler, der den Gegner berührt hat (durch, gemeinsame Karte zu zweit)
    const ehrfurcht = () => (durch === 2 && this.state.withPlayer ? this.state.withPlayer(2, () => this.state.awes?.(id), { quiet: true }) : this.state.awes?.(id));
    if (this.leaving || this.kampfStartet || this.scene.isActive(this.combatKey)) return;
    // Story-Einstieg: Kommt es zum ersten echten Kampf, bevor Holt da war, kommt erst Holt (core/Lehrstunde.js)
    if (!roamer && trainingVorKampf(this.state, id)) { this.state.pendingCombat = null; this.checkTraining({ kampf: true }); return; }
    // Kampfbilder kommen nach dem Start im Hintergrund (world/Nachladen.js); fehlt noch etwas, kurz warten statt Platzhalter
    if (!kampfbilderDa() && !ehrfurcht()) { this.kampfbilderAbwarten(() => this.startCombat(id, after, { roamer, noLoot, pack, durch })); return; }
    // Boss-Zwischenszene vor dem Kampf (data/bossSzenen.js): einmal je Spielstand, danach startet der Kampf wie gewohnt
    const bsVor = BOSS_SZENEN_KAEMPFE[id]?.vor;
    if (bsVor && this.ui?.bossSzene && !this.split && !this.state.flags.has(bossSzeneFlag(bsVor))) {
      this.state.flags.add(bossSzeneFlag(bsVor));
      if (!this.state.pendingCombat) this.state.combatBy = this.state.acting;
      this.state.pendingCombat = null; // sonst startet Ui.close beim Ende der Szene den Kampf ein zweites Mal
      this.player?.setVelocity(0, 0);
      this.p2?.setVelocity(0, 0);
      this.kampfStartet = true;
      this.ui.bossSzene(bsVor, () => {
        this.kampfStartet = false;
        this.state.pendingCombat = id; // hält combatBy fest (wer den Kampf ausgelöst hat)
        this.startCombat(id, after, { roamer, noLoot, pack });
      }, { halten: true }); // Schlussbild bleibt stehen, bis der Kampf aufgebaut ist (kein Aufblitzen der Karte)
      return;
    }
    // Ein vorgemerkter Kampf aus einem Gespräch (z. B. Widerstand gegen die Streife) kann sich eine Nacharbeit wünschen
    if (!after && this.combatHook) { after = this.combatHook; }
    this.combatHook = null;
    if (!this.state.pendingCombat) this.state.combatBy = this.state.acting;
    this.state.pendingCombat = null;
    // Pfadgestalt (ab Sequenz 4): Nicht-Pfadgänger und schwächere Wesen brechen beim Anblick zusammen, kein Kampf
    if (ehrfurcht()) {
      const c = new Combat(this.state, id);
      c.outcome = 'won';
      const result = c.finish({ deferLoot: !!roamer, noLoot });
      this.cameras.main.flash(250, 255, 240, 200);
      // Paket CP/CO: Reaktion nach Klasse (Bürger, Polizei, Händler, Tiere, schwache Pfadgänger) mit Furcht-Zeichen und Umfallen
      const fear = this.state.formFearReaction?.(id);
      const heim = !this.state.pathway?.form && this.state.heimkehrHier?.(); // Heimkehrer ab Seq 3 (core/Heimkehr.js)
      this.ui.toast?.(heim ? `${c.enc.name} erkennt, wer zurückgekehrt ist, und bricht zusammen.` : fear?.text ? `${c.enc.name}: ${fear.text}` : `${c.enc.name} bricht vor deiner Gestalt zusammen.`, 'good');
      if (roamer?.body) {
        const { x, y } = roamer.body;
        if (this.textures.exists('HG_furcht')) {
          const mark = this.add.image(x, y - 24, 'HG_furcht', HG_FURCHT[fear?.wirkung === 'fliehen' ? 'schreck' : 'ohnmacht'] ?? 5).setDepth(100 + y + 40);
          this.tweens.add({ targets: mark, y: y - 34, alpha: 0, duration: 1100, onComplete: () => mark.destroy() });
        }
        if (fear?.wirkung === 'umfallen' && this.textures.exists('HG_umfallen')) {
          const fall = this.add.sprite(x, y + 8, 'HG_umfallen', 0).setOrigin(0.5, 1).setDepth(100 + y + 8);
          if (!playSheetAnim(fall, 'HG_umfallen', 'loop', () => this.tweens.add({ targets: fall, alpha: 0, delay: 1500, duration: 600, onComplete: () => fall.destroy() }))) fall.destroy();
        }
      }
      if (roamer) this.roamers.afterCombat(roamer, result);
      this.refreshVisibility();
      if (result.travel && !this.state.testMarathonLaeuft) this.travelTo(result.travel.map, result.travel.spawn); // Kampf-Marathon (Testmodus): kein Ortswechsel
      after?.(result);
      return;
    }
    this.state.setSpiritVision(false);
    this.player.setVelocity(0, 0);
    this.player.anims.stop();
    this.p2?.setVelocity(0, 0);
    this.p2?.anims.stop();
    if (this.split) this.state.combatBy = this.splitRole; // Splitscreen: wer auf seiner Hälfte angegriffen wird, kämpft allein
    // Seb 2026-11-26: im Splitscreen (Pfadviertel) läuft der Kampf nur in der eigenen Hälfte, die andere spielt weiter
    const splitHalf = this.split ? this.splitRole : 0;
    const other = splitHalf ? null : this.splitOther();
    other?.scene.pause();
    this.kampfStartet = true; // Phaser führt launch erst am Anfang des nächsten Frames aus.
    this.scene.pause();
    if (splitHalf) this.realState.splitKampf = (this.realState.splitKampf ?? 0) | splitHalf; // Bits: 1 links, 2 rechts
    this.scene.launch(this.combatKey, {
      id,
      splitHalf,
      ui: this.ui,
      deferLoot: !!roamer,
      noLoot,
      pack: pack.map((p) => p.id), // Gegnergruppe: Begleiter des Anführers
      onDone: (result) => {
        this.kampfStartet = false;
        if (splitHalf) this.realState.splitKampf = (this.realState.splitKampf ?? 0) & ~splitHalf;
        this.scene.resume();
        if (other?.sys?.isPaused()) other.scene.resume();
        if (roamer) this.roamers.afterCombat(roamer, result);
        for (const p of pack) if (p.roamer?.alive) this.roamers.afterCombat(p.roamer, { ...result, loot: null }); // Beute der Gruppe liegt beim Anführer
        this.refreshVisibility();
        if (result.travel && !this.state.testMarathonLaeuft) this.travelTo(result.travel.map, result.travel.spawn); // Kampf-Marathon (Testmodus): kein Ortswechsel
        after?.(result);
      },
    });
  }

  /** Hält die Welt an, bis alle Kampfbilder da sind, und startet dann den Kampf (weiter). */
  kampfbilderAbwarten(weiter) {
    if (this.kampfWartet) return;
    this.kampfWartet = true;
    this.player?.setVelocity(0, 0);
    this.p2?.setVelocity(0, 0);
    const other = this.splitOther();
    const pauseOther = other?.sys.isActive();
    if (pauseOther) other.scene.pause();
    this.scene.pause();
    this.uiBase.kampfLaden?.(0, 1);
    let offen = true;
    const schliessen = () => {
      offen = false;
      this.kampfWartet = false;
      this.uiBase.kampfLaden?.(null);
      if (pauseOther && other.sys.isPaused()) other.scene.resume();
    };
    this.events.once('shutdown', schliessen);
    alleKampfbilder(this.game, (da, gesamt) => {
      if (offen) this.uiBase.kampfLaden?.(da, gesamt);
    }).then(() => {
      if (!offen) return;
      this.events.off('shutdown', schliessen);
      schliessen();
      this.scene.resume();
      weiter();
    });
  }
}
