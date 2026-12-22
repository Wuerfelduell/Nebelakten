// Freie Tastenbelegung: muss als erster Tastatur-Lauscher auf window hängen (vor Phaser und der Oberfläche)
import { installKeymap, installTextFieldGuard, watchKeyHints } from './core/Keymap.js';
import { kernszeneBauen, thronShots } from './data/kernszenen.js';
import Phaser from 'phaser';
import './style.css';
import { bildFaktor, fitHoehe, istTextfeld } from './core/Bildgroesse.js';
import { content } from './data/index.js';
import { GameState, SAVE_REV } from './core/GameState.js';
import { ALBTRAUM_FEST } from './core/Schwierigkeit.js';
import { WorldScene, WorldScene2, VIEW_W, VIEW_H } from './world/WorldScene.js';
import { Ui } from './ui/Ui.js';
import { CombatScene, CombatScene2 } from './world/CombatScene.js';
import { Audio } from './core/Audio.js';
import { wireSounds, updateRitualSounds } from './core/sounds.js';
import { MusicDirector } from './core/MusicDirector.js';
import { kampfLage } from './core/AdaptiveMusik.js';
import { wireMusicCues, modeFor, ritualMusic, laternenFaktoren, registerSpuren } from './core/musicCues.js';
import { isOutdoorMap } from './world/assets.js';
import { gezeitAt } from './core/Clock.js';
import { cityOf } from './core/Travel.js';
import { testzugang, setTestAnzeige } from './core/Testmodus.js';
import { teststartAusUrl } from './core/Teststart.js';
import { watchDom, patchPhaser, woerterbuchBereit } from './core/I18n.js';
import { bootLoader, ladeKontext } from './ui/Ladebildschirm.js';
import { lazyTextureUpload } from './core/LazyTextures.js';
import { paketeStart, paketeInPhaser, paketeInfo } from './core/Sammelpakete.js';
import { cullOffscreen } from './core/Culling.js';
import { nachladenAn, startHintergrund, nachladeInfo } from './world/Nachladen.js';
import { registerServiceWorker, swBereit } from './core/ServiceWorker.js';
import { skipTraining } from './core/Lehrstunde.js';
import { einstiegAusUrl, einstiegWahl, einstiegVariante, einstiegSetzen } from './core/Einstieg.js';
import { OnlineHost, OnlineGuest, leseRueckkehr } from './net/Online.js';
import { localSignalRequested } from './net/Signal.js';
import { cleanRoomCode, validRoomCode } from './net/keys.js';
import { createSaves, speichereWeltstand } from './core/Spielstaende.js';
import { grabThumb } from './core/Vorschaubild.js';
import { kampfprotokollAblage } from './core/Kampfprotokoll.js';
import { ptmAusUrl } from './core/PlaytestModus.js';
import { kontextJetzt, ptmAnwenden } from './ui/PlaytestUi.js';
import { berichtSpeichern } from './ui/FehlerberichtUi.js';
import { fehlerMelder } from './ui/Spielfehler.js';
import { galerieMerke, galerieNachtragen, setGalerieTest } from './core/Galerie.js';
import { endeBildId } from './ui/GalerieUi.js';
import { zugang, onZugang, anwenden as zugangAnwenden, kameraDaempfen, klangHinweiseAn } from './core/Zugang.js';
import { klangHinweiseVerdrahten } from './core/KlangHinweise.js';
import * as Cloud from './net/Cloud.js';
import * as Freunde from './net/Freunde.js';
import { PING_MS, activityOf, liveInvites, addFriendText } from './core/Freunde.js';
import { runSync, slotStatus, cloudTime } from './core/CloudSync.js';
import { createSlotKonto, createErstabgleich, createCloudLoeschen } from './core/SlotKonto.js';
import { setErfolgBackend } from './core/Erfolge.js';
import { onlineGruppenId, presenceAus, presenceStart } from './core/SteamPresence.js';
import { ERFOLGE } from './data/erfolge.js';

// Nur Desktop: vorhandenes Profil mit Steam abgleichen. Erfolge.js sperrt Testmodus-Stände bereits vor jeder Meldung.
if (globalThis.nebelDesktop?.steam?.aktiv) {
  const steam = globalThis.nebelDesktop.steam;
  setErfolgBackend({ unlock: a => steam.unlock(a), sync: a => steam.sync(a) }, ERFOLGE);
}

// Drei lokale Speicherplätze. Platz 1 nutzt den alten Schlüssel, damit bestehende Spielstände dort bleiben.
const SLOTS = [1, 2, 3];
const SLOT_KEY = 'nebelakten-slot';
const saves = createSaves({ getItem: (k) => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v), removeItem: (k) => localStorage.removeItem(k) }, { rev: SAVE_REV });
// Welcher lokale Platz zu welchem Konto gehört (gemeinsamer Browser, core/SlotKonto.js)
const kontoSpeicher = { getItem: (k) => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v) };
const slotKonto = createSlotKonto(kontoSpeicher);
// Codex-Gesamtprüfung 12.12.: Erstabgleich je Platz und ausstehende Cloud-Löschungen (core/SlotKonto.js)
const erstabgleich = createErstabgleich(kontoSpeicher);
const cloudLoeschen = createCloudLoeschen(kontoSpeicher);
let slot = (() => { try { const n = Number(localStorage.getItem(SLOT_KEY)); return SLOTS.includes(n) ? n : 1; } catch { return 1; } })();
let thumbAt = 0;
let thumbMap = null;
let mapSeen = null;
let mapSince = 0;
let thumbBusy = false;
function setSlot(n) {
  slot = n;
  thumbMap = null; // neuer Platz: beim nächsten Speichern frisches Vorschaubild
  try { localStorage.setItem(SLOT_KEY, String(n)); } catch { /* egal */ }
}
const fehlerDialog = document.getElementById('spielfehler');
const berichtErstellen = mitSpielstand => berichtSpeichern({
  win: window, mitSpielstand, leseUi: () => ui, leseRenderer: () => game?.renderer,
  leseKontext: () => started ? kontextJetzt(ui) : null,
});
const meldeFehler = fehlerMelder({
  berichtSpeichern: berichtErstellen,
  win: window, dialog: fehlerDialog, kontextJetzt: () => kontextJetzt(ui),
  letzterStand: () => ui.netGuest ? null : saves.readSafe(slot)?.stand.savedAt,
});
window.onerror = (text, datei, zeile, spalte, fehler) => {
  meldeFehler('error', fehler ?? text, datei ? `${datei}:${zeile}:${spalte}` : '');
};
window.addEventListener('unhandledrejection', (e) => meldeFehler('unhandledrejection', e.reason));
const state = new GameState(content);
// Testmodus (Seb 04.12.2026): Erfolge und Galerie zeigen alles, merken sich aber nichts. Im Spiel gilt der geladene Stand;
// im Hauptmenü (nach „Zum Hauptmenü“ lädt die Seite neu, es ist kein Stand geladen) reicht ein Testspielstand auf einem Platz.
const testImMenue = (() => { try { return SLOTS.some((n) => saves.read(n)?.testmodus === true); } catch { return false; } })();
setTestAnzeige(() => state.testmodus || (!started && testImMenue));
setGalerieTest(() => state.testmodus || (!started && testImMenue));
// Kampfprotokoll für den Balance-Abgleich (core/Kampfprotokoll.js): pro Gerät, begrenzt, Export im Pausenmenü → Statistik
const kampfprotokoll = (() => { try { return kampfprotokollAblage(localStorage); } catch { return kampfprotokollAblage(null); } })();
state.kprotSink = (e) => kampfprotokoll.add(e);
// Playtest-Modus (core/PlaytestModus.js): per Link ?playtest=1 an, ?playtest=0 aus, sonst wie zuletzt auf diesem Gerät
try { ptmAusUrl(location.search, localStorage); } catch { /* Speicher gesperrt */ }
// Story-Einstieg (core/Einstieg.js): ?einstieg=fall | training | wechsel merkt die Variante für neue Spiele auf diesem Gerät
try { einstiegAusUrl(location.search, localStorage); } catch { /* Speicher gesperrt */ }
ptmAnwenden();
const frame = document.getElementById('frame');
const uiRoot = document.getElementById('ui');
// Sprachwahl: angezeigte Texte (DOM + Phaser) werden bei Englisch übersetzt
patchPhaser(Phaser);
paketeStart(); // Startbilder als Sammelpakete (tools/ladezeit/pakete.mjs) statt 1.600 einzelner Anfragen
paketeInPhaser(Phaser);
lazyTextureUpload(Phaser); // Bilder erst beim ersten Zeichnen auf die Grafikkarte (spart beim Start Hunderte MB)
cullOffscreen(Phaser); // Bilder außerhalb des Kamerabilds nicht zeichnen (core/Culling.js)
watchDom(uiRoot, document.getElementById('rotate'), document.getElementById('boot'), fehlerDialog);
installKeymap(window);
installTextFieldGuard(document); // Buchstaben in E-Mail/Passwort/Koop-Code nicht an Phaser verlieren
zugangAnwenden(); // Barrierefreiheit: Textgröße, Farbhilfe, Ruhe als Klassen am <html>
kameraDaempfen(Phaser.Cameras.Scene2D.Camera); // Wackeln/Blitze je nach Einstellung gedämpft
watchKeyHints(document.getElementById('frame') ?? uiRoot);

