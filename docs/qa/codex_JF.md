# Prüfbericht JF – Kapitel 2 in Wexmoor

**Stand** `e78e3f9ec` · 8. Dezember 2026 · Einzelspieler, Normal, Pfad Eisen, Startwert 1. Geprüfter Ausgang bei Brandt war die Festnahme.

**Ergebnis.** Wexmoor und die Weiterfahrt nach Dunscar sind auf dieser Route abschließbar. Am ehesten verlieren neue Spieler den Faden, wenn sie Zunder zum ersten Mal folgen und wenn sie nach der Zugfahrt aussteigen. Im ersten Fall bestätigen sich zwei falsche Wegweiser gegenseitig. Im zweiten fehlt das nächste Hauptziel ganz.

## Blocker

Auf der geprüften Route ließ sich keine dauerhafte Sackgasse reproduzieren. Der Node-Durchlauf erreichte Kapitel 3 und anschließend Kapitel 7. Im Browser ließen sich die irreführend beschrifteten Wege tatsächlich nehmen. Die Grenzen des Browserdurchlaufs stehen unter „Prüfläufe“.

## Starke Verwirrung

### 1. Zunder nennt den Torfstich. Karte und Marlowe schicken dich in die gesperrten Torfbrüche.

Am Güterbahnhof den Steckbrief lesen. Zunder fragen „Wo kann ich mich verstecken?“ und „Bring mich hin“ wählen. Zunder beschreibt den Kahn im **Torfstich**. Auf der Stadtkarte trägt ausgerechnet **Die Torfbrüche (gesperrt)** die Zielmarkierung. Am Telegrammschalter nennt Marlowe Jonas Peck als Voraussetzung. Wer ihrem Rat folgt, sucht jetzt eine weitere Person.

Der bereits offene Kartenpunkt **Torfstich am Moorrand** funktioniert. „Langsam und sicher“ wählen und dort in den Torfkahn steigen. Die Begrüßung „Ein Kahn als Zuhause“ erscheint ohne Gespräch mit Peck. Der falsche Bezirk erscheint auch in Akt IV wieder, wenn Zunder im Kahn wartet. Die Bezirkswahl nimmt den ersten Reiseort mit einer Türverbindung zum Ziel. `src/core/Guide.js:112`, `src/data/wexmoor.json:3272`. [Stadtkarte mit Zielmarke](codex_JF/01-stadtkarte.png) · [Marlowes Antwort](codex_JF/01-marlowe.png)

### 2. Der Güterbahnhof wird als gesperrt gemeldet, obwohl man sofort hinfahren kann.

Nach den Gegenprüfungen im Auftrag „Der Kleister war noch warm“ im Kahn den Auftrag verfolgen. Im englischen Notizbuch steht beim Güterbahnhof „locked, opens up as the cases progress“. Auch die Reisekarte zeigt den Sperrvermerk. Am Torfstich auf der Karte „Freight Yard & Lock Quarter“ wählen. „Slow and safe“ lässt sich bestätigen und bringt den Spieler direkt an den Güterbahnhof.

Die Sperrprüfung nimmt den ersten Reiseeintrag für `wx_bahnhof`. Das ist der einmalige Zug **aus Kettlegate**. Für Reisen **innerhalb Wexmoors** existiert ein zweiter Eintrag, der mit der Ankunft freigeschaltet wird. `src/core/Guide.js:147`, `src/data/wexmoor.json:1651`, `src/data/wexmoor.json:1665`. [Sperrvermerk im Notizbuch](codex_JF/02-auftragsliste.png) · [Anwählbare Fahrt zum Bahnhof](codex_JF/02-bahnhof.png)

### 3. Mara sagt „Ich bürge für dich“, aber die Einladung fehlt.

Mara Docht mit „Wer hat dir erlaubt, hier Licht zu machen?“ begrüßen, nach Arbeit fragen und **zwei** Phiolen Fremdlicht abgeben. In der geprüften Abendstunde stand sie im Alten Pfahldorf. Mara übergibt die Belohnung und verspricht die Bürgschaft. Nach „Danke“ lässt sie nur noch über Pfad, Zutaten, Geschenke oder Verrat sprechen. Die Lichtlosen erscheinen dadurch noch nicht auf der Stadtkarte.

Mit dieser Begrüßung steigt das Vertrauen bei der Lieferung von −1 auf +1. Erst bei +3 erscheint „Bring mich zu den Lichtlosen“. Nach dieser Antwort wurden das offene Treffen im HUD und der Kartenpunkt sichtbar. Wer der Zusage bei +1 glaubt, sucht einen Zugang, den das Spiel noch nicht anbietet. `src/data/wexmoor.json:14394`, `src/data/wexmoor.json:14520`. [Zusage und Vertrauensstand](codex_JF/03-zusage.png) · [Antworten nach „Danke“](codex_JF/03-nach-danke.png)

