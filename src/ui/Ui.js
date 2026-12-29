import { journalQuestVisible } from '../core/journal.js';
import { introTourKey } from './IntroTour.js';
import { startMenuPad } from './MenuPad.js';
import { menuFocusKey, isMenuField, menuFocusToken, restoreMenuFocus, menuControls, focusControl, scrollMenu } from './MenuFocus.js';
import { lesedauer } from '../core/Zugang.js';
import { cancelCapture } from '../core/Keymap.js';
import { cancelPadCapture } from '../core/PadMap.js';
import { NEWSPAPERS } from '../data/lore.js';
import { uiSound } from '../core/sounds.js';
import { FESTE } from '../core/Clock.js';
import { DIGEST_LABELS, digestSlowdown, fmtDigest } from '../core/Pathways.js';
import {
  UI_SKINS, P2_LOOKS, P2_CHOICE_URL, p2HeadUrl, p2PortraitUrl, KOOP2_TRENNUNG_URL, festBannerUrl, LOG_MARKERS, LOG_MARKERS_URL, SPRITE_BASE, endingImageUrl, caseFileUrl, QUEST_BANNERS, TITLE_LAYERS, ladenUrl, ARTIFACT_UI_URL, DANGER_URL, DANGER_BANNER,
} from '../world/assets.js';
import { MOOD_LABEL } from '../core/Relations.js';
import { koopGreeting } from '../core/Koop.js';
import { cityOf } from '../core/Travel.js';
import { installTestmodus, bindTestPause, closeTestReise } from './TestUi.js';
import { p2View } from '../core/Split.js';
import { showTitleMenu, showPauseMenu, titleKey } from './TitleMenu.js';
import { showAbspann, abspannKey, zeigeEndkarte } from './AbspannUi.js';
import { showChronik, chronikKey } from './ChronikUi.js';
import { zeigeZwischenszene, zwKey } from './Zwischenszene.js';
import { zeigeBossSzene, bsKey } from './BossSzene.js';
import { openChiffre, chiffreKey } from './ChiffreUi.js';
import { galerieMerke } from '../core/Galerie.js';
import { endeBildId } from './GalerieUi.js';
import { abspannOffen } from '../core/Abspann.js';
import { erfolgBanner } from './ErfolgeUi.js';
import { fallBilanzHtml, fallStempel, fallStempelArt, richtigeSpurMelden, glimmenMerken } from './LoesenFx.js';
import { fotoStart, FOTO_KEY } from './Fotomodus.js';
import { notizStart, notizKey, NOTIZ_ICON } from './PlaytestUi.js';
import { PT_KEY } from '../core/Playtest.js';
import {
  itemIcon, fmtRate, atlasIcon, portrait, sceneHtml, questUi, sourceFace, uiSprite, korrIcon, LONG_PRESS_MS, FOTO_ICON, touchIcon, setIcon, cropSkins, lootHtml, esc, paragraphs, STATUS_LABEL, setIconState, mixin,
  werteIcon,
} from './uiShared.js';
import { UiHud } from './UiHud.js';
import { UiDialog } from './UiDialog.js';
import { UiReise } from './UiReise.js';
import { UiNotizbuch } from './UiNotizbuch.js';
import { UiNotizbuchReiter } from './UiNotizbuchReiter.js';
import { UiRitual } from './UiRitual.js';
import { UiHandel } from './UiHandel.js';
import { UiKampf } from './UiKampf.js';
import { zeigeLadebild, ladeKontext, stadtName, LADE_TEXTE, ladebildAktiv } from './Ladebildschirm.js';
import { kernszeneFuer, kernszeneNachFlagge, KS_FLAG } from '../data/kernszenen.js';
import { LADE_STAEDTE } from '../data/ladetexte.js';
import { meldungenDrosseln, istFallEinstieg } from '../core/Einstieg.js';

// HTML-Oberfläche über dem Spiel-Canvas: HUD, Hinweise, Dialoge, Notizbuch,
// Stadtkarte und Enden. Text als HTML bleibt bei jeder Skalierung scharf.
// Die Klasse ist auf mehrere Dateien verteilt (UiHud, UiDialog, UiReise, UiNotizbuch,
// UiNotizbuchReiter, UiRitual, UiHandel, UiKampf); gemeinsame Hilfen in uiShared.js.

export { STATUS_LABEL } from './uiShared.js';

/** Seb 07.12. (Entscheidung 9): Hinweis unter falschen Enden (K1-Fälle mit Marke c<N>_wrong). */
export const ENDE_FALSCH_TEXT = 'Falsch gelöst. Die Spuren zeigten auf jemand anderen, und die Wahrheit bleibt im Dunkeln.';
export const endeFalsch = (end) => (end?.sets_flags ?? []).some((f) => /^c\d+_wrong$/.test(f));

/** Speicher-Symbol: Notizbuch mit Feder, 12×12 Pixel als SVG (scharf bei jeder Größe). */
const SPEICHER_ICON = `<svg class="sm-icon" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">
  <rect x="1" y="3" width="7" height="8" fill="#000"/><rect x="2" y="3" width="6" height="7" fill="#6b4a2e"/><rect x="2" y="3" width="1" height="7" fill="#3e2a1a"/>
  <rect x="4" y="5" width="3" height="1" fill="#e8d6a8"/><rect x="4" y="7" width="3" height="1" fill="#e8d6a8"/>
  <rect x="9" y="1" width="2" height="1" fill="#f2e6c8"/><rect x="8" y="2" width="2" height="1" fill="#f2e6c8"/><rect x="7" y="3" width="2" height="1" fill="#d8c8a0"/><rect x="6" y="4" width="2" height="1" fill="#d8c8a0"/><rect x="5" y="5" width="1" height="1" fill="#c9a24a"/>
</svg>`;

