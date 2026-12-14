# NB – Spieler-Bot bis K3 grün

Jeder Lauf startet bei „Neues Spiel“ mit dem regulären Training im gebauten Spiel, Vite-Preview und Playwright-Chromium. Das Ziel bleibt bei jedem Versuch `kapitel3_done`. So lässt sich der erste Lauf wiederholen.

```sh
npm run build
npm run spielerbot -- --profil normal --seed 1 --bis kapitel3_done
```

## Kampf-Wand am Aschewächter

Im zweiten Fall führt „Dem Aschewächter entgegentreten“ von der Ruine von St. Ebba in die Krypta. Nach „In die Krypta hinabsteigen“ gelangte der Bot in den Kampf. Nach der Ohnmacht kam er an der Treppe wieder zu sich und konnte wieder hinabsteigen. Die Meldung nennt einen Verlust von 15 Nerven. Die drei Versuche gehören zu einem fortlaufenden Spiel mit verbrauchten Vorräten.

| Lauf | Schritte der Ohnmachten | Abgewehrt je Versuch | Gesamt | Verbrauch | Bild |
| --- | --- | --- | --- | --- | --- |
| n1-05 · normal 1 | 261, 267, 274 | 9/16, 3/5, 13/16 | 25/37 (67,6 %) | 2 Verbände, 0 Heiltränke | [Dritte Ohnmacht](../../tools/spielerbot/messungen/nb/aschewaechter-normal-1.png) |

Beim ersten Lauf an dieser Stelle erfolgten keine Einkäufe. Die letzten Aktionen waren Doppelschlag, Angriff im Takt, zwei Ausweichversuche und „Kampfende: Ohnmacht · Aschewächter · 13/16 abgewehrt“. Das belegt die Schwierigkeit bei diesem Spielweg. Eine Aussage über die Siegchance aller Spieler lässt sich aus dieser Serie nicht ableiten.

Zur Einordnung die ersten Gegenproben am selben Gegner. Der Seed legt die Streuung der Tastendrücke fest. Die Zahl der beobachteten Angriffe im Browser variiert.

| Lauf | Profil | Seed | Sieg im ersten Versuch bei Schritt | Abgewehrt |
| --- | --- | ---: | ---: | ---: |
| n2-01 | normal | 2 | 274 | 9/13 |
| n2-02 | normal | 2 | 272 | 7/9 |
| n2-03 | normal | 2 | 299 | 10/14 |
| g1-01 | geuebt | 1 | 304 | 6/6 |
| g1-02 | geuebt | 1 | 295 | 9/9 |
| n2-04 | normal | 2 | 308 | 5/9 |
| n2-05 | normal | 2 | 304 | 10/14 |
| g1-04 | geuebt | 1 | 303 | 8/8 |
| n1-06 | normal | 1 | 262 | 8/14 |

## Echte Sackgassen

Bis zu den erreichten Stellen ist keine echte Sackgasse belegt.

Für einen bestätigten Fund hier Ort, Wegweiser, sichtbare Hinweise, fehlenden nächsten Schritt, Bild, letzte Aktionen und Vorschlag festhalten. Nur direkt zum Eintrag gehört die Zeile `<!-- Spielerbot NB-Nummer Kennung -->`. Die Nummer ist numerisch, die Kennung steht im Abbruchbericht. Sie bindet den Fund an Ort, Wegweiser, Fenster, Hinweis, letzte Notiz und die sichtbaren Ziele. Erst die exakte Übereinstimmung erlaubt dem geplanten Lauf einen grünen Status mit Warnung. Lokal und beim manuellen Start bleibt eine solche Sackgasse rot.

## Nachgestellte Bot-Fehler

