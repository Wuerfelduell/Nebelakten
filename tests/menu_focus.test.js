import test from 'node:test';
import assert from 'node:assert/strict';
import { menuControls, navigateMenu, menuFocusKey, menuOwner, focusControl, menuFocusToken, restoreMenuFocus, scrollMenu, guestMenuField } from '../src/ui/MenuFocus.js';
import { menuPadStep } from '../src/ui/MenuPad.js';
import { readPads, padEdges } from '../src/ui/PadInput.js';
import { menuPadCommand, translateGuestKey } from '../src/net/keys.js';
import { Ui } from '../src/ui/Ui.js';
import { OnlineHost } from '../src/net/Online.js';

// Kleine DOM-Doubles: Fokus-/Eingabelogik läuft ohne Browser und ohne Phaser.
function control(id, opts = {}) {
  const classes = new Set(opts.classes ?? []);
  return {
    tagName: 'BUTTON', dataset: { act: id }, offsetParent: {}, clientHeight: 0, scrollHeight: 0, clicks: 0, scrolls: 0, events: [], ...opts,
    classList: { add: (x) => classes.add(x), remove: (x) => classes.delete(x), contains: (x) => classes.has(x) },
    getAttribute(name) { return name === 'aria-disabled' ? this.ariaDisabled : null; },
    closest() { return this.hidden ? {} : null; },
    matches(selector) {
      if (selector === '[data-tab]') return 'tab' in this.dataset;
      if (selector.includes('input[type=search]')) return this.tagName === 'INPUT' && (this.type === 'search' || classes.has('pname-input') || classes.has('hg-kapital'));
      return false;
    },
    scrollIntoView() { this.scrolls++; },
    click() { this.clicks++; this.onclick?.(); },
    focus() { this.focused = true; },
    dispatchEvent(e) { this.events.push(e.type); },
  };
}
function windowUi(items, modal = 'storage') {
  const layer = {
    items, scope: null,
    querySelector(s) { return s === '.pad-scope' ? this.scope : null; },
    querySelectorAll(s) { return s === '.pad-sel' ? this.items.filter((x) => x.classList.contains('pad-sel')) : this.items; },
    contains(el) { return this.items.includes(el); },
  };
  return { layer, modal, onKey(e) { this.lastKey = e.key; } };
}

test('Fokus überspringt deaktivierte, ausgeblendete und inerte Elemente; Tab-Reiter bleiben erreichbar', () => {
  const a = control('a'), b = control('b'), tab = control('tab', { dataset: { tab: 'items' } });
  const h = windowUi([a, control('off', { disabled: true }), control('hidden', { offsetParent: null }), control('hidden-parent', { hidden: true }), control('aria', { ariaDisabled: 'true' }), tab, b]);
  assert.deepEqual(menuControls(h), [a, tab, b]);
  assert.deepEqual(menuControls(h, { tabs: false }), [a, b]);
  focusControl(h, a);
  navigateMenu(h, { prev: true });
  assert.equal(h.padSelEl, b);
  navigateMenu(h, { next: true });
  assert.equal(h.padSelEl, a);
  assert.equal(b.classList.contains('pad-sel'), false);
  navigateMenu(h, { confirm: true });
  assert.equal(a.clicks, 1);
  assert.ok(a.scrolls > 0);
});

test('Unterdialog hält den Fokus innerhalb seiner pad-scope', () => {
  const behind = control('buy'), confirm = control('sellgo'), back = control('sellback');
  const h = windowUi([behind, confirm, back]);
  h.layer.scope = windowUi([confirm, back]).layer;
  h.padSelEl = behind;
  navigateMenu(h, { confirm: true });
  assert.equal(confirm.clicks, 1);
  assert.equal(behind.clicks, 0);
  navigateMenu(h, { prev: true });
  assert.equal(h.padSelEl, back);
});

test('Klickbare Person, Textfeld und Kapitalfeld sind per Gamepad erreichbar', () => {
  const person = control('person', { tagName: 'LI' });
  const field = control('name', { tagName: 'INPUT', type: 'text' });
  const amount = control('capital', { tagName: 'INPUT', type: 'number', value: 100, stepUp() { this.value = Math.min(200, this.value + 100); }, stepDown() { this.value = Math.max(0, this.value - 100); } });
  const h = windowUi([person, field, amount]);
  let keyboard = null;
  const opts = { openKeyboard: (el) => { keyboard = el; } };
  navigateMenu(h, { confirm: true }, opts);
  assert.equal(person.clicks, 1);
  navigateMenu(h, { next: true }, opts);
  navigateMenu(h, { confirm: true }, opts);
  assert.equal(keyboard, field);
  navigateMenu(h, { next: true }, opts);
  navigateMenu(h, { right: true }, opts);
  navigateMenu(h, { right: true }, opts);
  assert.equal(amount.value, 200);
  assert.deepEqual(amount.events, ['input', 'change', 'input', 'change']);
  navigateMenu(h, { prev: true }, opts);
  assert.equal(h.padSelEl, field);
});

