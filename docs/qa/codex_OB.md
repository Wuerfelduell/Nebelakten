# OB – Prüfung K6 + K7

**5/10.** Alle drei aktuellen Enden sind erreichbar, doch beim Laden kann die Weiterreise scheitern, der Wegweiser übergeht Pflichtentscheidungen und die Stadt zeigt teils andere Folgen als der Epilog.

**2 BLOCKER · 10 STARK · 12 KLEIN**

Stand [`d1dae277`](https://github.com/Wuerfelduell/Nebelakten/tree/d1dae2774e4b4d36c3f39f370fe55a8081e06962) · 16.12.2026. Fundstellen und Zählung berücksichtigen den neuen Stand von `main`. Ausgangsläufe auf `718b0cac`, betroffene Stellen mit `loadContent()`, Spielständen und Folgeläufen nachgeprüft. Bei zwei Varianten ist jeweils **A** empfohlen.

## BLOCKER

### B1 · Neuladen während der Zollkontrolle sperrt die Weiterreise

`src/data/packs/k6_akte/dialogues.json:1103–1120,1207–1224`, `src/ui/UiDialog.js:47`, `src/ui/Ui.js:742–746`, `src/main.js:249–252`, `src/core/Spielstaende.js:59–66`, `src/core/GameState.js:617,1156–1212`, `src/data/varrowmouth.js:387–394`.

Im Bügelraum „Weiterreise bestätigen“ → „Zur Zollkontrolle“. Bei „Tam zeigt auf den trockenen Zugang“ mindestens sechs Sekunden warten, vor „Für jetzt genug“ neu laden. Akt I läuft, `k6_arrived` ist gesetzt, die Karte bleibt `bh_buegelraum`. Der Übergang `pendingTravel` fehlt im Stand. Alle vier Stationen sind ausgeblendet und die Stadtkarte zeigt nur die eigene Stadt (`src/core/Travel.js:46–49`). Im Browser zweimal bestätigt. Zuerst mit `?varrowmouth=1&pfad=eisen` und dem Wahl-Ende, dann auf `d1dae277` mit einer Kopie von `k6_bot_solo` aus B2 im Bügelraum (Verwahrung, Testmodus aus). Die Speicherprobe scheiterte bei allen vier Enden solo und zu zweit. Der Auftrag `k7_kuestenbahn` steht schon auf `done` (`src/data/zweiterAufstieg.js:355–362`). Ein früherer Sicherungsstand kann helfen.

**Vorschlag.** Ankunft und Ortswechsel gemeinsam speichern. Beim Laden eine begonnene Fahrt aus Briarholt zum Zollhafen abschließen. Auch das Zeitfenster der Reiseszene absichern (`src/world/WorldSceneAktion.js:241–250`).

### B2 · Altstand mit abgeschlossenem K5 ohne Endmarke hat keine Abfahrt

`src/core/GameState.js:1227–1246`, `src/data/packs/k5_akte/dialogues.json:4550–4590`, `src/data/packs/k6_akte/anreise.json:23–30,54–61,85–92,116–123`, `src/data/varrowmouth.js:387–394`.

Alle 14 mitgelieferten Stände mit `kapitel6_done` unter `tests/fixtures/alte_spielstaende/` haben eine Briarholt-Endmarke und laden. Der folgende **simulierte Defekt** betrifft einen Stand mit abgeschlossenem K5 und K6. Die K5-Wahl ist gesperrt. Selbst wenn `endings.kapitel5` noch stimmt, ergänzt der Lader die Abfahrtsmarke nicht. Er trägt den Auftrag für die Küstenbahn nach (`src/core/GameState.js:1304–1305`). Ohne `kapitel5_done` kann die reguläre K5-Wahl noch offen sein.

```sh
node --input-type=module <<'JS'
import {readFileSync} from 'node:fs'
import {loadContent} from './tests/helpers.js'
import {GameState} from './src/core/GameState.js'
const c = loadContent()
const d = JSON.parse(readFileSync('tests/fixtures/alte_spielstaende/2026-12-05-4734a8c.json')).staende.k6_bot_solo
for (const test of ['original','ohne Marke','ohne beides']) {
  if (test !== 'original') d.flags = d.flags.filter(f=>f !== 'bha_end_verwahrt')
  if (test === 'ohne beides') delete d.endings.kapitel5
  const t = new GameState(c)
  console.log(test, t.load(structuredClone(d)), c.maps.bh_buegelraum.interactables
    .filter(i=>i.id?.startsWith('k6_anreise') && t.meets(i.visible_if)).length)
}
JS
```

Dreimal `true`, sichtbare Stationen **1 → 0 → 0**. **A** Endmarke aus gespeichertem Ende rekonstruieren, bei unbekanntem Ausgang neutrale Abreise anbieten. **B** Bei unbekanntem Ausgang die Entscheidung ohne erneuten Lohn nachholen lassen.

## STARK

### S1 · Silas verweist auf einen gesperrten Auftrag und zwei Bürgen widersprechen der Vorgabe

`src/data/zweiterAufstieg.js:55–64,72–78,115,131,143,151,271,341`, `src/data/packs/k4_nebenquests/dialog_zusaetze.json:2361–2372`, `src/data/nebenakteCw.js:17,93–94`, `src/core/Guide.js:386–392`.

„Fünf Gefallene“ werden verlangt. Oskar und Hanna waren laut eigener Aussage nie oben, beide zählen. Die Calderwicker Nebenakte vor Annahme der „siebten Haltestelle“ beenden. Am Gleisfuß verweist Silas weiter auf den durch `cwa_akte_fertig` gesperrten Auftrag. Der Wegweiser kann nach der Absage wieder auf Silas zeigen. **A** Fünf Leute aus Calderwick verlangen, Oskars „der Einzige“ streichen und erfüllbare Bürgschaften priorisieren. **B** Stellvertretung erklären und Silas' Auftrag offen halten.

### S2 · Die Erinnerung an den ersten Aufstieg widerspricht der Niederlage in Dunscar

`src/data/starlingBogen.js:153–159,188–199`, `src/data/heimkehr.js:94–96,363–367`, `src/data/zweiterAufstieg.js:232`, `src/data/abspann.js:60–62`.

Starlings Gestalt in K3 unterliegen, ohne erneuten Aufstieg über `auf_rueckweg`. „Er trägt dich in den Zug.“ Bei der Heimkehr am Endbahnhof steht „an dem du Starling in den Zug nach oben folgtest“. Der zweite Schaffner erinnert an das Licht „beim ersten Mal“, obwohl der erste Kampf auf dieser Route entfiel. **A** Wie im Abspann die Niederlage berücksichtigen und den Lichtvergleich nur nach erlebtem Kampf verwenden. **B** Beide Rückblicke neutral formulieren.

### S3 · Vier Pflichtentscheidungen fehlen im Wegweiser von Varrowmouth

`src/core/Guide.js:374–375`, `src/ui/UiDialog.js:68`. Die Anzeige hält am festen Ziel fest. Gesperrte Antworten verschwinden ohne Erklärung. Alle vier Schritte lassen sich nachholen.

| Nachstellbarer Stand | Was der Spieler sieht | Was tatsächlich weiterführt | Fundstellen in `src/data/packs/k6_akte/` |
|---|---|---|---|
| Fälle 21–23, Nell noch in Gefahr | Am Rumpf nur „Zurückweichen.“ | Nell retten | `quests.json:121–130`, `dialogues.json:2073–2080,2423–2443` |
| Fälle 31–34, kein Zeuge | „Den Akt gemeinsam bilanzieren“, dort nur „Noch nicht.“ | Oberstraße [23,15], Zollrat oder Hafenrat wählen | `quests.json:206–217`, `dialogues.json:608–624,2311–2359` |
| Fälle 41–43, Schlussklang offen | Am Leuchtfeuer kein Kampf | Bei Osric „Den Schlussklang vorbereiten.“ | `dialogues.json:2223–2229,2472–2478` |
| Fall 53 ohne Nells Befragung | Ziel bleibt Registerkeller | Nell bei Ebbe in den Schlickgassen fragen | `quests.json:327–336`, `dialogues.json:954–966,2097–2101` |

**A** Die fehlende Voraussetzung als nächsten Schritt verfolgen. **B** Am gesperrten Ziel eine konkrete Spur zur fehlenden Person geben.

### S4 · Nells Ja und Nein gelten gleichzeitig

`src/data/packs/k6_akte/sprecher_bindung.json:14–22`, `src/data/packs/k6_akte/dialogues.json:2097–2101,2154–2179`, `src/data/lagerfeuer.js:389–394`, `src/data/varrowmouthFinale.js:128,214,456–457`.

„Sie kann sie ändern, bis du am Pult stehst.“ Mit Nells Ja bis zu Tams Einladung lesen. Bei Ebbe zurück zu Nell → „Zur Sache“ → Osric → „Sag Nein, wenn du Nein meinst.“ Jetzt gelten `k6_lesen_ja` und `k6_nell_lehnt_ab`. Tam berichtet am Feuer von Nells Nein, der Epilog erinnert sich an ihr Ja. Die Gegenrichtung funktioniert ebenso. **A** Ab Enthüllung die Frage sperren. **B** Eine spätere Meinungsänderung als neues Gespräch getrennt festhalten.

### S5 · Nach Ismays Abgang öffnet sich die Schlusszeile wieder

`src/data/varrowmouthFinale.js:132–133,180–187,202,214,579–583`, `src/data/packs/k6_akte/platzierung.json:2571–2583,2794–2806,2817–2829`, `src/data/packs/k6_akte/dialogues.json:3068,3084`.

Direkt nach „Das Register schließt sich“ bei derselben Ebbe das Pult [40,17] öffnen. „Die Schlusszeile ist offen“ bietet nur „Noch nicht.“ Bei [24,13] steht „Harrow sieht auf deine Hände“. Bei [24,11] atmet die bereits abgereiste Harrow und die Zeile bleibt nochmals offen. **A** Pult auf Tams Kammer verweisen lassen, beide Szenen als Erinnerung kennzeichnen. **B** Alle drei Stationen mit `k6_enthuellt` ausblenden.

### S6 · Die geräumten Schlickgassen bleiben bewohnt

`src/data/varrowmouthFinale.js:57–59,294,436–438,601–607,627–629`, `src/data/varrowmouth.js:77–79,277–280,330–331`.

Tag 1 räumen, am zweiten Tag bei Ebbe hinuntersteigen. Mutter [24,7] und Nell [24,5] bleiben. Selbst nach „Die Schlickgassen sind fort, aber ihre Leute nicht“ stehen sie beim Weiterspielen dort. Bei Flut warten Menschen auf den Dächern. Nach „Würdig“ spricht Nell zusätzlich an der Leuchtbank [34,8]. **A** Einwohner und offene Aufträge nach der Räumung versetzen, Ruinen begehbar lassen, Nell jeweils nur einmal zeigen. **B** Teilräumung und spätere Rückkehr ausdrücklich erzählen.

### S7 · Osric und Pegelblatt verlängern den Stillstand auf drei Tage

`src/data/varrowmouthFinale.js:113–115,130,224–228,464`, `src/data/zeitungEcho.js:214–215,227`.

An Tag 1 steigt die Flut, an Tag 2 verschieben sich Straßen mit den Gezeiten. Erst am dritten Abend bleiben die Uhren stehen. Nach dem Sieg erinnert sich Osric an drei Tage stillstehender Uhren. Das Pegelblatt schreibt „Drei Tage standen Ebbe und Flut still“. **A** Beide Rückblicke auf die Duellstunde beziehen. **B** Einen örtlich begrenzten Stillstand ab Tag 1 etablieren.

### S8 · Die geretteten Wracks wandern im nächsten Absatz

`src/data/varrowmouthFinale.js:69–70,226,275–276`. Tag 2 als zweite Handlung die Namen rekonstruieren. „Das Wrackfeld bleibt, wo es ist.“ Direkt danach schlafen. „Das Wrackfeld ist ein Stück näher an die Stadt gerückt.“ **A** Bei `k6_v_wracks` den Abendtext ändern. **B** Nur namenlose Trümmer wandern lassen.

### S9 · Ein späterer Mitspieler schreibt den Abspann um

`src/ui/Ui.js:993–1004`, `src/ui/AbspannUi.js:28–31`, `src/core/Abspann.js:16,54–66`, `src/data/abspann.js:30–31,115`.

„Der Letzte von uns“ solo erreichen → Weiterspielen → Spieler 2 hinzufügen → Fortschritt → Abspann ansehen. Aus „allein“ wird „zu zweit auf den Stufen“ und „Ihr seid zu zweit losgegangen“. Nach dem Entfernen steht wieder „allein“ da. **A** Schlussbesetzung festhalten, gemeinsamen Start nur bei gemeinsamem Beginn behaupten. **B** Die Wiederholung rückblickend neutral formulieren.

### S10 · Fünf Gezeitenartikel belasten das Inventar dauerhaft ohne erkennbaren Nutzen

`src/data/varrowmouth.js:87–100,397–400`, `src/data/packs/k6_orte/items.json:18–56`, `src/core/GameState.js:881–890,922–924,938–940`, `src/world/VarrowmouthLife.js:141–149`.

Zweimal in der Zollkantine den Gezeitenkalender kaufen. Trotz „Zeigt den nächsten Wechsel und sichere Ankunftswege“ erhält man zwei Schlüsselgegenstände ohne entsprechende Anzeige. Die 30-Sekunden-Warnung kommt auch ohne Pegelglocke. Ebenso wiederholt kaufbar und nicht ablegbar sind Salzlaterne, Lotsenmarke und Schlicksohlen.

```sh
node --input-type=module -e "import {ankunft} from './tools/vm/durchspiel.mjs';const s=ankunft(),i='vmi_gezeitenkalender';s.money=1000;s.buy('vm_kantine',i);s.buy('vm_kantine',i);console.log(s.itemCount(i),s.itemWeight(i),s.canStore(i),s.canDrop(i),s.sellPrice(i))"
```

Ergebnis `2 0.1 false false null`. **A** Bis zur Umsetzung aus dem Angebot nehmen und Rückgabe zulassen. **B** Funktionen umsetzen und Kauf je Gegenstand begrenzen.

## KLEIN

| ID und Befund | Fundstelle und Beleg | Vorschlag |
|---|---|---|
| L1 · Fallbuch zu früh geschrieben | `src/data/starlingBogen.js:228`, `src/data/zweiterAufstieg.js:258–259,308–310,357`. Nachts siegen, sofort hinunterfahren und Vera fragen. Aus „morgen früh“ ist bereits „Gefallen heute früh“ geworden. | **A** Beide Aussagen zeitneutral halten. **B** Vor dem nächsten Morgen einen vorläufigen Eintrag zeigen. |
| L2 · Zeitung vor Abfahrt | `src/data/zeitungEcho.js:181–182`, `src/core/CombatRunde.js:164`, `src/data/zweiterAufstieg.js:296–300`. P1 gewinnt, P2 liegt. „Der zweite Zug ist abgefahren“, obwohl er noch gesperrt ist. | **A** Erst bei `k6_oben` melden. **B** Nur die Annahme des Bürgscheins melden. |
| L3 · Kernzutat und Formel 3 | `src/ui/UiRitual.js:49`, `src/data/pfadviertel.js:25,36,108–109,130–134`. „Die Kernzutat 3 gibt es nur hier“ beim Oberhaupt. Im geladenen Inhalt hat auch `o3_laterne_g1` 1 % Chance auf `sq_zutat_laterne_3`. Der Gildenkrämer verkauft beide Formeln für je 30.000. | Garantierte und seltene Bezugsquelle unterscheiden, Krämer im Pfad-Tab nennen. |
| L4 · Abend vor Mittag | `src/data/varrowmouthFinale.js:66–67,240,259–263`. „Gefährdete Einwohner retten“ zuerst wählen. „Abends sind die Häuser leer“ → „Der Tag ist halb vorbei.“ | **A** Dauer neutral halten. **B** Zwei Fassungen nach Tageshälfte. |
| L5 · Versteckte Route erhält Rückmeldung | `src/data/varrowmouthFinale.js:367–372`, `src/core/CombatRunde.js:14–18`, `src/world/CombatSceneAblauf.js:347,359–363`. Nur auf der gewaltlosen Romanzenroute reagieren Runde 2 und 3 mit „Du hebst sie nicht“ und „Wehr dich“. Kein ausdrücklicher Lösungstipp, aber eine indirekte Bestätigung. | **A** Neutrale Rufe unabhängig vom Verhalten. **B** Beide Rufe entfernen. |
| L6 · Der Name im Schlick | `src/data/zeitungEcho.js:221`, `src/data/varrowmouthFinale.js:478,544`. Nach „Würdig“ ein Name, „den die Flut nicht wegwischt“. Bei Nell und im Epilog nimmt die Flut ihn mit. | **A** Im Blatt „den jede Ebbe wiederbringt“. **B** Die Pressemeldung als unbestätigt markieren. |
| L7 · Nell wiederholt die erste Reaktion | `src/data/varrowmouthFinale.js:528–531`, `src/core/GameState.js:565–566`, `src/ui/UiDialog.js:41–44`. Nach gemeinsamem Vorlesen und „Würdig“ Nell zweimal an der Leuchtbank ansprechen. Die passende Lesevariante verdrängt jedes Mal „Nell sitzt noch auf der Stufe“. | Lesevarianten auf den Erstkontakt begrenzen. |
| L8 · Englischer Aufstieg mischt Sprachen | `src/core/Pathways.js:902,906`, `src/core/SeqHoch.js:223`, `src/core/I18n.js:304–311,319`, `src/i18n/en/hoch_aufstieg.json:263,304`. EN, Laterne 2 trinken → „You are now Sequence 2: Rußhorizont. Man nennt diese Stufe Engel.“ Beim Faden „Out of the mist steps der Grenzwächter des Fadens“. | Namen, Artikel und Rangtext vor dem Einsetzen getrennt übersetzen. |
| L9 · Ritualfortschritt bleibt deutsch | `src/core/SeqHoch.js:65,109,184–186`, `src/ui/UiRitual.js:34`. EN, Laterne 3 → Weltwandel für 2 → Geistsicht nach zehn Sekunden ausschalten. „Weiter: Acht okkulte Dreiergruppen …“ und „○ 600 Sekunden Geistsicht in Monstergebieten (10/600 s, steht gerade still)“ bleiben im Spielwörterbuch unaufgelöst. | Folgeauftrag, Zähler und Pausenzusatz getrennt übersetzen. |
| L10 · Kapitelkarte springt zurück ins Duell | `src/data/varrowmouthFinale.js:387–417`, `src/ui/Ui.js:714–727,1011–1029`. Im Browser erschien „Ismay fällt nicht wie Starling“ als Schlussbild und nach elf Epilogen erneut als Kapiteltext. Bei allen drei Enden ist `text === chapter.text`. | **A** Die Kapitelkarte als Rückblick kennzeichnen. **B** Dort die Perspektive der Stadt nach dem Duell wählen. |
| L11 · Zielpfeil für die Heiligen | `src/data/zweiterAufstieg.js:248,334,346`, `src/core/Guide.js:374–375,455–456`, `src/world/WorldSceneAufbau.js:493–496`. Mit Sequenz 3 in der zweiten Himmelsstadt den ersten Heiligen besiegen. Vor und nach `won_hs2_heiliger_laterne` nennt `aktuellesZiel` dieselbe Kampf-ID `hs2_heiliger_laterne`. Der Pfeil sucht einen Interaktionspunkt, der Streuner heißt `hs2_hoefe_1`. | Beim nächsten offenen Heiligen die Position des Streuners verwenden. |
| L12 · Ortsname doppelt im Wegweiser | `src/data/varrowmouthFinale.js:649–651`, `src/ui/UiHud.js:78–82,93`. Tag 3 abschließen, außerhalb der Leuchtbank auf das Ziel achten. Im Registerkeller steht „Leuchtbank · Leuchtbank“. | „Ismay am alten Leuchtfeuer“ als Zielname vor den Ort setzen. |

## Werkzeugläufe

Die Browser-Durchspiele verwenden den Build `718b0cac`. Wo zwei Ergebnisse stehen, ist das zweite die Nachprüfung auf `d1dae277`.

| Befehl | Ergebnis |
|---|---|
| `npm ci && npm test` | 27 Pakete installiert. 2.689/2.692, danach 2.696/2.699 bestanden. Je Exit 0, 0 fehlgeschlagen, 1 übersprungen und 2 TODO. |
| `node tools/sackgassen.mjs` | 163/174 Orte, 303/324 Aufträge, danach 305/326. Beide Male 0 hängende Schritte. Sechs Enden statisch nicht erreicht, siehe Punkt 5. |
| `node tools/verweise.mjs` | Beide Male 0 kaputte Verweise, 26 Datenvorräte übersprungen. |
| `node tools/vm/durchspiel.mjs` | Beide Male 4/4 OK. König und Ismay solo/Koop, 405/408 Knoten, 11/12 Epiloge. Der Bot setzt die Niederlage direkt (`tools/vm/durchspiel.mjs:41`). |
| `npm run durchspiel:node -- --seeds 1,2 --pfad eisen,kessel --bis kapitel7_done` | Beide Male 4/4 bis zum Königsende. Eisen 221/145, dann 145/145 Runden. Kessel 217/217, dann 153/149. Bei Kessel 1 jeweils automatischer Aufstieg auf Sequenz 1 nach Niederlage gegen Starling. |
| `npm run build` | Beide Builds erfolgreich mit 606 Modulen und 1.981 Bildern in acht Paketen (`GOMAXPROCS=2 GOMEMLIMIT=512MiB NODE_OPTIONS=--max-old-space-size=2560`). Erster Versuch auf dem Ausgangsstand abgebrochen (137). Warnungen zu CSS-Bildpfaden und großen Chunks. |
| `node tools/durchspiel/browser.mjs --seed 2 --pfad laterne --bis kapitel7_done --en` | Renderer nach 131 Karten bei `bh_kesselgrund__warm` abgebrochen. Mit `--ohne-karten` bis König, 149 Runden, acht Kampfszenen, 3.384 Gesprächsknoten, 0 gemeldete EN-Lücken, 0 Browserfehler. Siehe L8/L9. |
| `node tools/durchspiel/browser.mjs --seed 3 --pfad schluessel --koop --bis kapitel7_done` | Renderer am Altmarkt abgebrochen. Mit `--ohne-karten` Königsende nach 221 Runden, 3.563 Knoten, 534 Kämpfe. Exit 1 wegen sechs Browserfehlern, siehe Punkt 8. |
| `npm run durchspiel:node -- --seeds 3 --pfad schluessel --koop --bis kapitel7_done` | Gegenprobe auf `d1dae277` mit P2 bis König. 149 Runden, 3.497 Gesprächsknoten, 511 Kämpfe. |
| `npm run speichertest -- --bis kapitel7_done` | Eisen, Seed 1, zweimal König. Erst 145 Runden mit 48 Ladungen, danach 149 mit 49. Je 0 Speicherfunde. |

Chromium 158 im Canvas-Modus. Zusätzliche lokale URL zum unveränderten Build, weil die Vite-Vorschau an der Abfrage der Netzwerkschnittstellen scheiterte. Frühere Versuche brachen am Titel, vor dem Training und am Altmarkt ab. Die Renderer-Abbrüche (`Target crashed`, `tools/durchspiel/browser.mjs:104,219`) lieferten keinen Nachweis für einen K6-/K7-Spielfehler. `--ohne-karten` überspringt den zusätzlichen Aufbau jeder besuchten Karte. Der Node-Bot wechselt selbst Karten und erhöht die Sequenz (`tools/durchspiel/bot.mjs:506–540`).

## Geprüft, kein Fehler

### 1 · Briarholt → Calderwick

Wahl, Winter, Verwahrung und schmerzloser Ausgang schließen jeweils die Akte. Danach führen Sammler und Ventil in der Verteilanlage zum zweiten Zug. Jeder abgeschlossene Weg liefert seine eigene Abschiedszeile und Frost reagiert passend (`src/data/briarholtStory.js:151–165,180–182`, `src/data/zweiterAufstieg.js:278–283,327–331`, `src/data/lagerfeuer.js:350–368`). Das Gleis in K4 startet K6 nicht mehr vorzeitig. Bei der Ankunft übernimmt `k5_kur` den Wegweiser (`src/data/briarholtStory.js:174`, `src/data/zweiterAufstieg.js:292,331`).

### 2 · Bürgen, zweiter Zug und Thron

In 40/40 Zustandsproben mit regulären K4-Nachweisen genügten Oskar, Arvo, Mira, Dora und Berta ohne Geld. Geprüft wurden fünf Nebenaktenstände × vier K5-Enden × Tag/Nacht. Sequenz 3 und 2 verweisen im Wegweiser auf den Pfad-Tab, sofern der jeweilige Schritt ansteht. Die Schwellen dämpfen den Schaden pro Spieler. Sie sperren den Kampfbeginn nicht (`src/core/Guide.js:589–592`, `src/core/CombatGegner.js:33–36`). Nach den fünf Siegen und dem Fahrplan führt der Wegweiser zum Nachhall (`hk_kg_revier`), ab Sequenz 2 zu Starling und zum Thron (`src/data/zweiterAufstieg.js:346–352`). Siehe S1, S2 und L1–L3, L11.

### 3 · Thron → Varrowmouth

Nach regulärem Laden genau eine Abfahrt je Briarholt-Ende, vor Bestätigung „Noch nicht“. Nach vollzogenem Wechsel Zollhafen, Akt I aktiv. Die Szenen `thron` und `k6k7` unterscheiden Rückkehr und Überfahrt, inklusive passender K5-Zeilen und Koop-Bank (`src/data/zwischenszenen.js:170–206`). Bei allen vier Ausgängen führt der neue Auftrag vom Thron zu Vera und dann in Frosts Bügelraum. Die Szene auf der Rückfahrt nennt jetzt Vera. Der Ladeweg ergänzt den Auftrag auch rückwirkend (`src/data/zweiterAufstieg.js:264,308–310,355–362`, `src/core/GameState.js:1304–1305`). Unterbrechung und Altstand siehe B1/B2.

### 4 · Tam, Gezeiten, Pegelrat und drei Tage

Tam öffnet den Weg am Drehkreuz. Akt I und Ebbe öffnen das Wrackfeld. Der Weg zur Leuchtbank öffnet nach Akt III, zum Grenzzaun nach IV, zum Registerkeller nach IV bei Ebbe (`src/data/varrowmouth.js:122–129,291–296`). Bei Flut führen Wrackfeld und Schlickgassen ins Stegviertel, der Registerkeller in die Oberstraße. Uhrprobe bei 359,9 und 719,9 Sekunden, jeweils 0,2 Sekunden weiter. Im regulären Kampf pausiert die Welt. Ein erzwungener Wechsel bei Wrackmutter und beiden Harrow-Phasen ergab `fled`, keinen Sieg und bei erneuter Ebbe wieder den Kampf (`src/data/varrowmouth.js:23–28,277–288`, `src/world/WorldScene.js:358–360`, `src/world/WorldSceneAktion.js:207–216`, `src/core/CombatRunde.js:49–51`).

48 weitere Durchläufe mit `durchspiel({start, koop})` aus `tools/vm/durchspiel.mjs:204–239`. Auf den acht VM-Karten die Besuchsreihenfolge von Stationen und NPCs im Speicher mit Fisher-Yates und `seeded(1…48)` variiert. Schlüssel 1, gerade Seeds mit P2 Eisen 1. 48 verschiedene Reihenfolgen der Fallabschlüsse, alle bis zum Ende ohne hängenden Hauptauftrag.

Ohne vorab bereitgestellte Boote ergab die Verzweigungsprüfung der drei Tage 7.833 Zustände und 2.514 Abschlüsse mit genau sechs Handlungen. Wiedereinstieg nach jeder Handlung über `pick(start)` und `meets` berücksichtigt (`src/data/varrowmouthFinale.js:245–287`). Das deckt die Tageswahl ab. Die Reihenfolgen innerhalb der fünf Akte wurden stichprobenartig kombiniert. Nach Bilanz V → Vorlesen → Tag 3 zeigen Wegweiser und Hinweis jetzt jeweils auf Registerkeller → Stegviertel → Leuchtbank (`src/data/varrowmouthFinale.js:645–657`). Siehe S3–S8 und S10.

### 5 · Alle Enden, Epiloge und Abspann

| Ende in `endings.kapitel6` | Nachweis |
|---|---|
| `k6_ende_koenig` | Sieg im Duell, „Der Letzte von uns“. |
| `k6_ende_ismay` | Tatsächliche Niederlage mit Sequenz 2 und verfehlter Abwehr, Ismay nimmt Starlings Rest. |
| `k6_ende_wuerdig` | Solo und Koop mit Laterne 1, Seed 1. An jedem Tag erst eine Stadtaktion (Räumen, Nell, Tam), dann Ismay treffen und jeweils die zweite Antwort wählen. Mit Romanze drei Runden „Zug aussetzen“, kein Schaden an Ismay, keine Parade, kein Ausweichen. Ohne Romanze entfiel das Sonderende. Auch eine Abwehr allein durch P2 verhinderte es. Auch in der Browser-Kampfszene auf `d1dae277` mit vorbereiteten Romanzenständen bestätigt. Dreimal „Zug aussetzen“ je Spieler, solo 95 LP übrig, im Koop P1 176 LP, `k7_schlusszeile` abgeschlossen (`src/ui/UiKampf.js:369–372`). Siehe L5. |
| `k6_ende_schliessen`, `k6_ende_verbrennen`, `k6_ende_uebergeben`, `k6_ende_teilen` | Simulierte Altstände mit Endmarken über `setEnding → serialize → load`. Titel, Tafeln und 10/10/10/12 Epiloge in den geprüften Ständen erhalten. Bei Schließen las P2, bei Teilen blieben beide Wachen. Drei unveränderte Altstände vom 29.11. mit Schließen lieferten je zehn Epiloge und sieben Tafeln. |

Die drei aktuellen Einträge in `VM_FINALE_ENDEN` stehen in `src/data/varrowmouthFinale.js:405–418,640`. Die vier alten Optionen sind im neuen Spiel durch Vorlesen ersetzt. Die beiden vom statischen Prüfer verfehlten aktuellen Enden entstehen im Kampf (`src/data/varrowmouth.js:420`, `src/data/varrowmouthFinale.js:367–377,578`, `src/core/CombatRunde.js:48,163–164`). In 3.584 synthetischen Tafelkombinationen stimmten die Endtitel für K1, K2, Nachtzug, Briarholt und Varrowmouth. Calderwick hat eine gemeinsame Rückschau (`src/core/Abspann.js:53–68`). Das prüft die Auswahl der Tafeln, ihre Aussagen siehe S6–S9 und L6/L7/L10.

### 6 · Personen, Orte und Chronologie

16 Varianten der Starling-Texte geprüft (vier K1-Ausgänge × Sequenz 1/2 × normaler Kampf/Fahrschein). Wiedererkennung und die Gestalt nach dem Fahrschein passen. Beide Siege öffnen den Thron. Vera und Zeitung melden seinen Tod nach der Ankunft. Ismay trägt als Erzengel Sequenz 1 die Krone. Starlings Fall vor 41 Jahren und Ismays Verschwinden vor 40 Jahren sind verschiedene Ereignisse (`src/data/starlingBogen.js:218–252`, `src/data/zweiterAufstieg.js:308–310`, `src/data/zeitungEcho.js:184–186`, `src/data/varrowmouthFinale.js:171–173,202,356–357`). Die beiden Platzierungen von Vera in der Gepäckhalle werden auf eine sichtbare Figur begrenzt (`src/world/WorldSceneAufbau.js:252–254,292`, `src/world/WorldSceneSicht.js:44–54`). Abweichende Rückblicke siehe S2, S7 und L1.

### 7 · Deutsch und Englisch

In den geprüften Spieleransprachen kein unbeabsichtigtes Siezen, kein belegter Wechsel von Pathwalker/Path zu Beyonder/Pathway. Geprüft mit geladenem Inhalt und Wörterbuch, darunter 105 Epilogeinträge, 34 Gezeitentexte und 840 Abspannvarianten mit zwei Spielern. Die Laufzeitprobe über zehn Pfade und Sequenz 3/2/1 fand trotz vorhandener Einzelschlüssel die Mischtexte L8/L9.

### 8 · Speichern, lokaler Koop und Browser

Das Laden gelang an den regulären Kapitelgrenzen und auf der Leuchtbank direkt vor und nach dem Duell. Im Koop behielt P2 Pfad und Sequenz. Beim Schaffner blieb nach Sieg mit liegendem P2 nur die Tür aktiv. Nach Laden und erneutem Sieg mit stehendem P2 öffnete sich der Zug. Bei Sequenz 3/4 betrug der Schadensfaktor 1/0,08 (`src/core/GameState.js:512–517`, `src/core/CombatRunde.js:164`). Siehe B1/B2, S9, L2.

**Grenze des Koop-Laufs.** Bei der Motte im Sonntagsglas (K5) lief nach 180 s noch ein Kampf. Beide Spieler wichen im Bild aus. Das Werkzeug schließt bei Zeitüberschreitung trotzdem die Oberfläche. Danach meldete `combatMenu` beim Rundenwechsel „Cannot set properties of null (setting 'innerHTML')“ für `.cb-text`. Es folgten zwei gescheiterte Kartenaufbauten (`bh_buegelraum`, `vm_leuchtbank`) und zwei 60-s-Wartefehler (Motte, Zollgeist). Beide Bilder zeigten den Fehlerdialog. Keine Zuordnung zu Ehrfurcht. Kein entsprechender Absturz bei normaler Bedienung belegt. Der Test sollte bei noch aktivem Kampf kontrolliert stoppen (`tools/durchspiel/browser.mjs:90–95,242–246`, `src/ui/Ui.js:683–696`, `src/ui/UiKampf.js:377`).

Gezielte Browserprobe auf beiden Builds mit einem vorbereiteten Duellstand auf der Leuchtbank. Für die Bedienprobe den Siegeffekt `ismay_koenigin.on_win` direkt ausgelöst. Schlussbild → elf Epiloge → Kapitelkarte → Rückblick → sieben Tafeln → Credits per Klick weiter → Hauptmenü → „Weiterspielen nach dem Ende“. Leuchtbank frei spielbar, `abspann_gesehen` und Königsende erhalten. Keine Seitenfehler oder lokalen HTTP-Fehler (`src/ui/Ui.js:710–734`, `src/ui/AbspannUi.js:28–37,55–62,72–81`, `src/main.js:311–328`). Sieg, Niederlage und „Würdig“ separat mit der Kampflogik in Node geprüft.

### 9 · Grafik und Stationen ohne eigenes Bild

Auf `d1dae277` alle 18 Kartenansichten im Browser aufgebaut, ohne Seiten- oder lokale HTTP-Fehler. Geprüft mit `karteZeigen` aus `tools/durchspiel/browser.mjs:103–126` am vorbereiteten Duellstand. Kronenarchiv, Gepäckhalle (eine aktive Vera), Gleisfuß, Bügelraum, zweite Himmelsstadt, alle acht VM-Gebiete bei Ebbe und die fünf begehbaren bei Flut. Zur Zielanzeige siehe L12.

Keine eindeutig fremde Leihgrafik oder Code-Silhouette in den geprüften Stichproben. Geprüft wurden Zuordnungen, PNGs und Motive für neun Bürgen, `k6_schaffner2` am Kronenarchiv, 14 Streuner in `hs_himmelsstadt2`, Starling, Thron, Reise, Ismay und die drei Schlussbilder. Alle 124 Pfade der Manifeste für Varrowmouth 3, Einwohner und Kulissen waren vorhanden. Ergänzend 12 Gegner-/Elite- und acht Bossphasenblätter sowie elf Tageskulissen geprüft (`src/data/skriptSheets.js:11`, `src/data/vmBlaetter.js:6–7`, `src/data/vmTage.js:21–32`, `src/data/zwischenszenen.js:173–193`).

Folgende Dialoge haben im geladenen Inhalt kein eigenes Szenenbild. Diese Textstationen zeigen keinen belegten Ladefehler (`src/data/packs/k6_akte/dialogues.json:2920–3110`, `src/data/varrowmouthFinale.js:269,632–636`, `src/ui/UiDialog.js:96`).

| Ort | ID |
|---|---|
| Zollhafen | `k6_szene_ankunft` |
| Stegviertel, Tams Kammer | `k6_szene_wartungsgang`, `k6_szene_nach_der_wahl`, `k6_v_treffen3` |
| Schlickgassen | `k6_szene_portion` |
| Wrackfeld | `k6_szene_kielraum` |
| Oberstraße | `k6_szene_sieben_stuehle`, `k6_szene_zeugenwahl` |
| Leuchtbank | `k6_szene_glockenseil`, `k6_szene_mensch_im_rad` |
| Grenzzaun | `k6_szene_zollzaun` |
| Registerkeller | `k6_szene_erster_widerstand`, `k6_szene_stille_zeile` |
