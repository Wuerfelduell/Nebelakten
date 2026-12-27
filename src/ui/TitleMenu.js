import { startIntroTour } from './IntroTour.js';
import { reglerStil, ziehRegler } from './regler.js';
import { CREDITS as ABSPANN_CREDITS, ABSPANN_UI } from '../data/abspann.js';
import { abspannVerfuegbar, standNachEnde } from '../core/Abspann.js';
import { CHRONIK_UI } from '../data/chronik.js';
import { getLang, setLang, tr } from '../core/I18n.js';
import { IMPORT_MAX, IMPORT_ZU_GROSS } from '../core/Spielstaende.js';
import { SAVE_REV } from '../core/GameState.js';
import { erfolgeSeite } from './ErfolgeUi.js';
import { fxStufe, stepFxStufe, FX_STUFEN, FX_NAMEN, lichtStufe, stepLichtStufe, LICHT_STUFEN, LICHT_NAMEN } from '../core/Grafik.js';
import { ZUGANG, zugang, stepZugang } from '../core/Zugang.js';
import { GRADE, GRAD_NAMEN, GRAD_TEXTE, GRAD_STANDARD } from '../core/Schwierigkeit.js';
import { kontoBody, kontoSub, kontoAct, bindKonto } from './KontoUi.js';
import { freundeBody, freundeSub, freundeAct, bindFreunde, inviteBanner, pauseInviteHtml } from './FreundeUi.js';
import { symbolItem, keysListHtml, keysMenuHtml, keysNoticeHtml, keysAct, isCapturing, cancelCapture, isPadCapturing } from './Tastenbelegung.js';
import { abortPadCapture } from '../core/PadMap.js';
import { TITLE_LAYERS, CANAL_TITLE_LAYERS, dmTitleLayers, spielstandUrl, DM_CITIES, P2_LOOKS } from '../world/assets.js';
import { fotoStart } from './Fotomodus.js';
import { berichtAktion } from './FehlerberichtUi.js';
import { notizStart, ptmUmschalten, paketExport, fragebogenOeffnen } from './PlaytestUi.js';
import { ptmAn } from '../core/PlaytestModus.js';
import { esc } from './esc.js';
import { bestiarTitelHtml, bindBestiarTitel } from './BestiarTitel.js';
import { galerieAnsicht, galerieAct, galerieSub, istGalerieAnsicht, galRasterSchritt } from './GalerieUi.js';
import { scrollMenu } from './MenuFocus.js';
import { openPadKeyboard } from './PadKeyboard.js';
import { titelStimmung } from '../core/TitelStimmung.js';
import { titelFxHtml, startTitelFx } from './TitelFx.js';
import { netErrorText, qualityLevel, qualityText } from '../net/meldungen.js';
import { netdiagAktiv } from '../net/gastKampfTiming.js';
import { istFallEinstieg } from '../core/Einstieg.js';
import { ladeKapitel } from './Ladebildschirm.js';

/** Wählbare Menüpunkte: Knöpfe und Textfelder (Gamepad: A öffnet bei Textfeldern die Bildschirmtastatur, MenuPad.js). */
const MENU_ITEMS = '.tm-item, input.cloud-input, input.net-code-input';

/**
 * Hauptmenü (Titelbildschirm): animierte Kulisse, Titel-Schriftzug und ein Menü, das sich mit Maus, Touch,
 * Tastatur (Pfeile/WASD, Enter/E, Esc) und Gamepad (Steuerkreuz/Stick, A, B) bedienen lässt.
 * Ansichten: Hauptmenü, Spielstände (mit Sicherungen), Konto & Cloud, Koop, Optionen, Credits. Ui.showTitle() ruft showTitleMenu() auf.
 */

/** spielstand_marken.png: 12 Marken à 16 px (Kapitel 1–6, Koop, Pfad, Sequenz, Nachspiel, Verzicht, Seq 1). */
const mark = (i, title = '') => `<span class="tm-mark" style="background-position:${((i / 11) * 100).toFixed(2)}% 0" title="${esc(title)}"></span>`;
const VOL_STEPS = 10;

// Mitwirkende: gemeinsam mit dem Abspann nach dem Spielende (data/abspann.js)
const CREDITS = ABSPANN_CREDITS.map(([h, names]) => [h[0], names.map((x) => x[0])]);