export class Ui {
  constructor(root, state, { onNewGame, onContinue, slots, activeSlot, berichtErstellen, onDeleteSlot, onQuitToTitle, backups, onRestoreBackup, autos, onRestoreAuto, onExportSlot, onImportSlot, kampfprotokoll = null, onExportKampfprotokoll = null }) {
    this.root = root;
    root.style.setProperty('--artui', `url(${new URL(ARTIFACT_UI_URL, document.baseURI).href})`);
    for (const [v, path] of Object.entries(UI_SKINS)) root.style.setProperty(`--${v}`, `url(${new URL(SPRITE_BASE + path, document.baseURI).href})`);
    cropSkins(root);
    this.state = state;
    setIconState(state);
    this.onNewGame = onNewGame;
    this.onContinue = onContinue;
    this.onQuitToTitle = onQuitToTitle; // Pausemenü: speichern und zurück ins Hauptmenü
    this.slots = slots;
    this.berichtErstellen = berichtErstellen;
    this.activeSlot = activeSlot;
    this.onDeleteSlot = onDeleteSlot;
    this.backups = backups ?? (() => []);
    this.onRestoreBackup = onRestoreBackup;
    this.autos = autos ?? (() => []); // rotierende Autospeicherstände (core/Spielstaende.js)
    this.onRestoreAuto = onRestoreAuto;
    this.onExportSlot = onExportSlot;
    this.onImportSlot = onImportSlot;
    this.kampfprotokoll = kampfprotokoll; // Kampfprotokoll (core/Kampfprotokoll.js), Export im Pausenmenü → Statistik
    this.onExportKampfprotokoll = onExportKampfprotokoll;
    this.modal = null; // 'title' | 'message' | 'dialogue' | 'notebook' | 'travel' | 'ending'
    this.blockedUntil = 0;
    this.selected = [];
    this.tab = 'quests';
    this.itemCat = 'alle';
    this.actor = 1; // wer das aktuelle Fenster bedient (Spieler 2 per Enter geöffnet)
    this.invPlayer = 1; // wessen Inventar im Notizbuch angezeigt wird

    root.innerHTML = `
      <div class="hud">
        <div class="hud-left">
          <div class="place"></div>
          <div class="pname p1name hidden"><img class="phead" alt="" width="12" height="12" src="${p2HeadUrl('player')}"><b>Spieler 1</b><span class="pseq"></span></div>
          <div class="meter hbar">${werteIcon('leben')}<span class="hudbar hp p1hp"></span></div>
          <div class="meter hbar">${werteIcon('nerven')}<span class="hudbar nerves p1nv"></span></div>
          <div class="meter hbar honor">${werteIcon('ansehen')}<span class="hudbar honor p1hon"></span></div>
          <div class="meter hbar digest hidden">${werteIcon('verdaut')}<span class="hudbar digest p1dg"></span></div>
          <div class="meter hbar unruhe hidden">${werteIcon('unruhe')}<span class="hudbar unruhe p1uf"></span></div>
          <div class="money"></div>
          <div class="overload hidden"></div>
          <div class="fahndung hidden"></div>
          <div class="signal hidden"></div>
          <div class="treffen hidden"></div>
          <div class="goal hidden"></div>
        </div>
        <div class="hud-right">
          <div class="hudbtns">
            <button class="hudbtn touch-only" data-hud="notebook">${touchIcon('notizbuch')}<span class="key">J</span> Notizbuch</button>
            <button class="hudbtn" data-hud="inventory">${touchIcon('inventar')}<span class="key">I</span> Inventar</button>
            <button class="hudbtn touch-only" data-hud="pathway">${touchIcon('faehigkeit')}<span class="key">P</span> Pfad</button>
            <button class="hudbtn hud-vision" data-hud="vision" title="Geistsicht (Q)">${touchIcon('geistsicht')}<span class="key">Q</span> Geistsicht</button>
            <button class="hudbtn touch-only hud-foto" data-hud="foto" title="Fotomodus">${FOTO_ICON}<span class="key">K</span> Foto</button>
            <button class="hudbtn touch-only hud-notiz" data-hud="notiz" title="Playtest-Notiz">${NOTIZ_ICON}<span class="key">N</span> Notiz</button>
            <button class="hudbtn" data-hud="menu">${setIcon('zahnrad', 'touch-only')}<span class="key">Esc</span> Menü</button>
          </div>
          <div class="hud-p2 hidden">
            <div class="pname p2name"><img class="phead p2head" alt="" width="12" height="12"><b>Spieler 2</b><span class="p2state"></span><span class="pseq p2seq"></span></div>
            <div class="meter hbar">${werteIcon('leben')}<span class="hudbar hp p2hp"></span></div>
            <div class="meter hbar">${werteIcon('nerven')}<span class="hudbar nerves p2nv"></span></div>
            <div class="meter hbar digest p2digest hidden">${werteIcon('verdaut')}<span class="hudbar digest p2dg"></span></div>
            <div class="meter hbar unruhe p2unruhe hidden">${werteIcon('unruhe')}<span class="hudbar unruhe p2uf"></span></div>
            <div class="overload p2load hidden"></div>
          </div>
        </div>
        <div class="uhr"></div>
        <div class="vision-tag">Geistsicht</div>
        <div class="talentbar hidden" data-tbar="1"></div>
        <div class="talentbar p2 hidden" data-tbar="2"></div>
      </div>
      <button class="prompt hidden" data-tr="prompt"></button>
      <button class="prompt prompt2 hidden" data-tr="prompt"></button>
      <div class="toasts"></div>
      <div class="klanghinweise" aria-live="polite"></div>
      <div class="layer"></div>
      <div class="einstieg-tipp hidden" role="note" aria-live="polite"></div>
      <div class="floats"></div>`;
    this.$ = (sel) => root.querySelector(sel);
    this.layer = this.$('.layer');

    state.on('composure', (v) => this.updateComposure(v));
    state.on('vision', (on) => root.classList.toggle('vision', on));
    state.on('notice', (t) => { this.toast(t, 'warn'); if (/^Zu schwer/.test(t)) this.sfx(uiSound('notebook', 'heavy')); });
    state.on('clue', (id) => this.toast(`Neuer Hinweis: ${state.clue(id).name}`));
    state.on('lexikon', (e) => {
      if (meldungenDrosseln(state)) return; // Story-Einstieg: im ersten Fall gesammelt, eine Meldung nach dem Fall (lexikonSammelMeldung)
      this.toast(`Neu im Lexikon: ${e.name} (Notizbuch → Lexikon)`, 'gold');
      const now = Date.now(); // 29.11.: Merkton, mehrere Einträge auf einmal klingen nur einmal
      if (!(now - (this._lexKlang ?? 0) < 1500)) { this._lexKlang = now; this.sfx('ui_lexikon_neu'); }
    }); // sagt dazu, wo man es findet (Einstieg 2026-11-29)
    // Codex DL: neuer Erfolg – Einblendung mit Icon (still nachgetragene melden sich nicht)
    state.on('erfolg', (def) => erfolgBanner(this, def));
    state.on('cross', ({ fact, case: c }) => {
      const title = state.content.cases.find((x) => x.id === c)?.title.split(':')[0] ?? 'einem anderen Fall';
      this.toast(`Querverbindung: „${state.fact(fact).text}“ gehört auch zu ${title}`, 'gold');
    });
    state.on('fact', ({ id, status }) => {
      if (status === 'likely') glimmenMerken(this, id); // Lösen belohnender: glimmt beim nächsten Öffnen der Fallakte
      if (status === 'likely') this.toast(`Bestätigt: ${state.fact(id).text}`, 'gold');
      if (status === 'refuted') this.toast(`Widerlegt: ${state.fact(id).text}`, 'warn');
    });
    state.on('conclusion', (id) => { this.toast(`Schlussfolgerung: ${state.deduction(id).name}`, 'gold'); richtigeSpurMelden(this, id); });
    state.on('honor', ({ delta, reason }) => { this.toast(`${delta > 0 ? '+' : ''}${delta} Ansehen${reason ? `: ${reason}` : ''}`, delta > 0 ? 'honor' : 'warn'); this.updateHonor(); });
    state.on('rank', ({ rank, up }) => this.toast(`${up ? 'Neuer Rang' : 'Rang verloren'}: ${rank.name}`, up ? 'gold' : 'warn'));
    state.on('conclusion', (id) => this.kernszene(kernszeneFuer(state, { schluss: id }))); // Enthüllungs-Szene (data/kernszenen.js)
    state.on('quest', ({ id, status }) => {
      const q = state.quest(id);
      if (status === 'active') this.toast(`Neuer Auftrag: ${q.title}`, 'quest', QUEST_BANNERS.active);
      if (status === 'active') this.kernszene(kernszeneFuer(state, { quest: id })); // Kernszene zum Auftakt (data/kernszenen.js)
      if (status === 'done') this.toast(`Auftrag erledigt: ${q.title}`, 'quest', QUEST_BANNERS.done);
      if (status === 'failed' && (q.verfaellt_mit || q.abschluss_ohne_abgabe) && journalQuestVisible(state, id)) this.toast(`Auftrag verfallen: ${q.title}`, 'quest'); // nicht für Aufträge längst verlassener Städte
      if (status === 'done' && (id === 'case_01' || id === 'report_01') && istFallEinstieg(state)) setTimeout(() => this.lexikonSammelMeldung(), 0);
    });
    state.on('ending', (id) => { this.pendingEnding = id; });
    state.on('hp', () => this.updateHp());
    state.on('item', ({ id, delta }) => {
      if (id === 'k3a_signalgeraet') this.updateSignal();
      if (this.modal === 'combat') return;
      const it = state.item(id);
      const who = state.acting === 2 ? 'Spieler 2: ' : '';
      if (delta > 0) this.toast(`${who}Erhalten: ${it.name}${delta > 1 ? ` ×${delta}` : ''}`, 'item');
      else if (it.kind !== 'consumable') this.toast(`${who}Abgegeben: ${it.name}`, 'warn');
    });

    state.on('money', ({ delta, reason }) => {
      this.updateMoney();
      if (this.modal === 'combat' || this.modal === 'shop') return;
      this.toast(`${delta > 0 ? '+' : ''}${delta} Schilling${reason ? `: ${reason}` : ''}`, delta > 0 ? 'item' : 'warn');
    });
    state.on('unruhe', () => (state.acting === 2 ? this.updateP2() : this.updateUnruhe()));
    state.on('signal', ({ charges, delta }) => {
      this.updateSignal();
      this.toast(delta > 0 ? `Rufladungen aufgefüllt: ${charges} von 3` : `Rufladung verbraucht: noch ${charges} von 3`, delta > 0 ? 'item' : 'warn');
    });
    state.on('wanted', ({ level, delta, reason }) => {
      this.updateWanted();
      this.toast(`Fahndungsstufe ${level}${reason ? `: ${reason}` : ''}`, delta > 0 ? 'warn' : 'item');
    });
    state.on('newspaper', (p) => this.toast(`${NEWSPAPERS[p.zeitung] ?? 'Zeitung'}: „${p.title}“ (Notizbuch → Zeitung)`, 'gold'));
    // CK: Jahreszeit und Festtage melden sich kurz (Zeilen aus texte.json → hud); nur bei echtem Wechsel, nicht beim Laden
    state.on('season', ({ season, day }) => {
      const key = `${season}:${day}`;
      if (this.seasonSeen === undefined) { this.seasonSeen = key; return; }
      if (this.seasonSeen === key) return;
      this.seasonSeen = key;
      const lines = state.content.festeLeben?.hud?.[`fs_${season}`] ?? [];
      const fest = Object.keys(FESTE).find((f) => state.flags.has(`fs_fest_${f}_aktiv`));
      const text = fest ? `${FESTE[fest].name}: Heute feiert ${FESTE[fest].city === 'kettlegate' ? 'Kettlegate' : FESTE[fest].city === 'wexmoor' ? 'Wexmoor' : 'Dunscar'}.`
          : lines[(day - 1) % Math.max(1, lines.length)];
      if (text) this.toast(text, 'gold');
    });
    state.on('relation', ({ name, delta, mood, changed }) => {
      if (changed) this.toast(`${name} ist dir gegenüber jetzt ${MOOD_LABEL[mood].toLowerCase()}.`, mood === 'feindselig' ? 'warn' : 'item');
      else this.toast(`${name} ${delta > 0 ? 'hält mehr von dir' : 'hält weniger von dir'}.`, delta > 0 ? 'item' : 'warn');
    });
    state.on('bond', ({ name, value, delta, status, companion }) => {
      if (companion) { this.toast(`${name} ${delta > 0 ? 'vertraut dir mehr' : 'vertraut dir weniger'}.`, delta > 0 ? 'item' : 'warn'); return; }
      const max = state.lonerRules()?.friend_at ?? 3;
      if (status === 'freund') this.toast(`${name} ist jetzt dein Freund.`, 'item');
      else if (status === 'feind') this.toast(`${name} ist jetzt dein Feind.`, 'warn');
      else this.toast(`${name}: ${delta > 0 ? 'Vertrauen' : 'Misstrauen'} (${value > 0 ? '+' : ''}${value} von ±${max})`, delta > 0 ? 'item' : 'warn');
    });
    this.digestAcc = {};
    state.on('digest', ({ delta, kind, player = 1 }) => {
      this.updateUnruhe();
      if (player === 2) this.updateP2();
      // Rückmeldung: welche Handlung hat verdaut? Geistsicht sammelt, bis es sich lohnt.
      const key = `${player}:${kind}`;
      this.digestAcc[key] = (this.digestAcc[key] ?? 0) + delta;
      const acc = this.digestAcc[key];
      // Auf tiefen Sequenzen tröpfelt die Verdauung: die Meldung kommt entsprechend früher
      if (acc < (kind === 'vision' ? 5 : 1) * digestSlowdown(state.pathway.seq) && state.pathway.digestion < 100) return;
      this.digestAcc[key] = 0;
      if (this.modal === 'combat') return;
      this.toast(`${player === 2 ? 'Spieler 2: ' : ''}+${fmtDigest(acc)} % verdaut: ${DIGEST_LABELS[kind] ?? kind}`, 'digest');
    });
    state.on('digested', ({ seq, player = 1 }) => this.toast(`${player === 2 ? 'Spieler 2: ' : ''}${seq <= 8 ? 'Bereit für den nächsten Trank. Die Formel gibt es auf geheimen Treffen, selten bei Kittering.' : 'Bereit für den nächsten Trank. Kittering hat die Formel.'}`, 'gold'));
    // Geheime Treffen: Ankündigung und Uhr im HUD
    state.on('gathering', ({ text, open }) => {
      this.updateGathering();
      if (this.modal === 'combat') return;
      this.toast(text, open ? 'gold' : 'warn');
    });
    this.gatheringTimer = setInterval(() => { this.updateGathering(); this.updateUhr(); }, 1000);
    state.on('ascend', () => { this.updateUnruhe(); this.updateHp(); });
    state.on('lostcontrol', ({ text, player = 1, corrupted = [] }) => {
      this.updateHp();
      this.updateUnruhe();
      this.updateP2();
      const title = player === 2 ? 'Kontrollverlust: Spieler 2' : 'Kontrollverlust';
      // Im Kampf oder in einem anderen Fenster: Die Tentakel kommen, sobald es zu ist
      if (this.modal) { this.pendingLost = { title, text, corrupted, player }; return; }
      this.showCorruption(title, text, corrupted, player);
    });
    // Bleibende Macken: knapp am Kontrollverlust vorbei, etwas ist geblieben
    state.on('macke', ({ text, player = 1 }) => {
      const title = player === 2 ? 'Spieler 2: Bleibende Macke' : 'Bleibende Macke';
      if (this.modal) this.toast(title, 'warn');
      else this.showMessage(title, text);
    });
    state.on('cleansed', ({ id }) => this.toast(`${this.state.item(id)?.name ?? 'Das Stück'} ist gereinigt.`, 'gold'));
    // Flüstern bei hoher Unruhe
    this.whisperTimer = setInterval(() => {
      if (this.modal || state.unruhe < 60 || !this.scene) return;
      const lines = ['Jemand flüstert deinen Namen.', 'Die Schatten am Rand deines Blicks bewegen sich.', 'Deine Hände zittern. Ein Ruhetee würde helfen.', 'Du hörst ein Lachen, das niemandem gehört.'];
      this.toast(lines[Math.floor(Math.random() * lines.length)], 'warn');
    }, 22000);

    ['track', 'changed', 'quest', 'clue', 'conclusion', 'travel', 'vision'].forEach((ev) => state.on(ev, () => this.updateGoal()));
    ['item', 'changed', 'pathway'].forEach((ev) => state.on(ev, () => this.updateLoad()));
    ['party', 'hp', 'composure', 'item', 'changed'].forEach((ev) => state.on(ev, () => this.updateP2Soon())); // gebündelt, höchstens einmal je Bild
    window.addEventListener('keydown', (e) => this.onKey(e), true);
    startMenuPad(this); // Gamepad in Menüs, Notizbuch, Abspann, Meldungen; Start öffnet das Pausenmenü (MenuPad.js)
    installTestmodus(this);
    this.bindTouch();
    this.bindTalentBar();
    this.updateComposure(state.composure);
    this.updateHonor();
    this.updateHp();
    this.updateMoney();
    this.updateUnruhe();
  }

