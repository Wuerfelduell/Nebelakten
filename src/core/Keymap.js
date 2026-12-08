/**
 * Freie Tastenbelegung (Optionen → Tastenbelegung) für Spieler 1 und Spieler 2 an einer Tastatur.
 *
 * Das Spiel fragt an vielen Stellen feste Tasten ab (Phaser `keydown-E`, Ui.onKey mit e.key, Kampf, Rituale, Online).
 * Statt all das umzubauen, übersetzt diese Schicht ganz vorne: Ein Capture-Lauscher auf window fängt jeden echten
 * Tastendruck ab und schickt stattdessen die Standardtaste der belegten Aktion los (gleiches Ziel, gleiche Umschalt-
 * Tasten). Wer „Geistsicht“ auf T legt, drückt T, und das Spiel sieht ein Q. Die alte Taste Q ist dann frei (tut nichts),
 * solange keine andere Aktion auf ihr liegt. So wirken neue Tasten überall gleich: Welt, Fenster, Kampf, Menüs.
 *
 * Nicht übersetzt werden: künstliche Ereignisse (Online-Gast, eigene Weiterleitung), Textfelder, Strg/Alt/Meta-Kombis.
 * Gamepad und Handy laufen nicht über Tastaturereignisse und bleiben unberührt.
 *
 * Tastenhinweise: Alle `<span class="key">E</span>` im Spiel werden per MutationObserver auf die gewählte Taste
 * umgeschrieben (data-k="Code" legt die Taste ausdrücklich fest, data-k="-" lässt den Hinweis stehen, z. B. Gamepad).
 */

import { SATZNAMEN } from './PadSymbole.js';
import { getLang, setTextPost } from './I18n.js';
import { aktiverSatz, installPadMap, hasCustomPad, padSentences, padLabel, onPadChange, padVersion } from './PadMap.js';

const STORE_KEY = 'nebelakten-tasten';

/** Belegbare Aktionen. code = Standardtaste (KeyboardEvent.code), den das Spiel intern weiter erwartet. */
export const KEY_ACTIONS = [
  { id: 'p1_up', p: 1, code: 'KeyW', label: 'Hoch laufen', sub: 'auch im Menü nach oben' },
  { id: 'p1_left', p: 1, code: 'KeyA', label: 'Links laufen', sub: 'im Fall auch Auto-Verknüpfen' },
  { id: 'p1_down', p: 1, code: 'KeyS', label: 'Runter laufen', sub: 'auch im Menü nach unten' },
  { id: 'p1_right', p: 1, code: 'KeyD', label: 'Rechts laufen' },
  { id: 'p1_use', p: 1, code: 'KeyE', label: 'Untersuchen / sprechen', sub: 'bestätigen, Takt im Kampf' },
  { id: 'p1_dodge', p: 1, code: 'Space', label: 'Ausweichen im Kampf', sub: 'sonst bestätigen' },
  { id: 'p1_parry', p: 1, code: 'KeyF', label: 'Parieren im Kampf', sub: 'Suche im Notizbuch, Sonnenaufgang im Ritual' },
  { id: 'p1_vision', p: 1, code: 'KeyQ', label: 'Geistsicht' },
  { id: 'p1_notebook', p: 1, code: 'KeyJ', label: 'Notizbuch' },
  { id: 'p1_inv', p: 1, code: 'KeyI', label: 'Inventar' },
  { id: 'p1_path', p: 1, code: 'KeyP', label: 'Pfad' },
  { id: 'p1_set', p: 1, code: 'KeyR', label: 'Ausrüstungs-Set wechseln', sub: 'im Ritual: Laterne nachfüllen' },
  { id: 'p1_form', p: 1, code: 'Digit0', label: 'Pfadgestalt' },
  { id: 'p1_swap', p: 1, code: 'KeyG', label: 'Spieler wechseln in Fenstern', sub: 'Inventar, Laden, Lager' },
  { id: 'p1_combine', p: 1, code: 'KeyV', label: 'Verknüpfen / Verkaufen', sub: 'Notizbuch, Laden' },
  { id: 'p1_photo', p: 1, code: 'KeyK', label: 'Fotomodus', sub: 'Bild anhalten, Kamera frei, Foto speichern' },
  { id: 'p1_note', p: 1, code: 'KeyN', label: 'Playtest-Notiz', sub: 'Notiz mit Ort, Kapitel und Pfad festhalten' },
  { id: 'p2_up', p: 2, code: 'ArrowUp', label: 'Hoch laufen', sub: 'auch im Menü nach oben' },
  { id: 'p2_left', p: 2, code: 'ArrowLeft', label: 'Links laufen', sub: 'Ausweichen im Kampf' },
  { id: 'p2_down', p: 2, code: 'ArrowDown', label: 'Runter laufen', sub: 'auch im Menü nach unten' },
  { id: 'p2_right', p: 2, code: 'ArrowRight', label: 'Rechts laufen', sub: 'Parieren im Kampf' },
  { id: 'p2_use', p: 2, code: 'Enter', label: 'Untersuchen / sprechen', sub: 'bestätigen, Takt im Kampf' },
  { id: 'p2_vision', p: 2, code: 'Numpad0', label: 'Geistsicht' },
  { id: 'p2_set', p: 2, code: 'NumpadAdd', label: 'Ausrüstungs-Set wechseln' },
  { id: 'p2_form', p: 2, code: 'NumpadDecimal', label: 'Pfadgestalt' },
];

