# OE – Nachprüfung K6 + K7

## Teil A · Nachprüfung von OB

**24 geprüft · 16 BEHOBEN · 7 TEILWEISE · 0 OFFEN · 0 VERSCHLIMMERT · 1 BEWUSST SO**

Geprüfter Stand von `main` ist [9c363971](https://github.com/Wuerfelduell/Nebelakten/tree/9c363971855dcd7e201b65e948ef46b70ebbddf8). Der vollständige EN-Browserlauf nutzte `7033ec22`. Nach der Änderung an der Übermüdung habe ich alle 24 Fälle, Gesamttests, Node- und Koop-Läufe sowie die Speicherprobe wiederholt. Grundlage waren die mit `loadContent()` erzeugten Inhalte und eigene Durchläufe. Mit der späteren Bestiariumslogik aus `fd61d08a` ergaben die gezielten Node-Nachproben dasselbe Ergebnis.

In Fundstellen steht **D/** für `src/data/`, **C/** für `src/core/`, **A/** für `src/data/packs/k6_akte/` und **U/** für `src/ui/`. **F** bezeichnet `src/data/varrowmouthFinale.js`. Bei Varianten empfehle ich jeweils **A**.

| ID | Status | Eigene Nachprobe und Beleg |
|---|---|---|
| B1 | BEHOBEN | Bügelraum → Weiterreise → Zollkontrolle → vor „Für jetzt genug“ speichern und laden. Alle vier K5-Enden solo und zu zweit ergeben in 8/8 Fällen `vm_zollhafen`, Akt I aktiv, Küstenbahn erledigt. Einen Knoten früher bleibt die Abfahrt offen. Browserproben siehe Punkt 8. `C/GameState.js:1311–1312`, `A/dialogues.json:1103–1120,1207–1224`. |
| B2 | BEHOBEN | OB-Befehl unverändert mit `k6_bot_solo` vom 05.12. Original, ohne `bha_end_verwahrt`, zusätzlich ohne `endings.kapitel5` → jeweils `true 1`. Alle vier gespeicherten Ausgänge stellen die passende Station wieder her. Ohne beides fährt der Zug, Folgeschaden siehe NS5. `C/GameState.js:1314–1318`. |
| S1 | TEILWEISE | „Fünf aus Calderwick“ schließt Hanna und Oskar ein. Nebenakte vor der Seilbahn abschließen → Silas sagt korrekt ab. Am Gleisfuß bleibt `aktuellesZiel` bei `cwn_aufzugswaerter`, die Leitung spricht weiterhin von Gefallenen. `D/zweiterAufstieg.js:57–63,147,275,334,342`, `C/Guide.js:414–422`. **A** Absage im Ziel berücksichtigen und „Leute aus Calderwick“ vereinheitlichen. **B** Ersatzbürgen nennen. |
| S2 | TEILWEISE | K3 gegen Starlings Gestalt verlieren, ohne Rückweg heimkehren. Der Lichtvergleich ist weg. „Starling voraus“ passt weiter schlecht zu „Er trägt dich in den Zug“ (Koop „euch beide“). `D/starlingBogen.js:157,159`, `D/heimkehr.js:96–97`, `D/zweiterAufstieg.js:236`. **A** Zusatz streichen. **B** Getragenwerden eigens erinnern. |
| S3 | BEHOBEN | Nach 21–23, 31–34, 41–43 und 51–52 jeweils die Zusatzpflicht offen lassen. Solo und Koop zeigen Nell → Wrackmutter, Ratszeuge [23,15] → Bilanz III, Osric → Fall 44, Nell → Fall 53. `A/quests.json:121–131,220–230,293–303,366–376`. |
| S4 | TEILWEISE | Nach dem Vorlesen ist Wechsel in beide Richtungen gesperrt. Altstand mit `k6_enthuellt`, `k6_lesen_ja`, `k6_nell_lehnt_ab` laden → erstes Feuer bei Tam „Sie hat Nein gesagt“, König-Epilog „Nells Ja“. Auch umgekehrt. `F:469–470,607–608`, `D/lagerfeuer.js:394–395`, `C/GameState.js:1230`. **A** Antwort ab Enthüllung beim Laden ans Vorlesen angleichen. **B** Feuer danach aus Lesefassung speisen. |
| S5 | BEHOBEN | Bei gleicher Ebbe vor und nach Tams Einladung für Ja, Nein und offen geprüft. Harrow, Pult und beide Szenen [24,13] und [24,11] gehen von vier auf null sichtbar, auch nach Laden. `F:594–605`. |
| S6 | TEILWEISE | Tag 1 räumen → Mutter und Nell ziehen um, bei Flut Möwen, nach Würdig nur eine Nell. Trotzdem Tag 2 bei Ebbe [22,7] „Nell setzt einen zweiten Löffel daneben.“ Auch ohne Räumung meldet das gute Stadtende „Die Schlickgassen sind fort“, doch beide wohnen dort. `A/platzierung.json:2638–2650`, `A/dialogues.json:2956`, `F:324,340–343,449,640–655,675–677`. **A** Szene und Bewohner dem tatsächlichen Umzug oder Verlust folgen lassen. **B** Erinnerung kennzeichnen und Epilog verzweigen. |
| S7 | BEHOBEN | König → Osric „am Duellabend“, Pegelblatt „Eine Nacht lang“. Passt zum Stillstand an Tag 3. `F:224–228,477`, `D/zeitungEcho.js:214–215`. |
| S8 | BEHOBEN | Tag 2 Treffen, dann Wracks benennen, schlafen → nur „Die namenlosen Trümmer am Rand des Wrackfelds“ rücken näher. `F:69–70,226,275`. |
| S9 | TEILWEISE | Neue Siege behalten die Schlussbesetzung nach P2-Wechsel. Altstand `k7_bot_ende` vom 05.12. → Abspann gesehen → P2 dazu → laden → P2 weg ergibt allein → zu zweit → allein. Selbst Einstieg am Leuchtfeuer ergibt „Ihr seid zu zweit losgegangen“. `C/GameState.js:1062–1071`, `C/Abspann.js:14–18,61–73`, `D/abspann.js:115`. **A** Erstladung festhalten und nur vom gemeinsamen Schluss sprechen. **B** Alttext neutral, Eintritt künftig merken. |
| S10 | TEILWEISE | OB-Kaufbefehl zweimal Kalender → `0 0.1 false false null`. Alle fünf Artikel in drei Läden geprüft, Geld bleibt auch bei P2. Altbestand mit je zwei Stück laden → solo 4 Pfund (2 × 2), weder ablegbar noch verkäuflich. `D/varrowmouth.js:90–97,400–403`, `C/GameState.js:882–890,923–924,939–940`. **A** Rücknahme anbieten. **B** Alte Stücke gewichtslos machen. |
| L1 | BEHOBEN | Bei Spielzeit 355 nachts Starling schlagen, direkt hinunter zu Vera → „bald“ und „frisch eingetragen“. `D/starlingBogen.js:228`, `D/zweiterAufstieg.js:312–314`. |
| L2 | BEHOBEN | P2 am Boden → kein Zug und kein Blatt, auch nach Laden. Beide stehen → Blatt erst mit `k6_zug_hoch`. `C/CombatRunde.js:164`, `D/zweiterAufstieg.js:299–304`, `D/zeitungEcho.js:181`. |
| L3 | BEHOBEN | Ritual „sicher nur hier“, Laterne 4 nennt auch seltene Beute und Krämer. Gebauter Vorrat enthält beide Formeln zu je 30.000, `o3_laterne_g1` hat 1 % Chance. `U/UiRitual.js:49`, `D/aufstiegHinweise.js:64,72,78`, `D/pfadviertel.js:108–109,130–134`. |
| L4 | BEHOBEN | Retten als erste Handlung → „Danach sind die Häuser leer“ → „Der Tag ist halb vorbei“. `F:66–67,240,259–263`. |
| L5 | BEWUSST SO | Nach Aussetzen erste Zögerzeilen in Runde 2 und 3. Rückmeldung laut Entscheidung vom 16.12. `F:367–373`, `C/CombatRunde.js:14–18`. |
| L6 | BEHOBEN | Würdig → Pegelblatt „den jede Ebbe wiederbringt“, bei Flut trägt das Wasser ihn fort. `D/zeitungEcho.js:220–221`, `F:491,557`. |
| L7 | BEHOBEN | Würdig nach Ja, Nein und offen → je eigene Erstreaktion. Nach Laden „Nell sitzt noch auf der Stufe“. `F:543–544`, `C/GameState.js:557–567`. |
| L8 | BEHOBEN | Zehn Pfade, Trank und Wächter mit EN-Wörterbuch → 30/30 Rangtexte und 40/40 Rufe aufgelöst, etwa „Soot Horizon“. `C/Pathways.js:904,908`, `C/SeqHoch.js:223`, `C/I18n.js:295–320`. |
| L9 | TEILWEISE | Laterne 3 → Weltwandel für 2 → Geistsicht nach zehn Sekunden aus. Zähler übersetzt. Beim Wandel steht im EN-Browser unter „The Eternal Dusk“ weiterhin „Ewige Dämmerung. Über allen Städten … Weiter: Acht okkulte Dreiergruppen …“. `lookup(s.hochWelt().text)` für 10/10 Pfade null. `C/SeqHoch.js:109–111,175–186`, `U/UiNotizbuch.js:209–213`, `C/I18n.js:350–359`. Zusatz und Folgeauftrag als getrennte Absätze übersetzen. |
| L10 | BEHOBEN | Für alle drei Enden unterscheiden sich Schlussbild und Kapitelkarte in DE/EN. Karte beginnt „Am Morgen nach dem Duell“. `F:387–393,409–430`. |
| L11 | BEHOBEN | Seq 3, erster Heiliger besiegt → Ziel wechselt von Laterne auf Faden. Chromium-Pfeil bei [627,208] → [172,319], jeweils 20 px über dem richtigen Streuner. `C/Guide.js:404–416,487–488`, `src/world/WorldSceneAufbau.js:488–500`. |
| L12 | BEHOBEN | Nach Tag 3 im Registerkeller laden → „Ismay am alten Leuchtfeuer · Leuchtbank“. `F:405,699`, `U/UiHud.js:71–86`. |

## Teil B · Frische Prüfung

**7/10.** Alle drei aktuellen Ausgänge sind spielbar, aber der Pfeil zur Küstenbahn, zwei verdeckte Gesprächspflichten und widersprüchliche Folgen im Registerkeller machen das Ende unnötig schwer nachvollziehbar.

**Neue Befunde · 0 BLOCKER · 11 STARK · 13 KLEIN**. Restpunkte aus Teil A sind nicht doppelt gezählt.

### BLOCKER

Kein reproduzierbarer Stillstand, Absturz des Spiels oder unbrauchbarer Spielstand in K6/K7.

### STARK

#### NS1 · Hannas Unterschrift kostet ohne Vorwarnung 2.500 Schilling

Setzergasse, nach Erhalt des Bürgscheins bei Hanna „Würdest du für mich bürgen?“ wählen. Mit 2.499 nennt sie den Preis. Mit 2.500 bleiben unmittelbar 0 Schilling. Selbst nach fünf Unterschriften gibt es für 3.000 → 500 eine sechste. `D/zweiterAufstieg.js:75–81,134,147`, `U/UiDialog.js:47,142–144`, `C/GameState.js:600`.

**A** Preis vorab zeigen und bestätigen lassen. **B** Kosten direkt in die Wahl schreiben. Nach fünf Bürgschaften den Kauf ausblenden.

#### NS2 · Die Bremser rächen einen nie besiegten Schaffner

K3 gegen `ds_starling_gestalt` verlieren, kein `auf_rueckweg`. Die erste Schaffnertür bleibt gesperrt. Ab Seq 3 heimkehren, im Runddepot die Kopfgeldrotte besiegen → `hkr_dunscar_boss` beginnt trotz fehlendem `won_auf_schaffner` mit „Du hast den Schaffner des Alten besiegt. Seine Bremser haben ihn begraben“. `D/starlingBogen.js:153–159,189–198`, `D/heimkehr.js:295–302,330,419–421`.

**A** Rache nur nach dem Sieg, sonst Auftrag des Alten. **B** Für beide Wege einen gemeinsamen Auftrag verwenden.

#### NS3 · Zwei Preisangaben für dieselbe Ritualprobe, beide falsch

Auf Normal beim Faden von Seq 2 auf 1 nennt der Pfad-Reiter „−17 % Verdauung, +10 Unruhe“ und am Probenknopf „10 Nerven und … 5 Unruhe“. Falsche Antwort → Verdauung 100 → 83, Nerven 536 → 536, Unruhe 0 → 5. Ab Seq 5 halbiert sich der Grundanstieg. Gleiche Abzüge bei Faden, Echo, Moor und Uhr für alle drei hohen Ränge. `U/UiRitual.js:27,38,67`, `C/SeqHoch.js:126–137,326`, `C/Pathways.js:75,772,777`.

Für die hohe Probe nur eine Kostenzeile aus den tatsächlich angewandten Werten anzeigen.

#### NS4 · Der Pfeil zur Küstenbahn endet bei Frost

Nach dem Thron Vera nach Starling fragen, in Frosts Bügelraum gehen. `aktuellesZiel(s)` liefert bei allen vier Enden `bh_bellweather` [6,3]. Sein Gespräch bietet keine Abfahrt. In Chromium liegt die Pfeilspitze bei [104,33] über Frost [104,59], die Abfahrt bei [264,152] (Verwahrung, Pixel). Von auswärts zeigt das EN-HUD „Frost's Ironing Room · Frost's Ironing Room“ (`U/UiHud.js:83–86`). Der Einstieg liegt je nach Ende bei [17,9], [17,8], [16,9] oder [18,9]. `D/zweiterAufstieg.js:312–314,363–364`, `D/varrowmouth.js:390–397`, `C/Guide.js:404–405,483–490`, `src/world/WorldSceneAufbau.js:488–500`.

Die sichtbare Station `k6_anreise_*_station` als Ziel verwenden und „Küstenbahn“ als Zielnamen setzen.

#### NS5 · Die reparierte Abfahrt schreibt ein zweites K5-Ende ins Kurblatt

Betrifft nur den simulierten Verlust beider Merkmale aus B2. Die Kopie enthält noch die Zeitung „Die verwahrten Tage“ und den besuchten Endknoten. Ohne Flag und Ende wählt der Lader trotzdem `bha_end_wahl`. Nach der Zollkontrolle erscheint zusätzlich „Jeder behält die Wahl“. `C/GameState.js:621,1314–1318`, `C/Newspapers.js:12–22,35–42`, `D/packs/k5_akte/zeitung.json:3–10,29–36`.

```sh
node --input-type=module <<'JS'
import {readFileSync} from 'node:fs'
import {loadContent} from './tests/helpers.js'
import {GameState} from './src/core/GameState.js'
const d = JSON.parse(readFileSync('tests/fixtures/alte_spielstaende/2026-12-05-4734a8c.json')).staende.k6_bot_solo
const c = loadContent(), s = new GameState(c)
d.flags = d.flags.filter(f => f !== 'bha_end_verwahrt')
delete d.endings.kapitel5
s.load(d)
s.applyEffects(c.dialogues.k6_anreise_wahl.nodes.k6_anreise_wahl_ankunft)
console.log(s.paperArchive().filter(p => /^bha_zeitung_(wahl|verwahrt)$/.test(p.id)).map(p => p.title))
JS
```

**A** Eindeutigen Endknoten oder Archivbeleg auswerten, sonst neutrale Fahrt. **B** Bei unbekanntem Ausgang die Wahl ohne erneuten Lohn nachholen.

#### NS6 · Zwei Fallstationen schicken den Spieler im Kreis

Nach 11–13 alle Belege für 14 kombinieren. Den Schreiber nur nach Brief und Stummheit fragen. „Der stumme Schreiber · hier“ bietet weiter nur „Weiter ermitteln“. Erst „Ich war noch nie hier“ setzt `k6_zoll_gehoert`. Ebenso bleibt Fall 41 trotz vollständiger Kombination bei „Osrics Schreibbuch · hier“, bis man bei Osric „Du hast die Verlängerung bemerkt“ wählt. `A/quests.json:48–57,254–263`, `A/dialogues.json:131–155,1861–1889,650–674,2213–2219,2278`, `C/Guide.js:404–405,489–490`.

**A** Die fehlende Nachfrage als Zwischenziel führen. **B** An der Station die konkrete Gesprächsspur nennen.

#### NS7 · Aus vier Verhören werden sieben Aussagen

Nur Zoll-, Pegel-, Register- und Hafenamt befragen. Bilanz III, Leuchtfeuer und Keller abschließen. Trotz aller 60 Belege ist keine Frage an Zunft, Kirche oder Armenhaus gestellt (`k6_rat_[567]_q*` leer). Am Pult und beim Räumen liegen „die Aussagen der sieben Ämter“ vor. `A/dialogues.json:608–616,1674,1748,1822`, `F:58,180`.

**A** „Die Aussagen aus dem Pegelrat“ verwenden. **B** Bei der Bilanz die übrigen Protokolle übergeben.

#### NS8 · Der Ratszeuge verspricht Schutz vor einer Fähigkeitssperre

Fall 52 „Die Sperre besteht kürzer, nicht gar nicht.“ Im Registerkampf mit Schlüssel 1, Seed 1, vor und nach Zusage von Zoll- bzw. Hafenrat den Angriff „Fähigkeit eintragen“ vollständig treffen lassen. Viermal 557 → 389 LP, 544 → 484 Nerven, dieselben 22 Fähigkeiten bleiben benutzbar. Nachprobe in `new Combat(s,'pegelherrin_register')` mit `attackIndex=2`, `nextEnemyAttack()`, je Treffer `resolveHit(a,'miss',1)`, `endEnemyTurn()`, `skills().filter(x=>x.usable)`. `A/platzierung.json:1874`, `A/dialogues.json:934,2397–2409,2622`, `D/varrowmouth.js:229`, `C/CombatGegner.js:356–377`, `C/CombatFertigkeit.js:46–55`.

**A** Nur das Bezeugen der Handlung zusagen. **B** Sperre und verkürzte Dauer sichtbar ausspielen.

#### NS9 · Nach dem Registersieg ist derselbe Konflikt noch friedlich lösbar

Fälle 41–44 schließen, Osric auf Beziehung 3 bringen. Bei Ebbe beide Kämpfe gewinnen. Trotz „jede trägt nur noch einen Namen, keinen Befehl“ bietet Harrow vor der Siegbestätigung weiter „Das alte Verfahren vollständig vorlesen“ an. Danach gelten `won_pegelherrin_register` und `k6_pegelherrin_friedlich` zugleich, der Ring bleibt. `D/varrowmouth.js:232–236`, `A/dialogues.json:2579–2614,2631–2652`.

**A** Nach dem Sieg nur die Bestätigung anbieten. **B** Lesung als eigenen Nachtrag für die Toten erzählen.

#### NS10 · Nach dreimal „Schlafen“ weiterhin drei Nächte ohne Schlaf

Nach drei verpassten Nächten an Tams Station [37,6] Räumen → Treffen 1 → Treffen 2 → Wracks → Retten → Treffen 3 wählen. Jeden Abend „Schlafen.“ anklicken. Chromium zeigt selbst nach `k6_tag3_done` und Neuladen „Übermüdet · Unruhe +50 % · steigt“. Der Status nennt „3 Nächte ohne Schlaf“. Solo und Koop mit Schlüssel 1, ohne Testmodus, `playTime=2111`, `schlaf={ruhe:0}`, `syncClock()`. Bei 60 × `tickPathway(1)` steigt die Unruhe von P1 von 0 auf 0,375. Die Koje [37,7] setzt den Zähler auf null. `F:253–255,275,660–661`, `U/UiDialog.js:47`, `C/GameState.js:598`, `C/Wetter.js:246–270`, `C/Pathways.js:821–829`, `D/varrowmouth.js:303`, `src/world/WorldSceneAktion.js:139–148`.

**A** Beim Schlafen wie im Nachtzug `schlaf: true` auslösen (`D/uebergaenge.js:58,136`). **B** Die Wahl „Tag abschließen“ nennen und auf die Koje verweisen.

#### NS11 · Nach Starlings Tod schickt der Wegweiser die Gruppe zu den Heiligen

K6 verfolgen, P1 Laterne 3, P2 Eisen 2, beide mit „Hammer vom Gleisfuß“ (`cwz_gleishammer`). Schaffner besiegen, oben mit vollen LP und Nerven direkt zu Starling, Fahrschein zeigen, gewinnen. Mit `kaempfe(s,id,1)` aus `tools/vm/durchspiel.mjs` dauern `k6_schaffner2` und `hs2_starling_gestalt` sechs und fünf Runden. `won_hs2_starling` öffnet den Thron [28,3]. Trotzdem zeigt `aktuellesZiel(s)` vor und nach Laden auf `hs2_heiliger_laterne`. Dasselbe ohne Fahrschein nach 16 Runden. Chromium zeigt „Stell dich den Heiligen der Höfe“ bei aktivem Thron. Bei umgekehrter Besetzung führt der Pfeil zum Thron. `D/zweiterAufstieg.js:265–268,350–356`, `D/starlingBogen.js:250–252`, `C/Guide.js:386–391,615–617`, `U/UiHud.js:94–97`.

**A** Nach dem gemeinsamen Sieg den Thron priorisieren. **B** Die Vorbereitungen ab dann als optionale Ziele neben dem Thron führen.

### KLEIN

| ID und Titel | Beleg und Fundstelle | Vorschlag |
|---|---|---|
| NL1 · Heiliger soll Heiliger werden | Schaffner mit Seq 3, 2 oder 1 unterliegen → „Komm als Heiliger wieder.“ `D/zweiterAufstieg.js:232,240,346–347`, `C/CombatRunde.js:217`. | **A** Ab Seq 3 zur Revanche bitten. **B** „Komm vorbereitet wieder.“ |
| NL2 · Jeder Sturz ist der zweite | Zweimal gegen `hs2_heiliger_laterne` verlieren, dazwischen wieder hinauffahren. Beide Male „Vera trägt dich ein zweites Mal ins Fallbuch ein“, auch nach Laden. `D/zweiterAufstieg.js:163–168,223,304`. | **A** „erneut“. **B** Folgestürze zählen. |
| NL3 · Ein aufgelöstes Amt erteilt Aufträge | K2 `k2_moor` → „Lichtamt, das es nicht mehr gibt“. Bei Heimkehr mit Seq 3 sagt Corvin als Schreiber im Lichtamt „Das Amt hat mich angewiesen, deine Ankunft nicht zu vermerken.“ `D/wexmoor.json:511`, `D/packs/k2_orte/npcs.json:14–17`, `D/heimkehr.js:164,373–380`. | **A** Corvin als letzten Archivhüter zeigen. **B** Den Auftrag dem Magistrat zuordnen. |
| NL4 · Selda wird zum Zollherrn | Oberstraße → Selda Rusk, „Zollherrin des Pegelamts“ → dritte Frage → „Der Zollherr dreht die Hand“, Beleg 32 „In seinen Fingern“, EN „his fingers“. `D/packs/k6_figuren/npcs.json:127–130`, `A/dialogues.json:1431–1443`, `D/varrowmouthHinweise.js:44`, `src/i18n/en/varrowmouth.json:313,395`. | **A** Durchgehend weibliche Bezüge samt EN-Schlüssel. **B** Selda beim Namen nennen. |
| NL5 · Unklarer Absender | Corven Nall am Zollhafen zweimal zuhören → „Den Brief habe ich aufgegeben.“ Laut Fund ist dein Name die Anlage. Beim Lösen des Eintrags hat plötzlich Starling die Zeile geschickt. Absender und Auftraggeber könnten verschieden sein. `D/packs/k6_figuren/dialogues.json:7165,7214`, `A/platzierung.json:147`, `F:74–75`. | **A** „die mit dem Brief aus Kettlegate kam“. **B** Corven den Auftrag erwähnen lassen. |
| NL6 · Zollsiegel verspricht friedliche Passage | Am Grenzzaun mit Schlüssel 1 dreimal `kaempfe(s,'vme_pegelknecht_elite',seed)` aus `tools/vm/durchspiel.mjs`, Seeds 1–3, jeweils volle LP. Bestand 1 → 2 → 4, je 0,1 Gewicht, auch nach Laden unverkäuflich und nicht ablegbar. `bypass_item` steht im Pack, im gebauten Gegner ist es `undefined`. `D/packs/k6_orte/items.json:2–8`, `D/packs/k6_gegner/encounters.json:745`, `D/varrowmouth.js:160–163,179–187,244`, `src/world/Roamers.js:201–210,360–362`. | **A** Ein gewichtsloses Siegel ermöglicht die Passage. **B** Versprechen und wiederholte Beute entfernen, Altbestand zurücknehmen. |
| NL7 · Schlussklang bleibt unklar | Osric „Ein einzelner Schlag nach dem letzten Namen.“ Schon nach dem Wächter steht im Pegelblatt „Glocke nach vierzig Jahren geläutet“. Selbst nach dem Vorlesen und Tag 3 heißt es auf der Leuchtbank [24,13] „Der einzelne Schlussklang bleibt noch aus.“ `A/platzierung.json:1391,2728–2739`, `A/dialogues.json:2285,3020`, `D/zeitungEcho.js:132–133`, `F:198–204`. | **A** Osric beim letzten Namen läuten lassen und die Szene abschließen. **B** Frühes Läuten als Probe erklären, Szene danach als Erinnerung kennzeichnen. |
| NL8 · Osric erklärt den vergangenen Kampf | Nach Tag 3 bei Ebbe, Leuchtbank [13,15] → „Kann Vorlesen einen Kampf beenden?“ → „Nach dem ersten Widerstand kann sie zuhören.“ Der Rat gilt dem erledigten Kellerkampf. Vor Ismay sind nur Kämpfen und Rückzug möglich. `A/dialogues.json:2231–2236,2295–2296,2583–2594`, `F:334–346`. | **A** Nach Lösung ausblenden. **B** Als Rückblick auf den Keller formulieren. |
| NL9 · Nell gefragt oder übergangen | Nell → Osric → „Noch keine Antwort verlangen.“ Das Journal hakt „Frag Nell“ ab, Fall 53 lässt sich schließen. Am Pult heißt es „Niemand hat Nell gefragt.“ `A/quests.json:366–380`, `A/dialogues.json:953–977,2135–2151`, `F:194`. | **A** Am Pult die ausstehende Antwort benennen. **B** Aufgabe auf die Erklärung durch Osric beziehen. |
| NL10 · Der versprochene einmalige Vorteil | Laterne 1, Seed 1. Räumen, Nell, Tam, Retten, Wracks, dann Starlings Rest statt Gefäß öffnen. Beide Male 1.326 Schaden beim perfekten Standardangriff und Sieg in sieben Runden mit 312 LP. Nur beim Rest bleibt „Der Riss“. Zeichen statt Wracks ergibt 1.996. `F:83–84,119–120,365–366,485`, `C/CombatGruppe.js:59–60`. | **A** Als Teil einer Vorbereitung kennzeichnen. Die Schwachstelle erfordert zwei Schritte und entfällt bei Romanze. **B** Eigener Vorteil für den Rest. |
| NL11 · Dynamische Ritualtexte bleiben deutsch | Faden, Echo, Moor, Uhr für Seq 3/2/1. Probe fehlerfrei spielen → bei 148 Zwischenmeldungen liefert EN-`lookup` null, etwa „Das Netz trägt. 1/10 ohne Fehler.“ In Chromium stehen „Die Fadenprobe (1/25) antreten“ und „Ewige Dämmerung wirken“ neben „Abort trial“. `C/SeqHoch.js:319,329–331`, `C/Proben.js:197–201`, `U/UiRitual.js:38,63,213–217`, `C/I18n.js:279–283`. | Zähler, Aktion und übersetzten Namen getrennt einsetzen. Vollständige Meldungen prüfen. |
| NL12 · Kartenschlüssel im Notizbuch | „Der Zollstempel · 1“ lesen, Information öffnen → „vm_zollhafen“. EN in Chromium „vm_zollhafen: The impression shows the crack …“. `factSources` für alle 60 K7-Belege ergibt sieben interne Karten-IDs, auch in EN. `A/platzierung.json:10–17`, `A/case.json:245–248`, `U/UiNotizbuchReiter.js:328–331`. | Den übersetzbaren Kartennamen aus `content.maps[source].name` anzeigen. |
| NL13 · EN wechselt Zielnamen | Joss Bracks Ölauftrag nennt „Tide Runners“ und „Lighthouse Bank“, Kampf und Karte „Tide Strider“ und „Lightbank“. Sargauftrag „Mud Lanes“, Karte „Silt Lanes“. `D/nebenaufgaben.js:668–678`, `src/i18n/en/nebenaufgaben.json:354,385`, `src/i18n/en/varrowmouth.json:96,405,489`. | Kampf- und Kartennamen in den Aufträgen übernehmen. |

## Werkzeugläufe

| Befehl | Ergebnis |
|---|---|
| `npm ci && npm test` | Installation aus dem Offline-Cache, Tests ohne externes Netz. Nach dem Update erneut `npm test`. Zuletzt 2.738 Tests, 2.735 bestanden, 0 Fehler, 1 übersprungen, 2 TODO (Ränge und Tipps). |
| `node --test tests/muedigkeit.test.js` | Auf dem aktualisierten Stand 13 bestanden, 0 Fehler. |
| `node tools/sackgassen.mjs` | 163/174 Orte, 305/326 Aufträge startbar, 0 hängende Schritte. Die Suchroutine erkennt die vier Altenden, Ismays Sieg und Würdig nicht. |
| `node tools/verweise.mjs` | 0 kaputte Verweise, 26 Datenvorräte übersprungen. |
| `npm run durchspiel:node -- --seeds 1,2 --pfad eisen,kessel --bis kapitel7_done` | 4/4 bis K7, Eisen je 145 Runden, Kessel je 149. Kessel mit Seed 1 nach Niederlage gegen Starling per Bot auf Seq 1. |
| `node tools/vm/durchspiel.mjs` | 4/4 König und Ismay solo/Koop, 405/408 Knoten, 11/12 Epiloge. Niederlage zusätzlich mit echten Kampfrunden geprüft. |
| `npm run build` | Beide Builds erfolgreich, zuletzt 28,12 s mit separatem Ausgabeordner. Hinweise zu großen Paketen und zur Laufzeit aufgelösten Schrift-/Bildpfaden. |
| `node tools/durchspiel/browser.mjs --seed 2 --pfad laterne --bis kapitel7_done --en` | Wiederholung bestanden. König, 217 Runden, 3.440 Gesprächsknoten, 147 Karten gezeigt, 8 zusätzliche Kampfszenen, 0 gemeldete EN-Lücken, 0 Browserfehler. Bot-Aufstieg auf Seq 1 nach Starling-Niederlage. |
| `node tools/durchspiel/browser.mjs --seed 3 --pfad schluessel --koop --bis kapitel7_done` | Ziel erreicht, Test rot (Exit 1). König, 217 Runden, 3.522 Gesprächsknoten, 147 Karten, 0 Abstürze. Fünf Wartezeiten von je 60 s überschritten, sonst keine Browserfehler. |
| `npm run speichertest -- --bis kapitel7_done` | Eisen 1 bis K7, 48-mal gespeichert und neu geladen, 0 Speicherfunde. |

Chromium gegen den lokalen Vite-Build. Die ersten Versuche brachen mit `Target crashed` im Holt-Training (EN) bzw. in Wexmoor (Koop) ab. Die Ursache ist ungeklärt. Ein weiterer Koop-Versuch endete beim Umgebungswechsel in K4. Spiel und Repo-Tests blieben unverändert.

Im abgeschlossenen Koop-Lauf wartet `tools/durchspiel/browser.mjs:91–94,220–246` bei fünf Zusatzkämpfen vergeblich auf das Kampffenster. K3/K4 `vg_all_wegelagerer`, K5/K6 `bn_die_motte_im_sonntagsglas`, K7 `vme_zollgeist`. Die Bilder zeigen in K6 „Kontrollverlust“, in K7 bereits Osrics Epilog. Separat am Zollhafen mit Schlüssel und Eisen auf Seq 2 beide K6/K7-Gegner per `startCombat` gestartet und im Koop per Rückzug beendet. Mit `ankunft({pfad:"schluessel",pfad2:"eisen",seq:2,koop:true})` und `kaempfe(s,id,3)` je frischem Stand Siege in vier bzw. zwei Runden. Kein reproduzierbarer Stillstand.

## Geprüft, kein Fehler

### 1 · Briarholt → Calderwick

Alle vier bestätigten `bha_*`-Enden führen über Sammler und kalte Leitung zum Kronenarchiv. Frosts Feuer und der Abschied im Zug greifen die Wahl auf. Mit noch offenem K5-Rückblick hat dieser am Feuer Vorrang. `D/briarholtStory.js:154–169,184–186`, `D/lagerfeuer.js:350–369`, `D/zweiterAufstieg.js:282–287,304`.

### 2 · Bürgen, Schaffner, Himmelsstadt, Starling und Thron

Auch ohne Silas oder Hanna reichen Oskar, Arvo, Mira, Dora und Berta. Der Auftrag nennt die Ränge Heiliger (3) und Engel (2). Der Wegweiser führt über fünf Heilige und die 18 Nachhallorte zum Pfad-Reiter, dann zu Starling. Mit P1 auf Seq 2 werden die Vorstufen übersprungen (umgekehrt siehe NS11). `D/zweiterAufstieg.js:338–356`, `C/Guide.js:397–416`.

### 3 · Calderwick → Varrowmouth

Die Thronszene und der Auftrag führen zu Vera. Die Bahn fährt auch ohne Veras Hinweis. Genau eine aktive Abfahrt bei `kapitel6_done`, `kapitel5_done` und passender Endmarke, keine nach `k6_arrived`. Bei zusätzlich entferntem K5-Abschluss und offenem Ausgang bot der letzte Hahn mit erfüllter Bilanz alle vier Entscheidungen an. Erneute Bestätigung öffnete die Fahrt. Die Szenen Thron, Küstenbahn und Fähre passen auch zu zweit. `D/zwischenszenen.js:169–194`, `D/varrowmouth.js:390–397`, `D/packs/k5_akte/dialogues.json:4560–4629`.

### 4 · Tam bis Duell, Gezeiten und drei Tage

48 Varianten mit wechselnder Reihenfolge bei Tam, Wrackmutter, Rat, Zeugen, Osric und Harrow. 36 erreichten Tams Kammer, bei zwölf Solo-Niederlagen blieb der Registerkampf wiederholbar. 40 weitere Durchläufe mit umsortierten Figuren und Stationen erreichten K7-Ende.

16 erzwungene Tidenwechsel solo/Koop in phasengebundenen Kämpfen → Abbruch ohne Geld- oder Fortschrittsverlust, später erneut möglich. Wrackfeld und Schlickgassen führen zum Steg, Registerkeller zur Oberstraße. Ismays Kampf und Zollgeist laufen weiter. Tam erklärt ausdrücklich den lokalen Stillstand am Leuchtfeuer. `C/CombatRunde.js:49–51,238–240`, `src/world/WorldSceneAktion.js:208–220`, `F:356–367,582`.

Tagesdialog nach jeder Wahl neu ausgewertet, Zustände mit gleichen Markierungen zusammengefasst. Mit und ohne vorab gesicherte Boote jeweils 7.833 Zustände, 375.840 Handlungs- und Antwortfolgen, stets sechs Handlungen bis zum Duell. `F:242–287,322–346`.

### 5 · Enden, Epiloge und Abspann

„Der Letzte von uns“ (König), „Ismay siegt“ und „Würdig“ mit Kampflogik solo/Koop erreicht. Für Würdig mit Laterne 1 und Seed 1 täglich Ismay treffen, am dritten Tag als zweite Handlung. Pro Figur dreimal „Zug aussetzen“, alle Treffer hinnehmen. Restleben solo 95, zu zweit 176/148. Angriff, Parade, Ausweichen oder fehlende Romanze verhinderten das Ende. Auch ein Ausweichen nur von P2 zählt. Bei der Story-Niederlage gibt es weder Ismays Rest noch zusätzliche Unruhe.

Vier alte Registerenden Schließen, Verbrennen, Übergeben und Teilen als gespeicherte Ausgänge mit Epilogen und Abspann geprüft. In 7.168 synthetischen Tafelkombinationen stimmten die geprüften K1-, K2-, Nachtzug-, K5- und K7-Haupttitel sowie die K3-Grundtexte. `F:367–373,418–430,688`, `C/Abspann.js:20–28,61–73`, `D/abspann.js:26–33,38–84`.

### 6 · Personen, Orte und Zeit

16 gezielte Starling-Abschlüsse mit vier K1-Ausgängen, K3 mit/ohne Fahrschein und Seq 2/1 über `Combat.finish()`. „Ich bin an dir vorbei“ nur auf Seq 1. Je ein Rest und freier Thron. Vera unterscheidet Starlings ersten Sturz vor 41 Jahren, seinen Tod nach dem zweiten und die Küstenspur vor 40 Jahren. Ismays Krone, „Erste der Gezeiten“ und der Rang Erzengel 1 passen zusammen. `D/starlingBogen.js:218–252`, `D/zweiterAufstieg.js:265–268,312`, `F:167–173,202,356`.

### 7 · Anrede und Englisch

In den geprüften Spieleransprachen kein unbeabsichtigtes Siezen, kein Wechsel zu „Pathway“ oder „Beyonder“. EN-Nachschlag für 60 Fakten, 40 Schlussnamen und -texte, 105 Epilogtitel und -texte, 34 Gezeiten-Schlüssel und 280 Abspannvarianten erfolgreich. Die Browserzählung gilt nur für den gelesenen Ausschnitt.

### 8 · Speichern, lokaler Koop und Browser

14 mitgelieferte Stände mit abgeschlossenem K6 geladen. Jede Figur muss einen Schaffnersieg stehend verbuchen. Zwei Siege mit abwechselnd liegendem P1 und P2 reichen, auch mit Neuladen dazwischen. Bei Seq 3/4 beträgt der Schadensfaktor am Schaffner 1 bzw. 0,08. Beide sammeln Verdauung. `C/CombatRunde.js:164`, `C/CombatGegner.js:32–36`, `C/GameState.js:507–514`.

Neun Lesepfade mit Ja, Nein oder offener Antwort solo sowie P1/P2 geprüft. Nach Laden vor der Antwort, mittags und abends bleibt die richtige Zahl Handlungen. Alle aktuellen Enden erhalten Ergebnis und Mitspieler beim Laden.

Im Browser die Dialoge gezielt über `Ui.openDialogue` geöffnet. Für B1 mit `?varrowmouth=1&pfad=eisen` und dem normalen Altstand aus B2 im Bügelraum vor dem letzten Klick 6,9 Sekunden gewartet. Autosave jeweils noch in Briarholt mit `k6_arrived` → Seite neu laden → Weiterspielen im Zollhafen, Akt I aktiv. `src/main.js:249–252`, `C/Spielstaende.js:59–66`.

Separat vom Spielstand unmittelbar vor dem Duell im Browser dreimal ausgesetzt → Würdig mit 77 LP, Epiloge, Kapitelkarte, sieben Tafeln, Mitwirkende, Endkarte, Hauptmenü. „Weiterspielen nach dem Ende“ und erneutes Laden → Leuchtbank, `k6_ende_wuerdig` und `abspann_gesehen` gesetzt, kein erneuter automatischer Abspann. `U/Ui.js:710–734`, `U/AbspannUi.js:28–31,54–81`, `src/main.js:311–329`.

### 9 · Figuren, Gegner, Kulissen und Szenen

Keine bestätigte Platzhalter- oder Fremdgrafik. Geprüft wurden Laufbilder und Porträts von neun Bürgen und 33 Einwohnern, 51 Begegnungs-IDs mit 52 Kampfbildern einschließlich Phasen, 27 Kulissen, 26 Starling-Szenenebenen, 14 Reise- und Lesebilder, fünf Karten und 15 Kachelsätze. Dateidekodierung, Transparenz, Bildvergleiche und Browserstichproben. Ergänzend in `fd61d08a` mit `beastGruppieren` 70 Varianten einschließlich K3 und erstem Aufstieg auf 42 Gruppen verteilt, alle 70 IDs erhalten. `D/zweiterAufstieg.js:185–216`, `D/varrowmouth.js:181–187`, `D/vmTage.js:21–32`, `D/bossSzenen.js:32–33,96–97`.

## OE – Nachprüfung K6 + K7 · ergänzende Spielproben

Eigenständige Prüfung am 16./17.12.2026. **Prüfstand für die Befunde und Zeilenangaben ist `main` bei `642839a92`.** Während der Prüfung änderte sich das Spiel. Auf diesem Stand habe ich die betroffenen Abläufe mit dem fertigen Inhalt aus `tests/helpers.js` und `GameState` erneut geprüft. Für die isolierte Gegenprobe blieb die Grafik außen vor. Für die Vergleiche an den Toren, beim Laden und nach dem Duell ergaben beide vorgegebenen Werte der Wetterabfrage `isOutdoorMap` dieselben Ergebnisse. „Laden“ steht für `serialize → JSON → load`. Die Tabelle nennt Pfade relativ zu `src/`. Als Prüfliste diente nur OB. Alle Zahlen hier beziehen sich auf diesen zusätzlichen Prüflauf.

### 0 · Teil A

**24 geprüft · 21 BEHOBEN · 2 TEILWEISE · 0 OFFEN · 0 VERSCHLIMMERT · 1 BEWUSST SO.**

| OB | Status | Nachweis auf main |
|---|---|---|
| B1 | BEHOBEN | `core/GameState.js:1311–1312`. Nach „Zur Zollkontrolle“ vor „Für jetzt genug“ im Bügelraum speichern. In 8/8 Proben (vier Enden × solo/Koop) nach Laden `vm_zollhafen`, Position zurückgesetzt, Küstenbahn erledigt. |
| B2 | BEHOBEN | `core/GameState.js:1324–1329`. OB-Probe `2026-12-05-4734a8c.json`, `k6_bot_solo` ergibt 1 → 1 → 1 Stationen. Fehlen Marke und Ende, bleibt Verwahrung aus der Zeitung erhalten. Alle vier Zeitungsvarianten führen einzeln zur passenden Station, ohne Zeitung greift Wahl. Alle 14 mitgelieferten Stände mit K6-Abschluss geladen. |
| S1 | BEHOBEN | `data/zweiterAufstieg.js:58–67,78–81,138,154,282,346,356`. K4-Nebenakte beendet, Seilbahn ausgelassen. Nach „Frag die anderen“ wechselt `aktuellesZiel` von Silas zu Oskar (`cwn_e_bote`). „Fünf aus Calderwick“ schließt Oskar und Hanna ein. Ventil und Auftragsbeschreibung stimmen damit überein. |
| S2 | BEHOBEN | `data/starlingBogen.js:157–159`, `data/heimkehr.js:96`, `data/zweiterAufstieg.js:240,297`. Auch nach „Er trägt dich in den Zug“ passt „von dem dich der Zug nach oben brachte“. Kein vorausgesetzter Schaffnerkampf im zweiten Intro. Die Verbrennung erlebt man auch bei Niederlage. |
| S3 | BEHOBEN | `data/packs/k6_akte/quests.json:124,223,296,369`. Nach 21–23, 31–34, 41–43 und 51–52 liefert `questTarget` jeweils Nell, Zeugenwahl, Osric und Nell vor dem gesperrten Schritt. |
| S4 | BEHOBEN | `data/varrowmouthFinale.js:128,217,615–616`. Nach Vorlesen 4 scheiden bei Nell Frage und beide Antworten aus. Im Osric-Knoten bleibt beim Filter `meets` nur „Noch keine Antwort verlangen.“ Laden mit widersprüchlichen Antwortmarken ergibt je nach Lesung nur Ja, nur Nein oder keine Antwort (`core/GameState.js:1316–1322`). |
| S5 | BEHOBEN | `data/varrowmouthFinale.js:606–613`. Spielstand nach Bilanz V, Ebbe. Pult, erster Widerstand und stille Zeile vor dem Lesen 3/3 sichtbar, danach 0/3. Nach Laden auf Seite 1–3 bleibt das Pult erreichbar, nach Seite 4 führt das Ziel zu `k6_tage_station` im Stegviertel. |
| S6 | TEILWEISE | `data/varrowmouthFinale.js:645–655,671–675`, `data/nebenaufgaben.js:693–696`. Nach Räumung Mutter [9,10] und Nell [15,24] oben, bei Flut Möwen, nach „Würdig“ Nell nur an der Leuchtbank. Nim bleibt unten [31,16] als `nba_botschaften_geber` oder nach Abschluss als `vme_schlicklaeuferin` (`data/varrowmouthEinwohner.js:30`). **A empfohlen** Auch Nim samt Abgabe umziehen lassen. **B** Ihren Verbleib als Botengang erklären. |
| S7 | BEHOBEN | `data/varrowmouthFinale.js:227–231,485`, `data/zeitungEcho.js:215`. Tag 3 „Alle Uhren zeigen dieselbe Stunde“, Osric „am Duellabend“, Blatt „Eine Nacht lang“. |
| S8 | BEHOBEN | `data/varrowmouthFinale.js:69–70,229,278`. Wracks benennen, dann Tag 2 beenden. Nur „die namenlosen Trümmer am Rand“ rücken näher. |
| S9 | TEILWEISE | `core/GameState.js:1068,1314`, `core/Abspann.js:14–17,60–74`, `data/abspann.js:31,115`. Soloende → P2 dazu → laden → P2 weg ergibt 7/7/7 Tafeln, jeweils „allein“. Umgekehrt 9/9/9 und „zu zweit“. Auch Altstände ohne Besetzungsmarke bleiben nach dem ersten Laden stabil. Bei Einstieg von P2 **erst vor dem Duell** heißt es auf Tafel 1 noch „Ihr seid mit einer Laterne in Kettlegate losgegangen“. **A empfohlen** Nur die gemeinsame Ankunft nennen. **B** Den gemeinsamen Start separat speichern. |
| S10 | BEHOBEN | `data/varrowmouth.js:90–104,415`, `core/GameState.js:923–941`. Je zwei Kaufversuche für die fünf Artikel erfolglos, Tee als Kontrolle zweimal gekauft. Altbestand mit je zwei Exemplaren aller fünf Artikel und zwei Gezeitenkalendern geladen. Für alle sechs Typen `canStore=true`, `canDrop=true`, `sellPrice=39`. Nach `dropItem(id,2)` jeweils 0 Stück. |
| L1 | BEHOBEN | `data/starlingBogen.js:228`, `data/zweiterAufstieg.js:324`. Zur unmittelbaren Rückfahrt passt „bald“ → „frisch eingetragen“, unabhängig von der Uhrzeit. |
| L2 | BEHOBEN | `core/CombatRunde.js:164`, `data/zweiterAufstieg.js:311–316`, `data/zeitungEcho.js:181`. Simulierter Sieg mit P2 am Boden ergibt nur P1-Marke und Tür. Nach gemeinsamem Sieg Zug, erst beim Einsteigen das für die Meldung nötige `k6_oben`. |
| L3 | BEHOBEN | `ui/UiRitual.js:56`, `data/aufstiegHinweise.js:72,78`, `data/pfadviertel.js:114–115,136–140`. „sicher nur hier“ passt zu 1 % bei `o3_laterne_g1`. Die Bezugsquellen nennen den Krämer, beide Laternenformeln im geladenen Angebot zu je 30.000. |
| L4 | BEHOBEN | `data/varrowmouthFinale.js:66–67,243,255`. Retten zuerst ergibt „Danach sind die Häuser leer“ → „Der Tag ist halb vorbei.“ |
| L5 | BEWUSST SO | `core/CombatRunde.js:14–18,46–48`, `data/varrowmouthFinale.js:371–377`. Die Reaktionen in Runde 2/3 setzen die Romanze und Verzicht auf Gegenwehr voraus. Rückmeldung laut Vorgabe beibehalten. |
| L6 | BEHOBEN | `data/zeitungEcho.js:221`, `data/varrowmouthFinale.js:499–503,565`. Laut Blatt bringt jede Ebbe den Namen wieder. Bei Nell nimmt die Flut ihn mit. |
| L7 | BEHOBEN | `data/varrowmouthFinale.js:549–552`, `core/GameState.js:557–566`. Mit Lese-Ja liefert `nodeText` zuerst „Ich hab jeden Namen mitgelesen“, mit `frueher:true` „Nell sitzt noch auf der Stufe“. |
| L8 | BEHOBEN | `core/Pathways.js:912–916`, `core/SeqHoch.js:223`, `core/I18n.js:313–321`. Voller Rangabsatz ergibt „Sequence 2: Soot Horizon. This stage is called angel.“ Bei 10/10 Pfaden englische Wächterzeilen aus `hochGuardian()`, u. a. „the Border Warden of the Thread“. |
| L9 | BEHOBEN | `core/SeqHoch.js:65,109`, `core/I18n.js:189–191`. Laufzeittexte über `lookup` ergeben „Next: Defeat eight occult groups of three …“ und „○ 600 seconds of Spirit Sight in monster areas (10/600 s, currently paused)“. |
| L10 | BEHOBEN | `data/varrowmouthFinale.js:422–434`, `ui/Ui.js:710–727`. Im fertigen Inhalt bei allen drei Enden `text !== chapter.text`. Alle Kapitelkarten beginnen am Morgen danach. |
| L11 | BEHOBEN | `core/Guide.js:475–478,719–721`, `world/WorldSceneAufbau.js:495–499`. Bei Sequenz 3 nach jeder Siegmarke springt das Ziel weiter über Laterne → Faden → Maske → Echo → Kessel → Nachhall. Der Pfeil akzeptiert die Kampf-ID des lebenden Streuners. |
| L12 | BEHOBEN | `data/varrowmouthFinale.js:719`, `ui/UiHud.js:82–85`. Nach Tag 3 liefert `aktuellesZiel` im Registerkeller „Ismay am alten Leuchtfeuer“ als Namen vor dem Ort. |

### 1 · Note

**8/10.** Alle drei Schlüsse sind erreichbar, doch die Schlickgassen bleiben nach ihrem Untergang bewohnt und der Abspann setzt bei spätem Koop-Einstieg einen gemeinsamen Start voraus.

### 2 · Neue Befunde aus den Spielproben

**0 BLOCKER · 1 STARK · 1 KLEIN**

**STARK · NS102 · Nach dem Untergang sind die Schlickgassen weiter bewohnt**

`src/data/varrowmouthFinale.js:326–328,345–347,457,462,469–476,645–655,671–675`, `src/data/varrowmouth.js:77–79,289–291`. Anders als bei OB S6 **keinen Räumungsbefehl** geben. Ohne vorbereitete Boote an Tag 1 Nell schützen und den eigenen Eintrag lösen, an Tag 2 Ismay untersuchen und Schutzzeichen anbringen, an Tag 3 Starlings Rest öffnen und das Behältnis vorbereiten. Ergebnis `k6_duell_schlecht`. Siegeffekt `ismay_koenigin.on_win` auslösen, Epilog „Die Stadt danach“ aufrufen. Das Meer „nimmt die Schlickgassen mit“. Dasselbe gilt, wenn du statt Nell die gefährdeten Einwohner rettest. Nach Laden bei Ebbe stehen dort Mutter [24,7], Nell [24,5] und Nim [31,16]. Bei Flut warten Menschen auf den Dächern.

Die Kombination „schlechter Ausgang ohne Räumung“ tritt ohne vorbereitete Boote in 999 von 2.514 Abschlusszuständen auf, mit Booten in 868 von 2.514. Das sind Zustände, keine Spielwahrscheinlichkeiten. **A empfohlen** Wie beim guten Ausgang die erhaltenen Häuser und die Rückkehr der Überlebenden erklären. **B** Den Untergang beibehalten, Überlebende und offene Aufträge verlegen und die Leiter sowie die begehbaren Reste der Gassen anpassen.

**KLEIN · NL102 · Ismay kündigt das Duell für morgen an, der Tagesabschluss sagt „Jetzt“**

`src/data/varrowmouthFinale.js:110–115,231,238,257–258,278,485`. Tag 3 beginnt mit „Morgen steht am alten Leuchtfeuer das Wasser still.“ Beim dritten Treffen fragt Ismay „Wenn ich morgen die Hand hebe“. Sie bleibt, bis die Uhren stehen bleiben. „Schlafen“ löst jetzt tatsächlich Schlaf aus. Der folgende Text beginnt jedoch mit „Der dritte Tag geht zu Ende“ und ruft zum Duell „Jetzt“. Osric datiert den Stillstand auf den Duellabend. **A empfohlen** Den Übergang zum folgenden Duellabend im Text ausdrücklich nennen. **B** Das Duell am dritten Abend ansetzen und beide „morgen“ sowie die Schlafoption entsprechend anpassen.

### 3 · Werkzeugläufe

Die folgenden Werkzeugläufe und die Chromium-Proben starteten auf `fd61d08ae` (Spiel- und Prüfdateien identisch mit `972be22a4`). Auf `642839a92` zusätzlich die vier VM-Wege, das Duell, die Zustands- und Sprachproben wiederholt.

| Befehl | Ergebnis |
|---|---|
| `npm ci && npm test` | 27 Pakete installiert. 2.745 Tests, 2.741 bestanden, 2 fehlgeschlagen, 2 TODO. `tests/muedigkeit.test.js:87–94` und `tests/sicherheit-pages.test.js:35–40` erwarten LF. Im Windows-Checkout haben `src/data/uebergaenge.js` und `.github/workflows/deploy.yml` CRLF. Nur die Zeilenenden weichen ab. Mit den LF-Originalen aus Git im separaten Arbeitsverzeichnis bestanden beide unveränderten Tests (`node --test --test-name-pattern` mit „Schlaf im Nachtzug“ und „Nur der Deploy-Job“). |
| `node tools/sackgassen.mjs` | 163/174 Orte, 305/326 Aufträge, 0 hängende Schritte. Die sechs statisch verfehlten Enden sind die vier alten sowie „Ismay siegt“ und „Würdig“. |
| `node tools/verweise.mjs` | 0 kaputte Verweise, 26 Datenvorräte übersprungen. |
| `node tools/vm/durchspiel.mjs` | 4/4 bis König bzw. Ismay, solo/Koop 405/408 Knoten und 11/12 Epiloge. Das Werkzeug setzt die Niederlage direkt. Die tatsächliche Niederlage wurde separat erspielt. |
| `npm run durchspiel:node -- --seeds 1,2 --pfad eisen,kessel --bis kapitel7_done` | 4/4 bis König (Exit 0). Eisen 149/149, Kessel 153/149 Runden. Kessel 1 stieg nach Niederlage bei Starling automatisch auf Sequenz 1. Das belegt den Weg nach dem Aufstieg, nicht die selbstständige Beschaffung der Zutaten. |
| `npm run build` | Erfolgreich, 1.131 Module und 1.981 Bilder in acht Paketen. Warnungen zu CSS-Bildpfaden und großen Chunks. |
| `node tools/durchspiel/browser.mjs --seed 2 --pfad laterne --bis kapitel7_done --en` | Zeitlimit 90 s am Titel, mit `--ohne-karten` vor dem Training (`modal=null`). |
| `node tools/durchspiel/browser.mjs --seed 3 --pfad schluessel --koop --bis kapitel7_done` | Zeitlimit vor dem Training (`modal=null`), mit `--ohne-karten` am Titel. |
| `npm run speichertest -- --bis kapitel7_done` | 72-mal gespeichert und neu geladen, 0 Speicherfunde (Exit 0). |

Windows, Node 24.24.0, npm 10.9.4. Nach fehlendem `node-gyp` im lokalen npm mit vollständigem npm neu installiert. Die drei direkten Aufrufe von Sackgassen, Verweisen und VM blieben wegen der Pfadvergleiche stumm (`tools/sackgassen.mjs:130–133`, `tools/verweise.mjs:90`, `tools/vm/durchspiel.mjs:242`). Ergebnisse über dieselben Funktionen mit `analyse(loadContent(), {codeFlags: codeFlags('src')})`, `pruefeVerweise(loadContent())` und dem VM-Einstieg mit Schrägstrichen. Chromium nutzte die lokale Vite-Vorschau als URL. Beide vollständigen Browserläufe blieben vor K6 stehen (`tools/durchspiel/browser.mjs:80–88,152–156`). Kein Nachweis eines K6-/K7-Absturzes oder einer durch Ehrfurcht übersprungenen Kampfszene. Zollkontrolle und Abspann liefen in den gezielten Browserproben ohne Seitenfehler oder lokale HTTP-Fehler. Auch das gezielt gestartete englische Koop-Duell gelang nach zwei Vorversuchen (Kampfintro nicht bestätigt bzw. Zeitlimit vor dem Kampf).

### 4 · Geprüft, kein Fehler

Die Erstbefunde **NS101** und **NL101** aus dem Entwurf sind auf `642839a92` behoben und oben nicht mitgezählt. Nach Rettung, Nell, Tam, Wracks, Zeichen und Behältnis ohne Räumung ergibt der Sieg jetzt `k6_epilog_koenig_stadt_gut_ungeraeumt` mit „Die Schlickgassen stehen noch“. Mit Räumung statt Rettung sind sie fort (`src/data/varrowmouthFinale.js:450,455,472–474`). Bei zwei Niederlagen gegen Starling lautet der Eintrag beide Male „Vera trägt dich erneut ins Fallbuch ein“ (`src/data/zweiterAufstieg.js:170,230`).

#### 1 · Briarholt → Calderwick

In allen vier geladenen Varianten nach dem Sammler führte das Ventil von `k5s_zug2` zu `auf_cw_zug2`. Der zweite Zug unterscheidet Selbstbestimmung, Winter, Abschrift und laufende Klinik. Frost nennt die Linie ans Meer erst nach dem Thron (`src/data/briarholtStory.js:157–162`, `src/data/zweiterAufstieg.js:291–297,316,346–359`, `src/data/lagerfeuer.js:366–371`).

#### 2 · Zweiter Aufstieg

Auch ohne Silas waren bei den K4-Nachweisen des Altstands sieben kostenlose Unterschriften möglich. Bei Sequenz 4 sowie nach allen fünf Heiligen und 18 Nachhall-Marken auf Sequenz 3 verwies der Wegweiser auf „Notizbuch → Pfad“. Dazwischen zeigte er auf `hk_kg_revier`, ab Sequenz 2 auf Starling. Sein Sieg öffnet den Thron, dessen Effekt beendet K6 und startet die Küstenbahn (`src/core/Guide.js:719–731`, `src/data/zweiterAufstieg.js:271–275,358–370`).

#### 3 · Küstenbahn und Altstände

Die Rückfahrt und die Überfahrt haben eigene Bedingungen. Die Überfahrt greift das K5-Ende auf (`src/data/zwischenszenen.js:170–190`). Im Browser den Verwahrungsstand im Bügelraum geladen, Abfahrtsdialog mit `openDialogue` geöffnet, beide Antworten angeklickt und bei Tam über sieben Sekunden gewartet. Der Hauptstand enthielt noch `bh_buegelraum`, aber schon `k6_arrived` und Akt I aktiv. Neu laden → Fortsetzen → Zollhafen. Fehlt neben der Endmarke auch `kapitel5_done`, bleibt der Einstieg gesperrt. Die Reparatur von B2 gilt für abgeschlossenes K5.

#### 4 · Tam, Akte, Gezeiten, Vorlesen und Tage

Tam öffnet das Drehkreuz, Akt I plus Ebbe das Wrackfeld. Die Zeugenwahl liegt vor Bilanz III, Osrics Schlussklang vor Fall 44, Nells Gespräch vor Fall 53. Flut führt aus Wrackfeld und Schlickgassen ins Stegviertel, aus dem Keller zur Oberstraße. Im Kampf pausiert die Welt. Erzwungener Wechsel von 359,9 auf 360,1 Sekunden plus `endRound()` ergab bei Wrackmutter und beiden Harrow-Phasen jeweils `fled` ohne Siegmarke. Bei 720,1 Sekunden ließ sich der Kampf wieder starten (`src/data/varrowmouth.js:23–28,130–138,288`, `src/world/WorldSceneAktion.js:214–223`, `src/core/CombatRunde.js:49–51`).

Nach Bilanz V → Pult → drei Tage im Stegviertel → Leuchtbank. Für `k6_tage` alle erlaubten Folgeknoten mit `pick` und `meets` durchlaufen, gesetzte und gelöschte Marken übernommen und nach jeder Handlung wieder am Einstieg begonnen. Mit und ohne `k6_raeumung_bereit` jeweils 7.833 unterscheidbare Zustände, 2.514 Abschlüsse mit genau sechs Handlungen, davon 960 mit Romanze, keine Sackgasse. Die Zählung betrifft die drei Tage, nicht jede Reihenfolge sämtlicher Fälle (`src/data/varrowmouthFinale.js:245–291`).

#### 5 · Enden, Epiloge und Abspann

**Der Letzte von uns** durch Sieg. **Ismay siegt** mit Laterne 2 und verfehlter Abwehr in Runde 3. **Würdig** mit Laterne 1 und Seed 1. Erst Räumen, Nell und Tam, jeweils als zweite Handlung Ismay treffen und die zweite Antwort geben. Drei Runden aussetzen, nichts abwehren. Solo blieben 95 LP, im Koop 176/148 LP. Im englischen Chromium mit vorbereitetem Koop-Stand und Seed 1 ab Kampfbeginn ebenfalls 176/148 LP. Sechs Klicks auf „Skip turn“ ergaben `k6_ende_wuerdig`, `angegriffen=false`, `abgewehrt=false` und je einen Rest. Ohne Romanze oder mit Ausweichen nur durch P2 kein Sonderende. Nach Laden in allen drei regulären Enden `k7_schlusszeile=done`. In gesonderten Schlussproben mit Starlings Rest blieben bei Sieg und „Würdig“ beide Reste, nach Niederlage keiner (`src/data/varrowmouthFinale.js:371–380,422–434,685`, `src/core/CombatRunde.js:46–48,163–172`).

Die vier alten Enden Schließen, Verbrennen, Übergeben und Teilen sind keine Wahl am neuen Pult. Über `setEnding → serialize → load` behielten sie ihre IDs, 10/10/10/12 Epiloge und 7/7/7/9 Tafeln, Teilen im Koop. Gezielte Chromium-Probe mit vorbereitetem Duellstand und direkt ausgelöstem Siegeffekt. Schlussbild → zwölf Epiloge → Kapitelkarte → Rückblick → sieben Tafeln → Credits → Hauptmenü → „Weiterspielen nach dem Ende“. Leuchtbank wieder steuerbar, Königsende und `abspann_gesehen` erhalten (`src/ui/Ui.js:710–734`, `src/ui/AbspannUi.js:28–31,55–81`).

#### 6 · Personen und Zeit

Vera trennt Starlings Tod nach Ankunft vom älteren Eintrag ohne Aufschlag. Sein erster Fall liegt 41 Jahre zurück, die Spur zur Küste 40. Harrows Enthüllung nennt Erzengel und Sequenz 1 (`src/data/starlingBogen.js:227–228`, `src/data/zweiterAufstieg.js:312`, `src/data/varrowmouthFinale.js:205,360–361`).

#### 7 · Deutsch und Englisch

1.550 unterschiedliche Zeichenketten aus den geladenen K6-/K7-Dialogen, Orten, Figuren, Aufträgen, Kämpfen, Epilogen und Enden gegen `lookup` mit allen EN-JSONs geprüft. Keine unaufgelöste Zeichenkette in dieser Auswahl, kein „Beyonder“ oder „Pathway“. Beide Treffer im Suchlauf zum Siezen betrafen Possessivpronomen für Dritte. Laufzeitproben siehe L8/L9. Die Stichprobe deckt nicht alle möglichen Kombinationen dynamischer Texte im Browser ab.

#### 8 · Speichern und lokaler Koop

An den Kapitelgrenzen, nach den Leseseiten sowie auf der Leuchtbank vor und nach dem Duell geladen. Die Leserwahl wechselt korrekt zwischen P1 und P2, auch Ismays erster Blick folgt ihr (`src/data/varrowmouthFinale.js:148–165,201,211`). Die Sequenzangabe im gemeinsamen Wegweiser folgt P1. Mit 3/4 zeigte er auf den Schaffner, die Abfahrtsprüfung brauchte beide persönlichen Siege (`src/core/GameState.js:512–517`, `src/core/CombatRunde.js:164`). Browsergrenzen siehe Abschnitt 3.

#### 9 · Grafik

57 von 59 geprüften Schlüsseln hatten eine gleichnamige PNG unter `public/sprites`. Die übrigen Motive fand ich unter `characters/cwn_aufzugswaerter_walk.png` und `battle/starling_s1.png`. Silas, Tam, Schaffner, Starlings Gestalt, Wrackmutter und Ismay visuell kontrolliert. Alle 271 PNG-Verweise aus den vier Varrowmouth-Manifesten und den Manifesten für Einwohner, Kampf und Kulissen waren vorhanden (je Manifest einzeln gezählt). Ebenso die elf Tageskulissen aus `src/data/vmTage.js:22–28`. Bei den gesichteten Motiven kein eindeutiger Platzhalter und kein fremdes Leihbild. Die zwölf `k6_szene_*`-Textstationen aus `src/data/packs/k6_akte/dialogues.json:2927–3118` haben im geladenen Dialog kein eigenes `scene`-Feld. Das allein belegt keinen Bildfehler. Keine vollständige Sichtprüfung aller Karten im Spiel.
