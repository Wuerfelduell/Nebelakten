# OA – Prüfung K4 + K5

**5/10.** Der Sturz führt verständlich nach Calderwick und alle vier Klinikenden sind lösbar, aber wer dem Zielmarker folgt, landet mehrfach am falschen Ort, und mehrere Nebenaufträge bleiben trotz richtiger Lösung hängen.

Stand `main` · `d1dae277` · 16.12.2026. **3 BLOCKER · 10 STARK · 15 KLEIN.** Gezählt wird je nummeriertem Befund. Alle drei Blocker betreffen Nebenwege. Auf dem Hauptweg haben S1–S5 Vorrang.

## Befunde nach Schwere

Die Kurzpfade `data/`, `core/`, `world/`, `ui/` und `i18n/` beginnen in `src/`. Die Paketordner `k4_…/` und `k5_…/` beginnen in `src/data/packs/`. Koordinaten sind Kacheln ab null.

### BLOCKER

**B1 · „Die Stadt ohne Unterschrift“ stoppt im Archivsaal.** Akt II und danach „Der namenlose Direktor“ abschließen. Auf (6,12) bleibt `cwa_31_station` vor „Der Versuchskeller“ (`cwa_32_station`), ebenso alle vier Belegpaare bei y=7. Ohne `cwa_32_geschlossen` nimmt Klammer Akt III nicht ab. Auch 41/43/44 teilen sich dort den Platz, 53/54 in der Druckkammer. Stationen und Belege einzeln platzieren. `k4_akte/platzierung.json:1216–1230,1351–1365,2585–2599,2732–2749`, `k4_akte/dialogues.json:621–625`, `k4_akte/dialog_zusaetze.json:31–38`.

**B2 · Die sechs Verstecke lassen sich nicht abrechnen.** Am Gleisfuß den Aushang lesen, sechs Truhen öffnen und zurückkehren. Bei (16,20) gewinnt weiterhin „Aushang lesen“ vor „Den Trägern Bescheid geben“. Der Abschluss und 15.000 Schilling bleiben hinter dem Aushang. Bei vollständigem Fund den Aushang durch die Abgabe ersetzen. `data/calderwickErkunden.js:95–103,112–115`, `world/WorldSceneAktion.js:183–188`.

**B3 · In zehn von zwölf Briarholter Nebenaufträgen ist ein Pflichtfund verdeckt.** Bei Felix „Der Koffer ohne Einweisung“ annehmen. In der Kutschenhalle (3,3) öffnet sich „Nicht entlassen“ statt „Doppelter Gepäckschein“. Ohne den ersten Beleg scheitert der geforderte Schluss. Die Konflikte bestehen auch in den warmen Varianten. Freie Kacheln vergeben und die Auswahl mit aktiven Aufträgen prüfen. `k5_nebenquests/dialog_zusaetze.json:43–81`, `k5_nebenquests/case.json:248–255,274–364,378–403`, `k5_akte/platzierung.json:9–63,100–119,233–252,839`, `k5_orte/maps.json:1271,9105`.

| Betroffene Aufträge (jeweils `bhn_`) | Beispiel für den verdeckten Fund | `k5_nebenquests/platzierung.json` |
|---|---|---|
| gepaeckschein, kurkonzert, namensheft, waermeschwarz | Kutschenhalle, Pavillon, Speisesaal, Kesselgrund jeweils (3,3) | 14, 494, 254, 194 |
| umgedrehte_schilder, frachtbelege, wurzelzeichnungen | Aktenraum, Labor, Verkaufshalle und Mutterhaus jeweils (3,3) | 164, 344, 374, 404 |
| schraubenschluessel, elsbeth, wintervorrat | Kesselgrund (4,3), Speisesaal (4,3), Stillenhäuser (6,3) | 434, 644, 674 |

**Warum die Durchspiele das übersehen.** Bei gleicher Entfernung und Reichweite gewinnt das erste aktive Objekt. Tastatur, P2 und Touch wählen so denselben Eintrag (`world/WorldSceneAufbau.js:184–189,233`, `world/WorldSceneSpieler.js:230–238`, `world/WorldSceneAktion.js:39–42`, `world/TapMove.js:63–71`). Der Bot arbeitet die Liste direkt ab (`tools/durchspiel/bot.mjs:471–479`). Die Reihenfolge im geladenen Inhalt lässt sich im Repo so prüfen.

```sh
node --input-type=module <<'JS'
import {loadContent} from './tests/helpers.js'
const c = loadContent()
for (const [m,t] of [['cw_archivsaal','6,12'],['cw_gleisfuss','16,20'],['bh_kutschenhalle','3,3']])
  console.log(m,c.maps[m].interactables.filter(i=>String(i.tile)===t).map(i=>i.id))
JS
```