export function showTitleMenu(ui, view = 'main', { sel = 0, focus = null, notice = '', capturing = null, zeige = null, fokus = null } = {}) {
  if (!capturing) cancelCapture();
  if (!istGalerieAnsicht(view)) { ui.galerieTrack = null; ui.galZeige = null; } // Galerie verlassen: wieder die Titelmusik
  const c = ui.state.content;
  const slots = ui.slots();
  const active = ui.activeSlot();
  const saved = slots.find((x) => x.n === active)?.save ?? null;
  const anySave = slots.some((x) => x.save);
  const backups = (view === 'slots' || view === 'backups') ? ui.backups().filter((b) => b.backup) : [];
  const autos = (view === 'slots' || view === 'backups') ? ui.autos() : [];
  const sicherSub = [backups.length ? (backups.length === 1 ? '1 Sicherung' : `${backups.length} Sicherungen`) : '', autos.length ? (autos.length === 1 ? '1 Autospeicherstand' : `${autos.length} Autospeicherstände`) : ''].filter(Boolean).map((t) => `<span>${t}</span>`).join(' · ');
  const city = saved?.map ? (c.maps[saved.map]?.city ?? 'kettlegate') : null;
  const free = saved ? (slots.find((x) => !x.save)?.n ?? null) : active;
  ui.titleView = view;

  // E/Enter auf dem Hauptmenü ohne Auswahl, N: neues Spiel (bleiben wie früher)
  ui.titleContinue = saved ? () => start(ui, () => { ui.close(); ui.onContinue(active); }) : null;
  ui.titleNew = (n = free, opts = {}) => {
    if (n == null) { showTitleMenu(ui, 'slots', { notice: 'Alle drei Plätze sind belegt. Wähle einen Platz zum Überschreiben.' }); return; }
    if (!opts.schwierigkeit) { ui.gradWahl = { n, opts }; showTitleMenu(ui, 'grad', { focus: 'grad_normal' }); return; } // erst den Schwierigkeitsgrad wählen
    start(ui, () => {
      ui.testArmed = true;
      ui.close();
      ui.onNewGame(n, opts);
      // Einstieg (2026-11-29): die wichtigsten Tasten gleich zu Beginn, statt sie im Pausenmenü suchen zu müssen
      const tasten = '<div class="footer intro-tasten"><span class="key">WASD</span> laufen · <span class="key">E</span> sprechen, untersuchen · <span class="key">J</span> Notizbuch: Aufträge und Lexikon · <span class="key">Esc</span> Menü und Steuerung</div>'
        // Zu zweit: Spieler 2 sieht seine Tasten gleich mit (Pfeile, Enter, Ziffernblock 0)
        + (opts.koop ? '<div class="footer intro-tasten">Spieler 2: <span class="key">Pfeile</span> laufen · <span class="key">Enter</span> sprechen, untersuchen · <span class="key">Ziffernblock 0</span> Geistsicht</div>' : '');
      // Story-Einstieg (core/Einstieg.js): Marlowe wartet gleich, Holt kommt erst bei Gefahr, also nicht „erst auf die Matte“ ankündigen
      const intro = (istFallEinstieg(ui.state) || ui.state.flags.has('training_done')) ? (c.start.intro_fall ?? c.start.intro) : c.start.intro;
      // Seb 2026-12-04: Intro in drei Phasen, Marlowe hervorgehoben, danach die Leisten im HUD einzeln erklärt (ui/IntroTour.js)
      // Handy: vorher stand hier gar nichts, wer zum ersten Mal am Handy spielt, erfuhr nirgends, wie man läuft und spricht
      const tippen = '<div class="footer intro-tasten">Tippe auf den Boden, um hinzulaufen · Tippe auf Leute und Dinge, um zu sprechen oder zu untersuchen · Zahnrad oben rechts: Menü und Steuerung</div>';
      startIntroTour(ui, { title: c.start.intro_title, text: intro, scene: 'kapitel1_karte', extra: ui.touch ? (opts.koop ? '' : tippen) : tasten });
    });
  };

  const item = (act, label, { sub = '', cls = '', attrs = '' } = {}) => `<button class="tm-item ${cls}" data-act="${act}" ${attrs}><span class="tm-flame"></span><span class="tm-label">${label}</span>${sub ? `<small class="tm-sub">${sub}</small>` : ''}</button>`;
  const back = () => item('back', 'Zurück', { cls: 'tm-back' });
  const lang = () => {
    const en = getLang() === 'en';
    return item('lang', `${en ? 'Language' : 'Sprache'}: ${en ? '<span class="muted">Deutsch</span> · <b>English</b>' : '<b>Deutsch</b> · <span class="muted">English</span>'}`, { attrs: 'data-no-tr data-lr="1"' });
  };

  let body = '';
  let galSide = '';
  if (view === 'main') {
    // Übersichtlich (2026-11-29): höchstens sieben Punkte, seltener Gebrauchtes unter Extras
    body = `${inviteBanner(ui)}<nav class="tm-menu">
      ${saved ? item('continue', standNachEnde(saved) ? ABSPANN_UI.nach_ende[0] : 'Fortsetzen', { sub: slotInfo(ui, saved), cls: 'tm-primary' }) : ''}
      ${item('new', 'Neues Spiel', { cls: saved ? '' : 'tm-primary' })}
      ${item('slots', 'Spielstände')}
      ${item('koop', 'Zu zweit spielen')}
      ${item('options', 'Optionen')}
      ${item('hilfe', 'Hilfe')}
      ${item('extras', 'Extras', { sub: extrasSub(ui) })}
      ${lang()}
    </nav>`;
  } else if (view === 'hilfe') {
    body = `<h3 class="tm-head">Hilfe</h3><nav class="tm-menu">${berichtEintraege(item)}${back()}</nav>`;
  } else if (view === 'extras') {
    body = `<h3 class="tm-head">Extras</h3>
      <nav class="tm-menu">
        ${ui.cloud ? item('konto', 'Konto &amp; Cloud', { sub: kontoSub(ui) }) : ''}
        ${c.erfolge?.list?.length ? item('erfolge', 'Erfolge', { sub: erfolgSub(ui) }) : ''}
        ${item('galerie', 'Galerie', { sub: galerieSub(c) })}
        ${item('bestiar', 'Bestiarium', { sub: 'Gegner aus allen Spielständen' })}
        ${item('credits', 'Mitwirkende')}
        ${back()}
      </nav>`;
  } else if (view === 'slots') {
    body = `<h3 class="tm-head">Spielstände</h3>${notice ? `<p class="tm-notice">${esc(notice)}</p>` : ''}
      <div class="tm-slots">${slots.map(({ n, save: d, thumb }) => slotCard(ui, n, d, n === active, thumb)).join('')}</div>
      <nav class="tm-menu tm-row">${backups.length || autos.length ? item('backups', 'Sicherungen', { sub: sicherSub }) : ''}${back()}</nav>
      <input type="file" class="tm-file" accept=".json,application/json" hidden>`;
  } else if (view === 'backups') {
    body = `<h3 class="tm-head">Sicherungen</h3>${notice ? `<p class="tm-notice">${esc(notice)}</p>` : ''}
      <div class="tm-slots">${backups.length ? `<p class="tm-text tm-small">Bevor ein Spielstand aus einer älteren Spielversion zum ersten Mal geladen wird, legt das Spiel eine Sicherung an. Wiederherstellen tauscht Spielstand und Sicherung, das lässt sich also rückgängig machen.</p>${backups.map((b) => backupCard(ui, b)).join('')}` : ''}
        ${backups.length || autos.length ? '' : '<p class="tm-text muted">Keine Sicherungen vorhanden.</p>'}
        <h4 class="tm-subhead">Autospeicher</h4>
        <p class="tm-text tm-small">Vor Bossen und Ritualen, nach schweren Kämpfen und abgeschlossenen Fällen legt das Spiel zusätzlich einen Autospeicherstand an. Die letzten drei bleiben, auch wenn ein Platz gelöscht wird. Zurückholen macht den bisherigen Stand zur Sicherung.</p>
        ${autos.length ? autos.map((x) => autoCard(ui, x)).join('') : '<p class="tm-text muted">Noch keine Autospeicherstände.</p>'}
      </div>
      <nav class="tm-menu tm-row">${item('back', 'Zurück', { cls: 'tm-back', attrs: 'data-back="slots"' })}</nav>`;
  } else if (view === 'koop') {
    body = `<h3 class="tm-head">Zu zweit spielen</h3>${inviteBanner(ui)}
      <p class="tm-text">Zwei Ermittler an einem Rechner: Spieler 2 läuft mit, hat eigenes Leben, eigenes Inventar und einen eigenen Pfad. Geld, Ansehen und Fälle teilt ihr.</p>
      <nav class="tm-menu">
        ${saved ? item('continue2', 'Fortsetzen zu zweit', { sub: slotInfo(ui, saved), cls: 'tm-primary' }) : ''}
        ${item('new2', 'Neues Spiel zu zweit', { cls: saved ? '' : 'tm-primary' })}
        ${ui.net ? item('join', 'Online beitreten', { sub: 'Mit dem Raumcode eines Freundes als Spieler 2' }) : ''}
        ${ui.net && ui.friends ? item('freunde', 'Freunde', { sub: freundeSub(ui) }) : ''}
        ${back()}
      </nav>
      <div class="tm-text muted tm-small">Spieler 2: <span class="key">Pfeile</span> laufen · <span class="key">Enter</span> handeln · oder ein Gamepad. <span class="no-touch">Später jederzeit dazuholen oder entfernen mit <span class="key">Esc</span>.</span><span class="touch-only-inline">Später jederzeit dazuholen oder entfernen im Menü (Zahnrad oben rechts).</span></div>`;
  } else if (view === 'join') {
    body = `<h3 class="tm-head">Online beitreten</h3>${inviteBanner(ui)}
      <p class="tm-text">Dein Freund öffnet im Spiel mit Esc → Online zu zweit einen Raum und nennt dir den Code. Du spielst dann Spieler 2 auf seinem Spielstand.</p>
      <div class="net-join"><input class="net-code-input" type="text" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="5" placeholder="CODE" value="${esc(ui.netCode ?? '')}" data-no-tr></div>
      ${notice ? `<p class="tm-notice net-notice">${esc(notice)}</p>` : ''}
      <nav class="tm-menu">
        ${item('netjoin', 'Beitreten', { cls: 'tm-primary' })}
        ${item('back', 'Zurück', { cls: 'tm-back', attrs: 'data-back="koop"' })}
      </nav>
      <div class="tm-text muted tm-small touch-only">Am Handy: Stick links zum Laufen, Knöpfe rechts für Aktion, Ausweichen, Parieren, Geistsicht, Inventar und Notizbuch.</div>
      <div class="tm-text muted tm-small no-touch">Steuerung wie Spieler 1: <span class="key">WASD</span> laufen · <span class="key">E</span> handeln · <span class="key">Q</span> Geistsicht · <span class="key">I</span> Inventar · Kampf <span class="key">E</span> <span class="key">Leertaste</span> <span class="key">F</span> · oder ein Gamepad.</div>`;
  } else if (view === 'options') {
    const l = ui.audio?.levels ?? { master: 0.8, musik: 0.65, effekte: 0.8 };
    body = `<h3 class="tm-head">Optionen</h3>
      <nav class="tm-menu">
        ${ui.canFullscreen?.() !== false ? item('fullscreen', ui.fullscreenLabel()) : ''}
        ${slider('master', 'Lautstärke', l.master)}
        ${slider('musik', 'Musik', l.musik)}
        ${slider('schichten', 'Dynamische Musik', l.schichten ?? 1)}
        ${slider('effekte', 'Geräusche', l.effekte)}
        ${ui.touch ? '' : item('anzeige', 'Anzeige')}
        ${fxItem()}
        ${lichtItem()}
        ${zugangItem(item)}
        ${zugangStufeHtml('tipps')}
        ${keysItem(item)}
        ${lang()}
        ${back()}
      </nav>`;
  } else if (view === 'grad') {
    body = `<h3 class="tm-head">Schwierigkeitsgrad</h3>
      <nav class="tm-menu">${GRADE.map((g) => item(`grad_${g}`, GRAD_NAMEN[g], { sub: GRAD_TEXTE[g], cls: g === GRAD_STANDARD ? 'tm-primary' : '' })).join('')}
        ${item('back', 'Zurück', { cls: 'tm-back', attrs: `data-back="${ui.gradWahl?.opts?.koop ? 'koop' : 'main'}"` })}</nav>
      <div class="tm-text muted tm-small">Lässt sich später im Pausenmenü unter Optionen ändern, außer Albtraum: der gilt nur für neue Spiele und bleibt dann fest. Zu zweit gilt der Grad dieses Spielstands, online also der des Gastgebers.</div>`;
  } else if (view === 'anzeige') {
    body = `<h3 class="tm-head">Anzeige</h3><nav class="tm-menu">${anzeigeMenuHtml(item)}</nav>`;
  } else if (view === 'zugang') {
    body = `<h3 class="tm-head">Barrierefreiheit</h3>
      <nav class="tm-menu">${zugangMenuHtml()}${item('back', 'Zurück', { cls: 'tm-back', attrs: 'data-back="options"' })}</nav>`;
  } else if (view === 'konto') {
    body = kontoBody(ui, notice, item, back);
  } else if (view === 'freunde') {
    body = freundeBody(ui, notice, item);
  } else if (view === 'keys') {
    body = `<h3 class="tm-head">Tastenbelegung</h3>${keysNoticeHtml(notice)}<nav class="tm-menu">${keysMenuHtml(item)}</nav>`;
  } else if (view === 'credits') {
    body = `<nav class="tm-menu tm-row">${back()}</nav>`;
  } else if (view === 'erfolge') {
    body = `<h3 class="tm-head">Erfolge</h3><nav class="tm-menu tm-row">${back()}</nav>`;
  } else if (view === 'bestiar') {
    body = `<h3 class="tm-head">Bestiarium</h3><nav class="tm-menu tm-row">${back()}</nav>`;
  } else if (istGalerieAnsicht(view)) {
    ({ body, side: galSide } = galerieAnsicht(ui, view, { zeige, item, back }));
  }

  const kicker = { wexmoor: 'Ein Mystery in Wexmoor', dunscar: 'Ein Mystery in Dunscar', calderwick: 'Ein Mystery in Calderwick', briarholt: 'Ein Mystery in Briarholt', varrowmouth: 'Ein Mystery in Varrowmouth' }[city] ?? 'Ein Mystery in Kettlegate';
  const fx = { stufe: fxStufe(), licht: lichtStufe(), ruhe: zugang().ruhe };
  const st = saved ? titelStimmung(saved, c, fx) : null;
  const stLabel = st?.label?.length ? `<div class="tm-stimmung">${st.label.map((t) => `<span>${esc(t)}</span>`).join(' · ')}</div>` : '';
  const card = city && spielstandUrl(city) && view === 'main' ? `<div class="savecard"><img src="${spielstandUrl(city)}" alt="" onerror="this.parentNode.remove()"><span>${esc(c.maps[saved.map]?.name ?? '')}</span>${stLabel}</div>` : '';
  const credits = view === 'credits' ? creditsHtml(c.title) : '';
  const erfolge = view === 'erfolge' ? `<aside class="pm-side wide erfside">${erfolgeSeite(ui.state, { modus: 'titel', saves: slots })}</aside>`
    : view === 'bestiar' ? bestiarTitelHtml(ui, slots)
    : view === 'keys' ? `<aside class="pm-side wide tk-side">${keysListHtml(capturing)}</aside>` : galSide;
  const el = ui.open('title', `
    <div class="tm-left tm-view-${view}"${istGalerieAnsicht(view) ? ' data-tr="galerie"' : ''}>
      <header class="tm-logo">
        <span class="tm-kicker">${kicker}</span>
        <h1 class="tm-title tm-title-logo" aria-label="${esc(c.title)}"><span class="tm-wortmarke" aria-hidden="true"><span class="tm-glimmen"></span></span></h1>
        <span class="tm-orn"></span>
      </header>
      <div class="tm-body">${body}</div>
    </div>
    ${card}${credits}${erfolge}
    <footer class="tm-foot">
      <span class="no-touch"><span class="key">↑</span><span class="key">↓</span> wählen · <span class="key">Enter</span> bestätigen · <span class="key">Esc</span> zurück · Gamepad: <span class="key" data-pad="A" data-pad-fest>A</span> / <span class="key" data-pad="B" data-pad-fest>B</span></span>${/cloud-input|net-code-input/.test(body) ? ' <span class="pad-only">· <span>Textfeld:</span> <span class="key" data-pad="A" data-pad-fest>A</span> <span>Bildschirmtastatur</span></span>' : ''}
      <span class="touch-only">Tippen zum Wählen</span>
      <span class="tm-stamp">Stand <span data-no-tr>${esc(typeof __BUILD__ !== 'undefined' ? __BUILD__ : 'dev')}</span></span>
    </footer>`, 'title titlemenu');
  // Kulisse: Stadt des letzten Spielstands; ganz ohne Spielstand der Kanal mit den Gaslaternen. Beim Wechsel der Ansicht bleibt sie stehen.
  // Lebendig (2026-11-29): Tageszeit, Wetter, Laternen und Wind wie beim letzten Speichern (core/TitelStimmung.js, ui/TitelFx.js).
  const fxKey = `${fx.stufe}|${fx.licht}|${fx.ruhe}`;
  if (ui.titleSceneOn && ui.titleFxKey !== fxKey) { ui.titleSceneOn.titelFx?.stop(); ui.titleSceneOn.remove(); ui.titleSceneOn = null; } // Optionen geändert: neu aufbauen
  if (ui.titleSceneOn) ui.attachTitleScene(ui.titleSceneOn);
  else {
    const layers = !anySave ? CANAL_TITLE_LAYERS : dmTitleLayers(city, { warm: /__warm$/.test(saved?.map ?? '') }) ?? TITLE_LAYERS;
    ui.titleSceneOn = ui.titleScene(layers, { extra: titelFxHtml(st) + titleMotes(st?.motes) });
    startTitelFx(ui.titleSceneOn, st, fx);
    ui.titleFxKey = fxKey;
  }
  ui.titleMusic = null; // Seb 19.12.: im Hauptmenü immer sein Titelstück „Foggy Midnight“ (MP3); die Varrowmouth-Titelfassung bleibt in der Galerie
  ui.layer.classList.add('tm-layer');
  if (ui.titleFirst !== false && !ui.booting) { ui.layer.classList.add('tm-intro'); ui.titleFirst = false; setTimeout(() => ui.layer.classList.remove('tm-intro'), 2600); }

  bind(ui, el, { slots, saved, active, view });
  if (view === 'join') bindJoinInput(ui, el);
  if (view === 'bestiar') bindBestiarTitel(ui, el);
  if (view === 'konto') bindKonto(ui, el, (b) => ui.titleAct?.(b));
  if (view === 'freunde') bindFreunde(ui, el, (b) => ui.titleAct?.(b));
  const items = [...el.querySelectorAll(MENU_ITEMS)].filter((el) => !el.disabled && el.offsetParent !== null);
  const fEl = fokus ? el.querySelector(fokus) : null; // Galerie: Fokus per Selektor (Kachel)
  const f = fEl ? items.indexOf(fEl) : focus ? items.findIndex((b) => b.dataset.act === focus) : -1;
  ui.titleSel = undefined;
  focusItem(ui, f >= 0 ? f : Math.min(sel, items.length - 1), true);
}