### 4. In Dunscar endet der alte Auftrag vor dem Ausstieg. Der neue beginnt nur an einer unmarkierten Stelle.

Nach Brandts Festnahme im Kahn „Marlowes Bahnhofstelegramm“ lesen, „Die Reise nach Dunscar“ öffnen und einsteigen. Im Zug den Bergmann fragen, dann aussteigen. Im Prüflauf folgte eine Begegnung mit Garrick Holm. Nach „Weitergehen“ stand die Figur am Endbahnhof. Die Bonusakte war erledigt, es gab keinen aktiven Hauptauftrag, keinen Zielpfeil und noch keinen Hinweis auf Pfiffs Speisewagen.

Vom Ausstieg einige Schritte **schräg nach rechts unten** durch die Halle gehen. Erst dann öffnet sich „Kapitel 3: Rache an Starling“ und das Spiel nennt Pfiff und den Schwellenring. Der Ausstieg liegt auf Kachel (6, 4), die aktive Lesestelle auf (10, 13). Ihr Auslöser hat 40 Pixel Reichweite und keine Markierung. Die Bewegungstasten lösten die Tafel im Test ohne weitere Eingabe aus. `src/data/packs/k3_orte/maps.json:37`, `src/data/packs/k3_akte/platzierung.json:347`. [Am Ausstieg ohne Hauptziel](codex_JF/04-ausstieg.png) · [Kapitelstart nach dem Fußweg](codex_JF/04-kapitelstart.png)

## Kleinigkeit

### 5. „2× Phiole Fremdlicht“ lässt sich mit einer einzigen Phiole abgeben.

Maras Auftrag wie in Fund 3 annehmen, diesmal mit genau **einer** Phiole. Die Antwort „Hier, 2× Phiole Fremdlicht“ ist anwählbar. Mara quittiert die Lieferung und der Bestand bleibt bei eins. Nach der schroffen Begrüßung war dieselbe Abgabe erneut möglich. Mit zwei Phiolen sank der Bestand wie erwartet auf null. Die Dialogbedingung prüft den Besitz, beim Abziehen werden zwei verlangt. `src/data/wexmoor.json:14331`, `src/core/GameState.js:398`, `src/core/GameState.js:793`. [Anwählbare Abgabe im Ein-Phiole-Test](codex_JF/05-abgabe.png)

### 6. Die sichere Kutschfahrt wechselt mitten im englischen Fenster ins Deutsche.

Sprache auf English stellen und auf der Wexmoorer Karte den Torfstich oder Güterbahnhof wählen. Unter „Slow and safe“ steht etwa „+25 Leben · +25 Nerven · Journal“. Nach dem Klick erscheint „On the way: read journal“. Der ganze Satz über die Kutsche und das Aufschlagen des Journals bleibt deutsch. Auftragszeile und Weiter-Schaltfläche sind englisch. `src/ui/UiReise.js:287`, `src/ui/UiReise.js:311`. [Werte in der Reiseauswahl](codex_JF/02-bahnhof.png) · [Deutscher Absatz im englischen Journal](codex_JF/06-kutschfahrt.png)

### 7. Der lange Zieltext wird im HUD und im Kartenfuß abgeschnitten.

Nach Zunders Wegbeschreibung die Karte öffnen wie in Fund 1. Im HUD endet der Zieltext mit Auslassungspunkten. Auch im Kartenfuß fehlt das Ende mit dem Sperrgrund und der Bedienhilfe. Bei 1280 × 720 hatte der Kartenfuß 815 CSS-Pixel für 1237 Pixel Inhalt, bei 960 × 540 waren es 611 für 928. Beide Ansichten verwenden eine Ellipse. Marlowes Telegramm zeigt den ganzen Sperrgrund. `src/ui/UiReise.js:64`, `src/style.css:425`, `src/style.css:752`. [Kartenfuß bei 960 × 540](codex_JF/07-kartenfuss.png)

### 8. Bei der Abreise heißt der Sprecher „undefined“.

Nach der Festnahme im Torfkahn erst das Telegramm lesen, dann daneben „Die Reise nach Dunscar“ öffnen. Über dem Telegrammtext steht wörtlich „undefined“. Der Eintrag bleibt auch über Hales Abschied und dem Gespräch mit dem Bergmann stehen. Die Antworten und die Weiterfahrt funktionieren. Die Reisestelle definiert einen Prompt, der Dialogaufruf verwendet ihren fehlenden Titel als Namen. `src/data/packs/k3_akte/platzierung.json:176`, `src/world/WorldSceneAktion.js:87`. [Sprecherfeld beim Öffnen der Reise](codex_JF/08-fahrt.png)

## Prüfläufe und Abdeckung