// --- Spielstand (localStorage, Fehler werden still ignoriert) ---------------------
const validSave = (n) => saves.valid(n);
/** Irgendein Fenster offen (ganze Oberfläche oder eine Splitscreen-Hälfte)? */
const fensterOffen = () => !!ui.modal || Object.values(ui.halves ?? {}).some((h) => !!h.modal);
function writeSave() {
  if (!started || ui.netGuest) return false;
  let ok = false;
  try { ok = speichereWeltstand(saves, slot, state, game.scene, { fensterOffen }); } catch (e) { console.error('Spielstand ließ sich nicht schreiben', e); }
  if (ok === null) return; // Kampfpause beim Speichern ist kein Speicherfehler
  setSaveOk(ok);
  if (ok) maybeThumb(game.scene.getScene('world'));
  return ok;
}
/**
 * Speicher-Zustand für die Anzeige und die Warnung beim Schließen: scheitert ein Schreiben (Browser-Speicher voll oder
 * gesperrt), bleibt das rote Symbol stehen, bis es wieder klappt. Der alte Stand bleibt dabei unberührt.
 */
let saveFailed = false;
function setSaveOk(ok) {
  if (ok === !saveFailed) return;
  saveFailed = !ok;
  ui.saveMark?.(ok ? 'ok' : 'fail');
}
/**
 * Autospeichern an sinnvollen Stellen (Ortswechsel, nach Kämpfen, Fall/Kapitel, vor Boss und Ritual, Aufstieg): Stand
 * schreiben, kurz das Speicher-Symbol zeigen und bei `ring` (oder wenn der letzte Schnappschuss ein paar Minuten alt
 * ist) zusätzlich in den rotierenden Autospeicher (core/Spielstaende.js) legen. Online-Gäste speichern nichts.
 */
const AUTO_RING_ABSTAND = 4 * 60 * 1000;
let lastRing = 0;
function autosave(grund, { ring = false } = {}) {
  if (!started || ui.netGuest) return false;
  const ok = writeSave();
  if (!ok) return false;
  if (ring || Date.now() - lastRing > AUTO_RING_ABSTAND) {
    const d = saves.valid(slot);
    if (d && saves.writeAuto(slot, d, grund)) lastRing = Date.now();
  }
  ui.saveMark?.('ok', grund);
  return true;
}
/**
 * Albtraum (Seb 07.12.): Niederlage im Kampf löscht den Spielstand (core/CombatRunde.js). Ab sofort speichert nichts
 * mehr (started = false sperrt writeSave/autosave/beforeunload). Platz, Sicherung, Vorschaubild, die Autospeicher dieses
 * Platzes und der Cloud-Stand gehen weg; nach der Kampfmeldung geht es ins Hauptmenü (UiKampf.closeCombat).
 */
state.on('permatod', () => {
  if (!started || ui.netGuest) return;
  clearTimeout(saveTimer);
  started = false;
  const n = slot;
  const besitz = cloud.besitz(n); // vor dem Löschen: wem gehörte der Platz?
  clearSave(n);
  saves.clearAutos(n);
  cloud.platzGeloescht(n, besitz, { albtraum: true });
  ui.permatodEnde = () => location.reload();
});
const autosaveSoon = (grund, opts, ms = 1200) => setTimeout(() => autosave(grund, opts), ms);
const encOf = (id) => state.content.encounters?.[id] ?? null;
// Ortswechsel: kurz warten, bis die neue Welt steht (sonst fehlt die Position)
state.on('travel', () => autosaveSoon('Ortswechsel', {}, 1500));
// Vor Boss, Elite und Schwellenwächter: Schnappschuss vor dem Kampf (der Kampf selbst wird nicht gespeichert)
const schwer = (id, e = encOf(id)) => !!(e?.boss || /waechter/.test(id ?? ''));
state.on('combat', (id) => { if (schwer(id) || encOf(id)?.elite) autosave('Vor dem Kampf', { ring: schwer(id) }); });
// Nach dem Kampf (CombatScene meldet das Ende über game.events, siehe starteSpiel): Sieg, Flucht oder Ohnmacht festhalten
const nachKampf = ({ id, enc, travel } = {}) => {
  const opts = { ring: schwer(id, enc) };
  // Bei einer Festnahme setzt erst die Reiseblende die Zielkarte und den Einstiegspunkt.
  if (travel) return autosaveSoon('Nach dem Kampf', opts, 900);
  return autosave('Nach dem Kampf', opts);
};
state.on('quest', (q) => { if (q?.status === 'done') autosaveSoon('Auftrag abgeschlossen', { ring: state.quest?.(q.id)?.kind === 'main' }); });
state.on('ending', () => autosaveSoon('Kapitel abgeschlossen', { ring: true }));
state.on('ritual', () => autosaveSoon('Ritual vollzogen', { ring: true }));
state.on('ascend', () => autosaveSoon('Aufstieg', { ring: true }, 2500));
/**
 * Vorschaubild für die Spielstand-Karte (core/Vorschaubild.js): nur in der Welt (kein Kampf, kein Ortswechsel),
 * erst wenn der Ort seit 3 s steht, dann je Ort einmal und sonst höchstens alle 90 s. Kostet ein Bild verkleinern.
 */
