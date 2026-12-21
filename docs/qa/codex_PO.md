# PO – Neulings-Prüfung Kapitel 2 und 3

**21.12.2026 · main `e0721f1` · Normal · Eisen · Startwert 1**

## Kurzfazit

- **K2 Wexmoor · 8/10.** Wahrscheinlich ohne Hilfe machbar. Die fünf Akte führen von der Bahnhofswand bis zu Brandt, aber die Warnung beim Einsteigen vermittelt einen endgültigen Abschied.
- **K3 Dunscar · 6/10.** Ohne Hilfe unsicher. Ausgerechnet bei der Pflichtstufe nennt das Buch eine erst später erreichbare Quelle. Nach dem Aufstieg führen die Stimmen wieder zuverlässig zu Starling. Der Sturz und die eigene Abschlusskarte wirken wie ein bewusst gesetztes Ende.

**Reichweite.** Kein vollständiger Blinddurchlauf zu Fuß. Chromium brach beim Fortsetzen der Phaser-Welt wiederholt ab. Die Prüfung kombiniert den Node-Durchspielweg mit echten Dialogen, HUD, Notizbuch, Szenen und Abschlusskarten in einer separaten Playwright-Seite. Die Seite lädt die Spielklassen, zusammengebauten Inhalte, Übersetzungen und CSS mit dem regulären Bildfaktor. Die Welt hinter den Fenstern bleibt schwarz. Fenster wurden an Prüfpunkten geöffnet, Antworten und „Weiter“ geklickt bzw. angetippt. Bilder zeigen diese Oberfläche. Keine Aussage über Kollisionen, die Sichtbarkeit im Gelände, komplette Laufwege oder einen echten zweiten Controller. Die Bewertungen gelten für die Orientierung an den geprüften Stellen.

| Kapitel | BLOCKER | VERWIRRUNG | KLEINIGKEIT |
|---|---:|---:|---:|
| K2 | 0 | 1 | 1 |
| K3 | 0 | 2 | 4 |
| Gesamt | 0 | 3 | 5 |

## K2 · Wexmoor

### VERWIRRUNG

#### W1 · Die Warnung beim Einsteigen klingt endgültig

**Akt V · Weiter nach Dunscar · DE PC und Touch, EN PC.** Nach der Nachricht die Reise öffnen und „Nach Dunscar reisen.“ wählen. Die Bestätigung verspricht „Danach gibt es kein Zurück nach Wexmoor.“ Beim Ausgang mit Kit sagt Zunder im selben Fenster „Und komm wieder, wenn du ihn hast.“. Wer noch etwas erledigen will, kann hier eine dauerhafte Sperre annehmen.

- **Bedingung** · `kapitel2_done`, passendes `k2_end_<ende>`, nach dem Brief `k3a_anreise_<ende>_bereit`, noch kein `k3_arrived`. Mit `k4_arrived` und Sequenz 3 oder besser bei mindestens einer Person erlaubt die Heimkehr die Rückreise. Ob einzelne Aufträge dann noch offen sind, ist eine andere Frage.
- **Beleg** · [Kit und Zunder](codex_PO/01.png) · [EN](codex_PO/02.png) · [Touch](codex_PO/03.png). `src/data/uebergaenge.js:103,109–122`, `src/data/packs/k3_akte/platzierung.json:156–169,206–219,256–269,306–319`, `src/i18n/en/kapitel_uebergaenge.json:67`, `src/core/Heimkehr.js:8,15–20`, `src/data/seq3Weg.js:30–31`.
- **Vorschlag** · A „Einsteigen. Du kannst lange nicht nach Wexmoor zurück.“ B Die Voraussetzungen ausschreiben. Empfehlung A, damit der Zeitpunkt offenbleibt.

### KLEINIGKEIT

#### W2 · Sechs Viertel im Auftrag, fünf Kontakte bei Zunder

**Akt I · Torfkahn · DE PC.** Im Auftrag steht „Sprich in jedem mit jemandem, der sich auskennt“. Beim Einzug zählt die Begrüßung bereits für den Torfstich. Zunder nennt auf „Wo soll ich mich umsehen?“ die fünf übrigen Kontakte und erklärt, dass man den Torfstich kennt. Wer später ins Buch sieht, muss sich daran erinnern, welches Gespräch schon gezählt hat.

