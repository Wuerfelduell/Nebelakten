// Einstieg Kapitel 1 in Phasen (Seb 2026-12-04).
//
// Vorher: Die Karte „Kettlegate, im Morgengrauen“ zeigte Bild und drei Absätze auf einmal und lief oben aus dem Bild.
// Jetzt: Absatz 1 und 2 je auf einer eigenen, kleineren Karte (Bild + ein Absatz). Beim dritten Absatz wird der Bildschirm
// abgedunkelt und Inspektorin Marlowe hervorgehoben. Danach nacheinander je mit einem Satz: Lebensleiste, Ansehen,
// Nerven, Geistsicht (Q bzw. Knopf), Geld und die Tippleiste (Wegweiser) oben links. Zu zweit leuchten die Leisten von
// Spieler 2 mit auf.
//
// Bedienung: E/Leertaste/Enter, Klick, Gamepad A = weiter; Esc, Gamepad B oder „Überspringen“ = ganze Einführung
// überspringen. Fenstertyp 'introtour': die Welt steht still (Marlowes Gespräch startet erst danach), MenuPad behandelt
// ihn wie eine Meldung. Texte über das Wörterbuch (src/i18n/en/intro_tour.json).
import { esc, paragraphs, sceneHtml, werteIcon } from './uiShared.js';

/** Die Erklär-Schritte nach dem Text. sel: Teile des HUD; p2: zusätzlich bei Spieler 2. */
export const TOUR_SCHRITTE = [
  { id: 'leben', sel: ['.p1hp'], p2: ['.p2hp'], titel: 'Leben', text: 'Deine Lebensleiste. Fällt sie im Kampf auf null, ist der Kampf verloren. Verbände und Ruhe füllen sie wieder auf.' },
  { id: 'ansehen', sel: ['.p1hon'], titel: 'Ansehen bei der Polizei', text: 'Dein Ansehen bei der Polizei. Gelöste Fälle füllen die Leiste, und jeder neue Rang öffnet dir mehr Akten und Türen.' },
  { id: 'nerven', sel: ['.p1nv'], p2: ['.p2nv'], titel: 'Nerven', text: 'Deine Nerven. Geistsicht und Fertigkeiten zehren daran, ein einfacher Angriff im Kampf und Ruhe geben sie zurück.' },
  { id: 'geistsicht', sel: ['[data-hud="vision"]'], titel: 'Geistsicht', text: 'Mit Q oder diesem Knopf schaltest du die Geistsicht an und aus. Sie zeigt Spuren und Siegel, die sonst niemand sieht, kostet aber Nerven.', touch: 'Tippe auf diesen Knopf, um die Geistsicht an- und auszuschalten. Sie zeigt Spuren und Siegel, die sonst niemand sieht, kostet aber Nerven.', koop: 'Spieler 2: Ziffernblock 0 oder Gamepad B.', pad: ['Am Gamepad:', 'B'] },
  { id: 'geld', sel: ['.money'], titel: 'Geld', text: 'Dein Geld in Schilling. Damit kaufst du Heilmittel und Ausrüstung, zum Beispiel auf dem Nachtmarkt.' },
  { id: 'tipps', sel: ['.goal'], titel: 'Tippleiste', text: 'Hier steht immer dein nächster Schritt. Ein Klick darauf oder J öffnet das Notizbuch mit allen Aufträgen.', touch: 'Hier steht immer dein nächster Schritt. Tippe darauf, dann öffnet sich das Notizbuch mit allen Aufträgen.', pad: ['Notizbuch am Gamepad:', 'Y'] },
];