### STARK

**S1 · Die Stadtkarte schickt dich im Kreis zu Vera.** Nach Klammer zur Setzergasse gehen, auf der Stadtkarte „Ziel“ wählen. Die Alte Setzerei führt zurück zur Setzergasse, dort zeigt die Karte wieder auf die Alte Setzerei. Ausweg über Gleisfuß → Gepäckhalle. Auch Archivsaal und Druckkammer erhalten den falschen Bezirk. Nur Wege berücksichtigen, die ab dem Zielbezirk ohne weitere Stadtkarte auskommen. `core/Guide.js:85–127`, `ui/UiReise.js:36–46`, `k4_orte/maps.json:184–193,789–804,4989–4996`.

**S2 · Frost bleibt Ziel, wenn er nichts voranbringen kann.** Nach der Ankunft mit Frost in den Bügelraum gehen. „Geh mit Frost den Akten von Briarholt nach, bis du Orla gefunden hast“ zeigt dort auf Frost. Seine erste Bilanz erfordert aber vier abgeschlossene Fährten. Erst manuelles Verfolgen von „Warme Fenster“ führt zur Kutschenhalle. Nach Akt III das Rohr lesen, dann weist auch „Entscheide, was aus der Klinik wird“ zu früh auf Frost. A (empfohlen) den offenen Akt bis zur Bilanz verfolgen. B Frost jeweils auf die erste offene Spur verweisen lassen. `data/briarholtStory.js:174–180`, `core/Guide.js:398–405,581–583`, `k5_akte/dialog_zusaetze.json:5–15,57–67`.

**S3 · Die Einzelaufträge bleiben nach Bilanz V beim falschen Ziel.** In Briarholt Akt V verfolgen und die vier Fährten mit Frost besprechen. „Mit Frost den nächsten Schritt bestätigen“ bleibt stehen, obwohl jetzt die Verteilanlage (5,3) dran ist. Der Kapitelauftrag zeigt korrekt dorthin. Analog bleibt hinter B1 nach Klammers Bilanz Klammer markiert, statt der Hauptpresse in der Druckkammer (9,12). Nach der Bilanz das Ziel beider Einzelaufträge umstellen. `k5_akte/quests.json:353–362`, `k5_akte/dialog_zusaetze.json:57–67,192–196`, `k5_akte/platzierung.json:1013–1027`, `k4_akte/quests.json:377–386`, `k4_akte/dialog_zusaetze.json:233–239`, `k4_akte/platzierung.json:3130–3148`.

**S4 · Im warmen Zielraum weist der Pfeil hinaus.** Akt II verfolgen, im Bügelraum das Palmhaus wärmen, hineingehen. `bha_21_station` ist vor Ort, die Zielkarte gilt als gesperrt und der nächste Schritt ist `bho_kaltes_palmhaus_aussen_glasgaerten`. Ebenso beim Sammler und beim Abdrehen im warmen Verteiler. Vor Bezirks- und Wegsuche mit `variantOf` die aktuelle Fassung wählen. `core/GameState.js:1148–1152`, `core/Guide.js:292–299,374–375`, `world/WorldSceneAufbau.js:486–492`, `k5_akte/quests.json:89–90,128–129`, `data/briarholtStory.js:181–182`.

**S5 · Zwei Fährten verschweigen den nächsten Handgriff.** Nach Lesen und Verknüpfen bleibt „Der sichere Rücklauf“ im Kesselgrund ohne Abschluss, bis am Hofventil der Behälter bestätigt ist. Bei „Die Aussaatleitung“ steht schon vor der Reparatur „Der reparierte Reservebogen hält seinen Druck.“ Erst Reserve wärmen und bei Frost reparieren öffnet den Schluss. A (empfohlen) beide Handgriffe als Zwischenziele nennen und Text nach Zustand wählen. B die gesperrte Antwort samt Grund sichtbar lassen und den Prüftext neutral halten. `k5_akte/dialogues.json:376–385,1543–1546,1584–1596,2280–2317`, `k5_akte/dialog_zusaetze.json:91–98,253–258`, `ui/UiDialog.js:68`.