/** Fest belegte Tasten: Menü/Pause, Notizbuch-Reiter, Auswahl 1–9 und Welt-Fähigkeiten. */
const FIXED = new Set(['Escape', 'Tab', 'MetaLeft', 'MetaRight', 'ContextMenu', 'CapsLock', 'NumLock', 'F5', 'F11', 'F12',
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap((n) => [`Digit${n}`, `Numpad${n}`])]);
export const isFixedKey = (code) => FIXED.has(code);

/** Was das Spiel für eine Standardtaste erwartet (e.key, keyCode für Phaser). */
const DEFAULT_EVENT = {
  KeyW: ['w', 87], KeyA: ['a', 65], KeyS: ['s', 83], KeyD: ['d', 68], KeyE: ['e', 69], KeyQ: ['q', 81], KeyJ: ['j', 74],
  KeyI: ['i', 73], KeyP: ['p', 80], KeyR: ['r', 82], KeyF: ['f', 70], KeyG: ['g', 71], KeyV: ['v', 86], KeyK: ['k', 75], KeyN: ['n', 78], KeyT: ['t', 84], Space: [' ', 32],
  Digit0: ['0', 48], ArrowUp: ['ArrowUp', 38], ArrowDown: ['ArrowDown', 40], ArrowLeft: ['ArrowLeft', 37],
  ArrowRight: ['ArrowRight', 39], Enter: ['Enter', 13], Numpad0: ['0', 96], NumpadAdd: ['+', 107], NumpadDecimal: [',', 110],
  NumpadSubtract: ['-', 109],
};

let binds = {}; // id → code (nur abweichende Belegungen)
let labels = {}; // code → angezeigter Tastenname beim Belegen (e.key, z. B. „ö“ auf deutscher Tastatur)
let remap = null; // physischer code → Standardcode | null (gesperrt); null-Objekt = nichts umbelegt
let version = 0;
const listeners = new Set();

function load() {
  try {
    const d = JSON.parse(localStorage.getItem(STORE_KEY) ?? 'null');
    if (d && typeof d === 'object') { binds = d.binds ?? {}; labels = d.labels ?? {}; }
  } catch { /* kein Speicher */ }
  for (const id of Object.keys(binds)) if (!KEY_ACTIONS.some((a) => a.id === id) || typeof binds[id] !== 'string') delete binds[id];
  rebuild();
}

function save() {
  try {
    if (Object.keys(binds).length) localStorage.setItem(STORE_KEY, JSON.stringify({ binds, labels }));
    else localStorage.removeItem(STORE_KEY);
  } catch { /* privat/kein Speicher */ }
}

function rebuild() {
  version++;
  const changed = KEY_ACTIONS.filter((a) => binds[a.id] && binds[a.id] !== a.code);
  if (!changed.length) { remap = null; return; }
  remap = {};
  for (const a of changed) remap[a.code] = null; // alte Taste wird frei …
  for (const a of KEY_ACTIONS) { const c = bindingOf(a.id); if (c !== a.code || remap[c] === null) remap[c] = a.code; } // … außer eine andere Aktion liegt dort
  for (const [k, v] of Object.entries(remap)) if (k === v) delete remap[k];
  if (!Object.keys(remap).length) remap = null;
}