/** Nach dem ersten Trank (Seb 2026-12-04): Verdauung, Unruhe und die Fähigkeiten-Leiste, einmal je Spielstand. */
export const TRANK_SCHRITTE = [
  { id: 'verdauung', sel: ['.p1dg'], p2: ['.p2dg'], titel: 'Verdauung', text: 'Wie weit dein Trank verdaut ist. Handle so, wie es dein Pfad verlangt, und bei 100 % darfst du den nächsten Trank trinken.' },
  { id: 'unruhe', sel: ['.p1uf'], p2: ['.p2uf'], titel: 'Unruhe', text: 'Deine Unruhe. Fähigkeiten, Geistsicht und Tränke treiben sie hoch, Ruhetee und Handeln nach deinem Pfad senken sie. Bei 100 verlierst du die Kontrolle.' },
  { id: 'faehigkeiten', sel: ['[data-tbar="1"]'], p2: ['[data-tbar="2"]'], titel: 'Fähigkeiten', text: 'Deine Fähigkeiten. Mit 1 bis 9 oder einem Klick setzt du sie ein, P zeigt im Pfad, was sie können.', touch: 'Deine Fähigkeiten. Tippe auf eine, um sie einzusetzen. Im Notizbuch unter Pfad steht, was sie können.', koop: 'Spieler 2: Ziffernblock 1 bis 9. Am Gamepad wählen LB und RB, X setzt ein.' },
];
/** Paket PI: Tour-Schritt → Werte-Symbol. */
const TOUR_ICONS = { leben: 'leben', ansehen: 'ansehen', nerven: 'nerven', verdauung: 'verdaut', unruhe: 'unruhe' };
export const TRANK_TOUR_FLAG = 'tour_trank';
export const HUD_TOUR_FLAG = 'tour_hud';
/** Einführung beendet, bevor die Tippleiste erklärt war. */
export const TOUR_UEBERSPRUNGEN_FLAG = 'tour_uebersprungen';

/** Steht die Trank-Erklärung an? Nur in Spielen, die mit der HUD-Einführung begonnen haben (alte Stände nicht). */
export function trankTourFaellig(s) {
  if (!s?.flags?.has(HUD_TOUR_FLAG) || s.flags.has(TRANK_TOUR_FLAG)) return false;
  if (s.isBeyonder?.()) return true;
  return !!(s.hasP2?.() && s.playerView?.(2)?.pathway);
}

/** Erklärung nach dem ersten Trank (aus UiHud.checkEinstieg, nur ohne offenes Fenster). */
export function startTrankTour(ui) {
  ui.state.flags.add(TRANK_TOUR_FLAG);
  const schritte = TRANK_SCHRITTE.map((s) => ({ art: 'spot', ...s }));
  ui.introTour = { schritte, i: 0, nText: 0, nSpot: schritte.length, extra: '', onDone: null };
  zeigeSchritt(ui);
}

/** Absätze des Intros (zwei Leerzeilen trennen). Mehr als drei: der Rest hängt am dritten. */
export function introPhasen(text) {
  const p = String(text ?? '').split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
  if (p.length <= 3) return p;
  return [p[0], p[1], p.slice(2).join('\n\n')];
}

/**
 * Startet die Einführung. title/text: Intro-Karte (campaign.json), scene: Kapitelbild, extra: Tastenzeile für den
 * letzten Schritt. onDone läuft nach dem letzten Schritt oder dem Überspringen.
 */
export function startIntroTour(ui, { title, text, scene = null, extra = '', onDone = null } = {}) {
  const phasen = introPhasen(text);
  const schritte = [
    ...phasen.slice(0, -1).map((t, i) => ({ art: 'text', text: t, nr: i + 1 })),
    { art: 'spot', marlowe: true, titel: 'Inspektorin Marlowe', text: phasen.at(-1) ?? '', nr: phasen.length },
    ...TOUR_SCHRITTE.map((s) => ({ art: 'spot', ...s })),
  ];
  ui.state?.flags?.add(HUD_TOUR_FLAG);
  ui.introTour = { schritte, i: 0, title, scene, extra, onDone, nText: phasen.length, nSpot: TOUR_SCHRITTE.length };
  zeigeSchritt(ui);
}

/** Taste im Fenster 'introtour' (Ui.onKey). */
export function introTourKey(ui, k) {
  if (k === 'escape') { endeIntroTour(ui); return true; }
  if (k === 'e' || k === ' ' || k === 'enter') { weiter(ui); return true; }
  return false;
}

function weiter(ui) {
  const t = ui.introTour;
  if (!t) return;
  t.i++;
  zeigeSchritt(ui);
}