**S6 · Der Kampfeinstieg wiederholt Phase 1.** Beim Glasgärtner zweimal „Den Weg im Kampf sichern.“ wählen und gewinnen. Trotz „Du sicherst die Proben“ ist allein Phase 1 erledigt. Erst im warmen Raum am zweiten Zugang die Folgephase abschließen, dann am ersten „Nach dem Sieg die Proben sichern.“ wählen. Auch Atemkessel und Mutterwurzel trennen Orts- und Aktenabschluss. A (empfohlen) zum nächsten Abschnitt führen und beide Abschlüsse synchronisieren. B den zweiten Zugang erklären und die Erfolgsmeldung verschieben. `k5_akte/dialogues.json:2043–2050,2070–2083,2106–2114,2169–2176`, `k5_akte/boss_texte.json:4,14,24`, `data/packs/vorrat_gegner/bosses.json:206,263,320`, `k5_orte/dialogues.json:1196–1220,1677,2148`.

**S7 · Ida ist zugleich gerettet und verschwunden.** Erst die Kiste öffnen, dann Hesk fragen. Er sagt, die Kiste stehe noch in der Sortiergrube. Bei Noel „Wo ist Ida?“ → „Ich finde sie. Noch einmal.“ → „Ida ist frei.“ wählen. Trotz `cwa_ida_fort` zahlt er 3.000 Schilling. A (empfohlen) Hesk und Noel nach Idas Aufenthaltsort antworten lassen. B den zweiten Verlust erst beim nächsten Besuch nach dem Dank auslösen. `data/calderwickStory.js:148–161,278,288–293`, `data/calderwickAkte.js:88–90,105–106`.

**S8 · Auf dem verlassenen Kahn spricht Zunder.** Nach „Hinaus aufs Moor“ mit Sequenz 3 heimkehren. Im Kahn steht „Seit du mit Kit und Zunder ins Moor geflohen bist, hat ihn niemand betreten.“ Daneben begrüßt dich Zunder mit „Na, Gesuchter?“. A die Figur bis zur Rückkehr ausblenden. B (empfohlen) den Nachhall an ihre Anwesenheit anpassen, damit ihre Gespräche erhalten bleiben. `data/heimkehr.js:72–75`, `data/wexmoor.json:4039–4053,11524–11547,13511–13518`.

**S9 · Rechts im geteilten Bild zählt P2 doppelt.** Teststart `?aufstieg=calderwick&koop=1&pfad=eisen&pfad2=laterne`, beide auf 0 % Verdauung setzen, getrennt in die eigenen Viertel gehen. Nach einem Sieg rechts über `o3_laterne_vize` bekommt P2 zweimal 2,1 und zweimal 3 sowie einmal 5,5 Prozentpunkte. Nach Laden stehen P1/P2 bei 0/15,7 %. Gegenprobe links mit `o3_eisen_vize` ergibt 10,3/5,1 %. Rechts erscheint „Verband an Spieler 1 gegeben.“ Die Bestände bleiben 8/2. Bei Sequenz 3/4 übersieht die rechte Heimkehrprüfung P1. Gemeinsame Aktionen am echten Gruppenstand je Spieler einmal ausführen. `core/Split.js:116–132`, `core/Party.js:117–144,179–195`, `core/CombatRunde.js:178–182`, `core/Pathways.js:681–683`, `core/Heimkehr.js:15–19`.

<details>
<summary>S9 mit einem vorgegebenen Sieg nachstellen</summary>

```sh
node --input-type=module <<'JS'
import {loadContent} from './tests/helpers.js'
import {GameState} from './src/core/GameState.js'
import {Combat} from './src/core/Combat.js'
import {p2View} from './src/core/Split.js'
import {teststartAusUrl} from './src/core/Teststart.js'
const c = loadContent(), s = new GameState(c)
teststartAusUrl(s,{hostname:'localhost',search:'?aufstieg=calderwick&koop=1&pfad=eisen&pfad2=laterne'})
s.pathway.digestion = s.p2.pathway.digestion = 0
s.splitBetreten(2,'o3_laterne','default')
s.splitTick()
s.map = 'o3_eisen'
s.on('digest',e=>console.log(e.player,e.kind,e.delta))
const k = new Combat(p2View(s),'o3_laterne_vize')
k.outcome = 'won'
k.finish({noLoot:true})
const neu = new GameState(c)
neu.load(JSON.parse(JSON.stringify(s.serialize())))
console.log(neu.pathway.digestion,neu.p2.pathway.digestion)
JS
```

</details>

**S10 · Frost widerspricht dem Wahl-Ende.** „Jeder behält die Wahl“ wählen und im Bügelraum schlafen. Endkarte und Kurblatt versprechen „ohne neue Entnahmen“. Frost berichtet „Sie fragen jetzt, bevor sie einen Tag nehmen.“ A (empfohlen) Frost von der Rückgabe vorhandener Reste erzählen lassen. B Einwilligung in neue Entnahmen im ganzen Ende vorsehen. `k5_akte/case.json:1105–1108`, `k5_akte/zeitung.json:10`, `data/lagerfeuer.js:350–351`.