/** Übergeordnete Ansicht für „Zurück“ (Hauptmenü bzw. Pausenmenü). */
const TITLE_PARENT = { anzeige: 'options', konto: 'extras', erfolge: 'extras', credits: 'extras', galerie: 'extras', bestiar: 'extras' };
const PAUSE_PARENT = { anzeige: 'options', erfolge: 'fortschritt', statistik: 'fortschritt', controls: 'hilfe' };

/** Unterzeilen der Sammelpunkte: was darin steckt. */
function fortschrittSub(ui) {
  const s = ui.state;
  return [s.erfolgeDefs().length ? 'Erfolge' : '', 'Statistik', CHRONIK_UI.menue[0], abspannVerfuegbar(s) ? 'Abspann' : ''].filter(Boolean).join(' · ');
}

function berichtEintraege(item) {
  return `${item('fehlerbericht', 'Fehlerbericht erstellen', { sub: 'Datei für Fehlermeldungen (Steam-Diskussionen oder an den Entwickler)' })}
    ${item('berichtstand', '<span aria-hidden="true">☑</span> <span>Spielstand mitschicken (hilft beim Nachstellen)</span>', { attrs: 'role="checkbox" aria-checked="true"' })}
    <div class="tm-notice" data-berichtmeldung role="status" data-no-tr></div>`;
}

function extrasSub(ui) {
  return [ui.cloud ? 'Konto' : '', ui.state.content.erfolge?.list?.length ? 'Erfolge' : '', 'Galerie', 'Bestiarium', 'Mitwirkende'].filter(Boolean).join(' · ');
}

/** Ort · Pfad Seq · Spielzeit eines Spielstands (eine Zeile). */
/** Unterzeile am Menüpunkt Erfolge: Gesamt (Titel) bzw. Spielstand und Gesamt (Pause). */
function erfolgSub(ui, spiel = false) {
  const st = ui.state.erfolgeStand();
  return spiel ? `Dieser Spielstand ${st.slot}/${st.alle} · Gesamt ${st.gesamt}/${st.alle}` : `Gesamt ${st.gesamt}/${st.alle}`;
}

function slotInfo(ui, d) {
  const c = ui.state.content;
  const ort = c.maps[d.map]?.name ?? '';
  const pfad = d.pathway?.id ? pfadText(c, d.pathway) : '';
  const min = Math.floor((d.playTime ?? 0) / 60);
  const zeit = `<span>${Math.floor(min / 60)} Std ${min % 60} Min</span>`;
  const grad = d.schwierigkeit && d.schwierigkeit !== GRAD_STANDARD ? `<span>${GRAD_NAMEN[d.schwierigkeit] ?? ''}</span>` : ''; // Normal nicht eigens nennen
  return [ort ? `<span>${esc(ort)}</span>` : '', pfad, zeit, grad].filter(Boolean).join(' · ');
}

/** Pfad + Sequenz eines Spielers als kurzer Text („Laterne Seq 7“, ohne Pfad „ohne Pfad“). */
function pfadText(c, path) {
  return path?.id ? `<span>${esc(c.pathways?.[path.id]?.name ?? '')}</span> <span>Seq ${esc(path.seq)}</span>` : '<span>ohne Pfad</span>';
}

/**
 * Inhalt einer Spielstand-Karte: Kapitel · Ort / Pfad + Sequenz (im Koop je Spieler eine Zeile) / Spielzeit · Schwierigkeit.
 * Exportiert für Tests.
 */
/**
 * Kapitelnummer eines Stands (Codex-Gesamtprüfung 12.12.): aus den Kapitel-Flags wie der Ladebildschirm, mindestens die
 * Nummer der Stadt. Vorher zählte nur die Stadt, und weil Kapitel 6 und 7 nicht je eine eigene Stadt haben, stand K7 als K6.
 */
export function kapitelNr(c, d) {
  const city = c.maps?.[d?.map]?.city ?? 'kettlegate';
  return Math.max(ladeKapitel(d?.flags), DM_CITIES.indexOf(city) + 1, 1);
}

export function slotZeilen(c, d) {
  // Codex-Gesamtprüfung 12.12.: Kapitelnummer aus den Kapitel-Flags wie der Ladebildschirm (Städte ≠ Kapitel, K7 stand als K6)
  const ort = c.maps[d.map]?.name ?? '';
  const koop = !!d.p2?.active;
  const name = (i) => `<span>${esc(d.playerNames?.[i] || `Spieler ${i + 1}`)}</span>`;
  // Koop: je Spieler eine Zeile (beide Pfadnamen in einer Zeile würden abgeschnitten)
  const pfade = koop
    ? [`${name(0)}: ${pfadText(c, d.pathway)}`, `${name(1)}: ${pfadText(c, d.p2.pathway)}`]
    : [pfadText(c, d.pathway)];
  const min = Math.floor((d.playTime ?? 0) / 60);
  const grad = GRAD_NAMEN[d.schwierigkeit] ?? GRAD_NAMEN[GRAD_STANDARD];
  return [
    `<span>Kapitel ${kapitelNr(c, d)}</span>${ort ? ` · <span>${esc(ort)}</span>` : ''}`,
    ...pfade,
    `<span>${Math.floor(min / 60)} Std ${min % 60} Min</span> · <span>${esc(grad)}</span>`,
  ];
}

/**
 * Spielstand-Karte: Vorschaubild vom letzten Speicherort (fehlt es, z. B. bei alten Ständen, nach Import oder
 * Cloud-Download, das Kapitelbild der Stadt), Kapitel- und Koop-Marke, Infozeilen, Laden / Neu / Löschen.
 */
function slotCard(ui, n, d, active, thumb = null) {
  const c = ui.state.content;
  const tip = { export: 'Spielstand als Datei herunterladen', import: 'Spielstand aus einer Datei in diesen Platz laden' };
  const btn = (act, label, cls = '') => `<button class="tm-item tm-btn ${cls}" data-act="${act}" data-slot="${n}" data-label="${label}"${tip[act] ? ` title="${tip[act]}"` : ''}><span class="tm-label">${label}</span></button>`;
  const city = d?.map ? (c.maps[d.map]?.city ?? 'kettlegate') : null;
  const ch = Math.max(0, DM_CITIES.indexOf(city));
  const fallback = city ? spielstandUrl(city) : null;
  const pic = d && thumb
    ? `<img class="tm-slotpic tm-thumb" src="${esc(thumb)}" alt=""${fallback ? ` data-fallback="${esc(fallback)}"` : ''}>`
    : fallback ? `<img class="tm-slotpic" src="${fallback}" alt="" onerror="this.remove()">` : '<span class="tm-slotpic tm-empty"></span>';
  const zeilen = d ? slotZeilen(c, d).map((z) => `<div class="tm-slotinfo">${z}</div>`).join('') : '<div class="tm-slotinfo"><span class="muted">leer</span></div>';
  return `<div class="tm-slot${active ? ' active' : ''}${d ? '' : ' empty'}" data-slot="${n}">
    ${pic}
    <div class="tm-slotmain">
      <div class="tm-slotname"><span>Platz ${n}</span>${d ? mark(ch, `Kapitel ${kapitelNr(c, d)}`) : ''}${d?.p2?.active ? mark(6, 'Koop') : ''}</div>
      ${zeilen}
      <div class="tm-slotbtns">${d ? btn('load', 'Laden', active ? 'tm-primary' : '') : ''}${btn('slotnew', 'Neu', d ? '' : 'tm-primary')}${d ? btn('delete', 'Löschen') : ''}${d && ui.onExportSlot ? btn('export', 'Export', 'tm-file-btn') : ''}${ui.onImportSlot ? btn('import', 'Import', 'tm-file-btn') : ''}</div>
    </div>
  </div>`;
}

/** Sicherungskopie eines Platzes: was gesichert ist, was jetzt dort liegt, Wiederherstellen. */
function backupCard(ui, { n, save: d, backup: b }) {
  const c = ui.state.content;
  const city = b?.map ? (c.maps[b.map]?.city ?? 'kettlegate') : null;
  const ch = Math.max(0, DM_CITIES.indexOf(city));
  const pic = city && spielstandUrl(city) ? `<img class="tm-slotpic" src="${spielstandUrl(city)}" alt="" onerror="this.remove()">` : '<span class="tm-slotpic tm-empty"></span>';
  const alt = (b.rev ?? 0) < SAVE_REV ? '<span class="muted">ältere Spielversion</span>' : '';
  return `<div class="tm-slot tm-backup" data-slot="${n}">
    ${pic}
    <div class="tm-slotmain">
      <div class="tm-slotname"><span>Platz ${n}</span>${mark(ch, `Kapitel ${kapitelNr(ui.state.content, b)}`)}${b.p2?.active ? mark(6, 'Koop') : ''}</div>
      <div class="tm-slotinfo"><span class="muted">Sicherung:</span> ${slotInfo(ui, b)}${alt ? ` · ${alt}` : ''}</div>
      <div class="tm-slotinfo"><span class="muted">Jetzt:</span> ${d ? slotInfo(ui, d) : '<span class="muted">leer</span>'}</div>
      <div class="tm-slotbtns"><button class="tm-item tm-btn tm-primary" data-act="restore" data-slot="${n}" data-label="Wiederherstellen"><span class="tm-label">Wiederherstellen</span></button></div>
    </div>
  </div>`;
}