/** Aktuelle Taste (code) einer Aktion. */
export function bindingOf(id) {
  const a = KEY_ACTIONS.find((x) => x.id === id);
  return binds[id] ?? a?.code ?? null;
}

/** Ist irgendetwas umbelegt? */
export const hasCustomKeys = () => !!remap;
function changed() { save(); rebuild(); listeners.forEach((fn) => fn()); relabelAll(); updatePost(); }

/** Sätze nachbearbeiten: Tastatur (keySentences) und Gamepad (PadMap.padSentences), nur wenn etwas umbelegt ist. */
function updatePost() {
  // Neue Funktion stößt auch beim Wechsel zwischen zwei aktiven Symbolsätzen die Übersetzung neu an.
  setTextPost(remap || hasCustomPad() || aktiverSatz() !== 'xbox' ? (s, kontext) => padSentences(keySentences(s), kontext) : null);
}

/**
 * Aktion neu belegen. Liegt die Taste schon auf einer anderen Aktion, tauschen beide (Rückgabe: { swapped: Aktion }).
 * Fest belegte Tasten werden abgelehnt ({ fixed: true }).
 */
export function setBinding(id, code, keyText = '') {
  const a = KEY_ACTIONS.find((x) => x.id === id);
  if (!a || !code) return { ok: false };
  if (isFixedKey(code)) return { ok: false, fixed: true };
  const old = bindingOf(id);
  if (old === code) return { ok: true };
  const other = KEY_ACTIONS.find((x) => x.id !== id && bindingOf(x.id) === code);
  if (other) { if (old === other.code) delete binds[other.id]; else binds[other.id] = old; }
  if (code === a.code) delete binds[id]; else binds[id] = code;
  if (keyText && !DEFAULT_EVENT[code] && keyText.length <= 12) labels[code] = keyText;
  changed();
  return { ok: true, swapped: other ?? null };
}

/** Eine Aktion oder alles (ohne id) auf Standard zurück. */
export function resetBindings(player = 0) {
  for (const a of KEY_ACTIONS) if (!player || a.p === player) delete binds[a.id];
  if (player) { // ein Spieler zurück: Tasten, die jetzt doppelt liegen, beim anderen Spieler ebenfalls zurücksetzen
    for (const a of KEY_ACTIONS) if (a.p !== player && KEY_ACTIONS.some((b) => b.p === player && b.code === bindingOf(a.id))) delete binds[a.id];
  }
  changed();
}

/** Aktionen, die sich eine Taste teilen (sollte nach setBinding nie vorkommen, z. B. nach Handbearbeitung). */
export function conflicts() {
  const by = {};
  for (const a of KEY_ACTIONS) (by[bindingOf(a.id)] ??= []).push(a.id);
  return Object.values(by).filter((l) => l.length > 1).flat();
}

// --- Tastennamen ------------------------------------------------------------------------------------------------

const NAMES = {
  Space: ['Leertaste', 'Space'], Enter: ['Enter', 'Enter'], NumpadEnter: ['Ziffernblock Enter', 'Numpad Enter'],
  ArrowUp: ['↑', '↑'], ArrowDown: ['↓', '↓'], ArrowLeft: ['←', '←'], ArrowRight: ['→', '→'],
  Backspace: ['Rücktaste', 'Backspace'], Delete: ['Entf', 'Del'], Insert: ['Einfg', 'Ins'], Home: ['Pos1', 'Home'], End: ['Ende', 'End'],
  PageUp: ['Bild ↑', 'PgUp'], PageDown: ['Bild ↓', 'PgDn'],
  ShiftLeft: ['Umschalt links', 'Left Shift'], ShiftRight: ['Umschalt rechts', 'Right Shift'],
  ControlLeft: ['Strg links', 'Left Ctrl'], ControlRight: ['Strg rechts', 'Right Ctrl'], AltLeft: ['Alt', 'Alt'], AltRight: ['Alt Gr', 'Alt Gr'],
  NumpadAdd: ['Ziffernblock +', 'Numpad +'], NumpadSubtract: ['Ziffernblock −', 'Numpad −'], NumpadMultiply: ['Ziffernblock ×', 'Numpad ×'],
  NumpadDivide: ['Ziffernblock ÷', 'Numpad ÷'], NumpadDecimal: ['Ziffernblock ,', 'Numpad .'],
};

const english = () => getLang() === 'en';

