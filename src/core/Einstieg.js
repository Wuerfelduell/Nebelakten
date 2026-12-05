// Story-Einstieg „Fall statt Training“ (Seb 2026-11-30, externes Feedback zum Spielanfang).
//
// Problem: Holt hielt neue Spieler mit „Übung 1/6“ auf, bevor sie eine Theorie über den verschwundenen Elias haben
// konnten, und im ersten Fall konkurrierten Auftrag, Belohnung und Lexikonmeldungen um denselben Blick.
//
// Variante „fall“ (Standard für neue Spiele):
// - Marlowe empfängt dich gleich beim Betreten des Reviers und schickt dich zur Laterne (einstiegDialog).
// - Greta erzählt beim ersten Gespräch von sich aus vom Wiegenlied (Dialog ashgrove.json → greta.erzaehlt).
// - Holts Übungskampf kommt erst, wenn im Fall zum ersten Mal Gefahr droht (core/Lehrstunde.js gefahrDroht).
// - Bis zum Bericht bei Marlowe erscheinen Meldungen nacheinander statt gestapelt, Lexikon-Einträge gesammelt (ui/Ui.js).
// Variante „training“: der alte Einstieg (Pflichttraining vor Marlowe), unverändert.
//
// Umschalten pro Gerät per Link: ?einstieg=fall, ?einstieg=training, ?einstieg=wechsel (abwechselnd je neuem Spiel).
// Gemessen wird im Spielstand (statistik.einstieg) und landet so im Playtest-Paket: Variante und Spielzeit bis Training,
// Fall 1 gelöst, Bericht bei Marlowe und erste Spur in Fall 2 (= freiwillig weitergespielt).
// Ändert keine Spielwerte. Reine Logik ohne DOM (tests/einstieg_fall.test.js).
import { EINSTIEG_FALL_FLAG, trainingNode } from './Lehrstunde.js';

export { EINSTIEG_FALL_FLAG };
export const EINSTIEG_KEY = 'nebelakten-einstieg';
export const EINSTIEG_LETZT_KEY = 'nebelakten-einstieg-letzt';
export const EINSTIEG_WAHL = ['fall', 'training', 'wechsel'];

const ALIAS = { fall: 'fall', story: 'fall', neu: 'fall', a: 'fall', training: 'training', alt: 'training', b: 'training', wechsel: 'wechsel', ab: 'wechsel', abwechselnd: 'wechsel' };

/** Link-Schalter ?einstieg=… merkt die Wahl auf diesem Gerät. Gibt die neue Wahl zurück oder null. */
export function einstiegAusUrl(search, store = globalThis.localStorage) {
  let v = null;
  try { v = new URLSearchParams(search ?? '').get('einstieg'); } catch { return null; }
  const key = String(v ?? '').trim().toLowerCase();
  if (!Object.hasOwn(ALIAS, key)) return null;
  const w = ALIAS[key];
  try { store?.setItem(EINSTIEG_KEY, w); } catch { /* Speicher gesperrt */ }
  return w;
}

/** Gemerkte Wahl dieses Geräts (Standard: fall). */
export function einstiegWahl(store = globalThis.localStorage) {
  let w = null;
  try { w = store?.getItem(EINSTIEG_KEY); } catch { w = null; }
  return EINSTIEG_WAHL.includes(w) ? w : 'fall';
}

/** Variante für ein neues Spiel. „wechsel“: immer die andere als beim letzten neuen Spiel auf diesem Gerät. */
export function einstiegVariante(wahl, store = globalThis.localStorage) {
  if (wahl !== 'wechsel') return wahl === 'training' ? 'training' : 'fall';
  let letzt = null;
  try { letzt = store?.getItem(EINSTIEG_LETZT_KEY); } catch { letzt = null; }
  const v = letzt === 'fall' ? 'training' : 'fall';
  try { store?.setItem(EINSTIEG_LETZT_KEY, v); } catch { /* egal */ }
  return v;
}

/** Neues Spiel: Variante in den Spielstand schreiben (Flag + Messung). */
export function einstiegSetzen(state, variante) {
  if (variante === 'fall') state.flags.add(EINSTIEG_FALL_FLAG);
  else state.flags.delete(EINSTIEG_FALL_FLAG);
  const st = state.statistik?.();
  if (st) st.einstieg = { variante: variante === 'fall' ? 'fall' : 'training', marken: {} };
}

export const istFallEinstieg = (state) => !!state?.flags?.has(EINSTIEG_FALL_FLAG);

/** Welches Gespräch öffnet sich von selbst? { npc, node } oder null. Holts Training geht vor. */
export function einstiegDialog(state, { kampf = false } = {}) {
  const t = trainingNode(state, { kampf });
  if (t) return { npc: 'holt', dialogue: 'holt', node: t };
  if (!istFallEinstieg(state) || state.testmodus) return null;
  if (state.map === 'revier' && state.quests?.arrival === 'active' && !state.flags.has('briefed_01')) return { npc: 'marlowe', dialogue: 'marlowe', node: 'brief_01' };
  return null;
}

/** Story-Einstieg: Meldungen nacheinander, Lexikon gesammelt, bis Fall 1 bei Marlowe berichtet ist. */
export function meldungenDrosseln(state) {
  return istFallEinstieg(state) && !state.flags.has('reported_01') && !state.flags.has('k2_arrived');
}

/** Messpunkte in Reihenfolge: Name → erfüllt? */
const MARKEN = [
  ['marlowe', (s) => s.flags.has('briefed_01')],
  ['laterne', (s) => s.clues?.includes?.('frosted_lamp')],
  ['training', (s) => s.flags.has('training_done')],
  ['fall1', (s) => s.flags.has('case_01_closed')],
  ['bericht', (s) => s.flags.has('reported_01')],
  // Freiwillig weiter: erste eigene Spur in Fall 2 (Marlowes Auftrag allein zählt nicht)
  ['fall2', (s) => (s.clues ?? []).some((id) => id !== 'police_runaway' && s.content?.facts?.[s.content?.clues?.[id]?.fact]?.case === 'case_02')],
];

/** Setzt erreichte Messpunkte (Spielzeit in Sekunden, einmalig). Gibt neu gesetzte Namen zurück. */
export function einstiegMessen(state) {
  const e = state.statistik?.()?.einstieg;
  if (!e || typeof e !== 'object') return [];
  e.marken ??= {};
  const neu = [];
  const zeit = Math.round(state.statistik().zeit ?? 0);
  for (const [name, ok] of MARKEN) {
    if (e.marken[name] != null) continue;
    let erfuellt = false;
    try { erfuellt = !!ok(state); } catch { erfuellt = false; }
    if (erfuellt) { e.marken[name] = zeit; neu.push(name); }
  }
  return neu;
}

/** Säubert gespeicherte Messdaten (Statistik laden). */
export function einstiegLaden(d) {
  if (!d || typeof d !== 'object' || !['fall', 'training'].includes(d.variante)) return undefined;
  const marken = {};
  for (const [name] of MARKEN) if (Number.isFinite(d.marken?.[name]) && d.marken[name] >= 0) marken[name] = d.marken[name];
  return { variante: d.variante, marken };
}
