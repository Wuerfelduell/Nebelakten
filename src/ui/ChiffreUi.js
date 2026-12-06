// Minispiel „Chiffre entschlüsseln“: Fenster mit dem Chiffrierschieber (core/Chiffre.js, data/chiffren.js).
// Tastatur: ←/→ (oder A/D) drehen, ↑/↓ (W/S, Tab, 1–3) Ring wählen, E/Enter/Leertaste prüfen, U überspringen, Esc abbrechen.
// Gamepad (ui/MenuPad.js): Steuerkreuz ←/→ drehen, ↑/↓ Ring, A prüfen, X überspringen, B zurück. Touch/Maus: Knöpfe.
// Die Buchstaben stehen in data-no-tr: Sie werden nicht übersetzt, der Klartext folgt selbst der gewählten Sprache.
import { esc } from './esc.js';
import { itemIcon } from './uiShared.js';
import { getLang } from '../core/I18n.js';
import { chiffreDef, CHIFFRE_UI } from '../data/chiffren.js';
import { neueChiffre, entziffern, ringe, drehen, ringWaehlen, geloest, klartext } from '../core/Chiffre.js';
import { uiSound } from '../core/sounds.js';

const T = (k) => CHIFFRE_UI[k][0];
const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** Buchstaben mit Ring-Klasse (Farbe + Linienart für die Farbhilfe). */
function zeileHtml(text, rs) {
  return [...text].map((ch, i) => (rs[i] < 0 ? (ch === ' ' ? '<span class="ch-sp"> </span>' : `<span>${esc(ch)}</span>`) : `<span class="ch-r${rs[i]}">${esc(ch)}</span>`)).join('');
}

/** Schieber eines Rings: oben das Geheimalphabet, darunter, was jeder Buchstabe bei dieser Drehung bedeutet. */
function streifenHtml(dreh) {
  const unten = [...ALPHA].map((ch) => entziffern(ch, [dreh])).join('');
  return `<span class="ch-abc" data-no-tr>${ALPHA}</span><span class="ch-abc ch-abc-klar" data-no-tr>${unten}</span>`;
}

/** HTML des Fensters (ohne Phaser testbar). */
export function chiffreHtml(def, c, feedback = '', wer = 1) {
  const n = c.drehung.length;
  const rs = ringe(c.geheim, n);
  const klar = entziffern(c.geheim, c.drehung);
  const ringRows = c.drehung.map((d, i) => `
    <div class="ch-ring ch-ring-${i}${i === c.ring ? ' sel' : ''}" data-ring="${i}">
      <span class="ch-ring-name ch-r${i}">${esc(`${T('ring')} ${i + 1}`)}</span>
      <button class="small ch-dreh" data-ring="${i}" data-dir="-1" aria-label="${esc(T('links'))}" title="${esc(T('links'))}">◀</button>
      <span class="ch-streifen">${streifenHtml(d)}</span>
      <button class="small ch-dreh" data-ring="${i}" data-dir="1" aria-label="${esc(T('rechts'))}" title="${esc(T('rechts'))}">▶</button>
    </div>`).join('');
  return `
    <h3>${esc(def.titel[0])} <span class="muted">${esc(T('art'))}</span>${wer === 2 ? ' <span class="muted">Spieler 2</span>' : ''}</h3>
    <p class="lead">${esc(def.fund[0])}</p>
    <div class="ch-blatt">
      <div class="ch-label">${esc(T('geheim'))}</div><div class="ch-zeile ch-geheim" data-no-tr>${zeileHtml(c.geheim, rs)}</div>
      <div class="ch-label">${esc(T('klar'))}</div><div class="ch-zeile ch-klar" data-no-tr aria-live="polite">${zeileHtml(klar, rs)}</div>
    </div>
    ${def.hinweis ? `<p class="ch-hinweis">${esc(def.hinweis[0])}</p>` : ''}
    <p class="muted">${esc(T('drehen'))}${n > 1 ? ` ${esc(T('ringe'))}` : ''}</p>
    <div class="ch-ringe">${ringRows}</div>
    ${feedback ? `<p class="feedback">${esc(feedback)}</p>` : ''}
    <div class="actions">
      <button class="primary" data-act="pruefen"><span class="key">E</span> ${esc(T('pruefen'))}</button>
      <button class="small" data-act="skip"><span class="key">U</span> ${esc(T('skip'))}</button>
      <button data-act="leave">${esc(T('leave'))} <span class="key">Esc</span></button>
    </div>
    <p class="muted ch-tasten kb-hint">${esc(T('tasten'))}</p>
    <p class="muted ch-tasten pad-only" data-pad-text data-pp="0">${esc(T('pad'))}</p>`;
}

