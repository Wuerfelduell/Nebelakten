# OD – Nachprüfung K4 + K5

## Teil A · Nachprüfung aller 28 OA-Befunde

**20 BEHOBEN · 6 TEILWEISE · 0 OFFEN · 0 VERSCHLIMMERT · 2 BEWUSST SO**

Die Werkzeugläufe beziehen sich auf `main` vom 16.12.2026 (`7033ec22`). Mit der geänderten Übermüdung aus `9c363971` habe ich Übergänge, Koop, Ventile und Enden in Node erneut geprüft. Beim Abgleich mit `fd61d08a` hat sich für NS13 eine Zeilennummer verschoben. Die Kurzpfade `data/`, `core/`, `ui/`, `world/` und `i18n/` beginnen in `src/`, die Paketnamen `k4_…/` und `k5_…/` in `src/data/packs/`. Koordinaten zählen ab null. Für die Nachprüfung habe ich beide OA-Befehlsblöcke und die beschriebenen Spielabläufe mit dem fertig geladenen Inhalt wiederholt.

| ID | Status | Eigener Nachweis auf main |
|---|---|---|
| B1 | BEHOBEN | Im Archivsaal sind 31 (6,12), 32 (6,11) und alle acht Belege per Fokus, P2-Auswahl und Touch getrennt anwählbar. Auch 41/43/44 und 53/54 liegen getrennt. Alle fünf Bilanzen erreicht. `data/buildContent.js:265`, `data/kachelKonflikte.js:45–56` |
| B2 | BEHOBEN | Nach sechs Truhen und Laden bleibt bei (16,20) der Aushang, bei (15,20) folgt einmalig „Den Trägern Bescheid geben“. In Chromium mit gesetzten Fundmarken +15.012 inklusive Auftragsbonus und `done`. Zum Artefakt siehe NL4. `data/calderwickErkunden.js:96–103`, `core/GameState.js:772–773` |
| B3 | BEHOBEN | Beide Kutschenhallen trennen Gepäckschein (3,2) und Station (3,3). 24 Funde auf 46 Platzierungen samt warmen Fassungen einzeln wählbar. 12 Aufträge × 2 Fundfolgen × 2 Ausgänge nach Laden quittiert. `data/kachelKonflikte.js:49–56`, `k5_nebenquests/platzierung.json:1–30,664–719` |
| S1 | BEHOBEN | Nach Klammer führt „Ziel“ von der Setzergasse über den Gleisfuß zur Gepäckhalle. Archivsaal und Druckkammer liegen für die Suche am Kronenarchiv. `core/Guide.js:118–147` |
| S2 | BEHOBEN | Vom Bügelraum nach der Ankunft zu `bha_11_station`, nach Akt III und Rohr zu `bha_41_station`. Die weiteren Verhöre haben eigene Probleme (NS1). `data/briarholtStory.js:181–184`, `core/Guide.js:396–400` |
| S3 | BEHOBEN | Nach Bilanz V zeigen die verfolgten Einzelaufträge zur Hauptpresse (9,12) bzw. zum letzten Hahn (5,3). `k4_akte/quests.json:377–400`, `k5_akte/quests.json:353–376` |
| S4 | TEILWEISE | Vor dem Betreten wärmen funktioniert jetzt auch bei Sammler und Ventil. Im kalten Palmhaus am Handrad (6,4) wärmen → Ziel warm, Pfeil wieder zum Ausgang. Erst die Temperaturanzeige (45,3) oder Neuladen gleicht die Karte an. Beim Umschalten direkt aktualisieren. `core/Guide.js:316–320`, `k5_orte/maps.json:12150–12197`, `core/GameState.js:1323` |
| S5 | BEHOBEN | Nach Verknüpfung nennt „Warum hält der Schluss noch nicht?“ Hofventil und Behälter bzw. Reservebogen und Frost. Der Prüftext wechselt mit der Reparatur. `k5_akte/dialogues.json:391–416,1565,1620–1647` |
| S6 | TEILWEISE | Aktenzugang spielt jetzt 2/2/3 Phasen und verlangt Wärme. Am Ortszugang (10,5) bleibt nach „Den gesicherten Abschluss anerkennen“ der Aktenschluss zu. Am zweiten Zugang sind nach gewonnenem Kampf sogar Frieden und Sieg wählbar. A (empfohlen) beide Abschlüsse koppeln. B Proben als eigenes Ziel zeigen und Frieden nach Sieg ausblenden. `data/briarholtStory.js:216–230`, `k5_orte/dialogues.json:1164–1171,1216–1220`, `k5_akte/dialogues.json:2076–2123` |
| S7 | TEILWEISE | Kiste vor Hesk → „Stand. Du warst schon da“. Keine Zahlung, solange Ida verschwunden ist. Aber Ruth vor Noel → „Ida ist frei.“ → „Danke, Noel.“ → sofort „Wo ist Ida?“ im selben Gespräch. Eben stand sie daneben. A (empfohlen) zweites Verschwinden beim nächsten Besuch, Gruß je nach Anwesenheit. B Zeitsprung erzählen. `data/calderwickStory.js:114,148–165`, `data/calderwickAkte.js:27,90–92,107–108` |
| S8 | BEHOBEN | Nach „Hinaus aufs Moor“ und Heimkehr im Kahn „inzwischen ist Zunder zurück“. Das passt zur ansprechbaren Zunder. `data/heimkehr.js:75`, `data/wexmoor.json:11546` |
| S9 | BEHOBEN | OA-Kampf rechts nach Laden 4,8/10,6 %, links 10,3/5,1 %, Bossgewinn je einmal. Verband rechts an P1 8/2 → 9/1. Heimkehr beidseits bei Sequenz 3/4 und 4/3. `core/Split.js:121–136`, `core/Party.js:131–151,206–211`, `core/Heimkehr.js:15–20` |
| S10 | BEHOBEN | Nach „Jeder behält die Wahl“ am Feuer „Sie geben jetzt zurück, was noch in den Kapseln liegt.“ Passt zu Endkarte und Kurblatt. `data/lagerfeuer.js:350–355`, `k5_akte/case.json:1108`, `k5_akte/zeitung.json:10` |
| L1 | BEHOBEN | Vor der Fahrt und nach Frost → Rückfahrt → Laden jeweils einmal „Linie nach Briarholt“ im Notizbuch. Beide IDs auf (34,23). `data/aufstiegHinweise.js:164–172`, `data/briarholtStory.js:139–141` |
| L2 | BEWUSST SO | Pendelzug in beide Richtungen mit Sequenz 4 bei noch gesperrter Heimkehr bestätigt. Das Lexikon nennt die Ausnahme. `data/aufstieg.js:316–317,343–344`, `data/lexikon.js:135` |
| L3 | TEILWEISE | „folgtest“ und „zum ersten Mal“ sind ersetzt. Drei Stimmen am Endbahnhof, Schwellenring und Arbeiterbogen genügen. Beim ersten Besuch am letzten Bahnsteig nach Heimkehr steht dennoch „Am letzten Bahnsteig hast du die Stimme des Alten in den Schienen gehört.“ A (empfohlen) nur die jetzige Stille beschreiben. B Erinnerung an Besuch knüpfen. `data/aufstieg.js:110,133–145`, `data/heimkehr.js:96,105,365–366` |
| L4 | BEHOBEN | Ruth wiederholt die drei Fundorte bei 0, 1 und 2 Seiten. `data/calderwickStory.js:169–176` |
| L5 | BEHOBEN | Nach Brotdose, Rückkaufeintrag und Nachricht zeigt der Abgleich auf Pritch am Quittungsmarkt. `k4_nebenquests/quests.json:114–123` |
| L6 | TEILWEISE | Niederlage als Heiliger → „wenn du schwerer bist“. Nach Amtsübernahme und Sieg weiter „Der Direktor nicht“ neben „Du trägst jetzt meinen Titel“. A (empfohlen) alte Antwort beim Machtwechsel ausblenden. B als Ex-Direktor antworten. `data/calderwickStory.js:59`, `data/calderwickAkte.js:44,133–135` |
| L7 | BEHOBEN | Bei vier Siegen und null Auszahlungen meldet der Anzeiger „alle Gesuchten gestellt“. Leere Kisten passen zur Abfahrt. `data/zeitungEcho.js:174–180`, `data/calderwickStory.js:335` |
| L8 | BEHOBEN | Das erste Ziel nennt das Dampfrohr (4,3). Dort startet „Dem Heizer folgen.“ Akt I. `data/briarholtStory.js:124,181`, `k5_akte/dialogues.json:3746–3766` |
| L9 | BEHOBEN | Frage zum Bild → „Dann heute nicht.“ → am Feuer „Du hast nicht nachgebohrt.“ Auch EN passt. `k5_akte/dialog_zusaetze.json:70–76,203–220`, `data/lagerfeuer.js:332–334` |
| L10 | BEHOBEN | Sammler → abdrehen → erneut lesen ergibt nur „Das Rohr ist kalt.“ `data/briarholtStory.js:148–153` |
| L11 | BEHOBEN | Ankunft und Bilanzen I–V geprüft. Felix wechselt nach I vom Hof in die Halle, Greavesend nach II ins Labor und nach IV in die Verteilanlage. Je ein Ort. Folge für den Marker siehe NS6. `k5_akte/platzierung.json:1104–1130`, `k5_orte/maps.json:372–384,2531–2544,7118–7128,10406–10418,11580–11590` |
| L12 | TEILWEISE | Niederlage bei Sekunde 1 → „Morgen darfst du es wieder versuchen.“ Auch EN. Nach Laden bei 600/1.200 noch 20/10 Minuten, bei 1.741 korrekt „einer Minute“, ab 1.800 frei. Restzeit auch beim Trostpreis nennen. `core/VerdauProbe.js:34,40,99`, `core/Clock.js:4,10`, `i18n/en/verdau_probe.json:29` |
| L13 | BEHOBEN | Alle sechs Namen mit Doppelpunkt übersetzt, etwa „Goods line junction:“. Insgesamt 221/221 Quellen. `ui/UiNotizbuchReiter.js:331`, `i18n/en/sichtbar.json:5905–5916` |
| L14 | BEHOBEN | Laterne nach acht Siegen „0/180 s, currently paused“, Echo nach 25 Proben „Continue: Fifteen groups of three in a row, each defeated in at most four rounds.“ `core/SeqHoch.js:65,109–110,329`, `core/I18n.js:189–191,318–320` |
| L15 | BEWUSST SO | In allen zehn Vierteln weiter reproduzierbar. Die OA-Stichprobe erfasst getönte Passanten. Ich habe die Ausnahme für Leihblätter der Gläubigen auch auf diese Figuren angewandt. IDs in Abschnitt 9. `data/pfadviertelLeben.js:85,525`, `world/DunscarPassanten.js:259–263,292,300` |