  // --- Handy / Touch -----------------------------------------------------------

  /** Touch-Modus: Tastenhinweise ausblenden, Kampfknöpfe zeigen. Schaltet sich beim ersten Fingertipp ein. */
  setTouch(on) {
    if (globalThis.nebelDesktop?.istDeck) on = false; // Deck-Touchscreen behält das Gamepad-Layout.
    if (this.touch === on) return;
    this.touch = on;
    document.documentElement.classList.toggle('touch', on);
  }

  bindTouch() {
    this.setTouch(!!window.matchMedia?.('(pointer: coarse)').matches);
    window.addEventListener('touchstart', () => this.setTouch(true), { passive: true, capture: true });
    // HUD-Knöpfe (statt J, I, P, Q, Esc)
    this.root.querySelectorAll('[data-hud]').forEach((b) => {
      b.onclick = () => {
        if (!this.scene || this.isBlocking()) return;
        const a = b.dataset.hud;
        if (a === 'menu') this.openPause();
        else if (a === 'foto') fotoStart(this);
        else if (a === 'notiz') notizStart(this);
        else this.scene.pending = a;
      };
    });
    // Hinweis unten antippen = E
    this.$('.prompt').onclick = () => { if (this.scene && !this.isBlocking()) this.scene.pending = 'interact'; };
    // Einstieg: Tipp/Klick aufs Ziel öffnet das Notizbuch beim passenden Reiter (am Handy der einzige Weg ohne J)
    this.$('.goal').onclick = () => this.zielAntippen();
    // Jeder Knopf mit data-key wirkt wie die Taste (G Tasche wechseln, ← → Untertabs usw.)
    this.root.addEventListener('click', (e) => {
      const b = e.target.closest?.('[data-key]');
      if (!b || !this.root.contains(b)) return;
      e.preventDefault();
      this.onKey({ key: b.dataset.key, fromGuest: e.fromGuest, repeat: false, preventDefault() {}, stopPropagation() {} });
    });
    // Ein Tipp, der in der Welt oder im Kampf etwas auslöst, darf nicht gleich im neu geöffneten Fenster weiterklicken
    const release = () => { if (this.clickHold === Infinity) this.clickHold = performance.now() + 250; };
    window.addEventListener('pointerup', release, true);
    window.addEventListener('pointercancel', release, true);
    window.addEventListener('click', (e) => {
      if (!this.clickHold) return;
      const live = performance.now() <= this.clickHold;
      this.clickHold = 0; // nur den einen Klick dieses Tipps schlucken
      if (live && this.root.contains(e.target)) { e.preventDefault(); e.stopPropagation(); }
    }, true);
    // Kampf: irgendwo tippen = Takt / Weiter (E). Ausweichen und Parieren haben eigene Knöpfe.
    window.addEventListener('pointerdown', (e) => {
      if (this.modal !== 'combat' || !this.combatScene) return;
      if (e.button > 0 || e.target.closest?.('button, .cb-menu, .combat [data-tip]')) return; // Zustände antippen erklärt sie, statt weiterzuschalten
      if (this.combatScene.onKey('confirm', 1)) this.holdClicks();
    }, true);
    this.bindLongPressTips();
    // Vollbild: Knopf aktualisieren, wenn sich der Zustand ändert
    document.addEventListener('fullscreenchange', () => this.root.querySelectorAll('[data-act=fullscreen]').forEach((b) => { b.innerHTML = this.fullscreenLabel(); }));
  }

  /**
   * Handy: Viele Werte stehen nur im Hinweistext (title), den die Maus beim Drüberfahren zeigt (Schnellleiste, Ausrüstung
   * am Körper, Zutaten, Beute, Beziehungen ...). Langes Drücken zeigt ihn als Blase; der Tipp löst dann nichts aus.
   */
  bindLongPressTips() {
    let lp = null;
    const cancel = () => { if (lp) clearTimeout(lp.timer); lp = null; };
    this.root.addEventListener('pointerdown', (e) => {
      this.hideTip();
      cancel();
      if (e.pointerType !== 'touch') return;
      const el = e.target.closest?.('[title], [data-tip]');
      if (!el || !this.root.contains(el) || !(el.getAttribute('title') || el.dataset.tip)) return;
      if (el.dataset.tip && el.closest('.combat')) { this.showTip(el); return; } // Kampf: Zustände erklären sich schon beim Antippen
      lp = { x: e.clientX, y: e.clientY, timer: setTimeout(() => { this.holdClicks(); this.showTip(el); lp = null; }, LONG_PRESS_MS) };
    }, true);
    this.root.addEventListener('pointermove', (e) => { if (lp && Math.hypot(e.clientX - lp.x, e.clientY - lp.y) > 10) cancel(); }, true);
    window.addEventListener('pointerup', cancel, true);
    window.addEventListener('pointercancel', cancel, true);
  }

  /** Hinweisblase über (oder unter) einem Element, innerhalb des Bildes gehalten. */
  showTip(el) {
    this.hideTip();
    const text = el.getAttribute('title') || el.dataset?.tip;
    if (!text) return;
    const tip = document.createElement('div');
    tip.className = 'tip-bubble';
    tip.textContent = text;
    this.root.appendChild(tip);
    const box = this.root.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const w = tip.offsetWidth;
    const h = tip.offsetHeight;
    const gap = 6;
    const left = Math.max(2, Math.min(box.width - w - 2, r.left - box.left + r.width / 2 - w / 2));
    const above = r.top - box.top - h - gap;
    const top = above >= 2 ? above : Math.min(box.height - h - 2, r.bottom - box.top + gap);
    tip.style.left = `${left}px`;
    tip.style.top = `${top}px`;
    this.tipEl = tip;
    this.tipTimer = setTimeout(() => this.hideTip(), 4000);
  }

  hideTip() {
    clearTimeout(this.tipTimer);
    this.tipEl?.remove();
    this.tipEl = null;
  }

  /** Klicks bis kurz nach dem Loslassen schlucken (siehe bindTouch). */
  holdClicks() { this.clickHold = Infinity; }

  canFullscreen() {
    // Desktop: Menüknopf und F11 verwenden denselben Fensterzustand statt zwei Vollbildebenen.
    if (globalThis.nebelDesktop) return true;
    const d = document.documentElement;
    return !!(d.requestFullscreen || d.webkitRequestFullscreen);
  }

  isFullscreen() { return globalThis.nebelDesktop?.istVollbild() ?? !!(document.fullscreenElement || document.webkitFullscreenElement); }

  fullscreenLabel() { return this.isFullscreen() ? 'Vollbild beenden' : 'Vollbild'; }

  /** Vollbild an/aus. Auf dem iPhone gibt es das im Browser nicht: dort Hinweis auf „Zum Home-Bildschirm“. */
  toggleFullscreen() {
    if (globalThis.nebelDesktop) return globalThis.nebelDesktop.vollbild();
    const d = document.documentElement;
    if (this.isFullscreen()) {
      (document.exitFullscreen ?? document.webkitExitFullscreen)?.call(document);
      return;
    }
    if (!this.canFullscreen()) {
      this.showMessage('Vollbild', 'Dein Browser erlaubt hier kein Vollbild (so ist das auf dem iPhone).\n\nSo geht es trotzdem: Tippe in Safari unten auf „Teilen“ (Viereck mit Pfeil) und dann auf „Zum Home-Bildschirm“. Starte Nebelakten danach über das neue Symbol: Dann läuft das Spiel ohne Adressleiste, im Querformat über den ganzen Bildschirm.', { footer: 'Der Spielstand bleibt erhalten.' });
      return;
    }
    const req = d.requestFullscreen ?? d.webkitRequestFullscreen;
    Promise.resolve(req.call(d, { navigationUI: 'hide' }))
      .then(() => screen.orientation?.lock?.('landscape'))
      .catch(() => {});
  }

  isBlocking() {
    return this.modal !== null || performance.now() < this.blockedUntil || (!!this.isHalf && this.base.isBlocking()); // Hälfte: auch ein Fenster über beiden blockiert
  }

  /**
   * Splitscreen im Pfadviertel (Seb 2026-11-26): jede Bildhälfte hat ihre eigene Fensterebene für Gespräche, Läden, Beute und
   * Kampf, als verkleinerte Kopie der ganzen Oberfläche. So kann einer kämpfen, während der andere redet, handelt oder selbst
   * kämpft. Die Hälfte ist ein Objekt mit Ui als Prototyp: alle Methoden gelten, aber Fenster, Kampf und Spielstand
   * (rechts: p2View, dauerhaft Spieler 2) gehören ihr. HUD, Hinweise und Meldungen bleiben gemeinsam.
   */
  half(n) {
    if (this.isHalf) return this.base.half(n);
    this.halves ??= {};
    if (this.halves[n]) return this.halves[n];
    const box = document.createElement('div');
    box.className = `half-ui half-${n}`;
    box.innerHTML = '<div class="layer"></div><div class="floats"></div>';
    this.root.appendChild(box);
    const h = Object.create(this);
    Object.assign(h, {
      isHalf: n, base: this, box, layer: box.querySelector('.layer'), floatsBox: box.querySelector('.floats'),
      modal: null, combatScene: null, combatMenuOpen: null, blockedUntil: 0, keysBlockedUntil: 0, clickHold: 0, actor: n,
      state: n === 2 ? p2View(this.state) : this.state,
    });
    if (n === 2) h.setPrompt = (text, _key, kind) => Ui.prototype.setPrompt2.call(h, text, 'Enter', kind); // rechts: eigener Hinweis
    this.halves[n] = h;
    return h;
  }

