import { KEY_ACTIONS, bindingOf, keyName, setBinding, resetBindings, conflicts, captureNextKey, cancelCapture as cancelKeyCapture, isCapturing as isKeyCapturing, hasCustomKeys } from '../core/Keymap.js';
import { PAD_ROLES, PAD_NAMES, padLabel, knopfName, symbolWahl, waehleSatz, aktiverSatz, padBindingOf, setPadBinding, resetPad, padConflicts, hasCustomPad, capturePad, cancelPadCapture, isPadCapturing } from '../core/PadMap.js';
import { getLang } from '../core/I18n.js';
import { SATZNAMEN } from '../core/PadSymbole.js';
import { esc } from './esc.js';

/**
 * Optionen → Tastenbelegung (Hauptmenü und Pausenmenü): jede Aktion von Spieler 1 und Spieler 2 antippen bzw. mit
 * Enter wählen, dann die neue Taste drücken. Belegte Tasten tauschen mit der anderen Aktion (Warnung), feste Tasten
 * (Esc, Tab, 1–9) werden abgelehnt. Alles wird sofort gespeichert (localStorage, gilt für alle Spielstände).
 * Darunter die Gamepad-Belegung je Spieler (core/PadMap.js): Rolle wählen, dann den neuen Knopf drücken (Start bricht
 * ab). Auch hier tauschen doppelt belegte Knöpfe mit Warnung; Start und Steuerkreuz bleiben fest.
 */

/** Wartet die Tastenbelegung auf eine Taste oder einen Gamepad-Knopf? */
export const isCapturing = () => isKeyCapturing() || isPadCapturing();
/** Warten auf Taste oder Knopf beenden (Fenster zu, andere Ansicht). */
export function cancelCapture() { cancelKeyCapture(); cancelPadCapture(); }

const en = () => getLang() === 'en';

/** Tasten, die außerhalb der belegbaren Aktionen noch eine Aufgabe haben (Hinweis beim Belegen). */
const SOFT = {
  Backspace: ['zurück in Menüs und Kampfmenü (Esc geht weiter)', 'back in menus and the combat menu (Esc still works)'],
  KeyN: ['„Neues Spiel“ im Hauptmenü', '“New game” in the main menu'],
};

/** Englische Rollennamen für Hinweise, die schon fertig übersetzt angezeigt werden (data-no-tr). */
const PAD_ROLE_EN = { 0: 'Action / beat', 1: 'Spirit Sight / parry', 2: 'World ability / dodge', 3: 'Inventory', 4: 'Ability / target back', 5: 'Ability / target next', 8: 'Switch gear set' };

/** Liste der Aktionen (rechte Seite) als Menüpunkte. */
export function keysListHtml(capturing = null) {
  const dup = new Set(conflicts());
  const rows = (p) => KEY_ACTIONS.filter((a) => a.p === p).map((a) => {
    const code = bindingOf(a.id);
    const wait = capturing === a.id;
    const changed = code !== a.code;
    return `<button class="tm-item tk-row${wait ? ' tk-wait' : ''}${dup.has(a.id) ? ' tk-dup' : ''}" data-act="bind" data-bind="${a.id}">
      <span class="tm-flame"></span><span class="tk-name"><span class="tm-label">${esc(a.label)}</span>${a.sub ? `<small class="tm-sub">${esc(a.sub)}</small>` : ''}</span>
      ${wait ? '<span class="tk-key tk-press">Taste drücken …</span>' : `<span class="key tk-key${changed ? ' tk-changed' : ''}" data-k="-" data-no-tr>${esc(keyName(code))}</span>`}</button>`;
  }).join('');
  const padRows = (p) => {
    const dup = new Set(padConflicts(p));
    return PAD_ROLES.map((r) => {
      const btn = padBindingOf(p, r.btn);
      const wait = capturing === `pad${p}:${r.btn}`;
      return `<button class="tm-item tk-row tk-pad${wait ? ' tk-wait' : ''}${dup.has(r.btn) ? ' tk-dup' : ''}" data-act="padbind" data-pbind="${p}:${r.btn}">
      <span class="tm-flame"></span><span class="tk-name"><span class="tm-label">${esc(r.label)}</span>${r.sub ? `<small class="tm-sub">${esc(r.sub)}</small>` : ''}</span>
      ${wait ? '<span class="tk-key tk-press">Knopf drücken …</span>' : `<span class="key tk-key${btn !== r.btn ? ' tk-changed' : ''}" data-pad="${PAD_NAMES[r.btn]}" data-pp="${p}" data-no-tr>${esc(padLabel(p, r.btn))}</span>`}</button>`;
    }).join('');
  };
  return `<div class="tk-list">
    <h4 class="tk-head">Spieler 1 · Ermittler</h4>${rows(1)}
    <h4 class="tk-head">Spieler 2 · Begleiter</h4>${rows(2)}
    <p class="pm-lead muted tm-small">Fest: <span class="key" data-k="-">Esc</span> Menü · <span class="key" data-k="-">Tab</span> Notizbuch · <span class="key" data-k="-">1</span>–<span class="key" data-k="-">9</span> Auswahl und Welt-Fähigkeiten (Spieler 2 Ziffernblock).</p>
    <h4 class="tk-head">Gamepad · Spieler 1</h4>${padRows(1)}
    <h4 class="tk-head">Gamepad · Spieler 2</h4>${padRows(2)}
    <p class="pm-lead muted tm-small">Gamepad fest: <span class="key" data-pad="Start" data-pad-fest>Start</span> Menü · Steuerkreuz und Sticks laufen und wählen. In Menüs und im Notizbuch: <span class="key" data-pad="A" data-pad-fest>A</span> bestätigen · <span class="key" data-pad="B" data-pad-fest>B</span> zurück. Allein steuert jedes Gamepad Spieler 1, zu zweit mit einem Gamepad gilt die Belegung von Spieler 2. Online spielt der Gast mit der Standardbelegung. Das Handy bleibt wie es ist.</p>
  </div>`;
}