- **Nachstellen** · Den Kahn erstmals betreten. `k2_hideout` und `k2_known_torf` entstehen zusammen. Solange mindestens eine der Marken `k2_known_bahnhof/salz/hafen/ober/pfahl` fehlt, bleibt der Sammelschritt offen. Das Ziel zeigt auf Zunder. Für ihre abschließende Antwort müssen zusätzlich `dk2_turm` und `dk2_fremde` gezogen sein.
- **Beleg** · [Sammelschritt](codex_PO/21.png) · [Zunders Auskunft](codex_PO/22.png). `src/data/wexmoor.json:604–618,3914–3924,3964,11667–11690,11795`.
- **Vorschlag** · Im Sammelschritt die bekannten Viertel einzeln abhaken oder nach Einzug „Torfstich kennst du schon“ ergänzen.

## K3 · Dunscar

### VERWIRRUNG

#### D1 · Die Zutatenliste schickt den Spieler für Sequenz 4 nach Calderwick

**Endbahnhof · Steige zum Halbgott auf · DE PC und Touch, EN PC.** Mit Eisen auf Sequenz 5 nach der Ankunft die verfolgte Hauptakte öffnen. Für die Tragende Niete nennt die Liste Dunscar. Direkt darunter steht beim ebenfalls nötigen Gleichfristblei nur „Beute: Saskia Gran, Stellvertretung“. Saskia gehört ins Gewichtsviertel von Calderwick. Dieses Ziel liegt hinter dem Aufstieg, für den das Blei gerade gebraucht wird.

- **Bedingung** · `k3_arrived`, `!k4_arrived`, `k3_rache` aktiv, Trank 4 und Nachbarzutat fehlen. Das Rezept verlangt je einen Kern des eigenen und des benachbarten Pfads. Nur der eigene trifft die besondere Auskunft in `woher`. Für **alle zehn Pfade** ergab der Vergleich der geladenen Rezepte, Beutehinweise und Angebote jeweils eine Stellvertretung aus Calderwick und eine lokale Handelsoption.
- **Gegenprobe** · Holm Varley am Schwellenring ist ab `k3_arrived` da. Bei `!ez_ds_rangierer_feind`, Beziehung ab +2, Eisen oder Waage auf Sequenz 5 oder besser und `!ph_ds_waage4_done` führt „Über Zutaten für höhere Sequenzen reden“ zum Blei für 9.000 Schilling und zweimal Schichtgold. Der Schichtbund führt die Nachbarkerne ebenfalls als mögliche Lose. Bei Eisenkraut und Ochsenblut nennt die Liste Nell und Maud. Hester Wynn am Kalkmarkt führt beides im geladenen Sortiment für 20 bzw. 48 Schilling.
- **Beleg** · [Auftrag am PC](codex_PO/04.png) · [Handy](codex_PO/05.png) · [Holms Preis bei gesetzter Beziehung +2](codex_PO/38.png). `src/data/sequenzen.js:145–150,204–210,290–299`, `src/data/aufstiegHinweise.js:56–63,81–87,133–134`, `src/data/aufstieg.js:408–420`, `src/data/pfadHandel.js:16,163–170,370,444–456`, `src/data/dunscarHaendler.js:38–46`.
- **Vorschlag** · In K3 auch für den Nachbarkern auf Dunscars Einzelgänger und den Schichtbund verweisen. Händler der aktuellen Stadt vor der Kürzung auf zwei Namen priorisieren. Preis und Anforderungen beibehalten.

#### D2 · Im Koop wechselt der Pfeil zur freiwilligen Zugakte

**Endbahnhof · Steige zum Halbgott auf · lokaler Koop, DE PC.** Spieler 1 erreicht als Erster Sequenz 4. Das HUD zeigt Pfiff im Speisewagen, obwohl die Hauptakte weiter verfolgt wird und noch auf Spieler 2 wartet. Wer dem Pfeil folgt, kann so die fünfteilige Nebengeschichte für den Pflichtweg halten.