### KLEIN

| Nr. und Befund | Beleg und Fundstelle | Vorschlag |
|---|---|---|
| L1 · Die Rückfahrt fehlt in der Ortsliste | Vor der Abfahrt zeigt das Notizbuch „Linie nach Briarholt“. Nach dem Besuch bei Frost zurück nach Calderwick fahren. Die Liste prüft weiter das ausgeblendete `k4s_linie`, obwohl `k5s_linie_runter` am selben Gleis aktiv ist. `data/aufstiegHinweise.js:164,169–171`, `data/briarholtStory.js:139–141`, `ui/UiNotizbuchReiter.js:456–460,507`. | Die jeweils sichtbare Linien-ID verwenden. |
| L2 · Pendelzug vor der Heimkehr | Schon mit Sequenz 4 bringt der Pendelzug am Gleisfuß dich nach Dunscar und zurück. Im Lexikon steht „sobald jemand Sequenz 3 erreicht hat“. Der Lastenzug für alte Stände ist separat. `data/aufstieg.js:316–317,339–344`, `core/Travel.js:38`, `data/lexikon.js:135–136`, `data/aufstiegHinweise.js:135`. | A (empfohlen) regulären Pendelzug und Brauhinweis an Heimkehr koppeln. B Ausnahme für Dunscar ausdrücklich erklären. |
| L3 · Falsche Erinnerung an Starling | Nach Niederlage „Er trägt dich in den Zug“, bei Heimkehr „an dem du Starling in den Zug nach oben folgtest“. Auch „zum ersten Mal vom Alten gehört“ stimmt nach dem früheren Gespräch mit den Ortskundigen nicht zwingend. `data/starlingBogen.js:157`, `data/heimkehr.js:95,104`, `data/dunscarOrtskundige.js:78,96`. | A beide Erinnerungen neutral halten. B (empfohlen) den Zugtext nach Ausgang verzweigen und „zum ersten Mal“ streichen. |
| L4 · Ruths Wegbeschreibung ist einmalig | „Kannst du gestrichene Seiten lesen?“ anklicken. Mit 0–2 Seiten fehlt diese Antwort beim zweiten Besuch. Das Ziel bleibt Ruth, auch wenn etwa nur das Blatt im Nullfundament fehlt. `data/calderwickStory.js:165–170,229,295–301,342`, `core/Guide.js:374–375,454`. | A Ortsliste wiederholen. B (empfohlen) zum nächsten ausstehenden Blatt führen. |
| L5 · Pritch im falschen Bezirk | Nach Brotdose, Rückkaufeintrag und Renas Nachricht zeigt der letzte Schritt auf `cw_pritch` in der Setzergasse. Beide Platzierungen liegen am Quittungsmarkt. `k4_nebenquests/quests.json:114–123`, `k4_orte/platzierung.json:68–77`, `k4_akte/platzierung.json:3196–3205`. | Zielkarte auf `cw_quittungsmarkt` setzen. |
| L6 · Wetherbys alte Antworten | Niederlage als Heiliger führt zu „Wiedervorlage, wenn du ein Heiliger bist.“ Nach Amtsübernahme (Testzustand hinter B1) stehen „Der Direktor nicht“ und „Du trägst jetzt meinen Titel“ nebeneinander. `data/calderwickStory.js:59,180`, `data/calderwickAkte.js:44,131–133`, `k4_akte/case.json:964–969`. | A zeitlose Niederlage und alte Antwort ausblenden. B (empfohlen) je eine Variante für Heilige und Ex-Direktor. |
| L7 · Anzeiger meldet falschen Stand | Alle vier Kopfgeldziele besiegen, vor der Abrechnung Zeitung lesen. „Alle vier Kopfgelder … sind ausgezahlt.“ Nach Wetherby fährt die Linie angeblich ohne Kisten, bei Abfahrt sitzt du auf einer. `data/zeitungEcho.js:174–179`, `data/calderwickStory.js:195–200,314–316,327`, `data/zwischenszenen.js:164`. | A (empfohlen) Siege und leere Kisten melden. B auf vier Zahlungsflags warten und einen späteren Leerzug benennen. |
| L8 · Zwei Einstiege bei Frost | „Folge dem Heizer Frost am Kutschenhof“. Der ansprechbare Frost (9,5) bietet die Kesselfrage, erst der Heizer am Dampfrohr (4,3) startet Akt I. `data/briarholtStory.js:124,177`, `k5_orte/maps.json:359–369`, `k5_akte/platzierung.json:773–790`, `k5_akte/dialogues.json:3715–3725`. | A (empfohlen) beide zur Ankunft führen lassen. B im Ziel das Dampfrohr nennen. |
| L9 · Frost dankt für eine unterlassene Frage | „Über das Bild deines Bruders sprechen.“ → „Dann heute nicht.“ Am Feuer folgt „Du hast nicht nach dem Bild gefragt. Danke.“ `k5_akte/dialog_zusaetze.json:70–76,203–220`, `data/lagerfeuer.js:332–334`. | A (empfohlen) „Du hast nicht nachgebohrt.“ B Dank nur bei gänzlich ausgelassener Frage. |
| L10 · Die kalte Leitung ist wieder warm | Sammler besiegen, Ventil schließen, altes Rohr erneut lesen. „Es ist warm wie ein Körper.“ `done_flag` unterbindet nur die erneute Wirkung. `data/briarholtStory.js:36,148–156`, `world/WorldSceneAktion.js:183–187`. | A (empfohlen) nach dem Abdrehen kalte Variante zeigen. B alten Lesepunkt ausblenden. |
| L11 · Personen gleichzeitig an zwei Orten | Nach dem Ankunftsgespräch steht Felix am Kutschenhof (10,5) und in der Kutschenhalle (4,3). Greavesend steht vor Abschluss von Akt II an der Winterpromenade (11,5) und im Labor (7,3), nach Akt IV in Verteilanlage und Labor. `k5_akte/platzierung.json:1104–1128`, `k5_orte/maps.json:372–384,2531–2544,7118–7128,10406–10419,11580–11590`. | A (empfohlen) beide Zusatzplätze an die Zeiten im Ortsplan koppeln. B Dialoge ortsunabhängig an einem festen Platz bündeln. |
| L12 · „Morgen“ am Prüfstein | Versuch bei Spielsekunde 1. Nach den Tageswechseln bei 600 und 1.200 Sekunden noch 20 bzw. 10 Minuten gesperrt. Zum Schluss „in etwa 1 Minuten“. `core/VerdauProbe.js:34,40,47,99`, `core/Clock.js:4,10,24`, `core/Seq4.js:153–157`. | Restzeit statt „Morgen“ anzeigen, Singular ergänzen. |
| L13 · Sechs Quellenbezeichnungen ohne EN-Eintrag | Im englischen Notizbuch „Abgeklebte Fenster“ öffnen. `__i18nLookup('Warenbahn-Abzweig:')` ergibt `null`. Ebenso Pfandhaus-Lesepult, Villa-Lesepult, Archiv-Wartungsklappe, Wartungsgang-Ablage und Nullfundament-Eingang. `k4_akte/case.json:233,263,407,461,533,587`, `ui/UiNotizbuchReiter.js:331`, `core/I18n.js:415–420`. | Die sechs Quellennamen aufnehmen und die Ausgabe samt Doppelpunkt testen. |
| L14 · Ritualfortschritt teils Deutsch | Laterne → Sequenz 3, nach acht Siegen Geistsicht aus. `__i18nLookup('○ 180 Sekunden Geistsicht in Monstergebieten (0/180 s, steht gerade still)')` ergibt `null`. Bei „25 Proben ohne Fehler. Weiter: Fünfzehn Dreiergruppen in Folge, jede in höchstens vier Runden besiegt.“ wird nur das Ende zu „defeated.“. `data/seqHoch.js:86`, `core/SeqHoch.js:65,109–110,283,329`, `ui/UiRitual.js:34`, `core/I18n.js:304–311`, `i18n/en/hoch_aufstieg.json:298`. | Statuszusätze und Folgeschritte einzeln übersetzen, die Vorlage für „besiegt“ auf Namen eingrenzen. |
| L15 · Fremde Figuren unter den Gläubigen | Bei den Gläubigen können in allen zehn Vierteln bekannte Figuren aus anderen Orten auftauchen. Im Browser waren alle zehn geladen. IDs und Orte in Abschnitt 9. `data/pfadviertelLeben.js:85–373,525`, `world/DunscarPassanten.js:259–263,292,300`. | Für die Gläubigen die vorhandenen `npc_pvp_glaeubig_*` und Calderwicker Passanten verwenden. |