/** Die Handwahl ist auch in der Steuerungsübersicht erreichbar. */
export function symbolItem(item) {
  const modus = symbolWahl() === 'auto' ? '<span>Automatisch</span> · ' : '';
  const aktiv = `<span class="key" data-pad-satz data-no-tr>${SATZNAMEN[aktiverSatz()]}</span>`;
  return item('padsymbole', 'Knopfsymbole', { sub: modus + aktiv, cls: 'no-touch' });
}

export function keysMenuHtml(item) {
  return `${symbolItem(item)}
    ${item('keyreset1', 'Spieler 1 zurücksetzen')}
    ${item('keyreset2', 'Spieler 2 zurücksetzen')}
    ${hasCustomPad() ? item('padreset', 'Gamepad zurücksetzen', { sub: 'Standardbelegung für beide Spieler' }) : ''}
    ${hasCustomKeys() || hasCustomPad() ? item('keyresetall', 'Alles zurücksetzen', { sub: 'Alle Tasten und Knöpfe wie am Anfang' }) : ''}
    ${item('back', 'Zurück', { cls: 'tm-back', attrs: 'data-back="options"' })}`;
}

/** Hinweiszeile über der Liste (Konflikte, Tausch, Speichern). Schon in der Sprache des Spiels, darum data-no-tr. */
export function keysNoticeHtml(notice) {
  const base = en() ? 'Choose an action, then press the new key or gamepad button. Saved immediately.' : 'Aktion wählen, dann die neue Taste oder den Gamepad-Knopf drücken. Wird sofort gespeichert.';
  return `<p class="tm-notice tk-notice${notice ? ' tk-warn' : ''}" data-no-tr>${esc(notice || base)}</p>`;
}

/**
 * Menüaktionen der Tastenbelegung. re(opts) zeigt die Ansicht neu ({ notice, capturing, focus, sel }).
 * Gibt true zurück, wenn die Aktion hierher gehörte.
 */
