// Traumtafel (Seb 2026-11-29, Träume erzählerisch ausgebaut): kurzes Pixelbild über dem Traumtext, nur aus vorhandenen Bildern
// (Kapitelkarten, Pfadkarten, Szenen) mit Filter je Traumart, ziehendem Nebel und Vignette. Bewegung folgt der Barrierefreiheit
// (html.fx-sanft/fx-aus schalten die Animationen ab). Reines HTML, ohne Phaser testbar.
import { sceneUrl, pathwayCardUrl } from '../world/assets.js';
import { esc, paragraphs } from './uiShared.js';

/** Farbton je Pfad (Grad für hue-rotate der Nebelschicht). */
export const TRAUM_FARBE = { laterne: 40, schluessel: 200, echo: 260, maske: 300, faden: 0, sq_uhr: 50, sq_waage: 180, eisen: 20, kessel: 110, sq_moor: 90 };

/** Kapitelkarte als Traumhintergrund (Kapitel 6 und 7 haben keine eigene Karte: Schlussbild). */
export const traumKarte = (k) => (Number.isFinite(k) && k >= 1 && k <= 5 ? `kapitel${k}_karte` : 'kapitel_ende');

/** Bildquellen einer Tafel: { grund, figur } (URLs oder null). */
export function traumBilder(tafel = {}) {
  const art = typeof tafel?.art === 'string' ? tafel.art : 'ruhig';
  const figur = typeof tafel?.pid === 'string' && Object.hasOwn(TRAUM_FARBE, tafel.pid) && ['pfad', 'vision', 'albtraum', 'rivale'].includes(art) ? pathwayCardUrl(tafel.pid) : null;
  const grund = art === 'fall' || art === 'spur' ? sceneUrl('brief') : sceneUrl(traumKarte(tafel?.kapitel ?? 1));
  return { grund, figur };
}

/** Die Tafel als HTML (für showMessage: aside). */
export function traumTafelHtml(tafel = {}, { klein = false } = {}) {
  const art = typeof tafel?.art === 'string' ? tafel.art : 'ruhig';
  const { grund, figur } = traumBilder(tafel);
  const hue = typeof tafel?.pid === 'string' && Object.hasOwn(TRAUM_FARBE, tafel.pid) ? TRAUM_FARBE[tafel.pid] : 220;
  const img = (cls, url) => (url ? `<img class="${cls}" src="${esc(url)}" alt="" onerror="this.remove()">` : '');
  return `<div class="traumtafel tt-${esc(art)}${klein ? ' tt-klein' : ''}" style="--tt-hue:${hue}deg" aria-hidden="true">${img('tt-grund', grund)}${img('tt-figur', figur)}${art === 'rivale' ? img('tt-figur tt-geist', figur) : ''}<i class="tt-nebel a"></i><i class="tt-nebel b"></i><i class="tt-rand"></i></div>`;
}

/** Koop: der Traum des Mitspielers als eigener Block unter dem Text. */
export function traumPartnerHtml(t) {
  if (!t?.text) return '';
  return `<div class="traum-partner">${traumTafelHtml(t.tafel, { klein: true })}<div class="tp-text"><h4>${esc(t.titel ?? '')}</h4><div class="text">${paragraphs(t.text)}</div></div></div>`;
}
