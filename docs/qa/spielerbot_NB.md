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

## Echte Sackgassen

Bis zu den erreichten Stellen ist keine echte Sackgasse belegt.

Für einen bestätigten Fund hier Ort, Wegweiser, sichtbare Hinweise, fehlenden nächsten Schritt, Bild, letzte Aktionen und Vorschlag festhalten. Nur direkt zum Eintrag gehört die Zeile `<!-- Spielerbot NB-Nummer Kennung -->`. Die Nummer ist numerisch, die Kennung steht im Abbruchbericht. Sie bindet den Fund an Ort, Wegweiser, Fenster, Hinweis, letzte Notiz und die sichtbaren Ziele. Erst die exakte Übereinstimmung erlaubt dem geplanten Lauf einen grünen Status mit Warnung. Lokal und beim manuellen Start bleibt eine solche Sackgasse rot.

## Nachgestellte Bot-Fehler

| Ort und Wegweiser | Sichtbarer Beleg | Korrektur |
| --- | --- | --- |
| Revier, „Inspektorin Marlowe · hier“ | 06:00 vor Holt, 08:40 beim Sieg. Der bisherige Vergleich hätte 200 Sekunden Leerlauf ergeben. | Nur aufeinanderfolgende Messungen auf der Welt addieren. Die schon verstrichene Weltzeit und der Schrittzähler bleiben bei einer Unterbrechung erhalten. |
| Ashgrove Lane, „Siegel untersuchen (Geistsicht, Q) · hier“ | Normal 1, Abbruch bei Schritt 151. Das Bild zeigt die Lupe an der Brücke. In Schritt 131–150 lief der Bot nur hin und her. Beim zweiten Versuch verschwand nach Q in Schritt 88 der Zusatz „(Geistsicht, Q)“. Der Bot schaltete in Schritt 89 wieder aus und pendelte bis zum Abbruch in Schritt 149. | Q in der Nähe einschalten und bis zum Untersuchen anlassen. Beide Beschriftungen bezeichnen dieselbe Aufgabe. Der dritte Versuch ergab mit Q in Schritt 78 und E in Schritt 81 den Hinweis „Augen-Siegel“. |
| Ashgrove Lane, „Mr. Halloway · hier“ | Normal 1, Schritt 142. Nach „Schon gut.“ wechselten „Mit Mr. Halloway sprechen“ und „Mantel untersuchen“. In Schritt 122–141 lief der Bot nur zwischen den beiden Stellen hin und her. | Den Namen am Ort wiedererkennen, nach dem Gespräch die andere Stelle untersuchen und mit neuer Notiz erneut nachfragen. |
| Ruine von St. Ebba, „Dem Aschewächter entgegentreten“ | Normal 1, Schritt 339. Das Bild zeigt „In die Krypta hinabsteigen“. Schritt 319–338 wechselte der Bot zwischen der Markierung und der Nachbarkachel. | „Hinabsteigen“ als Durchgang erkennen und den eingeblendeten E-Hinweis nutzen. |
| Ruine von St. Ebba, „Küster Anselm · hier“ | n2-01, Schritte 300–309. Fünf Anläufe an benachbarten Hindernissen führten zu einem Umweg über die Krypta in Schritt 320–321. | Bei zwei Kollisionen nebeneinander einen Bogen versuchen. Fünf Fehlversuche bleiben die Grenze. |
| Polizeirevier Kettlegate, „Genauer umsehen (Geistsicht, Q) · hier“ | n2-01, Schritt 407–408. Links unten erschien nach Q ein neues Ziel. Der Bot ging zur nächsten Person. Nach „Rooks Herkunft“ und dem Auftrag zum Verknüpfen begann er in Schritt 455 wieder das Training. | Die im selben Bildausschnitt neu sichtbare Spur zuerst untersuchen. Beim Hinweis aufs Notizbuch das Gespräch beenden. |
| Revier, hinterer Flügel, „Rooks Spind öffnen · Polizeirevier Kettlegate“ | n2-01, Abbruch in Schritt 620 nach 60 Schritten und rund 50 Spielsekunden auf der Welt. Das Bild zeigt „E Zurück in die Wachstube“. In Schritt 600–619 pendelte der Bot ausschließlich vor der Tür. | Rückwege wie „Zurück in die Wachstube“ am markierten Ausgang als Durchgang erkennen. |

## Nachprüfung der Dezember-Läufe

- In der Ruine von St. Ebba erschien nach „Molls Spaten“ der Wegweiser „Jacke untersuchen · hier“. Schritt 243–244 brachte „Silber in Molls Jacke“. Im Notizbuch verband der Bot in Schritt 247 „Totengräber Moll hat Lilian Veys Grab geöffnet“ mit „Moll wurde mit Silber des Chors bezahlt“. Es folgten „Moll grub für Vey“ und „Ivy Marsh · hier“. Ein weiteres Gespräch mit Moll war dafür nicht erforderlich.
- Vor der Reviertür erschien im ersten Versuch in Schritt 51 „Anweisung für Helfende“. Erst in Schritt 53 passte „Revier verlassen (Stadtkarte)“ zum Fernziel. Der Bot drückte dort E und kam nach Ashgrove Lane.
- Im Lauf n2-01 besiegte der Bot den Aschewächter im ersten Versuch (Schritt 274, 9/13 abgewehrt). In Schritt 379 erschien „Fall 2: Asche von St. Ebba – Hester gerettet“.