- **Nachstellen** · `k3_arrived`, `k3_rache` verfolgt, Zugakte noch offen (`!k3z_aktiv`, `!k3a_akt5_done`). Bei 5/5 verweist der Wegweiser auf den Pfad. Bei 4/5 ist nur `requires_alle_seq: 4` offen. Der Ersatz für `requires_seq` greift nicht. Die nächste freie Spur gewinnt. Der Auftrag bleibt bei 2/3 und zeigt „Kein fester Ort bekannt“. Bei 4/4 startet „Finde Starling“.
- **Beleg** · [HUD mit beiden Sequenzen](codex_PO/06.png) · [dieselbe Gruppe im Buch](codex_PO/07.png). `src/data/aufstieg.js:105–115`, `src/core/GameState.js:515–517,691–695`, `src/core/Guide.js:735–748`, `src/ui/UiHud.js:85–108`, `src/ui/UiNotizbuch.js:675–679`, `src/data/packs/k3_akte/quests.json:65–78`.
- **Vorschlag** · Beim offenen Gruppenschritt die noch fehlende Person und Sequenz nennen. Eine bewusst gewählte Nebenakte weiter respektieren.

### KLEINIGKEIT

#### D3 · Im englischen Auftrag heißt Whistle plötzlich Pfiff

**Finde Starling · EN PC.** Nach `k3_starling_suche` die Hauptakte ausklappen. „Ask around: Pfiff“ wird nach zwei anderen Stimmen zum Ziel Ansel „Whistle“ Cedrow. Im selben Buch nennt auch der Nachtzug den Mann Whistle.

- **Beleg** · [Auftrag](codex_PO/08.png) · [Ziel und freiwillige Spur](codex_PO/09.png). `src/i18n/en/story_umbau.json:50`, `src/i18n/en/kapitel3_akte.json:47–48`, `src/i18n/en/nachtzug.json:27`.
- **Vorschlag** · Im englischen Auftrag „Ask around: Whistle“ verwenden. Den deutschen Schlüssel beibehalten.

#### D4 · Drei verschiedene Handlungen, dreimal „Endbahnhof · hier“

**Finde Starling · Bahnsteig, Schaffner, Zug · DE PC und Touch, EN PC.** Nach der dritten Spur, nach dem Sieg über Starlings Gestalt und nach dem Schaffner bleibt die gelbe Zielzeile am Endbahnhof gleich. Der nächste Schritt wechselt im aufgeklappten Auftrag. Die drei Ziele verweisen auf verschiedene Objekte. Gerade auf Touch ist der Fortschritt in der Kurzzeile schwer zu erkennen.

- **Nachstellen** · Mit drei Spuren erst an den Mann im hellen Mantel und dann an dieselbe Stelle zum Kampf. Mit `starling_k3_sieg` und noch offenem `auf_schaffner` wechselt das Ziel von Feld 8/10 zur Tür 5/10. Sobald alle den Schaffner geschafft haben und `!k4_arrived`, folgt der Zug 4/10. Jedes Ziel hat das Label „Endbahnhof“. Englisch bleibt „Terminus · here“.
- **Beleg** · Kurzzeile [nach den Spuren](codex_PO/48.png), [vor dem Schaffner](codex_PO/49.png) und [vor dem Zug](codex_PO/50.png). Die Kartenleiste zeigt [Starling](codex_PO/26.png), [Schaffner](codex_PO/34.png) und [Zug](codex_PO/35.png) jeweils mit dem neuen Schritt. `src/data/starlingBogen.js:183–191,202–209`, `src/data/aufstieg.js:124–125,323–333`, `src/ui/UiHud.js:72–90`.
- **Vorschlag** · Die vorhandenen Zieltexte „Starling stellen“, „Schaffner an der Zugtür“ und „Zug nach oben“ in die Kurzzeile übernehmen.

#### D5 · Die Bezugsquellen schrumpfen am Handy auf sechs Pixel

**Endbahnhof · Aufträge → Steige zum Halbgott auf · DE Touch 667 × 375.** Der erklärende Text unter den Zutaten ist wesentlich kleiner als die ohnehin knappen Zeilen darüber. Gerade der Orts- oder Personenname ist so kaum lesbar.

- **Messung** · Im Standardzoom die Zeile „Beute: Saskia Gran, Stellvertretung“ unter Gleichfristblei ansehen. `getComputedStyle` für das betreffende `.qtracked .qgoal .steps .muted` ergibt 6,24 CSS-Pixel mit 8 Pixeln Höhe. Bei 1280 × 720 sind es 12,33 und 14. Die relativen Schriftgrößen von Ziel, Liste und Zusatz multiplizieren sich.
- **Beleg** · [Handy](codex_PO/05.png) · [PC](codex_PO/04.png). `src/ui/UiNotizbuch.js:675–679`, `src/ui/UiNotizbuchReiter.js:458–464`, `src/style.css:182,216,510,2264`.
- **Vorschlag** · Für die Quellen im Touch-Layout eine gemeinsame Mindestgröße setzen und im vorhandenen Bereich umbrechen lassen.

