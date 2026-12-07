// Gamepad in Menüs und Fenstern (Seb 2026-11-29: alle neuen Menüs komplett mit Gamepad bedienbar, auch für Spieler 2).
//
// Eine einzige Schleife (requestAnimationFrame) liest die Gamepads nach ihrem Spieler getrennt.
// Gemeinsame Menüs bedienen beide, im Splitscreen jeder sein eigenes Fenster. Je nach offenem Fenster wird daraus:
//  - Haupt-/Pausenmenü: Steuerkreuz/Stick wählen (mit Wiederholung), A bestätigen, B zurück, Start bestätigen.
//    Textfelder (Konto, Freunde, Raumcode) sind dort mit auswählbar; A öffnet die Bildschirmtastatur (PadKeyboard.js).
//    Wartet die Tastenbelegung auf eine Taste, bricht B das Belegen ab; wartet sie auf einen Gamepad-Knopf, zählt der
//    nächste Knopf (Start bricht ab).
//  - Abspann, Zwischenszenen, Meldungen (Kapitelrückblick), Schlussbilder: A weiter, B überspringen/schließen, Stick blättert.
//  - Notizbuch (Lexikon, Bestiarium …): LB/RB Reiter, Steuerkreuz ←/→ Unterreiter, Stick/Steuerkreuz ↑/↓ blättern,
//    X Suche (Bildschirmtastatur), B oder Y schließen. Im Splitscreen gilt die eigene Hälfte.
//  - Alle übrigen Fenster (Gespräch, Laden, Lager, Reise …) und Knöpfe im Notizbuch: Steuerkreuz wählt, A drückt, B wie Esc.
//  - Geheimschrift: Steuerkreuz ←/→ dreht den Ring, ↑/↓ wählt ihn, A prüft, X überspringt, B zurück.
//  - Welt: Start öffnet das Pausenmenü.
// Kampf und Welt-Steuerung von Spieler 2 laufen weiter über Phaser (CombatScene/WorldScene), der Fotomodus liest das
// Gamepad selbst (Fotomodus.js), der Online-Gast schickt sein Gamepad zum Host (net/Online.js).
import { padAnzeige } from '../core/PadAnzeige.js';
import { titleKey } from './TitleMenu.js';
import { isCapturing, abortCapture } from '../core/Keymap.js';
import { isPadCapturing, padCaptureInput } from '../core/PadMap.js';
import { padKeyboardOpen, padKeyboardInput, openPadKeyboard } from './PadKeyboard.js';
import { menuScroller, navigateMenu, menuOwner, adjustControl } from './MenuFocus.js';
import { readPads, padEdges, padOwner } from './PadInput.js';

/** Tastendruck an die Oberfläche geben, als käme er von der Tastatur. */
function press(ui, key, code = key) {
  ui.padDriven = true;
  try {
    ui.onKey({ key, code, repeat: false, fromPad: true, target: null, preventDefault() {}, stopPropagation() {} });
  } finally { ui.padDriven = false; }
}

/** Größtes scrollbares Element in einer Fensterebene (Notizbuchseite, Rückblick, Abspann-Text). */
const scroller = menuScroller;

/** Stick (links oder rechts, analog) und Steuerkreuz ↑/↓ blättern. */
function scrollBy(layer, now, fresh, dt, useDpad = true) {
  const v = Math.abs(now.ry) > 0.25 ? now.ry : Math.abs(now.ly) > 0.25 ? now.ly : 0;
  const step = useDpad ? (fresh.down ? 1 : fresh.up ? -1 : 0) : 0;
  if (!v && !step) return;
  const el = scroller(layer);
  if (!el) return;
  if (v) el.scrollTop += v * 900 * dt;
  if (step) el.scrollTop += step * Math.max(40, el.clientHeight * 0.3);
}

/** Notizbuch: Reiter mit LB/RB wechseln (wie ein Klick auf den Reiter). */
function notebookTab(h, dir) {
  const tabs = h.notebookTabs ?? [];
  if (!tabs.length) return;
  const i = Math.max(0, tabs.findIndex((t) => t.id === h.tab));
  const n = tabs.length;
  const id = tabs[(i + dir + n) % n].id;
  h.layer.querySelector(`[data-tab="${id}"]`)?.click();
}