/** Anzeigename einer Taste (code), in der aktuellen Sprache. */
export function keyName(code, en = english()) {
  if (!code) return '?';
  if (NAMES[code]) return NAMES[code][en ? 1 : 0];
  let m = /^Key([A-Z])$/.exec(code);
  if (m) return m[1];
  m = /^Digit(\d)$/.exec(code);
  if (m) return m[1];
  m = /^Numpad(\d)$/.exec(code);
  if (m) return `${en ? 'Numpad' : 'Ziffernblock'} ${m[1]}`;
  if (/^F\d+$/.test(code)) return code;
  const l = labels[code];
  if (l) return l.length === 1 ? l.toUpperCase() : l;
  return code;
}

/** Kurzform für enge Plätze (Schnellleiste): „Ziffernblock ,“ → „Num ,“. */
export function shortKeyName(name) {
  return String(name).replace(/^(Ziffernblock|Numpad) /, 'Num ').replace(/^(Umschalt|Strg) (links|rechts)$/, (m, a, b) => `${a === 'Umschalt' ? '⇧' : 'Strg'}${b[0]}`)
    .replace(/^(Left|Right) (Shift|Ctrl)$/, (m, a, b) => `${b === 'Shift' ? '⇧' : 'Ctrl'}${a[0]}`).replace('Leertaste', 'Leer').replace('Backspace', '⌫').replace('Rücktaste', '⌫');
}

/** Anzeigename der Taste, die jetzt die Standardtaste `code` auslöst (z. B. 'KeyE' → „T“, wenn umbelegt). */
export function keyFor(code) {
  const a = KEY_ACTIONS.find((x) => x.code === code);
  return keyName(a ? bindingOf(a.id) : code);
}

// --- Übersetzen der Tastendrücke ---------------------------------------------------------------------------------

const MODS = /^(Control|Alt)/;
const isTextField = (t) => !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName ?? ''));
let capture = null; // Optionen: nächste Taste abfangen
const swallowUp = new Set();

/** Nächsten echten Tastendruck an fn geben (Belegen in den Optionen). Esc bricht ab (fn(null)). */
export function captureNextKey(fn) { capture = fn; }
export function cancelCapture() { capture = null; }
/** Warten auf die Taste abbrechen wie mit Esc (Gamepad B in der Tastenbelegung). */
export function abortCapture() { const fn = capture; capture = null; fn?.(null); }
export const isCapturing = () => !!capture;

function onKey(e) {
  if (!e.isTrusted || e.keymapped) return; // eigene Weiterleitung, Online-Gast
  if (capture && e.type === 'keydown') {
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.repeat) return;
    const fn = capture;
    capture = null;
    swallowUp.add(e.code);
    fn(e.code === 'Escape' ? null : { code: e.code, key: e.key });
    return;
  }
  if (e.type === 'keyup' && swallowUp.delete(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); return; }
  if (!remap || !(e.code in remap) || isTextField(e.target)) return;
  const modsBound = Object.keys(remap).some((c) => MODS.test(c) && remap[c]);
  if (e.metaKey || ((e.ctrlKey || e.altKey) && !modsBound)) return;
  const to = remap[e.code];
  e.stopImmediatePropagation();
  if (!to) { if (e.code === 'Space' || MODS.test(e.code)) e.preventDefault(); return; } // freie alte Taste: nichts tun
  const [key0, keyCode] = DEFAULT_EVENT[to] ?? [e.key, e.keyCode];
  const shift = e.shiftKey && !/^Shift/.test(e.code); // belegte Umschalttaste selbst zählt nicht als gehaltenes Umschalt
  const key = shift && key0.length === 1 ? key0.toUpperCase() : key0;
  const ev = new KeyboardEvent(e.type, {
    key, code: to, bubbles: true, cancelable: true, repeat: e.repeat, location: to.startsWith('Numpad') ? 3 : 0,
    shiftKey: shift, ctrlKey: MODS.test(e.code) ? false : e.ctrlKey, altKey: MODS.test(e.code) ? false : e.altKey,
  });
  Object.defineProperty(ev, 'keyCode', { get: () => keyCode });
  Object.defineProperty(ev, 'which', { get: () => keyCode });
  ev.keymapped = true;
  (e.target ?? window).dispatchEvent(ev);
  if (ev.defaultPrevented || MODS.test(e.code)) e.preventDefault();
}

