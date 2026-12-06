// Gemeinsame Fokuswahl für Tastatur und Gamepad. Keine Phaser-/Browser-Initialisierung: mit DOM-Doubles testbar.
export const MENU_CONTROLS = 'button, input:not([type=hidden]):not([type=file]), textarea, select, [role=button], a[href], summary';

export function menuScope(h) {
  return h.layer.querySelector('.pad-scope') ?? h.layer;
}

export function menuControls(h, { tabs = true } = {}) {
  return [...menuScope(h).querySelectorAll(MENU_CONTROLS)].filter((el) =>
    !el.disabled && el.getAttribute('aria-disabled') !== 'true' && el.offsetParent !== null &&
    !el.closest('[hidden], [inert]') && (tabs || !el.matches('[data-tab]')));
}

export function focusControl(h, el) {
  h.layer.querySelectorAll('.pad-sel').forEach((b) => b.classList.remove('pad-sel'));
  h.padSelEl = el ?? null;
  if (!el) return;
  el.classList.add('pad-sel');
  el.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  // Vorschau der Reiseziele auch ohne Maus anzeigen.
  el.onmouseenter?.();
}

export function isMenuField(el) {
  return /^(INPUT|TEXTAREA|SELECT)$/.test(el?.tagName ?? '');
}

/** Links/rechts ändern Zahlen, Regler und Auswahllisten; hoch/runter verlassen das Feld. */
export function adjustControl(el, dir) {
  if (el?.tagName === 'SELECT') {
    const options = [...el.options].filter((o) => !o.disabled);
    if (!options.length) return true;
    const i = options.indexOf(el.options[el.selectedIndex]);
    el.value = options[(i + dir + options.length) % options.length].value;
  } else if (el?.tagName === 'INPUT' && /^(number|range)$/.test(el.type)) {
    if (el.readOnly) return true;
    if (dir < 0) el.stepDown(); else el.stepUp();
  } else return false;
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
  return true;
}

/** Ein Schritt oder Bestätigen. Textfelder öffnen am Pad die vorhandene Bildschirmtastatur. */
export function navigateMenu(h, { prev, next, left, right, confirm } = {}, { tabs = true, openKeyboard } = {}) {
  const list = menuControls(h, { tabs });
  if (!list.length) return false;
  let i = list.indexOf(h.padSelEl);
  // Gespräche (Seb 2026-12-02): keine Vorauswahl. Der erste Druck am Gamepad zeigt erst eine Antwort an, wählt sie aber nicht.
  if (i < 0 && h.modal === 'dialogue') {
    if (!(prev || next || left || right || confirm)) return false;
    focusControl(h, list[prev || left ? list.length - 1 : 0]);
    h.sfx?.('ui_hover');
    return true;
  }
  if (i < 0) { i = 0; focusControl(h, list[i]); }
  if ((left || right) && adjustControl(list[i], left ? -1 : 1)) return true;
  if (prev || next || left || right) {
    i = (i + (prev || left ? -1 : 1) + list.length) % list.length;
    focusControl(h, list[i]);
    if (!openKeyboard) list[i].focus?.({ preventScroll: true });
    h.sfx?.('ui_hover');
    return true;
  }
  if (!confirm) return false;
  const el = list[i];
  if (isMenuField(el) && !/^(checkbox|radio|button|submit)$/.test(el.type)) {
    if (openKeyboard && el.tagName !== 'SELECT' && !/^(number|range)$/.test(el.type)) openKeyboard(el);
    else if (!openKeyboard) el.focus();
  } else el.click();
  return true;
}

/** Sichtbare Scrollfläche, bevorzugt diejenige mit dem gewählten Eintrag. */
export function menuScroller(layer, selected = null) {
  if (!layer) return null;
  const all = [layer, ...layer.querySelectorAll('*')].filter((el) => {
    if (el.hidden || el.offsetParent === null || el.scrollHeight <= el.clientHeight + 2) return false;
    return /^(auto|scroll)$/.test(getComputedStyle(el).overflowY);
  });
  return all.findLast((el) => el.contains(selected)) ?? all.sort((a, b) => b.clientHeight - a.clientHeight)[0] ?? null;
}