/** Zettel öffnen. Schon gelöst: nur noch lesen. wer: Spieler, der ihn aufgehoben hat (Fund landet in seiner Tasche). */
export function openChiffre(ui, id, wer = 1) {
  const def = chiffreDef(id);
  if (!def) return;
  if (ui.state.chiffreGeloest?.(id)) {
    ui.showMessage(def.titel[0], `${T('wieder')}\n\n${def.nach[0]}`, { extra: klarHtml(def) });
    return;
  }
  ui.chiffre = { def, c: neueChiffre(def, getLang()), wer };
  renderChiffre(ui);
}

/** Lösung als Kasten in der Meldung (in der Sprache des Spielers, nicht übersetzt). */
function klarHtml(def) {
  return `<div class="ch-blatt ch-loesung"><div class="ch-zeile ch-klar" data-no-tr>${esc(klartext(def, getLang()))}</div></div>`;
}

export function renderChiffre(ui, feedback = '') {
  const st = ui.chiffre;
  if (!st) return;
  const el = ui.open('chiffre', chiffreHtml(st.def, st.c, feedback, st.wer), 'chiffre');
  el.querySelectorAll('.ch-dreh').forEach((b) => {
    b.onclick = () => { st.c.ring = Number(b.dataset.ring); chiffreDrehen(ui, Number(b.dataset.dir)); };
  });
  el.querySelectorAll('.ch-ring').forEach((r) => {
    r.querySelector('.ch-streifen').onclick = () => { st.c.ring = Number(r.dataset.ring); renderChiffre(ui); };
  });
  el.querySelector('[data-act=pruefen]').onclick = () => chiffrePruefen(ui);
  el.querySelector('[data-act=skip]').onclick = () => chiffreFertig(ui, true);
  el.querySelector('[data-act=leave]').onclick = () => { ui.chiffre = null; ui.close(); };
}

export function chiffreDrehen(ui, dir) {
  if (!ui.chiffre) return;
  drehen(ui.chiffre.c, dir);
  ui.sfx?.('ui_hover');
  renderChiffre(ui);
}

export function chiffrePruefen(ui) {
  const st = ui.chiffre;
  if (!st) return;
  if (geloest(st.c)) { chiffreFertig(ui, false); return; }
  st.c.versuche++;
  ui.sfx?.(uiSound('chiffre', 'error'));
  renderChiffre(ui, T('falsch'));
}

/** Gelöst oder übersprungen (Barrierefreiheit): Fund einmal, dann die Auflösung. */
export function chiffreFertig(ui, skip) {
  const st = ui.chiffre;
  if (!st) return;
  ui.chiffre = null;
  const r = ui.state.withPlayer ? ui.state.withPlayer(st.wer ?? 1, () => ui.state.chiffreLohn(st.def.id), { quiet: true }) : ui.state.chiffreLohn(st.def.id);
  ui.sfx?.('schloss_auf');
  ui.close();
  ui.showMessage(`${T('geloest')}: ${st.def.titel[0]}`, [skip ? T('uebersprungen') : '', r?.text ?? st.def.nach[0]].filter(Boolean).join('\n\n'), { extra: klarHtml(st.def) + (r?.first ? lohnHtml(ui.state, st.def.lohn) : '') });
}

/** Fund als Liste: Geld und jedes Stück einzeln (eigene Textknoten, damit das Wörterbuch sie trifft). */
export function lohnHtml(state, lohn) {
  const items = Object.entries(lohn.items ?? {}).map(([id, n]) => `<li>${itemIcon(id)}<span>${esc(state.item?.(id)?.name ?? id)}</span> <span class="muted">×${n}</span></li>`);
  return `<ul class="ch-lohn"><li><span>+${lohn.geld} Schilling</span></li>${items.join('')}</ul>`;
}

/** Tasten im offenen Fenster (Ui.onKey). Ergebnis: behandelt? */
export function chiffreKey(ui, k) {
  const st = ui.chiffre;
  if (!st) return false;
  const num = /^[1-9]$/.test(k) ? Number(k) - 1 : -1;
  if (k === 'arrowleft' || k === 'a') chiffreDrehen(ui, -1);
  else if (k === 'arrowright' || k === 'd') chiffreDrehen(ui, 1);
  else if (k === 'arrowup' || k === 'w') { ringWaehlen(st.c, -1); ui.sfx?.('ui_hover'); renderChiffre(ui); }
  else if (k === 'arrowdown' || k === 's' || k === 'tab') { ringWaehlen(st.c, 1); ui.sfx?.('ui_hover'); renderChiffre(ui); }
  else if (num >= 0 && num < st.c.drehung.length) { st.c.ring = num; renderChiffre(ui); }
  else if (k === 'e' || k === 'enter' || k === ' ') chiffrePruefen(ui);
  else if (k === 'u') chiffreFertig(ui, true);
  else if (k === 'escape') { ui.chiffre = null; ui.close(); }
  else return false;
  return true;
}