function maybeThumb(scene) {
  const now = Date.now();
  if (state.map !== mapSeen) { mapSeen = state.map; mapSince = now; return; }
  if (thumbBusy || now - mapSince < 3000) return;
  if (thumbMap === state.map && now - thumbAt < 90000) return;
  if (!scene?.player || scene.leaving || !scene.sys.isActive() || game.scene.isActive('combat') || ui.netGuest) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  thumbBusy = true;
  const n = slot;
  const map = state.map;
  grabThumb(game).then((url) => {
    thumbBusy = false;
    if (!url || n !== slot || map !== state.map) return;
    if (saves.writeThumb(n, url)) { thumbAt = Date.now(); thumbMap = map; }
  }, () => { thumbBusy = false; });
}
const clearSave = (n = slot) => { const r = saves.clear(n); try { slotKonto.forget(n); } catch { /* still */ } return r; };
/**
 * Lädt Platz n. Stände aus einer älteren Spielversion werden vorher gesichert (Hauptmenü → Spielstände → Sicherungen);
 * wirft der Ladecode (unerwartete Daten), bleibt der Rohstand ebenfalls als Sicherung erhalten.
 */
function loadSlot(n) {
  let raw = saves.raw(n);
  let data = saves.read(n);
  // Hauptstand unlesbar (abgeschnitten, fremd): neuesten Autospeicher dieses Platzes bzw. die Sicherung nehmen.
  // Der kaputte Text überschreibt keine gute Sicherung; er wird beim nächsten Speichern ersetzt.
  if (saves.damaged(n)) {
    const fb = saves.readSafe(n);
    if (fb) {
      data = fb.stand;
      raw = JSON.stringify(fb.stand);
      const msg = fb.from === 'auto' ? 'Der Spielstand war beschädigt. Geladen wurde der letzte Autospeicherstand.' : 'Der Spielstand war beschädigt. Geladen wurde die Sicherung.';
      setTimeout(() => ui.toast?.(msg, 'warn'), 2500);
    }
  }
  if (data && (data.rev ?? 0) < SAVE_REV) saves.saveBackup(n, raw);
  try {
    const ok = state.load(data);
    if (ok) galerieNachtragen(state, { endingBild: endeBildId }); // Galerie: was ältere Stände schon gesehen haben
    return ok;
  } catch (e) {
    console.error('Spielstand ließ sich nicht laden, Sicherung angelegt', e);
    // Eine vorhandene gute Sicherung bleibt stehen; der Rohstand landet dann im Autospeicher-Ring
    const wo = saves.keepFailed(n, raw);
    setTimeout(() => ui.toast?.(wo ? 'Der Spielstand ließ sich nicht laden. Er liegt unter Spielstände → Sicherungen, ein neues Spiel beginnt.' : 'Der Spielstand ließ sich nicht laden.', 'warn'), 2500);
    return false;
  }
}
let saveTimer = null;
const saveSoon = () => { clearTimeout(saveTimer); saveTimer = setTimeout(writeSave, 300); };
['changed', 'quest', 'honor', 'ending', 'travel', 'conclusion', 'item', 'money', 'ascend', 'digested'].forEach((ev) => state.on(ev, saveSoon));
setInterval(writeSave, 5000);

let started = false;
let game;
const restartWorld = () => game.scene.getScene('world').scene.restart();

// Paket Y: Soundeffekte (eine Instanz für alle Szenen; spielt erst nach der ersten Eingabe)
// DS: dazu die Ritualklänge (sfx4) und aus Paket DB nur die Halbgott-Klänge (hg_*), die die Rituale wiederverwenden
// 29.11.: aus sfx3 auch ui_erfolg (Erfolg freigeschaltet) und die Varrowmouth-Klänge vm_* (Hafen, Stege, Schlick, Pegelglocke, Möwen, Taue), sfx5 = Klänge für Lexikon, Rückblick, Fotomodus, Nebenaufgaben, Freunde, Cloud
// sfx7 = Kampfklang: Fähigkeitsklänge je Pfad, Treffer/Abfangen/Parade/Ausweichen, gestufte Warnklänge (core/sounds.js)
// sfx8 = Lösen belohnender (11.12.): Spur-Klick, Aktenstempel GELÖST mit Phrase, Akte zu, richtige Spur (ui/LoesenFx.js)
// sfx6 = Stadtklang: Gassen/Ufer/Terrassen nach Tageszeit, Schenke abends, Regen auf Dächern, Sturm, Schritte nass/Fliese/Reif, Dunscar-Notenklänge (data/stadtKlang.js)
const audio = new Audio({ kinds: ['sfx', 'sfx2', 'sfx3:hg_|ui_erfolg|vm_', 'sfx4', 'sfx5', 'sfx6', 'sfx7', 'sfx8'] }); // Effekte aus Paket Y und CM; Musik kommt als Notendaten (Paket Z)
wireSounds(state, audio, uiRoot, { cityOf: (m) => cityOf(state, m) });

