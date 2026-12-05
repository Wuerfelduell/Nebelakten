// Pflicht-Kampftraining mit Sergeant Holt am Spielanfang (Seb 2026-11-27).
// Der Übungskampf `holt_training` führt Schritt für Schritt durch Angriff, Ausweichen, Parieren,
// Fertigkeiten und Gegenstände. Holt fällt erst, wenn alle Schritte geschafft sind, und der Spieler fällt nie.
// Zu zweit müssen beim Angreifen und Ausweichen beide Spieler einmal ran.

export const TRAINING_ENC = 'holt_training';
export const TRAINING_FLAG = 'training_done'; // Übungskampf gewonnen
export const TRAINING_NACH_FLAG = 'training_nach'; // Nachbesprechung (Geistsicht, Notizbuch, Verdauung) gehört
export const TRAINING_NEIN_FLAG = 'training_abgelehnt'; // am Revierausgang „Nein, ich bin schon geübt“ gesagt (Seb 2026-12-04)

/** Parieren ist schwer: nach so vielen Angriffen in diesem Schritt geht es auch ohne geglückte Parade weiter. */
export const PARRY_TRIES = 3;

// each: jeder Spieler muss es einmal schaffen (Koop), sonst reicht einer
export const LEHR_SCHRITTE = [
  {
    id: 'angriff', need: 'attack', each: true, title: 'Angriff',
    text: 'Wähle „Angriff“. Ein Zeiger läuft über die Leiste: Drücke E oder Leertaste, wenn er im goldenen Bereich steht, im roten Kern trifft es meisterhaft. Jeder Angriff gibt dir Konzentration (die Punkte unten) und ein paar Nerven zurück.',
    duo: 'Spieler 2 bestätigt mit Enter (Gamepad A). Beide greifen einmal an.',
    pad: 'Gamepad: A wählt „Angriff“ und trifft im Takt.',
  },
  {
    id: 'ausweichen', need: 'dodge', each: true, title: 'Ausweichen',
    text: 'Holt holt aus: Ein Ring zieht sich um dich zusammen. Drücke die Leertaste, wenn der Ring dich erreicht. Ausweichen klappt fast immer, kostet aber Nerven. Sind die Nerven leer, kannst du nicht mehr ausweichen.',
    duo: 'Spieler 2 weicht mit ← aus (Gamepad X). Holt greift euch abwechselnd an.',
    pad: 'Gamepad: X weicht aus.',
  },
  {
    id: 'parieren', need: 'parry', title: 'Parieren',
    text: 'Jetzt parieren: F genau im Moment des Einschlags. Das Fenster ist eng, aber eine Parade kostet nichts. Sie gibt Nerven und Konzentration zurück und trifft sofort. Wer alle Schläge eines Angriffs pariert, setzt zum Gegenschlag an.',
    duo: 'Spieler 2 pariert mit → (Gamepad B).',
    pad: 'Gamepad: B pariert genau im Moment des Einschlags.',
  },
  {
    id: 'fertigkeit', need: 'skill', title: 'Fertigkeiten',
    pad: 'Gamepad: Steuerkreuz wählt im Menü, A öffnet und setzt ein, B geht zurück.',
    text: 'Unter „Fertigkeiten“ liegen stärkere Schläge. Sie kosten Konzentration, manche auch Nerven. Mit 2 Konzentration geht der Doppelschlag: zwei Takte hintereinander. Später kommen die Fertigkeiten deines Pfades dazu.',
  },
  {
    id: 'gegenstand', need: 'item', title: 'Gegenstände',
    pad: 'Gamepad: Steuerkreuz zu „Gegenstände“, A öffnet und benutzt, B geht zurück.',
    text: 'Holt hat dir einen Verband zugeworfen. Unter „Gegenstände“ kannst du einmal pro Zug etwas benutzen, ohne dass dein Zug endet: Verbände und Tonika heilen, Riechsalz beruhigt die Nerven, Bannsalz brennt Okkultes.',
  },
  {
    id: 'frei', need: null, title: 'Jetzt ernst',
    text: '„Fliehen“ bringt dich aus fast jedem Kampf. Vor Eliten und Bossen musst du danach noch Runden durchhalten. Heute nicht: Leg Holt auf die Matte!',
  },
];

export class Lehrstunde {
  /** players: die Nummern der Kämpfer, z. B. [1] oder [1, 2]. */
  constructor(players = [1]) {
    this.players = players.map(Number);
    this.got = {}; // need -> Set der Spieler, die es geschafft haben
    this.parryTries = 0; // Angriffe, die Holt im Parier-Schritt geführt hat
  }

  get index() {
    const i = LEHR_SCHRITTE.findIndex((s) => s.need && !this.met(s));
    return i < 0 ? LEHR_SCHRITTE.length - 1 : i;
  }

  get step() {
    return LEHR_SCHRITTE[this.index];
  }

  /** Alle Schritte geschafft: Holt darf fallen. */
  get done() {
    return this.step.need === null;
  }

  met(s) {
    const got = this.got[s.need];
    if (s.need === 'parry' && this.parryTries >= PARRY_TRIES) return true;
    if (!got) return false;
    return s.each ? this.players.every((n) => got.has(n)) : got.size > 0;
  }

