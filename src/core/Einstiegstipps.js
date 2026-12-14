// Einstiegstipps (2026-11-29, Playtest mit neuen Spielern): kurze Karten genau dann, wenn ein System zum ersten Mal
// wichtig wird, statt alles vorab zu erklären. Holts Training deckt den Kampf ab, Marlowes Rat das „Wohin“, das Lexikon
// das Nachschlagen. Diese Karten schließen die Lücken dazwischen: Hinweise, Verknüpfen, Nachtmarkt, Formel, Pfad und
// Sequenz, Unruhe, Leben, dazu eine Kampf-Erinnerung im ersten echten Kampf.
//
// Regeln: jeder Tipp höchstens einmal je Spielstand (Flag `tipp_<id>`), nur in Kettlegate (vor `k2_arrived`, außer `ueberall`), nie
// mehrere auf einmal, und abschaltbar (Optionen → Einstiegstipps, core/Zugang.js `tipps`). Ändert keine Spielwerte.
// Reine Logik ohne DOM (tests/einstiegstipps.test.js); die Karte zeichnet ui/UiHud.js.

const hat = (s, kind) => [s.inventory, s.storage].some((inv) => Object.keys(inv ?? {}).some((id) => inv[id] > 0 && s.item?.(id)?.kind === kind));

/**
 * Tipps in Vorrangreihenfolge. Felder:
 *  - titel, text: die Karte (ganze Sätze, damit das EN-Wörterbuch exakt greift)
 *  - tasten / pad / touch: Bedienzeile je Eingabe (Tastatur, Gamepad, Handy); fehlt eine, entfällt die Zeile dort
 *  - wann(state, ctx): fällig? ctx.ziel = aktuelles Wegweiser-Ziel (core/Guide.js aktuellesZiel)
 *  - bis(state, ctx): optional, solange wahr bleibt die Karte stehen (sonst: solange `wann` gilt)
 */
