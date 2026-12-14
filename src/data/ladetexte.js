/**
 * Texte für die Ladebildschirme (Start, Spielstand laden, Stadt- und Kapitelwechsel), 2026-11-29.
 *
 * TIPPS: kurze Spielhinweise, abgeleitet aus dem Lexikon (data/lexikon.js). Ein Tipp erscheint erst, wenn sein
 * Lexikon-Eintrag (`lex`) im Spielstand frei ist – so verrät der Ladebildschirm nichts, dem man noch nicht begegnet ist.
 * Ohne `lex` gilt er immer (Grundlagen). Ändern sich Regeln im Lexikon, hier mitziehen.
 *
 * ZITATE: Stimmen aus der Welt je Stadt, ohne Handlung vorwegzunehmen. `allgemein` gilt für den allerersten Start
 * und überall dazu. Eine Stadt kommt erst dran, wenn man dort ist (oder gerade hinfährt).
 *
 * Englisch: src/i18n/en/ladetexte.json (deutscher Text → englischer Text).
 */

export const LADE_TIPPS = [
  // Grundlagen
  { t: 'Mit E sprichst du mit Leuten und untersuchst, was vor dir liegt. Unten am Bildrand steht, was E gerade tut.' },
  { t: 'Esc öffnet das Menü. Dort lässt sich jede Taste umbelegen, und ein Gamepad geht auch.' },
  { t: 'Das Notizbuch (J) sammelt Aufträge, Fälle und das Lexikon zum Nachschlagen.' },
  { t: 'Unter Optionen findest du Textgröße, Farbhilfe und ein ruhigeres Kampftempo.' },
  // Ermittlung
  { t: 'Oben links steht dein nächstes Ziel. Auf der Stadtkarte ist es markiert.', lex: 'wegweiser' },
  { t: 'Festgefahren? Frag Inspektorin Marlowe im Revier nach einem Rat.', lex: 'wegweiser' },
  { t: 'Eine Quelle macht eine Vermutung, zwei Quellen machen sie sehr wahrscheinlich.', lex: 'hinweise' },
  { t: 'Wähle im Fall zwei Informationen und verknüpfe sie mit V zu einer Schlussfolgerung.', lex: 'schlussfolgerung' },
  { t: 'Gelöste Fälle bringen Ansehen. Höhere Ränge öffnen Akten und Gespräche.', lex: 'ansehen' },
  { t: 'Die Geistsicht (Q) zeigt versteckte Spuren und die Aura der Pfadgänger. Sie kostet aber Nerven.', lex: 'geistsicht' },
  // Pfad
  { t: 'Keine Sequenz lässt sich überspringen. Je kleiner die Zahl, desto stärker der Pfadgänger.', lex: 'pfad' },
  { t: 'Zutaten für deine nächsten Tränke sind bei Händlern markiert. Der Laden warnt, bevor du sie verkaufst.', lex: 'trank' },
  { t: 'Handle nach dem Grundsatz deines Pfades, dann verdaut der Trank. Der Pfad-Reiter (P) zeigt, was wie viel bringt.', lex: 'verdauung' },
  { t: 'Wer den nächsten Trank zu früh trinkt, riskiert den Kontrollverlust.', lex: 'verdauung' },
  { t: 'Welt-Fähigkeiten liegen auf den Tasten 1 bis 9 und laden nur in der Spielzeit wieder auf.', lex: 'welt_faehigkeiten' },
  { t: 'Ein misslungenes Ritual kostet Verdauung und Unruhe, aber du darfst es immer wiederholen.', lex: 'rituale' },
  { t: 'Der Rest eines gefallenen Pfadgängers ersetzt am Braukessel die Hauptzutat seines Tranks.', lex: 'beyonder_rest' },
  { t: 'Die Pfadgestalt (Taste 0) zehrt an den Nerven. Nimm sie an, wenn es darauf ankommt.', lex: 'gestalt' },
  // Geist
  { t: 'Nerven bezahlen Geistsicht und Fertigkeiten. Ein einfacher Angriff im Kampf gibt welche zurück.', lex: 'nerven' },
  { t: 'Ruhetee und Handeln nach deinem Grundsatz senken die Unruhe schneller.', lex: 'unruhe' },
  { t: 'Ein Kontrollverlust ist nie das Ende, aber er kostet Schilling, Leben und Verdauung.', lex: 'kontrollverlust' },
  { t: 'Korrumpierte Stücke reinigt Dr. Varga im Revier.', lex: 'korruption' },
  { t: 'Ab 65 Unruhe hinterlässt du dunkle Spuren, und Gegner wittern dich früher.', lex: 'unruhe_spuren' },
  // Kampf
  { t: 'Drückst du im Takt, trifft dein Angriff präzise.', lex: 'kampf' },
  { t: 'Ausweichen ist großzügig und kostet Nerven. Parieren ist knapp und bringt Konzentration samt Konter.', lex: 'kampf' },
  { t: 'Wechsle die Fertigkeiten. Gegner durchschauen, was du immer wieder einsetzt.', lex: 'gewoehnung' },
  { t: 'Im Kampf benutzt du einmal pro Zug einen Gegenstand, ohne dass dein Zug endet.', lex: 'leben' },
  { t: 'Leben kommt nicht von selbst zurück. Verbände, Tonikum und eine Nacht im Bett helfen.', lex: 'leben' },
  { t: 'Vor Eliten und Bossen musst du nach dem Rückzug noch zwei Runden durchhalten.', lex: 'flucht' },
  { t: 'Holt ein Gegner sichtbar aus, kannst du ihn nicht unterbrechen. Weich aus, pariere oder schütze dich.', lex: 'aufladeschlag' },
  // Besitz
  { t: 'Bei Händlern mit An- und Verkauf wechselst du mit V zum Verkaufen.', lex: 'haendler' },
  { t: 'Zwei Ausrüstungs-Sets merken sich je eine Zusammenstellung. R wechselt zwischen ihnen.', lex: 'ausruestung' },
  { t: 'Wer zu viel schleppt, läuft langsamer. Überzähliges lagerst du im Büro.', lex: 'tragkraft' },
  { t: 'Artefakte wirken, solange sie im Inventar liegen, ihre Nachteile auch.', lex: 'artefakte' },
  { t: 'Ein gebundenes Artefakt will jede halbe Stunde etwas. Enttäuscht es, hegt es Groll.', lex: 'launen' },
  // Menschen
  { t: 'Freundliche Händler verlangen weniger. Über „Etwas schenken …“ im Gespräch gewinnst du Freunde.', lex: 'beziehungen' },
  { t: 'Alle fünf Minuten beginnt reihum ein geheimes Treffen und bleibt vier Minuten offen.', lex: 'zirkel' },
  { t: 'Ob Freund oder Feind: Was du mit einem Einzelgänger entschieden hast, bleibt so.', lex: 'einzelgaenger' },
  { t: 'Beim Schlafen im Unterschlupf sinkt die Fahndungsstufe.', lex: 'fahndung' },
  { t: 'Zu zweit teilt ihr Ansehen, Fälle und den Geldbeutel, aber jeder verteidigt sich selbst.', lex: 'koop' },
  // Welt
  { t: 'Ein Spieltag dauert 10 Minuten. Manche Händler und Begegnungen gibt es nur bei Nacht.', lex: 'zeit' },
  { t: 'Regen schwächt Brand und Gift, Nebel hilft Maske und Echo.', lex: 'wetter' },
  { t: 'In Nebelnächten sind Gegner zäher, dafür fällt doppelt so oft Beute.', lex: 'nebelnacht' },
  { t: 'Wer nachts schläft, träumt manchmal einen Hinweis zum laufenden Fall.', lex: 'schlafen' },
  { t: 'Sicher reisen ist langsam, aber Leben und Nerven erholen sich unterwegs.', lex: 'reisen' },
];

