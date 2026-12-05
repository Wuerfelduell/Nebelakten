# HS · Kapitel 6 Himmelsstadt

**Urteil: 8/10.** Der zweite Aufstieg und die fünf Akte des Registers sind spielbar. Alle vier angeforderten Koop-Läufe erreichten das Ende von Varrowmouth. Der auffälligste Widerspruch steht im Notizbuch: Es meldet die Leitung als kalt, während der Spieler sie noch abdrehen muss. Im PR sind der Fahrtschritt, eine Kulissenzuordnung und zwei Galerieeinträge korrigiert.

Grundlage ist `main` bei `c6432d9`. Im öffentlichen Verlauf seit 03.12. beginnt der Stand der Storymodule mit dem Import `9109b6c`. Bei der Grafik wurden auch die danach geänderten Zuordnungen für Ortsmarker (`012d7df`), Bestiarium (`30f0840`) und Bossphasen (`3dda0e0`) im gebauten Inhalt geprüft. `k6_aufstieg2` gehört zur Himmelsstadt. Die fünf Quests `k6_akt1` bis `k6_akt5` gehören zur Register-Akte in Kapitel 7 (`src/data/index.js:465`, `src/data/varrowmouth.js:34`).

## BLOCKER

Kein bestätigter Blocker auf den untersuchten Wegen.

## STARK

### Das Notizbuch greift dem Abdrehen der Leitung vor

**Fundstelle und Beleg.** Das erste Lesen des Gleises braucht nur `k4_arrived` und startet bereits `k6_aufstieg2` (`src/data/aufstieg.js:467`, `src/data/zweiterAufstieg.js:270`). Die sichtbare Zusammenfassung sagt „seit die Leitung aus Briarholt kalt ist“ (`src/data/zweiterAufstieg.js:315`, Anzeige in `src/ui/UiNotizbuch.js:643`). Nach K5, aber vor dem Ventil, bestätigt der Schaffner ausdrücklich, dass das Rohr warm ist. Der Schaffnerkampf bleibt gesperrt (`src/data/zweiterAufstieg.js:262`, `src/data/zweiterAufstieg.js:274`).

**Vorschlag.** Die Zusammenfassung bis zum Abdrehen als Ermittlungsziel formulieren. Die früh mögliche Suche nach Bürgen kann erhalten bleiben. **Im PR behoben: nein.**

### Tams Auskunft zur Leuchtbank schickt Spieler bei Ebbe auf einen Fußweg

**Fundstelle und Beleg.** Nach Akt III ist die Frage zur Leuchtbank verfügbar. Tam sagt „Bei Ebbe nimm den markierten Weg“ (`src/data/packs/k6_akte/dialogues.json:1954`, `src/data/packs/k6_akte/dialogues.json:2037`). Der gebaute Kartenbestand enthält genau einen Türzugang zur Bank, `vm_zollhafen_bootssteg`. Er verlangt die Ankunft und `k6_akt3_done` und funktioniert bei beiden Gezeiten. Auch die Rückfahrt erfolgt mit Tams Boot (`src/data/varrowmouth.js:115`, `src/data/varrowmouth.js:123`, `src/data/varrowmouth.js:293`). Der bei Ebbe begehbare Oststeg führt ins Wrackfeld (`src/data/varrowmouth.js:23`).

**Vorschlag.** Tams Auskunft auf den Bootssteg am Zollhafen beziehen. Ein zusätzlicher Fußweg wäre eine eigene Ortsentscheidung. **Im PR behoben: nein.**

### Der Fahrtschritt konnte oben noch auf das Kronenarchiv zeigen

**Fundstelle und Beleg.** „Fahr mit dem zweiten Zug hinauf“ prüft `k6_oben` und markiert den Zug unten als Ziel (`src/data/zweiterAufstieg.js:321`). Auf dem geprüften `main` transportierte `k6_zug_hoch` den Spieler, setzte das Flag aber erst beim freiwilligen Lesen am Bahnsteig auf Feld [26, 36] (`src/data/zweiterAufstieg.js:241`, `src/data/zweiterAufstieg.js:278`). Wer vom Ankunftsfeld [28, 37] sofort nordwärts lief, hatte die Fahrt erledigt und weiter einen offenen Fahrtschritt.

**Vorschlag und Fix.** Die Zugfahrt setzt das vorhandene Flag direkt. Die Lesestelle funktioniert weiter für ältere Spielstände. Der Zug-Effekt allein erfüllt nun die ursprüngliche Schrittbedingung. **Im PR behoben: ja.**