export const TIPPS = [
  {
    // Playtest 09.12. (Koby, Redleng): Wer die HUD-Einführung wegklickt, erfuhr nie, wo sein nächster Schritt steht.
    id: 'tippleiste',
    titel: 'Dein nächster Schritt',
    text: 'Oben links steht immer, was als Nächstes zu tun ist. Ein Klick darauf öffnet das Notizbuch mit allen Aufträgen und Hinweisen.',
    tasten: 'J öffnet das Notizbuch.',
    pad: 'Y öffnet das Notizbuch beim Inventar, LB und RB blättern die Reiter.',
    touch: 'Tippe auf das Ziel oben links oder auf das Notizbuch oben rechts.',
    wann: (s) => s.flags.has('tour_uebersprungen') && s.flags.has('briefed_01'),
    bis: () => true,
  },
  {
    id: 'hinweis',
    titel: 'Dein erster Hinweis',
    text: 'Alles, was du herausfindest, landet im Notizbuch beim Fall. Eine Aussage allein ist nur eine Vermutung. Sagt eine zweite Quelle dasselbe, gilt sie als sehr wahrscheinlich.',
    tasten: 'J öffnet das Notizbuch.',
    pad: 'Y öffnet das Notizbuch beim Inventar, LB und RB blättern die Reiter.',
    touch: 'Das Notizbuch liegt oben rechts.',
    wann: (s) => (s.clues?.length ?? 0) > 0,
    bis: (s, ctx) => !ctx.ziel?.notebook,
  },
  {
    // Story-Einstieg (core/Einstieg.js): Holts Nachbesprechung erwähnt die Geistsicht dort nicht, also hier an der Laterne.
    // Auch nach dem Training noch (2026-12-01): wer schnell verknüpft, löste Holt aus, bevor die Karte drankam, und Siegel
    // und Fußspuren in Fall 1 sind nur mit Geistsicht zu finden.
    id: 'geistsicht',
    titel: 'Genauer hinsehen',
    text: 'Manches sieht man nur mit der Geistsicht: Siegel, Spuren, ein Schimmern um manche Leute. Sie zehrt an den Nerven, also schalte sie wieder aus, wenn du genug gesehen hast.',
    tasten: 'Q schaltet die Geistsicht an und aus.',
    pad: 'B schaltet die Geistsicht an und aus.',
    touch: 'Die Geistsicht schaltest du oben rechts an und aus.',
    wann: (s) => s.flags.has('einstieg_fall') && !s.spiritVision && !!s.clues?.includes('frosted_lamp'),
    bis: (s) => !s.spiritVision,
  },
  {
    id: 'verknuepfen',
    titel: 'Zwei Informationen gehören zusammen',
    text: 'Dein Ziel oben links sagt: verknüpfen. Im Notizbuch öffnet sich dafür gleich der Reiter des Falls. Es passen immer genau zwei zusammen, die sich auf dasselbe beziehen. Wähle sie und verknüpfe sie. Passt es, entsteht eine Schlussfolgerung und der Fall geht weiter.',
    tasten: 'J öffnet den Fall, ein Klick wählt eine Information, V verknüpft.',
    pad: 'Y und RB bis zum Fall, A wählt eine Information, dann „Verknüpfen“.',
    touch: 'Tippe auf das Ziel oben links, dann auf zwei Informationen und „Verknüpfen“.',
    wann: (s, ctx) => !!ctx.ziel?.notebook && /verknüpf/i.test(ctx.ziel.notebook),
  },
  {
    id: 'leben',
    titel: 'Du bist angeschlagen',
    text: 'Leben kommt nicht von selbst zurück. Ein Verband aus dem Inventar hilft sofort. Nachts schläfst du dich auf der Pritsche im Revier gesund, und auch die sichere Kutsche über die Stadtkarte gibt etwas zurück. Verbände verkauft Pfandleiher Gorse auf dem Nachtmarkt.',
    tasten: 'I öffnet das Inventar.',
    pad: 'Y öffnet das Inventar.',
    touch: 'Das Inventar liegt oben rechts.',
    wann: (s) => s.flags.has('training_done') && (s.hp ?? 0) < (s.maxHp ?? 0) * 0.4,
    bis: (s) => (s.hp ?? 0) < (s.maxHp ?? 0) * 0.6,
  },
  {
    // ABSICHT (Seb 10.12.): Sabeth nennt sieben Pfade, im Shop (Kittering/Nell, data/sequenzen.js) liegen vorerst alle zehn.
    // Waage, Moor und Uhr werden SPÄTER aus dem Shop genommen (neue Quellen kommen dann). Bis dahin ist „sieben vs. zehn“ KEIN Fehler.
    id: 'nachtmarkt',
    titel: 'Der Nachtmarkt',
    text: 'Hier greift dich niemand an. Pfandleiher Gorse hat Verbände und Bannsalz. Wer stärker werden will, als ein Spazierstock erlaubt, fragt nach Sabeth Orr: Sie weiß, wie man Pfadgänger wird. Welchen Pfad du gehst, entscheidet der erste Trank, den du trinkst.',
    wann: (s) => s.map === 'nachtmarkt' && !s.pathway,
  },
  {
    id: 'formel',
    titel: 'Eine Formel',
    text: 'Eine Formel allein ist noch kein Trank. Dazu kommen eine Hauptzutat und Nebenzutaten, gebraut wird am Braukessel. Was dir noch fehlt, steht im Notizbuch unter Pfad. Erst lesen, dann trinken.',
    tasten: 'P öffnet den Pfad.',
    pad: 'Y öffnet das Notizbuch beim Inventar, RB blättert zum Pfad.',
    touch: 'Den Pfad öffnest du oben rechts.',
    wann: (s) => !s.pathway && hat(s, 'formula'),
  },
  {
    id: 'pfad',
    titel: 'Du bist jetzt Pfadgänger: Sequenz 9',
    text: 'Sequenzen zählen rückwärts, von 9 bis 1, und je kleiner die Zahl, desto stärker. Den nächsten Trank darfst du erst trinken, wenn dieser verdaut ist. Verdaut wird, indem du so handelst, wie es dein Pfad verlangt. Was wie viel bringt und welche Fähigkeiten du hast, steht im Pfad-Reiter.',
    tasten: 'P öffnet den Pfad, 1 bis 9 setzen Fähigkeiten in der Welt ein.',
    pad: 'Y öffnet das Notizbuch beim Inventar, RB blättert zum Pfad. X setzt die gewählte Fähigkeit ein.',
    touch: 'Den Pfad öffnest du oben rechts.',
    wann: (s) => !!s.pathway,
    bis: () => true,
  },
  {
    id: 'unruhe',
    titel: 'Die Unruhe steigt',
    text: 'Geistsicht, Fähigkeiten und Tränke wecken Stimmen. Die Unruhe klingt langsam von selbst ab, Ruhetee und Handeln nach deinem Pfad senken sie schneller. Bei 100 verlierst du die Kontrolle, und das kostet Geld, Leben und Verdauung.',
    wann: (s) => !!s.pathway && (s.unruhe ?? 0) >= 25,
    bis: () => true,
  },
  {
    // Seb 02.12.2026: keine feste Festnahme in der Story, aber kleine Tipps bei der ersten Festnahme (Wexmoor).
    // `ueberall`: gilt auch nach Kettlegate; abschalten wie alle Tipps über Optionen → Einstiegstipps.
    id: 'festnahme',
    ueberall: true,
    titel: 'Festgenommen',
    text: 'Aus der Zelle kommst du auf mehreren Wegen: Zunder holt dich raus, das erste Mal umsonst, danach gegen Kaution. Du kannst auch mit einem Werkzeug das Schloss knacken oder die Strafe absitzen. Ein Ausbruch macht die Fahndung schlimmer.',
    wann: (s) => s.map === 'wx_zelle',
  },
  {
    id: 'fahndung',
    ueberall: true,
    titel: 'Gesucht',
    text: 'Je höher die Fahndung, desto schneller erkennen dich die Grauspäher. Untertauchen und Schlafen senken sie, eine passende Verkleidung lässt dich an den Streifen vorbei. Bei jeder Festnahme verlierst du einen Teil deines Geldes.',
    wann: (s) => s.flags.has(tippFlag('festnahme')) && s.map !== 'wx_zelle',
  },
];

