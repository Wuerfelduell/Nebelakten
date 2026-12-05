// Gespräche am Feuer (Seb 2026-11-29, core/Lagerfeuer.js): eigenes Fenster vor dem Schlafen, eine Zeile je Sprecher.
// Jede Zeile ist ein eigener Textknoten, damit das englische Wörterbuch (src/i18n/en/lagerfeuer.json) sie trifft.
// Reines HTML, ohne Phaser testbar.
import { esc } from './uiShared.js';

/** Zeilen als HTML; portraitFn(id) liefert optional ein Portrait des Begleiters. */
export function lagerfeuerHtml(g, portraitFn = null) {
  if (!g?.zeilen?.length) return '';
  const bild = g.face && portraitFn ? portraitFn(g.face) : '';
  const zeilen = g.zeilen.map((z) => (z.name
    ? `<p class="fz fz-${z.wer === 'ich' || z.wer === 'p2' ? esc(z.wer) : 'npc'}"><b class="fz-wer">${esc(z.name)}</b><span class="fz-text">${esc(z.text)}</span></p>`
    : `<p class="fz fz-erz"><span class="fz-text">${esc(z.text)}</span></p>`)).join('');
  return `<div class="feuer-gespraech feuer-${esc(g.art ?? 'runde')}">${bild ? `<div class="feuer-bild">${bild}<i class="feuer-glut" aria-hidden="true"></i></div>` : ''}<div class="feuer-zeilen">${zeilen}</div></div>`;
}
