/**
 * Gegner ab Sequenz 4 (Seb 07.12.2026): Seit jeder hohe Aufstieg eine qualitative Änderung bringt (viel mehr Leben und Nerven,
 * eine viel stärkere Hauptfertigkeit, mitwachsende ältere Fertigkeiten, Pathways.js), ziehen die Gegner nach: Leben und
 * Schaden steigen nach der Sequenz, mit der man ihnen im Spiel begegnet. Ziel (Kampf-Marathon, tools/sim/marathon.mjs):
 * Runden je Kampf und Siegquote ungefähr wie vorher, nur mit größeren Zahlen auf beiden Seiten.
 *
 * Welche Sequenz das ist, steht in der Marathon-Liste (TestMarathon.marathonListe: Kapitel, Ort, Stufe, Kapitelbosse); Folgephasen
 * und Elite-Varianten erben sie vom Grundkampf, Rivalen nehmen ihre eigene Stufe. Ritualwächter (hg_) und Übungen bleiben, wie sie sind.
 */
import { marathonListe } from './TestMarathon.js';

export const GEGNER_SEQ_SKALA = {
  4: { hp: 1.1, dmg: 1.0 },
  3: { hp: 1.15, dmg: 1.15 },
  2: { hp: 1.25, dmg: 1.3 },
  1: { hp: 1.15, dmg: 1.6 },
};

const cache = new WeakMap();
function stufen(content) {
  let m = cache.get(content);
  if (m) return m;
  m = new Map();
  for (const pfad of Object.keys(content.pathways ?? {})) {
    let liste = [];
    try { liste = marathonListe(content, { pfad, elite: true }); } catch { liste = []; }
    for (const e of liste) if (!m.has(e.id) || m.get(e.id) > e.seq) m.set(e.id, e.seq);
  }
  cache.set(content, m);
  return m;
}

/** Sequenz, mit der man diesem Kampf im Spiel begegnet (oder null). */
export function gegnerSeq(content, id) {
  if (!content || !id || /^hg_/.test(id)) return null;
  const enc = content.encounters?.[id];
  if (!enc || enc.practice || enc.training || enc.waechter) return null;
  if (enc.chapter && enc.chapter <= 2) return null; // Wexmoorer Streife (min_seq 4): bleibt die Hürde, an der man Halbgott-Stärke misst
  if (enc.rivale || /^rivale/.test(id)) return enc.tier_seq ?? null;
  const m = stufen(content);
  if (m.has(id)) return m.get(id);
  const grund = id.replace(/_(phase\d+|rest|schwarm|elite)$/, '');
  if (grund !== id && m.has(grund)) return m.get(grund);
  // Folgekampf (on_win/phase2): die Stufe des Kampfes, der ihn startet
  for (const [k, e] of Object.entries(content.encounters ?? {})) if ((e.on_win?.combat === id || e.phase2?.combat === id) && m.has(k)) return m.get(k);
  return enc.tier_seq ?? null; // nicht auf der Karte (Himmelsstadt-Ränge, Nebelseite …): die eigene Stufe
}

/** Faktoren { hp, dmg } für einen Kampf. Eine eigene, niedrigere Stufe (`tier_seq`, z. B. Varrowmouths Bosse auf Seq 2) gilt vor der Marathon-Stufe. */
export function gegnerSkala(content, id) {
  let s = gegnerSeq(content, id);
  const t = content?.encounters?.[id]?.tier_seq;
  if (s != null && t) s = Math.max(s, Math.ceil(t));
  return (s != null && GEGNER_SEQ_SKALA[s]) || { hp: 1, dmg: 1 };
}