export function endeIntroTour(ui) {
  const t = ui.introTour;
  // Playtest 09.12.: Wer die Einführung wegklickt, verpasst die Tippleiste. Dann kommt später ein Ersatz-Tipp (Einstiegstipps.js, id „tippleiste“).
  if (t && t.nText > 0 && !t.tippleisteGesehen) ui.state?.flags?.add(TOUR_UEBERSPRUNGEN_FLAG);
  ui.introTour = null;
  ui.layer.classList.remove('it-layer');
  ui.close();
  t?.onDone?.();
}

function knoepfe(letzter) {
  return `<div class="it-knoepfe">
    ${letzter ? '' : '<button class="it-skip" data-act="it-skip">Überspringen <span class="key">Esc</span><span class="key pad-only" data-pad="B" data-pad-fest>B</span></button>'}
    <button class="next primary" data-act="it-next">${letzter ? 'Los geht’s' : 'Weiter'} <span class="key">E</span><span class="key pad-only" data-pad="A" data-pad-fest>A</span></button>
  </div>`;
}

function binde(ui, el) {
  el.querySelector('[data-act=it-next]').onclick = () => weiter(ui);
  const s = el.querySelector('[data-act=it-skip]');
  if (s) s.onclick = () => endeIntroTour(ui);
}

function zeigeSchritt(ui) {
  const t = ui.introTour;
  // Teile des HUD, die gerade nicht sichtbar sind (z. B. kein Ziel, Spieler ohne Trank), fallen weg
  while (t.i < t.schritte.length && t.schritte[t.i].art === 'spot' && !t.schritte[t.i].marlowe && !hudRects(ui, t.schritte[t.i]).length) t.i++;
  if (t.i >= t.schritte.length) { endeIntroTour(ui); return; }
  const s = t.schritte[t.i];
  if (s.id === 'tipps') t.tippleisteGesehen = true;
  const letzter = t.i === t.schritte.length - 1;
  ui.layer.classList.remove('it-layer');
  if (s.art === 'text') {
    const punkte = `<div class="it-punkte">${Array.from({ length: t.nText }, (_, i) => `<span class="${i + 1 === s.nr ? 'an' : ''}"></span>`).join('')}</div>`;
    const el = ui.open('introtour', `${sceneHtml(t.scene)}
      <h3>${esc(t.title)}</h3>
      <div class="text">${paragraphs(s.text)}</div>
      ${punkte}${knoepfe(false)}`, 'message intro-phase');
    binde(ui, el);
    return;
  }
  // Hervorhebung: dunkle Fläche mit Löchern über Marlowe bzw. den Leisten, Karte daneben
  const ziele = s.marlowe ? marloweRect(ui) : hudRects(ui, s);
  const koop = ui.state?.hasP2?.();
  const ico = TOUR_ICONS[s.id]; // Paket PI: dasselbe Symbol wie vor der Leiste
  const kopf = (ico ? werteIcon(ico, 1 / 8, true) : '') + esc(s.titel ?? '');
  // Neue-Spieler-Prüfung 06.12.: Allein am Gamepad stand nur „Q“ bzw. „J“ da
  const zusatz = koop && s.koop ? `<p class="it-koop">${esc(s.koop)}</p>`
    : s.pad ? `<p class="it-koop pad-only"><span>${esc(s.pad[0])}</span> <span class="key" data-pad="${s.pad[1]}">${s.pad[1]}</span></p>` : '';
  const ende = letzter && t.extra ? t.extra : '';
  const nr = s.marlowe ? '' : `<small class="it-nr">${t.i - t.nText + 1}/${t.nSpot}</small>`;
  // Codex-Gesamtprüfung 12.12.: Am Handy nicht „Klick oder J“, sondern „Tippe …“ (Feld touch)
  const text = ui.touch && s.touch ? s.touch : s.text;
  const el = ui.open('introtour', `<h3>${kopf}${nr}</h3><div class="text">${paragraphs(text)}</div>${zusatz}${ende}${knoepfe(letzter)}`, `message intro-karte${s.marlowe ? ' it-marlowe' : ''}`);
  ui.layer.classList.add('it-layer');
  ui.layer.insertAdjacentHTML('afterbegin', maskeHtml(ui, ziele));
  platziereKarte(ui, el, ziele);
  binde(ui, el);
}