## KLEIN

| Befund | Fundstelle und Beleg | Vorschlag | Im PR behoben |
|---|---|---|---|
| Der ältere Starling-Kampf fiel auf die gezeichnete Silhouette zurück | `hs_starling` steht vor dem Thron (`src/data/aufstieg.js:258`). Für seine Karte liefert `battleBackgroundFor` keine Kulisse. Vor dem Fix waren nur die beiden `hs2_`-Varianten dem Thronbild zugeordnet. Die Bühne zeichnet dann Rechtecke (`src/world/assets.js:2915`, `src/world/assets.js:3813`, `src/world/CombatSceneBuehne.js:170`). | Vorhandenes `bg_hs_thron` auch der alten ID zuordnen. Der reguläre K6-Kampf hatte das richtige Bild bereits. | ja |
| Zwei gezeigte Bilder ließen sich in der Galerie nicht wieder öffnen | Thronrezept und Veras Nachtrag verwenden eigene Szenen-IDs (`src/data/zweiterAufstieg.js:248`, `src/data/zweiterAufstieg.js:286`). Beim Anzeigen wird die ID gemerkt (`src/ui/uiShared.js:257`). Die Bilderliste erzeugt ihre Zeilen aus festen Katalogen (`src/ui/GalerieUi.js:94`), in denen beide IDs fehlten. | Beide Bilder mit schon übersetzten Titeln eintragen (`src/data/galerie.js:229`, `src/i18n/en/galerie.json:205`). Bereits gemerkte IDs sind unmittelbar sichtbar. | ja |
| Die Höfe sprechen auch einen Engel als Heiligen an | Der unverzweigte Gegnergruß „Ein Heiliger mit einer Narbe“ gilt allen Pfaden und Spielersequenzen (`src/data/zweiterAufstieg.js:176`). Der Zugang zum zweiten Zug bleibt nach dem Sieg über den Schaffner offen, auch für Sequenz 2 und 1 (`src/data/zweiterAufstieg.js:278`). | Rangneutraler Gruß oder Variante nach Sequenz. | nein |
| Vera zählt auch den dritten Sturz als zweiten | Alle regulären Niederlagen oben verwenden „Vera trägt dich ein zweites Mal ins Fallbuch ein“. Der Schaffnersieg bleibt erhalten, die Rückfahrt nach oben ist wiederholbar (`src/data/zweiterAufstieg.js:155`, `src/data/zweiterAufstieg.js:206`, `src/data/zweiterAufstieg.js:278`). | Eine wiederholbare Formulierung für den Eintrag wählen. | nein |
| Tams Klopfzeichen haben keine Wirkung auf den Zugang | Bei Beziehung 3 nennt Tam die Zeichen und setzt `k6_unverzeichnete_zugang` (`src/data/packs/k6_akte/dialogues.json:1945`, `src/data/packs/k6_akte/dialogues.json:2026`). Die Kielraumszene öffnet mit Wrackmuttersieg und Ebbe auch ohne dieses Gespräch (`src/data/packs/k6_akte/platzierung.json:2661`). | Festlegen, ob die Zeichen eine zusätzliche Reaktion verdienen oder lediglich eine Auskunft dokumentieren. Eine Pflicht für die Hauptakte würde den bisherigen Weg verändern. | nein |

### Flagprüfung der Register-Akte

Die Bilanzen lesen jeweils die vier Fallabschlüsse des Akts und setzen die nächste Fortschrittsmarke. Die fünf Setzer von `k6_aktN_done` stehen in `src/data/packs/k6_akte/dialogues.json` in den Zeilen 204, 418, 635, 849 und 1064. Die zugehörigen Journalbedingungen stehen in `src/data/packs/k6_akte/quests.json` in den Zeilen 64, 137, 210, 283 und 356. Das Schlusspult verlangt Akt V und die geklärte Pegelherrin (`src/data/varrowmouthFinale.js:123`). Die drei neuen Enden und die erhaltenen alten Enddaten wurden bei der Suche nach Setzern und Lesern auseinandergehalten.

**KLEIN · Gespeicherte Entscheidungen ohne eigenen Folgeleser.** Neben Tams Klopfzeichen ergab der Abgleich der gebauten Daten mit den direkten Codezugriffen folgende einseitige Markierungen. Die daneben gesetzten Fortschrittsflags erklären, warum die Akte trotzdem weiterläuft.