#### D6 · Die Geräteablage verweist auf eine nicht angebotene Leistung

**Pfiffs Speisewagen und Rangierwüste · DE PC.** Die Ablage verspricht ausdrücklich, Pfiff fülle das Signalgerät kostenlos auf. Im frischen K3-Stand ohne Gerät bietet er diese Antwort nicht an. An der Arbeitsstelle in der Rangierwüste wird man selbst nach dem Lesen der örtlichen Prüftafel wieder auf die Tafel verwiesen. Die Wahl bleibt zwischen Hüter und Rückweg. Das kann zu einer ergebnislosen Suche bei Pfiff führen.

- **Nachstellen** · `k3_arrived`, kein `k3a_signalgeraet`. Ablage 12/3 lesen, Pfiff ansprechen. In der Rangierwüste mit `k3o_rangierwueste_gelesen1`, ohne `k3o_falscher_pfiff` und `k3o_schwellenhund_geloest` die Arbeitsstelle 4/9 prüfen. Die Ablage ist im geladenen Inhalt bedingungslos sichtbar. Auffüllen, Ladung, Reserve, Leerstand und die ergänzte Rufwahl setzen das Gerät voraus.
- **Beleg** · [Ablage](codex_PO/41.png) · [Pfiffs Antworten](codex_PO/42.png) · [Station](codex_PO/43.png). `src/data/packs/k3_orte/maps.json:1460–1471,3224–3234,3314–3322`, `src/data/packs/k3_orte/dialogues.json:5–60`, `src/data/packs/k3_akte/dialogues.json:115–120`, `src/data/k3Ruf.js:25–38`, `src/core/Signals.js:15–26`.
- **Vorschlag** · A Die konkrete Auffüllanweisung nur mit Gerät anzeigen und nach gelesener Tafel den aktuellen Stand nennen. B Ohne Gerät die Ablage als alte Einrichtung beschreiben. Empfehlung B. Die gestrichene Handlung bleibt gestrichen.

## Zeiten und Orientierung

**Was die Minuten bedeuten.** Gemessene Zeit ab Öffnen des Auftragsbuchs am jeweiligen Prüfpunkt bis zur sichtbaren Zielbox, bei Gesprächen zwischen den benannten Ansichten. Die Zeiten enthalten das Warten auf die Oberfläche des belasteten Rechners. Keine Lauf-, Kampf- oder menschlichen Lesezeiten. „Raten“ zählt in diesen Ausschnitten versuchte Wege ohne passenden sichtbaren Hinweis. Bei der Station war das der Versuch, die Auskunft für ein leeres Gerät aufzurufen. Ein Strich steht für einen durch Standwechsel, Automatismus oder Werkzeug vorgegebenen Weg. Daher lässt sich keine Gesamtspielzeit für einen Neuling ableiten.

| Abschnitt | Minuten | Raten | Wegweiser und Buch |
|---|---:|---:|---|
| K2 I · Bahnhof | < 0,01 | 0 | Steckbrief → Zunder → Kahn. Beim Viertelzähler siehe W2. |
| II · Akademie | 0,01 | 0 | Tor in der Oberstadt, dann Archiv und Diele. Nach den Funden Verknüpfung im Buch. |
| III · Lichtmann | 0,02 | 0 | Lucents Haus → Vergessmoor → Lucent. |
| IV · Wache | 0,02 | 0 | Zunder → Hale → Wachhaus → Sedge → Zunder. |
| V · Leuchtfeuer | 0,02 | 0 | Bracks Inselboot → Keller → Handwinde → Zunder → Leuchtfeuer → Brandt. |
| Brandt bis zur Entscheidung | 0,26 | 0 | „Warum ich?“ und „Wofür das alles?“ führen zur Auswahl. |
| Brief bis „Aussteigen“ | 0,06–0,07 | 0 | Alle vier Abfahrten erkennbar, Warnung W1. |
| K3 · Ankunft und Aufstieg | 0,01 | – | Pfad ist klar. Für das Blei erst durch Gegenprobe ein lokales Ziel gefunden, D1. |
| Eisenprüfung · Hedda bis Annahme | 0,04 | 0 | Hedda nennt beide Spuren und die Bruchstufen. |
| Ruf · Tafel bis Arbeitsstelle | 0,03 | 1 | Auch nach der Tafel kein neuer Hinweis, D6. |
| Nachtzug · Pfiff bis Angebot | 0,20 | 0 | „Später“ möglich. Im Buch als freiwillig bezeichnet. |
| Koop · 4/5 | 0,01 | – | Zielbox sichtbar, aber kein zuverlässiger nächster Pflichtort, D2. |
| Starling · Suche und drei Stimmen | 0,02 / 0,01 / 0,01 / < 0,01 | 0 | Nellie → Lotte → Pfiff → Endbahnhof. Der dritte Hinweis löst eine Meldung aus. |
| Starling · Schaffner / Zug | 0,01 / 0,01 | 0 | Buch und Kartenleiste wechseln, HUD bleibt gleich, D4. |
| Himmelsstadt · drei Tafeln | 0,07 | – | Vorhof bis Engelsgrat im separaten Leser. Kein Laufweg im K3-Finale. |
| Thron → Aufprall · Sieg / Niederlage | 0,37–0,44 / 0,36–0,83 | – | Vom ersten Zugbild bis zum ersten Calderwick-Text. Beide Varianten laufen automatisch. |
| Pfiffs Zettel → Kapitelkarte | 0,01–0,39 | 0 | Ende, EA-Hinweis und „Weiter“ sind sichtbar. |