  /** Splitscreen vorbei: die Fensterebenen der Hälften verschwinden. */
  dropHalves() {
    for (const h of Object.values(this.halves ?? {})) h.box.remove();
    this.root.classList.remove('cb1', 'cb2');
    this.halves = null;
  }

  /** Splitscreen: Taste für Spieler 2 (rechts: Enter, Pfeile, Ziffernblock)? */
  static p2Key(e) {
    return !!e.fromGuest || e.key === 'Enter' || !!e.key?.startsWith('Arrow') || !!e.code?.startsWith('Numpad');
  }

  /** Kapitel 4: Splitscreen an/aus (Hinweise links und rechts statt in der Mitte). */
  setSplit(on) {
    if (this.isHalf) return this.base.setSplit(on);
    // Auch solo können lange Hinweise in K4/K5 das letzte Talent verdecken.
    const city = this.state?.content?.maps?.[this.state.map]?.city;
    const hoch = on || city === 'calderwick' || city === 'briarholt';
    if (hoch || this.hoheHinweise) {
      for (const el of this.root.querySelectorAll('.prompt')) el.style.bottom = hoch ? '4em' : '';
    }
    this.hoheHinweise = hoch;
    this.root?.classList?.toggle('split', !!on);
    if (!on) { this.scene2 = null; this.setPrompt2(null); this.dropHalves(); }
  }

  /** Welt, in der ein Spieler gerade handelt (im Splitscreen hat Spieler 2 seine eigene). */
  actScene(n = this.actor) {
    return n === 2 && this.scene2?.sys?.isActive() ? this.scene2 : this.scene;
  }

  /**
   * Gamepad-Knopf neben dem Aktionshinweis (E = Spieler 1, Enter = Spieler 2), nur wenn dieser Spieler ein Gamepad hat
   * (ui/PadInput.js padOwner): allein jedes Gamepad; lokal zu zweit gehört ein einzelnes Gamepad Spieler 2, mit zweien hat jeder seins.
   */
  promptPad(key) {
    const n = typeof navigator !== 'undefined' && navigator.getGamepads ? [...navigator.getGamepads()].filter((p) => p && p.connected !== false).length : 0;
    const koop = !!this.state.hasP2?.() && !this.onlineP2;
    if (key === 'E' && (!koop || n >= 2)) return '<span class="key pad-only" data-pad="A">A</span>';
    if (key === 'Enter' && koop) return '<span class="key pad-only" data-pad="A" data-pp="2">A</span>';
    return '';
  }

  /** Hinweis der rechten Hälfte (Spieler 2 im Splitscreen). */
  setPrompt2(text, key = 'Enter', kind = '') {
    const el = this.$('.prompt2');
    if (!el) return;
    if (!text || this.modal) { el.classList.add('hidden'); return; }
    const stamp = `${text}|${this.promptPad(key)}`;
    if (el.dataset.text !== stamp) {
      el.dataset.text = stamp;
      const icon = kind === 'npc' ? 'sprechen' : kind === 'loot' ? 'hand' : 'lupe';
      el.innerHTML = `${uiSprite('interact', `${icon}0`, 1 / 16, 'promptico')}<span class="key">${esc(key)}</span>${this.promptPad(key)} ${esc(text)}`;
    }
    el.classList.remove('hidden');
  }

  setPrompt(text, key = 'E', kind = '') {
    // Der Hinweis gehört zum festen HUD. Nur die Fensterebene wird neu aufgebaut.
    const el = this.promptEl ??= this.$('.prompt:not(.prompt2)');
    const hidden = !text || !!this.modal;
    el.classList.toggle('hidden', hidden);
    if (hidden) return;
    const pad = this.promptPad(key);
    if (el.dataset.text !== text || el.dataset.key !== key || el.dataset.pad !== pad) {
      el.dataset.text = text;
      el.dataset.key = key;
      el.dataset.pad = pad;
      // Grundpaket: animiertes Symbol (07_05) – sprechen, aufheben oder untersuchen
      const icon = kind === 'npc' ? 'sprechen' : kind === 'loot' || /aufheben|nehmen|einstecken|öffnen/i.test(text) ? 'hand' : 'lupe';
      el.innerHTML = `${uiSprite('interact', `${icon}0`, 1 / 16, 'promptico')}<span class="key">${esc(key)}</span>${pad} ${esc(text)}`;
    }
  }

  /** Paket BV: Ankündigungsbanner eines Festes (ui/fest_<id>_banner.png, freie Mitte 96x16 für den Text). */
  festBanner(id, name) {
    const old = this.$('.festbanner');
    old?.remove();
    const el = document.createElement('div');
    el.className = 'festbanner';
    el.style.backgroundImage = `url(${festBannerUrl(id)})`;
    el.innerHTML = `<span>${esc(name)}</span>`;
    this.root.appendChild(el);
    setTimeout(() => el.classList.add('out'), 4200);
    setTimeout(() => el.remove(), 4900);
  }

  /**
   * Speicher-Symbol (29.11.): kleines Buch mit Feder unten rechts. 'ok' blinkt kurz nach dem Autospeichern auf
   * (grund steht als Tooltip daneben), 'fail' bleibt rot stehen, bis das Speichern wieder klappt (main.js setSaveOk).
   */
  saveMark(kind = 'ok', grund = '') {
    const now = Date.now();
    if (kind !== this.saveSoundKind || now - (this.saveSoundAt ?? -Infinity) >= 1500) {
      this.sfx(uiSound('pause', kind === 'fail' ? 'error' : 'save'));
      this.saveSoundKind = kind;
      this.saveSoundAt = now;
    }
    let el = this.root.querySelector(':scope > .speichermarke');
    if (!el) {
      el = document.createElement('div');
      el.className = 'speichermarke';
      el.setAttribute('role', 'status');
      this.root.appendChild(el);
    }
    clearTimeout(this.saveMarkTimer);
    const fail = kind === 'fail';
    el.innerHTML = `${SPEICHER_ICON}<span class="sm-text">${fail ? 'Nicht gespeichert: Browser-Speicher voll oder gesperrt' : 'Gespeichert'}</span>`;
    el.title = fail ? '' : grund;
    el.classList.toggle('fail', fail);
    el.classList.remove('an');
    void el.offsetWidth; // Einblenden neu starten
    el.classList.add('an');
    if (!fail) this.saveMarkTimer = setTimeout(() => el.classList.remove('an'), 1800);
  }

  toast(text, kind = '', banner = null) {
    // Story-Einstieg (core/Einstieg.js): im ersten Fall eine Meldung nach der anderen statt eines Stapels
    if (meldungenDrosseln(this.state)) {
      this._toastWarte ??= [];
      if (this._toastWarte.some((t) => t.text === text) || this._toastAktiv?.text === text) return;
      if (this._toastAktiv) { this._toastWarte.push({ text, kind, banner }); return; }
    }
    const box = this.$('.toasts');
    while (box.children.length > 5) box.firstElementChild.remove();
    const el = document.createElement('div');
    el.className = `toast ${kind}`;
    el.textContent = text;
    if (kind === 'honor' || (kind === 'warn' && /Ansehen/.test(text))) el.insertAdjacentHTML('afterbegin', uiSprite('reppop', kind === 'honor' ? 'up' : 'down', 1 / 16, 'toastico'));
    // Aufträge: gemaltes Banner (160x32) über dem Text
    if (banner) { el.classList.add('with-banner'); el.insertAdjacentHTML('afterbegin', questUi('qbanner', banner, 1 / 16)); }
    box.appendChild(el);
    const warten = this._toastWarte?.length ?? 0;
    const dauer = warten > 2 ? lesedauer(2200) : lesedauer(3200); // Barrierefreiheit: Lesezeit; bei langer Schlange etwas kürzer
    if (meldungenDrosseln(this.state) || warten) {
      const eintrag = { text };
      this._toastAktiv = eintrag;
      setTimeout(() => {
        if (this._toastAktiv === eintrag) this._toastAktiv = null;
        const n = this._toastWarte?.shift();
        if (n) this.toast(n.text, n.kind, n.banner);
      }, dauer + 250);
    }
    setTimeout(() => el.classList.add('out'), dauer);
    setTimeout(() => el.remove(), dauer + 600);
  }

  /** Story-Einstieg: nach Fall 1 eine Sammelmeldung für die Lexikon-Einträge, die während des Falls still dazukamen. */
  lexikonSammelMeldung() {
    if (meldungenDrosseln(this.state) || this._lexGemeldet) return;
    const n = this.state.lexikonNeu?.().length ?? 0;
    this._lexGemeldet = true;
    if (!n) return;
    this.toast(n === 1 ? 'Ein neuer Eintrag im Lexikon (Notizbuch → Lexikon)' : `${n} neue Einträge im Lexikon (Notizbuch → Lexikon)`, 'gold');
    this.sfx('ui_lexikon_neu');
  }

  /** Barrierefreiheit: Klang-Hinweis als Untertitel am unteren Bildrand (core/KlangHinweise.js). Gleiche Hinweise kurz hintereinander nur einmal. */
  klangHinweis(text) {
    const box = this.$('.klanghinweise');
    if (!box || !text) return;
    const jetzt = Date.now();
    this.klangZuletzt ??= new Map();
    const alt = [...box.children].find((c) => c.dataset.text === text && !c.classList.contains('out'));
    if (alt || jetzt - (this.klangZuletzt.get(text) ?? -1e9) < 1500) return;
    this.klangZuletzt.set(text, jetzt);
    while (box.children.length > 2) box.firstElementChild.remove();
    const el = document.createElement('div');
    el.className = 'klanghinweis';
    el.dataset.text = text;
    el.textContent = text;
    box.appendChild(el);
    const dauer = lesedauer(2600);
    setTimeout(() => el.classList.add('out'), dauer);
    setTimeout(() => el.remove(), dauer + 500);
  }

  badge(status) {
    return status && STATUS_LABEL[status] ? `<span class="badge ${status}">${atlasIcon(LOG_MARKERS_URL, LOG_MARKERS[status], 7)}${STATUS_LABEL[status]}</span>` : '';
  }

  // --- Modale Fenster --------------------------------------------------------

  /** Paket Y: Klang der Oberfläche (still ohne Audio). */
  sfx(id, opts) {
    if (id) this.audio?.play(id, opts);
  }

