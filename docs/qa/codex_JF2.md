# JF · Spielprüfung Kapitel 2 – Wexmoor

**Auf dem Weg mit Kit ist Kapitel 3 erreichbar.** Die irreführendste Stelle liegt direkt nach der Ankunft. Das Notizbuch schickt dich zum falschen Viertel und nennt eine Freischaltung, die du für den Hauptfall gar nicht brauchst. Derselbe Kartenfehler taucht vor der Abreise wieder auf.

Geprüft am 8. Dezember 2026 auf `main` bei `b3bf9048`, solo, Schwierigkeitsgrad Normal, mit deutschem und englischem Text. Die Bildlinks zeigen unveränderte Playwright-Aufnahmen bei 1280 × 720.

## Blocker

Auf der geprüften Route vom Güterbahnhof über das Leuchtfeuer und Brandt bis zum Endbahnhof Dunscar ließ sich keine dauerhafte Inhaltssackgasse bestätigen. Spielerbot und unveränderter Browser-Durchspieltest brachen bereits in Kettlegate ab. Die gesonderte Playwright-Prüfung erreichte Dunscar.

## Starke Verwirrung

### 1. Der Wegweiser zum Kahn schickt dich in die gesperrten Torfbrüche

1. Am Güterbahnhof den Steckbrief lesen. Zunder nach einem Versteck fragen, „Bring mich hin“ und „Los“ wählen.
2. Mit **J → Aufträge** „Ankunft im Moor“ ansehen. Bei 2/8 Schritten steht oben „Ein Kahn als Zuhause · Dein Unterschlupf, Die Torfbrüche (gesperrt, freischalten über Jonas Peck)“. **Auf der Karte** markiert die Torfbrüche. Wer dem Wegweiser folgt, sucht jetzt nach Jonas Peck.
3. Am Kartenausgang des Bahnhofs ist zu diesem Zeitpunkt genau ein Reiseziel verfügbar: **Torfstich am Moorrand**. Dorthin reisen und „In den Torfkahn steigen (Unterschlupf)“ benutzen. Die Ankunftsmeldung erscheint, der Auftrag steigt auf 3/8. Ein Gespräch mit Peck war dafür nicht nötig.
4. Zu Beginn von Akt IV („Wer die Wache führt“) aus dem Vergessmoor ins Notizbuch schauen oder am Güterbahnhof Marlowe um Rat bitten. Beide nennen erneut die Torfbrüche und Jonas Peck. Marlowes Telegramm führt zum selben falschen Ziel wie der Wegweiser. [Notizbuch in Akt IV](codex_JF2/10-zunder-akt-iv.png) · [Marlowes Telegramm](codex_JF2/11-marlowe-akt-iv.png)
5. Nach dem Leuchtfeuer bei Brandt mit Kit fliehen. „Bonusakte: Weiter nach Dunscar“ nennt Kits Kohlenkiste im Torfkahn. Der englische Wegweiser zeigt wieder „Your hideout, The Peat Pits“. Über den **Torfstich** war die Kiste erreichbar und die Abreise möglich.

[Auftragsziel nach Zunders Gespräch](codex_JF2/01-kahn-auftragsziel.png) · [Kartenmarkierung bei der Ankunft](codex_JF2/02-kahn-kartenmarkierung.png) · [Kartenmarkierung vor Dunscar](codex_JF2/08-dunscar-kartenmarkierung.png)

### 2. Zunder nennt für die Bürgen feste Orte, obwohl sie das Viertel wechseln

Im Torfkahn Zunder nach „Pfadgänger ohne Zirkel“ fragen. Sie nennt Mara am Torfstich und Fitz am Bahnhof als Zugang zu den Lichtlosen. Für die Salzbrüder nennt sie Tobin und Ole am Bojenhafen. Im geprüften Tagesabschnitt stand Fitz um 07:30 am **Torfstich**. Am Güterbahnhof waren nach dem ersten Gespräch mit Zunder **Mara und Tobin** ansprechbar. Wer nur an Zunders genannten Orten sucht, kann an beiden Bürgen des gewünschten Zirkels vorbeilaufen. Fitz beschreibt sogar am Torfstich noch die Güterwagen.