## Teil B · Neue Befunde

**6/10.** Nach dem Sturz ist der Einstieg klar und alle vier Klinikenden tragen bis zum zweiten Aufstieg, doch schon die erste Befragung, mehrere Ventilstellungen und zwölf unsichtbare Gesprächspunkte verlangen Sucharbeit abseits des Wegweisers, und im lokalen Koop kann ein Stadtwechsel den Kampf festsetzen.

**29 neue Befunde · 1 BLOCKER · 14 STARK · 14 KLEIN**

### BLOCKER

**NB1 · Der Pendelzug nimmt P2 die Kampfsteuerung und blockiert das Speichern.** Chromium mit `?aufstieg=calderwick&koop=1&pfad=eisen&pfad2=laterne` starten. Einführung und Rivalenfenster schließen. P1 am Gleisfuß neben den Pendelzug stellen (13,23). P2 ins Laternenviertel schicken und dort den Vize herausfordern. Zum gezielten Nachstellen in der Browserkonsole die Zeilen einzeln nach dem jeweiligen Szenenaufbau ausführen.

```js
__nebel.scene().travelTo('o3_laterne','default',2)
__nebel.game.scene.getScene('world2').startCombat('o3_laterne_vize')
```

Sobald rechts das Kampfintro läuft, links „Pendelzug nach Dunscar“ mit E öffnen und mit E bestätigen. Am Endbahnhof zweimal Enter drücken. `[__nebel.state.splitOn, __nebel.state.splitKampf, __nebel.game.scene.isActive('combat2'), __nebel.ui.halves]` ergibt `[false,2,true,null]`. Rechts bleibt Runde 1 im Intro, links kann man weiterlaufen. Auch nach Rückfahrt und neuem Viertelzutritt blieb der Speicherzeitpunkt gleich. Neuladen rettet den alten Stand. Stadtwechsel vor der Reiseaktion sperren oder bis zum Kampfende aufschieben. `world/WorldSceneAktion.js:254–261,438–455`, `core/Split.js:67–72,89`, `world/WorldScene.js:210–219`, `ui/Ui.js:455–471,1046–1054`, `core/Spielstaende.js:59–66`.