## Werkzeugläufe

Der Bot spricht Objekte direkt an, setzt Sequenz und Verdauung und schaltet Ventile per Effekt (`tools/durchspiel/bot.mjs:419–428,471–479,554–560`). Für Bedienbarkeit und Reihenfolge habe ich deshalb zusätzlich die Auswahl in der laufenden Weltszene sowie die Bedingungen im fertig aufgebauten Spielstand geprüft. Fehlstellen habe ich anhand der IDs und Texte in `src/data`, `src/core` und `src/i18n/en` gegengeprüft.

| Befehl | Ergebnis |
|---|---|
| `npm ci && npm test` | 27 Pakete installiert. Erster Lauf beim Versuch einer externen Verbindung gestoppt. Vollständiger Offline-Lauf mit gesperrten Verbindungen und `taskset -c 0-2` auf `718b0cac` erfolgreich. 2.692 Tests, 2.689 bestanden, 0 fehlgeschlagen, 1 übersprungen, 2 TODO. |
| `node tools/sackgassen.mjs` | Orte erreichbar 163/174, Aufträge startbar 305/326, hängende Schritte 0. Die 21 nicht gestarteten Aufträge sind allein kein Fehlerbeleg. |
| `node tools/verweise.mjs` | Kaputte Verweise 0, übersprungene Datenvorräte 26. |
| `npm run durchspiel:node -- --seeds 1,2 --pfad eisen,kessel --bis kapitel5_done` | 4× OK über K4 und K5. Eisen 121/123 Runden, Kessel 128/127. Auf `718b0cac` meldeten beide Kesselläufe noch K3 → K5 ohne K4. |
| `npm run build` | Erfolgreich in 45,29 s, 1.981 Bilder in 8 Paketen. Warnungen zu CSS-Bildpfaden und großen Paketen. Zwei frühere Läufe endeten mit 137. Erfolgreich mit `GOMAXPROCS=1 GOMEMLIMIT=430MiB NODE_OPTIONS="--max-old-space-size=3000 --max-semi-space-size=8" taskset -c 6-8 npm run build`. |
| `node tools/durchspiel/browser.mjs --seed 2 --pfad laterne --bis kapitel5_done --en` | Bestanden, `bha_schmerzlos`, 124 Runden, 133 Karten, 2.992 Gesprächsknoten. Keine Browserfehler, 0 EN-Lücken in den gelesenen Dialogabsätzen. Nach zwei Starttimeouts wurde nur die Wartezeit vor dem Training in einer externen Kopie von 30 auf 150 s erhöht. |
| `node tools/durchspiel/browser.mjs --seed 3 --pfad schluessel --koop --bis kapitel5_done` | `kapitel5_done` erreicht, `bha_wahl`, 124 Runden, 133 Karten, 479 Kämpfe. Exit 1 wegen des Zusatzkampfs in K5. Keine Seiten-, Konsolen- oder lokalen HTTP-Fehler, keine Abstürze. |
| `npm run speichertest -- --bis kapitel5_done` | OK, Eisen 1, 128 Runden, 377 Kämpfe. „Gespeichert und neu geladen: 42×, Speicherfunde: 0“. Auf `718b0cac` nach Exit 137 ebenfalls erfolgreich (41×, 0). |