Zum Nachstellen am Tag die beiden Viertel vergleichen, nachdem Zunder den Torfkahn angeboten hat. Der Standort hängt vom Tagesabschnitt ab. [Zunders Auskunft](codex_JF2/03-zunder-buergen.png) · [Fitz am Torfstich](codex_JF2/04-fitz-torfstich.png)

### 3. Fitz bittet um sieben Schilling, die Antwort kostet 25

Fitz freundlich auf sein Schloss ansprechen und „Kann ich etwas für dich tun?“ wählen. Die Kaution beträgt laut Fitz 25 Schilling, 18 hat er bereits. Er bittet um den Rest. Nach „Mach ich“ gibt es als Zahlung nur die vollen 25 Schilling. Bei Annahme sank das Geld von 736 auf 711. Anschließend ließ sich „Bring mich zu den Lichtlosen“ wählen. Der Widerspruch betrifft den angekündigten und den tatsächlich verlangten Betrag. [Bitte um den Rest im englischen Dialog](codex_JF2/05-fitz-kaution.png) · [Zahlungsoption](codex_JF2/06-fitz-zahlung.png)

## Kleinigkeit

- **Deutsche Beuteüberschrift im englischen Siegfenster.** Sprache auf English stellen und das Leuchtfeuer besiegen. Zwischen dem englischen Siegtext und der Gegenstandsliste steht „BEUTE LIEGT AM BODEN“. Auch nach Ende der Übersetzung blieb die Zeile deutsch. [Siegfenster im Leuchtturm](codex_JF2/07-leuchtfeuer-beute-en.png)
- **`undefined` als Sprecher bei der Abreise.** Nach der Flucht mit Kit im Torfkahn die Kohlenkiste lesen und „Die Reise nach Dunscar“ benutzen. Über Kits Nachricht steht im englischen Dialog `undefined`. Der Kopf bleibt auch auf der nächsten Seite stehen. „Board“ brachte den Spielstand nach Dunscar. [Abreisedialog](codex_JF2/09-dunscar-dialogkopf.png)
- **Die Stadtkarte kürzt den eigentlichen Zielhinweis.** Bei 1280 × 720 in „Ankunft im Moor“ auf „Auf der Karte“ gehen. In der unteren Leiste endet die Zielbeschreibung bei „Dein…“. Die Freischaltungsangabe ist dort nicht lesbar. Im Notizbuch steht sie ausgeschrieben. Dasselbe passiert auf Englisch bei Kits Kohlenkiste. [Deutsche Kartenleiste](codex_JF2/02-kahn-kartenmarkierung.png) · [Englische Kartenleiste](codex_JF2/08-dunscar-kartenmarkierung.png)
- **Marlowe gibt derselben Person im Englischen zwei Namen.** In Akt IV am Güterbahnhof das Telegrammgerät benutzen und um Rat bitten. Im selben Absatz stehen „Tell Zunder what Lucent said“ und „talk to Tinder in the barge“. Beide Anweisungen meinen Juna Fenn im Torfkahn. [Englisches Telegramm](codex_JF2/11-marlowe-akt-iv.png)

## Was auf dem Prüfweg funktioniert hat

