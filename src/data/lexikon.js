/**
 * Lexikon im Notizbuch (2026-11-29): kurze Erklärungen der Spielsysteme zum Nachschlagen.
 * Jeder Eintrag schaltet sich frei, sobald man dem System zum ersten Mal begegnet (`frei`, geprüft in core/Lexikon.js
 * für Spieler 1 und im Koop auch für Spieler 2). Die Texte beschreiben, was der Code tatsächlich tut; ändern sich die
 * Regeln (Pathways.js, Wetter.js, Combat.js …), hier mitziehen. Gegner stehen im Bestiarium, nicht hier.
 * Englisch: src/i18n/en/lexikon.json (deutscher Text → englischer Text).
 */

export const LEXIKON_GRUPPEN = [
  { id: 'start', name: 'Erste Schritte' },
  { id: 'ermittlung', name: 'Ermittlung' },
  { id: 'pfad', name: 'Pfad und Aufstieg' },
  { id: 'geist', name: 'Geist und Unruhe' },
  { id: 'kampf', name: 'Kampf' },
  { id: 'besitz', name: 'Besitz und Artefakte' },
  { id: 'menschen', name: 'Menschen und Zirkel' },
  { id: 'welt', name: 'Welt und Zeit' },
];

const pw = (s) => s.pathway;
const seqBis = (n) => (s) => (s.pathway?.seq ?? 10) <= n;
const flag = (f) => (s) => s.flags?.has(f);
const kampfErlebt = (s) => Object.values(s.bestiar ?? {}).some((e) => e?.seen);
const starkerGegner = (s) => Object.keys(s.bestiar ?? {}).some((id) => s.bestiar[id]?.seen && (s.content.encounters?.[id]?.elite || s.content.encounters?.[id]?.boss));
const beyonderGegner = (s) => Object.keys(s.bestiar ?? {}).some((id) => s.bestiar[id]?.seen && s.content.encounters?.[id]?.beyonder_pfad);
const hatArt = (s, kind) => [s.inventory, s.storage].some((inv) => Object.keys(inv ?? {}).some((id) => inv[id] > 0 && s.item(id)?.kind === kind));

/**
 * Einträge in Anzeigereihenfolge je Gruppe. `siehe`: verwandte Einträge (werden nur verlinkt, wenn schon frei).
 * `frei(state)`: läuft mit dem Spielzustand des jeweiligen Spielers; einmal frei, bleibt der Eintrag im Spielstand.
 */
