# JG · Dunscar bis zum Ende des Early Access

**Urteil.** Der reguläre Übergang nach Starlings Gestalt wirkt wie ein bewusstes Kapitelende. Auf den Sturz folgen Pfiffs Zettel, eine aufgeschlagene Buchseite mit dem ausdrücklichen EA-Hinweis und ein Rückblick. „Weiter“ führt zurück in die spielbare Welt. Das größte Risiko für neue Spieler liegt früher. Mit einer von drei Starling-Spuren bestreitet Marlowe, dass ein Hauptfall offen ist.

Geprüft am 8. Dezember 2026 auf `main` bei `e78e3f9`, Einzelspieler, Normal, Eisen, Chromium mit Playwright, 1280 × 720, Standard-Schriftgröße. Deutsch und Englisch wurden im Spiel verglichen.

## Blocker

Auf der geprüften Strecke ließ sich kein dauerhafter Fortschrittsblocker bestätigen. Der Kreidezirkel war während der angekündigten Öffnung erreichbar, die dritte Stimme schaltete die Begegnung frei und die Aufschlagstelle setzte Kapitel 4 fort.

## Starke Verwirrung

### 1. Marlowe schickt den Spieler mitten in der Suche auf einen Nebenauftrag

**Nachstellen.** Sequenz 4 erreichen, „Finde Starling“ verfolgen, in Pfiffs Speisewagen Pfiff nach Starling fragen. Nach dieser ersten Stimme am Telegrammschalter „Marlowe um Rat bitten“ wählen. Im geprüften Stand war zusätzlich „Die leeren Lohnlisten“ offen.

**Auf dem Bildschirm.** Im Notizbuch stehen „VERFOLGT · Finde Starling“, „Kein fester Ort bekannt“ und der Hauptfall mit 0/4 erledigten Schritten. Der Zielhinweis im HUD verschwindet. Marlowe antwortet „Kein Fall auf dem Tisch“ und schickt den Spieler zu Ezra Pell. Wer ihrem Rat folgt, arbeitet an den Lohnlisten. Zwei weitere Stimmen sind weiterhin erreichbar. In der Probe zählten Lotte Brack am Endbahnhof und Anton Riegel am Schwellenring. Danach erschien der Mann am letzten Gleis. Gegenprobe mit einem unveränderten Bot-Zwischenstand unmittelbar nach Nellies erster Spur: Wieder „Kein Fall auf dem Tisch“, diesmal mit einem Ofenherz-Liefergesuch für Ezra Pell.

**Ursache.** Der Suchschritt prüft ein erstes Gerücht und drei verschiedene Spuren. Sobald das Gerücht vorliegt, findet der Wegweiser für die noch fehlende Anzahl keine Quelle. Marlowe fällt auf den Nebenauftrag zurück. `src/data/aufstieg.js:145`, `src/core/Guide.js:203`, `src/core/Guide.js:390`, `src/core/Guide.js:437`.

![Marlowe verweist nach Pfiffs erster Spur auf Ezra Pell](codex_JG/01-marlowe.png)
![Derselbe Spielstand verfolgt den Hauptfall Finde Starling](codex_JG/02-auftragsliste.png)

### 2. Nach der dritten Spur führt der Wegweiser nur bis zum Bahnhof

**Nachstellen.** Drei Stimmen sammeln und am Endbahnhof ankommen. Bei geschlossenem Zirkel den Fall weiter verfolgen und den Bahnsteig absuchen, bevor das erste Gespräch mit Starling gelesen wurde.

**Auf dem Bildschirm.** Das HUD sagt „Endbahnhof · hier“ bzw. „Terminus · here“. Weder Richtungspfeil noch Zielmarke zeigen auf den Mann. Aktiv ist an dieser Stelle zunächst die Lese-Interaktion „Ein Mann im hellen Mantel“. Der Auftrag zeigt bereits auf „Starling stellen“, das Kampfobjekt auf demselben Feld. Es erscheint erst nach dem Lesen. In der englischen Kontrollprobe lieferte die Suche nach der Zielposition `null`, Pfeil und Zielmarke waren beide ausgeblendet. Die dritte Spur nennt das letzte Gleis. Ein Klick auf den Mann ließ die Figur tatsächlich über den Bahnsteig zu ihm laufen und öffnete den Dialog „Starling“.

**Belege.** `src/data/aufstieg.js:296`, `src/data/starlingBogen.js:182`, `src/data/starlingBogen.js:202`, `src/world/WorldSceneAufbau.js:483`. Ein laufendes Zirkeltreffen kann eine eigene Richtungsmarke anzeigen und den Fehler verdecken.

