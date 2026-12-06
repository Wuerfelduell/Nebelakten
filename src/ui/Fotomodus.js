// Fotomodus (Seb 2026-11-29): Spiel anhalten, Oberfläche ausblenden, Kamera frei schieben und in Pixelstufen zoomen,
// Filter im Stil des Spiels (Sepia, Nebel, Nacht) plus Vignette, Wettereffekte an/aus, Bild als PNG speichern.
//
// Aufbau: Eine eigene Ebene (.foto) über #frame zeigt ein Vorschaubild, das jedes Bild aus der Quelle neu zusammengesetzt wird
// (Ausschnitt → ganzzahlig hochskaliert → Filter in Pixeln). Gespeichert wird genau dieses Bild, viermal vergrößert, ohne Glättung.
//  - Am eigenen Rechner (allein, lokaler Koop, Online-Host) ist die Quelle das Spiel-Canvas; die Welt hält an (ui.modal = 'foto'),
//    Schieben bewegt die Kamera der Hälfte, die den Fotomodus geöffnet hat.
//  - Online-Gast: Quelle ist das Video des Hosts. Der Fotomodus bleibt ganz beim Gast (das Spiel des Hosts läuft weiter),
//    Schieben verschiebt dann nur den Ausschnitt im Bild.
// Die Ebene liegt bewusst nicht in #ui: die Oberfläche des Hosts wird zum Gast gespiegelt, der Fotomodus soll das nicht.
// Reine Rechenteile (Filter, Ausschnitt, Dateiname) sind ohne DOM testbar (tests/fotomodus.test.js).
import { tr, watchDom } from '../core/I18n.js';
import { readPads, padEdges } from './PadInput.js';
import { SEASON_NAMES } from '../core/Wetter.js';
import { SPRITE_BASE } from '../world/assets.js';

export const FOTO_ZOOMS = [1, 2, 3, 4];
export const FOTO_FILTER = ['ohne', 'sepia', 'nebel', 'nacht', 'tinte', 'gaslicht'];
const FILTER_NAME = { ohne: 'Ohne', sepia: 'Sepia', nebel: 'Nebel', nacht: 'Nacht', tinte: 'Tinte', gaslicht: 'Gaslicht' };
/** Tinte (Zeitungsdruck): drei Töne, geordnetes 4×4-Raster in 2×2-Blöcken. */
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const TINTE = [[30, 26, 36], [112, 98, 92], [222, 210, 182]];
/** Belegbare Standardtaste des Fotomodus (core/Keymap.js, Aktion p1_photo). */
export const FOTO_KEY = 'KeyK';
/** Zwei-Finger-Zoom: so viel muss sich der Fingerabstand ändern, bis eine Zoomstufe springt. */
export const FOTO_PINCH = 1.3;
/** Texturen der Wettereffekte (Überlagerungen, Stadtwetter, Bodennebel), die „Wetter aus“ versteckt. */
export const WETTER_TEX = /wetter|^ov_(regenschleier|schneefall|nebelbank|mondlicht|gischt)$|^fog_[ab]$/;

/**
 * Ermittler-Posen für schöne Fotos (Seb 2026-12-02): ersetzen die Spielfigur an ihrer Stelle, solange der Fotomodus offen ist.
 * Bilder aus tools/art/posen/posen.py (Spielmaßstab, freigestellt), Fuß unten mittig.
 */
