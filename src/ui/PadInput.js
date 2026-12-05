// Gamepad lesen (Menüs, Bildschirmtastatur, Fotomodus): alle Gamepads zusammen, Kanten mit Wiederholung.

export const DIRS = ['up', 'down', 'left', 'right'];
const DEAD = 0.55;

/** Alle angeschlossenen Gamepads zusammen gelesen (gedrückt, wenn auf irgendeinem gedrückt). */
export function readPads(indices = null) {
  const pads = typeof navigator !== 'undefined' && navigator.getGamepads ? [...navigator.getGamepads()].filter((p) => p && p.connected !== false && (!indices || indices.includes(p.index))) : [];
  if (!pads.length) return null;
  const b = (i) => pads.some((p) => !!p.buttons?.[i]?.pressed);
  const ax = (i) => pads.reduce((m, p) => (Math.abs(p.axes?.[i] ?? 0) > Math.abs(m) ? p.axes[i] : m), 0);
  const lx = ax(0), ly = ax(1), rx = ax(2), ry = ax(3);
  return {
    up: b(12) || ly < -DEAD, down: b(13) || ly > DEAD, left: b(14) || lx < -DEAD, right: b(15) || lx > DEAD,
    a: b(0), b: b(1), x: b(2), y: b(3), lb: b(4), rb: b(5), lt: b(6), rt: b(7), back: b(8), start: b(9), ls: b(10), rs: b(11),
    lx, ly, rx, ry,
  };
}

/** Phaser behält bei gleicher Geräte-ID seinen Wrapper und die alte native Gamepad-Referenz. */
export function connectedScenePads(plugin) {
  const pads = plugin?.getAll() ?? [];
  if (!pads.length) return [];
  const live = globalThis.navigator?.getGamepads?.();
  return pads.filter(p => p && (live ? live[p.index]?.connected && live[p.index].id === p.id : p.connected));
}

/** Kanten-Erkennung mit Wiederholung für Richtungen. Gibt fresh(name) zurück; Richtungen wiederholen nach 380/130 ms. */
export function padEdges(initial = readPads() ?? {}) {
  let last = initial; // beim Start Gehaltenes nicht als neuen Druck werten (A, das dieses Fenster geöffnet hat)
  const next = {};
  return (now, t) => {
    const fresh = {};
    for (const k of Object.keys(now)) {
      if (typeof now[k] !== 'boolean') continue;
      if (now[k] && !last[k]) { fresh[k] = true; if (DIRS.includes(k)) next[k] = t + 380; }
      else if (now[k] && DIRS.includes(k) && t >= (next[k] ?? Infinity)) { fresh[k] = true; next[k] = t + 130; }
    }
    last = now;
    return fresh;
  };
}


/**
 * Welcher Spieler steuert dieses Gamepad in Welt und Kampf? (Seb 2026-11-29: allein muss das Gamepad Spieler 1 steuern)
 *  - allein (kein Spieler 2 an diesem Rechner, auch als Online-Host): jedes Gamepad steuert Spieler 1
 *  - lokal zu zweit mit einem Gamepad: es gehört Spieler 2 (wie bisher, Spieler 1 bleibt an der Tastatur)
 *  - lokal zu zweit mit zwei oder mehr Gamepads: das erste steuert Spieler 1, die übrigen Spieler 2
 * padIndex: Nummer des Gamepads (Gamepad.index), indices: Nummern aller angeschlossenen Gamepads.
 * Gibt 1 oder 2 zurück, 0 für kein Gamepad.
 */
export function padOwner(padIndex, indices, localKoop) {
  if (padIndex === null || padIndex === undefined) return 0;
  if (!localKoop) return 1;
  const list = (indices ?? []).filter((i) => i !== null && i !== undefined);
  if (list.length < 2) return 2;
  return padIndex === Math.min(...list) ? 1 : 2;
}