  /** Meldet eine Handlung ('attack', 'dodge', 'parry', 'skill', 'item', 'enemyTurn'). Liefert true, wenn ein Schritt fertig wurde. */
  note(kind, n = 1) {
    const before = this.index;
    if (kind === 'enemyTurn') {
      if (this.step.need === 'parry') this.parryTries += 1;
    } else (this.got[kind] ??= new Set()).add(Number(n));
    return this.index !== before;
  }

  /** Für die Anzeige: Titel, Text und „Schritt x/y“. */
  view(duo = false) {
    const s = this.step;
    const total = LEHR_SCHRITTE.length;
    const open = s.each && duo ? this.players.filter((n) => !this.got[s.need]?.has(n)) : [];
    return {
      id: s.id,
      title: `Übung ${this.index + 1}/${total}: ${s.title}`,
      text: s.text,
      duo: duo && s.duo ? s.duo : '',
      pad: !duo && s.pad ? s.pad : '', // allein am Gamepad (sichtbar nur mit angeschlossenem Gamepad, .pad-only)
      open: open.length && open.length < this.players.length ? `Noch dran: Spieler ${open.join(' und ')}` : '',
    };
  }
}

/**
 * Story-Einstieg (Seb 2026-11-30, Feedback „Fall statt Training“): Spielstände mit Flag `einstieg_fall` beginnen
 * direkt mit dem Fall. Holt kommt erst, wenn im Fall zum ersten Mal Gefahr droht. Ohne das Flag gilt der alte Einstieg
 * (Training vor Marlowe), auch für alle älteren Spielstände.
 */
export const EINSTIEG_FALL_FLAG = 'einstieg_fall';

/** Droht im ersten Fall Gefahr? Greta warnt vor dem Ding im Nebel, „Kein Unfall“ ist erkannt, oder Fall 1 ist zu (danach streifen Gauner herum). */
export function gefahrDroht(state) {
  const q = state.quests ?? {};
  return !!q.fog_hound || !!state.hasConclusion?.('unnatural_cold') || state.flags.has('case_01_closed') || state.flags.has('k2_arrived');
}

/**
 * Welcher Holt-Dialogknoten startet von selbst? null, wenn nichts ansteht.
 * `kampf`: ein Kampf steht unmittelbar bevor (trainingVorKampf). Dann kommt Holt auch, wenn sonst noch keine Gefahr droht
 * (z. B. Pimms Ratten im Archiv vor Gretas Warnung), statt dass die Handlung ins Leere läuft.
 */
export function trainingNode(state, { kampf = false } = {}) {
  if (state.testmodus || !state.flags) return null;
  const fall = state.flags.has(EINSTIEG_FALL_FLAG);
  if (state.flags.has(TRAINING_FLAG)) return state.flags.has(TRAINING_NACH_FLAG) ? null : fall ? 'training_nach_fall' : 'training_nach';
  if (state.flags.has(TRAINING_NEIN_FLAG)) return null; // abgelehnt: Holt fragt nicht noch einmal
  if (fall) return gefahrDroht(state) ? 'training_gefahr' : kampf ? 'training_vorher' : null;
  // Nur ganz am Anfang (auch alte Spielstände, die noch vor Marlowe stehen)
  if (state.map !== 'revier' || state.quests?.arrival !== 'active' || state.flags.has('briefed_01')) return null;
  return 'training_start';
}

/** Story-Einstieg: Soll vor diesem Kampf erst Holts Training laufen? (Fallback, falls die Gefahr anders kommt als gedacht.) */
export function trainingVorKampf(state, encId) {
  if (state.testmodus || !state.flags?.has(EINSTIEG_FALL_FLAG) || state.flags.has(TRAINING_FLAG)) return false;
  if (encId === TRAINING_ENC || state.flags.has(TRAINING_NEIN_FLAG) || OHNE_HOLT.has(encId)) return false;
  const enc = state.content?.encounters?.[encId];
  return !!enc && !enc.practice;
}

/** Kämpfe, die auch ohne Holts Training gehen (Seb 2026-12-04: den Aktenfresser im Archiv darf man vor Holt machen). */
const OHNE_HOLT = new Set(['archive_rats']);

/**
 * Seb 2026-12-04: Wer das Revier zum ersten Mal verlassen will und noch nicht mit Holt trainiert hat, den hält Holt an
 * der Tür auf und bietet eine Runde Training an („Ja“ oder „Nein, ich bin schon geübt“). Gilt nur in Kapitel 1.
 * Gibt den Holt-Knoten zurück oder null. Wer die Aktenfresser schon besiegt hat, hört eine eigene Fassung (Dialogtext).
 */
export function trainingAmAusgang(state) {
  if (state.testmodus || !state.flags || state.map !== 'revier') return null;
  if (state.flags.has(TRAINING_FLAG) || state.flags.has(TRAINING_NEIN_FLAG) || state.flags.has('k2_arrived')) return null;
  return 'training_ausgang';
}

/** Schnellstarts (URL-Parameter, Testmodus) überspringen das Training. */
export function skipTraining(state) {
  state.flags.add(TRAINING_FLAG);
  state.flags.add(TRAINING_NACH_FLAG);
}
