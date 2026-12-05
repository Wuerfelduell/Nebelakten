# HT_k7_varrowmouth · Kapitel 7

**Urteil: 8/10.** Die fünf Akte führen bis zum Duell. Sieg, Niederlage und „Würdig“ sind erreichbar. Die Romanze verändert alle drei Ausgänge. Die auffälligsten Brüche liegen auf dem Weg zum Leuchtfeuer: Das Meer steigt nach seinem erzählten Stillstand weiter, und eine unterbrochene Begegnung kann Ismays Frage überspringen.

Geprüfter Stand: `main` bei `c6432d9`. Der öffentliche Verlauf seit dem 3. Dezember beginnt für die VM-Story mit dem Import `9109b6c`. Bei der Grafik wurden auch die später integrierten Kampfblätter, Bestiarkarten und Porträts geprüft. Die Fundstellen beziehen sich auf den PR. Die Funktionsprüfung nutzt den gebauten Spielinhalt und die Node-Spiellogik. Prüfkommandos: `npm ci && npm test` und `npm run durchspiel:node -- --seeds 1,2 --pfad eisen,kessel --koop`. Die Bildprüfung umfasst die verknüpften Dateien und die Auswahl im Renderer.

## BLOCKER

Keinen dauerhaften Stillstand in den geprüften Kapitelwegen gefunden.

## STARK

**Nach dem dritten Abend steigt die Flut weiter.** Am Abend stehen Ebbe und Flut gleichzeitig, Tam sagt danach „Die Flut steht still“. Mit gesetztem `k6_tag3_done` ergab dieselbe Spielinstanz bei 359, 360 und 720 Sekunden Ebbe, Flut und wieder Ebbe. Der Wechsel löst auf Wrackfeld, in Schlickgassen und im Registerkeller weiterhin die Verlegung aus. Ismays Kampf selbst trägt korrekt keine Gezeitenbedingung. Vorschlag: Den erzählten Stillstand auf den Duellort eingrenzen oder einen eigenen Weltzustand mit weiter erreichbaren offenen Aufträgen entwerfen. Ein globales Festhalten bei Ebbe würde beispielsweise Hesks Zollbuch sperren. **Im PR behoben: nein.** `src/data/varrowmouthFinale.js:225`, `src/data/varrowmouthFinale.js:508`, `src/core/Clock.js:34`, `src/world/WorldSceneAktion.js:211`, `src/data/nebenaufgaben.js:763`.

**Ismays letzte Frage kann beim Wiedereinstieg verloren gehen.** Der Besuchsknoten vergibt `k6_v_treffen3` und `k6_romanze`, bevor der Spieler eine Antwort wählt. Die UI wendet Knoteneffekte bereits beim Anzeigen an. Beim Neuladen schreibt der Browser den Spielstand (`src/main.js:406`). Nach fünf regulären Handlungen das dritte Treffen öffnen und den Zustand vor der Antwort speichern und laden: Der Einstieg wählt `k6_tage_abend`, beide Antwortflags fehlen. Im Duell greift der allgemeine Romanzen-Text. Die sechs Plätze wurden korrekt verbraucht. Vorschlag: Eine begonnene, unbeantwortete Frage beim Wiedereinstieg fortsetzen, auch bei Treffen 1 und 2. **Im PR behoben: nein.** `src/ui/UiDialog.js:46`, `src/data/varrowmouthFinale.js:263`, `src/data/varrowmouthFinale.js:279`, `src/data/varrowmouthFinale.js:325`, `src/core/GameState.js:1069`.

## KLEIN