/** Wie lange her: „gerade eben“, „vor 5 Min.“, „vor 3 Std.“, „vor 2 Tagen“. */
function wannText(at, now = Date.now()) {
  const min = Math.max(0, Math.floor((now - at) / 60000));
  if (min < 1) return 'gerade eben';
  if (min < 60) return `vor ${min} Min.`;
  const std = Math.floor(min / 60);
  if (std < 24) return `vor ${std} Std.`;
  const tage = Math.floor(std / 24);
  return tage === 1 ? 'vor 1 Tag' : `vor ${tage} Tagen`;
}

/** Autospeicherstand: Platz, Anlass, wann, Stand, Zurückholen. */
function autoCard(ui, { i, platz, grund, at, stand: b }) {
  const c = ui.state.content;
  const city = b?.map ? (c.maps[b.map]?.city ?? 'kettlegate') : null;
  const ch = Math.max(0, DM_CITIES.indexOf(city));
  const pic = city && spielstandUrl(city) ? `<img class="tm-slotpic" src="${spielstandUrl(city)}" alt="" onerror="this.remove()">` : '<span class="tm-slotpic tm-empty"></span>';
  return `<div class="tm-slot tm-backup tm-auto" data-auto="${i}">
    ${pic}
    <div class="tm-slotmain">
      <div class="tm-slotname"><span>Platz ${platz}</span>${mark(ch, `Kapitel ${kapitelNr(ui.state.content, b)}`)}${b.p2?.active ? mark(6, 'Koop') : ''}</div>
      <div class="tm-slotinfo"><span>${esc(grund || 'Autospeicher')}</span> · <span class="muted">${wannText(at)}</span></div>
      <div class="tm-slotinfo">${slotInfo(ui, b)}</div>
      <div class="tm-slotbtns"><button class="tm-item tm-btn" data-act="restoreauto" data-auto="${i}" data-label="Zurückholen"><span class="tm-label">Zurückholen</span></button></div>
    </div>
  </div>`;
}

function slider(key, label, value) {
  const steps = Math.round((value ?? 0) * VOL_STEPS);
  return `<button class="tm-item tm-slider" data-act="vol" data-vol="${key}" data-lr="1"><span class="tm-flame"></span><span class="tm-label">${label}</span>
    <span class="tm-rail" style="${reglerStil(steps, VOL_STEPS)}"><span class="tm-fill"></span><span class="tm-knob"></span></span>
    <span class="tm-pct">${steps * 10} %</span></button>`;
}

/** Credits: Rahmen aus dem Abspann-Paket (DM), Ornament-Trenner zwischen den Abschnitten, Text läuft langsam nach oben. */
export function creditsHtml(title) {
  const parts = CREDITS.map(([h, names], i) => `<span class="tm-trenner" style="background-position:${(i % 6) * 20}% 0"></span><h4>${h}</h4>${names.map((x) => `<div>${esc(x)}</div>`).join('')}`).join('');
  return `<div class="tm-credits"><div class="tm-credits-win"><div class="tm-credits-roll">
    <h2>${esc(title)}</h2>${parts}<span class="tm-trenner" style="background-position:100% 0"></span><p class="muted">Danke fürs Spielen.</p>
  </div></div></div>`;
}

/**
 * Abspann nach oben rollen, immer um ganze Spielpixel (1em = 8 px), sonst flimmert die Pixelschrift.
 * onDone: einmal, sobald der erste Durchlauf ganz oben hinaus ist (Abspann nach dem Spielende geht dann weiter).
 */
export function rollCredits(ui, roll, { onDone = null } = {}) {
  if (!roll) return;
  const win = roll.parentNode;
  const still = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (still) { win.style.overflow = 'auto'; return; }
  const t0 = performance.now();
  let fertig = false;
  const step = (t) => {
    if (!roll.isConnected) return;
    const px = parseFloat(getComputedStyle(roll).fontSize); // CSS-Pixel je em (= 8 Spielpixel)
    const start = (win.clientHeight / px) * 8 * 0.55; // in Spielpixeln: knapp unter der Mitte des Fensters beginnen
    const end = -(roll.offsetHeight / px) * 8;
    const dist = (win.clientHeight / px) * 8 - end; // nach dem ersten Durchlauf von ganz unten
    const run = ((t - t0) / 1000) * 14; // 14 Spielpixel je Sekunde
    const y = Math.round(run < start - end ? start - run : (win.clientHeight / px) * 8 - ((run - (start - end)) % dist));
    if (!fertig && onDone && run >= start - end) { fertig = true; onDone(); return; }
    roll.style.transform = `translateY(${y / 8}em)`;
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** Optionen: Wettereffekte voll · sparsam · aus (core/Grafik.js); ← → oder Klick schaltet weiter. */
function fxItem() {
  const cur = fxStufe();
  const parts = FX_STUFEN.map((k) => (k === cur ? `<b>${FX_NAMEN[k]}</b>` : `<span class="muted">${FX_NAMEN[k]}</span>`)).join(' · ');
  return `<button class="tm-item" data-act="wetterfx" data-lr="1"><span class="tm-flame"></span><span class="tm-label">Wettereffekte: ${parts}</span><small class="tm-sub">Regen, Nebel, Lichtkegel, Funken. Sparsam schont schwache Handys.</small></button>`;
}

/** Optionen: Licht voll · sparsam · aus (dynamisches Licht bei Nacht, core/Grafik.js + world/lichtPlan.js). */
function lichtItem() {
  const cur = lichtStufe();
  const parts = LICHT_STUFEN.map((k) => (k === cur ? `<b>${LICHT_NAMEN[k]}</b>` : `<span class="muted">${LICHT_NAMEN[k]}</span>`)).join(' · ');
  return `<button class="tm-item" data-act="lichtstufe" data-lr="1"><span class="tm-flame"></span><span class="tm-label">Licht: ${parts}</span><small class="tm-sub">Laternen, Fenster, Feuer und Zauber leuchten in Dämmerung und Nacht. Sparsam ohne Flackern, Aus schont schwache Handys am meisten.</small></button>`;
}

/** Pausenmenü → Optionen: Schwierigkeitsgrad dieses Spielstands (core/Schwierigkeit.js); ← → oder Klick schaltet weiter. */
function gradItem(s) {
  const cur = s.grad();
  const liste = s.gradeImSpiel?.() ?? GRADE;
  if (liste.length === 1) return `<div class="tm-item"><span class="tm-flame"></span><span class="tm-label">Schwierigkeit: <b>${GRAD_NAMEN[cur]}</b></span><small class="tm-sub">Albtraum ist fest. Wer im Kampf fällt, verliert den Spielstand.</small></div>`;
  const parts = liste.map((g) => (g === cur ? `<b>${GRAD_NAMEN[g]}</b>` : `<span class="muted">${GRAD_NAMEN[g]}</span>`)).join(' · ');
  return `<button class="tm-item" data-act="gradstufe" data-lr="1"><span class="tm-flame"></span><span class="tm-label">Schwierigkeit: ${parts}</span><small class="tm-sub">${GRAD_TEXTE[cur]}</small></button>`;
}

/** Optionen: Eintrag zur Barrierefreiheit (eigene Unteransicht). */
function zugangItem(item) {
  return item('zugang', 'Barrierefreiheit', { sub: 'Textgröße, Kontrast, Farbhilfe, Wackeln, Kampftempo, Lesezeit, Klang-Hinweise' });
}

const ZUGANG_TEXTE = {
  bild: ['Bildgröße', 'Automatisch füllt das Fenster, wenn bei scharfen Pixeln zu viel Fläche frei bleibt.'],
  pad: ['Gamepad-Hinweise', 'Automatisch zeigt die Knopfhilfen, sobald ein Gamepad verbunden ist.'],
  text: ['Textgröße', 'Dialoge, Meldungen und Menüs größer. Grafiken bleiben gleich.'],
  farbe: ['Farbhilfe', 'Leisten mit Mustern, Kampfringe und Marker mit Formen, Status mit Zeichen.'],
  ruhe: ['Wackeln und Blitze', 'Bildschirmwackeln, Blitze und Flackern dämpfen oder abschalten.'],
  tempo: ['Kampftempo', 'Ringe und Taktleiste laufen langsamer. Werte und Fenster bleiben gleich.'],
  kontrast: ['Hoher Kontrast', 'Dunklere Fenster, hellere Nebentexte, deutlicher Rahmen um die Auswahl.'],
  lesen: ['Lesezeit', 'Meldungen, Sprechblasen und Zwischenszenen bleiben länger stehen.'],
  klang: ['Klang-Hinweise', 'Wichtige Geräusche erscheinen als kurze Untertitel im Bild.'],
  tipps: ['Einstiegstipps', 'Kurze Karten, wenn in Kettlegate etwas zum ersten Mal wichtig wird: Hinweise, Verknüpfen, Pfad, Unruhe.'],
};

function anzeigeMenuHtml(item) {
  return zugangStufeHtml('bild') + zugangStufeHtml('pad') + item('back', 'Zurück', { cls: 'tm-back', attrs: 'data-back="options"' });
}

function zugangMenuHtml() {
  return Object.keys(ZUGANG).filter((k) => !['tipps', 'bild', 'pad'].includes(k)).map(zugangStufeHtml).join('');
}

/** Ein Eintrag einer Zugang-Einstellung (← → oder Klick schaltet weiter). */
function zugangStufeHtml(k) {
  const z = zugang();
  const { stufen, namen } = ZUGANG[k];
  const parts = stufen.map((v) => (v === z[k] ? `<b>${namen[v]}</b>` : `<span class="muted">${namen[v]}</span>`)).join(' · ');
  return `<button class="tm-item" data-act="zgstufe" data-zk="${k}" data-lr="1"><span class="tm-flame"></span><span class="tm-label">${ZUGANG_TEXTE[k][0]}: ${parts}</span><small class="tm-sub">${ZUGANG_TEXTE[k][1]}</small></button>`;
}

/** Optionen: Eintrag zur Tastenbelegung (am Handy ohne Tastatur ausgeblendet). */
function keysItem(item) {
  return item('keys', 'Tastenbelegung', { sub: 'Eigene Tasten und Gamepad-Knöpfe für Spieler 1 und 2', cls: 'no-touch' });
}

function bind(ui, el, { slots = [], saved = null, active = 1, view, re = (v, opts) => showTitleMenu(ui, v, opts), extra = null }) {
  for (const img of el.querySelectorAll('img.tm-thumb[data-fallback]')) {
    img.addEventListener('error', () => {
      img.classList.remove('tm-thumb');
      img.src = img.dataset.fallback;
    }, { once: true });
  }
  const items = () => [...el.querySelectorAll(MENU_ITEMS)].filter((el) => !el.disabled && el.offsetParent !== null);
  let mausBewegt = false;
  let mausStart = null;
  el.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || mausBewegt) return;
    mausStart ??= [e.clientX, e.clientY];
    if (Math.abs(e.clientX - mausStart[0]) + Math.abs(e.clientY - mausStart[1]) > 3) mausBewegt = true;
  });
  el.addEventListener('focusin', (e) => {
    const i = items().indexOf(e.target);
    if (i >= 0) focusItem(ui, i, true);
  });
  // Überschreiben und Löschen brauchen eine zweite Bestätigung
  const armed = (btn, run) => {
    if (btn.dataset.armed) return run();
    el.querySelectorAll('[data-armed]').forEach((b) => { delete b.dataset.armed; b.querySelector('.tm-label').textContent = b.dataset.label; });
    btn.dataset.armed = '1';
    btn.querySelector('.tm-label').textContent = 'Sicher? Nochmal klicken';
  };
  const act = (btn, dir = 0) => {
    const a = btn.dataset.act;
    const n = Number(btn.dataset.slot);
    const has = !!slots.find((x) => x.n === n)?.save;
    if (dir && a !== 'vol' && a !== 'lang' && a !== 'wetterfx' && a !== 'lichtstufe' && a !== 'zgstufe' && a !== 'gradstufe' && a !== 'galblaettern') return false;
    if (a === 'berichtstand') {
      const an = btn.getAttribute('aria-checked') !== 'true';
      btn.setAttribute('aria-checked', String(an));
      btn.querySelector('[aria-hidden]').textContent = an ? '☑' : '☐';
      return true;
    }
    if (a === 'fehlerbericht') {
      const mitStand = el.querySelector('[data-act="berichtstand"]').getAttribute('aria-checked') === 'true';
      void berichtAktion(btn, el.querySelector('[data-berichtmeldung]'), ui.berichtErstellen, mitStand);
      return true;
    }
    if (extra?.(a, btn)) return true;
    if (ui.modal === 'title' && galerieAct(ui, a, btn, dir, re)) return true;
    if (view === 'keys' && keysAct(ui, a, btn, (o) => re('keys', o))) return true;
    if (view === 'konto' && kontoAct(ui, a, btn, el, (o) => { if (ui.modal === 'title' && ui.titleView === 'konto') re('konto', o); }, armed)) return true;
    if (ui.modal === 'title' && freundeAct(ui, a, btn, el, (o) => { if (ui.modal === 'title' && ui.titleView === view) re(view, o); }, armed, (code) => joinCode(ui, code))) return true;
    if (a === 'keys') re('keys', { focus: 'bind' });
    else if (a === 'continue') ui.titleContinue?.();
    else if (a === 'new') ui.titleNew();
    else if (a.startsWith('grad_') && view === 'grad' && ui.gradWahl) { const { n: gn, opts: go } = ui.gradWahl; ui.gradWahl = null; ui.titleNew(gn, { ...go, schwierigkeit: a.slice(5) }); }
    else if (a === 'slots') re('slots', { sel: 0 });
    else if (a === 'koop') re('koop');
    else if (a === 'konto') { re('konto', { focus: ui.cloud?.user() ? 'ksync' : 'kanmelden' }); ui.cloud?.open(); }
    else if (a === 'options' || a === 'anzeige') re(a);
    else if (a === 'credits') re('credits');
    else if (a === 'erfolge') re('erfolge');
    else if (a === 'bestiar') re('bestiar');
    else if (a === 'extras' || a === 'hilfe') re(a);
    else if (a === 'galerie') re('galerie');
    else if (a === 'back') re(btn.dataset.back ?? TITLE_PARENT[view] ?? 'main', { focus: view });
    else if (a === 'join') re('join', { focus: 'netjoin' });
    else if (a === 'freunde') { ui.freundeBack = view === 'konto' ? 'konto' : 'koop'; re('freunde', { focus: 'frneu' }); ui.friends?.refresh().catch(() => {}); }
    else if (a === 'netjoin') netJoin(ui, el);
    else if (a === 'continue2') start(ui, () => { ui.close(); ui.onContinue(active, { koop: true }); });
    else if (a === 'new2') ui.titleNew(undefined, { koop: true });
    else if (a === 'load') start(ui, () => { ui.close(); ui.onContinue(n); });
    else if (a === 'slotnew') { if (has) armed(btn, () => ui.titleNew(n)); else ui.titleNew(n); }
    else if (a === 'quit') armed(btn, () => { ui.layer.classList.add('tm-out'); ui.titleLeaving = true; setTimeout(() => ui.onQuitToTitle(), 450); });
    else if (a === 'delete') armed(btn, () => { ui.onDeleteSlot(n); re('slots', { sel: 0 }); });
    else if (a === 'backups') re('backups', { sel: 0 });
    else if (a === 'restore') armed(btn, () => {
      const ok = ui.onRestoreBackup?.(n);
      re('backups', { sel: 0, notice: ok ? `Platz ${n} wiederhergestellt. Der vorherige Stand liegt jetzt als Sicherung bereit.` : 'Wiederherstellen hat nicht geklappt (Browser-Speicher voll oder gesperrt).' });
    });
    else if (a === 'restoreauto') armed(btn, () => {
      const p = ui.onRestoreAuto?.(Number(btn.dataset.auto));
      re('backups', { sel: 0, notice: p ? `Autospeicherstand in Platz ${p} zurückgeholt. Der vorherige Stand liegt jetzt als Sicherung bereit.` : 'Zurückholen hat nicht geklappt (Browser-Speicher voll oder gesperrt).' });
    });
    else if (a === 'export') { if (!ui.onExportSlot?.(n)) re('slots', { focus: 'export', notice: 'Export hat nicht geklappt.' }); }
    else if (a === 'import') { if (has) armed(btn, () => pickFile(ui, el, n, re)); else pickFile(ui, el, n, re); }
    else if (a === 'fullscreen') { ui.toggleFullscreen(); setTimeout(() => { const l = btn.querySelector('.tm-label'); if (l) l.textContent = ui.fullscreenLabel(); }, 300); }
    else if (a === 'wetterfx') { stepFxStufe(dir || 1); re(view, { sel: items().indexOf(btn) }); }
    else if (a === 'lichtstufe') { stepLichtStufe(dir || 1); re(view, { sel: items().indexOf(btn) }); }
    else if (a === 'zugang') re('zugang', { sel: 0 });
    else if (a === 'gradstufe') { ui.state.gradWeiter(dir || 1); re(view, { sel: items().indexOf(btn) }); }
    else if (a === 'zgstufe') { stepZugang(btn.dataset.zk, dir || 1); re(view, { sel: items().indexOf(btn) }); }
    else if (a === 'lang') { setLang(getLang() === 'en' ? 'de' : 'en'); re(view, { sel: items().indexOf(btn) }); }
    else if (a === 'vol') {
      if (!ui.audio) return true;
      const key = btn.dataset.vol;
      const cur = Math.round((ui.audio.levels?.[key] ?? 0) * VOL_STEPS);
      const next = typeof dir === 'object' ? dir.set : dir ? Math.max(0, Math.min(VOL_STEPS, cur + dir)) : (cur >= VOL_STEPS ? 0 : cur + 1);
      if (next !== cur) ui.audio.setVolumes({ [key]: next / VOL_STEPS });
      // An Ort und Stelle aktualisieren (kein Neuaufbau), damit Ziehen nicht abreißt
      btn.querySelector('.tm-rail')?.setAttribute('style', reglerStil(next, VOL_STEPS));
      const pct = btn.querySelector('.tm-pct');
      if (pct) pct.textContent = `${next * 10} %`;
      focusItem(ui, items().indexOf(btn));
    }
    return true;
  };
  const wire = (btn) => {
    // Schieberegler: Klick oder Ziehen auf der Schiene setzt den Wert direkt (Maus, Finger, Stift)
    const rail = btn.querySelector('.tm-rail');
    if (rail) ziehRegler(rail, VOL_STEPS, (v) => act(btn, { set: v }));
    btn.addEventListener('click', () => act(btn));
    // Erst nach echter Mausbewegung: nach dem Klick auf „Neues Spiel“ lag der stehende Zeiger auf „Leicht“ und überschrieb die Vorauswahl „Normal“
    btn.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && mausBewegt) focusItem(ui, items().indexOf(btn), true); });
  };
  items().filter((b) => !b.matches('input')).forEach(wire); // Textfelder: eigene Lauscher (Konto, Freunde, Raumcode)
  ui.titleAct = act;
  if (view === 'credits') {
    el.querySelector('.tm-credits')?.addEventListener('click', () => act(el.querySelector('[data-act=back]')));
    rollCredits(ui, el.querySelector('.tm-credits-roll'));
  }
}

