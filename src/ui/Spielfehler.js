import { getLang, tr } from '../core/I18n.js';
import { ptLaden, ptNeu, ptSpeichern } from '../core/Playtest.js';
import { ptmAn } from '../core/PlaytestModus.js';

import { FEHLER_KEY } from '../core/Fehlerbericht.js';
import { berichtAktion } from './FehlerberichtUi.js';

/** Harmlose Browsermeldungen (Größenbeobachter, fremde Skripte/Erweiterungen) lösen keinen Fehlerdialog aus. */
export function harmloserFehler(fehler, quelle = '') {
  let text = '';
  try { text = String(fehler?.message ?? fehler ?? ''); } catch { return false; }
  if (/ResizeObserver loop/i.test(text)) return true;
  if (/^Script error\.?$/i.test(text.trim()) && !quelle) return true;
  return /^(chrome|moz|safari(-web)?)-extension:/.test(quelle);
}

/** Unabhängig von der Spielszene: funktioniert auch bei stehendem Phaser oder gesperrtem Speicher. */
export function fehlerMelder({ win, dialog, kontextJetzt, letzterStand, berichtSpeichern }) {
  let meldet = false;
  const knopf = dialog?.querySelector('[data-fehlerbericht]');
  knopf?.addEventListener('click', () => berichtAktion(knopf, dialog.querySelector('[data-berichtmeldung]'),
    berichtSpeichern, dialog.querySelector('[data-berichtstand]').checked));
  dialog?.querySelector('[data-neuladen]')?.addEventListener('click', () => win.location.reload());
  // Die Spielsteuerung hört schon in der Capture-Phase auf window (auch Enter und Escape).
  for (const typ of ['keydown', 'keyup']) win.addEventListener(typ, (e) => {
    if (dialog?.open) e.stopImmediatePropagation();
  }, true);

  return function melden(art, fehler, quelle = '') {
    if (meldet || harmloserFehler(fehler, quelle)) return;
    meldet = true;
    try {
      if (dialog) {
        if (!dialog.open) {
          const status = dialog.querySelector('[data-berichtmeldung]');
          if (status) status.textContent = '';
          dialog.showModal();
        }
        const zeit = letzterStand();
        const text = Number.isFinite(zeit) && zeit > 0
          ? tr('Dein Spiel wurde zuletzt um {0} gespeichert.').replace('{0}', new Date(zeit).toLocaleTimeString(getLang()))
          : tr('Die letzte Speicherzeit ist unbekannt.');
        dialog.querySelector('p').textContent = text;
      }
    } catch { /* Protokollierung auch bei beschädigter Oberfläche versuchen */ }
    try {
      let kontext = {};
      try { kontext = kontextJetzt(); } catch { /* Spielzustand noch nicht bereit */ }
      let meldung = art, stack = '';
      try {
        meldung = String(fehler?.message ?? fehler).slice(0, 1000);
        stack = String(fehler?.stack ?? '').slice(0, 2000);
      } catch { /* Promises können beliebige Werte ablehnen */ }
      const { ort = null, karte = null, kapitel = null } = kontext;
      const eintrag = { zeit: new Date().toISOString(), art, meldung, quelle, stack, ort, karte, kapitel };
      const store = win.localStorage;
      try {
        let liste;
        try { liste = JSON.parse(store.getItem(FEHLER_KEY)); } catch { /* defekte Liste ersetzen */ }
        store.setItem(FEHLER_KEY, JSON.stringify([eintrag, ...(Array.isArray(liste) ? liste.slice(0, 19) : [])]));
      } catch { /* Auch bei vollem Fehlerprotokoll die Playtest-Notiz versuchen */ }
      if (ptmAn(store)) {
        const text = [meldung, quelle, stack].filter(Boolean).join('\n');
        const notiz = ptNeu({ kategorie: 'fehler', text, kontext });
        ptSpeichern([notiz, ...ptLaden(store)], store);
      }
    } catch { /* Der Fehlerfang darf selbst keinen globalen Fehler auslösen. */ }
    finally { meldet = false; }
  };
}
