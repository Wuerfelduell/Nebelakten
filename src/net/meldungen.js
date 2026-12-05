// Verständliche Meldungen für den Online-Koop: aus einem Fehlercode (info) wird ein Satz, der sagt, was los ist und was hilft.
import { hasTurn } from './config.js';

/**
 * Fehlercodes: 'p2p' (kein Weg zwischen den Netzen), 'signal'/'timeout'/'CHANNEL_ERROR'/… (Treffpunkt nicht erreichbar),
 * 'offline' (kein Internet), 'nortc' (Browser kann kein WebRTC).
 * turn: ist eine Umleitung (TURN) eingerichtet? (Standard: aus config.js)
 */
export function netErrorText(info, turn = hasTurn()) {
  const online = typeof navigator === 'undefined' || navigator.onLine !== false;
  if (info === 'offline' || !online) return 'Du bist offline. Prüfe WLAN oder mobile Daten und versuche es noch einmal.';
  if (info === 'nortc') return 'Dieser Browser erlaubt keine Direktverbindung (WebRTC). Nimm einen aktuellen Chrome, Firefox, Edge oder Safari ohne Blocker-Erweiterung.';
  if (info === 'p2p') {
    return turn
      ? 'Keine Verbindung zustande gekommen, auch nicht über die Umleitung. Ein VPN, eine Firewall oder ein Firmen-/Schulnetz blockiert vermutlich. Versucht ein anderes Netz.'
      : 'Keine direkte Verbindung zwischen euren Netzen möglich (strenger Router, Mobilfunk oder Firmen-/Schulnetz). Versucht ein anderes Netz, z. B. einen Handy-Hotspot bei einem von euch.';
  }
  return 'Der Treffpunkt ist gerade nicht erreichbar. Prüfe die Internetverbindung. Auch ein Werbeblocker oder eine Firewall kann ihn sperren.';
}

/** Warum endet das Online-Spiel beim Gast? */
export function netEndText(reason) {
  return {
    host: 'Der Host hat den Raum geschlossen oder das Spiel beendet.',
    timeout: 'Der Host ist nicht mehr erreichbar. Die Verbindung kam auch nach einer Minute nicht zurück.',
    full: 'In diesem Raum spielt inzwischen jemand anderes mit.',
    leave: 'Du hast das Online-Spiel verlassen.',
  }[reason] ?? 'Der Host hat das Spiel verlassen oder die Verbindung ist abgerissen.';
}

/** Ping/Verlust in drei Stufen: 'gut', 'mittel', 'schlecht' (für die Farbe der Anzeige). */
export function qualityLevel({ rtt = null, loss = 0 } = {}) {
  if (rtt == null) return 'mittel';
  if (rtt > 220 || loss > 8) return 'schlecht';
  if (rtt > 110 || loss > 3) return 'mittel';
  return 'gut';
}

/** Teile für die Anzeige, z. B. „48 ms · direkt · 4 % Verlust“ (way und „Verlust“ werden übersetzt, Zahlen nicht). */
export function qualityText({ rtt = null, relay = false, loss = 0 } = {}) {
  const ms = rtt == null ? '… ms' : `${Math.round(rtt)} ms`;
  return { ms, way: relay ? 'Umleitung' : 'direkt', loss: loss >= 1 ? `${Math.round(loss)} %` : '' };
}
