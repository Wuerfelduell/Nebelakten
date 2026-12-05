// Bildschirmtastatur für Gamepad-Spieler (Seb 2026-11-29): Textfelder (Konto, Freunde, Raumcode, Suchfelder im Notizbuch,
// Lexikon und Bestiarium) lassen sich ohne Tastatur füllen. Steuerkreuz/Stick wählen, A tippt, X löscht, Y Groß/klein,
// Start oder „Fertig“ übernimmt (wie Enter im Feld), B schließt (der Text bleibt stehen).
// Jede Änderung löst ein „input“-Ereignis am Feld aus, darum filtern Suchfelder sofort und Entwürfe bleiben erhalten.
// Mit Maus oder Finger lässt sich die Tastatur ebenfalls bedienen.
import { watchDom } from '../core/I18n.js';

const ROWS = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['q', 'w', 'e', 'r', 't', 'z', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'ß'],
  ['y', 'x', 'c', 'v', 'b', 'n', 'm', 'ä', 'ö', 'ü'],
  ['@', '.', '-', '_', '+', '!', '?', '#', '&', '*'],
];
/** Letzte Reihe: Sondertasten (je zweieinhalb Spalten breit). */
const SPECIAL = [
  { id: 'shift', label: 'Umschalt' },
  { id: 'space', label: 'Leerzeichen' },
  { id: 'back', label: 'Löschen' },
  { id: 'done', label: 'Fertig' },
];

let kb = null; // offene Tastatur: { el, input, r, c, upper }

export const padKeyboardOpen = () => !!kb && kb.input.isConnected !== false && !!kb.el.isConnected;

function render() {
  const { el, r, c, upper, input } = kb;
  const masked = input.type === 'password';
  const val = input.value ?? '';
  el.querySelector('.pk-feld').textContent = masked ? '•'.repeat(val.length) : val;
  el.querySelectorAll('.pk-taste').forEach((b) => {
    const br = Number(b.dataset.r), bc = Number(b.dataset.c);
    b.classList.toggle('sel', br === r && (br < ROWS.length ? bc === c : Math.floor(c / 2.5) === bc));
    if (b.dataset.ch) b.textContent = upper ? b.dataset.ch.toUpperCase() : b.dataset.ch;
  });
  el.querySelector('[data-sp=shift]')?.classList.toggle('an', upper);
}

/** Text ins Feld schreiben, Länge beachten, input-Ereignis auslösen. */
function setValue(v) {
  const { input } = kb;
  const max = input.maxLength > 0 ? input.maxLength : Infinity;
  input.value = v.slice(0, max);
  input.dispatchEvent(new Event('input', { bubbles: true }));
  render();
}

function type(ch) { setValue((kb.input.value ?? '') + (kb.upper ? ch.toUpperCase() : ch)); }
function backspace() { setValue((kb.input.value ?? '').slice(0, -1)); }

/** Übernehmen: Tastatur zu, dann Enter im Feld (meldet an, speichert den Namen, tritt dem Raum bei, springt zum Treffer). */
function done(submit = true) {
  const input = kb?.input;
  closePadKeyboard();
  if (!submit || !input?.isConnected) return;
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true }));
}

function pressSel() {
  const { r, c } = kb;
  if (r < ROWS.length) { type(ROWS[r][c]); return; }
  const sp = SPECIAL[Math.min(SPECIAL.length - 1, Math.floor(c / 2.5))].id;
  if (sp === 'shift') { kb.upper = !kb.upper; render(); }
  else if (sp === 'space') type(' ');
  else if (sp === 'back') backspace();
  else done(true);
}

/** Tastatur für ein Textfeld öffnen. opts.title: Überschrift (sonst die Beschriftung des Feldes). */
export function openPadKeyboard(input, { title = null } = {}) {
  if (!input || typeof document === 'undefined') return;
  closePadKeyboard();
  const label = title ?? input.closest('label')?.querySelector('span')?.textContent ?? input.getAttribute('aria-label') ?? input.placeholder ?? '';
  const el = document.createElement('div');
  el.className = 'padkb';
  const keys = ROWS.map((row, r) => row.map((ch, c) => `<button type="button" class="pk-taste" data-r="${r}" data-c="${c}" data-ch="${ch}" data-no-tr>${ch}</button>`).join('')).join('');
  const sp = SPECIAL.map((s, i) => `<button type="button" class="pk-taste pk-sp" data-r="${ROWS.length}" data-c="${i}" data-sp="${s.id}">${s.label}</button>`).join('');
  el.innerHTML = `<div class="pk-box" role="dialog" aria-label="Bildschirmtastatur">
      <div class="pk-titel">${String(label).replace(/[&<>"]/g, '')}</div>
      <div class="pk-feld" data-no-tr></div>
      <div class="pk-tasten">${keys}${sp}</div>
      <div class="pk-hilfe"><span class="key" data-pad="A" data-pad-fest>A</span> <span>tippen</span> · <span class="key" data-pad="X" data-pad-fest>X</span> <span>löschen</span> · <span class="key" data-pad="Y" data-pad-fest>Y</span> <span>Groß/klein</span> · <span class="key" data-pad="Start" data-pad-fest>Start</span> <span>fertig</span> · <span class="key" data-pad="B" data-pad-fest>B</span> <span>schließen</span></div>
    </div>`;
  (document.getElementById('frame') ?? document.body).appendChild(el); // im Spielrahmen: gleiche Pixelgröße wie die Oberfläche
  watchDom?.(el);
  kb = { el, input, r: 1, c: 0, upper: false };
  input.blur?.();
  el.addEventListener('click', (e) => {
    e.stopPropagation();
    const b = e.target.closest?.('.pk-taste');
    if (!b) { if (e.target === el) done(false); return; }
    kb.r = Number(b.dataset.r);
    kb.c = b.dataset.sp ? Number(b.dataset.c) * 2.5 : Number(b.dataset.c);
    pressSel();
  });
  render();
}

export function closePadKeyboard() {
  if (!kb) return;
  kb.el.remove();
  kb = null;
}

/** Gamepad-Eingabe (aus MenuPad.js): now = gehaltene Knöpfe, fresh = neu gedrückt (Richtungen mit Wiederholung). */
export function padKeyboardInput(now, fresh) {
  if (!padKeyboardOpen()) { closePadKeyboard(); return; }
  const last = ROWS.length; // Sonderreihe
  if (fresh.up) kb.r = (kb.r + last) % (last + 1);
  if (fresh.down) kb.r = (kb.r + 1) % (last + 1);
  if (fresh.left || fresh.right) {
    const d = fresh.left ? -1 : 1;
    if (kb.r === last) kb.c = ((Math.floor(kb.c / 2.5) + d + SPECIAL.length) % SPECIAL.length) * 2.5;
    else kb.c = (Math.round(kb.c) + d + 10) % 10;
  }
  if (kb.r < last) kb.c = Math.min(9, Math.round(kb.c));
  if (fresh.a) { pressSel(); return; }
  if (fresh.x) backspace();
  if (fresh.y) { kb.upper = !kb.upper; }
  if (fresh.start) { done(true); return; }
  if (fresh.b) { done(false); return; }
  render();
}