  open(kind, html, cls = '') {
    // Splitscreen-Kampf: die andere Hälfte darf das Kampfmenü nicht überdecken (sollte durch die Sperren gar nicht vorkommen)
    const focus = menuFocusToken(this);
    this.rememberScroll();
    if (kind !== 'notebook') this.flushItemsSeen(); // Inventar verlassen: „neu“ gilt als gesehen
    // Y: ein Fenster klingt beim Öffnen (Karte entfalten, Notizbuch blättern, Schublade), nicht bei jedem Neuaufbau
    if (this.modal !== kind) { this.sfx(this.nextOpenSound ?? uiSound(kind)); }
    this.nextOpenSound = null;
    this.modal = kind;
    this.layer.classList.remove('has-titlescene', 'tm-layer', 'pm-layer');
    this.layer.onpointermove = null;
    // data-tr: Fensterart als Szene für Kontext-Übersetzungen („@abspann Zu zweit“, core/I18n.js)
    this.layer.innerHTML = `<div class="panel ${cls}" data-tr="${kind}">${html}</div>`;
    this.setPrompt(null);
    this.restoreScroll(kind);
    if (!['title', 'pause', 'combat', 'chiffre'].includes(kind)) {
      if (kind === 'dialogue') focusControl(this, null); // keine vorausgewählte Antwort (Seb 2026-12-02)
      else restoreMenuFocus(this, focus);
      this.layer.firstElementChild.addEventListener('focusin', (e) => {
        if (menuControls(this).includes(e.target)) focusControl(this, e.target);
      });
    }
    return this.layer.firstElementChild;
  }

  /** Alle gescrollten Listen (und das Fenster selbst) eines Fensters, mit einem Schlüssel aus Tag, Klassen und laufender Nummer. */
  scrollables(panel) {
    const seen = {};
    const key = (el) => {
      const k = `${el.tagName}.${[...el.classList].filter((c) => c !== 'sel' && c !== 'armed').sort().join('.')}`;
      seen[k] = (seen[k] ?? 0) + 1;
      return `${k}#${seen[k]}`;
    };
    return [panel, ...panel.querySelectorAll('*')].map((el) => [key(el), el]);
  }

  /** Scrollposition des offenen Fensters merken, damit ein Neuaufbau (Klick auf Benutzen, Einlagern, Kaufen …) nicht nach oben springt. */
  rememberScroll() {
    const panel = this.layer?.firstElementChild;
    if (!this.modal || !panel?.classList.contains('panel')) return;
    const pos = {};
    for (const [k, el] of this.scrollables(panel)) if (el.scrollTop || el.scrollLeft) pos[k] = [el.scrollTop, el.scrollLeft];
    this.scrollMemo ??= {};
    if (Object.keys(pos).length) this.scrollMemo[this.modal] = pos; else delete this.scrollMemo[this.modal];
  }

  restoreScroll(kind) {
    const pos = this.scrollMemo?.[kind];
    const panel = this.layer.firstElementChild;
    if (!pos || !panel) return;
    for (const [k, el] of this.scrollables(panel)) if (pos[k]) [el.scrollTop, el.scrollLeft] = pos[k];
  }

  /** Beim Wechsel auf eine andere Seite (Reiter) soll die neue Liste oben anfangen. */
  forgetScroll(kind = this.modal, only = null) {
    if (!this.scrollMemo?.[kind]) return;
    if (!only) { delete this.scrollMemo[kind]; return; }
    for (const k of Object.keys(this.scrollMemo[kind])) if (only.test(k)) delete this.scrollMemo[kind][k];
  }

  close() {
    if (this.modal === 'message' && this.permatodOffen) { const ende = this.permatodOffen; this.permatodOffen = null; ende(); return; } // Albtraum-Tod (UiKampf.closeCombat)
    cancelCapture(); // Tastenbelegung: offenes Warten auf eine Taste endet mit dem Fenster
    cancelPadCapture();
    this.flushItemsSeen(); // Inventar geschlossen: „neu“ gilt als gesehen
    if (this.modal && this.modal !== 'title') this.sfx(uiSound(this.modal, 'close'));
    if (this.modal === 'signal') { this.state.cancelPrivateAnswer?.(1); this.state.cancelPrivateAnswer?.(2); this.signalUi = null; } // BN: offenes Angebot verfällt
    this.forgetScroll();
    this.modal = null;
    const by = this.actor; // Splitscreen: Reise oder Kampf danach in der Hälfte dessen, der das Fenster bedient hat
    this.actor = 1;
    this.layer.classList.remove('has-titlescene', 'tm-layer', 'pm-layer');
    this.layer.onpointermove = null;
    this.layer.innerHTML = '';
    this.blockedUntil = performance.now() + 150;
    // Tafeln, die erst beim Wegklicken als gesehen gelten (Kapitelende-Karte K3, Pfiffs Zettel): übersteht Neuladen dazwischen
    const erledigt = this.onDismiss;
    this.onDismiss = null;
    erledigt?.();
    // Ende von Kapitel 3 (EA-Ende): Die Karte kommt nach dem Aufprall in Calderwick, vor dem Rückblick (GameState.kapitelendeNehmen)
    if (!this.isHalf && !this.netGuest && !this.pendingEnding && !this.pendingEpilogue?.length && !this.pendingChapter) {
      const ende = this.state.kapitelendeNehmen?.();
      if (ende) { // erst die Stimme aus Dunscar, dann die Karte; jede gilt erst beim Wegklicken als gesehen
        this.pendingChapter = { ...ende, done: () => this.state.kapitelendeGesehen?.() };
        this.pendingEpilogue = ende.epilog ? [{ ...ende.epilog, done: () => this.state.kapitelendeZettelGelesen?.() }] : [];
      }
    }
    if (this.pendingEnding) {
      const id = this.pendingEnding;
      this.pendingEnding = null;
      this.showEnding(id);
    } else if (this.pendingEpilogue?.length) {
      // AP/AR: Epilogszenen nach dem Schlussbild, eine Tafel je Szene, dann die Kapitelkarte
      const scene = this.pendingEpilogue.shift();
      this.showMessage(scene.title, scene.text, { footer: 'Epilog' });
      this.onDismiss = scene.done ?? null;
      this.sfx(uiSound('message', 'epilog'));
      this.layer.querySelector('.panel.message')?.classList.add('chapterbook');
    } else if (this.pendingChapter) {
      // Kapitelende (z. B. Fall 9): eigene Tafel nach dem Schlussbild
      const ch = this.pendingChapter;
      this.pendingChapter = null;
      // Paket AE: Kapitelkarte (Ende von Kapitel 1 kündigt Kapitel 2 an, sonst die Schlusskarte)
      const card = ch.scene ?? (/Kapitel 1\b/.test(ch.title) ? 'kapitel2_karte' : /Kapitel 2\b/.test(ch.title) ? 'kapitel3_karte' : /Kapitel 3\b/.test(ch.title) ? 'kapitel4_karte' : /Kapitel 4\b/.test(ch.title) ? 'kapitel5_karte' : 'kapitel_ende');
      this.showMessage(ch.title, ch.text, { footer: ch.footer ?? '', scene: card });
      this.onDismiss = ch.done ?? null;
      this.sfx(uiSound('message', 'chapter'));
      this.layer.querySelector('.panel.message')?.classList.add('chapterbook'); // Grundpaket: aufgeschlagenes Notizbuch (07_02)
      if (ch.ea) this.layer.querySelector('.panel.message')?.classList.add('ea-ende'); // EA-Ende nach Kapitel 3: Hinweis als eigener Zettel (Prüfung 20.12.)
    } else if (!this.isHalf && (this.state.checkStatistik?.(), this.state.statRueckblickOffen?.()) && !this.state.kapitelendeWartet?.() && this.showRueckblick()) {
      // Kapitelende: Rückblick nach Schlussbild und Kapitelkarte, vor Kampf oder Weiterreise (im Splitscreen erst, wenn beide Hälften frei sind)
    } else if (!this.isHalf && !this.netGuest && abspannOffen(this.state)) {
      this.showAbspann(); // Spielende (Varrowmouth): nach Schlussbild, Epilogen, Kapitelkarte und Rückblick der Abspann
    } else if (this.pendingLost) {
      const { title, text, corrupted = [], player = 1 } = this.pendingLost;
      this.pendingLost = null;
      this.showCorruption(title, text, corrupted, player);
    } else if (this.state.pendingCombat && this.scene) {
      this.actScene(by).startCombat(this.state.pendingCombat);
    } else if (this.state.pendingTravel && this.scene) {
      const t = this.state.pendingTravel;
      this.state.pendingTravel = null;
      this.actScene(by).travelTo(t.map, t.spawn);
    } else if (this.afterClose) {
      const after = this.afterClose;
      this.afterClose = null;
      after();
    }
    if (!this.isHalf && !this.netGuest) this.kernszene(kernszeneNachFlagge(this.state)); // Kernszenen, die an einer Flagge hängen
  }

  /**
   * Kernszene (data/kernszenen.js): gilt sofort als gesehen und wartet, bis kein Fenster, keine Reiseszene und kein
   * Ladebild mehr steht. Nur Spieler 1 bzw. der Gastgeber, im Splitscreen über die volle Fläche.
   */
  kernszene(szene) {
    if (!szene || this.netGuest) return;
    const base = this.isHalf ? this.base : this;
    base.state.flags.add(KS_FLAG(szene.id));
    const zeigen = () => {
      if (base.modal || base.booting || base.zw || ladebildAktiv()) { setTimeout(zeigen, 300); return; }
      zeigeZwischenszene(base, szene, () => {});
    };
    setTimeout(zeigen, 0);
  }

  /**
   * Zwischenszene beim Kapitelwechsel (src/ui/Zwischenszene.js). Ist gerade ein Fenster offen (Kapitelkarte, Rückblick,
   * Kampfergebnis), wartet sie, bis es zu ist. onDone kommt genau einmal (danach reist die Welt weiter).
   */
  zwischenszene(szene, onDone) {
    const base = this.isHalf ? this.base : this;
    if (base.modal || base.booting) { setTimeout(() => base.zwischenszene(szene, onDone), 250); return; }
    zeigeZwischenszene(base, szene, onDone);
  }

  /**
   * Boss-Zwischenszene (ui/BossSzene.js, data/bossSzenen.js), 2–4 s aus Einzelbildern. Wartet auf ein freies Fenster;
   * `ersetzen`: onDone öffnet sofort das nächste Fenster (Siegesmeldung).
   */
  bossSzene(key, onDone, opts = {}) {
    const base = this.isHalf ? this.base : this;
    if (!opts.ersetzen && (base.modal || base.booting)) { setTimeout(() => base.bossSzene(key, onDone, opts), 250); return; }
    zeigeBossSzene(base, key, onDone, opts);
  }