export const FOTO_POSEN = [
  { id: 'hoch', name: 'Laterne hoch', datei: 'characters/posen/pose_ermittler_hoch.png' },
  { id: 'sitzen', name: 'Auf der Mauer', datei: 'characters/posen/pose_ermittler_sitzen.png' },
  { id: 'hinten', name: 'Von hinten', datei: 'characters/posen/pose_ermittler_hinten.png' },
];
export const poseKey = (id) => `pose_ermittler_${id}`;
/** Nächste Pose im Umlauf „keine → hoch → sitzen → hinten → keine“ (d = +1 oder −1). */
export function naechstePose(id, d = 1) {
  const ids = [null, ...FOTO_POSEN.map((p) => p.id)];
  const i = Math.max(0, ids.indexOf(id));
  return ids[(i + d + ids.length) % ids.length];
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** Ausschnitt der Quelle (w × h) bei Zoomstufe z um die Mitte (cx, cy): ganze Pixel, nie über den Rand hinaus. */
export function fotoAusschnitt(w, h, z, cx, cy) {
  const cw = Math.max(1, Math.round(w / z));
  const ch = Math.max(1, Math.round(h / z));
  const sx = Math.round(clamp(cx - cw / 2, 0, w - cw));
  const sy = Math.round(clamp(cy - ch / 2, 0, h - ch));
  return { sx, sy, cw, ch };
}

/** Kleiner, fester Pixel-Zufall (Filmkorn), gleich für gleiche Stelle. */
function korn(x, y) {
  let n = Math.imul(x, 0x27d4eb2d) ^ Math.imul(y + 0x9e37, 0x165667b1);
  n = Math.imul(n ^ (n >>> 15), 0x85ebca6b);
  n = Math.imul(n ^ (n >>> 13), 0xc2b2ae35);
  return (((n ^ (n >>> 16)) >>> 0) & 255) / 255 - 0.5;
}

/**
 * Filter in Pixeln auf RGBA-Daten (Uint8ClampedArray, Breite w, Höhe h). opts: { filter, vignette, t (Sekunden, Nebeldrift) }.
 * Nebel und Vignette rechnen in 2×2-Blöcken und Stufen, damit sie wie Pixelgrafik aussehen statt wie ein weicher Verlauf.
 */
export function fotoFilter(data, w, h, { filter = 'ohne', vignette = false, t = 0 } = {}) {
  if (filter === 'ohne' && !vignette) return data;
  const mx = w / 2, my = h / 2;
  const rmax = Math.hypot(mx, my);
  for (let y = 0; y < h; y++) {
    const by = y >> 1;
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      let r = data[i], g = data[i + 1], b = data[i + 2];
      const bx = x >> 1;
      if (filter === 'sepia') {
        const nr = r * 0.393 + g * 0.769 + b * 0.189;
        const ng = r * 0.349 + g * 0.686 + b * 0.168;
        const nb = r * 0.272 + g * 0.534 + b * 0.131;
        const k = korn(x, y) * 14; // altes Fotopapier
        r = nr * 0.92 + 10 + k; g = ng * 0.9 + 6 + k; b = nb * 0.85 + k;
      } else if (filter === 'nacht') {
        const l = r * 0.3 + g * 0.59 + b * 0.11;
        if (l > 190) { // Lampen und Fenster behalten ihr warmes Licht
          const a = Math.min(1, (l - 190) / 50);
          r = r * a + l * 0.4 * (1 - a); g = g * a + l * 0.52 * (1 - a); b = b * a * 0.8 + (l * 0.8 + 12) * (1 - a);
        } else { r = l * 0.38; g = l * 0.52; b = l * 0.86 + 14; }
      } else if (filter === 'nebel') {
        // Bodennebel: unten dichter, treibende Bänke in Blöcken, in 8 Stufen
        const bank = Math.sin(bx * 0.03 + by * 0.11 + t * 0.3) * 0.08 + Math.sin(bx * 0.013 - by * 0.05 - t * 0.12) * 0.06; // lange, flache Schwaden
        const f = Math.round(clamp(0.18 + 0.38 * (y / h) + bank, 0, 0.7) * 8) / 8;
        const l = r * 0.3 + g * 0.59 + b * 0.11;
        r = (r * 0.6 + l * 0.4) * (1 - f) + 196 * f; g = (g * 0.6 + l * 0.4) * (1 - f) + 206 * f; b = (b * 0.6 + l * 0.4) * (1 - f) + 212 * f;
      } else if (filter === 'tinte') {
        // Zeitungsdruck in Druckerschwärze auf vergilbtem Papier
        const l = Math.min(1, Math.pow((r * 0.3 + g * 0.59 + b * 0.11) / 255, 0.7) * 1.15); // aufgehellt, damit dunkle Räume lesbar bleiben
        const th = (BAYER4[(by & 3) * 4 + (bx & 3)] + 0.5) / 16;
        const c = TINTE[Math.min(2, Math.floor(l * 2 + th))];
        r = c[0]; g = c[1]; b = c[2];
      } else if (filter === 'gaslicht') {
        // Warmes Gaslaternenlicht: Bernstein, Blau gedämpft, Lichter leicht überstrahlt
        const l = r * 0.3 + g * 0.59 + b * 0.11;
        const glanz = l > 170 ? (l - 170) * 0.35 : 0;
        r = r * 0.85 + l * 0.35 + 18 + glanz; g = g * 0.8 + l * 0.18 + 6 + glanz * 0.8; b = b * 0.55 + l * 0.05 + glanz * 0.3;
      }
      if (vignette) {
        const d = Math.hypot(bx * 2 + 1 - mx, (by * 2 + 1 - my) * 1.25) / rmax;
        const v = Math.round(clamp((d - 0.55) / 0.5, 0, 1) * 6) / 6 * 0.78;
        r *= 1 - v; g *= 1 - v; b *= 1 - v * 0.85;
      }
      data[i] = r; data[i + 1] = g; data[i + 2] = b; // Uint8ClampedArray rundet und kappt selbst
    }
  }
  return data;
}

/** Dateiname des Fotos: nebelakten-foto-JJJJMMTT-hhmmss.png (Ortszeit). */
export function fotoDateiname(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `nebelakten-foto-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}.png`;
}

/**
 * Bildunterschrift des Beweisfoto-Rahmens: „Ort · Jahreszeit, Tag n“. Fehlende Teile fallen weg (Online-Gast kennt sie nicht).
 * t: Übersetzer (tr), damit Ort, Jahreszeit und „Tag“ in der gewählten Sprache stehen.
 */