| Station | Beobachtung im Spiel |
| --- | --- |
| Ankunft und erster Hinweis | Die Ankunftsmeldung nennt den Zettel an der Lagerhauswand. Im Notizbuch steht „Den Steckbrief an der Wand lesen · hier“. Marlowes erstes Telegramm nennt denselben Steckbrief sowie Zunder und Druce als Gesprächspartner. Der Steckbrief ließ sich vom Ankunftspunkt mit WASD zu Fuß erreichen und mit E lesen. Das Lesen trägt eine Quelle ins Notizbuch ein. |
| Hauptfall, Akt II und III | Der Wegweiser nennt das Akademietor in der Oberstadt. Mit Akademierobe ließ sich die Akademie betreten. Im nächsten Akt nennt er Mr. Lucents Haus. Die Tür öffnete sich, der Zettel auf dem Tisch lieferte die Spur ins Moor. |
| Hauptfall, Akt IV und V | Für Zunder greift Fund 1 erneut. Marlowe nennt für die zweite Quelle das Haftregister im Wachhaus der Oberstadt. Akt V zeigt auf Bracks Inselboot am Bojenhafen. Am Boot ließ sich der Dialog zur Überfahrt öffnen. |
| Beide Zirkel | Fitz nahm die Kaution an. Bei „Bring mich zu den Lichtlosen“ wurde die Mitgliedschaft gesetzt. In einem zweiten Spielstand begegnete der Bot Ole bis zum Perlenfund nicht. Im Originalspiel am Bojenhafen mit Ole lauschen, den Auftrag annehmen, eine Schlickperle abgeben und nach den Salzbrüdern fragen. Der Bestand sank von zwei auf eine Perle, die Freundschaft und die Mitgliedschaft wurden gesetzt. |
| Leuchtturm und Abreise | Nach Keller, Winde und Abschied war das Leuchtfeuer in der Kampfszene besiegbar. Danach war Brandt ansprechbar. Beim Ende „Aufs Meer hinaus“ erschien die Bonusakte. Kits Kiste im Torfkahn schaltete die Reise frei. Nach dem Einsteigen und „Am Endbahnhof umsehen“ erschien die Kapitel-3-Einführung und die Bonusakte war erledigt. |

## Laufprotokoll und Reichweite

| Aufruf | Ergebnis |
| --- | --- |
| `npm run build` | Exit 0. Vite transformierte 1038 Module und meldete für den Build 8 min 19 s. Warnungen zu erst zur Laufzeit aufgelösten Schrift-/Bildpfaden und großen Chunks. 1486 Bilder in acht Sammelpaketen. |
| `npm run spielerbot` | Exit 1. Standardprofil `fall1`, Normal, Seed 1. Bei Schritt 13 („Übungskampf beginnen“) blieb das Kampfladebild bis zum 180-s-Timeout sichtbar. Letzter Wegweiser „Inspektorin Marlowe · hier“, Spielzeit 06:00, Tag 1. Keine Beobachtungen aus Kapitel 2. |
| `npm run durchspiel:node` | Exit 0. Seed 1, Eisen. Ausgabe „K1 Kettlegate > K2 Wexmoor > K3 Dunscar“ und weiter bis K7 Varrowmouth. Wexmoor-Ende `k2_rein`. Der Gesamtlauf meldete 145 Runden, 3401 Gesprächsknoten, 141 Karten und 464 Kämpfe in 1076 s. Kein Abbruch in Kapitel 2. |
| `node tools/durchspiel/browser.mjs --bis kapitel1_done <lokale URL>` | Erster Lauf im Vite-Entwicklungsserver: 30-s-Timeout schon beim Laden des Titels (`browser.mjs:151`). Auf der gebauten Vorschau brach der unveränderte Runner vor Holts Training ab (`browser.mjs:88`, Aufruf in Zeile 156, „Fenster: null“). Eine temporäre Kopie mit auf 180 s verlängerter Wartezeit vor dem Training erreichte denselben Zielstand in 129 s mit 408 Gesprächsknoten, 33 dargestellten Karten und Kapitelbildern. |

`npx vite --port 5179` wich wegen belegter Ports auf 5181 aus. Die interaktive Prüfung lief in Chromium mit Playwright auf der lokalen Vite-Vorschau desselben Builds (Port 5197). Von einem durch den Spielbot erreichten Kapitel-1-Ende ging es per Zug nach Wexmoor. Für die spätere Prüfung wurden Zwischenstände des Durchspielbots an den Aktwechseln und vor dem Leuchtfeuer geladen. Dialoge, Auftragsverfolgung, Karten, zugängliche Szenenobjekte, Siegfenster und Abreise wurden an der laufenden Oberfläche geprüft. Außer beim Fußwegtest am Güterbahnhof wurden Wege zu Szenenobjekten abgekürzt. So sind die beschriebenen Interaktionen belegt. Die übrigen drei Brandt-Enden und ein lückenloser Fußwegtest aller Viertel waren nicht Teil der Browserstichprobe.