### STARK

**NS1 · Der erste Schluss führt zurück zu gelesenen Belegen.** „Nicht entlassen“ in der Kutschenhalle lesen und Gepäckschein mit Schichtbuch verbinden. Kapitel und Akt zeigen weiter auf (3,3), „Den Schluss festhalten“ bleibt verborgen. Erst bei Felix am **Kutschenhof** „Über die widersprüchlichen Angaben sprechen.“ → „Die Belege vorlegen.“ wählen. In Akt III passiert dasselbe in der Wäscherei (Malkin im Kesselgrund), in V im Labor (Greavesend in der Verteilanlage). A (empfohlen) nach dem Verknüpfen die Verhörperson markieren. B den fehlenden Schritt wie bei S5 erklären. `k5_akte/quests.json:9–19`, `k5_akte/dialogues.json:82,1109,1950`, `k5_akte/dialog_zusaetze.json:281–312,451–482,565–597`, `core/Guide.js:396–405,482–490`.

**NS2 · Zwölf Pflichtgespräche liegen auf leeren Bodenfeldern.** Akt V in den Stillenhäusern, „Wer etwas zurückwill“ verknüpfen. Elf Personen befragen, Hugo auslassen. Der Wegweiser bleibt an der Station (3,3), der Schluss ist ausgeblendet. Erst nahe (7,4) erscheint Hugos Ansprechtext. In beiden Raumfassungen haben alle zwölf Punkte in Chromium null Bildteile. Die Auftragsübersicht nennt die Patienten nur als Gruppe. A (empfohlen) Gesprächspunkte sichtbar beschriften und zur nächsten offenen Person führen. B alle am Register aufrufen. IDs in Abschnitt 9. `k5_akte/quests.json:298–311`, `k5_akte/dialogues.json:1728–1753`, `k5_akte/platzierung.json:793–1011`, `world/WorldSceneAufbau.js:189–219`.

**NS3 · Der Wegweiser zum Rohr führt im Kreis.** Nach Akt III nur Sperrklappe und Hof wärmen, Rohr ungelesen. Vom Bügelraum „Ziel“ wählen → warmer Kutschenhof → Wartungsweg zum kalten Wurzelkranz → Stadtkarte → wieder warmer Kutschenhof. Der „Außenweg: Verteilanlage“ (16,22) führt weiter. Pfeil und Zielwahl führten bei 75 von 125 Ventilstellungen zum Rohr. Sonst ergaben sich 25 inaktive Türen, 2 gesperrte Bezirke, 8 Verweise auf den Standort und 15 Schleifen. Für die Suche jede Tür auf Sichtbarkeit und Zieltemperatur prüfen, Außenwege einbeziehen. `core/Guide.js:82–109,136–147,316–320`, `world/WorldSceneAktion.js:239`, `k5_orte/maps.json:5599–5623`, `k5_orte/dialogues.json:1041–1057`.

<details>
<summary>NS3 im fertigen Spielinhalt nachstellen</summary>

```sh
node --input-type=module <<'JS'
import {loadContent} from './tests/helpers.js'
import {GameState} from './src/core/GameState.js'
import {aktuellesZiel,nextHop} from './src/core/Guide.js'
const c=loadContent(),s=new GameState(c)
s.map='bh_buegelraum'
s.applyEffects({sets_flags:['k5_arrived','kapitel4_done','k4s_linie','bha_akt1_done','bha_akt2_done','bha_akt3_done','bha_ventil_hof_offen','bha_ventil_klappe_offen'],start_quests:['k5_kur']})
for(let i=0;i<5;i++){
  const t=aktuellesZiel(s),h=nextHop(c,s.map,t.map)
  console.log(s.map,h.via,t.district)
  s.map=s.variantOf(h.travel?t.district:h.to)
}
JS
```

Ab der zweiten Ausgabe wechseln sich `bh_kutschenhof__warm` und `bh_wurzelkranz` ab.

</details>

**NS4 · Auf dem Rückweg nach Briarholt zeigt der Pfeil zur Stadtkarte.** Nach dem Gespräch mit Frost „Warme Fenster“ verfolgen und nach Calderwick zurückfahren. Der Pfeil am Kronenarchiv markiert die Stadtkarte (3,23). Sie bietet nur Calderwick an. Der Zug steht auf (34,23). Ebenso in Dunscar mit Ziel Aufschlagstelle. Die Wegsuche sollte nur angebotene Bezirke und für Stadtwechsel die aktiven Zugobjekte mit `effects.travel` verwenden. `core/Guide.js:82–90,96–109`, `core/Travel.js:46–49`, `world/WorldSceneAufbau.js:488–496`, `data/briarholtStory.js:139–141`.