export function fotoUnterschrift({ ort = '', jahreszeit = '', tag = null } = {}, t = (x) => x) {
  const wann = [jahreszeit ? t(jahreszeit) : '', tag ? `${t('Tag')} ${tag}` : ''].filter(Boolean).join(', ');
  return [ort ? t(ort) : '', wann].filter(Boolean).join(' · ');
}

/** Maße des Rahmens bei einem Bild w × h: Rand, untere Leiste, Schriftgröße (ganze Pixel). */
export function fotoRahmenMasse(w, h) {
  const rand = Math.max(3, Math.round(h * 0.03));
  const unten = Math.max(10, Math.round(h * 0.085));
  return { rand, unten, schrift: Math.max(7, Math.round(unten * 0.62)) };
}

/** Vergrößerung beim Speichern: das Bild wird mindestens 1920 Pixel breit (480er Spielbild → ×4). */
export const fotoSpeicherFaktor = (w) => Math.max(1, Math.round(1920 / Math.max(1, w)));

// --- Ebene im Spiel ------------------------------------------------------------------------------------------------

const icon = (k) => `<span class="key">${k}</span>`;

/** Wettereffekte einer Szene ein-/ausblenden. Gibt eine Funktion zurück, die den alten Zustand wiederherstellt. */
function wetterAus(scene) {
  const fx = scene.wetterFx;
  const eigen = new Set([fx?.g, fx?.fogG, fx?.veil].filter(Boolean));
  const list = (scene.children?.list ?? []).filter((o) => eigen.has(o) || WETTER_TEX.test(o.texture?.key ?? ''));
  const vorher = list.map((o) => [o, o.visible]);
  for (const o of list) o.setVisible(false);
  return () => { for (const [o, v] of vorher) if (o.scene) o.setVisible(v); };
}

/** Text ohne Kantenglättung zeichnen (scharfe Pixelschrift auch im kleinen Spielbild). */
function pixelText(ctx, text, x, y, font, color, align = 'left') {
  const m = document.createElement('canvas').getContext('2d');
  m.font = font;
  const tw = Math.ceil(m.measureText(text).width) + 2;
  const th = Math.ceil(parseInt(font, 10) * 1.4) + 2;
  const c = Object.assign(document.createElement('canvas'), { width: Math.max(1, tw), height: th });
  const cx = c.getContext('2d');
  cx.font = font; cx.fillStyle = color; cx.textBaseline = 'middle';
  cx.fillText(text, 1, th / 2);
  const img = cx.getImageData(0, 0, c.width, c.height);
  for (let i = 3; i < img.data.length; i += 4) img.data[i] = img.data[i] >= 110 ? 255 : 0;
  cx.putImageData(img, 0, 0);
  ctx.drawImage(c, Math.round(align === 'right' ? x - tw : x), Math.round(y - th / 2));
}

/** Beweisfoto-Rahmen: vergilbtes Papier rundum, unten Ort und Tag in Tinte, rechts ein roter Stempel. */
function rahmenZeichnen(ctx, w, h, text) {
  const { rand, unten, schrift } = fotoRahmenMasse(w, h);
  const papier = '#d8ccb0', tinte = '#2a2430';
  ctx.fillStyle = papier;
  ctx.fillRect(0, 0, w, rand); ctx.fillRect(0, 0, rand, h); ctx.fillRect(w - rand, 0, rand, h); ctx.fillRect(0, h - unten, w, unten);
  ctx.fillStyle = '#a8987a'; // feine Kante zum Bild
  ctx.fillRect(rand - 1, rand - 1, w - 2 * rand + 2, 1); ctx.fillRect(rand - 1, h - unten, w - 2 * rand + 2, 1);
  ctx.fillRect(rand - 1, rand - 1, 1, h - unten - rand + 2); ctx.fillRect(w - rand, rand - 1, 1, h - unten - rand + 2);
  const font = `${schrift}px 'Pixelify Sans', monospace`;
  const my = h - unten / 2;
  if (text) pixelText(ctx, text, rand + 2, my, font, tinte);
  const stempel = tr('Beweisfoto').toUpperCase();
  const sf = `${Math.max(6, schrift - 1)}px 'Pixelify Sans', monospace`;
  const m = ctx.measureText ? (ctx.font = sf, Math.ceil(ctx.measureText(stempel).width)) : 40;
  const sx = w - rand - m - 8, sh = Math.round(schrift * 1.3);
  ctx.fillStyle = '#9a2a24';
  ctx.fillRect(sx, Math.round(my - sh / 2), m + 6, 1); ctx.fillRect(sx, Math.round(my + sh / 2), m + 6, 1);
  ctx.fillRect(sx, Math.round(my - sh / 2), 1, sh); ctx.fillRect(sx + m + 5, Math.round(my - sh / 2), 1, sh + 1);
  pixelText(ctx, stempel, sx + 2, my, sf, '#9a2a24');
}