  /** Welt ohne offenes Fenster (WorldScene.update): Steht die Kapitelende-Karte an, läuft sie über dieselbe Kette wie nach einem Fenster. */
  kapitelendeZeigen() {
    if (this.isHalf || this.netGuest || this.modal || !this.state.kapitelendeWartet?.()) return false;
    if (this.state.content.maps[this.state.map]?.city !== 'calderwick') return false;
    this.close();
    return this.modal === 'message';
  }

  /** Abspann nach dem Spielende (src/ui/AbspannUi.js): Epilog-Tafeln, Mitwirkende, Weiterspielen oder Hauptmenü. */
  showAbspann(opts = {}) { showAbspann(this, opts); }

  /** Endkarte nach dem Abspann (Weiterspielen / Hauptmenü), z. B. zurück aus der Chronik. */
  abspannEndkarte() { zeigeEndkarte(this); }

  /** Chronik (src/ui/ChronikUi.js): die eigene Geschichte als Zeitung, als Bild teilbar. zurueck: 'pause' | 'abspann'. */
  showChronik(opts = {}) { showChronik(this, opts); }

  /** Hauptmenü (src/ui/TitleMenu.js): Kulisse, Schriftzug, Menü mit Spielständen, Koop, Optionen, Mitwirkenden. */
  showTitle(view = 'main', opts = {}) { showTitleMenu(this, view, opts); }

  /**
   * Paket AE: Titelbild in Ebenen hinter dem Titelfenster. Mond, Fenster, Laterne und Regen laufen als Streifen,
   * der Nebel zieht langsam, und die Häuser verschieben sich leicht mit der Maus (Parallax).
   */
  titleScene(layers = TITLE_LAYERS, { extra = '' } = {}) {
    const box = (l) => (l.box ? `left:${(l.box[0] / 480) * 100}%;top:${(l.box[1] / 270) * 100}%;width:${(l.box[2] / 480) * 100}%;height:${(l.box[3] / 270) * 100}%;right:auto;bottom:auto` : '');
    const layer = (l) => `<div class="tl${l.depth ? ` d${l.depth}` : ''}${l.cls ? ` ${l.cls}` : ''}" style="${box(l)}">${l.drift
      ? `<div class="drift${l.reverse ? ' rev' : ''}" style="animation-duration:${l.drift}s"><img src="${l.url}" alt=""><img src="${l.url}" alt=""></div>`
      : l.url ? `<img src="${l.url}" alt="" class="${l.frames ? `f${l.frames}` : ''}" style="${l.frames ? `width:${l.frames * 100}%;animation-duration:${l.sec}s` : ''}">` : ''}</div>`;
    const scene = document.createElement('div');
    scene.className = 'titlescene';
    scene.innerHTML = layers.map(layer).join('') + extra;
    // Fehlt eine Ebene, bleibt das alte Titelbild sichtbar
    scene.querySelector('img')?.addEventListener('load', () => { if (scene.parentNode === this.layer) this.layer.classList.add('has-titlescene'); scene.dataset.ok = '1'; }, { once: true });
    this.attachTitleScene(scene);
    return scene;
  }

  /** Kulisse (wieder) hinter das offene Fenster legen; die Häuser verschieben sich leicht mit der Maus (Parallax). */
  attachTitleScene(scene) {
    this.layer.prepend(scene);
    if (scene.dataset.ok) this.layer.classList.add('has-titlescene');
    scene.titelFx?.start(); // Wetter-Leinwand (ui/TitelFx.js) weiterlaufen lassen
    this.layer.onpointermove = (e) => {
      if (e.pointerType !== 'mouse') return; // Handy: die Kulisse wiegt sich von selbst (TitelFx)
      scene.mausZeit = performance.now();
      const r = this.layer.getBoundingClientRect();
      scene.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    };
  }


  /**
   * Ladebild beim Stadtwechsel (ui/Ladebildschirm.js): Bild der Zielstadt über den ganzen Schirm, Tafel mit Ziel,
   * Fortschritt der neuen Karte, Tipp und Welt-Zitat. Beginnt dort ein neues Kapitel, steht das Kapitel groß darüber.
   * Bleibt genau so lange, bis die neue Welt steht (kein Mindestaufenthalt).
   */
  showLoading(city, mapId = null) {
    const content = this.state.content;
    const vonCity = content.maps[this.state.map]?.city ?? 'kettlegate';
    const kontext = ladeKontext(this.state);
    const neuesKapitel = LADE_STAEDTE.indexOf(city) > LADE_STAEDTE.indexOf(vonCity) && LADE_STAEDTE.indexOf(city) > 0;
    const cityTitle = stadtName(content, city);
    const place = mapId ? content.maps[mapId]?.name : null;
    zeigeLadebild(this.layer.parentNode ?? this.layer, { // neben dem Fensterlayer, damit ein neues Fenster es nicht löscht
      url: ladenUrl(city, Math.floor(Math.random() * 3)),
      kicker: neuesKapitel ? `${LADE_TEXTE.kapitel} ${kontext.kapitel}` : LADE_TEXTE.unterwegs,
      ziel: cityTitle,
      ort: place,
      kontext,
      city,
      kapitelBild: neuesKapitel,
    });
  }

  /** Ladebild beim Laden eines Spielstands oder beim neuen Spiel (main.js, vor dem Neustart der Welt). */
  showLoadingSave({ neu = false } = {}) {
    const content = this.state.content;
    const kontext = ladeKontext(this.state);
    const city = kontext.city ?? 'kettlegate';
    const place = content.maps[this.state.map]?.name;
    zeigeLadebild(this.layer.parentNode ?? this.layer, {
      url: ladenUrl(city, Math.floor(Math.random() * 3)),
      kicker: neu ? LADE_TEXTE.neu : `${LADE_TEXTE.kapitel} ${kontext.kapitel}`,
      ziel: stadtName(content, city),
      ort: neu ? '' : place,
      kontext: neu ? ladeKontext(null) : kontext,
      city,
      status: LADE_TEXTE.karte,
    });
  }

  /**
   * Kampfbeginn, bevor alle Kampfbilder nachgeladen sind (world/Nachladen.js): kleine Tafel wie beim Reisebild mit Fortschritt.
   * kampfLaden(da, gesamt) zeigt oder aktualisiert sie, kampfLaden(null) blendet sie aus.
   */
  kampfLaden(da, gesamt) {
    const host = this.layer.parentNode ?? this.layer;
    let el = host.querySelector?.(':scope > .ladebild.kampf');
    if (da == null) {
      if (el) { el.classList.add('out'); setTimeout(() => el.remove(), 600); }
      return;
    }
    if (!el) {
      el = document.createElement('div');
      el.className = 'ladebild kampf';
      el.innerHTML = `
        <div class="lb-vign"></div>
        <div class="lb-tafel">
          <span class="lb-laterne"></span>
          <span class="lb-text">
            <span class="lb-kicker">${esc('Kampfbilder werden geladen')}</span>
            <span class="lb-ziel">${esc('Gleich geht es los …')}</span>
            <span class="lb-ort"></span>
          </span>
          <span class="lb-punkte"><i></i><i></i><i></i></span>
        </div>`;
      host.appendChild(el);
    }
    const pct = gesamt ? Math.round((100 * da) / gesamt) : 0;
    el.querySelector('.lb-ort').textContent = `${pct} %`;
  }

  /** Dialogportrait als HTML (z. B. für Meldungen außerhalb von Gesprächen). */
  portraitHtml(id, mood) { return portrait(id, mood); }

  /** Minispiel Geheimschrift: Zettel öffnen (ui/ChiffreUi.js). wer: Spieler, dessen Tasche den Fund bekommt. */
  openChiffre(id, wer = this.actor ?? 1) { openChiffre(this, id, wer); }

  showMessage(title, text, { footer = '', extra = '', face = '', onClose = null, scene = null, aside = '' } = {}) {
    if (onClose) this.afterClose = onClose;
    const el = this.open('message', `
      ${sceneHtml(scene)}${aside}
      <h3>${face}${esc(title)}</h3>
      <div class="text">${paragraphs(text)}</div>
      ${extra}
      ${footer ? `<div class="footer">${esc(footer)}</div>` : ''}
      <button class="next" data-act="ok">Weiter <span class="key">E</span></button>`, 'message');
    el.querySelector('[data-act=ok]').onclick = () => this.close();
  }

  /**
   * Kontrollverlust: Tentakel wachsen aus der Figur (Animation in der Welt, Bild im Fenster) und
   * korrumpieren alles am Leib. corrupted: Ids der getroffenen Stücke.
   */
  showCorruption(title, text, corrupted = [], player = 1) {
    this.scene?.playCorruption?.(player);
    const s = this.state;
    const hit = corrupted.filter((id) => s.item(id));
    const extra = hit.length
      ? `<ul class="corruptlist">${hit.map((id) => `<li>${itemIcon(id)}<strong>${esc(s.item(id).name)}</strong> <span class="curse">${korrIcon()}korrumpiert</span></li>`).join('')}</ul>`
      : '';
    const r = s.corruptionRules();
    const footer = hit.length
      ? `Jedes korrumpierte Stück in Gebrauch kostet ${fmtRate(r.hp_per_sec)} Leben und ${fmtRate(r.nerves_per_sec)} Nerven pro Sekunde. Ablegen im Inventar (I). Wer hier reinigen kann, steht oben.`
      : '';
    this.showMessage(title, text, { scene: 'kontrollverlust', extra, footer });
    this.layer.querySelector('.panel.message')?.classList.add('corruption');
    this.keysBlockedUntil = performance.now() + 2000; // Erst die Tentakel sehen, dann lesen
  }

  /** Inhalt eines Beutebehälters. */
  showLoot(title, loot) {
    const list = lootHtml(loot, this.state.content.items);
    // Paket G: Beutefenster mit Aufheben-Funkeln (G_03_loot_ui.png)
    const aside = list ? `<span class="lootfx">${uiSprite('loot', 'pickup0', 1 / 8, 'pickup')}</span>` : '';
    this.showMessage(title, list ? 'Du steckst alles ein:' : 'Leer. Jemand war schneller.', { extra: list ? `<div class="takeall">${uiSprite('loot', 'take_all', 1 / 16, 'toastico')}Alles genommen</div>${list}` : '', aside });
    this.layer.querySelector('.panel.message')?.classList.add('lootwin');
  }

  showClue(id, isNew) {
    const s = this.state;
    const clue = s.clue(id);
    const status = s.factStatus(clue.fact);
    const n = s.factSources(clue.fact).length;
    const extra = `<div class="factline">${this.badge(status)} ${esc(s.fact(clue.fact).text)} <span class="muted">(${n} ${n === 1 ? 'Quelle' : 'Quellen'})</span></div>`;
    this.showMessage(clue.name, clue.text, { extra, face: sourceFace(s.content, clue), footer: isNew ? `Quelle: ${clue.source}. Im Notizbuch vermerkt.` : 'Steht bereits in deinem Notizbuch.' });
  }

