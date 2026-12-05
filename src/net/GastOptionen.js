// Online-Koop: Optionen des Gastes. Der Gast sieht nur Bild und Ton des Hosts; was er hier einstellt, gilt nur bei ihm:
// Lautstärke des Host-Tons, Vollbild und die Sprache seiner Anzeige. Das Fenster liegt über dem Spiegel der Oberfläche
// (nicht darin), damit Klicks und Tasten bei ihm bleiben und nicht zum Host gehen.
import { ziehRegler } from '../ui/regler.js';
import { esc } from '../ui/esc.js';
import { tr, getLang, setLang } from '../core/I18n.js';

const VOL_KEY = 'nebelakten_gast_ton';
const STEPS = 10;

/** Gespeicherte Lautstärke des Host-Tons beim Gast (0–1). */
export function gastLautstaerke() {
  try {
    const v = Number(localStorage.getItem(VOL_KEY));
    return localStorage.getItem(VOL_KEY) == null || !Number.isFinite(v) ? 1 : Math.max(0, Math.min(1, v));
  } catch { return 1; }
}

function speichern(v) {
  try { localStorage.setItem(VOL_KEY, String(v)); } catch { /* privates Fenster: gilt nur bis zum Neuladen */ }
}

const vollbild = () => !!document.fullscreenElement;

/**
 * Fenster öffnen. frame: Spielrahmen; ui: Oberfläche des Gastes (für Vollbild); setVolume(v): Ton anpassen.
 * Rückgabe: { el, key(e) → true, wenn die Taste verbraucht wurde, close() }.
 */
export function openGastOptionen(frame, ui, setVolume, onClose = () => {}) {
  const el = document.createElement('div');
  el.className = 'net-ended net-gastopt';
  let sel = 0;
  let vol = Math.round(gastLautstaerke() * STEPS);
  const render = () => {
    const en = getLang() === 'en';
    el.innerHTML = `<div class="net-ended-box ngo-box">
      <h3>${esc(tr('Deine Optionen'))}</h3>
      <p class="muted ngo-hint">${esc(tr('Gilt nur bei dir. Das Spiel bleibt beim Host angehalten, bis einer von euch weiterspielt.'))}</p>
      <div class="ngo-list">
        <button type="button" class="ngo-item" data-o="vol"><span>${esc(tr('Lautstärke'))}</span>
          <span class="ngo-rail"><span class="ngo-fill" style="width:${vol * 10}%"></span></span><span class="ngo-pct">${vol * 10} %</span></button>
        ${ui?.canFullscreen?.() !== false ? `<button type="button" class="ngo-item" data-o="voll"><span>${esc(tr(vollbild() ? 'Vollbild beenden' : 'Vollbild'))}</span></button>` : ''}
        <button type="button" class="ngo-item" data-o="lang" data-no-tr><span>${en ? 'Language' : 'Sprache'}: ${en ? '<span class="muted">Deutsch</span> · <b>English</b>' : '<b>Deutsch</b> · <span class="muted">English</span>'}</span></button>
        <button type="button" class="ngo-item primary" data-o="zu"><span>${esc(tr('Zurück'))}</span></button>
      </div>
      <p class="muted ngo-keys no-touch">${esc(tr('↑ ↓ wählen · ← → ändern · Enter bestätigen · Esc zurück'))}</p>
    </div>`;
    const items = [...el.querySelectorAll('.ngo-item')];
    sel = Math.max(0, Math.min(items.length - 1, sel));
    items.forEach((b, i) => {
      b.classList.toggle('sel', i === sel);
      const rail = b.querySelector('.ngo-rail');
      if (rail) ziehRegler(rail, STEPS, (v) => { sel = i; setVol(v, true); });
      b.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        sel = i;
        run(b.dataset.o, 0);
      });
    });
  };
  const setVol = (v, live = false) => {
    v = Math.max(0, Math.min(STEPS, v));
    if (v !== vol) { vol = v; speichern(vol / STEPS); setVolume?.(vol / STEPS); }
    if (!live) { render(); return; }
    // Beim Ziehen nicht neu aufbauen, sonst reißt der Zeiger ab
    const f = el.querySelector('.ngo-fill'), p = el.querySelector('.ngo-pct');
    if (f) f.style.width = `${vol * 10}%`;
    if (p) p.textContent = `${vol * 10} %`;
  };
  const close = () => {
    el.remove();
    document.removeEventListener('fullscreenchange', render);
    onClose();
  };
  const run = (o, dir) => {
    if (o === 'vol') setVol(dir ? vol + dir : (vol >= STEPS ? 0 : vol + 1));
    else if (o === 'voll' && !dir) { ui?.toggleFullscreen?.(); setTimeout(render, 300); }
    else if (o === 'lang') { setLang(getLang() === 'en' ? 'de' : 'en'); render(); }
    else if (o === 'zu' && !dir) close();
  };
  const key = (e) => {
    const items = [...el.querySelectorAll('.ngo-item')];
    const k = e.code;
    if (k === 'Escape' || k === 'Backspace' || k === 'PadB' || k === 'PadStart') close();
    else if (k === 'ArrowUp' || k === 'KeyW' || k === 'PadUp') { sel = (sel - 1 + items.length) % items.length; render(); }
    else if (k === 'ArrowDown' || k === 'KeyS' || k === 'PadDown') { sel = (sel + 1) % items.length; render(); }
    else if (k === 'ArrowLeft' || k === 'KeyA' || k === 'PadLeft') run(items[sel]?.dataset.o, -1);
    else if (k === 'ArrowRight' || k === 'KeyD' || k === 'PadRight') run(items[sel]?.dataset.o, 1);
    else if (k === 'Enter' || k === 'KeyE' || k === 'Space' || k === 'PadA') run(items[sel]?.dataset.o, 0);
    else return false;
    return true;
  };
  document.addEventListener('fullscreenchange', render);
  render();
  frame.appendChild(el);
  return { el, key, close };
}