export function keysAct(ui, a, btn, re) {
  if (a === 'padsymbole') {
    const werte = ['auto', ...Object.keys(SATZNAMEN)];
    waehleSatz(werte[(werte.indexOf(symbolWahl()) + 1) % werte.length]);
    re({ focus: a });
    return true;
  }
  if (a === 'bind') {
    const id = btn.dataset.bind;
    const act = KEY_ACTIONS.find((x) => x.id === id);
    if (!act) return true;
    cancelPadCapture();
    const sel = [...ui.layer.querySelectorAll('.tm-item')].indexOf(btn);
    const prompt = en() ? `Press the new key for “${act.label}” (Player ${act.p}). Esc cancels.` : `Neue Taste für „${act.label}“ (Spieler ${act.p}) drücken. Esc bricht ab.`;
    re({ capturing: id, sel, notice: prompt });
    captureNextKey((k) => {
      if (!k) { re({ sel, notice: en() ? 'Cancelled, nothing changed.' : 'Abgebrochen, nichts geändert.' }); return; }
      const old = bindingOf(id);
      const r = setBinding(id, k.code, k.key);
      const name = keyName(k.code);
      let notice;
      if (r.fixed) notice = en() ? `${name} is reserved (menu, notebook tab or selection). Pick another key.` : `${name} ist fest belegt (Menü, Notizbuch-Reiter oder Auswahl). Bitte eine andere Taste wählen.`;
      else if (r.swapped) notice = en()
        ? `Warning: ${name} was already “${r.swapped.label}” (Player ${r.swapped.p}). Swapped: that action is now on ${keyName(old)}.`
        : `Achtung: ${name} war schon „${r.swapped.label}“ (Spieler ${r.swapped.p}). Getauscht: das liegt jetzt auf ${keyName(old)}.`;
      else if (SOFT[k.code] && old !== k.code) notice = en() ? `Saved. Note: ${name} no longer works for ${SOFT[k.code][1]}.` : `Gespeichert. Hinweis: ${name} dient jetzt nicht mehr für ${SOFT[k.code][0]}.`;
      else notice = en() ? `Saved: “${act.label}” is now on ${name}.` : `Gespeichert: „${act.label}“ liegt jetzt auf ${name}.`;
      ui.sfx?.(r.fixed || r.swapped ? 'ui_fehler' : 'ui_klick');
      re({ sel, notice });
    });
    return true;
  }
  if (a === 'padbind') {
    const [p, role] = btn.dataset.pbind.split(':').map(Number);
    const r = PAD_ROLES.find((x) => x.btn === role);
    if (!r) return true;
    cancelKeyCapture();
    const sel = [...ui.layer.querySelectorAll('.tm-item')].indexOf(btn);
    const label = en() ? (PAD_ROLE_EN[role] ?? r.label) : r.label;
    const prompt = en() ? `Press the new gamepad button for “${label}” (Player ${p}). ${knopfName(9)} or Esc cancels.` : `Neuen Gamepad-Knopf für „${label}“ (Spieler ${p}) drücken. ${knopfName(9)} oder Esc bricht ab.`;
    re({ capturing: `pad${p}:${role}`, sel, notice: prompt });
    capturePad((b) => {
      if (b === null || b === undefined) { re({ sel, notice: en() ? 'Cancelled, nothing changed.' : 'Abgebrochen, nichts geändert.' }); return; }
      const old = padBindingOf(p, role);
      const res = setPadBinding(p, role, b);
      const name = knopfName(b);
      let notice;
      if (res.fixed) notice = en() ? `${name} is reserved (menu or D-pad). Pick another button.` : `${name} ist fest belegt (Menü oder Steuerkreuz). Bitte einen anderen Knopf wählen.`;
      else if (res.swapped) {
        const o = en() ? (PAD_ROLE_EN[res.swapped.btn] ?? res.swapped.label) : res.swapped.label;
        notice = en() ? `Warning: ${name} was already “${o}”. Swapped: that is now on ${knopfName(old)}.` : `Achtung: ${name} war schon „${o}“. Getauscht: das liegt jetzt auf ${knopfName(old)}.`;
      } else notice = en() ? `Saved: “${label}” (Player ${p}) is now on ${name}.` : `Gespeichert: „${label}“ (Spieler ${p}) liegt jetzt auf ${name}.`;
      ui.sfx?.(res.fixed || res.swapped ? 'ui_fehler' : 'ui_klick');
      re({ sel, notice });
    });
    return true;
  }
  if (a === 'padreset') {
    cancelCapture();
    resetPad(0);
    re({ focus: 'keyreset1', notice: en() ? 'Gamepad restored to default for both players.' : 'Gamepad für beide Spieler wieder wie am Anfang.' });
    return true;
  }
  if (a === 'keyreset1' || a === 'keyreset2' || a === 'keyresetall') {
    cancelCapture();
    resetBindings(a === 'keyresetall' ? 0 : Number(a.slice(-1)));
    if (a === 'keyresetall') resetPad(0);
    const n = a === 'keyresetall' ? '' : a.slice(-1);
    re({ focus: hasCustomKeys() || hasCustomPad() ? a : 'keyreset1', notice: n ? (en() ? `Player ${n}: default keys restored.` : `Spieler ${n}: Standardtasten wiederhergestellt.`) : (en() ? 'All keys and buttons restored to default.' : 'Alle Tasten und Knöpfe wieder wie am Anfang.') });
    return true;
  }
  return false;
}

export { isPadCapturing };