/** Suchfeld des offenen Notizbuchs (Lexikon, Bestiarium, Inventar-Filter, sonst die Suche über alle Reiter). */
function notebookSearch(h) {
  return h.layer.querySelector('.lex-search') ?? h.layer.querySelector('.beast-search') ?? h.layer.querySelector('.inv-search') ?? h.layer.querySelector('.nb-search');
}

/** Gemeinsame Fokuswahl, einschließlich Feldern und Personen im Notizbuch. */
function pickButtons(h, fresh, { lr = true, remote = false } = {}) {
  h.padDriven = true;
  try {
    return navigateMenu(h, { prev: fresh.up, next: fresh.down, left: lr && fresh.left, right: lr && fresh.right, confirm: fresh.a },
      { tabs: h.modal !== 'notebook', openKeyboard: remote ? () => {} : openPadKeyboard });
  } finally { h.padDriven = false; }
}

const MENU = new Set(['title', 'pause']);
const SIMPLE = new Set(['abspann', 'message', 'ending', 'zwischenszene', 'bossszene', 'introtour']);

/** Startet die Gamepad-Schleife für die Oberfläche (einmal, nur die ganze Oberfläche, keine Splitscreen-Hälfte). */
export function startMenuPad(ui) {
  if (ui.isHalf || ui.menuPadLoop || typeof navigator === 'undefined' || !navigator.getGamepads || typeof requestAnimationFrame === 'undefined') return;
  const anzeige = padAnzeige();
  const edgeByOwner = new Map();
  let prevT = 0;
  let padOn = false;
  const setPadOn = (on) => {
    if (on === padOn) return;
    padOn = on;
    document.documentElement.classList.toggle('pad-on', on); // Gamepad-Tastenhinweise (.pad-only) zeigen
  };
  addEventListener('gamepadconnected', () => setPadOn(true));
  addEventListener('gamepaddisconnected', () => setPadOn(!!readPads()));
  const tick = (t) => {
    ui.menuPadLoop = requestAnimationFrame(tick);
    const dt = Math.min(0.1, (t - (prevT || t)) / 1000);
    prevT = t;
    const now = readPads();
    setPadOn(!!now);
    const pads = now ? [...navigator.getGamepads()].filter((p) => p && p.connected !== false) : [];
    anzeige(pads, t);
    if (!now) { edgeByOwner.clear(); return; }
    const indices = pads.map((p) => p.index);
    const localKoop = !!ui.state?.hasP2?.() && !ui.onlineP2;
    for (const owner of [1, 2]) {
      const owned = indices.filter((i) => padOwner(i, indices, localKoop) === owner);
      const state = readPads(owned);
      if (!state) { edgeByOwner.delete(owner); continue; }
      if (!edgeByOwner.has(owner)) edgeByOwner.set(owner, padEdges(state));
      const fresh = edgeByOwner.get(owner)(state, t);
      try { menuPadStep(ui, state, fresh, dt, owner); } catch (e) { console.warn('Gamepad im Menü:', e); }
    }
  };
  ui.menuPadLoop = requestAnimationFrame(tick);
}

