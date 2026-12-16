// Bestiarium im Hauptmenü (Seb 04.12.2026): Extras → Bestiarium. Kein Spielstand ist geladen, darum ein eigener,
// nur lesender Stand aus allen drei Plätzen: Begegnungen und Siege zusammengelegt, also nur Gegner, die man schon
// gesehen hat (spoilerfrei). Liegt auf einem Platz ein Testspielstand (core/Testmodus.js testAnzeige), sind alle Gegner
// mit Bild offen. Seb 05.12.: hier NUR Bilder + Name (zum Asset-Prüfen), keine Beute/Stärken/Schwächen; das volle
// Bestiarium bleibt im Notizbuch (UiNotizbuch.bestiaryHtml). Nichts wird gespeichert.
import { testAnzeige } from '../core/Testmodus.js';
import { EIGENE_FIGUREN, EIGENE_BLAETTER } from '../data/skriptSheets.js';
import { kampfBlattKandidaten, bestiaryUrl, SPRITE_BASE, BATTLE_SHEETS, ENCOUNTER_SHEETS, ENEMY_BATTLE_SHEETS, GEGNER_VARIANTEN, VM_PHASE_SHEETS, VM_PHASE_NEU,
  ENCOUNTER_PHASE_SHEETS, BOSS_FORMS, BOSS_INTROS, bossIntroImage, OVERWORLD_SHEETS, overworldIdFor } from '../world/assets.js';

const ZOOM = [0, 1, 2, 3, 4, 6, 8];
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Lesender Stand aus den Spielständen [{ save }] (Bestiarium und won_-Flags aller Plätze). */
export function bestiarTitelStand(ui, slots = []) {
  const State = ui.state.constructor;
  const s = new State(ui.state.content);
  s.testmodus = testAnzeige(null);
  s.bestiar = {};
  for (const { save } of slots) {
    if (!save) continue;
    for (const [id, e] of Object.entries(save.bestiar ?? {})) {
      if (!e || typeof e !== 'object' || Object.hasOwn(Object.prototype, id)) continue;
      const alt = s.bestiar[id] ?? { seen: false, wins: 0 };
      s.bestiar[id] = { seen: alt.seen || !!e.seen, wins: Math.max(alt.wins, Number(e.wins) || 0) };
    }
    for (const f of Array.isArray(save.flags) ? save.flags : []) if (typeof f === 'string' && f.startsWith('won_')) s.flags.add(f);
  }
  return s;
}

/** Ansicht wie im Notizbuch, aber mit dem lesenden Stand (ui wird nur geliehen, nicht verändert). */
function leihUi(ui, stand) {
  return Object.create(ui, { state: { value: stand }, beastWegweiserHtml: { value: () => '' }, beastRufHtml: { value: () => '' } });
}

/** Ids der bekannten Gegner (für den Menüpunkt). */
export function bestiarTitelIds(ui, slots) {
  return leihUi(ui, bestiarTitelStand(ui, slots)).knownBeasts();
}

const sheetUrl = (k) => (BATTLE_SHEETS[k] ? SPRITE_BASE + BATTLE_SHEETS[k][0] : null);
/** Kampfblatt wie in CombatSceneBuehne.buildFoe (erster Kandidat mit Datei). */
/** Nur umgefärbt, solange Codex das Blatt nicht neu gezeichnet hat (EIGENE_FIGUREN/EIGENE_BLAETTER). */
const umgefaerbt = (id, key) => !!GEGNER_VARIANTEN[key] && !EIGENE_BLAETTER.has(key) && !EIGENE_FIGUREN.has(id);
const kampfBlatt = (id, enc) => kampfBlattKandidaten(id, enc).find((k) => k && BATTLE_SHEETS[k]) ?? null;

/** Alle Grafiken eines Gegners: [Titel, URL, Hinweis]. */
export function gegnerAssets(content, id) {
  const encs = content.encounters;
  const out = [['Bestiarium', bestiaryUrl(id)]];
  const kampf = kampfBlatt(id, encs[id]);
  const add = (titel, key) => { const u = key && sheetUrl(key); if (u && !out.some((a) => a[1] === u)) out.push([titel, u, umgefaerbt(id, key) ? `umgefärbt aus ${GEGNER_VARIANTEN[key]}` : key]); };
  if (kampf) add('Kampfblatt', kampf); else out.push(['Kampfblatt', null]);
  if (encs[`${id}_elite`]) add('Elite', kampfBlatt(`${id}_elite`, encs[`${id}_elite`]));
  for (const k of [VM_PHASE_NEU[kampf], ENCOUNTER_PHASE_SHEETS[id], VM_PHASE_SHEETS[kampf]]) add('Zweite Phase', k);
  add('Bossform', BOSS_FORMS[id]);
  if (BOSS_INTROS[id]) out.push(['Boss-Büste', SPRITE_BASE + bossIntroImage(BOSS_INTROS[id])[1]]);
  const ow = overworldIdFor(id, encs[id]);
  if (ow) out.push(['Kartenfigur', SPRITE_BASE + OVERWORLD_SHEETS[ow][0]]);
  return out;
}