| Lauf | Beobachtetes Ergebnis |
| --- | --- |
| `npm run build` | Exit 0. Vite meldete 1038 transformierte Module und 2 min 42 s für den Build. Danach 1486 Bilder in acht Sammelpaketen. Warnungen zu zur Laufzeit aufgelösten Assetpfaden und großen Chunks. |
| `npm run spielerbot` | Exit 0. „Fall 1 abgeschlossen nach 214 Schritten“, 774 s Laufzeit. Holt im ersten Versuch besiegt. Das Standardziel `fall1` beendet die Messung in Kettlegate. |
| `npm run durchspiel:node` | Exit 0. Startwert 1, Eisen, K1 bis K7, 149 Runden, 3404 Gesprächsknoten, 141 Karten und 486 Kämpfe in 2471 s. Wexmoorer Ende `k2_rein`. |
| `npm run durchspiel:node -- --bis kapitel2_done` | Exit 0. „K1 Kettlegate > K2 Wexmoor“, 34 Runden, 1088 Knoten, 55 Karten, 333 Entscheidungen und 209 Kämpfe in 258 s. Zahlen kumuliert ab Spielstart. |
| `node tools/durchspiel/browser.mjs --bis k2_arrived http://localhost:5179/` | Lokaler Vite-Server auf Port 5179. Abbruch schon am Titel bei `page.goto: Timeout 30000ms exceeded`. Auf der lokalen Build-Vorschau (5181) lief die Titelfrist von 90 s ab. Mit verlängerter Ladefrist kam der Lauf bis „Kampfbilder werden geladen“. Auch mit 240 s Wartezeit vor dem Training brach er dort ab. [Abbruch beim Laden des Trainings](codex_JF/lauf-training.png) |

**Wiederaufnahme am Kapitelanfang.** In einem ergänzenden Playwright-Lauf startete der originale Durchspiel-Bot mit seinem Dialogadapter direkt am Teststand nach Holts Training. Ohne weitere Kapitelvorwahl erreichte er in zehn Bot-Runden `k2_arrived` am Güterbahnhof. Der Bot meldete keine fehlenden Inhalte, Textfehler oder Abstürze. Der Übergabestand ließ sich in der Weltszene öffnen. [Güterbahnhof aus dem Browser-Botstand](codex_JF/lauf-wexmoor.png)

**Playwright-Stichprobe.** Chromium, 1280 × 720, zusätzlich 960 × 540. Für wiederholbare Prüfungen wurden regulär erspielte Node-Zwischenstände an den Aktgrenzen geladen. Einzelne Türen, Funde und Personen wurden über die Interaktionsroutine der laufenden Weltszene angesprochen. Kartenreisen, Antworten und Notizbuch wurden in der Spieloberfläche bedient. Für Maras Mengenvergleich wurde nur der Phiolenbestand im Teststand auf eins bzw. zwei gesetzt.

| Abschnitt | Im Spiel beobachtet |
| --- | --- |
| Ankunft und Akt I | Der Steckbrief gab „Gesucht in Wexmoor“. Zunder reagierte darauf. Der Torfstich war erreichbar, der Kahn zeigte die Begrüßung. Der Telegrammschalter beantwortete die Nachfrage auf Deutsch und Englisch. |
| Hauptfall, Akte II–IV | Die Auftragsliste wechselte zu Akademie, Lucents Haus und Zunder. Das Akademietor und Lucents Haustür führten in die Innenräume. Archiv, Spiegel und Haftregister gaben „Exmatrikuliert“, „Kein Spiegelbild“ und „Übergeben an das Lichtamt“. Das Haftregister bestätigte die zweite Quelle. |
| Akt V und Brandt | Das Notizbuch nennt Bracks Boot, Polizeikontrolle, Wetterfenster, Keller, Luke, Zunder und Leuchtfeuer. Nach dem Leuchtfeuer war Brandt ansprechbar. Die Festnahme mit Ratsbuch startete `wx_brandt_rein` in der Kampfszene. Der Browser-Kampfbot verlor und wachte mit erneutem Ziel „Ilse Brandt“ im Kahn auf. Der Node-Lauf gewann. Für die Weiterfahrt wurde dessen Siegstand geladen. |
| Übergang und Sprache | Vom Telegramm bis zum Endbahnhof wurden die Reisewahlen im Browser bestätigt. Der Fußweg löste `k3_arrived` und den neuen Hauptauftrag aus. In der englischen Stichprobe waren Marlowes Rat und die geprüften Hauptaufträge übersetzt. Die Sprachlücke auf der Kutschfahrt und die abgeschnittene Kartenzeile sind oben bebildert. |

Die Browserprobe deckt die Festnahme, ausgewählte Hinweise und Maras Einladung ab. Ein durchgehender Sieg ohne Zwischenstände, alle Brandt-Enden und sämtliche Tageszeiten der Einzelgänger sind damit nicht belegt.