/** Rechteck eines Elements relativ zur Oberfläche (#ui), mit etwas Rand. */
function relRect(ui, r, pad = 4) {
  const base = ui.root.getBoundingClientRect();
  return { x: r.left - base.left - pad, y: r.top - base.top - pad, w: r.width + 2 * pad, h: r.height + 2 * pad };
}

function hudRects(ui, s) {
  const sels = [...s.sel, ...(ui.state?.hasP2?.() && s.p2 ? s.p2 : [])];
  const out = [];
  for (const sel of sels) {
    let el = ui.root.querySelector(sel);
    if (!el) continue;
    if (el.classList.contains('hudbar')) el = el.closest('.meter') ?? el; // ganze Leiste samt Rahmen
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || el.closest('.hidden')) continue;
    out.push(relRect(ui, r));
  }
  return out;
}

/** Marlowe in der Welt: Figur → Bildschirm (Kamera, Zoom, Canvas-Skalierung). [] wenn sie nicht zu sehen ist. */
function marloweRect(ui) {
  const sc = ui.scene;
  const it = sc?.interactables?.find((x) => x.kind === 'npc' && x.def?.id === 'marlowe' && x.active !== false);
  const canvas = sc?.game?.canvas;
  const cam = sc?.cameras?.main;
  if (!it?.sprite || !canvas || !cam) return [];
  const sp = it.sprite;
  const cr = canvas.getBoundingClientRect();
  const k = cr.width / (sc.scale?.width ?? canvas.width);
  const wx = (sp.x - cam.worldView.x) * cam.zoom + cam.x;
  const wy = (sp.y - cam.worldView.y) * cam.zoom + cam.y; // Fußpunkt (origin 0.5, 1)
  const fw = sp.displayWidth * cam.zoom * k;
  const fh = sp.displayHeight * cam.zoom * k;
  const cx = cr.left + wx * k;
  const by = cr.top + wy * k;
  const r = { left: cx - fw / 2, top: by - fh, width: fw, height: fh };
  if (r.left + r.width < cr.left || r.left > cr.right || r.top + r.height < cr.top || r.top > cr.bottom) return [];
  const p = relRect(ui, r, fw * 0.6);
  return [{ ...p, rund: true }];
}

function maskeHtml(ui, ziele) {
  const w = ui.root.clientWidth;
  const h = ui.root.clientHeight;
  const loch = (z) => (z.rund
    ? `<ellipse cx="${z.x + z.w / 2}" cy="${z.y + z.h / 2}" rx="${z.w / 2}" ry="${z.h / 2}"/>`
    : `<rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="3"/>`);
  return `<svg class="it-maske" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">
    <defs><mask id="it-m"><rect width="${w}" height="${h}" fill="#fff"/><g fill="#000">${ziele.map(loch).join('')}</g></mask></defs>
    <rect width="${w}" height="${h}" fill="rgba(4,4,8,0.74)" mask="url(#it-m)"/>
    <g class="it-ring" fill="none">${ziele.map(loch).join('')}</g>
  </svg>`;
}

/** Karte neben das erste Ziel: rechts davon, sonst darunter; immer ganz im Bild. Ohne Ziel mittig unten. */
function platziereKarte(ui, el, ziele) {
  const W = ui.root.clientWidth;
  const H = ui.root.clientHeight;
  el.style.position = 'absolute';
  const kw = Math.min(el.offsetWidth, W - 16);
  const kh = el.offsetHeight;
  if (!ziele.length) { el.style.left = `${(W - kw) / 2}px`; el.style.top = `${Math.max(8, H - kh - 16)}px`; return; }
  const z = ziele[0];
  const gap = 12;
  let x = z.x + z.w + gap;
  let y = z.y;
  if (x + kw > W - 8) { // kein Platz rechts: links oder darunter
    if (z.x - gap - kw >= 8) x = z.x - gap - kw;
    else { x = z.x; y = z.y + z.h + gap; }
  }
  // Mehrere Ziele (Koop: Leiste von Spieler 2 rechts oben): Karte nicht über ein anderes Ziel legen
  if (ziele.length > 1) { x = (W - kw) / 2; y = Math.max(...ziele.map((q) => q.y + q.h)) + gap; }
  x = Math.max(8, Math.min(x, W - kw - 8));
  y = Math.max(8, Math.min(y, H - kh - 8));
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
}