| Markierungen | Fundstelle und tatsächlich wirksame Folge |
|---|---|
| `k6_rat_{5,6,7}_q3` | `src/data/packs/k6_akte/dialogues.json:1670`, `src/data/packs/k6_akte/dialogues.json:1744`, `src/data/packs/k6_akte/dialogues.json:1818`. Die jeweils zweite Antwort öffnet Frage drei. Die dritte Antwort führt wieder zum Gesprächseinstieg. |
| `k6_zeuge_eintragung`, `k6_zeuge_ausgang`, `k6_pegelherrin_friedlich` | `src/data/packs/k6_akte/dialogues.json:2397`, `src/data/packs/k6_akte/dialogues.json:2409`, `src/data/packs/k6_akte/dialogues.json:2639`. Ausgewertet werden das gemeinsame `k6_zeuge_bereit`, beim Ausgang zusätzlich die Boote, bei Harrow `k6_pegelherrin_geloest`. |
| Vier Herkunftsmerker `k6_anreise_{wahl,winter,verwahrt,schmerzlos}` | `src/data/packs/k6_akte/dialogues.json:1111`, `src/data/packs/k6_akte/dialogues.json:1163`, `src/data/packs/k6_akte/dialogues.json:1215`, `src/data/packs/k6_akte/dialogues.json:1267`. Gleichnamige Dialog-IDs erklären weitere Suchtreffer. Die Ankunft wertet `k6_arrived` aus, die Küstenbahn die Briarholt-Endflags (`src/data/zwischenszenen.js:172`). |
| `k6_szene_*_gesehen` für Ankunft, Wartungsgang, Portion, Zeugenwahl, Glockenseil, Mensch im Rad, Zollzaun, ersten Widerstand, stille Zeile und nach der Wahl | Setzer beginnen bei `src/data/packs/k6_akte/dialogues.json:2931` und enden bei `:3107`. Die zwei weiteren Seen-Marken für Kielraum und sieben Stühle haben dagegen konkrete Musikleser (`src/core/musicCues.js:37`). Die Fundort-Marken `*_gelesen` haben über `done_flag` einen generischen Leser (`src/world/WorldSceneAktion.js:182`). |
| `k6_cz_{wrackmutter,leuchtfeuerwaechter,pegelherrin}_beendet`, `k6_ismay_besiegt`, `k6_ismay_wuerdig` | `src/data/packs/k6_gegner/bosses.json:85`, `src/data/packs/k6_gegner/bosses.json:237`, `src/data/packs/k6_gegner/bosses.json:401`, `src/data/varrowmouthFinale.js:362`, `src/data/varrowmouthFinale.js:370`. Bossabschlüsse liefern auch reguläre Sieg- oder Endmarken. Die Metadaten unter `event` und `emit` des Bossentwurfs sind keine Spielbedingung. |
| Alte Enden `k6_seq1_zugang`, `k6_seq1_spaeter` | `src/data/packs/k6_akte/case.json:864`, `src/data/packs/k6_akte/case.json:917`. Das heutige Pult öffnet den Vorlesedialog (`src/data/varrowmouthFinale.js:519`). Der andere Altmerker `k6_seq1_verzicht` hat weiterhin einen Leser, etwa im Abspann (`src/core/Abspann.js:36`). |

**Vorschlag.** Bei einer späteren Inhaltsänderung entscheiden, welche Antworten einen sichtbaren Rückbezug erhalten sollen. Gespeicherte Altmarken können zur Kompatibilität bestehen bleiben. **Im PR behoben: nein.**

### Figuren, Kulissen und Marker

