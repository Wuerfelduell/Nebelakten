# Umsetzung der offenen Befunde aus HU und HV (06.12.2026)

Auftrag Seb: alle offenen Punkte aus `HU_balance_pfade_bericht.md` und `HV_balance_aufstieg_bericht.md` beheben, außer dem
Moor-Engel auf Seq 2 (Ausdauersieg in 140–260 Runden bleibt erlaubt). Zusatz Seb: Starling in Dunscar soll eher unmöglich sein.

## Starling in Dunscar (HU, Seb-Zusatz)

Befund nachgemessen mit derselben Kampfsim (`tools/balance/hu-kampf.mjs`, Seq 4 mit Gestalt, Kapitel-Ausrüstung, 8 Seeds):
Laterne 6/8, Moor 7/8, Maske 5/8, Uhr 5/8, Schlüssel und Faden 3/8, Laterne + Moor 6/8. Der HU-Text nannte nur die Uhr,
die Tabelle (`tools/balance/hu-kapitel.md:75`) zeigt aber auch Laterne, Maske und Moor mit 3/4.

Ursachen:
- Laterne: heiliger Grundschaden zählt gegen Okkultes doppelt (`src/core/Combat.js:180`), okkulte Waffen bekommen ihren Bonus.
- Uhr, Maske, Moor: Sie überlebten die Ernte (Phase 2) über Ausweichen bzw. „nächster Angriff geht ins Leere“
  (`src/core/CombatGegner.js:307`). Die Ernte heilt Starling nur, wenn sie trifft; wer ausweicht, nimmt ihm die Heilung.

Sebs Vorschlag „kein Okkulter mehr“ allein: Laterne 0/8, aber Uhr 6/8, Moor 3/8. Deshalb zwei Änderungen, beide nur an
der Gestalt `ds_starling_gestalt` (`src/data/starlingBogen.js`), Menschenform und Thron (K6) unverändert:
1. `occult: false`: Die Gestalt ist ein Heiliger aus geerntetem Licht.
2. Neues Angriffsfeld `nur_parade` für „Ernte“ und „Die große Ernte“: Ausweichen (auch per Fertigkeit) wird zum Treffer, nur
   die Parade hilft. Kampfanzeige: „⚠ nicht ausweichbar, parieren!“, Treffer „Nicht ausweichbar!“, Phasentext sagt es auch.

Ergebnis (gleiche Sim): 0 Siege in 600 Kämpfen (10 Pfade + 5 Paare × 40 Seeds). Wer bewusst nur pariert und das Timing fast
trifft (Streuung 30 % der Sim), gewinnt mit jedem Pfad weiterhin; das ist die im Intro versprochene Chance („Pariere alles“).
Wer nur pariert, aber mit mittlerem Timing (60 %), gewinnt mit Eisen, Moor und Uhr etwa jeden zweiten Kampf, mit den übrigen Pfaden selten oder nie. Die Niederlage führt wie bisher nach Calderwick.
Test: `tests/starling_bogen.test.js` (letzter Test).

## HV · Gilde schickt Solo-Spieler in ein fehlendes Nachbarviertel

`gildeTick` (`src/core/SeqHoch.js`) hat jetzt zwei Ansprachen. Eigener Pfad wie bisher (steht auf der Stadtkarte). Nachbarpfad:
Wechsel auf Seq 3 braucht den Trank, Formel manchmal im geheimen Zirkel, Kern sehr selten bei Calderwicker Monstern, Viertel
erst mit diesem Pfad oder mit einem Mitspieler dieses Pfads. EN über `tools/i18n-pfadviertel.mjs` neu erzeugt.

## HV · Alte Setzerei als Ersatzquelle für Kern 3 ist leer

Der Hinweis im Pfad-Tab nennt die Setzerei nicht mehr (`src/data/aufstiegHinweise.js`). Ersatzfächer, denen die Gildenregel
alle Ausgaben genommen hat (Setzerei, Vorhauer-Fach in Dunscar, Glasgärtner in Briarholt), sagen jetzt, dass sie leer sind und
wo es den Kern gibt (`KERN3_LEER` in `src/data/seqHoch.js`).

## HV · Gilde behauptet Kern-Monopol

Bote und Ansprache sagen jetzt „sicher nur bei uns“ und dass Monster ihn selten tragen (1 % im Pfadviertel, 0,2er-Gewicht im
Calderwicker Fundtopf). Keine Werteänderung.

## HV · Spur des Alten gibt vor Seq 4 nichts

Die Spur hängt seit dem Story-Umbau an „Finde Starling“ (Seq 4), ihre 12 festen Punkte waren für Seq 5 gedacht. Neuer
Starling-freier Fall bei Ezra Pell ab der Ankunft: **Die leeren Lohnlisten** (`LISTEN` in `src/data/dunscarAnschlag.js`).
Drei Spuren (Altes Lohnbüro, Arbeiterbogen, Kalkmarkt, je 1), die Namensmotte (3, Härte wie der Bote), der Zahlmeister der
letzten Schicht (6, Boss, Härte wie der Hüter), Bericht 2.000 S. Zusammen 12 Punkte auf Seq 5, also genau das, was die Spur
früher brachte. Die Verdauung selbst bleibt unverändert langsam (Seb: Lösung ist mehr Inhalt). Nicht Teil der Starling-Spuren.
Sim Seq 5 (4 Seeds): Motte meist 2/4 solo, Zahlmeister 0–3/4 solo, also wie Bote/Hüter ein vorbereitetes Ziel.

## HV · Uhrenpfad wird per Farmen schon in Wexmoor Halbgott

Ursache: `rivaleZutatGeben` übersprang nur die erste Rezeptzutat; ab Seq 4 steht an zweiter Stelle der Kern des Nachbarpfads.
Der Rivale gibt jetzt nie eine Kernzutat der Zielstufe (`src/core/Rivale.js`), wie es der Kommentar schon versprach.
Ein Koop-Paar aus Nachbarpfaden kann über die eigenen Einzelgängeraufträge weiterhin einen Seq-4-Trank in Wexmoor erarbeiten
(sehr teure Farmroute, kein Fehler). Test: `tests/rivale.test.js`.

## HU · Bot unterschätzt die Gestalt, Einkaufsbudget

`tools/durchspiel/bot.mjs`: Vor Bossen und Gegnern mit `min_seq` nimmt der Bot die Gestalt an, wenn sie frei ist, und legt sie
danach ab. Zirkelwaffen ohne Listenpreis kosten im Bot jetzt ihren Treffen-Preis statt null.

## Nicht geändert

- Moor-Engel auf Seq 2 (Seb: ok).
- Faden in K2 (bewusst stark).
- Keine Spieler- oder Gegnerwerte außer Starlings Gestalt.