export const LADE_ZITATE = {
  allgemein: [
    { t: 'Im Nebel sieht jeder Schatten aus wie ein Verdächtiger.', von: 'Kettlegater Sprichwort' },
    { t: 'Eine Akte ist erst geschlossen, wenn niemand mehr lügt.', von: 'Notiz im Revier' },
    { t: 'Wer nach Stimmen lauscht, sollte wissen, wann er aufhört.', von: 'Alte Warnung' },
    { t: 'Die Laterne brennt nicht für dich. Sie brennt gegen die Nacht.', von: 'Laternenwärter' },
  ],
  kettlegate: [
    { t: 'Der Nebel zahlt keinen Standplatz und braucht den meisten.', von: 'Händlerin am Altmarkt' },
    { t: 'Gute Handschuhe erkennt man daran, dass niemand sie zurückbringt.', von: 'Gerede am Altmarkt' },
    { t: 'Am Kanalhafen wird alles verladen, auch Geheimnisse.', von: 'Hafenarbeiter' },
    { t: 'Der Nachtmarkt fragt nicht, woher du kommst. Nur, was du zahlst.', von: 'Standbesitzer' },
    { t: 'Kettlegate schläft nie. Es tut nur so.', von: 'Kettlegater Kurier' },
  ],
  wexmoor: [
    { t: 'Das Moor vergisst nichts. Es wartet nur, bis man es vergisst.', von: 'Torfstecher' },
    { t: 'Im Salzwatt geht man nie zweimal denselben Weg.', von: 'Wattführer' },
    { t: 'Im Lichtamt brennt das Licht länger als die Geduld.', von: 'Wexmoorer Bote' },
    { t: 'Wer hier fremd ist, bleibt es eine ganze Weile.', von: 'Wirt am Bahnhof' },
  ],
  dunscar: [
    { t: 'Unter Tage klopft es. Wer zurückklopft, ist selbst schuld.', von: 'Bergmann' },
    { t: 'Kalk auf den Händen, Schlacke in der Lunge, Lohn am Freitag.', von: 'Dunscarer Kalkblatt' },
    { t: 'Am Endbahnhof steigt keiner aus, der nicht muss.', von: 'Schaffner' },
    { t: 'In der Rufschlucht antwortet immer jemand. Nur nicht immer ein Mensch.', von: 'Gerede im Speisewagen' },
  ],
  calderwick: [
    { t: 'Für alles gibt es ein Formular. Für das Formular auch.', von: 'Calderwicker Anzeiger' },
    { t: 'Die Rohrpost bringt jeden Brief an. Ob er gelesen wird, steht auf einem anderen Blatt.', von: 'Postbeamter' },
    { t: 'In der Setzergasse wird jedes Wort zweimal gesetzt. Einmal für die Zeitung, einmal fürs Archiv.', von: 'Setzer' },
    { t: 'Am Quittungsmarkt zahlt man mit Papier und bezahlt mit Geduld.', von: 'Marktschreier' },
  ],
  briarholt: [
    { t: 'Auf der Winterpromenade grüßt man sich höflich und vergisst sich sofort.', von: 'Briarholter Kurblatt' },
    { t: 'In den Glasgärten blüht es auch im Frost. Frag nicht, wovon.', von: 'Gärtnerin' },
    { t: 'Die Kur heilt alles, was man bezahlen kann.', von: 'Kurgast' },
    { t: 'In den Stillenhäusern spricht niemand. Man hört trotzdem genug.', von: 'Kutscher' },
  ],
  varrowmouth: [
    { t: 'Die Flut nimmt, die Ebbe zeigt, was sie genommen hat.', von: 'Fischer am Zollhafen' },
    { t: 'Wenn die Pegelglocke schlägt, geht man vom Schlick. Nicht danach.', von: 'Hafenmeisterin' },
    { t: 'Im Wrackfeld liegen mehr Namen als auf dem Friedhof.', von: 'Taucher' },
    { t: 'Das Fährhorn klingt bei Nebel tiefer. Sagen die Alten.', von: 'Möwenfütterer' },
  ],
};