// --- Tasten in Sätzen („Drücke E oder Leertaste“, „Notizbuch (J)“, „R halten“) ----------------------------------

/** Wort im Satz → Standardcode. Nur Tasten, die das Spiel in Texten nennt. */
const WORD = { E: 'KeyE', F: 'KeyF', Q: 'KeyQ', R: 'KeyR', J: 'KeyJ', I: 'KeyI', P: 'KeyP', G: 'KeyG', V: 'KeyV', Enter: 'Enter',
  Leertaste: 'Space', Space: 'Space', 'Ziffernblock 0': 'Numpad0', 'Numpad 0': 'Numpad0', 'Ziffernblock +': 'NumpadAdd', 'Numpad +': 'NumpadAdd' };
const W = '(Ziffernblock 0|Numpad 0|Ziffernblock \\+|Numpad \\+|Leertaste|Space|Enter|[EFQRJIPGV])';
const SENTENCE_RULES = [
  new RegExp(`\\(${W}\\)`, 'g'), // Notizbuch (J)
  new RegExp(`(?<=\\b(?:Drücke|drücke|Drücken Sie|Press|press|Mit|mit|With|with|Taste|key|Key)(?: die| the)? )${W}(?![\\p{L}])`, 'gu'),
  new RegExp(`(?<=\\b(?:oder|or) )${W}(?![\\p{L}])`, 'gu'), // E oder Leertaste
  new RegExp(`(?<=^|[\\s„“"(])${W}(?=, und |, and | zum | to | halten| \\(|: |/[AB]\\b| oder | or )`, 'gu'), // R halten, F: parieren, Enter/A
];

/** Ersetzt in einem angezeigten Satz die Standardtasten durch die gewählten (nur umbelegte). */
export function keySentences(s) {
  if (!remap || typeof s !== 'string' || s.length > 3000) return s;
  let out = s;
  for (const re of SENTENCE_RULES) {
    out = out.replace(re, (m, w) => {
      const word = w ?? m;
      const code = WORD[word];
      if (!code) return m;
      const now = keyFor(code);
      if (now === keyName(code)) return m;
      return m.replace(word, now);
    });
  }
  return out.replace(/\b(Drücke die|Press the) (?!Leertaste|Space)/g, (m, a) => `${a.split(' ')[0]} `);
}

// --- Tastenhinweise ----------------------------------------------------------------------------------------------

/** Standardbeschriftung eines Hinweises → Codes, die er zeigt. */
const HINTS = {
  W: ['KeyW'], A: ['KeyA'], S: ['KeyS'], D: ['KeyD'], E: ['KeyE'], Q: ['KeyQ'], J: ['KeyJ'], I: ['KeyI'], P: ['KeyP'], R: ['KeyR'],
  F: ['KeyF'], G: ['KeyG'], V: ['KeyV'], 0: ['Digit0'], ',': ['NumpadDecimal'], '.': ['NumpadDecimal'],
  Leertaste: ['Space'], Space: ['Space'], Enter: ['Enter'], '↑': ['ArrowUp'], '↓': ['ArrowDown'], '←': ['ArrowLeft'], '→': ['ArrowRight'],
  WASD: ['KeyW', 'KeyA', 'KeyS', 'KeyD'], Pfeile: ['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'],
  Arrows: ['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'], 'Ziffernblock +': ['NumpadAdd'], 'Numpad +': ['NumpadAdd'],
  'Ziffernblock 0': ['Numpad0'], 'Numpad 0': ['Numpad0'],
};

/** Beschriftung für einen Hinweis mit diesen Standardcodes, oder null, wenn nichts davon umbelegt ist. */
export function hintLabel(codes) {
  const now = codes.map((c) => keyFor(c));
  const def = codes.map((c) => keyName(c));
  if (now.every((x, i) => x === def[i])) return null;
  return now.every((x) => x.length === 1) ? now.join('') : now.join(' ');
}

