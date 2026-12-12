/**
 * Boss-Zwischenszene (Seb 05.12.2026, Codex GJ–GP, Daten in data/bossSzenen.js): 2–4 Sekunden aus Einzelbildern.
 * Kampfbild als Hintergrund, darüber die Figur-Frames (gehalten und kurz überblendet), zwei Effekt-Ebenen, die ein- und ausflackern,
 * eine langsame Kamerafahrt über alles, ein Lichtblitz beim Umschlag und zum Schluss wahlweise ein harter Schnitt auf die Nahaufnahme.
 * Alles in HTML (Bilder + CSS), damit der Online-Gast die Szene gespiegelt mitsieht. Esc / B überspringt, E / A auch.
 * Fenster-Art 'bossszene' (Ui.onKey → bsKey, MenuPad: wie Meldungen).
 */
import { BOSS_SZENEN, bossSzeneBilder, bossSzeneAblauf } from '../data/bossSzenen.js';
import { SPRITE_BASE } from '../world/assets.js';
import { esc } from './esc.js';
import { ZW_TEXTE } from '../data/zwischenszenen.js';

const laden = (url) => new Promise((ok) => {
  const img = new Image();
  const t = setTimeout(() => ok(false), 2500); // langsame Leitung: lieber ohne das Bild weiter als hängen
  img.onload = () => { clearTimeout(t); ok(true); };
  img.onerror = () => { clearTimeout(t); ok(false); };
  img.src = url;
});

/** Alle Bilder da? (Fehlen sie, gibt es keine Szene: der Kampf beginnt einfach.) */
export async function bossSzeneBereit(key) {
  if (!BOSS_SZENEN[key]) return false;
  const b = bossSzeneBilder(key);
  const urls = [b.bg, ...b.figur, ...b.fx, ...(b.nah ? [b.nah] : [])].map((p) => SPRITE_BASE + p);
  const ok = await Promise.all(urls.map(laden));
  return ok.every(Boolean);
}

/**
 * Spielt die Szene ab; onDone kommt genau einmal (auch beim Überspringen oder wenn Bilder fehlen).
 * Das Fenster öffnet sofort (schwarz), die Bilder laden dahinter. `ersetzen`: onDone öffnet selbst das nächste Fenster
 * (Siegesmeldung), dann schließt die Szene nicht über Ui.close, damit keine vorgemerkte Tafel (Schlussbild) dazwischenrutscht.
 */
export function zeigeBossSzene(ui, key, onDone, { ersetzen = false } = {}) {
  const bs = { key, fertig: false, timer: [], onDone, ersetzen };
  ui.bs = bs;
  const b = bossSzeneBilder(key);
  const a = bossSzeneAblauf(key);
  const u = (p) => esc(SPRITE_BASE + p);
  const el = ui.open('bossszene', `
    <div class="bs-buehne">
      <div class="bs-kamera" style="--bs-dauer:${a.nah ? a.nah.t : a.ende}ms;--bs-blend:${a.ueberblenden}ms">
        <img class="bs-bg" src="${u(b.bg)}" alt="">
        ${b.figur.map((p, i) => `<img class="bs-fig" data-n="${i}" src="${u(p)}" alt="">`).join('')}
        ${b.fx.map((p, i) => `<img class="bs-fx" data-i="${i}" src="${u(p)}" alt="">`).join('')}
        <div class="bs-blitz"></div>
      </div>
      ${b.nah ? `<img class="bs-nah" src="${u(b.nah)}" alt="">` : ''}
      <div class="zw-balken oben"></div><div class="zw-balken unten"></div>
      <div class="zw-knoepfe bs-knoepfe">
        <button class="zw-skip" data-act="skip">${esc(ZW_TEXTE.ueberspringen)} <span class="key">Esc</span><span class="key pad-only" data-pad="B" data-pad-fest>B</span></button>
      </div>
    </div>`, 'zw bs');
  bs.el = el;
  el.querySelector('[data-act=skip]').onclick = (e) => { e.stopPropagation(); bsUeberspringen(ui); };
  bossSzeneBereit(key).then((ok) => {
    if (bs.fertig) return;
    if (!ok || ui.bs !== bs || ui.modal !== 'bossszene') { abschluss(ui, bs); return; }
    starten(ui, bs, el, a);
  });
  return bs;
}

function starten(ui, bs, el, a) {
  el.querySelector('.bs-buehne')?.classList.add('bereit');
  const figs = [...el.querySelectorAll('.bs-fig')];
  const fxs = [...el.querySelectorAll('.bs-fx')];
  const nach = (ms, fn) => bs.timer.push(setTimeout(() => { if (!bs.fertig) fn(); }, ms));
  const zeige = (n) => figs.forEach((f, i) => f.classList.toggle('an', i === n));
  requestAnimationFrame(() => el.querySelector('.bs-kamera')?.classList.add('faehrt'));
  a.frames.forEach((f, n) => nach(f.t, () => zeige(n)));
  for (const s of a.schleife) nach(s.t, () => zeige(s.n));
  for (const f of a.fx) {
    nach(f.an, () => fxs[f.i]?.classList.add('an'));
    nach(f.aus, () => fxs[f.i]?.classList.remove('an'));
  }
  if (a.blitz != null) nach(a.blitz, () => {
    const blitz = el.querySelector('.bs-blitz');
    blitz.classList.add('an');
    el.querySelector('.bs-kamera').classList.add('ruck');
  });
  if (a.nah) nach(a.nah.t, () => el.querySelector('.bs-nah')?.classList.add('an'));
  nach(a.ende, () => abschluss(ui, bs));
}

export function bsUeberspringen(ui) {
  if (ui.bs) abschluss(ui, ui.bs);
}

function abschluss(ui, bs) {
  if (bs.fertig) return;
  bs.fertig = true;
  bs.timer.forEach(clearTimeout);
  if (ui.bs === bs) ui.bs = null;
  if (ui.modal === 'bossszene') {
    if (bs.ersetzen) { ui.modal = null; ui.layer.innerHTML = ''; } else ui.close();
  }
  try { bs.onDone?.(); } catch (e) { console.warn('Boss-Zwischenszene:', e); }
}

/** Tasten: Esc, E, Enter, Leertaste überspringen (die Szene ist kurz, „weiter“ heißt hier „fertig“). */
export function bsKey(ui, k) {
  if (!ui.bs) { ui.close(); return true; }
  if (k === 'escape' || k === 'e' || k === 'enter' || k === ' ') { bsUeberspringen(ui); return true; }
  return false;
}
