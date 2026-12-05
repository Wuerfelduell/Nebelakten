/**
 * Abspann nach dem Spielende (Seb 2026-11-29): Epilog-Tafeln auf dem aufgeschlagenen Notizbuch, danach die Mitwirkenden
 * (gleicher Rahmen und Rolltext wie im Hauptmenü) zur Abspannmusik, zum Schluss die Wahl Weiterspielen oder Hauptmenü.
 * Läuft einmal von selbst nach einem Ende in Varrowmouth (Ui.close-Kette), sonst über Pausenmenü → Abspann ansehen.
 * Fenster-Art 'abspann' (Musik: core/musicCues.js modeFor). Texte deutsch, englisch über src/i18n/en/abspann.json.
 */
import { ABSPANN_UI } from '../data/abspann.js';
import { CHRONIK_UI } from '../data/chronik.js';
import { abspannTafeln, abspannGesehen } from '../core/Abspann.js';
import { creditsHtml, rollCredits } from './TitleMenu.js';
import { uiSound } from '../core/sounds.js';
import { sceneUrl, endingImageUrl } from '../world/assets.js';
import { esc } from './esc.js';

/** Bild auf der linken Notizbuchseite: Kapitelkarte der Stadt, in Varrowmouth, Dunscar und Briarholt das Schlussbild des gewählten Endes. */
const BILD = { reise: 'kapitel_ende', kettlegate: 'kapitel1_karte', wexmoor: 'kapitel2_karte', dunscar: 'kapitel3_karte', calderwick: 'kapitel4_karte', briarholt: 'kapitel5_karte' };
function bildUrl(state, id) {
  if (id === 'briarholt' && state.endings?.kapitel5) return endingImageUrl(state.endings.kapitel5 === 'bha_schmerzlos' && state.flags.has('k2_end_lichtmeister') ? 'bha_schmerzlos_lichtmeister' : state.endings.kapitel5, 'kapitel5') ?? sceneUrl(BILD[id]);
  if (id === 'reise' && state.endings?.kapitel6) return endingImageUrl(state.endings.kapitel6, 'kapitel6') ?? sceneUrl(BILD[id]); // Paket CW: Rückschau mit dem Varrowmouth-Schlussbild
  if (id === 'dunscar' && state.endings?.k3_nachtzug) return endingImageUrl(state.endings.k3_nachtzug, 'k3_nachtzug') ?? sceneUrl(BILD[id]); // Paket EF
  return BILD[id] ? sceneUrl(BILD[id]) : null;
}

const absaetze = (s) => esc(s).split('\n\n').map((p) => `<p>${p}</p>`).join('');
const t = (k) => ABSPANN_UI[k][0];

/** Startet den Abspann. zurueck: aus dem Pausenmenü (danach wieder dorthin statt der Endkarte mit Hauptmenü). */
export function showAbspann(ui, { zurueck = false } = {}) {
  abspannGesehen(ui.state);
  ui.abspann = { tafeln: abspannTafeln(ui.state), i: 0, phase: 'tafel', zurueck };
  zeigeTafel(ui);
}

function zeigeTafel(ui) {
  const a = ui.abspann;
  const tafel = a.tafeln[a.i];
  if (!tafel) { zeigeCredits(ui); return; }
  const punkte = a.tafeln.map((_, i) => `<span class="${i === a.i ? 'an' : ''}"></span>`).join('');
  const meta = tafel.meta.length ? `<div class="ab-meta">${tafel.meta.map((m) => `<span${tafel.metaName ? ' data-no-tr' : ''}>${esc(m)}</span>`).join('<i> · </i>')}</div>` : '';
  const bild = bildUrl(ui.state, tafel.id);
  const el = ui.open('abspann', `
    ${bild ? `<img class="ab-bild" src="${bild}" alt="" onerror="this.remove()">` : ''}
    <div class="ab-kopf"><span class="rb-kicker">${t('kopf')}</span><span class="ab-punkte" aria-hidden="true">${punkte}</span></div>
    <h3>${esc(tafel.titel)}</h3>${meta}
    <div class="text">${absaetze(tafel.text)}</div>
    <div class="ab-knoepfe">
      <button class="ab-skip" data-act="skip">${t('ueberspringen')} <span class="key">Esc</span><span class="key pad-only" data-pad="B" data-pad-fest>B</span></button>
      <button class="primary" data-act="weiter">${t('weiter')} <span class="key">E</span><span class="key pad-only" data-pad="A" data-pad-fest>A</span></button>
    </div>`, 'message chapterbook abspann-tafel');
  ui.sfx(uiSound('message', a.i === 0 ? 'chapter' : 'epilog'));
  el.querySelector('[data-act=weiter]').onclick = () => weiter(ui);
  el.querySelector('[data-act=skip]').onclick = () => ueberspringen(ui);
}