/** Großansicht: alle Grafiken aller Fassungen des Wesens (Seb 16.12.: eine Karte je Wesen), gleiche Bilder nur einmal. */
function detailHtml(content, ids, pos = '') {
  ids = Array.isArray(ids) ? ids : [ids];
  const id = ids[0];
  const name = content.encounters[id]?.name ?? id;
  const urls = new Set();
  const teile = ids.flatMap((x) => gegnerAssets(content, x).filter(([, u]) => !u || !urls.has(u) && urls.add(u)).map(([t, u, h]) => {
    const fassung = ids.length > 1 ? ` <span class="muted">${esc(x)}</span>` : '';
    return `<figure><figcaption><b>${esc(t)}</b>${fassung}${h ? ` <span class="muted">${esc(h)}</span>` : ''}</figcaption>${u ? `<img src="${esc(u)}" alt="">` : '<span class="bt-fehlt">Kein Bild</span>'}</figure>`;
  }));
  return `<div class="bt-kopf"><button type="button" class="bt-zurueck">← Zurück</button><strong>${esc(name)}</strong><span class="muted">${esc(ids.join(', '))}</span>
    <span class="bt-blaettern"><button type="button" class="bt-vor" data-dir="-1">‹ Vorheriger</button><span class="muted">${esc(pos)}</span><button type="button" class="bt-vor" data-dir="1">Nächster ›</button></span>
    <span class="bt-zoom"><button type="button" class="bt-zoomknopf" data-z="-1" aria-label="Verkleinern">−</button><span class="bt-zoomwert"></span><button type="button" class="bt-zoomknopf" data-z="1" aria-label="Vergrößern">+</button></span></div>${teile.join('')}`;
}

/** Seite rechts: Bildergalerie der bekannten Gegner mit Namenssuche. Eine Karte je Wesen, Fassungen in der Großansicht. */
export function bestiarTitelHtml(ui, slots) {
  const v = leihUi(ui, bestiarTitelStand(ui, slots));
  const gruppen = v.knownBeastGruppen();
  if (!gruppen.length) return '<aside class="pm-side wide notebook bestiarside"><p class="muted">Noch keinem Gegner begegnet.</p></aside>';
  const encs = v.state.content.encounters;
  const card = (ids) => {
    const id = ids[0];
    const name = encs[id]?.name ?? id;
    const kampf = kampfBlatt(id, encs[id]);
    const ohneKampf = ids.some((x) => !kampfBlatt(x, encs[x]));
    const umg = ids.some((x) => { const k = kampfBlatt(x, encs[x]); return k && umgefaerbt(x, k); }) ? ' bt-umgefaerbt' : '';
    const such = ids.map((x) => `${encs[x]?.name ?? x} ${x}`).join(' ').toLowerCase();
    const mehr = ids.length > 1 ? `<span class="bt-marke bt-fassungen">${ids.length} Fassungen</span>` : '';
    return `<li data-beast="${esc(such)}" data-id="${esc(id)}" data-ids="${esc(ids.join(' '))}" class="${umg}" title="${esc(ids.join(', '))}" tabindex="0"><img src="${bestiaryUrl(id)}" alt=""><strong>${esc(name)}</strong>${!kampf || ohneKampf ? '<span class="bt-marke">kein Kampfbild</span>' : umg ? '<span class="bt-marke">umgefärbt</span>' : ''}${mehr}</li>`;
  };
  const ids = gruppen;
  return `<aside class="pm-side wide notebook bestiarside"><div class="beast-searchbar"><input type="search" class="beast-search" placeholder="Gegner suchen …" value="${esc(ui.beastQuery ?? '')}" aria-label="Bestiarium durchsuchen">
    <span class="muted beast-count"></span></div><ul class="bestiar-bilder">${ids.map(card).join('')}</ul><p class="empty beast-none" hidden>Kein Gegner gefunden.</p><div class="bt-detail" hidden></div></aside>`;
}

/** Nach Name/Id filtern. */
function filtern(ui, side) {
  const q = (ui.beastQuery ?? '').trim().toLowerCase();
  const cards = [...side.querySelectorAll('.bestiar-bilder > li')];
  let shown = 0;
  for (const li of cards) { li.hidden = !!q && !li.dataset.beast.includes(q); if (!li.hidden) shown++; }
  side.querySelector('.beast-count').textContent = q ? `${shown} von ${cards.length}` : `${cards.length} Gegner`;
  side.querySelector('.beast-none').hidden = shown > 0;
}