**NS5 · Der öffentliche Abgleich setzt die Kontaktprüfung unbemerkt zurück.** In „Die Stadt ohne Unterschrift“ Fährten 51–53 lösen, 54 verknüpfen, Kontakte in der Buchbinderei prüfen. Abgleich 6 öffentlich machen und die genannten Kontakte persönlich sichern. Die Prüfung ist zurückgesetzt. Der Pfeil bleibt bei (6,11) in der Druckkammer. Erst „Vor dem letzten Abgleich“ in der Buchbinderei (9,6) erneut auslösen. Vertraulich entfällt die Schleife. A (empfohlen) nach Veröffentlichung bis zur Prüfung zurückführen. B erneute Prüfung direkt an der Presse. `k4_akte/dialogues.json:1199–1222,2336–2351,4247–4263`, `k4_akte/quests.json:364–374`, `k4_akte/platzierung.json:3163–3166`.

**NS6 · Feste Rückgabeorte übergehen Dienstzeiten und Umzüge.** Bei Noel „Zwei Teller, eine Rechnung“ und später „Die letzte Terrasse“ verfolgen. Bei Spielsekunde 299 stimmen 7/7 Zeugenziele, bei 301 nach `syncClock()` 0/7. Hanna steht jetzt neben Noel, Ziel bleibt Setzergasse. In K5 schicken Entscheidung und Quittung beim Gepäckschein vor Bilanz I in die Halle, Felix ist noch am Hof. „Keine Unterschrift für die Werbung“ zeigt tagsüber in den Speisesaal, Mara steht in den Stillenhäusern. Für Figurenziele den sichtbaren Ort aus `personPlaces` verwenden. `core/Guide.js:157–169,404–405,482–484`, `k4_nebenquests/quests.json:9–44,742–782`, `k4_nebenquests/einwohner.json:16–28`, `k5_nebenquests/quests.json:57–73,817–834`, `k5_orte/maps.json:372–384,7118–7128`, `k5_nebenquests/einwohner.json:16–28`.

**NS7 · Frost schickt dich zum falschen Reserveblatt.** Nach Akt IV „Vier Türen vor dem Winter“ annehmen und den Stand besprechen. „Frost legt das Blatt ‚Vier Bedarfe‘ im Bügelraum bereit“. Auch nach vier Befragungen bleibt Frost das Ziel. Das Blatt liegt in den **Stillenhäusern (6,2)**. „Reserve ohne Aussaat“ liegt korrekt im Kesselgrund. Beide Funde mit richtigem Ort ins Journal aufnehmen und Frosts Auskunft angleichen. `k5_nebenquests/dialog_zusaetze.json:2014,2028–2044`, `k5_nebenquests/quests.json:913–923`, `k5_nebenquests/platzierung.json:663–708`.

**NS8 · Drei bereits befriedete Bosse sperren erneut denselben Bereich.** Alte Setzerei, Sortiergrube und Nullfundament, Fährten 14/24/52. Nach den vier Belegen bei (13,8) „Den ermittelten Eingriff ausführen.“ → etwa „Die Walze steht, der Bleisammler legt seine Lettern ab“. Laden und bei (42,25) im „Inneren Bereich“ den Kampf beginnen. Bleisammler, Blinder Zusteller und Registerleib starten erneut in Phase 1. Umgekehrt erfüllt der örtliche Keil den Aktenzugang nicht. A (empfohlen) beide Zugänge auf denselben Abschluss prüfen. B nach dem Eingriff nur Bergung anbieten. `k4_akte/dialogues.json:2408–2448,2503–2507,2930–2934,3391–3395`, `k4_orte/maps.json:5007,5425,5820`, `data/packs/vorrat_gegner/dialogues.json:49–93,242–267,381–399`.

**NS9 · Wetherby beruft sich auf eine nie erteilte Bürgschaft.** In Fährte 53 die Aussage vertraulich halten, „Beide freiwilligen Zustimmungen …“ auslassen. Laut Schluss kannst du ihn „ohne sie festsetzen“. Nach „Die Stadt widerspricht“ sagt er mit und ohne `cwa_wetherby_buerge` auf „Wie geht es jetzt weiter?“ stets „Jemand hat für mich gebürgt.“ A (empfohlen) nach der Zusage unterscheiden. B nur die Festsetzung schildern. `k4_akte/dialog_zusaetze.json:1433–1455,1479–1495`, `k4_akte/dialogues.json:1184`, `data/calderwickAkte.js:37,70–71`.

**NS10 · Mortons Gepäckschein gilt als Beweis für Edmund.** Bei Felix „Der Koffer ohne Einweisung“ annehmen. Auf dem Schein steht „für Morton Rill“. Die Antwort kommt von Edmund, die Verknüpfung bestätigt den Anspruch und beide Ausgänge gelten Edmund. Auch EN. A (empfohlen) den Schein auf Edmund ausstellen. B die abweichenden Namen in der Antwort aufklären. `k5_nebenquests/platzierung.json:19,49`, `k5_nebenquests/case.json:248–258`, `k5_nebenquests/dialog_zusaetze.json:123,136`, `i18n/en/sichtbar.json:1148–1149`.

**NS11 · Nachgeholte Feuerabende holen abwesende Personen zurück.** Nach dem Lichtmeister-Ende und Heimkehr steht im Kahn „Zunder war seit deinem Amtsantritt nicht mehr hier“. Bei befreiter Zunder und noch offener Wachhaus-Runde schlafen → „Zunder sitzt auf ihrer umgedrehten Kiste“. Nach „Die Schicht ist vollzählig“ und Sturz schreibt Pfiff „Meine Tür bleibt zu.“ Per Pendelzug zum Speisewagen, dort die noch offene Schlussrunde auslösen → Pfiff spricht und bietet weiter den ersten Zug nach oben an. A (empfohlen) Anwesenheit und Sturz bei der Auswahl prüfen. B alte Runden als Erinnerung zeigen. `data/heimkehr.js:72`, `data/lagerfeuer.js:23,47–49,174–175,236–242`, `data/aufstieg.js:55,303`, `core/Lagerfeuer.js:91–108`.