Beide Browserdurchspiele liefen auf `718b0cac` mit Chromium 158 und gesperrten externen Diensten. Den Befehlen war die lokale Vite-URL `http://127.0.0.1:4318/` bzw. `http://127.0.0.1:4319/` angehängt. Auf `d1dae277` habe ich die K4/K5-Zustandsprüfungen, die Node-Läufe, den Build sowie gezielte Browserproben zu Bedienung, EN und Grafik wiederholt. Kein Spielerbot.

**Koop-Timeout.** Nach 180 s bei `bn_die_motte_im_sonntagsglas` zeigte das Abbruchbild P1 k. o. und P2 im Angriffsfenster. Der Kampf war gestartet. Die Wartezeit auf das Kampfende lief ab (`tools/durchspiel/browser.mjs:92–95,238–244`). Das belegt weder einen Absturz noch eine sofortige Auflösung durch Ehrfurcht. In einer separaten Chromium-Probe auf `d1dae277` im kalten Palmhaus (Schlüssel/Eisen, je Sequenz 4, anderer Teststand) endete derselbe Kampf nach 23 Aktionen regulär mit einer Niederlage. Der Timeout bleibt im Laufprotokoll, ohne Wertung als Spielfehler.

## Geprüft, kein Fehler


### 1. K3 → K4 und erster Schritt

160/160 Kombinationen aus vier K1-Ausgängen, vier K2-Enden, fünf Nachtzugständen (einschließlich offen) und Sieg/Niederlage gegen Starlings Gestalt bestanden die Zustandsprüfung. Der Menschenkampf ist wiederholbar. Beim Sieg über die Gestalt gibt es Fahrschein und Schaffner, bei Niederlage trägt Starling dich. Rückbezüge auf K1, Hale und Moor, Pfiffs Zettel und der Brief aus Dunscar passen. Nach der Karte ist das erste Ziel sichtbar. Vom Gleisfuß (2,24) geht es zur Aufschlagstelle (2,22), zum Telegramm (5,21) und zu Klammer. `data/starlingBogen.js:69–95,152–157,189–201`, `data/aufstieg.js:50–65,324–327,498–505`, `core/GameState.js:720–748`. Bei sofortiger Ansprache sagt Hesk jetzt „heute früh“ (`data/calderwickStory.js:111`).