![Am Endbahnhof ist der Hauptfall aktiv, das HUD gibt nur den Ort an](codex_JG/03-bahnsteig.png)

### 3. Fortsetzen zwischen Kampf und Sturz zeigt vorübergehend einen schwarzen Bildschirm

**Nachstellen.** Einen Stand mit abgeschlossener Gestalt-Niederlage laden, solange als Karte noch der Endbahnhof gespeichert ist und Pfiffs Zettel aussteht. Im englischen Titelmenü „Continue“ wählen. Die Probe nutzte diesen Zwischenstand aus dem Durchspiel-Bot.

**Auf dem Bildschirm.** Zwei Aufnahmen im Abstand von 50 Sekunden zeigten eine schwarze Spielfläche, Inventar und Uhr sowie den falschen Ort „Kettlegate Police Station“. Eine Ladeanzeige oder eine Handlungsaufforderung fehlte. Anschließend erreichte dieselbe Sitzung den Gleisfuß und zeigte Pfiffs Zettel. Das sieht beim Warten wie ein Absturz aus. Die gemessene Dauer gilt für diesen Rechner unter paralleler Testlast. Beim direkt gespielten deutschen Sturz war die Zwischenszene sichtbar. Wiedereinstieg im Spielstand über `src/core/GameState.js:678` (`sturzOffen`).

![Englischer Wiedereinstieg vor dem Sturz mit schwarzer Weltfläche und falscher Ortsanzeige](codex_JG/04-fortsetzen.png)

## Kleinigkeiten

### 4. Der Aufstiegshinweis schneidet die Taste für das Notizbuch ab

Vor Sequenz 4 „Steige zum Halbgott auf“ verfolgen und z. B. im Kreidezirkel das HUD oben links lesen. Sichtbar bleibt „Notizbuch → Pfad: Was du für den Aufstie…“. Der vollständige Text endet mit „brauchst (J)“. Der Reiter ist erkennbar, die Taste verschwindet gerade dort, wo der Hinweis auf das Notizbuch verweist. Am Telegrammschalter nennt Marlowe den Pfad-Reiter und den konkreten Verdauungsstand. `src/style.css:488`, `src/style.css:752`.

![Oben links endet der Hinweis auf den Pfad-Reiter vor der Taste J](codex_JG/05-pfad-hud.png)

### 5. Der Rückblick schreibt bei einer Niederlage den Plural

Kapitel 3 mit genau einer in diesem Kapitel gezählten Niederlage beenden und die EA-Karte bestätigen. Unter „Kämpfe“ steht „1 Niederlagen“. Die Zählung selbst passt zum geprüften Abschnitt. `src/ui/StatistikUi.js:41`.

![Der Kapitelrückblick zeigt 1 Niederlagen](codex_JG/06-rueckblick.png)

## EA-Ende, Kapitel 4 und Englisch

Die Niederlage gegen Starlings Menschenform ließ einen erneuten Versuch am Bahnsteig zu. Die Niederlage gegen seine Gestalt löste den erzählten Sturz nach Calderwick aus. Auf der Buchseite stehen „Ende von Kapitel 3: Dunscar“, „Hier endet der Early-Access-Inhalt“ und der konkrete Ort zum Weiterspielen. Deutsch und Englisch waren in der Standardgröße vollständig lesbar. Nach Buchseite und Rückblick war `k4_aufstieg` aktiv. Die Untersuchung der Aufschlagstelle wechselte das HUD-Ziel auf „Telegramm an Marlowe“ bzw. „Telegram to Marlowe“.

![Deutsche Endkarte mit EA-Hinweis, Fortsetzung und Weiter-Taste](codex_JG/07-ea-ende-de.png)
![Englische Endkarte mit vollständig lesbarem Hinweis auf den Start von Kapitel 4](codex_JG/08-ea-ende-en.png)

Im englischen Bahnsteigdialog, auf Pfiffs Zettel, der EA-Karte, im Rückblick und beim ersten Kapitel-4-Ziel wurde keine fehlende Übersetzung beobachtet. Der Wörterbuchvergleich meldete für den zusammengesetzten Bahnsteig- und Zugtext zunächst Lücken. Die einzelnen Absätze beider Texte haben englische Einträge. Der gerenderte Bahnsteigdialog zeigte Englisch und hatte innerhalb der Textfläche keinen horizontalen Überlauf. Die alternative Zugfahrt nach einem Sieg über Starlings Gestalt wurde nur anhand ihrer Texte geprüft.

## Prüfweg und Laufprotokolle