| Ort oder Objekt | Was das Spiel anzeigt |
|---|---|
| Vorhof, Höfe, Grat | Beide Besuchsvarianten ordnen allen zehn Pfaden im Vorhof und in den Höfen sowie allen drei Engel-IDs die vorhandenen PNGs `bg_hs_vorhof`, `bg_hs_hoefe`, `bg_hs_grat` zu (`src/world/assets.js:3819`). Die Himmelsstadt hat keinen allgemeinen Karten-Kampfhintergrund. Für den Schaffner in Calderwick greift die Kronenarchiv-Kulisse (`src/world/assets.js:3108`). |
| Gegner auf der K6-Karte | Sechs Halbgötter (Laterne, Faden, Maske, Echo, Kessel, Eisen), fünf Heilige (dieselben außer Eisen), drei Engel. Der zweite Besuch übernimmt die Platzierungen und fügt Engel 3 hinzu (`src/data/aufstieg.js:245`, `src/data/zweiterAufstieg.js:234`). Für alle 14 lieferte `overworldIdFor` keinen Laufbogen. Sie verwenden auf der Karte Bild 0 ihres jeweiligen Kampfblatts (`src/world/Roamers.js:118`, `src/world/Roamers.js:133`). Die Kampfblätter selbst sind vorhanden. |
| Thron und Zug | Die normale Eröffnung verwendet das auch andernorts verwendete Menschenblatt `enemy_starling`. Bei halben Leben wechselt es zu `enemy_starling_s1`, der Fahrschein beginnt direkt mit diesem Blatt. Der alte Kampf hat `enemy_starling_s3`. Im Bestiarium leiht sich nur die normale K6-ID die Karte `X_starling_fight` (`src/data/zweiterAufstieg.js:198`, `src/data/starlingBogen.js:153`, `src/world/assets.js:1283`, `src/world/assets.js:3798`, `src/world/CombatSceneAblauf.js:286`). |
| Wegmarken und Figuren am Standort | Beide Karten nutzen den Himmelsstadt-Reisemarker, Zelle 10 im GZ-Atlas (`src/world/assets.js:516`). Die begehbare Stadt besteht aus dem warmen Briarholt-Glas-Kachelsatz (`src/data/aufstieg.js:263`). Am Bahnsteig, Rückzug, Thron und an beiden Starling-Auslösern steht ein allgemeines Glitzern, am Kampfauslöser zusätzlich Licht. Starling hat dort keine stehende Weltfigur. Die drei übernommenen Tafeln haben weder Sprite noch Glitzermarker (`src/data/aufstieg.js:252`, `src/data/zweiterAufstieg.js:239`, `src/data/starlingBogen.js:227`, `src/world/WorldSceneAufbau.js:152`, `src/world/WorldSceneAufbau.js:179`). |

**KLEIN · Orientierung auf der Karte.** Besonders die drei unmarkierten Tafeln sind erst in Interaktionsreichweite erkennbar. **Vorschlag:** durch ein gemeinsames Tafelsprite kenntlich machen. Eigene Laufbilder und eine stehende Starling-Figur wären Grafikaufträge. **Im PR behoben: nein.**

## Balance · hs2_starling

Siege je **12** Läufe, Seeds 1–12. Jede Spalte verwendet auf „Normal“ dieselbe Narbe, den Hammer vom Gleisfuß, 60 % Verdauung und den Startvorrat des Spätsimulators. Beide Spieler im Duo haben dieselbe Sequenz. Als Artefakte wurden Richter Ashdowns Hammer und Odiles Augenbinde mitgeführt. Alle drei Gegenstände sind vor dem Thron erhältlich (`src/data/calderwickZirkel.js:127`, `src/data/pathways.json:1991`, `src/data/pathways.json:2018`). Kein Fahrschein und kein Ausrüstungswechsel im Kampf.

| Pfad | Mensch | Gestalt | Gestalt + beide Artefakte |
|---|---:|---:|---:|
| Laterne | 3 | 10 | 10 |
| Faden | 5 | 8 | 9 |
| Maske | 8 | 9 | 7 |
| Echo | 12 | 12 | 12 |
| Kessel | 6 | 11 | 12 |
| Eisen | 10 | 12 | 12 |
| Schlüssel | 4 | 4 | 4 |
| Waage | 12 | 12 | 12 |
| Moor | 10 | 12 | 12 |
| Uhr | 11 | 12 | 11 |
| Koop Kessel + Faden, Seq 2 | 7 | 11 | 10 |
| Koop Kessel + Faden, Seq 1 | 11 | 12 | 12 |

**Rechenweg.** Pro Seed wurden `Math.random`, Spielstands-Zufall und `TAKT.seed` vor dem Kampf initialisiert. Basis ist `party(pfad, seq, 'cwz_gleishammer', duo, pfad2)` aus `tools/sim/spaet.mjs:29`. Karte auf `hs_himmelsstadt2`, Flag `auf_verbrannt`, bei Bedarf beide Artefakte ins persönliche Inventar und `toggleForm()` je Spieler. Anschließend volle Leben und Nerven, dann `play(state, 'hs2_starling', seed)` mit dem voreingestellten Abwehrprofil (`tools/sim/spaet.mjs:35`). Dies misst feste Takteingaben und die dortige Aktionswahl. Anreise, Echtzeitverbrauch vor Kampfbeginn, individuelle Ausrüstung und menschliche Entscheidungen können das Ergebnis ändern.

