/**
 * Freie Gamepad-Belegung (Optionen → Tastenbelegung, Teil „Gamepad“) für Spieler 1 und Spieler 2.
 *
 * Das Spiel ist auf Knopf-Paare gebaut: A = Aktion/Takt, B = Geistsicht/Parieren, X = Welt-Fähigkeit/Ausweichen,
 * Y = Inventar, LB/RB = Fähigkeit bzw. Ziel wählen, Select = Ausrüstungs-Set. Belegt wird darum je Spieler eine
 * „Rolle“ (Standardknopf) auf einen echten Knopf. Wie bei der Tastatur (Keymap.js) übersetzt diese Schicht nur ganz
 * vorne: Welt (WorldScene), Kampf (CombatScene) und Laternennacht (HalbgottRitual) fragen den gedrückten Knopf über
 * padTranslate() bzw. padHeld() ab und sehen danach wieder den Standardknopf. Der alte Knopf ist dann frei.
 *
 * Fest bleiben: Start (Menü) und Steuerkreuz/Sticks (laufen, wählen). Menüs, Notizbuch, Bildschirmtastatur und
 * Fotomodus (MenuPad.js, Fotomodus.js) bleiben auf der Standardbelegung: A bestätigt, B geht zurück. Der Online-Gast
 * spielt mit der Standardbelegung (sein Gamepad wird beim Host ausgewertet).
 *
 * Hinweise: `<span class="key" data-pad="A">` (data-pp="2" für Spieler 2) werden in Keymap.js umgeschrieben, Sätze wie
 * „Gamepad: X weicht aus.“ oder „R/A halten“ über padSentences() (nach der Übersetzung, also auch auf Englisch).
 */

import { PAD_SYMBOLE, erkenneSatz } from './PadSymbole.js';
import { getLang } from './I18n.js';

const SYMBOL_KEY = 'nebelakten-knopfsymbole';
let auswahl = 'auto';
let browserSatz = 'xbox';
let steamSatz = null;
export const symbolWahl = () => auswahl;
export const aktiverSatz = () => auswahl === 'auto' ? steamSatz ?? browserSatz : auswahl;

export function waehleSatz(wert) {
  if (wert === auswahl || !(wert === 'auto' || Object.hasOwn(PAD_SYMBOLE, wert))) return;
  auswahl = wert;
  try { localStorage.setItem(SYMBOL_KEY, wert); } catch { /* privates Fenster */ }
  meldeAnzeige();
}

export function padGeraet(id, steam = null) {
  const vorher = aktiverSatz();
  browserSatz = erkenneSatz(id);
  steamSatz = Object.hasOwn(PAD_SYMBOLE, steam) ? steam : null;
  if (vorher !== aktiverSatz()) meldeAnzeige();
}

const STORE_KEY = 'nebelakten-gamepad';

/** Knopfnamen (Standard-Gamepad-Layout der Browser). */
export const PAD_NAMES = PAD_SYMBOLE.xbox;
/** Knöpfe, die eine Rolle bekommen können (Start und Steuerkreuz bleiben fest). */
export const PAD_BINDABLE = [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11];
export const isFixedPad = (i) => !PAD_BINDABLE.includes(i);

/** Rollen = Standardknöpfe des Spiels, mit dem, was sie in Welt und Kampf tun. */
export const PAD_ROLES = [
  { btn: 0, label: 'Aktion / Takt', sub: 'untersuchen, sprechen, im Kampf Takt und Einsetzen, Laternennacht nachfüllen' },
  { btn: 1, label: 'Geistsicht / Parieren', sub: 'im Kampfmenü zurück, Laternennacht Sonnenaufgang' },
  { btn: 2, label: 'Welt-Fähigkeit / Ausweichen', sub: 'gewählte Fähigkeit der Schnellleiste einsetzen' },
  { btn: 3, label: 'Inventar' },
  { btn: 4, label: 'Fähigkeit / Ziel zurück', sub: 'Schnellleiste nach links, im Kampf voriges Ziel' },
  { btn: 5, label: 'Fähigkeit / Ziel vor', sub: 'Schnellleiste nach rechts, im Kampf nächstes Ziel' },
  { btn: 8, label: 'Ausrüstungs-Set wechseln' },
];
const ROLE_BTNS = PAD_ROLES.map((r) => r.btn);

let binds = { 1: {}, 2: {} }; // Spieler → { Standardknopf: echter Knopf } (nur abweichende)
let version = 0;
const listeners = new Set();
let capture = null;

