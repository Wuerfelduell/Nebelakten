/**
 * Galerie im Hauptmenü (Seb 2026-11-29): Kapitelbilder, Zwischenszenen, Traumbilder, Musik und Figuren aus allen
 * Spielständen (Freischaltung: core/Galerie.js, Daten: data/galerie.js). Läuft als Ansichten des Titelmenüs (TitleMenu.js):
 *  - 'galerie': Übersicht der fünf Bereiche mit Zählern,
 *  - 'gal_<bereich>': Kacheln rechts (Maus, Touch, Tastatur, Gamepad; ↑/↓ springen zeilenweise durch das Raster),
 *  - Ansehen: dieselbe Ansicht mit `zeige` (Großbild rechts, links Blättern ‹ › und Schließen).
 * Musik spielt über den MusicDirector (ui.galerieTrack statt Titelmusik), Zwischenszenen laufen mit der echten Szene
 * (ohne die Entscheidungen eines Spielstands) und kehren danach hierher zurück.
 */
import { GAL_TEXTE as T, MUSIK, MUSIK_GRUPPEN, BILDER_KAPITEL, BILDER_SZENEN, BILDER_REISE, SZENEN_TITEL } from '../data/galerie.js';
import { ZWISCHENSZENEN, zwischenszeneBauen } from '../data/zwischenszenen.js';
import { galerieProfil, galerieGesehen, galerieNachtragen, galerieTestansicht, textSchluessel } from '../core/Galerie.js';
import { TRAUM_STADT, TRAUM_VORAHNUNG, TRAUM_RUECKBLICK, TRAUM_RIVALE, TRAUM_PFAD_MEHR, TRAUM_VISION, TRAUM_UI, traumDe } from '../data/traeume.js';
import { TRAUM_PFAD, TRAUM_TEXT } from '../core/Wetter.js';
import { RIVALEN } from '../data/rivale.js';
import { sceneUrl, portraitFor, portraitBg, portraitCell, ENDING_IMAGES, CASE_ENDING_IMAGES, ENDING_SCENE_IMAGES, SPRITE_BASE } from '../world/assets.js';
import { zeigeZwischenszene, zwBildUrl } from './Zwischenszene.js';
import { traumTafelHtml } from './TraumTafel.js';
import { esc } from './esc.js';

export const GAL_BEREICHE = ['bilder', 'szenen', 'traeume', 'musik', 'figuren'];
export const istGalerieAnsicht = (view) => view === 'galerie' || String(view ?? '').startsWith('gal_');