- **Lebens- und Schadensbudget.** 16.000 Basis-LP × 1,4 = **22.400** solo, im Duo × 1,6 = **35.840**. Das gemeinsame Limit von 10 % erlaubt höchstens 2.240 bzw. 3.584 Schaden pro Runde. Selbst bei durchgehend ausgeschöpftem Limit braucht ein Sieg mindestens zehn Runden. Unter halben LP kommen sechs Treffer „Zwölf Namen“ und die unparierbare letzte Ernte zum Zug. Die Narbe multipliziert eigenen Schaden mit 1,15 und erlittenen mit 1,10. Die Gestalt bringt unter anderem Schaden × 1,3 und erlittenen Schaden × 0,8 (`src/data/zweiterAufstieg.js:160`, `src/data/zweiterAufstieg.js:198`, `src/core/CombatGruppe.js:31`, `src/core/Combat.js:82`, `src/core/CombatGegner.js:62`, `src/core/Narbe.js:7`, `src/core/Pathways.js:225`).
- **Warum die Pfade unterschiedlich abschneiden.** Kessels Abwärmesud trifft zweimal, deckt eine Schwachstelle auf und setzt drei Runden Folgeschaden. Der Bot bewertet Treffer und Brand, aber weder Schwachstelle noch Heilung oder Schutz in seiner Rangfolge. Reine Hilfsfähigkeiten mit null Treffern scheiden aus. Echos Uferlaut heilt um 60 % des zugefügten Direktschadens und kann gegnerische Züge unterbrechen. Mit Sequenz 2 greift Starlings Sperre gegen schwächere Pfade nicht. Maskes „Geliehene Miene“ hat einen Ausweicheffekt, den dieselbe Wertung übergeht. Im Beispiel-Seed 1 setzte die Maske sie dreimal ein und fiel dennoch in Runde 10, Kessel gewann in Runde 11, Echo in Runde 12 (`src/data/packs/sequenzen/seq_4_bis_1.json:757`, `src/data/packs/sequenzen/seq_4_bis_1.json:968`, `src/data/packs/sequenzen/faehigkeiten2.json:608`, `src/core/CombatGegner.js:43`, `src/core/CombatFertigkeit.js:285`, `tools/durchspiel/bot.mjs:83`).
- **Einordnung.** Die früheren Niederlagen lassen sich nicht auf alle Ausrüstungen oder Seeds übertragen. Schlüssel fiel unter diesen Bedingungen öfter als Kessel oder Echo. Die kleinen Unterschiede zwischen den beiden Gestaltspalten sind keine allgemeine Rangliste für Artefakte. **Vorschlag:** beim nächsten Spieltest Schlüssel und Maske mit protokollierter Abwehr und eingesetzten Fertigkeiten neben einem Kessel-Lauf spielen. Danach die Wrackmutter und das lebende Register mit denselben Figuren prüfen (`src/data/varrowmouth.js:187`, `src/data/varrowmouth.js:223`). **Im PR behoben: nein.**

## Geprüft, kein Fehler