/**
 * Echos (Seb 2026-12-02): alte Sätze, die man selbst gehört oder gelesen hat, kommen auf langen Reisen wieder.
 * Erst ab der Spielmitte (Kapitel 4) und nur, wenn `flag` gesetzt bzw. der Gesprächsknoten `gesehen` besucht ist.
 * Geht die Reise in eine Stadt aus `ziel`, kommen sie bevorzugt dran (ladeTexte gewichtet), damit die großen
 * Wendungen eine Brücke haben, ohne dass man im Archiv suchen muss.
 */
export const LADE_ECHOS = [
  { t: 'Der im hellen Mantel war hier. Der wohnt jetzt unter dem Fels.', von: 'Bergmann im Nachtzug', flag: 'k3a_bergmann_gehoert', ziel: ['varrowmouth'] },
  { t: 'Unter Dunscar schläft was, das älter ist als die Gruben.', von: 'Bergmann im Nachtzug', flag: 'k3a_bergmann_gehoert', ziel: ['calderwick', 'varrowmouth'] },
  { t: 'Sequenz 1, vor vierzig Jahren. Ort des Aufschlags: keiner. Daneben steht nur: nicht angekommen.', von: 'Fallbuch am Gleisfuß', gesehen: 'bj_cw_darnell.k4s_thema1', ziel: ['varrowmouth'] },
  { t: 'Lucius Starling. Sequenz 1. Verstorben nach Ankunft.', von: 'Fallbuch am Gleisfuß', gesehen: 'bj_cw_darnell.k6_starling_eintrag', ziel: ['varrowmouth'] },
  { t: 'Steig. Werd schwer.', von: 'Lucius Starling', flag: 'won_hs2_starling', ziel: ['varrowmouth'] },
];

/** Ab diesem Kapitel streut der Ladebildschirm Echos ein. */
export const ECHO_AB_KAPITEL = 4;

/** Reihenfolge der Städte (= Stadt des jeweiligen Kapitels). */
export const LADE_STAEDTE = ['kettlegate', 'wexmoor', 'dunscar', 'calderwick', 'briarholt', 'varrowmouth'];