/** Suchfeld binden. */
export function bindBestiarTitel(ui, el) {
  const side = el.querySelector?.('.bestiarside') ?? el.parentNode?.querySelector?.('.bestiarside');
  const search = side?.querySelector('.beast-search');
  if (!search) return;
  const f = () => filtern(ui, side);
  f();
  search.oninput = () => { ui.beastQuery = search.value; f(); };
  search.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Escape') search.blur(); };
  // Fehlende Bilder sichtbar machen (kein Inline-Handler wegen CSP): Fehler-Ereignisse der Bilder im Erfassen abfangen
  const fehlt = (e) => {
    const img = e.target;
    if (img?.tagName !== 'IMG') return;
    const span = document.createElement('span');
    span.className = 'bt-fehlt';
    span.textContent = 'Kein Bild';
    img.replaceWith(span);
  };
  side.addEventListener('error', fehlt, true);
  side.querySelectorAll('img').forEach((img) => { if (img.complete && !img.naturalWidth && img.src) fehlt({ target: img }); });
  // Klick auf einen Gegner: alle Grafiken (Kampfblatt, Phasen, Büste, Kartenfigur)
  const grid = side.querySelector('.bestiar-bilder'), detail = side.querySelector('.bt-detail');
  let offen = null; // gerade gezeigte Karte
  const zu = () => { detail.hidden = true; detail.innerHTML = ''; grid.hidden = false; side.querySelector('.beast-searchbar').hidden = false; const li = offen; offen = null; li?.focus?.(); };
  // Seb 05.12.: in der Großansicht der Reihe nach weiterklicken (Reihenfolge wie im Raster, Suchfilter gilt)
  const reihe = () => [...grid.querySelectorAll('li[data-id]')].filter((li) => !li.hidden);
  const auf = (li) => {
    offen = li;
    const r = reihe(), i = r.indexOf(li);
    detail.innerHTML = detailHtml(ui.state.content, (li.dataset.ids ?? li.dataset.id).split(' '), `${i + 1} / ${r.length}`);
    detail.hidden = false; grid.hidden = true; side.querySelector('.beast-searchbar').hidden = true;
    detail.querySelector('.bt-zurueck').onclick = (e) => { e.stopPropagation(); zu(); };
    detail.querySelectorAll('.bt-vor').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); blaettern(Number(b.dataset.dir)); }; });
    detail.querySelectorAll('.bt-zoomknopf').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); zoom(Number(b.dataset.z)); }; });
    zoomZeigen();
    side.scrollTop = 0;
  };
  // Seb 05.12.: Zoom zum Ansehen der Assets (pixelscharf). Stufe 0 = einpassen, sonst ganzzahlig 1×–8× der Originalgröße.
  // Bleibt beim Blättern erhalten. +/−, Mausrad über einem Bild, Gamepad LB/RB; Ziehen verschiebt, rechter Stick auch.
  const zoomZeigen = () => {
    const z = ZOOM[ui.btZoom ?? 0];
    const w = detail.querySelector('.bt-zoomwert');
    if (w) w.textContent = z ? `${z}×` : 'Einpassen';
    detail.classList.toggle('bt-gezoomt', !!z);
    detail.querySelectorAll('figure img').forEach((img) => {
      const set = () => { img.style.width = z && img.naturalWidth ? `${img.naturalWidth * z}px` : ''; };
      if (img.complete) set(); else img.addEventListener('load', set, { once: true });
    });
  };
  const zoom = (dir) => {
    const n = Math.max(0, Math.min(ZOOM.length - 1, (ui.btZoom ?? 0) + dir));
    if (n === (ui.btZoom ?? 0)) return;
    ui.btZoom = n; ui.sfx?.('ui_hover'); zoomZeigen();
  };
  detail.addEventListener('wheel', (e) => { if (e.target.tagName !== 'IMG') return; e.preventDefault(); zoom(e.deltaY < 0 ? 1 : -1); }, { passive: false });
  let zug = null;
  detail.addEventListener('pointerdown', (e) => {
    const fig = e.target.closest?.('figure');
    if (e.target.tagName !== 'IMG' || !fig || !ui.btZoom) return;
    e.preventDefault(); zug = { fig, x: e.clientX, y: e.clientY };
    e.target.setPointerCapture?.(e.pointerId);
  });
  detail.addEventListener('pointermove', (e) => {
    if (!zug) return;
    zug.fig.scrollLeft -= e.clientX - zug.x; side.scrollTop -= e.clientY - zug.y;
    zug.x = e.clientX; zug.y = e.clientY;
  });
  const los = () => { zug = null; };
  detail.addEventListener('pointerup', los); detail.addEventListener('pointercancel', los);
  const blaettern = (dir) => {
    const r = reihe();
    if (!offen || r.length < 2) return;
    ui.sfx?.('ui_hover');
    auf(r[(r.indexOf(offen) + dir + r.length) % r.length]);
  };
  // Für titleKey: ←/→ (auch Gamepad) blättert, Esc/B schließt die Großansicht. false = nicht offen.
  ui.bestiarDetail = (k) => {
    if (!offen || !detail.isConnected || detail.hidden) return false;
    if (k === 'escape' || k === 'backspace') zu();
    else if (k === '+' || k === '=') zoom(1);
    else if (k === '-') zoom(-1);
    else if (typeof k === 'object') detail.querySelectorAll('figure').forEach((f) => { f.scrollLeft += k.dx; });
    else if (typeof k === 'number') blaettern(k);
    else return false;
    return true;
  };
  grid.onclick = (e) => { const li = e.target.closest?.('li[data-id]'); if (li) auf(li); };
  grid.onkeydown = (e) => { const li = e.target.closest?.('li[data-id]'); if (li && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); auf(li); } };
}