const ui = new Ui(uiRoot, state, {
  // Beschädigter Hauptstand: die Karte zeigt, was beim Laden genommen würde (neuester Autospeicher oder Sicherung)
  slots: () => SLOTS.map((n) => ({ n, save: validSave(n) ?? (saves.damaged(n) ? saves.readSafe(n)?.stand ?? null : null), thumb: saves.thumb(n) })),
  activeSlot: () => slot,
  berichtErstellen,
  onDeleteSlot: (n) => { const besitz = cloud.besitz(n); clearSave(n); cloud.platzGeloescht(n, besitz); },
  // Sicherungskopien (Hauptmenü → Spielstände). Datei-Export/-Import entfernt (Seb 01.12.2026: Stände ließen sich umschreiben).
  backups: () => SLOTS.map((n) => ({ n, save: validSave(n), backup: saves.backup(n) })),
  onRestoreBackup: (n) => saves.restore(n),
  autos: () => saves.autos(),
  onRestoreAuto: (i) => saves.restoreAuto(i),
  kampfprotokoll,
  onExportKampfprotokoll: () => {
    if (!kampfprotokoll.anzahl()) return false;
    const url = URL.createObjectURL(new Blob([kampfprotokoll.exportText()], { type: 'application/json' }));
    const tag = new Date().toISOString().slice(0, 16).replace(/[T:]/g, '-');
    const a = Object.assign(document.createElement('a'), { href: url, download: `kampfprotokoll-${tag}.json` });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    return true;
  },
  onNewGame: (n = slot, { koop = false, schwierigkeit = 'normal' } = {}) => {
    setSlot(n);
    clearSave();
    state.reset();
    state.setGrad(schwierigkeit); // Schwierigkeitsgrad aus dem Hauptmenü (core/Schwierigkeit.js)
    if (state.grad() === 'albtraum') { state.flags.add('albtraum_endgueltig_info'); state.flags.add(ALBTRAUM_FEST); } // die Regel stand schon bei der Gradwahl; Albtraum bleibt fest
    const { schnell, trainingAus } = teststartAusUrl(state, location);
    if (koop && !state.hasP2()) state.addP2(); // Hauptmenü „Zu zweit spielen“
    ui.showLoadingSave?.({ neu: true });
    // Schnellstarts überspringen das Pflicht-Kampftraining mit Holt; ?training=aus überspringt es auch beim normalen Start
    // Story-Einstieg (Seb 2026-11-30): neue Spiele beginnen mit dem Fall, Holts Training kommt bei der ersten Gefahr.
    // Der alte Einstieg bleibt per ?einstieg=training (oder abwechselnd mit ?einstieg=wechsel) für den Vergleich im Playtest.
    if (!schnell) {
      const lager = (() => { try { return localStorage; } catch { return null; } })();
      einstiegSetzen(state, einstiegVariante(einstiegWahl(lager), lager));
    }
    if (schnell || trainingAus) skipTraining(state);
    started = true;
    restartWorld();
    saveSoon();
  },
  // Pausemenü „Zum Hauptmenü“: speichern und neu laden, so startet das Hauptmenü mit sauberem Zustand
  onQuitToTitle: () => {
    writeSave();
    started = false;
    // Angemeldet: vorher noch hochladen (höchstens 4 s warten, dann trotzdem neu laden)
    Promise.race([cloud.uploadActive(), new Promise((r) => setTimeout(r, 4000))]).catch(() => {}).finally(() => location.reload());
  },
  onContinue: (n = slot, { koop = false } = {}) => {
    setSlot(n);
    if (!loadSlot(n)) state.reset();
    if (koop && !state.hasP2()) state.addP2();
    // Albtraum-Stände von vor dem 07.12.: einmal sagen, dass eine Niederlage den Stand jetzt löscht
    if (state.grad() === 'albtraum' && !state.flags.has('albtraum_endgueltig_info') && !ui.netGuest) {
      state.flags.add('albtraum_endgueltig_info');
      setTimeout(() => { if (!ui.modal) ui.showMessage('Albtraum ist jetzt endgültig', 'Auf Albtraum löscht ab jetzt jede Niederlage im Kampf diesen Spielstand, samt Sicherung und Autospeicherständen. Übungen, Holts Training, Prüfungskämpfe von Ritualen und Festnahmen zählen nicht. Wer das nicht will, stellt jetzt im Pausenmenü unter Optionen einen anderen Grad ein; zurück zu Albtraum geht es danach nicht mehr.'); else ui.toast?.('Albtraum: Eine Niederlage im Kampf löscht jetzt den Spielstand.', 'warn'); }, 4000);
    }
    ui.showLoadingSave?.(); // Ladebild mit Kapitel, Tipps und Zitaten, bis die Welt steht
    started = true;
    restartWorld();
  },
});

if (globalThis.nebelDesktop?.steam?.aktiv) {
  let lokaleGruppe;
  state.on('party', ({ active }) => { if (!active) lokaleGruppe = null; });
  presenceStart(async () => {
    const gast = ui.netGuestConn?.status === 'connected' && ui.netGuestConn;
    const host = ui.netHost?.status === 'connected' && ui.netHost;
    const online = gast || host;
    const lokal = started && state.hasP2() && !online;
    if (lokal) lokaleGruppe ??= crypto.randomUUID();
    else lokaleGruppe = null;
    // Der Gast sieht die Welt des Hosts. Dessen übertragener Eingabekontext beginnt mit Welt, Menü oder Kampf.
    const kampf = gast ? gast.inputScope?.startsWith('["combat",') : started && (game?.scene.isActive('combat') || game?.scene.isActive('combat2'));
    const koop = online ? await onlineGruppenId(gast ? gast.peerToken : host.token) : lokaleGruppe;
    return presenceAus(started ? state : null, { koop, online: !!online, kampf });
  }, globalThis.nebelDesktop.steamPresence);
}

ui.audio = audio;
klangHinweiseVerdrahten(audio, (t) => ui.klangHinweis(t), klangHinweiseAn); // Barrierefreiheit: Klang-Hinweise als Untertitel
// Ladebildschirm (Gerüst in index.html) zeigt den Fortschritt der ersten Ladeliste und gibt danach das Titelmenü frei
// Mit Spielstand auf dem aktiven Platz zeigt er dessen Kapitel, Stadtbild und nur Tipps zu schon bekannten Dingen
const boot = bootLoader(ui, (() => { try { return ladeKontext(saves.read(slot), content); } catch { return null; } })());
// Danach: Kampfbilder (world/Nachladen.js) und Klänge im Hintergrund nachholen, statt den Start damit aufzuhalten
boot.done.then(() => {
  if (!nachladenAn() || !game) return;
  startHintergrund(game);
  game.scene.add('nachlader', class Nachlader extends Phaser.Scene {
    constructor() { super('nachlader'); }
    preload() { audio.preload(this); }
  }, true);
  game.scene.sendToBack('nachlader');
});
registerServiceWorker(boot.done); // spätere Besuche: Bilder und Klänge aus dem Speicher statt erneut aus dem Netz (tools/sw/sw-vorlage.js)

