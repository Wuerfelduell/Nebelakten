// Abspann nach dem Spielende (Seb 2026-11-29): baut die Epilog-Tafeln aus dem Spielstand. Rein lesend, ohne Phaser testbar.
import { ABSPANN_TAFELN, ABSPANN_RIVALE, ABSPANN_DU, ABSPANN_KOOP, ABSPANN_FAELLE, ABSPANN_OFFEN, ABSPANN_GESEHEN, SPIEL_ENDE, ersetzeName } from '../data/abspann.js';
import { rivaleName } from '../data/rivale.js';

const de = (pair) => pair?.[0] ?? '';

/** Ende eines Falls (Id) oder null. */
function endeVon(state, fall) {
  return state.endings?.[fall] ?? null;
}

/** Tafel einer Stadt: Grundtext und/oder Text zum Ende; ohne beides keine Tafel. */
/** Besetzung des Abspanns: wie beim Spielende (Flag aus setEnding), bei älteren Ständen wie gerade. */
export function abspannZuZweit(state) {
  if (state.flags?.has('abspann_zu_zweit')) return !!state.p2;
  if (state.flags?.has('abspann_allein')) return false;
  return !!state.hasP2?.();
}

function stadtTafel(state, key, fall) {
  const t = ABSPANN_TAFELN[key];
  const id = fall ? endeVon(state, fall) : null;
  const zumEnde = (id && abspannZuZweit(state) ? t.text[`${id}__koop`] : null) ?? t.text[id] ?? (t.grund ? null : t.text._); // Koop-Lesart, falls vorhanden
  const grund = (t.grund_wenn ?? []).find(([f]) => state.flags?.has(f))?.[1] ?? t.grund; // je Ausgang (z. B. Dunscar: getragen oder nachgestiegen)
  const teile = [grund, zumEnde, t.schluss].filter(Boolean).map(de);
  if (!teile.length) return null;
  const ende = id ? state.content?.endings?.[id]?.title ?? null : null;
  return { id: key, titel: de(t.titel), meta: ende ? [ende] : [], text: teile.join('\n\n') };
}

/** Pfad und Sequenz von Spieler n (der andere Spieler steht immer in state.p2). */
function pfadVon(state, n) {
  const ich = state.acting === 2 ? 2 : 1;
  return n === ich ? state.pathway : state.p2?.pathway;
}

function duTafel(state, n) {
  const pw = pfadVon(state, n);
  const seq = pw?.id ? pw.seq : null;
  const p = pw?.id ? state.content?.pathways?.[pw.id] : null;
  const s = ABSPANN_DU.seq;
  const teile = [seq == null ? s.ohne : seq >= 5 ? s.tiefer : s[seq]];
  if (seq != null && seq > 1) teile.push(state.flags.has('k6_seq1_verzicht') ? ABSPANN_DU.verzicht : ABSPANN_DU.offen);
  const meta = p ? [p.name, `Sequenz ${seq}`, p.seqs?.[seq]?.name].filter(Boolean) : [];
  return { id: `du${n}`, titel: de(ABSPANN_DU.titel[n]), meta, text: teile.map(de).join('\n\n'), spieler: n };
}

function rivaleTafel(state, n) {
  const r = state.rivalen?.[n === 2 ? 'p2' : 'p1'];
  if (!r?.pid || !(r.getroffen || ['verbuendet', 'erledigt', 'fort'].includes(r.status))) return null;
  const status = ['verbuendet', 'erledigt', 'fort'].includes(r.status) ? r.status : 'rivale';
  const name = rivaleName(r.pid, n);
  return { id: `rivale${n}`, titel: de(ABSPANN_RIVALE.titel[n]), meta: [name], metaName: true, text: ersetzeName(de(ABSPANN_RIVALE.text[status]), name), spieler: n };
}

/**
 * Alle Tafeln in Reihenfolge: Rückschau (je Ende in Varrowmouth), die Städte, dann die Rivalen, was aus dir (und
 * Spieler 2) wurde und im Koop eine gemeinsame Tafel. { id, titel, meta: [Text], text, spieler? }
 */
export function abspannTafeln(state) {
  const koop = abspannZuZweit(state);
  const out = [
    stadtTafel(state, 'reise', ABSPANN_FAELLE.varrowmouth),
    stadtTafel(state, 'kettlegate', ABSPANN_FAELLE.kettlegate),
    stadtTafel(state, 'wexmoor', ABSPANN_FAELLE.wexmoor),
    stadtTafel(state, 'dunscar', ABSPANN_FAELLE.nachtzug),
    stadtTafel(state, 'calderwick', null),
    stadtTafel(state, 'briarholt', ABSPANN_FAELLE.briarholt),
    rivaleTafel(state, 1),
    koop ? rivaleTafel(state, 2) : null,
    duTafel(state, 1),
    koop ? duTafel(state, 2) : null,
    koop ? { id: 'koop', titel: de(ABSPANN_KOOP.titel), meta: [], text: de(ABSPANN_KOOP.text) } : null,
  ];
  return out.filter(Boolean);
}

/** Läuft der Abspann gleich von selbst (frisch erreichtes Ende in Varrowmouth)? */
export function abspannOffen(state) {
  return state.flags.has(ABSPANN_OFFEN);
}

/** Kann der Abspann im Pausenmenü noch einmal angesehen werden? */
export function abspannVerfuegbar(state) {
  return !!state.testmodus || state.flags.has(SPIEL_ENDE); // Testmodus: zum Durchsehen
}

/** Abspann beginnt: nicht noch einmal von selbst. */
export function abspannGesehen(state) {
  state.flags.delete(ABSPANN_OFFEN);
  state.flags.add(ABSPANN_GESEHEN);
}

/** Spielstand aus dem Speicher (Hauptmenü): Spiel schon durchgespielt? */
export function standNachEnde(save) {
  return Array.isArray(save?.flags) && save.flags.includes(SPIEL_ENDE);
}