function zeigeCredits(ui) {
  const a = ui.abspann;
  a.phase = 'credits';
  const el = ui.open('abspann', `${creditsHtml(ui.state.content?.title ?? t('titel'))}
    <div class="tm-credits-hint ab-credits-hint"><span class="key">E</span><span class="key pad-only" data-pad="A" data-pad-fest>A</span> ${t('weiter')}</div>`, 'abspann-credits');
  const roll = el.querySelector('.tm-credits-roll');
  el.querySelector('.tm-credits')?.addEventListener('click', () => weiter(ui));
  rollCredits(ui, roll, { onDone: () => { if (ui.modal === 'abspann' && ui.abspann === a && a.phase === 'credits') zeigeEnde(ui); } });
  // Ohne Bewegung (reduzierte Animationen) steht der Text still: dann geht es nur per Taste oder Klick weiter
}

function zeigeEnde(ui) {
  const a = ui.abspann;
  if (a.zurueck) { fertig(ui); return; }
  a.phase = 'ende';
  const el = ui.open('abspann', `
    <img class="ab-bild" src="${sceneUrl('kapitel_ende')}" alt="" onerror="this.remove()">
    <h3>${t('ende_titel')}</h3>
    <div class="text ab-ende-text">${absaetze(t('ende_text'))}<p class="ab-danke">${t('danke')}</p></div>
    <div class="ab-knoepfe">
      <button data-act="chronik">${CHRONIK_UI.menue[0]} <span class="key">C</span></button>
      ${ui.onQuitToTitle ? `<button data-act="menue">${t('hauptmenue')} <span class="key">Esc</span><span class="key pad-only" data-pad="B" data-pad-fest>B</span></button>` : ''}
      <button class="primary" data-act="spielen">${t('weiterspielen')} <span class="key">E</span><span class="key pad-only" data-pad="A" data-pad-fest>A</span></button>
    </div>`, 'message chapterbook abspann-ende');
  ui.sfx(uiSound('message', 'chapter'));
  el.querySelector('[data-act=spielen]').onclick = () => fertig(ui);
  el.querySelector('[data-act=menue]')?.addEventListener('click', () => zumMenue(ui));
  el.querySelector('[data-act=chronik]').onclick = () => zurChronik(ui);
}

/** Chronik von der Endkarte aus; danach wieder die Endkarte. */
function zurChronik(ui) {
  ui.abspann = null;
  ui.showChronik?.({ zurueck: 'abspann' });
}

/** Endkarte ohne Tafeln und Mitwirkende (Rückkehr aus der Chronik). */
export function zeigeEndkarte(ui) {
  ui.abspann = { tafeln: [], i: 0, phase: 'ende', zurueck: false };
  zeigeEnde(ui);
}

function weiter(ui) {
  const a = ui.abspann;
  if (!a) return;
  if (a.phase === 'tafel') { a.i += 1; zeigeTafel(ui); } else if (a.phase === 'credits') zeigeEnde(ui);
  else fertig(ui);
}

function ueberspringen(ui) {
  const a = ui.abspann;
  if (!a) return;
  if (a.phase === 'tafel') zeigeCredits(ui);
  else if (a.phase === 'credits') zeigeEnde(ui);
  else if (ui.onQuitToTitle) zumMenue(ui);
  else fertig(ui);
}

/** Weiterspielen (oder zurück ins Pausenmenü, wenn der Abspann von dort kam). */
function fertig(ui) {
  const zurueck = ui.abspann?.zurueck;
  ui.abspann = null;
  if (zurueck) ui.afterClose = () => ui.openPause('', { view: 'fortschritt', focus: 'abspann' });
  ui.close();
}

/** Hauptmenü: speichert und lädt neu (main.js onQuitToTitle); dort steht dann „Weiterspielen nach dem Ende“. */
function zumMenue(ui) {
  ui.abspann = null;
  ui.layer.classList.add('tm-out');
  ui.titleLeaving = true;
  setTimeout(() => ui.onQuitToTitle(), 450);
}

/** Tasten im Abspann: E/Enter/Leertaste weiter, Esc überspringen (auf der Endkarte: Hauptmenü). */
export function abspannKey(ui, k) {
  if (!ui.abspann) { ui.close(); return true; }
  if (k === 'e' || k === 'enter' || k === ' ') { weiter(ui); return true; }
  if (k === 'escape') { ueberspringen(ui); return true; }
  if (k === 'c' && ui.abspann.phase === 'ende') { zurChronik(ui); return true; }
  return false;
}