| Befund | Fundstelle und Beleg | Vorschlag | Im PR behoben |
|---|---|---|---|
| Leserwahl nach der Enthüllung | `src/data/varrowmouth.js:375` und `:382`, `src/data/varrowmouthFinale.js:211`. Spieler 1 liest. Ismay erkennt die Stimme. Vor dem Duell ließ die bei Ebbe weiterhin sichtbare Station anschließend Spieler 2 als Leser speichern. | Station und Wechselmöglichkeiten bei `k6_enthuellt` schließen. Test mit gespeichertem Koop-Stand in `tests/varrowmouth_durchspiel.test.js:50`. | ja |
| Koop-Sieg endet in der Rückschau „allein“ | Der Sieg-Epilog sagt „Ihr habt sie zu zweit gestellt“ (`src/data/varrowmouthFinale.js:458`). Auch mit zwei aktiven Spielern wählt die Reisetafel „am Ende allein auf den Stufen“ bzw. „end up alone“ (`src/core/Abspann.js:15`, `src/core/Abspann.js:56`, `src/data/abspann.js:28`). | Eigene Koop-Zeile für die Reisetafel. Die Solo-Lesart passt. | nein |
| „two rests“ im englischen Sieg-Abspann | `src/data/abspann.js:28`, `src/i18n/en/abspann.json:8`. Der Inventarname lautet „Ismay’s Remnant“ (`src/data/varrowmouthFinale.js:486`). | Den Gegenstandsbegriff „two remnants“ auch im Rückblick verwenden. | ja |
| Zwei Quellkommentare nennen Ismay König | `src/data/buildContent.js:253`, `src/data/varrowmouthFinale.js:2`. Beide beschrieben die Figur als „verteilter König“. Das Vorlesen und der Gegnername führen bereits „Königin der Engel / Queen of Angels“ (`src/data/varrowmouthFinale.js:199`, `:351`). | Beide Kommentare an den Titel im Spiel angleichen. | ja |
| Die Ankunftsuhr zeigt bei Ebbe Flut | Die Ankunftsszene endet bei jeder Herkunft mit „Sie zeigt Flut“ (`src/data/zwischenszenen.js:182`). Auch die erneut lesbare Hafenankunft nennt Flut (`src/data/packs/k6_akte/dialogues.json:2924`). Die Uhr im Hafen wählt für denselben Stand je nach Flag das Ebbe- oder Flutbild (`src/data/varrowmouthKulisse.js:59`). | Den Wasserstand in der Ankunftsszene aus der Spieluhr lesen. Bei der später lesbaren Erinnerung den ursprünglichen Stand berücksichtigen. | nein |
| Im Kampf bleibt die Leuchtbank auch bei Flut trocken | `src/world/CombatSceneBuehne.js:170`, `src/world/assets.js:2915`, `:3157`. Für Leuchtbank und Zollhafen wählt der Renderer immer das Ebbe-Bild. Die Flutbilder stehen im Manifest (`public/sprites/manifest-varrowmouth2.json:72`, `:170`). Auch das Duell verwendet die gewöhnliche Leuchtbank. Das vorhandene `public/sprites/battle/bg_vm_duell.png` zeigt die stehende Welle. | Flutvarianten bei entsprechendem Weltstand wählen. Für Ismay eine eigene Zuordnung und das Laden der Duelltextur prüfen. | nein |

## Gezeiten und offene Aufträge

Die Leuchtbank öffnet nach Akt III bei beiden Gezeiten, der Keller nach Akt IV bei Ebbe. Am Oststeg braucht das Wrackfeld Akt I und Ebbe. Fällt ein Gezeitenkampf über die Grenze, beendet die Rundenlogik ihn als Rückzug. Der offene Schritt kann bei der nächsten passenden Gezeit erneut versucht werden. Die drei Vorbereitungstage haben einen eigenen Zähler. `src/data/varrowmouth.js:23`, `:121`, `:125`, `src/core/CombatRunde.js:47`, `src/data/varrowmouthFinale.js:274`.

Für die acht Nebenaufträge habe ich die Türen vom Zollhafen aus und die Sichtbarkeit ihrer Geber, Funde und Ziele im gebauten Inhalt ausgewertet. Mit freigeschalteten Akten und aktiven Aufträgen ergaben sich bei Ebbe **8 Karten und 20 Auftragsobjekte**, bei Flut **5 und 8**. Die Mengen blieben vor dem ersten Abend und nach jedem der drei Abende identisch. Wer bei der falschen Gezeit kommt, kann die offene Aufgabe beim nächsten Wechsel fortsetzen. `src/data/nebenaufgaben.js:1083`, `:1102`, `:1122`, `src/world/WorldSceneAktion.js:206`.