test('Tastatur bestätigt genau einmal, lässt Texte und bestehende Kürzel unangetastet', () => {
  const a = control('a'), b = control('b');
  const h = windowUi([a, b]);
  focusControl(h, a);
  assert.equal(menuFocusKey(h, { key: 'ArrowDown' }), true);
  assert.equal(h.padSelEl, b);
  menuFocusKey(h, { key: 'Enter' });
  menuFocusKey(h, { key: 'Enter', repeat: true });
  assert.equal(b.clicks, 1);
  for (const key of ['e', '1', 'Escape', 'g']) assert.equal(menuFocusKey(h, { key }), false);
  assert.equal(menuFocusKey(h, { key: 'Enter', target: { tagName: 'TEXTAREA' } }), false);
  assert.equal(menuFocusKey(h, { key: 'Enter', ctrlKey: true }), false);
  h.modal = 'notebook';
  for (const key of ['Tab', 'ArrowLeft', 'ArrowRight', 'a']) assert.equal(menuFocusKey(h, { key }), false);
});

test('Spieler 1 navigiert links mit W/S, Spieler 2 bestätigt mit seinem übersetzten Enter', () => {
  const h = windowUi([control('a'), control('b')]);
  h.isHalf = 1;
  focusControl(h, h.layer.items[0]);
  menuFocusKey(h, { key: 's', code: 'KeyS' });
  assert.equal(h.padSelEl, h.layer.items[1]);
  h.isHalf = 2;
  assert.equal(menuFocusKey(h, { key: 'e', code: 'Enter' }), true);
  assert.equal(h.layer.items[1].clicks, 1);
});

test('Neuaufbau erhält die Aktion anhand ihrer Daten und aktiviert keine alten Knoten', () => {
  const old = control('store', { dataset: { store: 'lampenoel' } });
  const h = windowUi([control('back'), old]);
  focusControl(h, old);
  const token = menuFocusToken(h);
  const fresh = control('store', { dataset: { store: 'lampenoel' } });
  h.layer.items = [fresh, control('back')];
  restoreMenuFocus(h, token);
  assert.equal(h.padSelEl, fresh);
  navigateMenu(h, { confirm: true });
  assert.equal(old.clicks, 0);
  assert.equal(fresh.clicks, 1);
  h.modal = 'message';
  const primary = control('ok', { classes: ['primary'] });
  h.layer.items = [control('back'), primary];
  restoreMenuFocus(h, token);
  assert.equal(h.padSelEl, primary);
});

test('Scrollen erfasst auch das Fenster selbst und bevorzugt die gewählte Liste', (t) => {
  const old = globalThis.getComputedStyle;
  globalThis.getComputedStyle = (el) => ({ overflowY: el.overflowY ?? 'auto' });
  t.after(() => { if (old) globalThis.getComputedStyle = old; else delete globalThis.getComputedStyle; });
  const a = control('a');
  const h = windowUi([a]);
  Object.assign(h.layer, { clientHeight: 100, scrollHeight: 300, scrollTop: 0, offsetParent: {} });
  assert.equal(scrollMenu(h, 1), true);
  assert.equal(h.layer.scrollTop, 80);
  assert.equal(menuFocusKey(h, { key: 'ArrowUp', shiftKey: true }), true);
  assert.equal(h.layer.scrollTop, 0);
});

test('Menü-Gamepads wählen ausschließlich die eigene Hälfte, gemeinsame Menüs haben Vorrang', () => {
  const one = windowUi([control('one')]), two = windowUi([control('two')]);
  const ui = { modal: null, halves: { 1: one, 2: two } };
  assert.equal(menuOwner(ui, 1), one);
  assert.equal(menuOwner(ui, 2), two);
  const now = { lx: 0, ly: 0, rx: 0, ry: 0 };
  menuPadStep(ui, now, { a: true }, 0, 1);
  menuPadStep(ui, now, { a: true }, 0, 2);
  assert.equal(one.layer.items[0].clicks, 1);
  assert.equal(two.layer.items[0].clicks, 1);
  menuPadStep(ui, now, { b: true }, 0, 2);
  assert.equal(two.lastKey, 'Escape');
  assert.equal(one.lastKey, undefined);
  two.modal = null;
  assert.equal(menuOwner(ui, 2), null);
  ui.modal = 'message';
  assert.equal(menuOwner(ui, 2), ui);
});