/** Datei wählen und in Platz n übernehmen (ein belegter Platz wird vorher zur Sicherung). */
function pickFile(ui, el, n, re) {
  const input = el.querySelector('.tm-file');
  if (!input) return;
  // Der Browser öffnet die Dateiauswahl nur nach Maus, Finger oder Tastatur, nicht nach einem Gamepad-Knopf
  if (ui.padDriven) { re('slots', { focus: 'import', notice: 'Datei laden geht nur mit Maus oder Tastatur: Der Browser öffnet die Dateiauswahl nicht per Gamepad.' }); return; }
  input.value = '';
  input.onchange = () => {
    const file = input.files?.[0];
    if (!file) return;
    if (file.size > IMPORT_MAX) { re('slots', { sel: 0, notice: IMPORT_ZU_GROSS }); return; }
    file.text().then((text) => {
      const r = ui.onImportSlot?.(n, text) ?? { error: 'Import hat nicht geklappt.' };
      re('slots', { sel: 0, notice: r.error ?? `Datei in Platz ${n} geladen.` });
    }, () => re('slots', { sel: 0, notice: 'Die Datei ließ sich nicht lesen.' }));
  };
  input.click();
}

function focusItem(ui, i, quiet = false) {
  const items = [...ui.layer.querySelectorAll(MENU_ITEMS)].filter((el) => !el.disabled && el.offsetParent !== null);
  if (!items.length) return;
  const n = ((i % items.length) + items.length) % items.length;
  if (ui.titleSel === n && items[n].classList.contains('sel')) return;
  items.forEach((b, k) => b.classList.toggle('sel', k === n));
  if (!quiet && ui.titleSel !== undefined && ui.titleSel !== n) ui.sfx?.('ui_hover');
  ui.titleSel = n;
  if (!quiet && items[n].tagName === 'BUTTON') items[n].focus?.({ preventScroll: true });
  items[n].scrollIntoView?.({ block: 'nearest' });
}

/** Übergang ins Spiel: Kulisse blendet ins Schwarze, danach öffnet sich das Bild wieder. */
function start(ui, run) {
  if (ui.titleLeaving) return;
  ui.titleLeaving = true;
  ui.layer.classList.add('tm-out');
  setTimeout(() => {
    ui.titleLeaving = false;
    ui.titleSceneOn = null;
    ui.layer.classList.remove('tm-out', 'tm-layer');
    run();
    const curtain = document.createElement('div');
    curtain.className = 'tm-curtain';
    ui.root.appendChild(curtain);
    setTimeout(() => curtain.remove(), 1000);
  }, 550);
}