// Paket Z: Musik aus Notendaten (Web Audio), startet mit der ersten Eingabe
const music = new MusicDirector({ audio });
ui.music = music;
music.onSpiel = (id) => galerieMerke('musik', id); // Galerie: jedes Stück, das einmal gespielt hat
wireMusicCues(state, music); // Z/AY/CL: Enden, Ankünfte, Rituale, Jahreszeiten, Abgleiche und Ventile als Ereignisstücke
const setVolumes = audio.setVolumes.bind(audio);
audio.setVolumes = (v) => { const out = setVolumes(v); music.applyVolume(); return out; };
const startMusic = () => music.start();
// Desktop erlaubt Autoplay; der Musikleiter muss trotzdem ausdrücklich gestartet werden (Browser wartet weiter auf Eingabe).
if (globalThis.nebelDesktop) boot.done.then(startMusic);
for (const type of ['pointerdown', 'keydown', 'touchend']) document.addEventListener(type, startMusic, { once: true });
document.addEventListener('visibilitychange', () => { if (ui.netGuest) return; if (document.hidden) music.pause(); else music.resume(); }); // Online-Gast: Ton kommt vom Host
let ritualMemo = {};
setInterval(() => {
  if (document.hidden || !game || ui.netGuest) return; // Online-Gast: eigenes Spiel schläft, Ton kommt vom Host
  const combat = game.scene.isActive('combat') ? game.scene.getScene('combat') : null;
  ritualMemo = updateRitualSounds(state, audio, ritualMemo, { modal: ui.modal }); // DS: Ritualschleifen, Kessel-Rezepte, Uhr-Tick
  const siege = game.scene.getScene('world')?.hg?.siege;
  const ritual = ritualMusic(state, combat?.encounterId ?? null); // DS: Laternennacht, Traum, Schattenseite; DA: Prüfungen Seq 2/1
  const outdoor = !!content.maps[state.map] && isOutdoorMap(content.maps[state.map]);
  music.update({
    ritual,
    spuren: siege ? laternenFaktoren(siege.lit().length, siege.lanterns.length) : ritual === 'hoch_1' ? registerSpuren(state.pathway?.id) : null,
    title: !started,
    titleTrack: ui.galerieTrack ?? ui.titleMusic ?? null, // Galerie: gewähltes Stück statt Titelmusik; // Hauptmenü: ab Varrowmouth die Titelfassung mit dem Pegel-Puls
    combat: combat?.combat ? { id: combat.encounterId, enc: combat.combat.enc, lage: kampfLage(combat.combat, state) } : null, // Adaptive Musik: Boss, Phase, Leben
    vision: state.spiritVision,
    map: state.map,
    city: cityOf(state, state.map),
    zone: content.zones?.[state.map] ? state.map : null,
    playTime: state.playTime,
    fest: state.festAktiv?.(cityOf(state, state.map)) ?? null, // CL: Festmusik auf den Festplätzen
    season: state.season?.() ?? null,
    gezeit: gezeitAt(state.playTime), // DA: Varrowmouth spielt Ebbe- und Flutfassungen
    nebel: state.flags.has('nebelnacht'), outdoor, // eigen: Nebelnacht draußen
    // Z: Lagen mit eigener Schleife (Horchstelle, Treffen, Streife im Freien einer Polizeistadt)
    mode: modeFor({ modal: ui.modal, auction: !!state.auction, wanted: state.wanted ?? 0, police: !!state.cityPolice?.(), outdoor }),
  });
}, 500);

// Erst prüfen, ob der Service Worker zum Stand dieser Seite passt (sonst kämen nach einem Update alte Bilder), dann starten
const starteSpiel = () => { game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: VIEW_W,
  height: VIEW_H,
  pixelArt: true,
  roundPixels: true,
  backgroundColor: '#06070d',
  physics: { default: 'arcade', arcade: { debug: false } },
  input: { gamepad: true }, // Gamepad steuert Spieler 2 (lokaler Koop)
  // Ladeliste: Bilder direkt als <img> statt über XHR + Blob (spart Kopien und Rechenzeit); auch Android lädt
  // 32 Dateien gleichzeitig statt Phasers Vorgabe 6 (GitHub Pages spricht HTTP/2). Mit Sammelpaketen kommen die
  // meisten Bilder ohne Netz (data:-Adressen), da dürfen viel mehr gleichzeitig in Arbeit sein
  loader: { maxParallelDownloads: paketeInfo().zustand === 'aus' ? 32 : 128, imageLoadType: 'HTMLImageElement' },
  scale: { mode: Phaser.Scale.NONE },
  scene: [WorldScene, WorldScene2, CombatScene, CombatScene2], // WorldScene2: rechte Hälfte des Splitscreens (Kapitel 4)
  callbacks: {
    preBoot: (g) => {
      g.registry.set('state', state);
      g.registry.set('ui', ui);
      g.registry.set('music', music);
      g.registry.set('audio', audio);
      g.registry.set('boot', boot);
      g.events.on('kampf-ende', nachKampf); // CombatScene.leave: Autospeichern nach dem Kampf
    },
  },
}); fit(); };
// Englisch: Wörterbuch (eigener Baustein, core/I18n.js) vor dem ersten Spieltext da; bis dahin hält der Ladebildschirm seine Texte verdeckt
const wbBereit = woerterbuchBereit().then(() => document.getElementById('boot')?.classList.remove('wb-wartet'));
Promise.all([swBereit(), wbBereit]).then(starteSpiel);

const fitMerk = {}; // letzte Höhe ohne Bildschirmtastatur (core/Bildgroesse.js fitHoehe)
function fit() {
  const touch = document.documentElement.classList.contains('touch');
  const w = window.visualViewport?.width ?? window.innerWidth;
  const h = fitHoehe(window.visualViewport?.height ?? window.innerHeight, { touch, tippt: istTextfeld(document.activeElement) }, fitMerk);
  const k = bildFaktor(w, h, zugang().bild, touch);
  frame.style.width = `${VIEW_W * k}px`;
  frame.style.height = `${VIEW_H * k}px`;
  frame.style.setProperty('--k', k);
  game?.scale?.refresh(); // Eingabe-Koordinaten an die neue Größe anpassen
}
onZugang(k => { if (k === 'bild') fit(); });
window.addEventListener('resize', fit);
window.visualViewport?.addEventListener('resize', fit);
window.addEventListener('orientationchange', () => setTimeout(fit, 200));
document.addEventListener('focusout', () => setTimeout(fit, 300)); // Tastatur zu: Bild wieder an den freien Platz anpassen
document.addEventListener('fullscreenchange', () => setTimeout(fit, 100));
const rotateBtn = document.querySelector('[data-rotate-fullscreen]');
if (ui.canFullscreen()) rotateBtn?.addEventListener('click', () => ui.toggleFullscreen());
else rotateBtn?.remove(); // iPhone: kein Vollbild im Browser (Hinweis im Menü: „Zum Home-Bildschirm“)
window.addEventListener('touchstart', () => setTimeout(fit, 0), { once: true, passive: true });
// Kein Kontextmenü beim langen Drücken (Handy)
frame.addEventListener('contextmenu', (e) => e.preventDefault());
// Schließen/Neuladen: noch einmal speichern. Warnen, wenn das nicht klappt (Speicher voll) oder gerade ein Kampf läuft
// (der Kampf selbst wird nicht gespeichert, nach dem Laden steht man davor). Der Browser zeigt dann seine eigene Rückfrage.
window.addEventListener('beforeunload', (e) => {
  if (!started || ui.netGuest) return;
  const ok = writeSave();
  if (!ok) { e.preventDefault(); e.returnValue = ''; }
});