function relabel(el) {
  if (!el.dataset) return;
  if (el.hasAttribute('data-pad-satz')) {
    const name = SATZNAMEN[aktiverSatz()];
    if (el.textContent !== name) el.textContent = name;
    return;
  }
  if (el.dataset.pad) { relabelPad(el); return; }
  if (el.dataset.k === '-') return;
  if (el.dataset.k0 === undefined) {
    if (el.children.length) return;
    el.dataset.k0 = el.textContent.trim();
  }
  const codes = el.dataset.k ? el.dataset.k.split(' ') : HINTS[el.dataset.k0];
  if (!codes) return;
  const label = hintLabel(codes);
  const stamp = `${version}|${label ?? ''}|${english() ? 'en' : 'de'}`;
  if (el.dataset.kv === stamp) return;
  el.dataset.kv = stamp;
  if (label == null) {
    if (el.hasAttribute('data-kset')) { el.removeAttribute('data-kset'); el.removeAttribute('data-no-tr'); el.textContent = el.dataset.k0; }
    return;
  }
  el.setAttribute('data-kset', '');
  el.setAttribute('data-no-tr', '');
  el.textContent = el.hasAttribute('data-kshort') ? shortKeyName(label) : label;
}

/** Gamepad-Hinweis `<span class="key" data-pad="A" data-pp="2">`: Knopf der eigenen Belegung (PadMap.js). */
function relabelPad(el) {
  const label = padLabel(el.hasAttribute('data-pad-fest') ? 0 : Number(el.dataset.pp ?? 1), el.dataset.pad);
  const stamp = `p${padVersion()}|${label}`;
  if (el.dataset.kv === stamp) return;
  el.dataset.kv = stamp;
  el.classList.toggle('ps-symbol', aktiverSatz() === 'playstation' && ['✕', '○', '□', '△'].includes(label));
  el.dataset.symbol = label;
  el.setAttribute('data-no-tr', '');
  if (el.textContent !== label) el.textContent = label;
}

let roots = [];
function relabelAll() {
  for (const r of roots) r.querySelectorAll?.('.key').forEach(relabel);
}

/** Tastenhinweise unter diesen Wurzeln laufend auf die gewählten Tasten umschreiben. */
export function watchKeyHints(...els) {
  roots = els.filter(Boolean);
  if (typeof MutationObserver === 'undefined') return;
  const obs = new MutationObserver((list) => {
    for (const m of list) {
      for (const n of m.addedNodes) {
        if (n.nodeType !== 1) { if (n.parentElement?.classList?.contains('key')) relabel(n.parentElement); continue; }
        if (n.classList?.contains('key')) relabel(n);
        n.querySelectorAll?.('.key').forEach(relabel);
      }
      if (m.type === 'characterData' && m.target.parentElement?.classList?.contains('key')) relabel(m.target.parentElement);
    }
  });
  for (const r of roots) obs.observe(r, { subtree: true, childList: true, characterData: true });
  relabelAll();
  if (typeof document !== 'undefined') new MutationObserver(() => { version++; relabelAll(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
}

/** Als erster Lauscher auf window anmelden (vor Phaser und der Oberfläche). */
export function installKeymap(target = globalThis.window) {
  load();
  installPadMap();
  onPadChange(() => { version++; relabelAll(); updatePost(); });
  updatePost();
  if (!target?.addEventListener) return;
  target.addEventListener('keydown', onKey, true);
  target.addEventListener('keyup', onKey, true);
}

const NON_TEXT = /^(checkbox|radio|button|submit|reset|range|color|file|image)$/i;
/** Felder, in die getippt wird (E-Mail, Passwort, Koop-Code, Suche, Notizen …). */
export function isTypingTarget(t) {
  if (!t) return false;
  if (t.isContentEditable || t.tagName === 'TEXTAREA') return true;
  return t.tagName === 'INPUT' && !NON_TEXT.test(t.type ?? '');
}

/**
 * Tippen in Textfelder vor Phaser schützen: Phaser lauscht auf window (Bubble-Phase) und ruft für gefangene
 * Tasten (W/A/S/D, R/F, Pfeile …) preventDefault auf – dann landen die Buchstaben nicht im Feld.
 * Wir halten Tastenereignisse aus Textfeldern auf document an; die eigenen Lauscher des Feldes laufen vorher.
 */
export function installTextFieldGuard(doc = globalThis.document) {
  if (!doc?.addEventListener) return;
  const stop = (e) => { if (isTypingTarget(e.target)) e.stopPropagation(); };
  doc.addEventListener('keydown', stop, false);
  doc.addEventListener('keyup', stop, false);
  doc.addEventListener('keypress', stop, false);
}

/** Nur für Tests. */
export function _remapTable() { return remap; }
export function _reset() { binds = {}; labels = {}; rebuild(); }