| Ort und Wegweiser | Sichtbarer Beleg | Korrektur |
| --- | --- | --- |
| Revier und Krypta | 06:00 vor Holt, 08:40 beim Sieg in der Uhrprobe. In n1-05 sprang die Uhr zwischen dem Betreten der Krypta und der ersten Ohnmacht von 13:50 auf 16:30 (Schritte 259–262). Beide Vergleiche hätten je 200 Sekunden Leerlauf ergeben. | Den in #308 enthaltenen Kampffix auf alle Pausen erweitern. Nur aufeinanderfolgende Messungen auf der Welt addieren. Die schon verstrichene Weltzeit und der Schrittzähler bleiben bei einer Unterbrechung erhalten. |
| Siegtafel | n2-05, Schritte 19–21. Dreimal derselbe Text „Sieg: Sergeant Holt“, dreimal derselbe Knopf „Weiter E“. In n2-04 waren nach Chorfanatiker (677–678) und Rook (689–690) je zwei Bestätigungen nötig. | Die Einblendung der Siegtafel kurz abwarten, dann E drücken. Das Timing im Kampf bleibt gleich. |
| Ashgrove Lane, „Siegel untersuchen (Geistsicht, Q) · hier“ | Normal 1, Abbruch bei Schritt 151. Das Bild zeigt die Lupe an der Brücke. In Schritt 131–150 lief der Bot nur hin und her. Beim zweiten Versuch verschwand nach Q in Schritt 88 der Zusatz „(Geistsicht, Q)“. Der Bot schaltete in Schritt 89 wieder aus und pendelte bis zum Abbruch in Schritt 149. | Q in der Nähe einschalten und bis zum Untersuchen anlassen. Beide Beschriftungen bezeichnen dieselbe Aufgabe. Der dritte Versuch ergab mit Q in Schritt 78 und E in Schritt 81 den Hinweis „Augen-Siegel“. |
| Ashgrove Lane, „Mr. Halloway · hier“ | Normal 1, Schritt 142. Nach „Schon gut.“ wechselten „Mit Mr. Halloway sprechen“ und „Mantel untersuchen“. In Schritt 122–141 lief der Bot nur zwischen den beiden Stellen hin und her. | Den Namen am Ort wiedererkennen, nach dem Gespräch die andere Stelle untersuchen und mit neuer Notiz erneut nachfragen. |
| Ashgrove Lane, „Constable Price · hier“ | g1-01, Schritte 112, 159 und 169. „Elias ist nicht ertrunken“, er kam aus dem Kanal und ging zum Pfandhaus. Trotzdem wählte der Bot in Schritt 180 die Aussage „Er ist tot.“ Das Spiel meldete „Halb richtig“. | Bei Gleichstand auf Begriffe aus gelesenen Bestätigungen und Schlussfolgerungen achten. In g1-02 wählte der Bot die Aussage zum Pfandhauskeller (172). Es folgte „Fall gelöst“ (174). |
| Ruine von St. Ebba, „Dem Aschewächter entgegentreten“ | Normal 1, Schritt 339. Das Bild zeigt „In die Krypta hinabsteigen“. Schritt 319–338 wechselte der Bot zwischen der Markierung und der Nachbarkachel. | „Hinabsteigen“ als Durchgang erkennen und den eingeblendeten E-Hinweis nutzen. |
| Ruine von St. Ebba, „Offenes Grab untersuchen · hier“ | g1-03, Abbruch in Schritt 300 nach 60 Schritten und 125 Weltsekunden. In Schritt 250 bog der Bot sechs Pixel neben der Mitte ab. Nach dem fünften Anlauf (259) wechselte er das Ziel. Das Bild zeigt die Lupe links unten, in Schritt 280–299 ging es zu einer Person und „Untersuchen“. In n2-04 passierte der Bot die Lücke mittig. | Nach einer Kollision prüfen, ob der Fuß beim nächsten Abbiegen über den Rand ragt. Dann erst ausrichten und in die unbekannte Lücke gehen. |
| Ruine von St. Ebba, „Küster Anselm · hier“ | n2-01, Schritte 300–309. Fünf Anläufe an benachbarten Hindernissen führten zu einem Umweg über die Krypta in Schritt 320–321. In n2-02 scheiterte der erste Umweg an einer weiteren Ecke in Schritt 310. | Bei zwei Kollisionen nebeneinander einen Bogen versuchen und schon gegangene Wege bevorzugen. Fünf Fehlversuche bleiben die Grenze. |
| Polizeirevier Kettlegate, „Genauer umsehen (Geistsicht, Q) · hier“ | n2-01, Schritt 407–408. Links unten erschien nach Q ein neues Ziel. Der Bot ging zur nächsten Person. Nach „Rooks Herkunft“ und dem Auftrag zum Verknüpfen begann er in Schritt 455 wieder das Training. | Die im selben Bildausschnitt neu sichtbare Spur zuerst untersuchen. Beim Hinweis aufs Notizbuch das Gespräch beenden. |
| Revier, hinterer Flügel, „Rooks Spind öffnen · Polizeirevier Kettlegate“ | n2-01, Abbruch in Schritt 620 nach 60 Schritten und rund 50 Spielsekunden auf der Welt. Das Bild zeigt „E Zurück in die Wachstube“. In Schritt 600–619 pendelte der Bot ausschließlich vor der Tür. | Rückwege wie „Zurück in die Wachstube“ am markierten Ausgang als Durchgang erkennen. |
| Krypta unter St. Ebba, „Küster Anselm · Ruine von St. Ebba“ | n2-02, Abbruch in Schritt 461 nach 60 Schritten und rund 113 Spielsekunden auf der Welt. „Hinaufsteigen“ erschien in Schritt 430 zum zweiten Mal für denselben Auftrag. Das Bild zeigt die markierte Treppe, die letzten 20 Aktionen galten nur dem Kartenrand. | Einen markierten Ausgang erneut benutzen, wenn das Ziel woanders liegt. Nach Fallabschluss ohne neuen Wegweiser zuerst die noch ansprechbare Auftraggeberin fragen. |
| Polizeirevier Kettlegate, „Miriam Vey · Lagerhaus 7, Kanalhafen“ | n2-03, Schritt 762 nach 60 Schritten und 75 Weltsekunden. An Elias blieb der Bot in Schritt 681 hängen und gab den markierten Ausgang nach fünf Fehlversuchen auf. „Zurück in die Wachstube“ funktionierte in Schritt 702. Das Bild zeigt die Markierung vor der Reviertür. Die letzten Aktionen zeigen einen Sieg über den Aktenfresser und weitere Gehversuche zu einer Person. | Vor einer sichtbaren Engstelle mittig einbiegen. Auch nach einem Zielwechsel einen bereits blockierten Weg möglichst umgehen. |
| Revier, „Hester Marsh · hier“, später „Küster Anselm · hier“ | g1-01, Schritt 550 nach 60 Schritten und 100 Weltsekunden. In Schritt 493–508 scheiterten fünf Gehversuche an der Wand unterhalb von Hester. Der Bot folgte danach Barnabys Auftrag. Die letzten 20 Aktionen zeigen die Fahrt zur Ruine und die Annäherung an den im Bild markierten Küster. | Nach zwei Kollisionen einen längeren, bereits begangenen Weg zum Ziel vorziehen. Der Weg vom Arzt zum Spind hatte den Durchgang gezeigt. |
| Ruine von St. Ebba, „Im Notizbuch zwei Informationen verknüpfen (J)“ | n2-04, Schritte 576–589. Nach „Fehlt nur die Glocke“ fragte der Bot noch nach Rook. „Als Junge“ und „als drittes Stück“ zählten fälschlich als Bezug. Erst das achte Paar ergab „Glockenstuhl untersuchen“. | „Ich lasse dich in Ruhe“ als Abschied nutzen. Die letzte Auskunft mit dem letzten Schluss abgleichen und „als“ aus der Wertung nehmen. In der Nachprobe mit den gelesenen Aussagen kam das Paar aus Lagerhaus und Glocke zuerst. |
| Lagerhaus 7, „Miriam Vey · hier“ | g1-02, Schritte 641–645. Die Figur stand noch am Eingang. Der Bot bestätigte „Hinaus zum Kai“ und musste erneut hinein. | Bei „hier“ zuerst sichtbare Ziele im Raum aufsuchen. Eine passende oder markierte Tür bleibt anwählbar. |
| Lagerhaus 7, nach „Der Maulwurf ist gefasst“ | g1-02, Schritt 701 nach 60 Schritten und rund 63 Weltsekunden. Kein Wegweiser. Das Auftragsbuch zeigte fünf abgeschlossene Hauptfälle und nur offene Nebenaufträge. Das Bild zeigt unten die Tür. Nach den Notenblättern und dem „Lagerlied eines Schreibers“ suchte der Bot den Kartenrand ab. | Den Eingang merken und bei fehlender Spur die letzte Auftraggeberin aufsuchen. „Neuer Auftrag: Fall 3“ war in Schritt 373 bei Marlowe im Revier eingeblendet. Die Erinnerung zählt nicht als neuer Wegweiser. |
| Stadtkarte von Kettlegate, Rückweg ohne Wegweiser | n2-04, Abbruch im Revier bei Schritt 733 nach 60 Schritten und 25 Weltsekunden. Das Bild zeigt Marlowe oben rechts hinter dem Tisch. Von den letzten 20 Aktionen entfielen zwölf auf die Ortsnamen (715–726). Beim Öffnen zeigte die erste Markierung nur den Kartentitel, beim erneuten Anwählen „Polizeirevier Kettlegate“. | Direkt nach der zweiten Markierung mit ↑ die erste nachlesen. Im Lagerhaus zuerst zur sichtbaren Person gehen, wenn kein Hinweis Q verlangt. Beides spart Schritte bei unveränderter Abbruchgrenze. |
| Lagerhaus 7, „Miriam Vey · hier“, nach der ersten Ohnmacht bei Rook | n2-05, Schritt 710 nach 60 Schritten und rund 88 Weltsekunden. Price sagte „Rook ist noch drin. Wir müssen zurück.“ Im Bild steht Rook links neben dem Altar. Nach vier Kollisionen am Hafen und „Lagerhaus 7 betreten“ (687) suchte der Bot in Schritt 690–709 Notenblätter, Lagerlied und Kartenrand ab. | Auch in bekannte Gänge mittig einbiegen. Beim erneuten Betreten die Person merken, die den Kampf ausgelöst hat. Vor dem Ansprechen bleibt der aktuelle E-Hinweis erforderlich. Ein verlorener Versuch mit 2/7 abgewehrten Angriffen belegt noch keine Kampf-Wand. |
| Nordtor-Viertel, „Madame Odile Varenne · Lumen-Theater, Nordtor-Viertel“ | g1-04, Schritt 796 nach 60 Schritten und 75 Weltsekunden. Das Bild zeigt „E Ins Lumen-Theater“. Seit Schritt 740 stand die Figur am richtigen Eingang. In Schritt 776–795 wechselte der Bot ständig zwischen zwei Positionen vor der Tür. | Kurze Richtungsangaben ohne Verb als Durchgang erkennen. Bei einem Hinweis zum Lesen oder Untersuchen bleibt es bei der Objektaktion. |
| Gekürzter Wegweiser im selben Bild | Der Wegweiser oben links endet sichtbar bei „Nor…“. Die HTML-Eigenschaft `innerText` lieferte zusätzlich den abgeschnittenen Rest des Bezirks. | Die tatsächlich dargestellten Buchstaben bis zur Auslassung lesen. Bei unvollständiger Ortsangabe der sichtbaren Markierung folgen. Das Verschwinden der Q-Hilfe liefert auch bei gekürztem „hier“ keinen Fortschritt. |
| Nordtor-Viertel, „Mott Gale · hier“ | n1-06, Schritt 689. Neben der markierten Figur stand „In die alten Gaskanäle steigen“. Der Bot stieg hinab und kehrte in Schritt 692 zurück. Erst dann sprach er Mott an (693). | Bei dicht beieinanderliegenden Zielen zuerst die markierte Person aufsuchen. Die Position der Tür ist nur geschätzt. |