// --- Konto & Cloud-Speicher (src/net/Cloud.js, Abgleichregeln in src/core/CloudSync.js) -----------------------
// Ohne Anmeldung passiert hier nichts. Angemeldet: Abgleich beim Start und im Konto-Menü, beim Spielen lädt der
// aktive Platz alle zwei Minuten (und wenn der Tab in den Hintergrund geht) hoch. Online-Gäste spielen keinen eigenen
// Stand und laden nichts hoch.
const cloud = (() => {
  let rows = null;
  let syncing = null;
  let lastUp = 0;
  let versionsWarnung = false;
  const io = {
    local: (n) => saves.valid(n),
    localRaw: (n) => saves.raw(n),
    writeLocal: (n, stand) => saves.replace(n, stand, { keepTime: true }),
    download: async (n) => { const d = await Cloud.downloadSave(n); return d && typeof d === 'object' && d.v ? d : null; },
    upload: (n, stand) => Cloud.uploadSave(n, stand),
  };
  /** Erstverknüpfung für Platz n noch offen (noch nie erfolgreich mit einem Konto abgeglichen, siehe SlotKonto.js)? */
  const erstOffen = (n, account) => !slotKonto.owner(n) && (!slotKonto.last() || erstabgleich.offen(account).includes(n));
  /**
   * Ausstehende Cloud-Löschungen des Kontos nachholen (Codex-Gesamtprüfung 12.12.). Gibt die Plätze zurück, die noch
   * offen sind (dort darf der Abgleich nichts herunterladen, sonst käme die gelöschte Welt zurück) und die gelöschten.
   */
  async function loeschungenNachholen(account, liste) {
    const offen = new Set();
    const geloescht = new Set();
    for (const [n, bis] of cloudLoeschen.offen(account)) {
      if (Cloud.currentUser()?.id !== account) { offen.add(n); continue; }
      if (saves.raw(n)) { cloudLoeschen.erledigt(account, n, bis); continue; } // neues Spiel im Platz: der Abgleich lädt es hoch
      const row = liste?.find((r) => r.slot === n);
      try {
        if (row && cloudTime(row) < bis) { await Cloud.deleteSave(n, { account }); geloescht.add(n); }
        cloudLoeschen.erledigt(account, n, bis); // ohne Zeile oder mit neuerem Stand von einem anderen Gerät: nichts zu tun
      } catch { offen.add(n); }
    }
    return { offen, geloescht };
  }
  const api = {
    user: () => Cloud.currentUser(),
    /** Vor dem Löschen eines Platzes: wem gehört er (Menü „Löschen“ und Albtraum-Niederlage)? */
    besitz(n) {
      const account = Cloud.currentUser()?.id ?? null;
      const hatLokal = !!saves.raw(n);
      return { account, owner: slotKonto.owner(n), eigen: !!account && slotKonto.status(n, account, hatLokal) === 'eigen' };
    },
    /**
     * Platz n wurde lokal gelöscht. Den Cloud-Stand nur für das Konto löschen, dem der Platz gehörte (Codex-Gesamtprüfung
     * 12.12.: vorher traf es auf einem geteilten Browser den gleichnamigen Platz des gerade angemeldeten Kontos). Die Welt
     * eines anderen Kontos wird nur lokal gelöscht; nach einer Albtraum-Niederlage wird ihr Cloud-Stand vorgemerkt und
     * beim nächsten Abgleich dieses Kontos gelöscht (sonst käme die verlorene Welt zurück). Klappt das Löschen nicht,
     * bleibt es vorgemerkt und der nächste Abgleich holt es nach.
     */
    platzGeloescht(n, b, { albtraum = false } = {}) {
      const bis = Date.now();
      if (b?.account && b.eigen) {
        cloudLoeschen.merke(b.account, n, bis);
        Cloud.deleteSave(n, { account: b.account })
          .then(() => { cloudLoeschen.erledigt(b.account, n, bis); }, () => {})
          .finally(() => { api.refresh().catch(() => {}); });
      } else if (albtraum && b?.owner && b.owner !== b.account) {
        cloudLoeschen.merke(b.owner, n, bis);
      }
    },
    recovery: () => Cloud.inRecovery(),
    rows: () => rows,
    status: (n) => {
      const local = saves.valid(n);
      const account = Cloud.currentUser()?.id;
      if (!local && account && cloudLoeschen.offen(account).some(([p]) => p === n)) return 'loeschen-offen';
      const fremd = slotKonto.status(n, Cloud.currentUser()?.id, !!local) === 'fremd';
      return slotStatus(local, rows?.find((r) => r.slot === n) ?? null, { rev: SAVE_REV }, { fremd });
    },
    /** Platz mit lokaler Welt eines anderen Kontos ausdrücklich dem angemeldeten Konto zuordnen und abgleichen. */
    async claim(n) {
      const account = Cloud.currentUser()?.id;
      if (!account || ui.netGuest) throw new Error('nicht angemeldet');
      if (!slotKonto.assign(n, account)) throw new Error('Speicher');
      return api.sync();
    },
    errorText: (e) => Cloud.authErrorText(e),
    async refresh() { rows = Cloud.currentUser() ? await Cloud.listSaves() : null; api.rerender(); return rows; },
    /** Alle Plätze abgleichen. Im laufenden Spiel nur hochladen (sonst überschriebe ein Download den gespielten Stand). */
    sync() {
      if (!Cloud.currentUser() || ui.netGuest) return Promise.resolve([]);
      if (started) {
        const account = Cloud.currentUser()?.id;
        return api.uploadActive().then(() => Cloud.listSaves()).then((l) => loeschungenNachholen(account, l)).then(() => api.refresh()).then(() => []);
      }
      if (!syncing) {
        syncing = (async () => {
          const account = Cloud.currentUser()?.id;
          const active = () => !started && !ui.netGuest && Cloud.currentUser()?.id === account;
          const liste = await Cloud.listSaves();
          const loe = await loeschungenNachholen(account, liste);
          const before = (liste ?? []).filter((r) => !loe.geloescht.has(r.slot));
          // Erster Abgleich auf diesem Gerät: Plätze mit lokaler Welt ohne Konto merken; für sie gilt die Erstverknüpfung,
          // bis sie einmal erfolgreich abgeglichen sind (auch wenn der erste Download abbricht).
          if (!slotKonto.last()) erstabgleich.merke(account, SLOTS.filter((n) => io.local(n) && !slotKonto.owner(n)));
          const allowed = (n, local) => slotKonto.status(n, account, !!local) === 'eigen';
          const done = (n) => { if (Cloud.currentUser()?.id === account) slotKonto.assign(n, account); };
          // Erstes Konto auf diesem Gerät (z. B. frische Steam-Fassung): mitgebrachte Cloud-Welt geht vor (CloudSync.runSync)
          const erstVerknuepft = (n) => erstOffen(n, account);
          const plaetze = SLOTS.filter((n) => !loe.offen.has(n));
          const res = await runSync(plaetze, before, { ...io, active, allowed, done, erstVerknuepft }, { rev: SAVE_REV });
          for (const n of loe.offen) res.push({ n, act: 'loeschen', ok: false });
          if (Cloud.currentUser()?.id === account) slotKonto.markDevice(account);
          rows = await Cloud.listSaves();
          return res;
        })().finally(() => { syncing = null; });
      }
      return syncing;
    },
    summary(res) {
      const up = res.filter((r) => r.ok && r.act === 'upload').length;
      const down = res.filter((r) => r.ok && r.act === 'download').length;
      const bad = res.filter((r) => !r.ok).length;
      const fremd = res.filter((r) => r.act === 'fremd').length;
      const neuer = res.filter((r) => r.act === 'newer-version').length;
      if (res.some((r) => r.act === 'loeschen' && !r.ok)) return 'Ein gelöschter Platz ist in der Cloud noch nicht gelöscht. Der nächste Abgleich versucht es wieder.';
      if (bad) return 'Ein Teil des Abgleichs hat nicht geklappt. Versuche es gleich nochmal.';
      if (neuer) return 'Ein Cloud-Stand stammt aus einer neueren Spielversion und wurde nicht abgeglichen. Lade die Seite neu (Steam: Spiel aktualisieren).';
      if (fremd) return 'Ein Platz enthält die Welt eines anderen Kontos und wurde nicht abgeglichen.';
      if (!up && !down) return 'Alles abgeglichen.';
      const text = `Abgeglichen: ${up} hochgeladen, ${down} heruntergeladen.`;
      // Beide behalten (Codex-Gesamtprüfung 12.12. Nr. 8): die bisherige Welt dieses Geräts liegt in einem freien Platz
      // (Bei drei Plätzen bleibt höchstens einer frei, also höchstens ein solcher Platz.)
      const beide = res.find((r) => r.ok && r.vorrang && r.behalten);
      if (beide) return `${text} Beide Welten sind behalten: Die Welt aus deinem Konto liegt in Platz ${beide.n}, die bisherige Welt dieses Geräts jetzt in Platz ${beide.behalten}.`;
      return res.some((r) => r.ok && r.vorrang)
        ? `${text} Deine Welt aus dem Konto ist jetzt hier, der bisherige Stand dieses Geräts liegt unter Spielstände → Sicherungen.`
        : text;
    },
    /** Aktiven Platz hochladen, wenn er seit dem letzten Hochladen neu geschrieben wurde. */
    async uploadActive() {
      if (!Cloud.currentUser() || ui.netGuest) return;
      const d = saves.valid(slot);
      if (!d || !(d.savedAt > lastUp)) return;
      const account = Cloud.currentUser()?.id;
      if (slotKonto.status(slot, account, true) !== 'eigen') return; // Welt eines anderen Kontos: nicht hochladen
      if (!rows) rows = await Cloud.listSaves();
      const row = rows?.find((r) => r.slot === slot) ?? null;
      // Codex-Gesamtprüfung 12.12.: Cloud-Stand aus einer neueren Spielversion nie überschreiben, auch nicht beim Spielen
      if (row && (row.save_rev ?? 0) > SAVE_REV) {
        if (!versionsWarnung) { versionsWarnung = true; ui.toast?.('Dein Cloud-Stand stammt aus einer neueren Spielversion. Aktualisiere das Spiel (Seite neu laden), bis dahin wird nichts hochgeladen.', 'warn'); }
        return;
      }
      // Erstverknüpfung noch offen (z. B. erster Download abgebrochen): die Welt aus dem Konto nicht überschreiben
      if (row && erstOffen(slot, account)) return;
      await Cloud.uploadSave(slot, d);
      slotKonto.assign(slot, account);
      cloudLoeschen.erledigt(account, slot); // neue Welt im Platz ersetzt eine vorgemerkte Löschung
      lastUp = d.savedAt;
    },
    async loadPrev(n) {
      const before = saves.raw(n);
      const account = Cloud.currentUser()?.id;
      const d = await Cloud.downloadSave(n, { prev: true });
      if (!d || !d.v) throw new Error('keine Sicherung');
      if (account !== Cloud.currentUser()?.id || before !== saves.raw(n) || (d.rev ?? 0) > SAVE_REV) throw new Error('Abgleich überholt');
      if (!saves.replace(n, d)) throw new Error('Speicher');
      slotKonto.assign(n, account);
      await Cloud.uploadSave(n, saves.valid(n));
      rows = await Cloud.listSaves();
    },
    signIn: (m, p) => Cloud.signIn(m, p),
    signUp: (m, p) => Cloud.signUp(m, p),
    resetPassword: (m) => Cloud.resetPassword(m),
    updatePassword: (p) => Cloud.updatePassword(p),
    signOut: () => Cloud.signOut().then(() => { rows = null; }),
    /** Konto-Menü geöffnet: supabase-js laden und Übersicht holen. */
    open() { Cloud.client().then(() => (Cloud.currentUser() ? api.sync() : null)).then(() => api.rerender(), () => {}); },
    /** Hauptmenü neu zeichnen, wenn es offen ist und gerade niemand in ein Feld tippt. */
    rerender() {
      if (ui.modal !== 'title' || started || ui.titleLeaving) return;
      if (document.activeElement?.classList?.contains('cloud-input')) return;
      const v = ui.titleView ?? 'main';
      if (!['main', 'slots', 'konto', 'backups'].includes(v)) return;
      if (v === 'konto' && !Cloud.currentUser() && !Cloud.inRecovery() && ui.layer.querySelector('.konto-pw')) return; // Anmeldefeld nicht leeren
      ui.showTitle(v, { sel: ui.titleSel ?? 0 });
    },
  };
  setInterval(() => { if (started && !document.hidden) api.uploadActive().catch(() => {}); }, 120000);
  document.addEventListener('visibilitychange', () => { if (document.hidden && started) { writeSave(); api.uploadActive().catch(() => {}); } });
  return api;
})();
// Online-Koop (src/net): Host öffnet im Pausemenü einen Raum, Gast tritt im Hauptmenü mit dem Code bei
if (typeof RTCPeerConnection !== 'undefined' && typeof HTMLCanvasElement !== 'undefined' && HTMLCanvasElement.prototype.captureStream) {
  ui.net = {
    cleanCode: cleanRoomCode,
    validCode: validRoomCode,
    // Fremde Beitritte bestätigt der Host; nur der lokale Testtreffpunkt (?netlocal, gleicher Browser) verzichtet darauf.
    makeHost: (onStatus) => new OnlineHost({ game, ui, state, music, confirmJoin: !localSignalRequested(location.search) }, onStatus),
    makeGuest: (onStatus) => new OnlineGuest({ game, ui, music, frame }, onStatus),
  };
  window.addEventListener('beforeunload', () => { ui.netHost?.close(); ui.netGuestConn?.leave({ reload: true }); });
}
// --- Freunde & Koop-Einladungen (src/net/Freunde.js, Logik src/core/Freunde.js, Ansicht src/ui/FreundeUi.js) -----
// Nur mit Konto. Angemeldet meldet das Spiel alle 30 s ein Lebenszeichen (online + was man gerade tut) und holt dabei
// Einladungen ab. Eine neue Einladung erscheint im Hauptmenü oben (Annehmen = beitreten), im Spiel als Hinweis.
function makeFriends() {
  let profile = null;
  let list = null;
  let invites = [];
  let error = '';
  let timer = null;
  let pinging = null;
  const seen = new Set(); // schon gemeldete Einladungen (Absender:Code)
  const dismissed = new Set(); // abgelehnte (Absender:Code)
  const invitedAt = {}; // eigene Einladungen: Freund → Zeitpunkt
  const errText = (e) => {
    if (e?.code === 'name_taken') return 'Diesen Namen hat schon jemand. Wähle einen anderen.';
    if (e?.code === 'name_bad') return 'Erlaubt sind Buchstaben, Ziffern, Leerzeichen, Punkt, Strich und Unterstrich.';
    const m = String(e?.message ?? e ?? '').toLowerCase();
    if (m.includes('fetch') || m.includes('network') || m.includes('timeout')) return 'Keine Verbindung zum Server.';
    if (m.includes('nicht angemeldet')) return 'Bitte melde dich zuerst an (Konto & Cloud).';
    return 'Das hat nicht geklappt. Versuche es später nochmal.';
  };
  const rerender = (kontoGewechselt = false) => {
    if (ui.friends !== api) return;
    if (ui.modal === 'title' && !started && !ui.titleLeaving) {
      if (!kontoGewechselt && document.activeElement?.classList?.contains('cloud-input')) return;
      const v = ui.titleView ?? 'main';
      if (['main', 'koop', 'join', 'freunde'].includes(v)) ui.showTitle(v, { sel: ui.titleSel ?? 0 });
    } else if (ui.modal === 'pause' && ui.titleView === 'online' && (kontoGewechselt || !ui.layer.querySelector('button[disabled]'))) {
      ui.openPause?.('', { view: 'online', sel: ui.titleSel ?? 0 });
    }
  };
  const api = {
    user: () => Cloud.currentUser(),
    profile: () => profile,
    list: () => list,
    error: () => error,
    errorText: errText,
    invites: () => liveInvites(invites, dismissed),
    invitedAt: () => invitedAt,
    async ensure() {
      if (!Cloud.currentUser()) return null;
      try { profile = await Freunde.ensureProfile(); error = ''; } catch (e) { error = errText(e); throw e; }
      return profile;
    },
    async refresh() {
      if (!Cloud.currentUser()) { list = null; return null; }
      if (!profile) await api.ensure();
      list = await Freunde.friendList();
      rerender();
      return list;
    },
    async ping() {
      if (!Cloud.currentUser() || pinging) return pinging;
      pinging = (async () => {
        if (!profile) await api.ensure();
        const activity = activityOf({ started, guest: !!ui.netGuest, hosting: !!ui.netHost && !['closed', 'error'].includes(ui.netHost.status), hostConnected: ui.netHost?.status === 'connected' });
        invites = await Freunde.ping(activity);
        if (ui.friends !== api) return;
        const fresh = api.invites().filter((i) => !seen.has(`${i.from_user}:${i.room_code}`));
        for (const i of fresh) seen.add(`${i.from_user}:${i.room_code}`);
        if (fresh.length) {
          if (!ui.netGuest) ui.sfx?.('ui_einladung'); // 29.11.: neue Einladung klingt (Hauptmenü und im Spiel)
          if (started && !ui.netGuest) ui.toast?.('Ein Freund lädt dich zum Koop ein. Annehmen im Hauptmenü (Esc → Zum Hauptmenü).', 'gold');
          else rerender();
        }
      })().catch((e) => {
        // Datenbank ohne Freunde-Funktionen (Migration docs/supabase/nebelakten_freunde.sql fehlt): nicht alle paar Sekunden erneut 404 erzeugen
        if (e?.code === 'PGRST202' || e?.code === 'PGRST205' || e?.code === '42P01' || e?.status === 404) { clearInterval(timer); timer = null; }
      }).finally(() => { pinging = null; });
      return pinging;
    },
    async setName(n) { profile = (await Freunde.setName(n)) ?? profile; return profile; },
    async add(q) { const r = await Freunde.addFriend(q); await api.refresh().catch(() => {}); return addFriendText(r?.result); },
    async answer(uid, yes) { await Freunde.answerFriend(uid, yes); await api.refresh().catch(() => {}); },
    async remove(uid) { await Freunde.removeFriend(uid); await api.refresh().catch(() => {}); },
    async invite(uid, code) { await Freunde.invite(uid, code); invitedAt[uid] = Date.now(); ui.sfx?.('ui_einladung_senden'); },
    /** Einladung annehmen: aus der Liste nehmen und in der Datenbank löschen. */
    takeInvite(uid) {
      const inv = api.invites().find((i) => i.from_user === uid);
      if (!inv) return null;
      invites = invites.filter((i) => i.from_user !== uid);
      Freunde.dropInvite(uid).catch(() => {});
      return inv;
    },
    declineInvite(uid) {
      const inv = api.invites().find((i) => i.from_user === uid);
      if (inv) dismissed.add(`${inv.from_user}:${inv.room_code}`);
      invites = invites.filter((i) => i.from_user !== uid);
      Freunde.dropInvite(uid).catch(() => {});
    },
    /** Raum geschlossen: eigene Einladungen zurückziehen. */
    roomClosed() { for (const k of Object.keys(invitedAt)) delete invitedAt[k]; if (Cloud.currentUser()) Freunde.dropMyInvites().catch(() => {}); },
    rerender,
    stop() { clearInterval(timer); },
    start() {
      api.ping().then(() => {
        if (ui.friends === api && (ui.titleView === 'freunde' || (ui.modal === 'pause' && ui.titleView === 'online'))) {
          api.refresh().catch(() => {});
        }
      });
      timer = setInterval(() => api.ping(), PING_MS);
    },
  };
  return api;
}
fit();