- **Regulärer Zugang und Kapitelabschluss.** Die Leitungsmarke stammt von der Verteilanlage (`src/data/briarholtStory.js:155`). Fünf von neun Bürgschaften, Kapitel 5 und kalte Leitung öffnen den Schaffnerkampf. Jeder stehende Sieger erhält seinen persönlichen Schaffnersieg-Merker, der Zug verlangt alle aktiven Spieler (`src/data/zweiterAufstieg.js:110`, `src/data/zweiterAufstieg.js:274`, `src/core/CombatRunde.js:159`, `src/core/GameState.js:441`). Beide Siege am Thron öffnen das Rezept. Die Fahrschein-Variante vererbt Beute und setzt zusätzlich `won_hs2_starling` (`src/data/starlingBogen.js:217`, `src/data/starlingBogen.js:225`).
- **Starlings Vergangenheit und Rang.** In Dunscar hat der K1-Sieg eine eigene Begrüßung. Bei Vey setzt das Ende auch `c9_wrong`, beim frühen Zugriff `star_fallen`. Die Varianten unterscheiden beide Fälle von der Niederlage. Am Thron wählen sie „Gesagt habe ich es dir nie“. Wer K3 gewinnt, folgt Starling mit dem Zug. Bei Niederlage trägt er den Spieler. Der K6-Fahrschein ist daran gesondert gebunden (`src/data/case_09.json:236`, `src/data/case_09.json:258`, `src/data/starlingBogen.js:69`, `src/data/starlingBogen.js:101`, `src/data/starlingBogen.js:141`, `src/data/starlingBogen.js:198`, `src/data/starlingBogen.js:213`, `src/data/starlingBogen.js:227`). Der aktive Auftritt nennt Sequenz 1. `min_seq: 2` bezeichnet die Kampfschwelle. Bei der Stufenberechnung ergibt `tier_seq: 2` mit dem Bossabzug ebenfalls 1 (`src/core/Fear.js:38`).
- **Grund für die Küstenreise.** Die Rückkehrszene verbindet den zweiten König ohne Aufschlag mit der Küste. Vera nennt Varrowmouth ausdrücklich. Die Bahn wiederholt Motiv und Ziel unabhängig vom optionalen Gespräch, Bellweather nennt den Anschluss (`src/data/zwischenszenen.js:159`, `src/data/zweiterAufstieg.js:286`, `src/data/varrowmouth.js:393`, `src/data/lagerfeuer.js:369`).
- **Nell, Tam und Räumung.** Nells Antworten setzen sich gegenseitig zurück. Das Pult unterscheidet Zustimmung, Ablehnung und ungefragtes Lesen (`src/data/packs/k6_akte/dialogues.json:2162`, `src/data/packs/k6_akte/dialogues.json:2176`, `src/data/varrowmouthFinale.js:181`). `k6_tam_finale` ist ein Gesprächsknoten. Ab Akt IV führt eine Antwort dorthin, nach dem Vorlesen blendet das Spiel sie in beiden Dialogbäumen aus (`src/data/packs/k6_akte/dialogues.json:1973`, `src/data/packs/k6_akte/dialogues.json:2055`, `src/data/varrowmouthFinale.js:529`). Tams Vorbereitung und der Zeuge am Ausgang setzen `k6_raeumung_bereit`. `k6_v_raeumen` und `k6_v_retten` entstehen aus den gewählten Handlungen. Die Boote zählen einen halben Handlungspunkt. Für Mittel/Gut verlangt das Duell zusätzlich mindestens eine tatsächliche Räumung (`src/data/packs/k6_akte/dialogues.json:2052`, `src/data/packs/k6_akte/dialogues.json:2411`, `src/data/varrowmouthFinale.js:260`, `src/data/varrowmouthFinale.js:317`, `src/data/varrowmouthFinale.js:336`).
- **Englisch und Ansprache.** Die Basisfassung des Thron-Intros enthält „Sie haben“. Vor Spielbeginn ersetzt `applyStarlingBogen` sie durch „Du hast“ (`src/data/zweiterAufstieg.js:204`, `src/data/buildContent.js:255`, `src/data/starlingBogen.js:213`). Die Sie-Beispiele in den Figurenentwürfen stehen in `cx` und werden beim Einbau entfernt (`src/data/packs/k6_figuren/npcs.json:23`, `src/data/varrowmouth.js:305`). Von 1.214 verschiedenen geprüften Anzeigetexten konnten alle über das Wörterbuch aufgelöst werden, 1.171 über einen exakten Gesamtschlüssel. Der auffällige aktive Satz „Sie haben Zeit“ meint die Verfolger. Die Auswertung verwendete die zusammengeführten EN-Dateien und den Lookup einschließlich Absatz- und Zahlvarianten (`src/i18n/woerterbuch.js:5`, `src/core/I18n.js:100`).
- **Prüfläufe.** `npm run durchspiel:node -- --seeds 1,2 --pfad eisen,kessel --koop` erreichte viermal `kapitel7_done`. Eisen benötigte 149/145 Bot-Runden, Kessel 221/145. Die vier Wege belegen die Erreichbarkeit mit den Ressourcen- und Sequenzhilfen des Bots. Die Werkzeuge lieferten null kaputte Verweise und null festhängende Schritte. Alle 33 Schritte der sechs geprüften Quests sind im Modell erreichbar. Der optimistische Sackgassentest lässt negative Bedingungen außer Betracht (`tools/sackgassen.mjs:1`). Die Gegenprüfung umfasst die konkreten Weg-, Gesprächs- und Kampfbedingungen oben.