| Aufgabe | Was den Weg bestimmt |
|---|---|
| Netz / Lampenöl | Netzräuber im Wrackfeld bei Ebbe. Für Joss drei Kannen Öl, unter anderem von Gezeitenläufern auf den Stegen bei Flut. `src/data/nebenaufgaben.js:639`, `:675`, `src/data/varrowmouth.js:240`. |
| Botschaften / Sarg | Geber bzw. Sarg in den Schlickgassen. Die Briefe unter Kai und Stegen sowie der Sargwächter gehören zur Ebbe. `src/data/nebenaufgaben.js:693`, `:700`, `:730`, `:740`. |
| Zollbuch / Ladung | Hesk bucht bei Flut, die Zollmarke liegt bei Ebbe frei. Bei Kolt ist es umgekehrt: Geber bei Ebbe, Kistenläufer bei Flut. Der zusätzliche Hesk-Weg setzt die nachgetragene Zollbuchzeile voraus. `src/data/nebenaufgaben.js:763`, `:773`, `:864`, `:873`, `:897`. |
| Muschel / Galion | Beide Geber warten bei Ebbe im Wrackfeld. Die Muschelkönigin ist die Krähen-Elite. Für die Galionsfigur liegen zwei der drei Planken nur bei Ebbe frei. `src/data/nebenaufgaben.js:813`, `:822`, `:915`, `:924`. |

## Balance auf Sequenz 2 und 1

Jede Tabellenzelle zeigt die Zahl der Siege aus vier Kämpfen, zuerst **solo**, dann **Koop mit identischem Pfad**. Normale Schwierigkeit, Seeds 1–4, 60 % Verdauung, Gleishammer auf Seq 2, verbranntes Zepter auf Seq 1. Der Bot verwendet `SKILLED`, Verbrauchsgegenstände und die Angriffsheuristik in `tools/sim/spaet.mjs:26` und `:40`. Register bei Ebbe, Ismay ohne Romanze und ohne vorbereitete Schwachstelle. Die Feldtests laufen mit festen Runden und simulieren keine Echtzeit am Controller.

| Pfad | Ismay S2 | Register S2 | Ismay S1 | Register S1 |
|---|---:|---:|---:|---:|
| Laterne | 0/0 | 0/0 | 2/4 | 3/4 |
| Faden | 0/1 | 0/0 | 2/4 | 3/3 |
| Maske | 4/3 | 1/2 | 4/4 | 4/4 |
| Echo | 2/4 | 0/4 | 4/4 | 4/3 |
| Kessel | 0/2 | 0/2 | 2/4 | 1/3 |
| Eisen | 0/3 | 0/0 | 2/4 | 4/4 |
| Schlüssel | 2/1 | 1/2 | 3/3 | 3/4 |
| Waage | 4/3 | 1/3 | 4/4 | 4/4 |
| Moor | 3/3 | 0/3 | 4/4 | 4/4 |
| Uhr | 2/1 | 1/1 | 3/4 | 0/3 |

**Zollgeist und Pegelknecht-Elite:** Auf jedem der zehn Pfade und beiden Sequenzen jeweils 4/4 Siege solo und 4/4 im Koop, 320 Kämpfe zusammen. Der Zollgeist startet mit 5.800 LP. Der Eliteknecht hat 9.900 LP und einen normalen Knecht als Begleiter. Das Register hat wie Ismay 17.000 Basis-LP, bringt aber einen Zollgeist mit. Ismay kämpft allein und übernimmt die Rundenschadensgrenze des Registers. `src/data/varrowmouth.js:153`, `:157`, `:181`, `:223`, `src/data/varrowmouthFinale.js:349`.

**Sequenzschranke:** `tier_seq: 1` bezeichnet Ismays Rang, `min_seq: 2` die Wirkungsschwelle des jeweils handelnden Spielers. Seq 1 und 2 verursachen vollen Schaden. Auf Seq 3 sinkt der Schadensfaktor auf 0,08. Hinzu kommt die Immunität gegen Blenden und Verwirren. Zwei Kampfvorbereitungen geben eine Schwachstelle. Nach der Romanze kennt Ismay die Deckung und die Schwachstelle entfällt. `src/data/varrowmouthFinale.js:352`, `:360`, `src/core/CombatGegner.js:32`, `:43`.