test('Notizbuch: LB/RB wechseln Reiter, Kapitalfeld erhält links/rechts statt Reiterwechsel', () => {
  const h = windowUi([control('a')], 'notebook');
  h.notebookTabs = [{ id: 'items' }, { id: 'pfad' }]; h.tab = 'items';
  let clicked = null;
  const baseQuery = h.layer.querySelector.bind(h.layer);
  h.layer.querySelector = (s) => s.startsWith('[data-tab=') ? { click() { clicked = s; } } : baseQuery(s);
  const now = { lx: 0, ly: 0, rx: 0, ry: 0 };
  menuPadStep(h, now, { rb: true }, 0);
  assert.equal(clicked, '[data-tab="pfad"]');
  const amount = control('amount', { tagName: 'INPUT', type: 'number', value: 0, stepUp() { this.value++; } });
  h.padSelEl = amount;
  menuPadStep(h, now, { right: true }, 0);
  assert.equal(amount.value, 1);
  assert.equal(h.lastKey, undefined);
});

test('Abspann ohne Buttons nimmt A weiterhin als Weiter', () => {
  const ui = windowUi([], 'abspann');
  menuPadStep(ui, { lx: 0, ly: 0, rx: 0, ry: 0 }, { a: true }, 0);
  assert.equal(ui.lastKey, 'Enter');
});

test('Gamepad-Zustände und Haltewiederholung bleiben pro Spieler getrennt', () => {
  const old = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const pads = [0, 1].map((index) => ({ index, axes: [0, 0], buttons: [{ pressed: index === 1 }] }));
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { getGamepads: () => pads } });
  try {
    assert.equal(readPads([0]).a, false);
    assert.equal(readPads([1]).a, true);
    assert.equal(readPads([]), null);
    const one = padEdges({}), two = padEdges({});
    assert.deepEqual(one({ down: true }, 0), { down: true });
    assert.deepEqual(two({ down: true }, 0), { down: true });
    assert.deepEqual(one({ down: true }, 379), {});
    assert.deepEqual(one({ down: true }, 380), { down: true });
    assert.deepEqual(one({ down: true }, 509), {});
    assert.deepEqual(one({ down: true }, 510), { down: true });
    assert.deepEqual(padEdges({ a: true })({ a: true }, 0), {});
  } finally { if (old) Object.defineProperty(globalThis, 'navigator', old); else delete globalThis.navigator; }
});

test('Online-Gast: Buchstaben gehen im Splitscreen an Spieler 2, nicht an den Host', () => {
  let one = null, two = null;
  const ui = { modal: null, halves: { 1: { modal: 'notebook', onKey: (e) => { one = e.key; } }, 2: { modal: 'notebook', onKey: (e) => { two = e.key; } } } };
  Ui.prototype.onKey.call(ui, { key: 'g', code: 'KeyG', fromGuest: true });
  assert.equal(one, null);
  assert.equal(two, 'g');
  for (const [code, command] of [['PadA', 'a'], ['PadRB', 'rb'], ['PadLB', 'lb'], ['PadY', 'y'], ['PadStart', 'b']]) assert.equal(menuPadCommand(code), command);
  assert.equal(menuPadCommand('KeyE'), null);
  assert.deepEqual(translateGuestKey({ place: 'combat' }, 'PadY', true), [{ act: 'combatPad', button: 3 }]);
  assert.equal(guestMenuField(control('search', { tagName: 'INPUT', type: 'search' })), true);
  assert.equal(guestMenuField(control('account', { tagName: 'INPUT', type: 'password' })), false);
});


test('Spieler 1 kann im Splitscreen mit Leertaste bestätigen, E behält seine Fensterfunktion', () => {
  const h = windowUi([control('store')]); h.isHalf = 1;
  assert.equal(menuFocusKey(h, { key: ' ', code: 'Space' }), true);
  assert.equal(h.layer.items[0].clicks, 1);
  assert.equal(menuFocusKey(h, { key: 'e', code: 'KeyE' }), false);
});

test('Kampfmenü: links/rechts wählen und Enter bestätigen; fremder Koop-Zug bleibt gesperrt', () => {
  const h = windowUi([]);
  h.combatScene = { phase: 'menu', combat: { duo: true, actor: 1 } };
  h.combatMenuOpen = { sub: 'main' };
  let moved = 0, picked = 0;
  h.combatPadMove = (d) => { moved += d; }; h.combatPadPick = () => { picked++; };
  const event = { preventDefault() {}, stopPropagation() {} };
  Ui.prototype.onCombatKey.call(h, event, 'arrowright');
  Ui.prototype.onCombatKey.call(h, event, 'enter');
  assert.equal(moved, 1); assert.equal(picked, 1);
  h.onlineP2 = true; h.combatScene.combat.actor = 2;
  Ui.prototype.onCombatKey.call(h, event, 'arrowright');
  Ui.prototype.onCombatKey.call(h, event, 'enter');
  assert.equal(moved, 1); assert.equal(picked, 1);
  Ui.prototype.onCombatKey.call(h, { ...event, fromGuest: true }, 'enter');
  assert.equal(picked, 2);
  h.combatScene.combat.actor = 1;
  Ui.prototype.onCombatKey.call(h, { ...event, fromGuest: true }, 'enter');
  assert.equal(picked, 2);
});