  /** Paket G: eiserne Plakette beim Betreten eines Gefahrengebiets. */
  zoneBanner(map) {
    this.root.querySelector('.zonebanner')?.remove();
    const [x, y, w, h] = DANGER_BANNER;
    const el = document.createElement('div');
    el.className = 'zonebanner';
    el.style.cssText = `width:${w / 6}em;height:${h / 6}em;background-image:url(${DANGER_URL});background-size:${512 / 6}em ${1136 / 6}em;background-position:-${x / 6}em -${y / 6}em`;
    el.innerHTML = `<span>${esc(map.name)}</span><small>Gefahrenstufe ${map.danger}</small>`;
    this.root.appendChild(el);
    setTimeout(() => el.classList.add('out'), 2600);
    setTimeout(() => el.remove(), 3400);
  }

  /** Fallwand im Büro: alle abgeschlossenen Fälle mit Aktendeckel und Ausgang. */
  showCaseWall() {
    const s = this.state;
    const cases = Object.entries(s.endings).map(([caseId, endId]) => ({ caseId, quest: s.quest(caseId), end: s.content.endings[endId] }));
    const extra = cases.length ? `<ul class="casewall">${cases.map((c) => `<li><img src="${caseFileUrl(c.caseId)}" alt="" onerror="this.remove()">
      <div><strong>${esc(c.quest?.title ?? c.caseId)}</strong><br><span class="muted">${esc(c.end?.title ?? '')}</span></div></li>`).join('')}</ul>` : '';
    this.showMessage('Fallwand', cases.length
      ? 'Zeitungsausschnitte, Fotos, rote Fäden. Jeder Fall, den du abgeschlossen hast, hängt hier.'
      : 'Noch leer. Ein paar Reißzwecken warten auf deinen ersten abgeschlossenen Fall.', { extra, footer: `Rang: ${s.rank().name} · Ansehen ${s.honor}` });
  }

  // --- Pausemenü und Spieler 2 ---------------------------------------------------

  /** Pausemenü (Esc), gebaut in src/ui/TitleMenu.js im Stil des Hauptmenüs. */
  openPause(feedback = '', opts = {}) {
    // gast: Pausenmenü des Online-Gastes (Spieler 2 am anderen Rechner), eigene Auswahl, Spiel steht für beide still
    if (this.modal !== 'pause') { this.pauseFresh = true; this.pauseGast = !!opts.gast && !!this.netHost; }
    const el = showPauseMenu(this, feedback, opts);
    bindTestPause(this, el);
    return el;
  }

  /** Paket AH: Auswahl der Figur von Spieler 2 (Auswahlbild mit beiden Figuren). */
  p2LookPicker() {
    const cur = this.state.p2Look();
    return `<div class="p2looks"><img class="p2wahl" src="${P2_CHOICE_URL}" alt="" onerror="this.remove()"><div class="p2lookbtns">${Object.entries(P2_LOOKS).map(([id, l]) => `
      <button data-look="${id}" class="${id === cur ? 'primary' : ''}"><span class="p2face" style="background-image:url(${p2PortraitUrl(id)})"></span>${esc(l.name)}<small class="muted">${esc(l.desc)}</small></button>`).join('')}</div></div>`;
  }

  togglePlayer2() {
    const s = this.state;
    // Paket AI: kurze Begrüßung oder Verabschiedung der gewählten Figur (in Wexmoor heimlich)
    const wx = cityOf(s, s.map) === 'wexmoor';
    if (s.hasP2()) {
      s.removeP2();
      // Paket BU: Trennungsbild zur Verabschiedung
      this.openPause(`<img class="scene koop2trennung" src="${KOOP2_TRENNUNG_URL}" alt="">${uiSprite('koop2', 'p2_trennung', 1 / 12)} ${koopGreeting('leave', s.p2Look(), wx)}<br><span class="muted">Spieler 2 behält seine Sachen für das nächste Mal.</span>`);
    } else {
      const back = !!s.p2;
      s.addP2();
      this.openPause(`${uiSprite('koop2', back ? 'p2_wiedersehen' : 'p2_am_zug', 1 / 12)} ${koopGreeting('join', s.p2Look(), wx)}<br><span class="muted">${back ? 'Spieler 2 ist wieder dabei, mit seinen alten Sachen.' : 'Spieler 2 ist dabei: Spazierstock und zwei Verbände in der Tasche.'}</span>`);
    }
  }

  // --- Ende -------------------------------------------------------------------

  /** Seb 07.12. (Entscheidung 9): falsche Lösung deutlich zeigen (Bots lösten Fall 2/3 falsch, ohne es zu merken). */
  showEnding(id) {
    const s = this.state;
    const end = s.content.endings[id];
    const caseTitle = s.content.cases.find((c) => c.id === end.case)?.title ?? '';
    const el = this.open('ending', `
      <div class="sub">${esc(caseTitle)}</div>
      <h1>${esc(end.title)}</h1>
      <div class="text">${paragraphs(end.text)}</div>
      ${endeFalsch(end) ? `<div class="ende-falsch">${esc(ENDE_FALSCH_TEXT)}</div>` : ''}
      ${fallBilanzHtml(s, end.case)}
      <div class="footer">${(s.lastEndingHonor ?? end.honor) != null ? `Ansehen ${(s.lastEndingHonor ?? end.honor) > 0 ? '+' : ''}${s.lastEndingHonor ?? end.honor} · ` : ''}Rang: ${esc(s.rank().name)}</div>
      <button class="primary" data-act="ok">Weiter <span class="key">E</span></button>`, `ending ending-${end.honor >= 15 ? 'good' : 'bad'}`);
    // Schlussbild als Hintergrund (480x270)
    // Paket CI: „Ein Leben ohne Schmerz“ zeigt Turm und Garten nebeneinander, wenn Kapitel 2 mit dem Lichtmeister endete
    const img = endingImageUrl(id === 'bha_schmerzlos' && s.flags.has('k2_end_lichtmeister') ? 'bha_schmerzlos_lichtmeister' : id, end.case);
    if (img) galerieMerke('bilder', endeBildId(id === 'bha_schmerzlos' && s.flags.has('k2_end_lichtmeister') ? 'bha_schmerzlos_lichtmeister' : id, end.case)); // Galerie
    if (img) { el.classList.add('with-image'); el.style.backgroundImage = `linear-gradient(rgba(10, 8, 14, 0.3), rgba(10, 8, 14, 0.85) 50%), url(${img})`; }
    if (end.chapter) this.pendingChapter = end.chapter;
    this.pendingEpilogue = s.epilogue(id);
    el.querySelector('[data-act=ok]').onclick = () => this.close();
    fallStempel(this, el, fallStempelArt(end, endeFalsch(end))); // Lösen belohnender (11.12.): Aktenstempel aufs Schlussbild
  }

  // --- Tastatur ---------------------------------------------------------------

