// Online-Koop am Handy: Der Gast sieht nur das Video des Hosts und eine Kopie der Bedienoberfläche. Tippen auf die Kopie
// klickt beim Host, laufen und handeln ging bisher aber nur mit Tastatur oder Gamepad. Diese Steuerung legt am Handy
// (html.touch) einen Steuerstick links und Aktionsknöpfe rechts über das Bild. Beide schicken die gewohnten Tasten von
// Spieler 1 (WASD, E, Leertaste, F, Q, I, J); der Host übersetzt sie wie jede Gast-Taste in die Tasten von Spieler 2 (keys.js).
import { esc } from '../ui/esc.js';
import { tr } from '../core/I18n.js';

/** Totzone des Sticks als Anteil des Radius. */
export const STICK_DEAD = 0.3;

/**
 * Richtung des Sticks → gedrückte Lauftasten (8 Richtungen). dx, dy: Auslenkung, beliebig skaliert; r: Radius.
 * Diagonalen ab etwa 22,5° Abweichung von der Achse, damit gerades Laufen leicht bleibt.
 */
export function stickCodes(dx, dy, r = 1) {
  const out = new Set();
  const len = Math.hypot(dx, dy);
  if (!r || len < r * STICK_DEAD) return out;
  const nx = dx / len;
  const ny = dy / len;
  const T = 0.383; // sin(22,5°)
  if (ny < -T) out.add('KeyW');
  if (ny > T) out.add('KeyS');
  if (nx < -T) out.add('KeyA');
  if (nx > T) out.add('KeyD');
  return out;
}

/** Knöpfe rechts: Taste, Beschriftung, Klasse. Im Kampf ist E der Takt, Leertaste Ausweichen, F Parieren (keys.js). */
export const PAD_BUTTONS = [
  { code: 'KeyE', label: 'Aktion', cls: 'act' },
  { code: 'Space', label: 'Ausweichen', cls: 'dodge' },
  { code: 'KeyF', label: 'Parieren', cls: 'parry' },
  { code: 'KeyQ', label: 'Geistsicht', cls: 'small' },
  { code: 'KeyI', label: 'Inventar', cls: 'small' },
  { code: 'KeyJ', label: 'Notizbuch', cls: 'small' },
];

/**
 * Steuerung in frame einhängen. send(code, down) schickt eine Taste zum Host. onLeave: Verbindung beenden.
 * Rückgabe: Funktion zum Entfernen.
 */
export function mountGuestPad(frame, send, onLeave, onFoto = null) {
  const el = document.createElement('div');
  el.className = 'net-pad';
  el.innerHTML = `<div class="np-stick" aria-label="${esc(tr('Laufen'))}"><span class="np-knob"></span></div>
    <div class="np-btns">${PAD_BUTTONS.map((b) => `<button type="button" class="np-btn ${b.cls}" data-code="${b.code}">${esc(tr(b.label))}</button>`).join('')}</div>
    ${onFoto ? `<button type="button" class="np-foto">${esc(tr('Foto'))}</button>` : ''}
    <button type="button" class="np-menu">${esc(tr('Menü'))}</button>
    <button type="button" class="np-leave">${esc(tr('Verlassen'))}</button>`;
  frame.appendChild(el);

  // Stick: Finger irgendwo im Kreis aufsetzen und ziehen
  const stick = el.querySelector('.np-stick');
  const knob = el.querySelector('.np-knob');
  let held = new Set();
  let pid = null;
  const apply = (next) => {
    for (const c of next) if (!held.has(c)) send(c, true);
    for (const c of held) if (!next.has(c)) send(c, false);
    held = next;
  };
  const move = (e) => {
    const r = stick.getBoundingClientRect();
    const rad = r.width / 2;
    let dx = e.clientX - (r.left + rad);
    let dy = e.clientY - (r.top + rad);
    const len = Math.hypot(dx, dy);
    if (len > rad) { dx *= rad / len; dy *= rad / len; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    apply(stickCodes(dx, dy, rad));
  };
  const end = (e) => {
    if (e.pointerId !== pid) return;
    pid = null;
    knob.style.transform = '';
    apply(new Set());
  };
  stick.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    pid = e.pointerId;
    stick.setPointerCapture?.(e.pointerId);
    move(e);
  });
  stick.addEventListener('pointermove', (e) => { if (e.pointerId === pid) move(e); });
  stick.addEventListener('pointerup', end);
  stick.addEventListener('pointercancel', end);
  stick.addEventListener('lostpointercapture', end);

  // Knöpfe: drücken beim Aufsetzen (wichtig für den Takt im Kampf), loslassen beim Abheben
  const releaseButtons = [];
  el.querySelectorAll('.np-btn').forEach((b) => {
    const code = b.dataset.code;
    let down = false;
    const up = () => { if (!down) return; down = false; b.classList.remove('hit'); send(code, false); };
    releaseButtons.push(up);
    b.addEventListener('lostpointercapture', up);
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (down) return; down = true; b.classList.add('hit'); send(code, true); });
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', up);
    b.addEventListener('pointerleave', up);
  });

  // Fotomodus nur beim Gast (src/ui/Fotomodus.js), das Spiel des Hosts läuft weiter
  el.querySelector('.np-foto')?.addEventListener('click', (e) => { e.preventDefault(); onFoto?.(); });

  // Menü: eigenes Pausenmenü des Gastes (Esc, beim Host hält es das Spiel für beide an)
  el.querySelector('.np-menu').addEventListener('click', (e) => { e.preventDefault(); send('Escape', true); send('Escape', false); });

  // Verlassen: zweimal tippen (Schutz vor versehentlichem Tippen)
  const leave = el.querySelector('.np-leave');
  let armed = 0;
  leave.addEventListener('click', () => {
    if (performance.now() < armed) { onLeave?.(); return; }
    armed = performance.now() + 3000;
    leave.textContent = tr('Sicher? Nochmal tippen');
    setTimeout(() => { if (leave.isConnected) leave.textContent = tr('Verlassen'); }, 3000);
  });

  const reset = () => {
    pid = null;
    knob.style.transform = '';
    apply(new Set());
    releaseButtons.forEach((up) => up());
  };
  const visibility = () => { if (document.hidden) reset(); };
  window.addEventListener('blur', reset);
  document.addEventListener('visibilitychange', visibility);
  const unmount = () => {
    reset();
    window.removeEventListener('blur', reset);
    document.removeEventListener('visibilitychange', visibility);
    el.remove();
  };
  unmount.reset = reset;
  return unmount;
}
