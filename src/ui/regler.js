/**
 * Schieberegler (Lautstärke): Klick UND Ziehen mit Maus, Finger oder Stift.
 * Der Knopf bleibt ganz in der Schiene (Mitte läuft von knob/2 bis Breite − knob/2),
 * deshalb rechnet reglerWert die Knopfbreite heraus.
 */

/** Stufe (0..steps) für eine Zeigerposition x auf einer Schiene [left, left+width] mit Knopfbreite knob. */
export function reglerWert(x, left, width, knob, steps) {
  const span = Math.max(1, width - knob);
  const f = Math.max(0, Math.min(1, (x - left - knob / 2) / span));
  return Math.round(f * steps);
}

/** CSS-Variable --p (0..1) setzen: Füllung und Knopf rechnen daraus ihre Lage. */
export function reglerStil(steps, max) {
  return `--p:${Math.max(0, Math.min(1, steps / max))}`;
}

/**
 * Zeiger-Ziehen an einer Schiene. onStep(stufe) wird bei Druck und bei jeder Bewegung gerufen.
 * Gibt true zurück, solange gerade gezogen wird (damit der folgende click ignoriert werden kann).
 */
export function ziehRegler(rail, steps, onStep) {
  let drag = null;
  const at = (e) => {
    const r = rail.getBoundingClientRect();
    const k = rail.querySelector('.tm-knob, .ngo-knob')?.getBoundingClientRect().width || 0;
    return reglerWert(e.clientX, r.left, r.width, k, steps);
  };
  rail.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    e.preventDefault();
    e.stopPropagation();
    drag = e.pointerId;
    try { rail.setPointerCapture(e.pointerId); } catch { /* ältere Browser */ }
    onStep(at(e));
  });
  rail.addEventListener('pointermove', (e) => { if (drag === e.pointerId) onStep(at(e)); });
  const end = (e) => { if (drag === e.pointerId) drag = null; };
  rail.addEventListener('pointerup', end);
  rail.addEventListener('pointercancel', end);
  // Der click nach dem Loslassen gehört zum Ziehen und darf nicht nochmal schalten
  rail.addEventListener('click', (e) => { e.stopPropagation(); e.preventDefault(); });
}