export function menuPadStep(ui, now, fresh, dt, owner = 1, remote = false) {
  if (ui.netGuest) return; // Online-Gast: Gamepad geht zum Host (net/Online.js)
  if (padKeyboardOpen()) { if (!remote) padKeyboardInput(now, fresh); return; }
  if (ui.foto || ui.modal === 'foto') return; // Fotomodus liest das Gamepad selbst
  if (ui.booting || ui.titleLeaving) return;
  if (ui.modal === 'pause' && ui.pauseGast && !remote) return;
  if (MENU.has(ui.modal)) {
    if (isPadCapturing()) { padCaptureInput(fresh); return; } // Gamepad-Belegung: nächster Knopf wird genommen, Start bricht ab
    if (isCapturing()) { if (fresh.b || fresh.start) abortCapture(); return; } // Tastenbelegung: B bricht das Warten ab
    const keys = { up: 'arrowup', down: 'arrowdown', left: 'arrowleft', right: 'arrowright', a: 'enter', start: 'enter', b: 'escape' };
    for (const [name, key] of Object.entries(keys)) {
      if (!fresh[name]) continue;
      ui.padDriven = true;
      try { titleKey(ui, key); } finally { ui.padDriven = false; }
    }
    // Rechte Seite (Erfolge, Statistik, Tastenliste …) mit dem rechten Stick blättern
    if (ui.titleView === 'bestiar' && (fresh.lb || fresh.rb)) titleKey(ui, fresh.rb ? '+' : '-'); // Bestiarium-Großansicht: Zoom
    if (Math.abs(now.rx) > 0.25 && ui.titleView === 'bestiar') ui.bestiarDetail?.({ dx: now.rx * 900 * dt });
    if (Math.abs(now.ry) > 0.25) { const side = ui.layer.querySelector('.pm-side, .tm-card'); if (side) side.scrollTop += now.ry * 900 * dt; }
    return;
  }
  const h = menuOwner(ui, owner);
  if (remote && ['notiz', 'notizen', 'testcode', 'testreise', 'testmarathon'].includes(h?.modal)) return;
  if (h?.modal === 'combat' || h?.combatScene) {
    const legend = h.layer.querySelector('.cb-legend:not(.hidden)');
    if (legend) scrollBy(legend, { ...now, ly: 0 }, {}, dt, false);
    return; // Kampfaktionen: CombatScene
  }
  if (!h) {
    // Welt: Start öffnet das Pausenmenü (wie Esc)
    if (fresh.start && ui.scene && !ui.combatScene && performance.now() >= (ui.blockedUntil ?? 0)) ui.openPause();
    return;
  }
  if (SIMPLE.has(h.modal)) {
    if (fresh.b) { press(h, 'Escape'); return; }
    if (fresh.start) { press(h, 'Enter'); return; }
    if (!pickButtons(h, fresh, { remote }) && fresh.a) press(h, 'Enter');
    scrollBy(h.layer, { ...now, ly: 0 }, {}, dt, false);
    return;
  }
  if (h.modal === 'notebook') {
    if (fresh.b || fresh.y) { press(h, 'Escape'); return; }
    if (fresh.lb || fresh.rb) { notebookTab(h, fresh.lb ? -1 : 1); return; }
    if ((fresh.left || fresh.right) && adjustControl(h.padSelEl, fresh.left ? -1 : 1)) return;
    if (fresh.left) press(h, 'ArrowLeft');
    else if (fresh.right) press(h, 'ArrowRight');
    if (fresh.x) { const s = notebookSearch(h); if (s && !remote) openPadKeyboard(s); return; }
    pickButtons(h, { up: fresh.up, down: fresh.down, a: fresh.a }, { lr: false, remote }); // Steuerkreuz ↑/↓ + A: Knöpfe (Gegenstände benutzen, Hinweise, Treffer)
    scrollBy(h.layer, now, fresh, dt, false); // Stick blättert
    return;
  }
  // Stadtkarte im Markiermodus: Stick/Steuerkreuz bewegen das Fadenkreuz, A setzt die Markierung, B bricht ab
  if (h.modal === 'travel' && h.markMode && !h.notizEdit) {
    if (fresh.b) { h.toggleMarkMode(false); return; }
    if (fresh.a) { h.padDriven = true; try { h.placeMarkAtCursor(); } finally { h.padDriven = false; } return; }
    const ax = (v) => (Math.abs(v) > 0.2 ? v : 0);
    let dx = ax(now.lx) * 160 * dt;
    let dy = ax(now.ly) * 160 * dt;
    if (!dx && !dy) { dx = fresh.left ? -8 : fresh.right ? 8 : 0; dy = fresh.up ? -8 : fresh.down ? 8 : 0; }
    if (dx || dy) h.moveMarkCursor(dx, dy);
    return;
  }
  // Geheimschrift (ui/ChiffreUi.js): Steuerkreuz/Stick ←/→ drehen, ↑/↓ Ring wählen, A prüfen, X überspringen, B zurück
  if (h.modal === 'chiffre') {
    const keys = { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown', a: 'Enter', x: 'u', b: 'Escape' };
    for (const [name, key] of Object.entries(keys)) if (fresh[name]) { press(h, key); return; }
    return;
  }
  // Alle übrigen Fenster: Knöpfe wählen und drücken, B wie Esc
  if (fresh.b) { press(h, 'Escape'); return; }
  pickButtons(h, fresh, { remote });
  scrollBy(h.layer, { ...now, ly: 0 }, {}, dt, false);
}

/** Gamepad hat die aktuelle Eingabe ausgelöst? (z. B. Dateiauswahl geht nur mit Maus/Tastatur) */
export const padDriven = (ui) => !!ui?.padDriven;