**Vorschlag für Spieltests:** Laterne und Faden auf Seq 2 zunächst am Register mit gezieltem Angriff auf den Zollgeist spielen, anschließend Ismay mit denselben Figuren. Bei Uhr auf Seq 1 fiel das Register solo mit 0/4 besonders auf. Vier Seeds und eine Angriffsheuristik reichen für Anhaltspunkte zur Zielwahl. Balancewerte wurden nicht geändert.

## Grafikbestand

- **Schlussbilder.** Die drei End-IDs führen zu getrennten PNGs: `k7_ende_du_siegst` (Ermittler mit dem Rest), `k7_ende_ismay_siegt` (Ismay mit Krone) und `k7_ende_wuerdig` (beide Figuren am Wasser). Sichtvergleich und Blobvergleich bestätigen unterschiedliche Bilder. Die Galerie verwendet diese Zuordnung ebenfalls. `src/world/assets.js:3899`, `src/ui/GalerieUi.js:32`.
- **Gegner.** Zollgeist, Gezeitenläufer, Salzkruste, Tauwerk, Hafenkrähe und Pegelknecht haben jeweils ein eigenes normales und ein Elite-Kampfblatt. `eigenes_blatt` unterbindet die pauschale Elitetönung. Die Registrierung führt außerdem das ältere Blatt `vme_salzkruste_rest`. Die vier Register-/Hafenbosse und Ismay haben Phasenblätter. Ismay teilt Animationsnamen und Skalierung mit dem Register. Ihre beiden Bilddateien sind eigene Texturen. Die benannten Varianten Zollgeist mit Gesicht, Witwe auf Stelzen, Salzmann im Ölzeug und Knoten, der nicht löst, sind ebenfalls separat registriert. `src/data/vmBlaetter.js:6`, `src/data/varrowmouth.js:178`, `src/world/assets.js:3160`, `:3840`, `:3889`, `src/world/CombatSceneBuehne.js:260`.
- **Wiederverwendete Bilder.** Die drei Stadtstufen zeigen dasselbe Bild von Ismay am Leuchtfeuer. Treffen 1 und 2 teilen das Kai-Bild, Treffen 3 in Tams Kammer hat keine Szenenbildzuordnung. Grenzzaun und Oberstraße teilen das Oberstraßen-Tileset. Die acht Karten haben acht zugeordnete VM-Kampfkulissen. `src/data/varrowmouthFinale.js:565`, `src/data/varrowmouth.js:248`, `src/world/assets.js:3157`.
- **Codegrafik.** Die Fähre des Übergangs wird auf Canvas gezeichnet. Am Ufer entstehen Wasserflächen und Bewegung im Code. Bei fehlender Kampftextur zeichnet der Renderer dunkle Rechteck-Silhouetten. Im regulären VM-Pfad findet er die zugeordneten PNGs. Auf den Stadtplänen kommen außerdem gespiegelte Wrackrümpfe, wiederholte Regale und Nebelschwaden zum Einsatz. `src/ui/Zwischenszene.js:215`, `:329`, `src/world/VarrowmouthLife.js:95`, `src/world/CombatSceneBuehne.js:170`, `src/data/varrowmouthKulisse.js:63`.

## Geprüft, kein Fehler