Die Zielbox nannte in allen fünf Akten auch am englischen PC und am deutschen Handy die entsprechenden Orte. 0,39 Minuten beim Abschluss betreffen den englischen Klick unter Last. Beim mobilen Zugziel fiel ein einzelner Messwert von 0,61 Minuten während starker Systemlast an. Daraus folgt kein Spielbefund.

## Geprüft, kein Fehler

- **Wexmoor.** [Lokaler Einstieg](codex_PO/15.png), [Zunder](codex_PO/36.png) und [Handykarte](codex_PO/45.png) passen zum Steckbrief. Der Torhinweis nennt Pedell und Umkleide. Die Robe war bereits in Akt I für 25 Schilling [angeboten](codex_PO/16.png) und [erhältlich](codex_PO/47.png). Mit Robe verschwindet das Angebot. [Akt II führt zum Verknüpfen](codex_PO/23.png). In Akt V nennt die [englische Karte](codex_PO/33.png) das Boot und die Vorbereitungen. Siehe `src/data/wexmoor.json:5743–5744,12940–12949,13246`.
- **Brandt.** [Vier Antworten im geprüften Stand](codex_PO/10.png). Für die Festnahme braucht es `k2_hale_ally`, `k2_marlowe_here`, die Schlüsse `dk2_brandt` und `dk2_warum` sowie `k2_starling_witness` oder `k2_ratsbuch`. Flucht mit `wx_kit_seen` oder `k2_kit_boot`. Löschen und Amtsübernahme bleiben eigene Wege. Die drei Kampfresultate wurden mit den tatsächlichen Siegeffekten gesetzt, die Flucht mit dem Dialogeffekt. Siehe `src/data/wexmoor.json:14015–14108`.
- **[Ankunft](codex_PO/37.png) und Prüfungen.** Pfiff nennt Bett und Schwellenring. Ansehen und Aufträge werden als Möglichkeiten erklärt. Kein zusätzlicher Rufrang als Pflicht vor Starling. Bei der Ankunft wird unter anderem `k3a_akt2_done` gesetzt. Damit steht Hedda am Schwellenring bereit. Als Eisen auf Sequenz 5 die [Prüfung annehmen](codex_PO/39.png), nach beiden Spuren und friedlicher Bewältigung [Tragende Niete abholen](codex_PO/40.png). Der Nebenauftrag liefert den eigenen Kern. `src/data/packs/k3_akte/platzierung.json:346–368`, `src/data/packs/k3_pruefungen/quests.json:537–590`, `src/data/packs/k3_pruefungen/dialogues.json:1941–1988`.
- **Nachtzug und Rache.** [Pfiff lässt die Wahl](codex_PO/17.png). Erst die [Zusage](codex_PO/24.png) beginnt `k3z_akt1`. Der Bot spielte die fünf Akte bis zum Ende. Die drei Gespräche zu Starling wurden einzeln an aufeinanderfolgenden Prüfpunkten geklickt. [Dritte Spur](codex_PO/25.png) und [Karte am Handy](codex_PO/46.png) passen. Das Gerücht im Anreisezug zählt nicht vorab. Der Mann und die anschließende Herausforderung liegen auf demselben Feld. `src/data/packs/k3_akte/dialogues.json:321–347`, `src/data/aufstieg.js:145–172,323–325`.
- **Zwei Ausgänge.** Bei Niederlage gegen Starlings Gestalt [trägt er dich in den Zug](codex_PO/31.png). Bei Sieg erscheinen Schaffner und danach der [Zug nach oben](codex_PO/32.png). Im Koop müssen beide den Schaffner geschafft haben. Der Thron zeigt den Ausgang des vorigen Kampfs, es gibt dort keine weitere Kampfentscheidung. [Niederlage zu zweit](codex_PO/27.png), [Sieg zu zweit auf Touch](codex_PO/28.png), [Sturz](codex_PO/29.png). `src/data/starlingBogen.js:152–156,188–201`, `src/data/zwischenszenen.js:141–152`, `src/data/kernszenen.js:38–55`.
- **Himmelsstadt.** Beide aktuellen Wege führen mit `auf_verbrannt` und `k3_ende_karte` nach `cw_gleisfuss`. Der Vorhof, die Höfe und der [Engelsgrat](codex_PO/20.png) wurden separat als Lesefenster geprüft. Alle drei Objekte haben einen Marker. Sie liegen auf der eigenen Karte `hs_himmelsstadt`, die der erste Zug überspringt. `src/data/aufstieg.js:16–32,285–297,326–333`, `src/core/Teststart.js:15–23`.
- **Abschluss.** Pfiffs Zettel, dann die Ausgangsvariante mit ausdrücklichem EA-Hinweis und Fortsetzung in Calderwick. [DE Koop](codex_PO/18.png), [EN Niederlage](codex_PO/19.png), [Handy Sieg](codex_PO/30.png) und [Handy Niederlage](codex_PO/44.png). „Weiter“ ließ sich betätigen. Der Rückblick folgt, `k4_aufstieg` ist aktiv und die Abschlusskarte wartet nicht erneut. `src/data/aufstieg.js:37–48`, `src/core/GameState.js:721–749`, `src/ui/Ui.js:705–735`.