function clean() {
  for (const p of [1, 2]) {
    const m = binds[p] && typeof binds[p] === 'object' ? binds[p] : {};
    binds[p] = {};
    for (const [k, v] of Object.entries(m)) {
      const role = Number(k);
      if (ROLE_BTNS.includes(role) && PAD_BINDABLE.includes(v) && v !== role) binds[p][role] = v;
    }
  }
}

function load() {
  try {
    const d = JSON.parse(localStorage.getItem(STORE_KEY) ?? 'null');
    if (d && typeof d === 'object') binds = { 1: d[1] ?? {}, 2: d[2] ?? {} };
  } catch { /* kein Speicher */ }
  clean();
}

function save() {
  try {
    if (hasCustomPad()) localStorage.setItem(STORE_KEY, JSON.stringify(binds));
    else localStorage.removeItem(STORE_KEY);
  } catch { /* privat/kein Speicher */ }
}

function meldeAnzeige() { version++; listeners.forEach((fn) => fn()); }
function changed() { save(); meldeAnzeige(); }

/** Echter Knopf, der jetzt die Rolle (Standardknopf) von Spieler p auslöst. */
export function padBindingOf(p, role) {
  return binds[p === 2 ? 2 : 1][role] ?? role;
}

/** Ist für einen (oder irgendeinen) Spieler etwas umbelegt? */
export function hasCustomPad(p = 0) {
  return (p ? [p] : [1, 2]).some((n) => Object.keys(binds[n]).length > 0);
}

/**
 * Rolle von Spieler p auf Knopf btn legen. Liegt dort schon eine andere Rolle, tauschen beide ({ swapped: Rolle }).
 * Start und Steuerkreuz werden abgelehnt ({ fixed: true }).
 */
export function setPadBinding(p, role, btn) {
  const pl = p === 2 ? 2 : 1;
  if (!ROLE_BTNS.includes(role)) return { ok: false };
  if (isFixedPad(btn)) return { ok: false, fixed: true };
  const old = padBindingOf(pl, role);
  if (old === btn) return { ok: true };
  const other = PAD_ROLES.find((r) => r.btn !== role && padBindingOf(pl, r.btn) === btn) ?? null;
  if (other) { if (old === other.btn) delete binds[pl][other.btn]; else binds[pl][other.btn] = old; }
  if (btn === role) delete binds[pl][role]; else binds[pl][role] = btn;
  changed();
  return { ok: true, swapped: other };
}

/** Gamepad eines Spielers (oder beider, p = 0) auf Standard. */
export function resetPad(p = 0) {
  for (const n of p ? [p] : [1, 2]) binds[n] = {};
  changed();
}

/** Rollen von Spieler p, die sich einen Knopf teilen (nach setPadBinding nie, z. B. nach Handbearbeitung). */
export function padConflicts(p) {
  const by = {};
  for (const r of PAD_ROLES) (by[padBindingOf(p, r.btn)] ??= []).push(r.btn);
  return Object.values(by).filter((l) => l.length > 1).flat();
}

/**
 * Gedrückter echter Knopf → Standardknopf, den das Spiel erwartet. -1 = Knopf ist frei (seine Rolle liegt woanders).
 * Feste Knöpfe (Start, Steuerkreuz) kommen unverändert zurück.
 */
export function padTranslate(p, idx) {
  if (!PAD_BINDABLE.includes(idx)) return idx;
  const pl = p === 2 ? 2 : 1;
  if (!Object.keys(binds[pl]).length) return idx;
  const role = PAD_ROLES.find((r) => padBindingOf(pl, r.btn) === idx);
  if (role) return role.btn;
  return ROLE_BTNS.includes(idx) ? -1 : idx; // alter Knopf einer verlegten Rolle ist frei; LT/RT/L3/R3 ohne Rolle bleiben
}

/** Wird die Rolle (Standardknopf) von Spieler p auf diesem Gamepad gerade gehalten? (Phaser- oder Browser-Gamepad) */
export function padHeld(pad, p, role) {
  return !!pad?.buttons?.[padBindingOf(p, role)]?.pressed;
}

/** Anzeigename des Knopfs, der jetzt die Rolle (Name wie „A“ oder Nummer) von Spieler p auslöst. */
export function padLabel(p, role) {
  const r = typeof role === 'number' ? role : PAD_NAMES.indexOf(role);
  if (r < 0) return String(role);
  return knopfName(p === 0 ? r : padBindingOf(p, r));
}