### 2. Calderwick bis Wetherby

Von 13 Schritten haben zwölf ein Objektziel. Nach der Bleibe folgen Vera → Hesk → Ida → Ruth (Alte Setzerei, Sortiergrube, Nullfundament) → Klammer → Sequenz 3 → Wandinschrift → oberes Gleis → Wetherby → Linie. Das Ziel nennt Sequenz 3 (Heiliger). Im Notizbuch stehen Zutaten, Brauort und Ritual. Für Wetherbys Kampf zählt die gebundene Akte. Die Wegweisung bleibt an den in S1 und L4 beschriebenen Stellen unzuverlässig. `data/aufstieg.js:324–327,486–488`, `data/calderwickStory.js:176–189,333–346`, `data/aufstiegHinweise.js:111–144`.

### 3. Stadt ohne Unterschrift und Pfadviertel

Mit direkter Anwahl der Dialoge hinter B1 ließen sich alle vier Aktenenden vor und nach Wetherbys Sieg auslösen (8/8). Sie schließen die Nebenakte separat ab. Der Hauptweg braucht keinen Aktenabschluss. Zu den Gesprächsfolgen siehe S7 und L6. Alle zehn eigenen Viertel boten auf Sequenz 4 Zugang zu Krämer, Ritualformel und Prüfstein. Auf Sequenz 3 entfällt der Prüfstein. `data/pfadviertel.js:107–117,147`, `data/verdauProbe.js:70–73`.

### 4. Linie und Anreise nach Briarholt

Am Kronenarchiv prüft die erste Abfahrt `won_k4s_wetherby` und das noch offene `k4s_linie`. Die Sequenz ist dafür unerheblich (Gegenprobe 5/4/3/2). Die Fahrt setzt `kapitel4_done`, `bha_reise_frei`, `k4s_linie` und startet `k5_kur`. Noel reagiert beim Abschied auf Idas Verbleib. Abend, Nachtfahrt und Morgen am Kutschenhof passen. Nach Frost ist die Rückfahrt möglich. Für alle zehn Pfade auf Sequenz 4, 3 und 2 brachte ein als gewonnen gesetzter Kampf gegen `bn_die_motte_im_sonntagsglas` im kalten Palmhaus positive Verdauung (30/30). Ein Stillstand aus diesem Grund war nicht reproduzierbar. `data/calderwickStory.js:325–328`, `data/zwischenszenen.js:151–165`, `data/briarholtStory.js:128–141`, `core/CombatRunde.js:174–183`. Auch nach Lesen des oberen Gleises führt der Kapitelwechsel jetzt zu Frost. Der Brief im Speisewagen ist vor K4-Abschluss gesperrt (`data/zweiterAufstieg.js:292`, `data/calderwickAkte.js:143–146`).

### 5. Briarholt, Enden und Nachspiel

192/192 Zustandsläufe führten zum gewählten Ende. Je Lauf galt dieselbe der 24 Reihenfolgen der vier Fährten in allen fünf Akten, jeweils mit Rohrlektüre nach Akt III oder nach der Schlusswahl und allen vier Enden. Geprüft wurden zugängliche Dialoge, Belegpaare, Verhöre, Patienten, friedliche Bosslösungen, Ventile und die fünf Bilanzen im Bügelraum. Die 125 untersuchten Ventilstellungen ließen die Karten vor und nach Öffnung der Wurzelkammer verbunden (250/250). Das deckt nicht jede mögliche Kombination zwischen den Akten ab.

| Ende | Bestätigtes Ergebnis |
|---|---|
| `bha_wahl` | Kapitelkarte, Beginn des Epilogs und Kurblatt stimmen überein. Abweichung am Feuer siehe S10. |
| `bha_winter` | Stilllegung und kalte Klinik passen auch zu Frosts Reaktion. |
| `bha_verwahrt` | Bei fehlender Kühlung lässt sich diese noch nach Bilanz V über Ventil und Frost nachholen. |
| `bha_schmerzlos` | Orlas Abwesenheit und Schlussreaktion passen zur Entscheidung. |

Erst Klinikentscheidung **und** Rohrlektüre schalten den Sammler frei. Zusätzlich alle vier Endstände geladen, den Sammler jeweils mit Eisen auf Sequenz 2 im Kampfsystem besiegt und die Leitung abgedreht. Danach war `k5_kur` abgeschlossen und `k6_aufstieg2` aktiv. `kapitel5_done` allein testet dieses Nachspiel nicht. `data/briarholtStory.js:148–156,177–182`, `data/lagerfeuer.js:350–354`. Wegweiser und Kampfvarianten siehe S3–S6.