test('Zurück schließt zuerst die Kampferklärung und lässt das Kampfmenü stehen', () => {
  const h = windowUi([]);
  h.combatScene = { phase: 'menu' }; h.combatMenuOpen = { sub: 'skills' };
  h.layer.querySelector = (s) => s === '.cb-legend:not(.hidden)' ? {} : null;
  let closed = false;
  h.combatLegend = (show) => { closed = show === false; };
  Ui.prototype.onCombatKey.call(h, { preventDefault() {}, stopPropagation() {} }, 'escape');
  assert.equal(closed, true);
  assert.equal(h.combatMenuOpen.sub, 'skills');
});


test('Online-Menü: wiederholte Richtung bleibt mit der Sperre gegen doppelte Nachrichten bedienbar', () => {
  const h = windowUi([control('a'), control('b'), control('c')]);
  focusControl(h, h.layer.items[0]);
  const host = new OnlineHost({ ui: h });
  const scope = host.inputScope();
  const key = (down) => host.guestKey('PadDown', down, undefined, scope);
  key(true); assert.equal(h.padSelEl, h.layer.items[1]);
  key(true); assert.equal(h.padSelEl, h.layer.items[1]); // Duplikat
  key(false); key(true); assert.equal(h.padSelEl, h.layer.items[2]); // neue Wiederholung
});

test('Online-Felder: Revision und eigene Fensterhälfte müssen vor Änderungen stimmen', () => {
  const own = control('name', { tagName: 'INPUT', type: 'text', classes: ['pname-input'], maxLength: 12, value: '' });
  const other = control('search', { tagName: 'INPUT', type: 'search', value: '' });
  const ui = { root: { children: [own, other] }, halves: { 2: windowUi([own]) } };
  const host = new OnlineHost({ ui });
  host.lastUi = { rev: 3, html: ui.root.innerHTML, cls: ui.root.className };
  const input = (data) => host.guestInput(data);
  input({ path: [0], value: 'Ada', rev: 2 }); assert.equal(own.value, '');
  input({ path: [1], value: 'Host', rev: 3 }); assert.equal(other.value, '');
  input({ path: [0], value: 'Ada', rev: 3 }); assert.equal(own.value, 'Ada');
  assert.deepEqual(own.events, ['input']);
});

test('Gespräch: keine Vorauswahl, Tastatur wählt nur per Ziffer, Gamepad zeigt erst an und wählt dann', () => {
  const a = control('a'), b = control('b');
  const h = windowUi([a, b], 'dialogue');
  // Tastatur: Pfeile, Enter und Leertaste lassen Gespräche in Ruhe (Ziffern und E bei nur einer Antwort regelt Ui.js)
  for (const key of ['ArrowDown', 'ArrowUp', 'Enter', ' ']) assert.equal(menuFocusKey(h, { key }), false);
  assert.equal(h.padSelEl, undefined);
  // Gamepad: A ohne Auswahl wählt nichts, zeigt nur die erste Antwort
  assert.equal(navigateMenu(h, {}), false);
  assert.equal(navigateMenu(h, { confirm: true }), true);
  assert.equal(h.padSelEl, a);
  assert.equal(a.clicks, 0);
  navigateMenu(h, { next: true });
  navigateMenu(h, { confirm: true });
  assert.equal(b.clicks, 1);
  // ↑ ohne Auswahl beginnt unten
  const c = control('c'), d = control('d');
  const g = windowUi([c, d], 'dialogue');
  navigateMenu(g, { prev: true });
  assert.equal(g.padSelEl, d);
});

test('Einführung und Zwischenszene: Vorauswahl ist „Weiter“, nicht der erste Knopf „Überspringen“ (Neue-Spieler-Prüfung 06.12.)', () => {
  const now = { lx: 0, ly: 0, rx: 0, ry: 0 };
  const faelle = {
    introtour: () => [control('it-skip'), control('it-next', { classes: ['next', 'primary'] })],
    zwischenszene: () => [control('skip'), control('weiter')],
    abspann: () => [control('skip'), control('weiter', { classes: ['primary'] })],
  };
  for (const [modal, knoepfe] of Object.entries(faelle)) {
    const [skip, weiter] = knoepfe();
    const h = windowUi([skip, weiter], modal);
    restoreMenuFocus(h, null); // wie Ui.open
    assert.equal(h.padSelEl, weiter, modal);
    menuPadStep(h, now, { a: true }, 0);
    assert.equal(skip.clicks, 0, `${modal}: nicht übersprungen`);
    assert.equal(weiter.clicks, 1, `${modal}: weiter`);
  }
});