/** Tastatur im Hauptmenü. Gibt true zurück, wenn die Taste verbraucht wurde. */
export function titleKey(ui, k) {
  if (ui.titleLeaving || ui.booting) return true; // während des Ladebildschirms keine Eingaben
  if (isPadCapturing()) { if (k === 'escape' || k === 'backspace') abortPadCapture(); return true; } // wartet auf einen Gamepad-Knopf: Esc bricht ab
  if (isCapturing()) return true; // Tastenbelegung wartet auf die neue Taste (Gamepad-Eingaben zählen nicht)
  if (k === 'pageup' || k === 'pagedown') return scrollMenu(ui, k === 'pageup' ? -1 : 1);
  const items = [...ui.layer.querySelectorAll(MENU_ITEMS)].filter((el) => !el.disabled && el.offsetParent !== null);
  const cur = items[ui.titleSel] ?? items[0];
  const raster = (dir) => galRasterSchritt(items, cur, dir); // Galerie: ↑/↓ zeilenweise durch das Kachelraster
  if (k === 'arrowup' || k === 'w') { const r = raster(-1); focusItem(ui, r >= 0 ? r : ui.titleSel - 1); }
  else if (k === 'arrowdown' || k === 's') { const r = raster(1); focusItem(ui, r >= 0 ? r : ui.titleSel + 1); }
  else if (k === 'arrowleft' || k === 'a' || k === 'arrowright' || k === 'd') {
    const dir = k === 'arrowleft' || k === 'a' ? -1 : 1;
    if (ui.titleView === 'bestiar' && ui.bestiarDetail?.(dir)) return true; // Bestiarium-Großansicht: ←/→ blättert
    const blaettern = ui.galZeige && ui.layer.querySelector('[data-act=galblaettern]'); // Galerie-Großansicht: ←/→ blättert immer
    if (blaettern) ui.titleAct?.(blaettern, dir);
    else if (!(cur?.dataset.lr && ui.titleAct?.(cur, dir))) focusItem(ui, ui.titleSel + dir);
  } else if (k === 'e' || k === ' ' || k === 'enter') {
    if (cur?.matches('input')) { ui.sfx?.('ui_klick'); if (ui.padDriven) openPadKeyboard(cur); else cur.focus(); } // Textfeld: Gamepad → Bildschirmtastatur
    else if (cur) cur.click(); // Der delegierte Klick-Lauscher spielt den Ton genau einmal.
    else { ui.sfx?.('ui_klick'); (ui.titleContinue ?? ui.titleNew)?.(); }
  }
  else if (k === 'n' && ui.modal === 'title' && ui.titleView === 'main') ui.titleNew();
  else if ((k === 'escape' || k === 'backspace' || k === '+' || k === '=' || k === '-') && ui.titleView === 'bestiar' && ui.bestiarDetail?.(k)) return true;
  else if ((k === 'escape' || k === 'backspace') && ui.titleView !== 'main') { const b = ui.layer.querySelector('[data-act=galzu], [data-act=back]'); if (b) ui.titleAct?.(b); }
  else if (k === 'escape' && ui.modal === 'pause') ui.close();
  else return false;
  return true;
}

/** Pixel-Schwebeteilchen (okkultes Türkis und Laternen-Bernstein) über der Kulisse. */
export function titleMotes(n = 16) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const x = (i * 37 + 11) % 100;
    const d = 9 + ((i * 7) % 9);
    out += `<i class="tm-mote${i % 3 ? '' : ' amber'}" style="left:${x}%;animation-duration:${d}s;animation-delay:${-((i * 2.3) % d).toFixed(1)}s"></i>`;
  }
  return `<div class="tm-motes">${out}</div>`;
}


/**
 * Pausemenü (Esc) im Stil des Hauptmenüs: das Spiel dahinter wird abgedunkelt und weichgezeichnet,
 * links Schriftzug und Menü, rechts Begrüßung von Spieler 2, Figurenwahl oder die Steuerung.
 */