**NS12 · Felix widerruft Orlas Abschied.** Nach „Ein Leben ohne Schmerz“, Sammler und Leitungsende meldet das Kurblatt „Orla Fencrest hat Briarholt verlassen.“ In der Kutschenhalle Felix erneut die Belege vorlegen → „Orla ist noch hier.“ A (empfohlen) das geklärte Verhör als Rückblick formulieren. B nach der Klärung ausblenden. `k5_akte/zeitung.json:49`, `k5_akte/dialog_zusaetze.json:281–312`, `k5_orte/maps.json:7118–7128`.

**NS13 · „Eins an Spieler 1 geben“ überträgt den Verband an P2.** NB1-Start, Bildschirm teilen, rechts per Gamepad Y das Inventar öffnen, dann „Spieler 1“ anklicken. Bei 8/2 Verbänden zeigt es rechts weiter ×2. „Eins an Spieler 1 geben“ bewirkt „Verband an Spieler 2 gegeben.“ → 7/3. In Chromium mit simuliertem Y-Ereignis und echten Klicks bestätigt. Anzeige und Aktion auf denselben Spieler beziehen. `world/WorldSceneSpieler.js:104,272`, `ui/UiNotizbuch.js:150,162,769` (auf `fd61d08a` zuletzt Zeile 811), `ui/UiNotizbuchReiter.js:131,173`, `core/Party.js:131–132,206–211`.

**NS14 · P2 trifft den Rivalen von P1.** Eisen und Laterne jeweils auf Sequenz 3, gemeinsames Bild. Nur P2 bedient in „Was der Junge sah“ Elsa, Mütze, Kreidezeichen, Stange und den letzten Fund mit Enter. Auf „ein Pfadgänger deines eigenen Pfades“ folgt Garrick Holm für Spieler 1 (Eisen). Im geteilten Bild bei 4/4 erscheint korrekt Ada Vellacott für Spieler 2. A (empfohlen) den Pfad des Viertels zuordnen. B die auslösende Person entscheiden lassen. `data/pfadviertelGeschichte.js:30,248–252`, `data/rivale.js:20,25`, `world/WorldSceneAktion.js:128–129`, `ui/UiNotizbuchReiter.js:564–575,588`, `core/Rivale.js:413–418`.

### KLEIN