### 6. Personen, Orte und Zeit

Starlings 41 Jahre stimmen mit Ruths Eintrag und Wetherbys Wartezeit überein (`data/starlingBogen.js:75`, `data/calderwickStory.js:58,171`). Nach dem Lichtmeister-Ende liegt auf Zunders Platz der Zettel. Die Abweichungen betreffen insbesondere das Moor-Ende, Ida und die Heimkehr (S7, S8, L2–L3, L6–L7, L11). Die zehn Engel an der Schwelle sind erzählerisch Sequenz 2 (`data/seq1Beyonder.js:68`).

### 7. Anrede, Begriffe und Englisch

In den geprüften Spieleransprachen blieb das Du erhalten. „Welches Vertrauen meinen Sie?“ richtet sich an die Verwaltung (`k5_nebenquests/lesestuecke.json:370`). Pfadgänger/Pathwalker und Pfad/Path passen. Die englische Nachschlagefunktion lieferte Übersetzungen für 213 verschiedene Aufstiegs- und Ortshinweise, 13 + 6 Hauptschritte und die geprüften Kapitelkarten. Quellen und zusammengesetzte Ritualtexte werden vom reinen Dialogtest nicht vollständig erfasst (L13–L14).

### 8. Laden, Koop und Browser

Zehn K3-Ausgangsstände jeweils vor dem Sturz, nach Ankunft, nach Pfiffs Zettel und nach Abschluss der Karte geladen. Ziel, einmalige Karte und Fahrschein blieben korrekt. Starlings Suche startet bei Sequenz 4/4, bei 4/5 bleibt sie gesperrt. Beim Sieg zählt jeweils der noch stehende Spieler, der Zug wartet auf beide. Bei K4 → K5 blieben P2-Auslösung, erneute Abfahrt nach Laden vor dem Kartenwechsel, Ankunft sowie Rückfahrt nach Frost erhalten. Beide Pfadstände und getrennte Prüfsteinversuche überstanden das Laden. Zur fehlerhaften rechten Spielersicht siehe S9. Browserprotokolle stehen bei den Werkzeugläufen.

### 9. Figuren, Gegner, Bosse und Kulissen

Nach dem Nachladen in Chromium wurden für 65 Karten einschließlich warmer Varianten die ausgewählten Texturen kontrolliert. Für 84 platzierte Figuren lagen Laufbilder und insgesamt 112 Porträtvarianten vor. Von 284 zugeordneten Gegner-IDs einschließlich 75 Boss- und Phasen-IDs fiel keine auf eine Code-Silhouette zurück. Für die geprüften Gegner-Ort-Paare waren bei Tag und bei Nacht Kulissen verfügbar. Dazu zählen Wetherby und der Sammler. Nur die isolierte Kulissenabfrage für `treffen_cw_bleisatz` und `treffen_cw_pfandrunde` ergab `glow`. Dort war kein zugehöriger Kampf belegt. Klammer und Noel erschienen beim erneuten Test je Raum nur einmal (`world/WorldSceneAufbau.js:252–254,290–292`, `world/WorldSceneSicht.js:44–48`).

**Leihbilder aus L15.** Die folgenden Blätter können als getönte Passanten erscheinen. Alle zehn Texturen waren geladen. Die Auswahl ist zufällig.

| Ort | Laufblatt | Herkunft | `data/pfadviertelLeben.js` |
|---|---|---|---|
| `o3_laterne` | `npc_kgl_e_laternenanzuender` | Oren Blech | 85 |
| `o3_faden` | `npc_ez_spinnerin` | Agathe Garn | 117 |
| `o3_maske` | `npc_ez_maskenwirt` | Ambrose Fell | 149 |
| `o3_echo` | `npc_ez_glockenfischer` | Ole Tamsen | 181 |
| `o3_kessel` | `npc_k3e_wagenputzer_schicht` | Wagenputzer aus Dunscar | 213 |
| `o3_eisen` | `npc_rost_schlaeger` | Rostbruder-Kettenträger | 245 |
| `o3_schluessel` | `npc_k3e_aufseher_a` | Bahnaufseher am Endbahnhof | 277 |
| `o3_sq_waage` | `npc_fa2_bieter_witwe` | Witwe der fahrenden Auktion | 309 |
| `o3_sq_moor` | `npc_wxn_torfgraeber` | Jonas Peck | 341 |
| `o3_sq_uhr` | `npc_uhrmacherin` | Hettie Brass | 373 |