const paragraphs = (s) => esc(s).split('\n\n').map((p) => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');

// --- Schlussbilder --------------------------------------------------------------------------------------------------

/** Galerie-Id des Schlussbilds eines Endes (wie Ui.showEnding es zeigt) oder null. */
export function endeBildId(id, caseId) {
  const scene = ENDING_SCENE_IMAGES[id];
  if (scene) return `ende:${scene}`;
  const f = ENDING_IMAGES[id] ?? CASE_ENDING_IMAGES[caseId];
  return f ? `ende:${f}` : null;
}

const SZENEN_DATEIEN = () => new Set(Object.values(ENDING_SCENE_IMAGES));
export const endeBildUrl = (gid) => {
  const f = gid.slice(5);
  return SZENEN_DATEIEN().has(f) ? `${SPRITE_BASE}ui/scenes/${f}.png` : `${SPRITE_BASE}ui/endings/${f}.png`;
};

/** Alle Schlussbilder (eine Kachel je Bilddatei), Titel aus dem passenden Ende. */
function schlussbilder(content) {
  const endings = content?.endings ?? {};
  const out = new Map();
  const titelVon = (id) => endings[id]?.title ?? null;
  for (const [id, f] of Object.entries(ENDING_SCENE_IMAGES)) if (!out.has(f)) out.set(f, titelVon(id) ?? titelVon(id.replace(/_lichtmeister$/, '')));
  for (const [id, f] of Object.entries(ENDING_IMAGES)) if (!out.has(f)) out.set(f, titelVon(id));
  for (const [cs, f] of Object.entries(CASE_ENDING_IMAGES)) {
    if (out.has(f)) continue;
    const e = Object.entries(endings).find(([id, d]) => d.case === cs && !ENDING_IMAGES[id]);
    out.set(f, e?.[1]?.title ?? null);
  }
  return [...out].map(([f, titel]) => ({ id: `ende:${f}`, titel: titel ?? T.schlussbilder, url: endeBildUrl(`ende:${f}`), gruppe: T.schlussbilder }));
}

// --- Listen je Bereich ----------------------------------------------------------------------------------------------

/** Einträge eines Bereichs: [{ id, titel, gruppe, frei, url?, ... }] in Anzeigereihenfolge. */
export function galerieListe(bereich, opts = {}) {
  const l = galerieListeRoh(bereich, opts);
  return galerieTestansicht() ? l.map((e) => ({ ...e, frei: true })) : l; // Testmodus: alles ansehen (nur Anzeige)
}

const STADT_KAPITEL = { kettlegate: 1, wexmoor: 2, dunscar: 3, calderwick: 4, briarholt: 5, varrowmouth: 6, himmel: 6 };

/**
 * Alle festen Traumbilder (Testmodus, Seb 04.12.2026): stille Träume je Stadt, Vorahnungen, Rückblicke, Rivalenträume
 * (mit dem ersten Rivalen), Pfadwesen und Visionen. Hinweisträume zum Fall/zur Spur entstehen erst im Spiel und fehlen hier.
 */
export function alleTraeume() {
  const out = new Map();
  const add = (text, titel, tafel) => { if (text && !out.has(textSchluessel(text))) out.set(textSchluessel(text), { id: textSchluessel(text), titel, text, tafel }); };
  const ruhig = traumDe(TRAUM_UI.ruhig), vor = traumDe(TRAUM_UI.vorahnung), rb = traumDe(TRAUM_UI.rueckblick), vis = traumDe(TRAUM_UI.vision);
  for (const t of TRAUM_TEXT.ruhig) add(t, ruhig, { art: 'ruhig', kapitel: 1 });
  for (const [stadt, list] of Object.entries(TRAUM_STADT)) for (const p of list) add(traumDe(p), ruhig, { art: 'ruhig', stadt, kapitel: STADT_KAPITEL[stadt] ?? 1 });
  for (const [key, list] of Object.entries(TRAUM_VORAHNUNG)) {
    const k = /^kapitel(\d)/.exec(key);
    for (const p of list) add(traumDe(p), vor, { art: 'vorahnung', kapitel: k ? Math.min(6, Number(k[1]) + 1) : 1 });
  }
  for (const p of Object.values(TRAUM_RUECKBLICK)) add(traumDe(p), rb, { art: 'rueckblick', kapitel: 1 });
  const rivale = Object.values(RIVALEN)[0]?.name ?? '';
  for (const list of Object.values(TRAUM_RIVALE)) for (const p of list) add(traumDe(p, rivale), rb, { art: 'rivale', kapitel: 1 });
  for (const [pid, t] of Object.entries(TRAUM_PFAD)) add(t, 'Ein Traum', { art: 'pfad', pid, kapitel: 1 });
  for (const [pid, list] of Object.entries(TRAUM_PFAD_MEHR)) for (const p of list) add(traumDe(p), 'Ein Traum', { art: 'pfad', pid, kapitel: 1 });
  for (const [pid, stufen] of Object.entries(TRAUM_VISION)) for (const [seq, p] of Object.entries(stufen)) add(traumDe(p), vis, { art: 'vision', pid, seq: Number(seq), kapitel: 6 });
  return [...out.values()];
}

// Vorschau: erstes Standbild oder erstes Bild einer Bildfolge (Kernszenen-Folgen vor dem Sturz)
const vorschauBild = (sz) => { const s = sz?.shots?.find((x) => x.bild || x.folge); return s?.bild ?? s?.folge?.bilder?.[0]; };

function galerieListeRoh(bereich, { content = null, p = galerieProfil() } = {}) {
  if (bereich === 'bilder') {
    const frei = new Set(p.bilder);
    const aus = (map, gruppe) => Object.entries(map).map(([id, titel]) => ({ id, titel, gruppe, url: sceneUrl(id) }));
    return [...aus(BILDER_KAPITEL, T.kapitelkarten), ...aus(BILDER_SZENEN, T.szenenbilder), ...aus(BILDER_REISE, T.reisebilder), ...schlussbilder(content)]
      .map((e) => ({ ...e, frei: frei.has(e.id) }));
  }
  if (bereich === 'szenen') {
    const frei = new Set(p.szenen);
    return ZWISCHENSZENEN.map((z) => {
      const sz = zwischenszeneBauen(null, z.id);
      return { id: z.id, titel: SZENEN_TITEL[z.id] ?? z.id, gruppe: '', url: zwBildUrl(vorschauBild(sz)), frei: frei.has(z.id) };
    });
  }
  if (bereich === 'traeume') {
    const gefunden = [...p.traeume].reverse();
    // Testmodus: dazu alle festen Traumbilder, damit man sie durchsehen kann
    const alle = galerieTestansicht() ? [...gefunden, ...alleTraeume().filter((t) => !gefunden.some((g) => g.id === t.id))] : gefunden;
    return alle.map((t) => ({ ...t, frei: true, titel: t.titel || 'Ein Traum', gruppe: '' }));
  }
  if (bereich === 'musik') {
    const frei = new Set(p.musik);
    return MUSIK.map((m) => ({ ...m, gruppe: MUSIK_GRUPPEN[m.gruppe] ?? m.gruppe, frei: frei.has(m.id) }));
  }
  if (bereich === 'figuren') {
    const npcs = content?.npcs ?? {};
    const ids = Object.keys(npcs).filter((id) => portraitFor(id));
    for (const id of Object.keys(p.figuren)) if (!ids.includes(id) && portraitFor(id)) ids.push(id); // Figuren außerhalb der Liste (Pakete)
    return ids.map((id) => ({ id, titel: npcs[id]?.name ?? p.figuren[id]?.name ?? id, rolle: npcs[id]?.role ?? p.figuren[id]?.role ?? '', gruppe: '', frei: !!p.figuren[id] }));
  }
  return [];
}

/** { frei, alle } je Bereich (Träume: alle = gefundene). */
export function galerieStand(bereich, opts = {}) {
  const l = galerieListe(bereich, opts);
  return { frei: l.filter((e) => e.frei).length, alle: l.length };
}

const standText = (b, s) => (b === 'traeume' ? `${s.frei} ${T.gefunden}` : `${s.frei} / ${s.alle} ${T.frei}`);

/** Untertitel für „Galerie“ unter Extras. */
export function galerieSub(content) {
  const p = galerieProfil();
  const n = GAL_BEREICHE.reduce((s, b) => s + galerieStand(b, { content, p }).frei, 0);
  return `${n} ${T.frei}${p.neu ? ' · <b class="tm-neu">neu</b>' : ''}`;
}

// --- Darstellung ----------------------------------------------------------------------------------------------------

function portraitHtml(id, cls = 'gal-portrait') {
  const pf = portraitFor(id, 'neutral');
  if (!pf) return '';
  return `<span class="${cls}${pf.single ? ' single' : ''}" style="${portraitBg(pf)}"></span>`;
}

function kachelBild(bereich, e) {
  if (bereich === 'figuren') return portraitHtml(e.id);
  if (bereich === 'traeume') return traumTafelHtml(e.tafel ?? {}, { klein: true });
  return e.url ? `<img src="${e.url}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">` : '';
}

/** Raster mit Gruppen-Überschriften; freie Kacheln sind Menüpunkte (.tm-item), gesperrte nur Platzhalter. */
function raster(bereich, liste, ui) {
  let gruppe = null;
  let html = '';
  let offen = false;
  const auf = () => { html += `<div class="gal-grid gal-${bereich}">`; offen = true; };
  liste.forEach((e, i) => {
    if (e.gruppe !== gruppe) {
      if (offen) html += '</div>';
      gruppe = e.gruppe;
      if (gruppe) html += `<h4 class="gal-gruppe">${esc(gruppe)}</h4>`;
      auf();
    }
    if (bereich === 'musik') {
      const laeuft = ui.galerieTrack === e.id;
      html += e.frei
        ? `<button class="tm-item gal-tile gal-track${laeuft ? ' laeuft' : ''}" data-act="galspiel" data-gi="${i}"><span class="gal-play" aria-hidden="true">${laeuft ? '❚❚' : '▶'}</span><span class="tm-label">${esc(e.titel)}</span>${laeuft ? `<small class="tm-sub">${esc(T.laeuft)}</small>` : ''}</button>`
        : `<div class="gal-tile gal-track gesperrt" title="${esc(T.gesperrt)}"><span class="gal-play" aria-hidden="true">·</span><span class="tm-label">???</span></div>`;
      return;
    }
    html += e.frei
      ? `<button class="tm-item gal-tile" data-act="galzeig" data-gi="${i}"><span class="gal-bild">${kachelBild(bereich, e)}</span><span class="tm-label gal-titel">${esc(e.titel)}</span></button>`
      : `<div class="gal-tile gesperrt" title="${esc(T.gesperrt)}"><span class="gal-bild"><i class="gal-schloss">?</i></span><span class="tm-label gal-titel">???</span></div>`;
  });
  if (offen) html += '</div>';
  return html;
}

/** Großansicht eines Eintrags. */
function grossHtml(bereich, e) {
  if (bereich === 'traeume') {
    return `<div class="gal-gross gal-traum">${traumTafelHtml(e.tafel ?? {})}<h3>${esc(e.titel)}</h3><div class="text">${paragraphs(e.text)}</div></div>`;
  }
  if (bereich === 'figuren') {
    const pf = portraitFor(e.id, 'neutral');
    const r = pf && portraitCell(pf);
    const streifen = pf ? `<div class="gal-streifen${r.cols * r.rows === 1 ? ' single' : ''}" style="background-image:url(${pf.url});aspect-ratio:${r.cols} / ${r.rows}${r.cols * r.rows > 1 && r.cols < 4 ? `;width:${r.cols * 25}%;margin:0 auto 0.4em` : ''}"></div>` : '';
    return `<div class="gal-gross gal-figur">${streifen}<h3 data-no-tr>${esc(e.titel)}</h3>${e.rolle ? `<p class="muted">${esc(e.rolle)}</p>` : ''}</div>`;
  }
  return `<div class="gal-gross"><img src="${e.url}" alt="" onerror="this.style.visibility='hidden'"><h3>${esc(e.titel)}</h3>${e.gruppe ? `<p class="muted">${esc(e.gruppe)}</p>` : ''}</div>`;
}

/**
 * Inhalt einer Galerie-Ansicht: { body, side } (body = linke Spalte, side = rechte Tafel).
 * item(act, label, opts) und back() kommen aus TitleMenu.js.
 */
export function galerieAnsicht(ui, view, { zeige = null, item, back }) {
  const content = ui.state?.content;
  if (view === 'galerie') for (const sl of ui.slots?.() ?? []) if (sl.save) galerieNachtragen(sl.save, { endingBild: endeBildId }); // alle drei Plätze nachtragen
  const p = galerieProfil();
  if (view === 'galerie') {
    if (p.neu) galerieGesehen();
    const punkte = GAL_BEREICHE.map((b) => item(`gal_${b}`, T[b], { sub: standText(b, galerieStand(b, { content, p })) })).join('');
    return {
      body: `<h3 class="tm-head">${T.galerie}</h3><nav class="tm-menu">${punkte}${back()}</nav>`,
      side: `<aside data-tr="galerie" class="pm-side wide galside gal-start"><p class="pm-lead">${T.einleitung}</p>${galVorschau(content, p)}</aside>`,
    };
  }
  const bereich = view.slice(4);
  const liste = galerieListe(bereich, { content, p });
  const zurueck = item('back', T.zurueckGalerie, { cls: 'tm-back', attrs: 'data-back="galerie"' });
  const frei = liste.filter((e) => e.frei);
  if (zeige != null && frei.length) {
    const i = ((zeige % frei.length) + frei.length) % frei.length;
    ui.galZeige = { bereich, i, id: frei[i].id };
    return {
      body: `<h3 class="tm-head">${T[bereich]}</h3><nav class="tm-menu">
        ${frei.length > 1 ? item('galblaettern', `‹ <span>${T.blaettern}</span> ›`, { sub: `${i + 1} / ${frei.length}`, attrs: 'data-lr="1"' }) : ''}
        ${item('galzu', T.schliessen, { cls: 'tm-back' })}</nav>`,
      side: `<aside data-tr="galerie" class="pm-side wide galside galbox">${grossHtml(bereich, frei[i])}</aside>`,
    };
  }
  ui.galZeige = null;
  ui.galListe = liste;
  const s = galerieStand(bereich, { content, p });
  const hinweis = bereich === 'musik' ? T.musikHinweis : bereich === 'szenen' ? T.szenenHinweis : '';
  const leer = !frei.length ? `<p class="tm-text muted">${bereich === 'traeume' ? T.traeumeLeer : T.leer}</p>` : '';
  const jetzt = bereich === 'musik' && ui.galerieTrack ? MUSIK.find((m) => m.id === ui.galerieTrack) : null;
  return {
    body: `<h3 class="tm-head">${T[bereich]}</h3><p class="tm-text tm-small">${standText(bereich, s)}${hinweis ? `<br><span class="muted">${hinweis}</span>` : ''}</p>
      ${jetzt ? `<p class="tm-text tm-small gal-jetzt"><span>♪</span> <span>${esc(T.laeuft)}</span>: <span>${esc(jetzt.titel)}</span></p>` : ''}
      <nav class="tm-menu tm-row">${jetzt ? item('galstopp', T.anhalten) : ''}${zurueck}</nav>`,
    side: `<aside data-tr="galerie" class="pm-side wide galside">${leer}${raster(bereich, liste, ui)}</aside>`,
  };
}

/** Kleine Vorschau auf der Startseite: die zuletzt freigeschalteten Bilder. */
function galVorschau(content, p) {
  const bilder = galerieListe('bilder', { content, p }).filter((e) => e.frei);
  const zuletzt = p.bilder.slice(-4).reverse().map((id) => bilder.find((e) => e.id === id)).filter(Boolean);
  return zuletzt.length ? `<div class="gal-vorschau">${zuletzt.map((e) => `<img src="${e.url}" alt="" onerror="this.remove()">`).join('')}</div>` : '';
}

/** Aktionen der Galerie. re(view, opts) baut das Titelmenü neu. Gibt true zurück, wenn verbraucht. */
export function galerieAct(ui, a, btn, dir, re) {
  const view = ui.titleView;
  if (a.startsWith('gal_') && GAL_BEREICHE.includes(a.slice(4))) { re(a, { sel: 0 }); return true; }
  if (!istGalerieAnsicht(view)) return false;
  const bereich = view.slice(4);
  const freiIndex = () => {
    const e = ui.galListe?.[Number(btn.dataset.gi)];
    return e ? (ui.galListe.filter((x) => x.frei).findIndex((x) => x.id === e.id)) : -1;
  };
  if (a === 'galzeig') {
    const e = ui.galListe?.[Number(btn.dataset.gi)];
    if (!e) return true;
    ui.galSel = `[data-gi="${btn.dataset.gi}"]`;
    if (bereich === 'szenen') { szeneAbspielen(ui, e.id, re); return true; }
    re(view, { zeige: freiIndex(), focus: 'galzu' });
    return true;
  }
  if (a === 'galblaettern') {
    const z = ui.galZeige;
    if (z) { ui.sfx?.('ui_hover'); re(view, { zeige: z.i + (dir || 1), focus: 'galblaettern' }); }
    return true;
  }
  if (a === 'galzu') {
    const z = ui.galZeige;
    ui.galZeige = null;
    re(view, { fokus: zuruckSel(ui, view, z) });
    return true;
  }
  if (a === 'galspiel') {
    const e = ui.galListe?.[Number(btn.dataset.gi)];
    if (!e) return true;
    ui.galerieTrack = ui.galerieTrack === e.id ? null : e.id;
    ui.music?.start?.(); // erste Eingabe könnte genau dieser Klick sein
    re(view, { fokus: `[data-gi="${btn.dataset.gi}"]` });
    return true;
  }
  if (a === 'galstopp') { ui.galerieTrack = null; re(view, { focus: 'back' }); return true; }
  return false;
}

/** Nach dem Schließen der Großansicht: Fokus auf die Kachel, die zuletzt gezeigt wurde (Selektor für showTitleMenu). */
function zuruckSel(ui, view, z) {
  if (!z) return ui.galSel ?? null;
  const gi = galerieListe(view.slice(4), { content: ui.state?.content }).findIndex((e) => e.id === z.id);
  return gi >= 0 ? `[data-gi="${gi}"]` : null;
}

/** Zwischenszene abspielen (ohne Spielstand-Entscheidungen), danach zurück in die Galerie. */
function szeneAbspielen(ui, id, re) {
  const szene = zwischenszeneBauen(null, id);
  if (!szene) return;
  const fokus = ui.galSel ?? null;
  zeigeZwischenszene(ui, szene, () => setTimeout(() => { if (!ui.modal || ui.modal === 'zwischenszene') re('gal_szenen', { fokus }); }, 0));
}

/**
 * Gamepad/Tastatur im Raster: ↑/↓ springen um eine Zeile (Anzahl Kacheln mit gleicher Oberkante), statt um einen Punkt.
 * Gibt den neuen Index in `items` zurück oder -1 (dann normal weiter).
 */
export function galRasterSchritt(items, cur, dir) {
  const grid = cur?.closest?.('.gal-grid');
  if (!grid) return -1;
  const tiles = [...grid.querySelectorAll('.gal-tile')];
  const top = tiles[0]?.offsetTop;
  const cols = Math.max(1, tiles.filter((t) => t.offsetTop === top).length);
  if (cols <= 1) return -1;
  // am Rand: normal weiter (in die nächste Gruppe oder zur linken Spalte); gesperrte Kacheln werden übersprungen
  for (let k = tiles.indexOf(cur) + dir * cols; k >= 0 && k < tiles.length; k += dir) {
    if (tiles[k].matches('.tm-item')) return items.indexOf(tiles[k]);
  }
  return -1;
}