/** Erinnerung im ersten echten Kampf nach Holts Training (steht im Meldungsfeld, wie die Übungen). */
export const KAMPF_TIPP = {
  id: 'kampf',
  titel: 'Kein Training mehr',
  text: 'Jetzt trifft der Gegner richtig. Weiche aus, wenn sich der Ring um dich schließt, oder pariere im Moment des Einschlags. Verbände heilen unter „Gegenstände“. Läuft es schlecht: „Fliehen“ klappt fast immer. Und eine Niederlage ist nicht das Ende des Spiels.',
  tasten: 'Leertaste weicht aus, F pariert.',
  pad: 'X weicht aus, B pariert.',
  touch: 'Die Knöpfe „Ausweichen“ und „Parieren“ liegen unten.',
};

export const tippFlag = (id) => `tipp_${id}`;

/** Gilt die Einstiegshilfe in diesem Spielstand noch? Nur in Kettlegate, nach Kapitel 1 nicht mehr. */
export function einstiegAktiv(state) {
  return !!state?.flags && !state.flags.has('k2_arrived');
}

/** Der nächste fällige, noch nie gezeigte Tipp (oder null). */
export function faelligerTipp(state, ctx = {}) {
  if (!state?.flags) return null;
  const einstieg = einstiegAktiv(state);
  for (const t of TIPPS) {
    if (!einstieg && !t.ueberall) continue; // Einstiegstipps nur in Kettlegate, Festnahme-Tipps auch danach
    if (state.flags.has(tippFlag(t.id))) continue;
    let ok = false;
    try { ok = !!t.wann(state, ctx); } catch { ok = false; }
    if (ok) return t;
  }
  return null;
}

/** Bleibt eine gezeigte Karte stehen? Sobald ihr Anlass vorbei ist (Ziel erledigt, Ort verlassen), verschwindet sie. */
export function tippNochPassend(state, tipp, ctx = {}) {
  try { return !!(tipp.bis ?? tipp.wann)(state, ctx); } catch { return false; }
}

/** Merkt einen Tipp als gezeigt (Flag im Spielstand, damit er nach dem Laden nicht wiederkommt). */
export function tippGezeigt(state, id) {
  state.flags.add(tippFlag(id));
}

/** Kampf-Erinnerung fällig? Erster Kampf ohne Übungsanleitung, nach dem Training, in Kettlegate. */
export function kampfTippFaellig(state, combat) {
  return einstiegAktiv(state) && !combat?.lehre && state.flags.has('training_done') && !state.flags.has(tippFlag(KAMPF_TIPP.id));
}