- **Endbedingungen.** Gewöhnlicher Sieg und Niederlage haben eigene Folgen. Drei Treffen in Reihenfolge schalten die Romanze frei. Sie ist eine Variante der Enden. Für „Würdig“ müssen drei volle Runden überstanden werden, ohne Ismay zu schaden und ohne erfolgreiche Parade oder erfolgreiches Ausweichen. Die Merker gelten für beide Spieler. Der Aussetzen-Knopf übergibt im Koop an den zweiten stehenden Spieler. Eigenprobe mit normalen LP, Eisen Seq 1, Seeds 1–12, ohne Heilung oder Abwehr: mit Romanze 11/12 „Würdig“ solo und 12/12 im Koop. Ohne Romanze führte dasselbe Abwarten jeweils 12/12 zur regulären Niederlage. Bei Seed 1 blieb im geheimen Ende Starlings Rest erhalten und Ismays Rest kam hinzu. Bei Niederlage ging Starlings Rest verloren. `src/ui/UiKampf.js:344`, `src/core/CombatGruppe.js:216`, `src/core/CombatGegner.js:50`, `:328`, `src/core/CombatRunde.js:45`, `:158`, `src/data/varrowmouthFinale.js:362`, `:399`.
- **Stadt und Abspann.** Eine Stadtaktion zählt zwei Punkte, Tams vorbereitete Boote einen. Gut ab sieben und mittel ab drei verlangen eine tatsächliche Räumung oder Rettung. Sonst greift der zur Einzelhandlung passende schlechte Zustand. Alle drei Enden schreiben Kapitelabschluss und Abspannflag. Ihr jeweiliger Erfolg liest die gespeicherte End-ID. Der gemeinsame Kapitelerfolg zählt beim erstmaligen Abschluss im Koop. P1/P2 ändern Vorlesen und Ismays Reaktion. Bei den neuen Enden folgt je ein gemeinsamer Koop-Epilog, die leserspezifischen alten Tafeln gehören zum früheren Ende „Schließen“. `src/data/varrowmouthFinale.js:319`, `:336`, `:437`, `:458`, `:467`, `:480`, `:573`, `src/core/Erfolge.js:28`, `src/data/erfolge.js:74`, `:105`, `src/data/packs/k6_akte/koop_epiloge.json:4`.
- **Herkunft und Krone.** Alle vier Briarholt-Endflags steuern Ankunft und Küstenbahnszene, zusätzlich verlangt die Fahrt den abgeschlossenen Thron aus K6. Der Calderwick-Rückblick beschreibt Sturz und Wiederaufstieg allgemein. Am Pult lesen alle drei Nell-Wege das Kronenband und Ismays Titel. Der Leuchtfeuerbeleg erzählt vom freiwilligen Ablegen. Treffen 2 schildert die Menschen auf den Dächern unabhängig von der anschließenden Antwort. Im geheimen Ende spricht Ismay ihr Urteil selbst und legt die Krone erneut ab. `src/data/varrowmouth.js:387`, `src/data/zwischenszenen.js:169`, `src/data/abspann.js:67`, `src/data/varrowmouthHinweise.js:61`, `src/data/varrowmouthFinale.js:100`, `:177`, `:199`, `:386`.
- **Duzen und EN.** Die Figurenbeispiele mit „Setzen Sie“ oder „Halten Sie“ sind Autorenmetadaten und werden beim Bauen entfernt. Die Figurendialoge duzen. Der Abgleich sichtbarer Absätze aus den gebauten VM-Dialogen, Karten, Gegenständen, Aufträgen, Händlern und Gegnern mit dem echten EN-Lookup ergab keine unübersetzten Absätze in den geprüften Feldern. Zusammengesetzte Tafelsätze lassen sich aus übersetzten Teilen auflösen. `src/data/packs/k6_figuren/npcs.json:23`, `src/data/varrowmouth.js:305`, `src/core/I18n.js:48`, `tests/qa_varrowmouth_nebelseite_sprache.test.js:16`, `tests/nebenaufgaben.test.js:130`.
- **Verweise und Reichweite der Werkzeuge.** `pruefeVerweise` meldete im gebauten Inhalt null kaputte Referenzen. Die statische Sackgassenanalyse fand keinen hängenden Schritt der fünf VM-Akte. Ihre Liste unerreichter Enden enthält auch Niederlage und „Würdig“; beide wurden zusätzlich im Kampf erreicht. Der VM-Bot setzt die absichtliche Niederlage direkt und prüft bei hängenden Aufträgen nur das Präfix `k6_`. Die acht `nba_`-Aufträge wurden deshalb separat geprüft. `tools/verweise.mjs`, `tools/sackgassen.mjs`, `tools/vm/durchspiel.mjs:10`, `:45`, `:234`.