### Vier Übergänge nach Dunscar

| Ende | Sichtbarer Start von `k2_weiter_*` | Reisedialog bis Aussteigen | Ergebnis |
|---|---|---|---|
| `meer` | Kits Kohlenkiste, Kahn | [DE PC](codex_PO/11.png) | Endbahnhof |
| `lichtmeister` | Post für das Amt, Leuchtturm | [DE PC](codex_PO/12.png) | Endbahnhof |
| `rein` | Marlowes Bahnhofstelegramm, Kahn | [DE Touch](codex_PO/13.png) | Endbahnhof |
| `moor` | Der Zettel im Güterwagen, Kahn | [EN PC](codex_PO/14.png) | Endbahnhof |

Für alle vier Wege wurden Brief, Reisestelle und Freigabe am geladenen Inhalt geprüft. Im Dialog wurden über die vier Läufe verteilt Schlafen, Bergmann und Fenster gewählt. Der Übergang setzt das Reiseziel `ds_endbahnhof`. Die Ankunft wurde am eigenen Prüfpunkt geöffnet. Siehe `src/data/uebergaenge.js:106–167` und `src/data/packs/k3_akte/platzierung.json:138–368`.

## Werkzeugläufe

Die lokalen Messskripte lagen außerhalb des Repos. Sie verwenden `neuesSpiel`, `neuerBot`, `schritt` und die regulären Effekte. Prüfpunkte wurden beim ersten Auftreten der Marken bzw. vor dem nächsten Dialogschritt gespeichert. Die Namen unten dokumentieren die temporären Skripte. Die beiden Befehle mit `gesamt.mjs` sind direkt im Repo wiederholbar.