export function showPauseMenu(ui, feedback = '', { view = 'main', focus = null, sel = 0, notice = '', capturing = null, fokus = null } = {}) {
  if (!capturing) cancelCapture();
  const s = ui.state;
  const on = s.hasP2();
  const p2label = on ? 'Spieler 2 entfernen' : s.p2 ? 'Spieler 2 wieder hinzufügen' : 'Spieler 2 hinzufügen';
  const pad = typeof navigator !== 'undefined' && [...(navigator.getGamepads?.() ?? [])].some(Boolean);
  ui.titleView = view;
  const item = (act, label, { sub = '', cls = '', attrs = '' } = {}) => `<button class="tm-item ${cls}" data-act="${act}" ${attrs}><span class="tm-flame"></span><span class="tm-label">${label}</span>${sub ? `<small class="tm-sub">${sub}</small>` : ''}</button>`;
  const lang = () => {
    const en = getLang() === 'en';
    return item('lang', `${en ? 'Language' : 'Sprache'}: ${en ? '<span class="muted">Deutsch</span> · <b>English</b>' : '<b>Deutsch</b> · <span class="muted">English</span>'}`, { attrs: 'data-no-tr data-lr="1"' });
  };
  let menu = '';
  let side = '';
  const gast = !!ui.pauseGast; // Pausenmenü des Online-Gastes (Spieler 2 am anderen Rechner)
  const gk = (k) => `<span class="key" data-k="-">${k}</span>`; // Gast-Tasten: fest, nicht die Belegung des Hosts
  if (gast && view === 'main') {
    menu = `${item('resume', 'Weiter', { cls: 'tm-primary' })}
      ${item('statistik', 'Statistik', { sub: 'Spielzeit, Kämpfe und Kapitelrückblicke dieses Spielstands' })}
      ${item('lexikon', 'Lexikon', { sub: 'Spielsysteme nachschlagen (im Notizbuch)' })}
      ${item('controls', 'Steuerung')}
      ${item('gastopt', 'Optionen', { sub: 'Lautstärke, Vollbild und Sprache, nur bei dir' })}
      ${item('gastleave', 'Online-Spiel verlassen', { sub: 'Zurück in dein Hauptmenü, der Host spielt weiter', attrs: 'data-label="Online-Spiel verlassen"' })}`;
    side = `<p class="pm-lead">Das Spiel ist für euch beide angehalten. Es geht weiter, sobald einer von euch weiterspielt.</p>
      <p class="pm-lead muted tm-small">Du spielst Spieler 2 auf dem Spielstand deines Freundes: eigene Figur, eigenes Inventar, eigener Pfad. Gespeichert wird bei ihm.</p>`;
  } else if (gast && view === 'controls') {
    menu = item('back', 'Zurück', { cls: 'tm-back' });
    side = `<div class="controls2 pm-controls">
        <div><h4>Du · Spieler 2 (online)</h4>
          <div>${gk('WASD')} laufen</div>
          <div>${gk('E')} untersuchen / sprechen</div>
          <div>${gk('Q')} Geistsicht · ${gk('J')} Notizbuch · ${gk('I')} Inventar · ${gk('P')} Pfad</div>
          <div>${gk('1')}–${gk('9')} Welt-Fähigkeiten · ${gk('0')} Pfadgestalt · ${gk('R')} Ausrüstungs-Set</div>
          <div>${gk('K')} Fotomodus (nur bei dir) · ${gk('Esc')} dieses Menü</div>
          <div>Kampf: ${gk('E')} Takt · ${gk('Leertaste')} ausweichen · ${gk('F')} parieren · ${gk('1')}–${gk('9')} Fertigkeit</div>
        </div>
        <div><h4>Gamepad und Handy</h4>
          <div data-pad-text data-pp="0">Stick laufen · A Aktion/Takt · B Geistsicht · Y Inventar</div>
          <div data-pad-text data-pp="0">LB/RB Fähigkeit wählen, X einsetzen · Start Menü</div>
          <div data-pad-text data-pp="0">Kampf: A Takt · X ausweichen · B parieren</div>
          <div class="muted">Am Handy: Stick links, Aktionsknöpfe rechts, oben Menü, Foto und Verlassen.</div>
        </div>
      </div>
      <p class="pm-lead muted tm-small">Deine Tasten gelten fest so, auch wenn dein Freund seine eigenen umbelegt hat.</p>`;
  } else if (view === 'main') {
    // Übersichtlich (2026-11-29): Fortschritt und Hilfe als eigene Unterseiten, damit nichts über die Tastenleiste rutscht
    menu = `${item('resume', 'Weiter', { cls: 'tm-primary' })}
      ${item('p2', p2label, { sub: on ? 'Ihr spielt zu zweit an diesem Rechner' : 'Zu zweit an einem Rechner' })}
      ${ui.net ? item('online', 'Online zu zweit', { sub: ui.netHost?.code && ui.netHost.status !== 'closed' ? netHostLabel(ui.netHost.status, ui.netHost.info) : 'Raum öffnen, ein Freund spielt Spieler 2' }) : ''}
      ${item('fortschritt', 'Fortschritt', { sub: fortschrittSub(ui) })}
      ${item('hilfe', 'Hilfe', { sub: 'Steuerung, Lexikon und Playtest-Notiz' })}
      ${item('foto', 'Fotomodus')}
      ${item('options', 'Optionen')}
      ${ui.onQuitToTitle ? item('quit', 'Zum Hauptmenü', { sub: 'Der Spielstand wird vorher gespeichert', attrs: 'data-label="Zum Hauptmenü"' }) : ''}
      ${ui.state.testmodus ? item('testreise', 'Testreise', { attrs: 'data-no-tr' }) : ''}`;
    side = `${feedback ? `<div class="pm-feedback">${feedback}</div>` : ''}
      ${on ? ui.p2LookPicker() : ''}
      <p class="pm-lead">${on ? 'Die Kamera hält euch beide im Bild, jeder hat sein eigenes Inventar. Geld, Ansehen und Fälle teilt ihr.' : 'Spieler 2 läuft als Begleiter mit über denselben Bildschirm, mit eigenem Leben und eigenem Inventar.'}</p>`;
  } else if (view === 'fortschritt') {
    menu = `${s.erfolgeDefs().length ? item('erfolge', 'Erfolge', { sub: erfolgSub(ui, true) }) : ''}
      ${item('statistik', 'Statistik', { sub: 'Spielzeit, Kämpfe und Kapitelrückblicke dieses Spielstands' })}
      ${item('chronik', CHRONIK_UI.menue[0], { sub: CHRONIK_UI.menue_sub[0] })}
      ${abspannVerfuegbar(s) ? item('abspann', ABSPANN_UI.ansehen[0], { sub: ABSPANN_UI.ansehen_sub[0] }) : ''}
      ${item('back', 'Zurück', { cls: 'tm-back' })}`;
  } else if (view === 'hilfe') {
    menu = `${berichtEintraege(item)}
      ${item('controls', 'Steuerung')}
      ${item('lexikon', 'Lexikon', { sub: 'Spielsysteme nachschlagen (im Notizbuch)' })}
      ${item('fragebogen', 'Playtest-Fragebogen', { sub: 'Kurzer Bogen nach jedem Kapitel (2–3 Min), kommt direkt bei uns an' })}
      ${item('notiz', 'Playtest-Notiz', { sub: 'Notiz mit Ort, Kapitel und Pfad festhalten, Liste und Export' })}
      ${item('ptmodus', ptmAn() ? 'Playtest-Modus: an' : 'Playtest-Modus: aus', { sub: 'Notiz-Knopf im Bild und Erinnerung nach schweren Kämpfen' })}
      ${item('ptpaket', 'Playtest-Paket exportieren', { sub: 'Notizen, Kampfprotokoll und Statistik in einer Datei zum Verschicken' })}
      ${item('back', 'Zurück', { cls: 'tm-back' })}`;
  } else if (view === 'options') {
    const l = ui.audio?.levels ?? { master: 0.8, musik: 0.65, effekte: 0.8 };
    menu = `${ui.canFullscreen?.() !== false ? item('fullscreen', ui.fullscreenLabel()) : ''}
      ${slider('master', 'Lautstärke', l.master)}${slider('musik', 'Musik', l.musik)}${slider('schichten', 'Dynamische Musik', l.schichten ?? 1)}${slider('effekte', 'Geräusche', l.effekte)}
      ${gradItem(s)}${ui.touch ? '' : item('anzeige', 'Anzeige')}${fxItem()}${lichtItem()}${zugangItem(item)}${zugangStufeHtml('tipps')}${keysItem(item)}${lang()}${item('back', 'Zurück', { cls: 'tm-back' })}`;
  } else if (view === 'anzeige') {
    menu = anzeigeMenuHtml(item);
  } else if (view === 'zugang') {
    menu = `${zugangMenuHtml()}${item('back', 'Zurück', { cls: 'tm-back', attrs: 'data-back="options"' })}`;
  } else if (view === 'keys') {
    menu = `${keysNoticeHtml(notice)}${keysMenuHtml(item)}`; // Hinweis links, damit er beim Blättern der Liste sichtbar bleibt
    side = keysListHtml(capturing);
  } else if (view === 'online') {
    const h = ui.netHost && ui.netHost.status !== 'closed' ? ui.netHost : null;
    const live = h && h.status !== 'error';
    menu = `${h?.status === 'ask' ? `${item('netaccept', 'Beitritt annehmen', { cls: 'tm-primary' })}${item('netreject', 'Ablehnen')}` : ''}
      ${live ? item('netclose', 'Raum schließen') : item('netopen', 'Raum öffnen', { cls: 'tm-primary' })}
      ${item('back', 'Zurück', { cls: 'tm-back' })}`;
    side = `${live && h.code ? `<div class="net-code-big" data-no-tr>${esc(h.code)}</div>` : ''}
      <p class="pm-lead net-status">${h ? esc(netHostLabel(h.status, h.info)) : 'Öffne einen Raum und nenne deinem Freund den Code. Er wählt im Hauptmenü Zu zweit spielen → Online beitreten.'}</p>
      ${h?.status === 'connected' ? `<p class="pm-lead net-quality-line">${netQualityHtml(h.quality)}</p>` : ''}
      <p class="pm-lead muted tm-small">Ihr spielt auf deinem Spielstand. Dein Freund steuert Spieler 2 mit eigener Figur, eigenem Inventar und eigenem Pfad. Er sieht dein Bild und hört deinen Ton.</p>
      <p class="pm-lead muted tm-small">Lass das Spiel im Vordergrund, solange dein Freund mitspielt: Im Hintergrund hält der Browser das Bild an.</p>
      ${notice ? `<p class="pm-lead fr-notice">${esc(notice)}</p>` : ''}
      ${pauseInviteHtml(ui)}`;
  } else if (view === 'erfolge') {
    menu = item('back', 'Zurück', { cls: 'tm-back' });
    side = erfolgeSeite(s);
  } else if (view === 'statistik') {
    menu = item('back', 'Zurück', { cls: 'tm-back' });
    side = ui.statistikHtml?.() ?? '';
  } else if (view === 'controls') {
    menu = symbolItem(item) + item('back', 'Zurück', { cls: 'tm-back' });
    side = `<div class="controls2 pm-controls">
        <div><h4>Spieler 1 · Ermittler</h4>
          <div><span class="key">WASD</span> laufen${on ? '' : ' (allein auch <span class="key">Pfeile</span>)'}</div>
          <div><span class="key">E</span> untersuchen / sprechen</div>
          <div><span class="key">Q</span> Geistsicht · <span class="key">J</span> Notizbuch · <span class="key">I</span> Inventar</div>
          <div><span class="key">1</span>–<span class="key">9</span> Welt-Fähigkeiten</div>
          <div><span class="key" data-k="KeyK">K</span> Fotomodus</div>
          <div><span class="key" data-k="KeyN">N</span> Playtest-Notiz</div>
          <div>Kampf: <span class="key">E</span> Takt · <span class="key">Leertaste</span> ausweichen · <span class="key">F</span> parieren</div>
        </div>
        <div><h4>Spieler 2 · Begleiter</h4>
          <div><span class="key">Pfeile</span> laufen</div>
          <div><span class="key">Enter</span> untersuchen / sprechen / aufheben</div>
          <div><span class="key">I</span> dann <span class="key">G</span> eigenes Inventar</div>
          <div>Ziffernblock <span class="key">1</span>–<span class="key">9</span> Welt-Fähigkeiten</div>
          <div>Kampf: <span class="key">Enter</span> Takt · <span class="key">←</span> ausweichen · <span class="key">→</span> parieren</div>
          <div class="muted">Gamepad${pad ? ' (erkannt)' : ''}: Stick laufen · A Aktion/Takt · B Geistsicht, im Kampf parieren · X Fähigkeit einsetzen, im Kampf ausweichen · Y Inventar · LB/RB Fähigkeit wählen · Select Ausrüstungs-Set</div>
          <div class="muted">Allein steuert das Gamepad dich selbst. Zu zweit gehört ein Gamepad Spieler 2, mit zwei Gamepads hat jeder seins.</div>
          <div class="muted">Gamepad im Kampfmenü: Steuerkreuz wählen · A einsetzen · B zurück · LB/RB Ziel · Laternennacht: A halten nachfüllen, B Sonnenaufgang</div>
          <div class="muted">Gamepad in Menüs: Start öffnet das Menü · Steuerkreuz oder Stick wählen · A bestätigen · B zurück · Notizbuch: LB/RB Reiter, X Suche, B schließen · Textfelder: A öffnet die Bildschirmtastatur · Fotomodus: Stick Kamera, LB/RB Zoom, A Foto</div>
        </div>
      </div>
      <p class="pm-lead muted tm-small no-touch">Eigene Tasten: Optionen → Tastenbelegung.</p>
      <div class="touch-only pm-lead">Tippen: laufen, sprechen, untersuchen. Knöpfe oben rechts: Notizbuch, Menü und mehr.</div>
      <div class="touch-only pm-touch">
        <div><h4>Am Handy</h4>
          <div>Auf den Boden tippen: hinlaufen · Finger halten und ziehen: folgen</div>
          <div>Person oder Gegenstand antippen: hinlaufen und ansprechen</div>
          <div>Oben rechts: Notizbuch · Inventar · Pfad · Geistsicht · Menü</div>
          <div>Kamera-Knopf oben rechts: Fotomodus</div>
          <div>Stift-Knopf oben rechts: Playtest-Notiz</div>
          <div>Unten links: Welt-Fähigkeiten antippen, der letzte Platz ist die Pfadgestalt</div>
          <div>Lange drücken: zeigt, was ein Knopf oder Symbol bedeutet</div>
        </div>
        <div><h4>Kampf und Fenster</h4>
          <div>Kampf: irgendwo tippen = Takt · Knöpfe unten rechts: Ausweichen, Parieren</div>
          <div>Mehrere Gegner: Gegner antippen, um ihn anzuvisieren</div>
          <div>Ausrüstungs-Sets im Inventar: Anlegen oder Speichern</div>
          <div>Im Fall: Knopf „Auto-Verknüpfen“ zieht bekannte Verbindungen</div>
          <div>Online zu zweit als Gast: Stick links, Aktionsknöpfe rechts</div>
        </div>
      </div>`;
  }
  const place = s.content.maps?.[s.map]?.name ?? '';
  const el = ui.open('pause', `
    <div class="tm-left pm-left tm-view-${view === 'main' ? 'main' : 'sub'}">
      <header class="tm-logo">
        <span class="tm-kicker">${esc(place)}</span>
        <h1 class="tm-title" data-text="Pause">Pause</h1>
        <span class="tm-orn"></span>
      </header>
      <div class="tm-body"><nav class="tm-menu">${menu}</nav></div>
    </div>
    ${side ? `<aside class="pm-side${view === 'controls' || view === 'erfolge' || view === 'keys' || view === 'statistik' ? ' wide' : ''}${view === 'keys' ? ' tk-side' : ''}${view === 'erfolge' ? ' erfside' : ''}">${side}</aside>` : ''}
    <footer class="tm-foot">
      <span class="no-touch"><span class="key">↑</span><span class="key">↓</span> wählen · <span class="key">Enter</span> bestätigen · <span class="key"${gast ? ' data-k="-"' : ''}>Esc</span> ${view === 'main' ? 'weiterspielen' : 'zurück'}${gast ? '' : ' · <span class="key">2</span> Spieler 2'}</span>
      <span class="touch-only">Tippen zum Wählen</span>
    </footer>`, 'titlemenu pausemenu2');
  ui.layer.classList.add('tm-layer', 'pm-layer');
  if (ui.pauseFresh) { ui.layer.classList.add('pm-intro'); setTimeout(() => ui.layer.classList.remove('pm-intro'), 500); ui.pauseFresh = false; }
  el.querySelectorAll('[data-look]').forEach((b) => b.classList.add('tm-item', 'tm-btn'));
  bind(ui, el, {
    view,
    re: (v, opts = {}) => showPauseMenu(ui, '', { view: v, ...opts }),
    extra: (a, btn) => {
      if (a === 'resume') ui.close();
      else if (a === 'gastopt') ui.netHost?.toGuest?.({ t: 'gast', a: 'optionen' }); // Optionen öffnen sich beim Gast, gelten nur dort
      else if (a === 'gastleave') {
        if (!btn.dataset.armed) { btn.dataset.armed = '1'; btn.querySelector('.tm-label').textContent = 'Sicher? Nochmal klicken'; return true; }
        ui.close();
        ui.netHost?.toGuest?.({ t: 'gast', a: 'leave' });
      }
      else if (a === 'p2') ui.togglePlayer2();
      else if (a === 'foto') { if (!fotoStart(ui)) ui.toast?.('Der Fotomodus geht gerade nicht.'); }
      else if (a === 'notiz') notizStart(ui);
      else if (a === 'fragebogen') fragebogenOeffnen(ui);
      else if (a === 'ptmodus') { ptmUmschalten(ui); showPauseMenu(ui, '', { view: 'hilfe', focus: 'ptmodus' }); }
      else if (a === 'ptpaket') { if (!paketExport(ui)) ui.toast?.('Noch keine Notizen und Kämpfe, die Datei ist fast leer.'); else ui.toast?.('Playtest-Paket gespeichert. Schick die Datei an Seb.'); }
      else if (a === 'controls') showPauseMenu(ui, '', { view: 'controls' });
      else if (a === 'erfolge') showPauseMenu(ui, '', { view: 'erfolge' });
      else if (a === 'statistik') showPauseMenu(ui, '', { view: 'statistik' });
      else if (a === 'kprot_export') { if (!ui.onExportKampfprotokoll?.()) ui.toast?.('Noch keine Kämpfe im Protokoll.'); }
      else if (a === 'kprot_leeren') {
        if (!btn.dataset.armed) { btn.dataset.armed = '1'; btn.querySelector('b').textContent = 'Sicher? Nochmal klicken'; return true; }
        ui.kampfprotokoll?.leeren();
        showPauseMenu(ui, '', { view: 'statistik', focus: 'kprot_export' });
      }
      else if (a === 'chronik') ui.showChronik?.({ zurueck: 'pause' }); // Chronik: Geschichte als Zeitung
      else if (a === 'abspann') ui.showAbspann?.({ zurueck: true }); // Abspann nach dem Spielende noch einmal
      else if (a === 'rueckblick') ui.showRueckblick?.(Number(btn.dataset.rueckblick), { zurueck: true }); // frühere Kapitelrückblicke
      else if (a === 'lexikon') { ui.close(); ui.openNotebook('lexikon'); }
      else if (a === 'online') { showPauseMenu(ui, '', { view: 'online' }); ui.friends?.refresh().catch(() => {}); }
      else if (a === 'netinvite') inviteFriend(ui, btn);
      else if (a === 'netopen') netOpen(ui);
      else if (a === 'netaccept') { ui.netHost?.acceptJoin(); showPauseMenu(ui, '', { view: 'online', focus: 'netclose' }); }
      else if (a === 'netreject') { ui.netHost?.rejectJoin(); showPauseMenu(ui, '', { view: 'online', focus: 'netclose' }); }
      else if (a === 'netclose') { ui.netHost?.close(); ui.netHost = null; ui.friends?.roomClosed(); showPauseMenu(ui, '', { view: 'online' }); }
      else if (a === 'options') showPauseMenu(ui, '', { view: 'options' });
      else if (a === 'keys') showPauseMenu(ui, '', { view: 'keys', focus: 'bind' });
      else if ((view === 'keys' || view === 'controls') && keysAct(ui, a, btn, (o) => showPauseMenu(ui, '', { view, ...o }))) return true;
      else if (a === 'fortschritt') showPauseMenu(ui, '', { view: 'fortschritt' });
      else if (a === 'hilfe') showPauseMenu(ui, '', { view: 'hilfe' });
      else if (a === 'back') { const ziel = btn.dataset.back ?? (gast ? null : PAUSE_PARENT[view]); showPauseMenu(ui, '', ziel ? { view: ziel, focus: view } : { focus: view }); }
      else if (btn.dataset.look) { s.setP2Look(btn.dataset.look); ui.openPause(`Spieler 2 spielt jetzt mit ${P2_LOOKS[btn.dataset.look].name}.`); }
      else if (a === 'testreise') return true; // eigene Klick-Handler (TestUi, Figurenwahl)
      else return false;
      return true;
    },
  });
  const items = [...el.querySelectorAll(MENU_ITEMS)].filter((el) => !el.disabled && el.offsetParent !== null);
  const fEl = fokus ? el.querySelector(fokus) : null; // Galerie: Fokus per Selektor (Kachel)
  const f = fEl ? items.indexOf(fEl) : focus ? items.findIndex((b) => b.dataset.act === focus) : -1;
  ui.titleSel = undefined;
  focusItem(ui, f >= 0 ? f : sel, true);
  return el;
}