| ID und Befund | Beleg und Fundstelle | Vorschlag |
|---|---|---|
| NL1 · Personen an zwei Orten | Nach dem Sturz Hesk am Gleisfuß und Röhrenhof, Bexley an Witwenterrasse und Archivsaal. Zwischen Bilanzen II und IV vor dem Sieg lässt sich Wetherby in Villa und Druckkammer die Akte vorlegen. In K5 nachts (`playTime=301`, `syncClock()`) bleiben alle acht `bhn_e_*`-Einwohner zusätzlich am Tagesort, etwa Mara in Stillenhäusern und Speisesaal. `data/nebenakteCw.js:98–102`, `k4_orte/platzierung.json:29–39,81–133`, `k4_akte/platzierung.json:3222–3232,3261–3271`, `k5_nebenquests/platzierung.json:722–825`, `data/buildContent.js:380–389` | A (empfohlen) zusätzliche Plätze an Tageszeit und Akt knüpfen. B einen festen Treffpunkt wählen. |
| NL2 · Gildenhinweis zu früh | Das Ritualfenster für Sequenz 3 verspricht „Ab Dunscar meldet sich die Gilde“ und verweist auf Lose und Beute. Die Ansprache beginnt für 10/10 Pfade in Calderwick, Trank- und Ritualformel kosten dort beim Krämer je 30.000. `ui/UiRitual.js:49`, `core/SeqHoch.js:360–367`, `data/pfadviertel.js:107–116` | Wie in `data/aufstiegHinweise.js:72,78` Calderwick und Krämer nennen. |
| NL3 · Marlowe empfiehlt ein Gespräch mit einem Gebäude | Nach der Bleibe zurück zum Telegramm → „Geh zum Ort „Gepäckhalle“ (Gleisfuß) und sprich mit Gepäckhalle.“ EN „talk to Luggage Hall“. `data/calderwickStory.js:347–353`, `core/Guide.js:320,328,516–520` | Für Gesprächsziele den Personennamen statt des Ortslabels einsetzen. |
| NL4 · Der Fahrplan kürzt auch Auftragslohn | Gleisfuß-Truhe → „Der falsche Fahrplan“, Fluch „20 % weniger Geld aus Kämpfen.“ Mit Eisen zählt Pritch für Aschmann 6.000 ab, gutgeschrieben werden 4.800. Auch B2 zahlt dann 12.000 vor Bonus. `data/preisAbgleich.js:105–107`, `data/calderwickErkunden.js:82–84,102`, `data/calderwickStory.js:81,207–208`, `core/GameState.js:599`, `core/Pathways.js:658` | A (empfohlen) Fluch und Auszahlungstext an den tatsächlichen Abzug anpassen. B Abzug auf Kampfbeute begrenzen. |
| NL5 · Starlings einzelner Fahrschein verdoppelt sich | Koop-Sieg über `ds_starling_gestalt` → „ein gelochter Fahrschein“, nach Sturz und Laden P1 ×2, P2 ×0. `data/starlingBogen.js:45,130,152`, `core/StarlingBogen.js:11–19`, `core/Party.js:171–175` | A (empfohlen) einen gemeinsamen Beweis, Pfadreste je Person. B zwei Fahrscheine erzählen. |
| NL6 · Das Notizbuch greift der Lösung vor | Je die ersten beiden Fakten von 14 und 24 verbinden. Schon vor dem Hofventil „Frost belohnt die Reparatur“, vor dem Eingriff „Nach dem Glasgärtner sicherst du Orlas versteckten Probenhalter.“ `k5_akte/case.json:847–857,899–909`, `ui/UiNotizbuchReiter.js:323–326` | A (empfohlen) beim Befund bleiben. B das Ergebnis erst nach Abschluss ergänzen. |
| NL7 · Die Erzählung wechselt in technische Sprache | Nach Wetherbys Kampf an der Presse den Registerrest wählen → „Wetherby bleibt ein Verhörter und wird nicht zum Kampfboss.“ An der Verteilanlage die Folgen des gewaltsamen Schließens prüfen → „der gewöhnliche Enddialog braucht diesen Kampf nicht“. `k4_akte/dialogues.json:4044–4058`, `k5_orte/dialog_zusaetze.json:82–96` | A (empfohlen) „Nur der Registerrest greift an“ und „Du kannst auch ohne Kampf entscheiden“. B Hinweise von der Erzählung absetzen. |
| NL8 · Fragezeichen und Passiv | Klammer nach Bilanz III „Wer liest die Revierakten?.“ / „Who reads the precinct files?.“ Frost am Wahl-Feuer „Jeder bekommt gefragt“. `k4_nebenquests/dialog_zusaetze.json:1984,1998,2008`, `i18n/en/kapitel45_ausbau.json:128–130`, `data/lagerfeuer.js:352`, `i18n/en/lagerfeuer.json:201` | Doppelzeichen entfernen, „Jeder wird gefragt“, EN-Schlüssel mitändern. |
| NL9 · Der Weltwandel bleibt in EN deutsch | `?hoch=laterne&seq=2` → Prüfung beginnen → „Ewige Dämmerung wirken“. Für 10/10 Pfade ergibt `lookup(s.hochWelt().text)` im englischen Wörterbuch `null`. Die drei Einzelteile sind übersetzt. `core/SeqHoch.js:109–110,184–186`, `ui/UiNotizbuch.js:209–213`, `core/I18n.js:353–359,429–434` | Die Meldung vor dem Zusammenfügen abschnittsweise übersetzen. |
| NL10 · Der Reservehinweis nennt einen anderen Ort als die Karte | S5 nennt den Kesselgrund „boiler pit“, die Karte „Cauldron Ground“, Malkins Rolle „Boiler Hollow“. Beim Röhrenhof wechseln „Tube Yard“ und „Pipe Yard“. `i18n/en/sichtbar.json:5919,1788`, `i18n/en/namen.json:119`, `i18n/en/nacht_qa.json:200`, `i18n/en/kapitel45_ausbau.json:225` | Für jeden Ort den Kartennamen übernehmen. |
| NL11 · Verkauf und Ansprache ohne Figur | Bei den zehn Gildenkrämern ist nur ein Glanzpunkt zu sehen, beim Kurgast an der Brüstung allein das Pult. Frost am Dampfrohr ist ein zweiter, nur glitzernder Gesprächspunkt. IDs in Abschnitt 9. `data/pfadviertel.js:116,147`, `k5_orte/maps.json:2518–2527,3028–3037`, `data/briarholtStory.js:124`, `world/WorldSceneAufbau.js:189–219` | A (empfohlen) Gespräch an eine sichtbare Figur binden. B Stand, Pult und Rohr kenntlich markieren. |
| NL12 · Ersatzkulisse beim Zirkelkampf | Pfandrunde besuchen, bei Garrick Holm „Kämpfen“ → `rivale_eisen_4`, `__nebel.ui.combatScene.bgImage === null`, graue Rechtecke. Bei beiden Zirkeln auch im Bühnenaufruf reproduziert. `data/calderwickZirkel.js:227–232`, `core/Rivale.js:195–205,413–419`, `world/CombatSceneBuehne.js:185–205` | A (empfohlen) Innenräume zuordnen. B vorhandene Bezirksbilder verwenden. |
| NL13 · Fünf Unterschriften führen zum leeren Schein | Vor Wetherby das obere Gleis lesen, als Heiliger Oskar, Hanna, Arvo, Dora und Berta gewinnen. Wieder „Er hält dir einen leeren Bürgschein hin.“ Vor Klinikende und kalter Leitung bleibt der Zugang zu. Der Hauptmarker zeigt richtig auf Wetherby. `data/zweiterAufstieg.js:147,275,296–300`, `data/calderwickStory.js:352–354` | A (empfohlen) bei fünf Unterschriften auf die Kur verweisen. B vorab den späteren Termin nennen. |
| NL14 · Der Reinigungshinweis führt zurück nach Kettlegate | Nach Kontrollverlust auf Sequenz 4 in Calderwick nennt das Fenster Dr. Varga und Nell. Mit `?aufstieg=calderwick&pfad=laterne` und `__nebel.state.loseControl('Probe')` ist die Heimkehr gesperrt und der Vorrat an Läutersalz leer. Über den Pendelzug wäre Hanne Saum bei den Dunscar-Treffen erreichbar. `repairOffers()` ergibt 500 Schilling. `core/Pathways.js:785–800`, `core/Heimkehr.js:15–20`, `data/dunscarZirkel.js:241–245,262`, `core/Corruption.js:174–181` | A (empfohlen) vor der Heimkehr Hanne und den Pendelzug nennen. B auf Ablegen und mitgebrachtes Salz beschränken. |

## Werkzeugläufe