ui.cloud = cloud;
const switchFriendAccount = Freunde.bindFriendAccount(ui, makeFriends);
// Gast hat die Seite eben neu geladen (F5, Absturz-Neustart): Code steht schon drin, ein Klick bringt ihn zurück in den Raum
const rueckkehr = ui.net ? leseRueckkehr() : null;
if (rueckkehr?.weg && Date.now() - rueckkehr.weg < 70000) {
  ui.netCode = rueckkehr.code;
  ui.showTitle('join', { focus: 'netjoin', notice: 'Du warst eben noch in diesem Raum. Beitreten bringt dich zurück auf deinen Platz.' });
} else ui.showTitle();
// Gespeicherte Anmeldung wiederherstellen und gleich abgleichen (läuft, während der Ladebildschirm noch Bilder lädt)
Cloud.initCloud().then((u) => {
  if (Cloud.inRecovery()) ui.titleView = 'konto'; // über „Passwort vergessen“-Link zurück: gleich das Feld fürs neue Passwort
  if (u) cloud.sync().catch(() => {}).finally(() => cloud.rerender());
});
Cloud.onAuthChange((u) => {
  switchFriendAccount(u?.id ?? null);
  cloud.rerender();
});

// Für Tests und Debugging in der Browser-Konsole.
if (testzugang()) window.__nebel = { get game() { return game; }, state, ui, content, audio, music, scene: () => game?.scene.getScene('world'), nachladen: nachladeInfo, pakete: paketeInfo, kernszene: (id) => (id.startsWith('k3_thron') ? { id, kern: true, shots: thronShots(id === 'k3_thron_s', state.hasP2?.()) } : kernszeneBauen(id)) };