## Nachprüfung der Dezember-Läufe

- In der Ruine von St. Ebba erschien nach „Molls Spaten“ der Wegweiser „Jacke untersuchen · hier“. Schritt 243–244 brachte „Silber in Molls Jacke“. Im Notizbuch verband der Bot in Schritt 247 „Totengräber Moll hat Lilian Veys Grab geöffnet“ mit „Moll wurde mit Silber des Chors bezahlt“. Es folgten „Moll grub für Vey“ und „Ivy Marsh · hier“. Ein weiteres Gespräch mit Moll war dafür nicht erforderlich.
- Vor der Reviertür erschien im ersten Versuch in Schritt 51 „Anweisung für Helfende“. Erst in Schritt 53 passte „Revier verlassen (Stadtkarte)“ zum Fernziel. Der Bot drückte dort E und kam nach Ashgrove Lane.
- Im Lauf n2-01 besiegte der Bot den Aschewächter im ersten Versuch (Schritt 274, 9/13 abgewehrt). In Schritt 379 erschien „Fall 2: Asche von St. Ebba – Hester gerettet“.
- Im Lauf n2-03 erreichte der Bot den Küster nach drei blockierten Gehversuchen in Schritt 343 direkt. Die Rückkehr durch die Krypta entfiel.
- Nach „Hester gerettet“ (n2-03, Schritt 399) zeigte das Auftragsbuch noch keinen neuen Hauptfall. Im Revier sprach der Bot die neben ihm stehende Inspektorin wieder an (405). Auf „Genauer umsehen“ folgten Q (426) und „Gitter untersuchen“ (435). Das „Augen-Siegel im Revier“ führte zu Holt. Die Frage nach Rook (447) und das Verknüpfen der Aussagen (451) führten zu „Rooks Spind öffnen“ (459). Der Lieferschein war der nächste Hinweis.
- In Ashgrove Lane besiegte der Bot den Wachsmann (n2-03, Schritt 572, 4/5 abgewehrt). Der Wegweiser lautete „Agnes Crane · Ruine von St. Ebba“. Nach zwei Schritten in Richtung des sichtbaren Zielpfeils (575–576) erschien „Stadtkarte öffnen“ (577). Es folgten die Kutsche und „Mit Agnes Crane sprechen“ (591). Kein Wechsel der Geistsicht auf diesem Weg.
- In g1-02 fand der Bot vom Spind (429) zu Hester (441) und zum Dienstbuch (457). Auf dem Weg zu Pip besiegte er die Totenkerze (505) und den Wachsmann (511). Nach dem Bericht an Marlowe erreichte er den Revierausgang (625), den Kanalhafen (629) und Lagerhaus 7 (641).
- In n2-04 ging der Bot an der Tür im Lagerhaus vorbei. Er besiegte den Chorfanatiker (676) und Rook (688). Auf „Der Maulwurf ist gefasst“ (699) folgten die Suche im Auftragsbuch, „Hinaus zum Kai“ (707), „Zur Stadtkarte“ (714) und die Rückkehr ins Revier (730).
- In n2-05 folgten auf eine Kollision (242) das Ausrichten in der Lücke (245) und „Offenes Grab untersuchen“ (248). Über Molls Spaten (257) und die Jacke (261) kam der Bot erneut zur Verknüpfung (265) und zu Ivy Marsh (271).
- Diesmal stand der Wachsmann vor Pip. Nach dem Sieg (n2-05, Schritt 513, 2/4 abgewehrt) ging der Bot um zwei Hindernisse herum und sprach Pip an (524). Bei Agnes verließ er das Gespräch nach dem Hinweis (565). Lagerhaus und Glocke (567) führten im ersten Versuch zu „Glockenstuhl untersuchen“ (568).
- Im Kanalhafen plante der Bot in n2-05 vom sichtbaren Fußpunkt (57, 69) eine Gerade bis (152, 69). Im nächsten Bild stand er bei (135, 69). Der folgende Schritt von dort bis (232, 69) endete bei (214, 69). Für Geraden plant er nun höchstens fünf Kacheln pro Tastendruck und richtet die Dauer nach der beobachteten Bewegung. Das Zeitlimit von 1150 ms pro Tastendruck bleibt bestehen.
- Bei Holt reichte in g1-04 nach der Einblendung der Siegtafel (Schritt 18) eine Bestätigung.
- In g1-04 gelangen der Sieg über den Chorfanatiker (668) und über Rook (676, 6/7 abgewehrt). Nach dem Abschluss von Fall 3 (685) folgten Auftragsbuch, Rückweg und „Zur Stadtkarte“ (703). Zwei Pfeiltasten genügten für den Namen „Polizeirevier Kettlegate“ (706). Marlowe (716) sprach zunächst über Rook. Nach „Gute Nacht“ fragte der Bot ein zweites Mal nach (719). Mit „Bericht über den Maskenmacher“ und dem Wegweiser zu Madame Odile Varenne (720) begann Fall 4. Das waren 53 Schritte seit der Ankunft im Lagerhaus. Es gibt also einen Weg über die bisherige Auftraggeberin.
- In n1-06 brauchte der Bot für denselben Abschnitt 49 Schritte (564–613). „Ins Lumen-Theater“ öffnete die Tür in Schritt 630. Er sprach Madame Varenne in Schritt 638 an und verließ das Theater über „Hinaus aufs Nordtor“ (660).