| Befehl | Ergebnis |
|---|---|
| `npm ci && npm test` | 2.733 Tests, 2.730 bestanden, 0 fehlgeschlagen, 1 übersprungen, 2 TODO. Exit 0. |
| `node tools/sackgassen.mjs` | 163/174 Orte, 305/326 Aufträge, 0 hängende Schritte. 21 Aufträge ohne Start im Modell. |
| `node tools/verweise.mjs` | 0 kaputte Verweise, 26 Datenvorräte übersprungen. |
| `npm run durchspiel:node -- --seeds 1,2 --pfad eisen,kessel --bis kapitel5_done` | 4/4 bis K5. Eisen 122/122 Runden (Wahl/Winter), Kessel 127/128 (Winter/Winter). |
| `npm run build` | Vite erfolgreich in 27,86 s, 1.981 Bilder in acht Paketen. Warnungen zu Ressourcen und Paketgröße. |
| `node tools/durchspiel/browser.mjs --seed 2 --pfad laterne --bis kapitel5_done --en` | Erster Anlauf „Target crashed“ bei `wx_flossfriedhof`. Wiederholung bis Winter, 121 Runden, 133 Karten, 2.973 Knoten, 0 gemeldete EN-Lücken. Exit 1 wegen dreier Zeitüberschreitungen. |
| `node tools/durchspiel/browser.mjs --seed 3 --pfad schluessel --koop --bis kapitel5_done` | Erster Anlauf durch Neustart der Umgebung in K4 unterbrochen. Wiederholung bestanden in 693 s bis Wahl, 128 Runden, 134 Karten, 3.076 Knoten, 390 Kämpfe, 0 Browserfehler. |
| `npm run speichertest -- --bis kapitel5_done` | Eisen 1, 122 Runden, 384 Kämpfe, 40-mal gespeichert und geladen, 0 Speicherfunde. |

Chromium 158 mit Canvas, jeweils mit lokaler URL des Builds. EN wartete in K3/K4 zweimal beim Wegelagerer und in K5 bei der Motte je 60 s auf das Kampffenster. Das Bild beim Wegelagerer zeigt den Kontrollverlust, das bei der Motte den Winterepilog. Gegenprobe in EN auf Sequenz 4 mit freier Oberfläche und `__nebel.scene().startCombat(id)` ergab für `vg_all_wegelagerer` in Gestalt sofort `won`, für `bn_die_motte_im_sonntagsglas` im Palmhaus regulär Runde 1. Im Koop wurden beide Kämpfe gewonnen. Die Wartezeiten werte ich als Werkzeugbefund. `tools/durchspiel/browser.mjs:90–95,220–245`, `world/WorldSceneAktion.js:406–429`.

Das Ziel `kapitel5_done` liegt vor dem Sammler. Ein erfolgreicher Durchlauf sagt wenig über die Wegführung aus. Der Bot kann Objekte direkt wählen, Verdauung setzen und Ventile gezielt umstellen. `tools/durchspiel/bot.mjs:421–425,474,532,550–554`.

## Geprüft, kein Fehler

Für die Varianten habe ich den fertigen Inhalt über `loadContent()` aus `tests/helpers.js` geladen, Bedingungen und Folgen in `GameState` ausgewertet und Spielstände über JSON gespeichert und geladen. In den Reihenfolgetests habe ich Räume gezielt betreten und Siege gesetzt. Navigation, echte Kämpfe und Eingaben habe ich getrennt geprüft. Die Zahlen beschreiben die genannten Kombinationen.

### 1. Sturz und Einstieg in Calderwick

160/160 Kombinationen aus vier K1-Begrüßungen, vier Wexmoor-Enden, fünf Nachtzugständen und Sieg oder Niederlage. Starling erkennt die Vorgeschichte, der Fahrschein steht nur beim Sieg im Text. Nach Laden passen Pfiffs Zettel und die Karte. Der erste Marker zeigt zur Aufschlagstelle. `data/starlingBogen.js:69–95,152–159`, `data/aufstieg.js:50–65`, `core/GameState.js:720–749`.

### 2. Die Ernte der Gefallenen

Zwölf der 13 Schritte haben ein Ortsziel. Telegramm und erster Gruß bei Klammer führen über Vera, Hesk, Ida und Ruth zur gebundenen Akte. Für den Aufstieg zu Sequenz 3 verweist der Wegweiser ins Notizbuch. Nach Wand und oberem Gleis folgt Wetherby. Die Akte genügt zum Stellen, auch vor dem Aufstieg. `data/aufstieg.js:324–327,486–488,498–505`, `data/calderwickStory.js:194–197,345–354`, `core/Guide.js:622–626`.

### 3. Die Stadt ohne Unterschrift und die Viertel

96/96 Abschlüsse über sechs Reihenfolgen der ersten drei Fährten je Akt, Wetherby vorher oder nachher, vertraulich solo oder öffentlich im Koop und vier Ausgänge (Bücher, Widerspruch, Amtsinhaber, Ordnung). Nach Laden blieb die Presse zugänglich. Auch die zwölf Nebenaufträge ließen sich vor und nach der Akte in beiden Tageszeiten und mit beiden Ausgängen abschließen. 120 Zugangsproben in zehn Vierteln prüften für P1 und P2 jeweils Pfad und Sequenz. Der Prüfstein verlangt Sequenz 4. `data/calderwickAkte.js:151–156`, `data/pfadviertel.js:107–117`, `data/verdauProbe.js:70–73`.

### 4. Abschied und Linie nach Briarholt

Die erste Fahrt verlangt `won_k4s_wetherby` und ein noch offenes `k4s_linie`. Sie prüft keine Sequenz, schließt K4 ab und startet `k5_kur`. Vorher blieben die Reisebriefe in Speisewagen und Buchbinderei bei allen vier Ausgängen der Nebenakte gesperrt. Sechs Varianten mit Ida frei, fort oder ungeklärt ergaben den passenden Abschied und die Abfolge Abend, Nacht, Morgen. Nach einem Sieg über `bn_die_motte_im_sonntagsglas` im kalten Palmhaus stieg die Verdauung in 30 Solo- und 300 Koop-Konstellationen auf Sequenz 4, 3 und 2. `data/calderwickStory.js:333–336`, `data/calderwickAkte.js:139–147`, `data/zwischenszenen.js:151–166`, `core/CombatRunde.js:174–182`.