/** Physischer Knopf, etwa in Menüs und auf der Bildschirmtastatur. */
export function knopfName(index) {
  const satz = aktiverSatz();
  if (satz === 'deck' && getLang() === 'en' && (index === 8 || index === 9)) return index === 8 ? 'View' : 'Menu';
  return PAD_SYMBOLE[satz][index] ?? `#${index}`;
}

export function onPadChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }
export const padVersion = () => version;

// --- Belegen in den Optionen ------------------------------------------------------------------------------------

/** Nächsten Gamepad-Knopf an fn geben (MenuPad.js ruft padCaptureInput). fn(null) = abgebrochen. */
export function capturePad(fn) { capture = fn; }
export function cancelPadCapture() { capture = null; }
export function abortPadCapture() { const fn = capture; capture = null; fn?.(null); }
export const isPadCapturing = () => !!capture;

/** MenuPad: frisch gedrückte Knöpfe (Namen aus readPads). Start bricht ab, ein belegbarer Knopf wird genommen. */
export function padCaptureInput(fresh) {
  if (!capture) return false;
  if (fresh.start) { abortPadCapture(); return true; }
  const names = { a: 0, b: 1, x: 2, y: 3, lb: 4, rb: 5, lt: 6, rt: 7, back: 8, ls: 10, rs: 11 };
  for (const [n, i] of Object.entries(names)) {
    if (!fresh[n]) continue;
    const fn = capture;
    capture = null;
    fn(i);
    return true;
  }
  return true; // Richtungen usw. tun beim Warten nichts
}

// --- Knöpfe in Sätzen -------------------------------------------------------------------------------------------

const TOKENS = /(?<![\p{L}\d-])(A|B|X|Y|LB|RB|LT|RT|L3|R3|Select|Start)(?![\p{L}\d-])/gu;
const SKIP = /^(Gamepad|gamepad) (in Menüs|in menus|in the menus)/;
const P2_BEFORE = /(Spieler 2|Player 2|player 2|Enter \(|Enter oder E \()[^\n]*$/;

/**
 * Ersetzt in einem angezeigten Satz die Gamepad-Knöpfe durch die eigene Belegung:
 *  - in Abschnitten ab „Gamepad“ (bis Satzende), außer „Gamepad in Menüs …“ (Menüs bleiben fest),
 *  - „R/A halten“, „F/B“, „Enter/A“, „Ziffernblock 0/B“ (Laternennacht).
 * Spieler 2, wenn davor in der Zeile „Spieler 2“ steht oder der Knopf hinter „Enter (“ / „Ziffernblock 0/“ folgt.
 */
export function padSentences(s, kontext) {
  if ((aktiverSatz() === 'xbox' && !hasCustomPad()) || typeof s !== 'string' || s.length > 3000) return s;
  const map = (tok, p) => padLabel(p, tok);
  if (kontext) {
    // Menüknöpfe im selben Hinweis wie belegbare Weltaktionen bleiben physisch.
    const fest = kontext.padFest?.split(' ') ?? [];
    const spieler = Number(kontext.pp ?? 1);
    return s.replace(TOKENS, (t) => map(t, fest.includes(t) ? 0 : spieler));
  }
  // Ein Durchgang, damit ein schon ersetzter Knopf nicht noch einmal ersetzt wird
  return s.replace(/(Gamepad|gamepad)[^.\n]*|(?<=(?:^|[\s(„"])(\S{1,14})\/)(A|B)(?![\p{L}\d])/gu, (m, g, key, ab, off) => {
    if (g) {
      if (SKIP.test(m)) return m.replace(TOKENS, (t) => map(t, 0));
      const p = P2_BEFORE.test(s.slice(0, off)) ? 2 : 1;
      return m.replace(TOKENS, (t) => map(t, p));
    }
    return map(ab, /^(Enter|0)$/.test(key) ? 2 : 1); // „Enter/A“, „Ziffernblock 0/B“: Spieler 2
  });
}

/** Beim Start laden (main.js über installKeymap). */
export function installPadMap() {
  load();
  try {
    const wert = localStorage.getItem(SYMBOL_KEY);
    auswahl = Object.hasOwn(PAD_SYMBOLE, wert) ? wert : 'auto';
  } catch { /* kein Speicher */ }
}

/** Nur für Tests. */
export function _resetPad() { binds = { 1: {}, 2: {} }; capture = null; auswahl = 'auto'; browserSatz = 'xbox'; steamSatz = null; version++; }