| Lauf | Ergebnis | Aussage über Dunscar |
| --- | --- | --- |
| `npm run build` | Exit 0. Vite 6.4.5, 1038 Module, 1486 Bilder in acht Sammelpaketen. Warnungen zu erst zur Laufzeit aufgelösten Sprite-URLs und großen JS-Chunks. | Der gebaute Stand ließ sich in Chromium spielen. |
| `npm run spielerbot` | Exit 1. Standardziel `fall1`. Nach 13 Schritten und 453 Sekunden Abbruch bei Holt in Kettlegate. Nach „Übungskampf beginnen“ wartete der Bot 180 Sekunden auf das Verschwinden von `.ladebild.kampf`. `tools/spielerbot/spieler.mjs:106`. | Kein K3-Ergebnis aus diesem Lauf. |
| `npm run durchspiel:node` | Exit 0. Seed 1, Eisen. Alle sieben Kapitel bis Varrowmouth abgeschlossen. 149 Runden, 3420 Gesprächsknoten, 141 Karten, 1087 Entscheidungen und 479 Kämpfe in 2542 Sekunden. | K3 Dunscar und K4 Calderwick in der Erfolgskette. Sequenz 4 am Endbahnhof, Nachtzug-Ausgang „Stilllegung“. Kein Abbruch in K3. |
| `npm run durchspiel:node -- --bis kapitel3_done --log` | Exit 0. Seed 1, Eisen. „K3 Dunscar geschafft (Runde 48)“. 1796 Gesprächsknoten, 81 Karten, 616 Entscheidungen, 295 Kämpfe insgesamt. | Sequenz 4 am Endbahnhof. Die Menschenform fiel in fünf Kampfrunden. Der Bot protokollierte drei Niederlagen gegen die Gestalt in je vier Runden und erreichte trotzdem den Kapitelabschluss. |
| `node tools/durchspiel/browser.mjs --bis k3_arrived` mit lokaler Vite-URL | Exit 1. Auf `127.0.0.1:5179` lief `page.goto` am Titel nach 30 Sekunden ins Zeitlimit. Im gebauten Spiel kam der Runner mit längerer Ladefrist bis „Neues Spiel“, blieb vor Holt in `introtour` stehen. Mit übersprungener Tour lief die gleiche Wartebedingung in der freien Welt ab (Fenster `null`). `tools/durchspiel/browser.mjs:81`, `tools/durchspiel/browser.mjs:156`. | Der unveränderte Runner übergab keinen Dunscar-Stand. Diese Zeitlimits traten vor K3 auf. |
| Ergänzender Browserlauf bis `k3_arrived` | Exit 0. Eine temporäre Kopie des Runners stieg mit einem frischen Stand nach Holt ein. Der Durchspiel-Bot nahm die Dialoge in der Spieloberfläche. 35 Runden, 1092 Gesprächsknoten, 56 Karten im Spielmodell, 336 Entscheidungen, 212 simulierte Kämpfe. | K1 und K2 abgeschlossen, Ankunft am Endbahnhof mit Sequenz 5 und aktivem `k3_rache`. Kapitelstände wurden fotografiert. Kartenrundgang und zusätzliche Stichprobenkämpfe des Runners waren in diesem Anschlusslauf deaktiviert. Diesen Ankunftsstand anschließend im normalen Spiel geladen und den Pfad-Reiter geöffnet. |

**Reichweite.** Die Browserproben nutzten Zwischenstände und echte Spieloberflächen. Auf der Stadtkarte ließen sich unter anderem Speisewagen, Schwellenring, Endbahnhof und der angekündigte Kreidezirkel wählen. Die sichere Reise zum Stellwerk endete bei Gastgeberin Ada Vellacourt mit den Optionen „Die Runde eröffnen“ und „Wann trefft ihr euch?“. Der Ausgang nach Dunscar war aktiv. Für die isolierte Ein-Spur-Probe wurde Pfiffs Spur im Suchstand beibehalten, die weiteren Spuren zurückgenommen und anschließend im selben Spiel über zwei Ortskundige wieder gesammelt. Im Notizbuch zeigte der Reiter „Pfad“ die Verdauungsquellen für Eisen, darunter Kämpfe, Rituale und Zirkeltreffen. Einige Interaktionen wurden direkt am aktiven Szenenobjekt ausgelöst. Nach den Einzelproben wurde der Kampf als zusammenhängende Begegnung wiederholt. Am Bahnsteig startete die Menschenform. Der Sieg löste die Verwandlung aus, die anschließende Niederlage gegen die Gestalt den Sturz. Playwright automatisierte Angriffe und Paraden in der ersten Phase. Das Spiel bestimmte die Ausgänge und öffnete selbst Zettel, Endkarte, Rückblick und Kapitel 4. Einen durchgehenden, unassistierten Erstspielerlauf oder eine Prüfung sämtlicher Nebenwege belegt das nicht.