### 5. Die Kur der Gefallenen und ihre vier Enden

576/576 Durchgänge bis zum zweiten Aufstieg. Je Durchgang dieselbe der 24 Fährtenfolgen in allen fünf Akten, dazu drei Bosswege (Frieden, warm, nach Phase 1 wärmen und laden), Rohr früh im Koop oder spät solo und alle vier Enden. Bei je 125 Ventilstellungen nach III und IV blieben über Türen und Außenwege von 4.375 Startpositionen aus alle jeweils freigegebenen Räume erreichbar. NS3 betrifft die Führung.

`bha_wahl`, `bha_winter`, `bha_verwahrt` und `bha_schmerzlos` setzen schon vor dem Sammler `kapitel5_done`. Mit gelesener Leitung folgt der Sammler, nach Abdrehen endet `k5_kur` und `k6_aufstieg2` beginnt. Zusätzlich 36 ausgespielte Node-Siege über sieben Phasen, Aussaatschwarm und Sammler je Ende mit Eisen auf Sequenz 2, `cwz_verbranntes_zepter` und Heilung vor den Kämpfen. `data/briarholtStory.js:148–171,181–186`, `data/zweiterAufstieg.js:332–335`, `tools/durchspiel/bot.mjs:59–113`.

### 6. Personen, Orte und Zeit

64 geladene Kombinationen der K2-, K4- und K5-Enden ergaben passende Anzeiger und Kurblätter. Klammer und Frost reagieren am Feuer auch im Koop. Bei „Ein Leben ohne Schmerz“ passen „Turm und Garten“ zum Lichtmeister und „Amt und Garten“ zum Amtsinhaber. Ruth und Wetherby nennen beide 41 Jahre. Die zehn an der Schwelle werden als Engel der Sequenz 2 erzählt. `k5_akte/epiloge.json:110–129`, `data/lagerfeuer.js:296–302,350–356`, `data/calderwickStory.js:58,179`, `data/seq1Beyonder.js:68`.

### 7. Anrede, Begriffe und Englisch

Die geprüften direkten Anreden duzen. „Pfadgänger“, „Pathwalker“ und „Path“ passen. EN-Treffer mit geladenem Wörterbuch für 211 Aufstiegs- und Ortshinweise, 19 Hauptschritte, 73 Feuerzeilen, 22 Szenentexte zu Sturz und Abfahrt, 13 Teile der K3-Endkarte und 235 verschiedene Ritualzeilen. Die neuen Übermüdungstexte für drei bis zehn verpasste Nächte trafen in allen 16 Fällen (Hinweis und Uhr) auf EN-Schlüssel. Weitere Laufzeittexte und Begriffe siehe NL8–NL10.

### 8. Spielstände, lokale Spieler und Browser

Neun Sequenzpaare am K3-Tor geprüft, 4/4 offen und 4/5 gesperrt. Der Zug wartet auf beide. 20 Koop-Läufe mit Laden vor dem Sturz, bei Ankunft, nach dem Zettel und nach der Karte. Auch beim nachgestellten Altstand mit P2 auf Sequenz 5 half der Lastenzug. 32/32 Varianten der Linie mit beiden Auslösern und Sequenzen 2–5 überstanden Laden vor der Abfahrt, am Hof, im Bügelraum und nach der Rückfahrt. Nachgestellte Altstände ohne K3-Endkarte und K4-Auftrag starteten an der Aufschlagstelle. Bei bereits kalter Leitung kam der fehlende K6-Auftrag zurück. `core/GameState.js:702–716`. Geteiltes Bild und Browserprotokoll siehe NB1, NS13, NS14 und Werkzeugläufe.

### 9. Figuren, Gegner, Bosse und Kulissen

In Chromium für 65 Karten einschließlich warmer Fassungen geprüft. 84 Figuren-IDs, 112 Porträtdateien, 189 Dekorationen und 283 Gegner inklusive 74 Bossen oder Phasen ließen sich laden. Auch 136 Streifgegner-Ort-Paare und 359 Kampf-Ort-Paare einschließlich Wetherby und Sammler hatten Bilder. `world/Roamers.js:115–136`, `world/CombatSceneBuehne.js:185–205,246–257`.

| Ausnahme | ID und Ort |
|---|---|
| NS2 · ohne Bildteile | `bha_patient_<Name>_station` in `bh_stillenhaeuser` und `bh_stillenhaeuser__warm`. Auf (4–10,3) orla, frost, beatrice, adeline, enna, felix, mara. Auf (3–7,4) emil, lina, osric, tessa, hugo. |
| NL11 · nur Glanz bzw. Pult | `o3_<Pfad>_kraemer` in allen zehn `o3_<Pfad>` (4,21), `bha_ankunft_station` in `bh_kutschenhof` (4,3), `bho_postkartenschreiber_station` in `bh_winterpromenade` und der warmen Fassung (11,6). |
| NL12 · Ersatzbühne | `rivale_<Pfad>_<Seq>` und `rivale2_<Pfad>_<Seq>` in `treffen_cw_pfandrunde` und `treffen_cw_bleisatz`. 240/240 Bühnenaufrufe bei Tag und Nacht, Sequenz 2–4. Die Pfandrunde zusätzlich im laufenden Kampf gesehen. |
| L15 · Leihblätter | Jeweils `o3_<Pfad>` → `npc_<Blatt>`. laterne → kgl_e_laternenanzuender, faden → ez_spinnerin, maske → ez_maskenwirt, echo → ez_glockenfischer, kessel → k3e_wagenputzer_schicht, eisen → rost_schlaeger, schluessel → k3e_aufseher_a, sq_waage → fa2_bieter_witwe, sq_moor → wxn_torfgraeber, sq_uhr → uhrmacherin. `data/pfadviertelLeben.js:85–373,525`. |
