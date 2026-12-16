/**
 * Codex-Prüfung OA (16.12.): Zwei gleichzeitig sichtbare Objekte auf derselben Kachel. Bei gleicher Entfernung gewinnt
 * immer das erste (Tastatur, P2, Touch), das zweite war nie anwählbar. So blieben „Der Versuchskeller“ im Archivsaal,
 * die Abrechnung der sechs Verstecke am Gleisfuß und zehn Briarholter Nebenauftragsfunde verdeckt.
 *
 * Hier (nach allen Platzierungen) rückt jedes spätere Objekt, das zur selben Zeit sichtbar sein kann wie ein früheres
 * auf seiner Kachel, auf die nächste freie begehbare Kachel. Objekte, die sich über ihre Bedingungen ausschließen
 * (z. B. das eine braucht eine Marke, die das andere verbirgt), bleiben liegen. Objekte auf Wandkacheln (Fenster,
 * Aushänge) bleiben ebenfalls, dort steht niemand davor im Weg.
 */
import { freieKachel } from './calderwickStory.js';

const WALK = new Set([...'.,gpscwPK=']);

const liste = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
const schnitt = (a, b) => liste(a).some((x) => liste(b).includes(x));

/** Können beide Objekte nie gleichzeitig sichtbar sein? Nur sichere Fälle, im Zweifel „nein“. */
export function schliessenSichAus(a, b) {
  const va = a.visible_if ?? {};
  const vb = b.visible_if ?? {};
  const paare = [
    ['requires_flags', 'hide_if_flags'], ['requires_clues', 'hide_if_clues'], ['requires_quests_active', 'hide_if_quests'],
    ['requires_items', 'hide_if_items'], ['requires_alle_flag', 'hide_if_alle_flag'],
  ];
  for (const [req, hide] of paare) {
    if (schnitt(va[req], vb[hide]) || schnitt(vb[req], va[hide])) return true;
  }
  if (va.requires_season && vb.requires_season && !schnitt(va.requires_season, vb.requires_season)) return true;
  // Wer seine eigene Erledigt-Marke verbirgt, ist weg, sobald das andere sie verlangt
  if (a.done_flag && schnitt(va.hide_if_flags, [a.done_flag]) && schnitt(vb.requires_flags, [a.done_flag])) return true;
  if (b.done_flag && schnitt(vb.hide_if_flags, [b.done_flag]) && schnitt(va.requires_flags, [b.done_flag])) return true;
  return false;
}

function begehbar(map, [x, y]) {
  return WALK.has(map.rows?.[y]?.[x]);
}

export function applyKachelKonflikte(content) {
  const verschoben = [];
  for (const map of Object.values(content.maps)) {
    if (!map.rows || !map.interactables?.length) continue;
    const gelegt = new Map(); // Kachel -> bereits liegende Objekte
    for (const it of map.interactables) {
      if (!Array.isArray(it.tile)) continue;
      const key = it.tile.join(',');
      const dort = gelegt.get(key) ?? [];
      if (dort.length && begehbar(map, it.tile) && dort.some((o) => !schliessenSichAus(o, it))) {
        const neu = freieKachel(map, { near: it.tile });
        if (neu) {
          verschoben.push({ map: map.id, id: it.id, von: it.tile, nach: neu });
          it.tile = neu;
          const k2 = neu.join(',');
          gelegt.set(k2, [...(gelegt.get(k2) ?? []), it]);
          continue;
        }
      }
      gelegt.set(key, [...dort, it]);
    }
  }
  return verschoben;
}