| Befehl | Ergebnis |
|---|---|
| `NODE_OPTIONS="--max-old-space-size=64 --max-semi-space-size=1" UV_THREADPOOL_SIZE=1 npm ci --prefer-offline --maxsockets=1 --no-progress` | `added 27 packages in 25s`. Vorherige Installationsversuche wurden beendet. |
| `taskset -c 4 npm test` | Zwischenstand 20.00 Uhr MEZ, 575 grüne Testzeilen. Rot markiert wurden `tests/alte_spielstaende.test.js`, `tests/benannte.test.js`, `tests/durchspiel_gesamt.test.js`. Kein abschließendes Summenergebnis. Keine bestätigte Ursache. |
| `node --max-old-space-size=154 --max-semi-space-size=2 --test --test-concurrency=1 tests/alte_spielstaende.test.js tests/benannte.test.js` | Separater Wiederholungslauf der ersten beiden markierten Dateien. Zum Berichtszeitpunkt noch keine Ergebniszeile. |
| `node --max-old-space-size=300 --max-semi-space-size=2 --test --test-isolation=none tests/{alte_spielstaende,benannte,k2_akte,k2_akten,k3_ruf,k3_ruf_einbau,k3zutat4,aufstieg,starling_bogen,nachtzug,dunscar_haendler,pfad_haendler_dunscar}.test.js` | Zusätzlicher Sammellauf, Exit 137. Mit 176 MiB zuvor Heap erschöpft. |
| `node --max-old-space-size=178 --max-semi-space-size=2 --test --test-isolation=none tests/k3_ruf_einbau.test.js tests/k3zutat4.test.js` | 9 Tests, 9 bestanden, 0 fehlgeschlagen, 0 übersprungen. |
| `npm run build` | Vite 6.4.5, `Killed`, Exit 137 auch beim letzten Versuch mit einem Kern und begrenztem Speicher. Kein erfolgreicher Produktionsbuild. |
| `npx playwright install chromium` | HTTP 403. Chromium 158.0.8127.0 aus `npm pack @sparticuz/chromium` im temporären Verzeichnis verwendet. |
| `node --max-old-space-size=150 --max-semi-space-size=2 tools/durchspiel/gesamt.mjs --seeds 1 --pfad eisen --bis kapitel3_done` | OK · K1 → K2 → K3 · 48 Runden, 1.812 Knoten, 83 Karten, 152 s. |
| `node --max-old-space-size=150 --max-semi-space-size=2 tools/durchspiel/gesamt.mjs --seeds 1 --pfad eisen --bis kapitel3_done --koop` | OK · K1 → K2 → K3 · 48 Runden, 1.878 Knoten, 82 Karten, 211 s. |
| `node ../po/stands.mjs` und `node --max-old-space-size=150 --max-semi-space-size=2 ../po/later.mjs` | Erster Lauf nach K2 und Ankunft in Dunscar in Runde 40 abgebrochen. Fortsetzung ab K3 bis Gleisfuß, 13 Runden, 0 Bot-Abstürze, 0 Bot-Fehler. |
| `for f in observed ends dun verify ruf; do node --max-old-space-size=150 --max-semi-space-size=2 ../po/$f.mjs; done` | Zusammengefasst aus Einzelläufen. 25 Zielzustände bis Brandt, viermal `Ziel ds_endbahnhof done`, viermal `karte true` und `weiter active false`, zehn Nachbarkerne und Rufbedingungen geprüft. |
| `node --max-old-space-size=85 ui.cjs` im temporären Ordner | Playwright mit DE/EN 1280 × 720, DE 667 × 375 mit Touch. In der vollen Welt `Target crashed` beim Fortsetzen, auch mit `?testmodus=1&pakete=aus`. Separate Oberfläche über esbuild erfolgreich. |
| `python3 ../po/check.py` und `git diff --cached --check` | 50 verschiedene PNG, 41 PC und 9 Touch, maximal 398.083 Byte, 52 gültige Bildverweise. Keine Leerraumfehler. |

**Abgrenzung.** Die Botläufe verwenden Spielwissen. Für die Verzweigungen wurden Brandts Endeffekte, Sequenzen und Spieler 2, Spuren, Holms Beziehung, die gelesene Tafel, Sieg/Niederlage der Gestalt, Schaffner-Marken und der Ort nach dem Sturz gezielt gesetzt. In der Einzelansicht wurde der Dialog bzw. das Fenster direkt aufgerufen. Ein Klick auf das HUD ohne aktive Weltszene öffnet den Pfad nicht (`src/ui/UiHud.js:116–118`). Der Reiter wurde separat geöffnet. Das Robenangebot war im ersten Akt-II-Stand bereits eingelöst und wurde am früheren Stand geprüft. Nach einem Standwechsel geriet einmal der vorige Rückblick vor die Karte. Die betroffenen Ansichten wurden getrennt erneut geöffnet. Diese Werkzeuggrenzen zählen nicht als Spielfehler. Online-Koop, Speicherformat und Kampfverhalten wurden nicht bewertet.