export function scrollMenu(h, dir) {
  const el = menuScroller(menuScope(h), h.padSelEl);
  if (!el) return false;
  el.scrollTop += dir * Math.max(40, el.clientHeight * 0.8);
  return true;
}

/** Nur neue Navigation abfangen; vorhandene Buchstaben-/Ziffernkürzel bleiben beim Fenster. */
export function menuFocusKey(h, e) {
  if (e.ctrlKey || e.metaKey || e.altKey || isMenuField(e.target)) return false;
  const k = e.key?.toLowerCase();
  if (e.shiftKey && (k === 'arrowup' || k === 'arrowdown')) return scrollMenu(h, k === 'arrowup' ? -1 : 1);
  if (k === 'pageup' || k === 'pagedown') return scrollMenu(h, k === 'pageup' ? -1 : 1);
  // Tab schließt das Notizbuch bereits; ←/→ bleiben dessen Unterreitern vorbehalten.
  if (h.modal === 'notebook' && (k === 'tab' || k === 'arrowleft' || k === 'arrowright')) return false;
  // Gespräche (Seb 2026-12-02): Antworten nur per Ziffer oder Mausklick, nicht per Pfeil + Enter/Leertaste (Gamepad bleibt, MenuPad.js)
  if (h.modal === 'dialogue') return false;
  const prev = k === 'arrowup' || (h.isHalf === 1 && k === 'w') || (k === 'tab' && e.shiftKey);
  const next = k === 'arrowdown' || (h.isHalf === 1 && k === 's') || (k === 'tab' && !e.shiftKey);
  const confirm = k === 'enter' || k === ' ' || (e.code === 'Enter' && k === 'e');
  if (!prev && !next && !confirm && k !== 'arrowleft' && k !== 'arrowright') return false;
  if (e.repeat && confirm) return true;
  return navigateMenu(h, { prev, next, left: k === 'arrowleft', right: k === 'arrowright', confirm });
}

/** Gemeinsame Fenster haben Vorrang, im Splitscreen ausschließlich die eigene Hälfte. */
export function menuOwner(ui, owner) {
  return ui.modal ? ui : ui.halves?.[owner]?.modal ? ui.halves[owner] : null;
}

/** Beim Neuzeichnen dieselbe Aktion erhalten, niemals einen veralteten DOM-Knoten anklicken. */
export function menuFocusToken(h) {
  const el = h.padSelEl;
  if (!el || !h.layer.contains(el)) return null;
  const data = Object.entries(el.dataset ?? {}).sort(([a], [b]) => a.localeCompare(b));
  return { modal: h.modal, tab: h.tab, tag: el.tagName, data: JSON.stringify(data) };
}

export function restoreMenuFocus(h, token) {
  const list = menuControls(h);
  const same = token?.modal === h.modal && token?.tab === h.tab;
  const el = same && list.find((b) => b.tagName === token.tag && JSON.stringify(Object.entries(b.dataset ?? {}).sort(([a], [b]) => a.localeCompare(b))) === token.data);
  // Neue-Spieler-Prüfung 06.12.: Einführung und Zwischenszene stehen auf „Weiter“, nicht auf dem ersten Knopf „Überspringen“
  // (bisher übersprang der erste Druck auf A die ganze Einführung; am Knopf „Weiter“ steht A)
  const primary = ['message', 'ending', 'abspann', 'zwischenszene', 'introtour'].includes(h.modal)
    && list.find((b) => b.classList.contains('primary') || b.dataset?.act === 'weiter');
  focusControl(h, el || primary || list[0]);
}

/** Beim Online-Gast nur sein eigenes Fenster betrachten, nie die linke Hälfte. */
export function guestMenuLayer(root) {
  const shared = root.querySelector(':scope > .layer');
  if (shared?.querySelector('.panel')) return shared;
  const half = root.querySelector('.half-2 .layer');
  return half?.querySelector('.panel') ? half : null;
}

/** Editierbare Spielfelder des Gastes; Kontodaten und Host-Optionen gehören nicht dazu. */
export function guestMenuField(el) {
  return !!el?.matches('input[type=search], .pname-input, .hg-kapital');
}