// --- Online-Koop (src/net) -----------------------------------------------------------------------------------------

/** Ping-Zeile im Online-Menü des Hosts (Zahl und Weg ohne Übersetzung des ganzen Satzes). */
function netQualityHtml(q = {}) {
  const t = qualityText(q);
  const lvl = qualityLevel(q);
  const timing = q.timing && netdiagAktiv() ? ' · ' + esc(tr('Ausgleich {n} ms').replace('{n}', q.hostAusgleich ?? q.timing.ausgleich)) : '';
  return `<span class="net-dot q-${lvl}" data-no-tr>●</span> <span>Ping</span> <span data-no-tr>${esc(t.ms)}</span> · <span>${esc(t.way)}</span>${t.loss ? ` · <span data-no-tr>${esc(t.loss)}</span> <span>Verlust</span>` : ''}${q.guestHidden ? ' · <span>Spieler 2 hat das Spiel im Hintergrund</span>' : ''}${timing}`;
}

/** Messung kam an: Zeile im offenen Online-Menü auffrischen; bei schwacher Leitung oder Hintergrund einmal Bescheid geben. */
function netQualityUpdate(ui, q) {
  const line = ui.modal === 'pause' && ui.titleView === 'online' ? ui.layer?.querySelector('.net-quality-line') : null;
  if (line) line.innerHTML = netQualityHtml(q);
  const h = ui.netHost;
  if (!h) return;
  const bad = qualityLevel(q) === 'schlecht';
  h.badTicks = bad ? (h.badTicks ?? 0) + 1 : 0;
  const t = performance.now();
  if (h.badTicks === 3 && t - (h.badToastAt ?? -1e9) > 120000) {
    h.badToastAt = t;
    if (ui.modal !== 'pause') ui.toast?.('Die Verbindung zu Spieler 2 ist schwach. Seine Tasten kommen verzögert an.');
  }
  if (q.guestHidden && !h.hiddenToast) { h.hiddenToast = true; if (ui.modal !== 'pause') ui.toast?.('Spieler 2 hat das Spiel im Hintergrund.'); }
  if (!q.guestHidden) h.hiddenToast = false;
}

/** Anzeige für den Zustand des Raums beim Host. */
export function netHostLabel(status, info) {
  return {
    opening: 'Raum wird geöffnet …',
    open: 'Warte auf deinen Freund …',
    ask: 'Jemand möchte mit deinem Code beitreten. Nimm nur an, wenn es dein Freund ist. Nach einem Nein bekommt der Raum einen neuen Code.',
    connecting: 'Dein Freund verbindet sich …',
    connected: 'Verbunden: Spieler 2 spielt online mit.',
    left: info === 'lost' ? 'Verbindung zu Spieler 2 unterbrochen. Du kannst seine Figur weitersteuern; der Raum bleibt zum Wiederverbinden offen.' : 'Dein Freund hat das Spiel verlassen. Der Raum bleibt offen.',
    error: netErrorText(info),
    closed: 'Raum geschlossen.',
  }[status] ?? '';
}

function netOpen(ui) {
  ui.netHost?.close();
  const host = ui.net.makeHost((status, info) => {
    if (status === 'quality') { netQualityUpdate(ui, info); return; }
    const imMenue = ui.modal === 'pause' && ui.titleView === 'online';
    if (imMenue) showPauseMenu(ui, '', { view: 'online', focus: status === 'error' ? 'netopen' : status === 'ask' ? 'netaccept' : 'netclose' });
    if (status === 'ask' && !imMenue) {
      ui.toast?.(host.hostBusy?.() ? 'Jemand möchte online mitspielen. Die Anfrage wartet: Danach Esc → Online zu zweit, annehmen oder ablehnen.'
        : info === 'again' ? 'Die Beitrittsanfrage wartet noch: Esc → Online zu zweit, annehmen oder ablehnen.'
          : 'Jemand möchte online mitspielen. Esc → Online zu zweit: annehmen oder ablehnen.');
    }
    if (status === 'connected') { ui.state.erfolgEreignis?.('online'); ui.state.checkErfolge?.(); }
    if (status === 'connected' && ui.modal !== 'pause') ui.toast?.('Spieler 2 ist online verbunden.');
    if (status === 'left' && ui.modal !== 'pause') ui.toast?.(info === 'lost' ? 'Verbindung zu Spieler 2 unterbrochen. Du kannst seine Figur weitersteuern; der Raum bleibt zum Wiederverbinden offen.' : 'Spieler 2 hat die Online-Verbindung beendet.');
  });
  ui.netHost = host;
  return host.open();
}

/** Pausemenü: Freund einladen. Ist noch kein Raum offen, wird er zuerst geöffnet. */
async function inviteFriend(ui, btn) {
  const uid = btn.dataset.uid;
  const l = btn.querySelector('.tm-label');
  if (l) l.textContent = 'Einen Moment …';
  btn.disabled = true;
  const again = (notice) => { if (ui.modal === 'pause' && ui.titleView === 'online') showPauseMenu(ui, '', { view: 'online', notice, focus: 'netinvite' }); };
  try {
    let h = ui.netHost && ui.netHost.status !== 'closed' && ui.netHost.status !== 'error' ? ui.netHost : null;
    if (!h) {
      if (!(await netOpen(ui))) { again(netHostLabel('error')); return; }
      h = ui.netHost;
    } else if (h.status === 'opening') {
      for (let i = 0; i < 40 && h.status === 'opening'; i++) await new Promise((r) => setTimeout(r, 250));
    }
    if (!h?.code || h.status === 'error') { again(netHostLabel('error')); return; }
    await ui.friends.invite(uid, h.code);
    again('Einladung verschickt. Sie gilt 10 Minuten.');
  } catch (e) {
    again(ui.friends.errorText(e));
  }
}

const GUEST_LABEL = {
  joining: 'Suche den Raum …',
  waiting: 'Raum gefunden. Warte, bis der Host deinen Beitritt annimmt …',
  connecting: 'Verbinde …',
  notfound: 'Kein offener Raum mit diesem Code gefunden. Prüfe den Code: Der Host muss im Spiel sein und den Raum offen haben. Wer den Raum verlassen hat, braucht den neuen Code vom Host.',
  full: 'In diesem Raum spielt schon jemand mit. Bitte den Host, den Raum zu schließen und neu zu öffnen.',
  ended: 'Die Verbindung wurde beendet.',
};

const GUEST_DENIED = 'Der Host hat deinen Beitritt nicht angenommen. Frag ihn nach dem aktuellen Code.';

/** Einladung angenommen: Raumcode eintragen und gleich beitreten. */
export function joinCode(ui, code) {
  if (!ui.net) return;
  ui.netCode = ui.net.cleanCode(code);
  showTitleMenu(ui, 'join', { focus: 'netjoin', notice: GUEST_LABEL.joining });
  netJoin(ui, null, ui.netCode);
}

function netJoin(ui, el, direct = null) {
  const input = el?.querySelector('.net-code-input');
  const code = ui.net.cleanCode(direct ?? input?.value);
  ui.netCode = code;
  if (!ui.net.validCode(code)) { showTitleMenu(ui, 'join', { focus: 'netjoin', notice: 'Der Code hat fünf Zeichen.' }); return; }
  if (ui.netGuest || ['joining', 'waiting', 'connecting'].includes(ui.netGuestConn?.status)) return;
  const guest = ui.net.makeGuest((status, info) => {
    if (status === 'connected' || ui.modal !== 'title' || ui.titleView !== 'join') return;
    const notice = status === 'error' ? netErrorText(info) : status === 'full' && info === 'denied' ? GUEST_DENIED : GUEST_LABEL[status] ?? '';
    showTitleMenu(ui, 'join', { focus: 'netjoin', notice });
  });
  ui.netGuestConn = guest;
  guest.join(code);
}

function bindJoinInput(ui, el) {
  const input = el.querySelector('.net-code-input');
  if (!input) return;
  input.addEventListener('input', () => {
    const v = ui.net.cleanCode(input.value);
    if (v !== input.value) input.value = v;
    ui.netCode = v;
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); netJoin(ui, el); }
    else if (e.key === 'Escape') { e.preventDefault(); input.blur(); }
  });
  setTimeout(() => input.focus(), 0);
}