  onKey(e) {
    if (this.netGuest) return; // Online-Gast: Tasten gehen zum Host (src/net/Online.js)
    if (this.modal === 'foto') return; // Fotomodus hat eigene Tasten (src/ui/Fotomodus.js)
    if (this.modal === 'notiz' || this.modal === 'notizen') {
      if (!e.fromGuest) {
        if (menuFocusKey(this, e)) { e.preventDefault(); e.stopPropagation(); } else notizKey(this, e);
      }
      return;
    } // Playtest-Notizen (src/ui/PlaytestUi.js)
    // Splitscreen: offene Fenster einer Hälfte bekommen die Tasten ihres Spielers (rechts wird Enter zu E, Ziffernblock 0 zu Esc)
    if (!this.isHalf && this.halves && !this.modal) {
      const p2 = e.fromGuest || Ui.p2Key(e);
      const h = this.halves[p2 ? 2 : 1];
      if (h?.modal) {
        const nd = /^Numpad([0-9])$/.exec(e.code ?? '')?.[1]; // Ziffernblock auch ohne NumLock
        const key = !p2 ? e.key : e.key === 'Enter' ? 'e' : nd === '0' ? 'Escape' : nd ?? e.key;
        h.onKey(p2 ? { key, code: e.code, repeat: e.repeat, shiftKey: e.shiftKey, ctrlKey: e.ctrlKey, altKey: e.altKey, metaKey: e.metaKey, target: e.target, fromGuest: e.fromGuest, preventDefault: () => e.preventDefault(), stopPropagation: () => e.stopPropagation() } : e);
        return;
      }
    }
    if (isMenuField(e.target)) {
      if (e.key === 'Escape' && !e.target.onkeydown) { e.target.blur(); e.preventDefault(); }
      return; // Auch Zahlenfelder: Eingaben dürfen keine Spielaktionen auslösen.
    }
    if (!this.modal) {
      // Esc in der Welt: Pausemenü (Spieler 2 hinzufügen oder entfernen)
      if (e.key === 'Escape' && !e.repeat && this.scene && !this.combatScene && performance.now() >= this.blockedUntil) {
        this.openPause();
        e.preventDefault();
        e.stopPropagation();
      } else if (e.code === FOTO_KEY && !e.repeat && !e.fromGuest && this.scene && !this.combatScene && performance.now() >= this.blockedUntil) {
        if (fotoStart(this)) { e.preventDefault(); e.stopPropagation(); } // Fotomodus (K, belegbar)
      } else if (e.code === PT_KEY && !e.repeat && !e.fromGuest && this.scene && !this.combatScene && performance.now() >= this.blockedUntil) {
        if (notizStart(this)) { e.preventDefault(); e.stopPropagation(); } // Playtest-Notiz (N, belegbar)
      }
      return;
    }
    if (this.modal === 'travel' && this.markMode && !this.notizEdit && /^arrow(up|down|left|right)$/i.test(e.key)) { // Fadenkreuz der Kartenmarkierung, auch gehalten
      const d = e.shiftKey ? 24 : 8;
      this.moveMarkCursor(...{ arrowup: [0, -d], arrowdown: [0, d], arrowleft: [-d, 0], arrowright: [d, 0] }[e.key.toLowerCase()]);
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (this.modal !== 'combat' && this.modal !== 'chiffre' && this.modal !== 'title' && this.modal !== 'pause' &&
      !(this.modal === 'travel' && this.markMode && !this.notizEdit) && performance.now() >= (this.keysBlockedUntil ?? 0) && menuFocusKey(this, e)) {
      e.preventDefault(); e.stopPropagation(); return;
    }
    if (e.repeat) return;
    if (performance.now() < (this.keysBlockedUntil ?? 0)) { e.preventDefault(); e.stopPropagation(); return; }
    const k = e.key.toLowerCase();
    if (this.modal === 'combat') { this.onCombatKey(e, k); return; }
    const confirm = k === 'e' || k === ' ' || k === 'enter';
    const num = /^[1-9]$/.test(k) ? Number(k) - 1 : -1;
    let handled = true;
    if (this.modal === 'title') handled = titleKey(this, k);
    else if (this.modal === 'abspann') handled = abspannKey(this, k);
    else if (this.modal === 'chronik') handled = chronikKey(this, k);
    else if (this.modal === 'zwischenszene') handled = zwKey(this, k);
    else if (this.modal === 'bossszene') handled = bsKey(this, k);
    else if (this.modal === 'chiffre') handled = chiffreKey(this, k); // Minispiel Geheimschrift (ui/ChiffreUi.js)
    else if (this.modal === 'introtour') handled = introTourKey(this, k); // Einführung Kapitel 1 / erster Trank (ui/IntroTour.js)
    else if ((this.modal === 'message' || this.modal === 'ending') && (confirm || k === 'escape')) this.close();
    else if (this.modal === 'pause' && k !== '2') handled = titleKey(this, k);
    else if (this.modal === 'testreise' && k === 'escape') closeTestReise(this);
    else if (this.modal === 'testmarathon' && k === 'escape') this.close();
    else if (this.modal === 'pause' && k === '2' && !e.fromGuest && !this.pauseGast) this.togglePlayer2();
    else if (this.modal === 'dialogue' && num >= 0) this.choose(this.dialogue.keyMap[num]);
    else if (this.modal === 'gift' && num >= 0 && this.giftIds?.[num]) this.giveGift(this.giftIds[num]);
    else if (this.modal === 'gift' && (k === 'escape' || k === 'e')) this.closeGift();
    else if (this.modal === 'gift' && k === 'g' && this.state.hasP2()) { this.actor = this.actor === 1 ? 2 : 1; this.openGift(); }
    else if (this.modal === 'moor' && num >= 0 && num < (this.moorCount ?? 0)) this.moorPick(num);
    else if (this.modal === 'rivale' && num >= 0) this.rivalePick(num);
    else if (this.modal === 'rivale' && k === 'escape') { this.rivaleUi = null; this.close(); }
    else if (this.modal === 'moor' && (k === 'escape' || k === 'e')) this.closeGift();
    else if (this.modal === 'pakt' && num >= 0 && this.paktIds?.[num]) this.paktPick(this.paktIds[num]); // Koop-Pakt beim Wirt
    else if (this.modal === 'pakt' && (k === 'escape' || k === 'e')) this.closeGift();
    else if (this.modal === 'maske' && num >= 0 && this.maskeOptions?.[num] !== undefined) this.maskePick(num);
    else if (this.modal === 'maske' && (k === 'escape' || k === 'e')) this.cancelMaske();
    else if (this.modal === 'dialogue' && confirm && this.dialogue?.keyMap.length === 1) this.choose(this.dialogue.keyMap[0]);
    else if (this.modal === 'travel' && this.notizEdit) handled = this.notizKey(k); // eigene Kartenmarkierung bearbeiten
    else if (this.modal === 'travel' && this.markMode) handled = this.markKey(k);
    else if (this.modal === 'travel' && this.questMapId && (k === 'escape' || k === 'j' || k === 'm')) this.openNotebook('quests'); // vor der Markier-Taste M: Auftragskarte ist nur zum Ansehen
    else if (this.modal === 'travel' && this.questMapId && confirm) this.questMapTrack();
    else if (this.modal === 'travel' && k === 'm' && !this.personMap) this.toggleMarkMode(true);
    else if (this.modal === 'travel' && this.travelPick && (num === 0 || num === 1)) this.travelMode(num === 0 ? 'sicher' : 'schnell');
    else if (this.modal === 'travel' && !this.travelPick && num >= 0) this.travel(num);
    else if (this.modal === 'travel' && this.personMap && (k === 'escape' || k === 'j')) this.openNotebook('personen');
    else if (this.modal === 'travel' && k === 'escape') { if (this.travelPick) this.openTravel(this.travelFrom); else this.close(); }
    else if (this.modal === 'notebook' && (k === 'j' || k === 'i' || k === 'p' || k === 'tab' || k === 'escape')) this.close();
    else if (this.modal === 'shop' && this.sellConfirmOpen()) { if (confirm) this.sellSelected(); else if (k === 'escape') this.sellMultiAsk(false); } // Mehrfach-Verkauf: E bestätigt, Esc zurück
    else if (this.modal === 'shop' && num >= 0) this.shopPick(num);
    else if (this.modal === 'auction' && num >= 0) this.auctionPick(num);
    else if (this.modal === 'auction' && k === 'escape') this.finishAuction();
    else if (this.modal === 'probe' && num >= 0) this.probePick(num);
    else if (this.modal === 'probe' && k === 'escape') this.cancelProbe();
    else if (this.modal === 'shop' && k === 'v' && this.state.merchant(this.shop.id).buys) this.openShop(this.shop.id, this.shop.mode === 'buy' ? 'sell' : 'buy');
    else if ((this.modal === 'shop' || this.modal === 'brew' || this.modal === 'storage' || this.modal === 'vault') && (k === 'escape' || k === 'e')) this.close();
    else if (this.modal === 'vault' && num >= 0) this.vaultPick(num);
    else if (this.modal === 'brew' && num >= 0 && this.brewList?.[num]) this.brew(this.brewList[num].formula);
    else if ((this.modal === 'shop' || this.modal === 'storage') && k === 'g' && this.state.hasP2()) {
      this.actor = this.actor === 1 ? 2 : 1;
      if (this.modal === 'shop') this.openShop(this.shop.id, this.shop.mode); else this.openStorage('', ...this.storageArgs);
    } else if (this.modal === 'notebook' && k === 'g' && (this.tab === 'items' || this.tab === 'pfad') && this.state.hasP2()) { this.invPlayer = this.invPlayer === 1 ? 2 : 1; this.renderNotebook(''); }
    else if (this.modal === 'notebook' && k === 'f' && this.$('.nb-search')) { e.preventDefault(); this.$('.nb-search').focus(); }
    else if (this.modal === 'notebook' && this.tab === 'quests' && this.questKey(k)) { /* Auftragstagebuch (UiNotizbuch.questKey) */ }
    else if (this.modal === 'notebook' && k === 'v') this.combine();
    else if (this.modal === 'notebook' && k === 'a') this.autoCombine();
    else if (this.modal === 'notebook' && this.tab === 'items' && (k === 'arrowleft' || k === 'arrowright') && this.itemCats?.length) {
      const i = this.itemCats.findIndex((c) => c.id === this.itemCat);
      const n = this.itemCats.length;
      this.switchItemCat(this.itemCats[(i + (k === 'arrowright' ? 1 : n - 1)) % n].id);
    } else if (this.modal === 'notebook' && num >= 0 && this.notebookTabs[num]) { this.tab = this.notebookTabs[num].id; this.selected = []; this.forgetScroll(); this.renderNotebook(''); }
    else if (k === 'escape' && ['signal', 'testcode'].includes(this.modal)) this.close();
    else handled = false;
    if (handled) { e.preventDefault(); e.stopPropagation(); }
  }

  onCombatKey(e, k) {
    const sc = this.combatScene;
    if (!sc) return;
    let handled = false;
    const legend = this.layer.querySelector('.cb-legend:not(.hidden)');
    if (legend && (k === 'escape' || k === 'backspace')) { this.combatLegend(false); e.preventDefault(); e.stopPropagation(); return; }
    if (legend && (k === 'pageup' || k === 'pagedown')) { scrollMenu({ layer: legend }, k === 'pageup' ? -1 : 1); e.preventDefault(); e.stopPropagation(); return; }
    if (k === 'h' && !e.repeat) { this.combatLegend(); e.preventDefault(); e.stopPropagation(); return; } // Erklärtafel: Zustände, Absichten, Begriffe
    if (((k === 'tab' && !e.shiftKey) || e.code === FOTO_KEY) && !e.repeat && !e.fromGuest && !legend) { this.combatFoto(); e.preventDefault(); e.stopPropagation(); return; } // Fotomodus (Seb 2026-12-03), nur im eigenen Zug
    const num = /^[1-9]$/.test(k) ? Number(k) - 1 : -1;
    // Online-Koop: Spieler 2 sitzt am anderen Rechner, der Host wählt nicht für ihn
    const remoteTurn = this.onlineP2 && sc.combat?.duo && (e.fromGuest ? sc.combat.actor !== 2 : sc.combat.actor === 2);
    if (sc.phase === 'menu' && this.combatMenuOpen) {
      if ((num >= 0 || ['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'tab', 'escape', 'backspace', 'enter', 'e', ' '].includes(k)) && remoteTurn) handled = true;
      else if (num >= 0) { this.combatPick(num); handled = true; }
      else if (k === 'arrowleft' || k === 'arrowright') {
        this.combatPadMove(k === 'arrowleft' ? -1 : 1);
        this.layer.querySelector('.cb-menu')?.classList.add('keyboard-focus');
        handled = true;
      } else if (k === 'enter' || k === 'e' || k === ' ') { this.combatPadPick(); handled = true; }
      else if (k === 'arrowup' || k === 'arrowdown') handled = sc.cycleTarget?.(k === 'arrowup' ? -1 : 1) ?? false; // Gruppen: Ziel wechseln (Tab ist jetzt der Fotomodus)
      else if ((k === 'escape' || k === 'backspace') && this.combatMenuOpen.sub !== 'main') { this.combatMenu(this.combatMenuOpen.sub === 'target' ? 'skills' : 'main'); handled = true; }
    } else {
      // Zu zweit: Spieler 1 E/Leertaste/F, Spieler 2 Enter/←/→
      let kind = k === ' ' ? 'dodge' : k === 'f' ? 'parry' : (k === 'e' || k === 'enter') ? 'confirm' : null;
      let who = 1;
      if (sc.combat?.duo) {
        if (k === 'enter') who = 2;
        else if (k === 'arrowleft') { kind = 'dodge'; who = 2; } else if (k === 'arrowright') { kind = 'parry'; who = 2; }
      }
      // Splitscreen/Solo-Prüfung: kämpft Spieler 2 allein, gelten auch seine Tasten (Enter, ←, →, Ziffernblock fürs Menü)
      else if (sc.combat?.alsP2) {
        if (k === 'arrowleft') kind = 'dodge'; else if (k === 'arrowright') kind = 'parry';
      }
      if (kind && who === 2 && this.onlineP2 && !e.fromGuest) { kind = null; handled = true; } // Spieler 2 spielt online
      if (kind) handled = sc.onKey(kind, who, !!e.fromGuest);
    }
    if (handled || k === ' ' || k === 'tab') { e.preventDefault(); e.stopPropagation(); }
  }
}

mixin(Ui, UiHud, UiDialog, UiReise, UiNotizbuch, UiNotizbuchReiter, UiRitual, UiHandel, UiKampf);