export const LEXIKON = [
  // --- Erste Schritte (Einstieg, 2026-11-29) ---------------------------------------------------
  // `neuAmStart`: bleibt bei der stillen ersten Prüfung ungelesen, damit „Lexikon (1)“ einem neuen Spieler gleich auffällt.
  {
    id: 'steuerung', gruppe: 'start', name: 'Steuerung und Menüs', neuAmStart: true,
    text: 'Du läufst mit WASD oder den Pfeiltasten. Mit E sprichst du mit Leuten und untersuchst, was vor dir liegt; unten am Bildrand steht, was E gerade tut. Q schaltet die Geistsicht an, J öffnet das Notizbuch mit Aufträgen, Fällen und diesem Lexikon, I das Inventar und P den Pfad. Esc öffnet das Menü mit Steuerung und Optionen; dort lässt sich jede Taste umbelegen. Ein Gamepad geht auch.',
    siehe: ['wegweiser'],
    frei: () => true,
  },
  {
    id: 'wegweiser', gruppe: 'start', name: 'Wohin als Nächstes?',
    text: 'Oben links steht dein nächstes Ziel samt Ort, und auf der Stadtkarte ist es markiert. Im Notizbuch (J) klickst du einen Auftrag an, um ihn zu verfolgen; „Auf der Karte“ zeigt sein Ziel auf der Stadtkarte. Die Aufträge stehen nach Kapitel und Stadt sortiert, erledigte fassen deine Entscheidungen zusammen. Kommst du nicht weiter, frag Inspektorin Marlowe im Revier: „Hast du einen Rat für mich?“ Sie sagt dir, wen du fragen und wo du suchen sollst und welche Informationen sich schon verknüpfen lassen.',
    siehe: ['hinweise', 'schlussfolgerung'],
    frei: flag('briefed_01'),
  },

  // --- Ermittlung ---------------------------------------------------------------------------
  {
    id: 'hinweise', gruppe: 'ermittlung', name: 'Hinweise und Informationen',
    text: 'Jeder Hinweis ist eine Quelle: eine Spur, eine Aussage, ein Schriftstück. Er stützt eine Information im Notizbuch. Mit einer Quelle bleibt sie eine Vermutung, ab zwei Quellen gilt sie als sehr wahrscheinlich. Falsche Informationen lassen sich widerlegen.',
    siehe: ['schlussfolgerung', 'geistsicht'],
    frei: (s) => (s.clues?.length ?? 0) > 0,
  },
  {
    id: 'schlussfolgerung', gruppe: 'ermittlung', name: 'Schlussfolgerungen',
    text: 'Im Reiter eines Falls wählst du zwei Informationen und verknüpfst sie (Taste V). Passen sie zusammen, entsteht eine Schlussfolgerung. Gesichert ist sie erst, wenn beide Informationen sehr wahrscheinlich sind. Ab Wexmoor zieht „Auto-Verknüpfen“ (Taste A) alle Verbindungen, deren Informationen schon im Notizbuch stehen.',
    siehe: ['hinweise'],
    frei: (s) => (s.clues?.length ?? 0) >= 2,
  },
  {
    id: 'ansehen', gruppe: 'ermittlung', name: 'Ansehen und Rang',
    text: 'Ansehen ist dein Ruf bei der Polizei. Gelöste Fälle und gute Enden bringen es, Fehler kosten es. Gewinne zählen nur zu einem Viertel, Verluste voll. Mit dem Ansehen steigt dein Rang, und höhere Ränge öffnen Akten und Gespräche.',
    frei: (s) => (s.honor ?? 0) !== 0 || Object.keys(s.endings ?? {}).length > 0,
  },
  {
    id: 'geistsicht', gruppe: 'ermittlung', name: 'Geistsicht',
    text: 'Mit der Geistsicht (Taste Q) siehst du, was dem bloßen Auge verborgen bleibt: versteckte Spuren und eine Aura um jeden Pfadgänger. Welchem Pfad jemand folgt, verrät erst ein Gespräch. Die Geistsicht kostet 6 Nerven pro Sekunde (mit jeder Sequenz etwas weniger, höchstens bis zur Hälfte) und treibt die Unruhe hoch. Unter 10 Nerven geht sie nicht an. Reißen die Nerven ganz ab, wirft dich ein Kopfschmerz heraus und die Unruhe springt um 15.',
    siehe: ['nerven', 'unruhe'],
    frei: (s) => !!s.spiritVision || !!s.pathway,
  },

  // --- Pfad und Aufstieg ------------------------------------------------------------------
  {
    id: 'pfad', gruppe: 'pfad', name: 'Pfade und Sequenzen',
    text: 'Ein Pfad ist eine Linie von Tränken mit eigenem Grundsatz. Es gibt zehn: Laterne, Faden, Maske, Echo, Kessel, Eisen, Schlüssel, Waage, Moor und Uhr. Man beginnt mit Sequenz 9 und steigt Stufe um Stufe bis Sequenz 1 auf, je kleiner die Zahl, desto stärker. Keine Stufe lässt sich überspringen. Jede Sequenz bringt mehr Leben, Nerven und Tragkraft; Sequenz 4 (Halbgott) und Sequenz 2 (Engel) sind besonders große Sprünge.',
    siehe: ['trank', 'verdauung', 'rituale'],
    // Playtest 09.12.: schon frei, wenn Holt oder Marlowe davon erzählt haben oder man am Nachtmarkt steht
    frei: (s) => !!s.pathway || s.flags?.has('training_nach') || s.flags?.has('marlowe_pfade') || s.map === 'nachtmarkt',
  },
  {
    id: 'trank', gruppe: 'pfad', name: 'Tränke, Formeln und Zutaten',
    text: 'Für jeden Trank brauchst du seine Formel, eine Hauptzutat und Nebenzutaten. Am Braukessel wird daraus der Trank. Zutaten, die du für die nächsten Sequenzen noch brauchst, sind bei Händlern und im Inventar markiert, und der Laden warnt, bevor du sie verkaufst. Getrunken wird nur der Trank der nächsten Stufe, und nur, wenn ihr Ritual (falls es eins gibt) schon vollzogen ist.',
    siehe: ['verdauung', 'beyonder_rest', 'rituale'],
    frei: (s) => !!s.pathway || hatArt(s, 'formula') || hatArt(s, 'potion'),
  },
  {
    id: 'verdauung', gruppe: 'pfad', name: 'Verdauung',
    text: 'Ein Trank muss verdaut werden. Die Verdauung (0 bis 100 %) wächst, wenn du nach dem Grundsatz deines Pfades handelst; was wie viel bringt, zeigt der Pfad-Reiter. Trinkst du den nächsten Trank vorher, droht der Kontrollverlust: Das Risiko beträgt 3 % plus 85 % des fehlenden Anteils, dazu kommt ein Teil der Unruhe (höchstens 95 %). Ab Sequenz 6 verdaut jede Stufe zehnmal langsamer als die davor.',
    siehe: ['trank', 'kontrollverlust'],
    frei: pw,
  },
  {
    id: 'welt_faehigkeiten', gruppe: 'pfad', name: 'Welt-Fähigkeiten',
    text: 'Jede erreichte Sequenz bringt eine Fähigkeit für außerhalb des Kampfes: zum Erkunden, Ermitteln, Handeln oder Reisen. Du setzt sie im Pfad-Reiter oder mit den Tasten 1 bis 9 ein. Sie kosten Nerven und Unruhe und brauchen danach eine Weile, um wieder bereit zu sein; dabei zählt nur Spielzeit, keine Menüs und Kämpfe.',
    siehe: ['nerven', 'unruhe'],
    frei: (s) => (s.talents?.().length ?? 0) > 0,
  },
  {
    id: 'rituale', gruppe: 'pfad', name: 'Rituale und Wächter',
    text: 'Ab Sequenz 6 verlangt der Trank vorher ein Ritual, eine Prüfung, die zu deinem Pfad passt; die Schritte stehen im Pfad-Reiter. Rituale hängen nie an einem Ort, den man verpasst haben kann. Misslingt eines, kostet das Verdauung und Unruhe, wiederholen darf man immer. Ab Sequenz 4 legt man sie allein ab, und vor Sequenz 4 und 2 steht am Ende ein Wächter (Schwellenwächter, Grenzwächter).',
    siehe: ['trank', 'verdauung'],
    frei: seqBis(7),
  },
  {
    id: 'sude', gruppe: 'pfad', name: 'Freies Brauen (Kessel)',
    text: 'Ab Sequenz 6 auf dem Pfad des Kessels braust du am Braukessel auch ohne Formel: bis zu drei Zutaten und ein leeres Gefäß. Passen sie zu einem Rezept, entsteht ein Sud, sonst ein Trüber Sud. Jedes Rezept, das du zum ersten Mal triffst, gilt als eigene Erfindung. Sude mit Wirkung halten eine Zeit lang an.',
    frei: (s) => !!s.freeBrewUnlocked?.(),
  },
  {
    id: 'beyonder_rest', gruppe: 'pfad', name: 'Pfadgänger-Rest',
    text: 'Ein Pfadgänger, der fällt, lässt manchmal einen Rest zurück: was der Trank aus ihm gemacht hat (je nach Sequenz 1 bis 12 %, bei Kopfgeldjägern 35 %). Am Braukessel ersetzt der Rest die Hauptzutat im Trank seines Pfades und seiner Sequenz. Formel und Nebenzutaten brauchst du weiterhin. Ein Trank aus einem Rest wirkt genauso, schlägt beim Trinken aber um 20 Prozentpunkte öfter fehl.',
    siehe: ['trank', 'kopfgeld'],
    frei: (s) => beyonderGegner(s) || Object.keys(s.inventory ?? {}).some((id) => /^rest_/.test(id)),
  },
  {
    id: 'nachbarpfade', gruppe: 'pfad', name: 'Nachbarpfade und Pfadwechsel',
    text: 'Jeder Pfad hat genau einen Nachbarn: Laterne und Schlüssel, Echo und Maske, Faden und Uhr, Waage und Eisen, Kessel und Moor. Wer Sequenz 4 erreicht hat, darf statt der eigenen dritten Stufe einmal den Trank der Sequenz 3 des Nachbarpfades trinken. Was du bis Sequenz 4 warst, bleibt, samt Fähigkeiten; ab Sequenz 3 wächst du auf dem neuen Pfad weiter. Ein zweiter Wechsel ist unmöglich.',
    frei: seqBis(5),
  },
  {
    id: 'gestalt', gruppe: 'pfad', name: 'Pfadgestalt',
    text: 'Ab Sequenz 4 mit mindestens 50 % Verdauung kannst du im Pfad-Reiter (oder mit Taste 0) deine Pfadgestalt annehmen. Menschen ohne Pfad und Wesen, die zwei Sequenzen unter dir liegen, brechen vor ihr zusammen; gegen alles andere kämpfst du mit 30 % mehr Schaden und nimmst 20 % weniger. Die Gestalt zehrt an den Nerven und treibt die Unruhe hoch (Sequenz 4: 1,5 pro Sekunde, Sequenz 3: 0,7), und diese Unruhe senkt nur das natürliche Abklingen. Annehmen geht nur unter 15 Unruhe und mit mindestens 30 Nerven; sinken die Nerven unter 15, fällt sie wieder ab. Ab 50 % Verdauung wirken deine Fähigkeiten auch ohne Gestalt 10 % stärker.',
    siehe: ['unruhe'],
    frei: seqBis(4),
  },
  {
    id: 'pruefstein', gruppe: 'pfad', name: 'Prüfstein im Pfadviertel',
    text: 'In jedem Calderwicker Pfadviertel steht ein Prüfstein. Wer auf diesem Pfad Sequenz 4 ist, stellt sich dort einmal je halbe Stunde allein einer Kampfprüfung unter der Regel des Pfades. Bestanden: sofort 15 % Verdauung, und der nächste Gegner wird stärker. Misslungen: ein Trostpreis von 1 bis 5 %.',
    siehe: ['verdauung'],
    frei: (s) => flag('k4_arrived')(s) && seqBis(4)(s),
  },
  {
    id: 'heimkehr', gruppe: 'pfad', name: 'Rückkehr in alte Städte',
    text: 'Eine Reise zurück gibt es lange nicht. Nur der Pendelzug am Gleisfuß fährt von Calderwick nach Dunscar und zurück. Erst sobald jemand Sequenz 3 erreicht hat, führt der Weg auch wieder nach Kettlegate und Wexmoor. Dort hat sich einiges verändert, und dein Nachhall in den alten Städten hilft beim Verdauen.',
    frei: (s) => !!s.heimkehr?.(),
  },

  // --- Geist und Unruhe -------------------------------------------------------------------
  {
    id: 'nerven', gruppe: 'geist', name: 'Nerven',
    text: 'Nerven sind deine geistige Ausdauer. Sie bezahlen Geistsicht, Fertigkeiten und Welt-Fähigkeiten, und jedes Ausweichen im Kampf kostet 3. Ein einfacher Angriff gibt 4 zurück (präzise 6), eine Parade 2. Außerhalb von Geistsicht und Gestalt erholen sie sich von selbst, ab 60 Unruhe nur halb so schnell.',
    siehe: ['geistsicht', 'unruhe'],
    frei: () => true,
  },
  {
    id: 'unruhe', gruppe: 'geist', name: 'Unruhe',
    text: 'Unruhe (0 bis 100) sind die Stimmen, die mit dem Pfad kommen. Sie steigt mit jedem Trank, mit Geistsicht, Welt-Fähigkeiten, Artefakten und wenn die Nerven reißen. Sie klingt langsam von selbst ab; Ruhetee und Handeln nach deinem Grundsatz senken sie schneller. Ab Sequenz 5 steigt sie nur noch halb so stark. Ab 50 zeigen sich Risse am Bildrand, bei 100 verlierst du die Kontrolle.',
    siehe: ['kontrollverlust', 'unruhe_spuren', 'macken'],
    frei: (s) => !!s.pathway || (s.unruhe ?? 0) > 0,
  },
  {
    id: 'kontrollverlust', gruppe: 'geist', name: 'Kontrollverlust',
    text: 'Erreicht die Unruhe 100 oder wehrt sich dein Körper gegen einen zu frühen Trank, verlierst du die Kontrolle. Es ist nie das Ende des Spiels, aber es kostet: ein Fünftel deiner Schilling, Leben bis auf 40 %, 20 Punkte Verdauung, und die Nerven fallen auf 30. Danach liegt die Unruhe bei 40. Schlimmer noch: Alles, was du am Leib trägst, wird korrumpiert.',
    siehe: ['korruption', 'unruhe'],
    frei: (s) => (s.unruhe ?? 0) >= 50 || (s.corruptedItems?.().length ?? 0) > 0,
  },
  {
    id: 'korruption', gruppe: 'geist', name: 'Korruption',
    text: 'Bei einem Kontrollverlust fressen sich Tentakel in die ausgerüstete Waffe, angelegte Kleidung und alle mitgeführten Artefakte. Korrumpierte Stücke zehren an Leben und Nerven, solange sie in Gebrauch sind. Ablegen geht im Inventar, bei korrumpierten Artefakten ausnahmsweise auch. Reinigen kann Dr. Varga im Revier, oder du nimmst Läutersalz von Nell Rauhfuß.',
    siehe: ['kontrollverlust', 'artefakte'],
    frei: (s) => (s.corruptedItems?.().length ?? 0) > 0 || Object.keys(s.corrupted ?? {}).length > 0,
  },
  {
    id: 'unruhe_spuren', gruppe: 'geist', name: 'Spuren der Unruhe',
    text: 'Ab 65 Unruhe hinterlässt du draußen dunkle Abdrücke, ab 85 glühen sie rötlich. Gegner auf der Karte wittern die Spur und bemerken dich aus 30 % (bei glühenden Spuren 50 %) größerer Entfernung. Sinkt die Unruhe, etwa durch Ruhetee, verschwinden auch die Spuren.',
    siehe: ['unruhe'],
    frei: (s) => (s.unruhe ?? 0) >= 65,
  },
  {
    id: 'macken', gruppe: 'geist', name: 'Bleibende Macken',
    text: 'Wer knapp am Kontrollverlust vorbeischrammt, behält manchmal etwas zurück. Das gilt, wenn die Unruhe 90 erreicht und danach ohne Kontrollverlust unter 50 fällt, oder wenn ein Trank mit mindestens 40 % Risiko trotzdem gelingt. Dann bleibt mit 30 % Chance eine Macke: eine pfadtypische Eigenheit mit kleinem Nachteil, für immer, höchstens drei je Spieler.',
    siehe: ['unruhe', 'kontrollverlust'],
    frei: (s) => (s.mackenList?.().length ?? 0) > 0 || !!s.macken?.nah,
  },

  // --- Kampf ------------------------------------------------------------------------------
  {
    id: 'kampf', gruppe: 'kampf', name: 'Takt, Ausweichen und Parieren',
    text: 'Kämpfe laufen in Runden. Angriffe kommen im Takt: Wer im richtigen Moment drückt, trifft präzise. Jeden gegnerischen Schlag kannst du ausweichen (großzügiges Zeitfenster, kostet Nerven) oder parieren (enges Fenster, bei Eliten und Bossen noch enger). Eine Parade bringt Konzentration und einen Konter; wer alle Schläge einer Attacke pariert, setzt zum Gegenschlag an. Unter 40 % Leben werden Gegner schneller und härter.',
    siehe: ['konzentration', 'flucht', 'aufladeschlag'],
    frei: kampfErlebt,
  },
  {
    id: 'konzentration', gruppe: 'kampf', name: 'Konzentration und Fertigkeiten',
    text: 'Konzentration (K) bezahlt die Fertigkeiten deines Pfades im Kampf. Du gewinnst sie unter anderem durch Paraden. Fertigkeiten kosten zusätzlich Nerven, dicke Fertigkeiten ein tiefes Loch. Fertigkeiten früherer Sequenzen werden mit jeder Stufe darüber zur Gewohnheit und kosten weniger Nerven. Im Pfad-Reiter lassen sich Fertigkeiten für den Kampf ausblenden.',
    siehe: ['kampf', 'gewoehnung'],
    frei: (s) => !!s.pathway && kampfErlebt(s),
  },
  {
    id: 'gewoehnung', gruppe: 'kampf', name: 'Gegner lernen dich kennen',
    text: 'Setzt du dieselbe Fertigkeit immer wieder gegen denselben Gegner ein, durchschaut er sie: Die ersten drei Einsätze in Folge wirken voll, danach verliert jeder weitere 10 % Wucht, bis höchstens 30 %. Ein anderer Zug, auch der einfache Angriff, bricht die Reihe. Hast du eine Gegnerart oft besiegt (8 Siege) und eine Fertigkeit oft gegen sie benutzt (15 Einsätze), kommt sie vorbereitet und erkennt deinen Lieblingszug schneller.',
    siehe: ['konzentration'],
    frei: (s) => !!s.pathway && kampfErlebt(s),
  },
  {
    id: 'leben', gruppe: 'kampf', name: 'Leben, Heilen und Niederlagen',
    text: 'Leben kommt nicht von selbst zurück. Verbände und Fenwicks Tonikum heilen, Riechsalz bringt Nerven zurück; im Kampf benutzt du einmal pro Zug einen Gegenstand, ohne dass dein Zug endet. Schlafen auf einer Pritsche oder in einem Bett heilt nachts ganz, tagsüber reicht es nur für ein Nickerchen. Auch die sichere Kutsche über die Stadtkarte gibt etwas Leben und Nerven zurück. Verlierst du einen Kampf, ist das Spiel nicht vorbei: Du kommst mit wenig Leben wieder zu dir, in Gefahrengebieten fehlt danach ein Teil deiner Schilling. Umsonst ist ein Sturz trotzdem nicht: Als Pfadgänger nutzen die Stimmen deine Ohnmacht und deine Unruhe steigt (nie bis zum Kontrollverlust), ohne Pfad kostet er Nerven. Auf Albtraum ist ein Sturz endgültig und löscht den Spielstand.',
    siehe: ['kampf', 'schlafen', 'haendler'],
    frei: (s) => kampfErlebt(s) || (s.hp ?? 0) < (s.maxHp ?? 0),
  },
  {
    id: 'flucht', gruppe: 'kampf', name: 'Flucht',
    text: 'Vor gewöhnlichen Gegnern fliehst du sofort. Eliten und Bosse halten dich fest: Der Rückzug beginnt, und du musst noch 2 Runden durchhalten, bevor du entkommst. Vor manchen Gegnern gibt es kein Entkommen; dann steht im Kampfmenü bei „Fliehen“ „unmöglich“.',
    siehe: ['kampf'],
    frei: kampfErlebt,
  },
  {
    id: 'aufladeschlag', gruppe: 'kampf', name: 'Aufladeschlag',
    text: 'Eliten und Bosse holen ab der zweiten Runde manchmal sichtbar zu einem großen Angriff aus. Die Aufladung lässt sich nicht unterbrechen; Betäubung und Verwirrung warten bis danach. Jeder Schlag trifft 1,8-mal so hart, nimmt aber höchstens 55 % deiner maximalen Leben. Begegne ihm mit Ausweichen, Parieren, Schutz, Heilung oder Rückzug. Zu zweit trifft er beide.',
    siehe: ['kampf'],
    frei: starkerGegner,
  },
  {
    id: 'gegner_angst', gruppe: 'kampf', name: 'Gegner fürchten dich',
    text: 'Ab Sequenz 7 halten gewöhnliche Gegner in der Stadt Abstand, statt dich zu jagen. Bosse, Auftragsziele und Gegner aus Gefahrengebieten bleiben angriffslustig, solange sie nicht deutlich unter deiner Stufe liegen.',
    frei: seqBis(7),
  },

  // --- Besitz und Artefakte ---------------------------------------------------------------
  {
    id: 'haendler', gruppe: 'besitz', name: 'Schilling und Händler',
    text: 'Schilling bekommst du für Fälle, Aufträge und Beute. Händler verkaufen Heilmittel, Kleidung, Waffen und später Formeln und Zutaten. Manche Ware gibt es erst ab einem bestimmten Rang oder Pfad; im Laden steht beim Schloss, was fehlt. Wer An- und Verkauf anbietet, kauft dir auch Beute ab (Taste V wechselt zum Verkaufen). Freundliche Händler geben Rabatt. In Kettlegate liegen die wichtigsten Läden auf dem Nachtmarkt unter der Krähenbrücke.',
    siehe: ['beziehungen', 'tragkraft'],
    frei: (s) => !!s.flags?.has('lex_laden') || s.map === 'nachtmarkt',
  },
  {
    id: 'ausruestung', gruppe: 'besitz', name: 'Waffen und Kleidung',
    text: 'Im Inventar (I) legst du Waffen und Kleidung an. Die Waffe bestimmt deinen Angriff; Hüte, Mäntel und Amulette wirken nur, solange du sie trägst. Ein neues Stück für einen freien Platz legst du gleich an. Zwei Ausrüstungs-Sets merken sich je eine Zusammenstellung, eine für den Kampf und eine zum Tragen; R wechselt zwischen ihnen.',
    siehe: ['tragkraft', 'haendler'],
    frei: (s) => hatArt(s, 'gear') || Object.keys(s.inventory ?? {}).filter((id) => s.inventory[id] > 0 && s.item(id)?.kind === 'weapon').length > 1,
  },
  {
    id: 'tragkraft', gruppe: 'besitz', name: 'Tragkraft',
    text: 'Alles im Inventar wiegt etwas: Waffen 4 Pfund, Kleidung, Artefakte und Trophäen 2, Tränke und Verbrauchsgüter 1, Zutaten ein halbes, Formeln und Schlüssel nichts. Du trägst 40 Pfund Grundlast plus 3 Pfund je Wachstumsstufe deines Pfades und Boni aus Ausrüstung. Wer mehr schleppt, läuft langsamer. Überzähliges lagerst du im Büro oder einem Versteck ein.',
    frei: (s) => !!s.isOverloaded?.() || (s.carryWeight?.() ?? 0) >= 0.6 * (s.carryCapacity?.() ?? Infinity),
  },
  {
    id: 'artefakte', gruppe: 'besitz', name: 'Artefakte',
    text: 'Artefakte haben starke Vorteile und schwere Nachteile. Es gibt kein An- und Ablegen: Beides wirkt, solange das Artefakt in deinem Inventar ist. Ein Artefakt aufzunehmen bringt Unruhe, und mehrere Artefakte streiten sich ständig um dich, jenseits ihrer Höchstzahl deutlich heftiger. Wer etwas nicht spüren will, lagert es im Büro oder einem Versteck ein.',
    siehe: ['launen', 'korruption'],
    frei: (s) => hatArt(s, 'artifact'),
  },
  {
    id: 'launen', gruppe: 'besitz', name: 'Launische Artefakte',
    text: 'Artefakte binden sich mit der Tragezeit an dich: Fremd, Vertraut (nach einer halben Stunde Tragezeit), Gebunden (nach anderthalb Stunden), Verwachsen (nach drei Stunden). Mit jeder Stufe wirken ihre Vorteile stärker, verwachsen auch die Nachteile. Ab „Gebunden“ will das Stück jede halbe Stunde etwas, je nach seinem Wesen; wird es enttäuscht, hegt es Groll. Eingelagert ruht die Bindung, verlässt es dich ganz, reißt sie.',
    siehe: ['artefakte'],
    frei: (s) => (s.activeArtifacts?.() ?? []).some((id) => (s.launeStufe?.(id)?.stufe ?? 0) >= 1),
  },

  // --- Menschen und Zirkel ----------------------------------------------------------------
  {
    id: 'beziehungen', gruppe: 'menschen', name: 'Beziehungen',
    text: 'Jede Figur hat eine Beziehung zu dir und daraus eine von drei Stimmungen: feindselig, neutral oder freundlich. Gespräche, Aufträge und Geschenke ändern sie; über „Etwas schenken …“ im Gespräch gibst du etwas, das die Figur mag. Die Option steht nur bei Figuren, bei denen ein Geschenk gerade etwas bewirkt. Freundliche Händler verlangen weniger, feindselige mehr.',
    frei: (s) => (s.relationList?.().length ?? 0) > 0,
  },
  {
    id: 'zirkel', gruppe: 'menschen', name: 'Zirkel und geheime Treffen',
    text: 'Ab Fall 4 kannst du Zirkeln beitreten, die sich im Verborgenen treffen. Alle 5 Minuten Spielzeit beginnt reihum das Treffen eines Zirkels und bleibt 4 Minuten offen. Dort stellt jedes Mitglied ein Los vor, auf das alle bieten, und fragt nach einer Zutat, die es sucht. Zum Schluss darfst du selbst Artefakte oder Formeln versteigern. Manchmal sitzt die Fasserin mit am Tisch und fasst Beutestücke zu Artefakten.',
    siehe: ['einzelgaenger'],
    frei: (s) => !!s.gatheringsUnlocked?.(),
  },
  {
    id: 'einzelgaenger', gruppe: 'menschen', name: 'Einzelgänger',
    text: 'Einzelgänger sind Pfadgänger ohne Zirkel, jeder mit eigenem Pfad und eigener Sequenz. Du kannst dich mit ihnen anfreunden oder sie dir zum Feind machen; ist das einmal entschieden, bleibt es so. Freunde bürgen für neue Zirkel, Feinde greifen an und lassen ihre Zutat fallen.',
    siehe: ['zirkel'],
    frei: (s) => (s.knownLoners?.().length ?? 0) > 0,
  },
  {
    id: 'rivale', gruppe: 'menschen', name: 'Rivale',
    text: 'Ab Wexmoor geht ein zweiter Pfadgänger deinen Pfad. Er steigt parallel zu dir auf, kauft Zutaten deines nächsten Tranks weg und taucht in den Straßen und auf Treffen auf. Du kannst ihn bekämpfen, bestehlen, gehen lassen oder ihm nach zwei Siegen ein Bündnis anbieten. Manchmal steht er schon in deinem Ritualkreis. Zu zweit hat jeder Spieler seinen eigenen Rivalen.',
    frei: (s) => !!s.rivaleDaten?.(s.acting ?? 1),
  },
  {
    id: 'fahndung', gruppe: 'menschen', name: 'Fahndung und Zelle',
    text: 'Wo die Polizei nach dir sucht, melden Streifen jede Sichtung. Jede Sichtung, der du entkommst, hebt die Fahndungsstufe; mit der Zeit und beim Schlafen im Unterschlupf sinkt sie. Wirst du gefasst, landest du in der Zelle und ein Teil deiner Schilling wird beschlagnahmt. Aus der Zelle holt dich jemand heraus, oder du brichst aus: Werkzeug finden, Schloss knacken, über die Mauer, jeder Schritt ein Wagnis.',
    frei: (s) => (s.wanted ?? 0) > 0 || flag('k2_arrived')(s),
  },
  {
    id: 'kopfgeld', gruppe: 'menschen', name: 'Kopfgeld auf dich',
    text: 'Hast du fünf verschiedene Pfadgänger getötet, ist ein Preis auf dich ausgesetzt. Dann jagt dich je Stadt und halbe Stunde ein Kopfgeldjäger in einem zufälligen Gefahrengebiet: ein starker Pfadgänger mit den Fertigkeiten seines Pfades, so zäh wie ein Boss. Nach seinem Fall kommt erst in der nächsten halben Stunde wieder einer. Jäger lassen ihren Rest deutlich öfter fallen.',
    siehe: ['beyonder_rest'],
    frei: (s) => !!s.kgjKopfgeld?.(),
  },
  {
    id: 'koop', gruppe: 'menschen', name: 'Zu zweit spielen',
    text: 'Spieler 2 begleitet den Ermittler mit eigenem Leben, eigenen Nerven, eigenem Inventar und einem eigenen Pfad samt Sequenz, Verdauung, Unruhe und Ritualen. Ansehen, Fälle und Geldbeutel teilt ihr. Gegner halten zu zweit deutlich mehr aus und greifen jeden Spieler an, darum muss sich jeder selbst verteidigen.',
    frei: (s) => !!s.hasP2?.(),
  },

  // --- Welt und Zeit ----------------------------------------------------------------------
  {
    id: 'zeit', gruppe: 'welt', name: 'Tag, Nacht und Jahreszeiten',
    text: 'Ein Spieltag dauert 10 Minuten Spielzeit: 5 Minuten Tag (6 bis 18 Uhr) und 5 Minuten Nacht. Sechs Spieltage sind eine Jahreszeit, das Jahr beginnt im Herbst. Am vierten Tag jeder Jahreszeit feiert eine Stadt ein Fest. Manche Händler, Gegner und Begegnungen gibt es nur bei Nacht. Was nur einmal geht (Prüfstein, Post, Tiere füttern, Kopfgeldjäger), gilt je halbe Stunde Spielzeit.',
    siehe: ['wetter', 'schlafen'],
    frei: (s) => !!s.isNight?.() || (s.playTime ?? 0) >= 900,
  },
  {
    id: 'wetter', gruppe: 'welt', name: 'Wetter',
    text: 'Jede Stadt hat ihr eigenes Wetter, das je Tageshälfte wechselt: klar, Regen, Sturm, Frost (nur im Winter) oder Nebel. Draußen wirkt es im Kampf: Regen schwächt Brand und Gift, Sturm stärkt das Moor und die Gegner, Frost verlangsamt alles und kostet zu Beginn eine Konzentration, Nebel hilft Maske und Echo. Das HUD und der Kampfbeginn zeigen das aktuelle Wetter.',
    siehe: ['nebelnacht'],
    frei: (s) => (s.wetter?.() ?? 'klar') !== 'klar',
  },
  {
    id: 'nebelnacht', gruppe: 'welt', name: 'Nebelnächte',
    text: 'Selten, etwa jede sechste Nacht, liegt dichter Nebel über der Stadt. Gegner haben dann 30 % mehr Leben und Schaden, dafür ist die Beutechance doppelt so hoch und es gibt mehr Geld. Auf dem Markt steht die Nebelkrämerin mit Hauptzutaten, die es sonst nur als Beute gibt.',
    siehe: ['wetter'],
    frei: (s) => !!s.nebelnacht?.(),
  },
  {
    id: 'schlafen', gruppe: 'welt', name: 'Schlafen und Träume',
    text: 'Schlafen heilt Leben und beruhigt die Nerven, richtig schlafen kannst du aber nur einmal je Nacht; tagsüber geht höchstens ein Nickerchen mit halber Heilung. Wer nachts schläft, träumt manchmal: einen Hinweis zum laufenden Fall oder ein Wesen, das sich für deinen Pfad interessiert. Es schenkt Traumklarheit (mehr Schaden), wird mit höherer Sequenz aber gefährlicher. Andere Träume haben keine Wirkung, erzählen aber etwas: eine Vorahnung des Kommenden, eine Erinnerung an deine Entscheidungen oder an deinen Rivalen, eine offene Spur. Ab Sequenz 4 wird aus dem Wesen eine Vision deines Pfads. Zu zweit träumt der Mitspieler mit.',
    siehe: ['zeit'],
    frei: (s) => !!s.schlaf,
  },
  {
    id: 'reisen', gruppe: 'welt', name: 'Reisen über die Stadtkarte',
    text: 'Über die Stadtkarte reist du auf zwei Arten. Sicher ist langsam, dafür erholen sich Leben und Nerven, und unterwegs liest du im Journal. Schnell kostet Nerven und bringt ein Zufallsereignis: ein Monster mit Beute, ein Fundstück, einen Taschendieb oder nichts.',
    frei: (s) => [...(s.flags ?? [])].some((f) => f.startsWith('travel_')),
  },
];

export const LEXIKON_BY_ID = Object.fromEntries(LEXIKON.map((e) => [e.id, e]));