/** Spielfiguren (beide Spieler, Ausrüstung darüber, Auren) ausblenden. Gibt die Wiederherstellung zurück. */
function figurenAus(scene) {
  const list = [scene.player, scene.p2, ...(scene.gearOverlay?.layers?.[1] ?? []), ...(scene.gearOverlay?.layers?.[2] ?? []),
    ...Object.values(scene.auras ?? {})].filter((o) => o && typeof o.setVisible === 'function');
  const vorher = list.map((o) => [o, o.visible]);
  for (const o of list) o.setVisible(false);
  return () => { for (const [o, v] of vorher) if (o.scene) o.setVisible(v); };
}

/**
 * Fotomodus öffnen. ui: die Oberfläche (Ui). Gibt das Steuerobjekt zurück (auch als ui.foto erreichbar) oder null,
 * wenn gerade nichts zu fotografieren ist (Kampf außerhalb des eigenen Zugs, Ladebildschirm, kein Spiel).
 */
export function fotoStart(ui) {
  if (ui.foto) return ui.foto;
  const frame = typeof document !== 'undefined' ? document.getElementById('frame') : null;
  if (!frame) return null;
  const guest = !!ui.netGuest;
  // Im Kampf (Seb 2026-12-03, Taste Tab oder K): nur, solange ihr am Zug seid; dort läuft keine Zeit, kein Abwehrfenster
  const kampf = !guest && !!ui.combatScene;
  let video = null;
  let scene = null;
  if (guest) {
    video = frame.querySelector('video.net-video');
    if (!video || !video.videoWidth) return null;
  } else if (kampf) {
    if (ui.modal !== 'combat' || ui.combatScene.phase !== 'menu' || ui.booting) return null;
    scene = ui.combatScene;
    if (!scene?.cameras?.main || !scene.sys?.isActive?.()) return null;
  } else {
    if (ui.modal === 'pause') ui.close(); // aus dem Pausenmenü
    if (ui.modal || !ui.scene || ui.combatScene || ui.booting) return null;
    scene = (ui.halves && ui.actScene?.(ui.actor)) || ui.scene;
    if (!scene?.cameras?.main || !scene.sys?.isActive?.()) return null;
  }
  const game = scene?.game ?? null;
  const srcEl = guest ? video : game.canvas;
  const w = guest ? video.videoWidth : game.canvas.width;
  const h = guest ? video.videoHeight : game.canvas.height;

  // Quelle (eingefroren oder laufend) und Ausgabe in voller Spielauflösung
  const src = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const sctx = src.getContext('2d', { willReadFrequently: false });
  const el = document.createElement('div');
  el.className = 'foto';
  el.innerHTML = `
    <canvas class="foto-bild" width="${w}" height="${h}"></canvas>
    <div class="foto-raster"></div>
    <div class="foto-blitz"></div>
    <div class="foto-leiste">
      <span class="foto-titel">Fotomodus</span>
      <button type="button" data-f="zoomout" title="Herauszoomen">−</button>
      <span class="foto-zoom" data-no-tr>×1</span>
      <button type="button" data-f="zoomin" title="Hineinzoomen">+</button>
      <button type="button" data-f="filter"><span class="no-touch">${icon('F')} </span><span>Filter</span>: <b class="foto-filter">Ohne</b></button>
      <button type="button" data-f="vignette"><span class="no-touch">${icon('V')} </span><span>Vignette</span></button>
      ${guest ? '' : `<button type="button" data-f="wetter" class="an"><span class="no-touch">${icon('R')} </span><span>Wetter</span></button>`}
      ${guest || kampf ? '' : `<button type="button" data-f="pose"><span class="no-touch">${icon('P')} </span><span>Pose</span>: <b class="foto-pose">Keine</b></button>`}
      ${guest || kampf ? '' : `<button type="button" data-f="spiegeln" title="Pose spiegeln"><span class="no-touch">${icon('M')} </span><span>Spiegeln</span></button>`}
      ${guest ? '' : `<button type="button" data-f="figuren" class="an"><span class="no-touch">${icon('H')} </span><span>Figuren</span></button>`}
      <button type="button" data-f="rahmen"><span class="no-touch">${icon('C')} </span><span>Rahmen</span></button>
      <button type="button" data-f="raster"><span class="no-touch">${icon('T')} </span><span>Gitter</span></button>
      <button type="button" data-f="stand"><span class="no-touch">${icon('G')} </span><span>Standbild</span></button>
      <button type="button" data-f="foto" class="foto-ausloeser"><span class="no-touch">${icon('Leertaste')} </span><span>Foto speichern</span></button>
      <button type="button" data-f="leiste" title="Leiste ausblenden"><span class="no-touch">${icon('Tab')} </span><span>Leiste</span></button>
      <button type="button" data-f="ende"><span class="no-touch">${icon('Esc')} </span><span>Beenden</span></button>
    </div>
    <div class="foto-hilfe no-touch"><span class="key">WASD</span> / <span class="key">↑</span><span class="key">↓</span><span class="key">←</span><span class="key">→</span> <span>Kamera schieben</span> · <span class="key">Q</span> <span class="key">E</span> <span>oder Mausrad: Zoom</span> · <span>Ziehen mit der Maus</span> · <span class="key">⇧</span><span class="key">F</span> <span>Filter zurück</span>${guest || kampf ? '' : ` · <span class="key">⇧</span><span class="key">P</span> <span>Pose zurück</span>`}</div>
    <div class="foto-hilfe pad-only"><span>Gamepad:</span> <span class="key" data-k="-">Stick</span> <span>Kamera</span> · <span class="key" data-pad="LB" data-pad-fest>LB</span><span class="key" data-pad="RB" data-pad-fest>RB</span> <span>Zoom</span> · <span class="key" data-pad="A" data-pad-fest>A</span> <span>Foto</span> · <span class="key" data-pad="X" data-pad-fest>X</span> <span>Filter</span> · <span class="key" data-pad="Y" data-pad-fest>Y</span> <span>Vignette</span> · <span class="key" data-pad="LT" data-pad-fest>LT</span> <span>Wetter</span> · <span class="key" data-pad="RT" data-pad-fest>RT</span> <span>Standbild</span> · <span class="key" data-pad="L3" data-pad-fest>L3</span> <span>Rahmen</span> · <span class="key" data-pad="R3" data-pad-fest>R3</span> <span>Figuren</span> ·${guest || kampf ? '' : ` <span class="key" data-pad="Start" data-pad-fest>Start</span> <span>Pose</span> ·`} <span class="key" data-pad="Select" data-pad-fest>Select</span> <span>Leiste</span> · <span class="key" data-pad="B" data-pad-fest>B</span> <span>Beenden</span></div>
    <div class="foto-hilfe touch-only"><span>Ziehen: Kamera schieben</span> · <span>Zwei Finger: Zoom</span></div>
    <div class="foto-meldung"></div>`;
  frame.appendChild(el);
  frame.classList.add('foto-an');
  watchDom(el);
  const bild = el.querySelector('.foto-bild');
  const out = bild.getContext('2d', { willReadFrequently: true });
  out.imageSmoothingEnabled = false;

  const cam = scene?.cameras.main ?? null;
  // Mitte des Ausschnitts: die Mitte der eigenen Hälfte (Splitscreen) bzw. des Bildes
  const home = cam ? { x: cam.x + cam.width / 2, y: cam.y + cam.height / 2 } : { x: w / 2, y: h / 2 };
  const st = { zoom: 1, filter: 'ohne', vignette: false, rahmen: false, raster: false, figuren: true, pose: null, spiegeln: false, wetter: true, stand: guest, leiste: true, cx: home.x, cy: home.y, t: 0 };
  if (cam) cam.stopFollow();
  const camVorher = cam ? [cam.scrollX, cam.scrollY] : null; // Kampfbühne: Kamera danach wieder genau zurück
  let wetterZurueck = null;
  let figurenZurueck = null;
  // Pose: eigenes Bild an der Stelle des Ermittlers, die Figur selbst (mit Ausrüstung) ist so lange unsichtbar
  let poseBild = null;
  let poseZurueck = null;
  const poseSetzen = () => {
    poseBild?.destroy(); poseBild = null;
    poseZurueck?.(); poseZurueck = null;
    const p = FOTO_POSEN.find((x) => x.id === st.pose);
    const pl = scene?.player;
    if (!p || !pl || kampf) return; // Posen nur in der Welt
    const key = poseKey(p.id);
    if (!scene.textures.exists(key)) { // beim ersten Mal nachladen, danach gleich anzeigen
      scene.load.image(key, SPRITE_BASE + p.datei);
      scene.load.once('complete', () => { if (ui.foto === ctl && st.pose === p.id && scene.textures.exists(key)) poseSetzen(); });
      scene.load.start();
      return;
    }
    const verdeckt = [pl, ...(scene.gearOverlay?.layers?.[1] ?? [])].filter((o) => o && typeof o.setVisible === 'function');
    const vorher = verdeckt.map((o) => [o, o.visible]);
    for (const o of verdeckt) o.setVisible(false);
    poseZurueck = () => { for (const [o, v] of vorher) if (o.scene) o.setVisible(v); };
    poseBild = scene.add.image(Math.round(pl.x), Math.round(pl.y) + 1, key).setOrigin(0.5, 1).setDepth(pl.depth)
      .setFlipX(st.spiegeln).setVisible(st.figuren);
  };
  // Bildunterschrift für den Rahmen: Ort und Spieltag (am eigenen Rechner bekannt)
  const unterschrift = () => {
    if (guest) return '';
    try {
      const s = ui.state;
      return fotoUnterschrift({ ort: (kampf ? ui.scene : scene)?.mapDef?.name ?? '', jahreszeit: SEASON_NAMES[s?.season?.()] ?? '', tag: s?.seasonDay?.() ?? null }, tr);
    } catch { return ''; }
  };
  if (guest) { try { video.pause(); } catch { /* egal */ } }

  // Laufendes Spielbild übernehmen: direkt nach dem Zeichnen, solange der WebGL-Puffer noch gilt
  const grab = () => { if (!st.stand) { try { sctx.drawImage(srcEl, 0, 0, w, h); } catch { /* Quelle noch nicht bereit */ } } };
  if (game) game.events.on('postrender', grab);
  else grab();
  if (guest) { st.stand = true; }

  const held = new Set();
  let last = performance.now();
  let loop = 0;
  const pan = (dx, dy) => { // dx, dy in Pixeln des Spielbilds (vor dem Zoom)
    if (cam && !st.stand) { cam.scrollX += dx; cam.scrollY += dy; clampCam(); }
    else { st.cx += dx; st.cy += dy; }
  };
  const clampCam = () => { // Kamera bleibt in den Kartengrenzen (setBounds), Phaser kappt beim nächsten Zeichnen; hier für ruhige Werte
    const b = cam._bounds;
    if (cam.useBounds && b) {
      cam.scrollX = clamp(cam.scrollX, b.x, Math.max(b.x, b.right - cam.width));
      cam.scrollY = clamp(cam.scrollY, b.y, Math.max(b.y, b.bottom - cam.height));
    }
  };
  const compose = () => {
    const { sx, sy, cw, ch } = fotoAusschnitt(w, h, st.zoom, st.cx, st.cy);
    st.cx = clamp(st.cx, cw / 2, w - cw / 2); st.cy = clamp(st.cy, ch / 2, h - ch / 2);
    out.clearRect(0, 0, w, h);
    out.drawImage(src, sx, sy, cw, ch, 0, 0, w, h);
    if (st.filter !== 'ohne' || st.vignette) {
      const img = out.getImageData(0, 0, w, h);
      fotoFilter(img.data, w, h, { filter: st.filter, vignette: st.vignette, t: st.t });
      out.putImageData(img, 0, 0);
    }
    if (st.rahmen) rahmenZeichnen(out, w, h, unterschrift());
  };
  const tick = (now) => {
    loop = requestAnimationFrame(tick);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (!st.stand) st.t += dt;
    const v = 140 * dt / st.zoom;
    const dx = (held.has('KeyD') || held.has('ArrowRight') ? 1 : 0) - (held.has('KeyA') || held.has('ArrowLeft') ? 1 : 0);
    const dy = (held.has('KeyS') || held.has('ArrowDown') ? 1 : 0) - (held.has('KeyW') || held.has('ArrowUp') ? 1 : 0);
    if (dx || dy) pan(dx * v, dy * v);
    padStep(now, dt);
    if (!ui.foto) return; // per Gamepad beendet
    if (!game && !st.stand) grab();
    compose();
  };
  loop = requestAnimationFrame(tick);

  // Gamepad (alle angeschlossenen): linker Stick/Steuerkreuz schieben (analog), rechter Stick schneller, LB/RB Zoom,
  // A Foto, X Filter, Y Vignette, LT Wetter, RT Standbild, Select Leiste, B oder Start beenden.
  // Gehaltene Knöpfe beim Öffnen (A im Pausenmenü) zählen nicht als neuer Druck.
  const padFresh = padEdges();
  const PAD_ACT = { a: 'foto', x: 'filter', y: 'vignette', lt: 'wetter', rt: 'stand', back: 'leiste', lb: 'zoomout', rb: 'zoomin', ls: 'rahmen', rs: 'figuren', b: 'ende', start: guest || kampf ? 'ende' : 'pose' };
  const padStep = (now, dt) => {
    const p = readPads();
    if (!p) return;
    const fresh = padFresh(p, now);
    const dz = (v) => (Math.abs(v) > 0.2 ? v : 0);
    const sx = dz(p.lx) + dz(p.rx) * 2 + (p.right && !dz(p.lx) ? 1 : 0) - (p.left && !dz(p.lx) ? 1 : 0);
    const sy = dz(p.ly) + dz(p.ry) * 2 + (p.down && !dz(p.ly) ? 1 : 0) - (p.up && !dz(p.ly) ? 1 : 0);
    if (sx || sy) { const v = 140 * dt / st.zoom; pan(sx * v, sy * v); }
    for (const [k, f] of Object.entries(PAD_ACT)) {
      if (fresh[k] && ui.foto) act(f);
    }
  };
  const $ = (s) => el.querySelector(s);
  const melde = (text) => {
    const m = $('.foto-meldung');
    m.textContent = tr(text);
    m.classList.remove('zeigen');
    void m.offsetWidth;
    m.classList.add('zeigen');
  };
  const anzeigen = () => {
    $('.foto-zoom').textContent = `×${st.zoom}`;
    $('.foto-filter').textContent = tr(FILTER_NAME[st.filter]);
    el.querySelector('[data-f=vignette]').classList.toggle('an', st.vignette);
    el.querySelector('[data-f=wetter]')?.classList.toggle('an', st.wetter);
    el.querySelector('[data-f=figuren]')?.classList.toggle('an', st.figuren);
    const pz = el.querySelector('.foto-pose');
    if (pz) pz.textContent = tr(FOTO_POSEN.find((p) => p.id === st.pose)?.name ?? 'Keine');
    el.querySelector('[data-f=pose]')?.classList.toggle('an', !!st.pose);
    el.querySelector('[data-f=spiegeln]')?.classList.toggle('an', st.spiegeln);
    el.querySelector('[data-f=rahmen]').classList.toggle('an', st.rahmen);
    el.querySelector('[data-f=raster]').classList.toggle('an', st.raster);
    el.classList.toggle('mit-raster', st.raster);
    el.querySelector('[data-f=stand]').classList.toggle('an', st.stand);
    el.classList.toggle('ohne-leiste', !st.leiste);
  };
  const zoom = (d) => {
    const i = clamp(FOTO_ZOOMS.indexOf(st.zoom) + d, 0, FOTO_ZOOMS.length - 1);
    if (FOTO_ZOOMS[i] === st.zoom) return;
    st.zoom = FOTO_ZOOMS[i];
    if (st.zoom === 1 && cam && !st.stand) { st.cx = home.x; st.cy = home.y; }
    anzeigen();
  };
  const speichern = () => {
    compose();
    const k = fotoSpeicherFaktor(w);
    const big = Object.assign(document.createElement('canvas'), { width: w * k, height: h * k });
    const bctx = big.getContext('2d');
    bctx.imageSmoothingEnabled = false;
    bctx.drawImage(bild, 0, 0, w * k, h * k);
    const blitz = $('.foto-blitz');
    blitz.classList.remove('zeigen'); void blitz.offsetWidth; blitz.classList.add('zeigen');
    ui.sfx?.('ui_foto_ausloeser'); // 29.11.: eigener Verschlussklang
    const fertig = (blob) => {
      if (!blob) { melde('Foto ließ sich nicht speichern.'); return; }
      const url = URL.createObjectURL(blob);
      const a = Object.assign(document.createElement('a'), { href: url, download: fotoDateiname() });
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      melde('Foto gespeichert');
    };
    try { big.toBlob(fertig, 'image/png'); } catch { melde('Foto ließ sich nicht speichern.'); }
  };
  const act = (f) => {
    if (f === 'zoomin') zoom(1);
    else if (f === 'zoomout') zoom(-1);
    else if (f === 'filter') st.filter = FOTO_FILTER[(FOTO_FILTER.indexOf(st.filter) + 1) % FOTO_FILTER.length];
    else if (f === 'filterzurueck') st.filter = FOTO_FILTER[(FOTO_FILTER.indexOf(st.filter) + FOTO_FILTER.length - 1) % FOTO_FILTER.length];
    else if (f === 'rahmen') st.rahmen = !st.rahmen;
    else if (f === 'raster') st.raster = !st.raster;
    else if (f === 'figuren' && scene) {
      st.figuren = !st.figuren;
      if (st.figuren) { figurenZurueck?.(); figurenZurueck = null; } else figurenZurueck = figurenAus(scene);
      poseBild?.setVisible(st.figuren);
    }
    else if ((f === 'pose' || f === 'posezurueck') && scene) { st.pose = naechstePose(st.pose, f === 'pose' ? 1 : -1); poseSetzen(); }
    else if (f === 'spiegeln' && scene) { st.spiegeln = !st.spiegeln; poseBild?.setFlipX(st.spiegeln); }
    else if (f === 'vignette') st.vignette = !st.vignette;
    else if (f === 'wetter' && scene) {
      st.wetter = !st.wetter;
      if (st.wetter) { wetterZurueck?.(); wetterZurueck = null; } else wetterZurueck = wetterAus(scene);
    } else if (f === 'stand') {
      st.stand = !st.stand;
      if (!st.stand && guest) { try { video.play(); } catch { /* egal */ } }
      if (st.stand && guest) { try { video.pause(); } catch { /* egal */ } }
      if (!st.stand && cam) { st.cx = home.x; st.cy = home.y; } // Kamera schiebt wieder selbst
    } else if (f === 'foto') speichern();
    else if (f === 'leiste') st.leiste = !st.leiste;
    else if (f === 'ende') { ctl.close(); return; }
    anzeigen();
  };

  // Tasten: nur echte (oder von der Tastenbelegung umgeleitete) Tasten dieses Rechners, keine des Online-Gastes
  const own = (e) => (e.isTrusted || e.keymapped) && !e.fromGuest;
  const KEY_ACT = { KeyE: 'zoomin', Equal: 'zoomin', NumpadAdd: 'zoomin', BracketRight: 'zoomin', KeyQ: 'zoomout', Minus: 'zoomout', NumpadSubtract: 'zoomout', Slash: 'zoomout',
    KeyF: 'filter', KeyV: 'vignette', KeyC: 'rahmen', KeyH: 'figuren', KeyP: 'pose', KeyM: 'spiegeln', KeyT: 'raster', KeyR: 'wetter', KeyG: 'stand', Space: 'foto', Enter: 'foto', Tab: 'leiste', Escape: 'ende', [FOTO_KEY]: 'ende' };
  const onDown = (e) => {
    if (!own(e)) return;
    e.preventDefault();
    e.stopPropagation();
    if (/^(Key[WASD]|Arrow)/.test(e.code)) { held.add(e.code); return; }
    if (e.repeat) return;
    const f = e.code === 'KeyF' && e.shiftKey ? 'filterzurueck' : e.code === 'KeyP' && e.shiftKey ? 'posezurueck' : KEY_ACT[e.code];
    if (f) act(f);
  };
  const onUp = (e) => { if (!own(e)) return; held.delete(e.code); e.stopPropagation(); };
  const onBlur = () => held.clear();
  window.addEventListener('keydown', onDown, true);
  window.addEventListener('keyup', onUp, true);
  window.addEventListener('blur', onBlur);

  // Knöpfe, Ziehen (Maus/Finger) und Mausrad
  el.addEventListener('click', (e) => {
    const b = e.target.closest?.('[data-f]');
    if (b) { e.stopPropagation(); act(b.dataset.f); } else if (!st.leiste && !e.target.closest?.('.foto-leiste')) { st.leiste = true; anzeigen(); }
  });
  // Zwei Finger: auseinander = hineinzoomen, zusammen = herauszoomen (in Pixelstufen, je deutlicher Bewegung eine Stufe)
  let drag = null;
  const finger = new Map();
  let pinch = null;
  const abstand = () => { const [a, b] = [...finger.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
  bild.addEventListener('pointerdown', (e) => {
    finger.set(e.pointerId, { x: e.clientX, y: e.clientY });
    bild.setPointerCapture?.(e.pointerId);
    if (finger.size === 2) { drag = null; pinch = abstand(); } else if (finger.size === 1) drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  bild.addEventListener('pointermove', (e) => {
    if (finger.has(e.pointerId)) finger.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && finger.size === 2) {
      const d = abstand();
      if (d / pinch > FOTO_PINCH) { zoom(1); pinch = d; } else if (pinch / d > FOTO_PINCH) { zoom(-1); pinch = d; }
      return;
    }
    if (!drag || drag.id !== e.pointerId) return;
    const scale = bild.getBoundingClientRect().width / w * st.zoom; // CSS-Pixel je Spielpixel
    pan(-(e.clientX - drag.x) / scale, -(e.clientY - drag.y) / scale);
    drag.x = e.clientX; drag.y = e.clientY;
  });
  const dragEnd = (e) => {
    finger.delete(e.pointerId);
    if (finger.size < 2) pinch = null;
    if (drag?.id === e.pointerId || finger.size === 0) drag = null;
  };
  bild.addEventListener('pointerup', dragEnd);
  bild.addEventListener('pointercancel', dragEnd);
  let wheelAt = 0;
  el.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (performance.now() < wheelAt) return;
    wheelAt = performance.now() + 120;
    zoom(e.deltaY < 0 ? 1 : -1);
  }, { passive: false });

  if (!guest) { ui.modal = 'foto'; ui.setPrompt?.(null); }
  ui.netGuestConn?.onBlur?.(); // Online-Gast: gehaltene Tasten beim Host loslassen
  anzeigen();
  ui.sfx?.('ui_klick');

  const ctl = {
    state: st,
    close() {
      if (ui.foto !== ctl) return;
      ui.foto = null;
      cancelAnimationFrame(loop);
      window.removeEventListener('keydown', onDown, true);
      window.removeEventListener('keyup', onUp, true);
      window.removeEventListener('blur', onBlur);
      if (game) game.events.off('postrender', grab);
      wetterZurueck?.();
      figurenZurueck?.();
      poseBild?.destroy(); poseZurueck?.();
      if (kampf && cam && camVorher) { cam.scrollX = camVorher[0]; cam.scrollY = camVorher[1]; }
      else if (cam && scene.camTarget && scene.sys?.isActive?.()) cam.startFollow(scene.camTarget, true, 0.12, 0.12);
      if (guest) { try { video.play(); } catch { /* egal */ } }
      el.remove();
      frame.classList.remove('foto-an');
      if (kampf) { if (ui.modal === 'foto') { ui.modal = 'combat'; ui.blockedUntil = performance.now() + 150; } } // Kampf läuft weiter, Menü bleibt stehen
      else if (!guest && ui.modal === 'foto') ui.close();
    },
  };
  ui.foto = ctl;
  return ctl;
}
