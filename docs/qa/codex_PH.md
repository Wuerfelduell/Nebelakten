# PH – Logik- und Designprüfung K1–K4-Einstieg

**Urteil zum Early Access · 7/10.** Der Schluss wirkt bewusst. Wer Starling schlägt, fährt ihm nach. Wer gegen seine Gestalt verliert, wird von ihm getragen. Dieselbe Waage erklärt, warum beide Wege im Sturz enden. Pfiffs Zettel zeigt, was die eigenen Entscheidungen unten verändert haben. Für Erstspieler liegt das größte Risiko davor. Mehrfach nennt das Spiel die Lösung, während es noch zum Ermitteln auffordert.

| Bereich | Note | STARK | MITTEL | KLEIN | Begründung |
|---|---:|---:|---:|---:|---|
| Story-Logik | 6/10 | 5 | 3 | 3 | Vier Vorgriffe schwächen die Ermittlungen und Zunder steht nach ihrem Abschied noch im Kahn. |
| Spieldesign | 7/10 | 0 | 4 | 0 | Der Hauptweg hat klare Ziele. Einzelne Übergaben und Bestätigungen sind missverständlich. |
| Visuelles Design | 8/10 | 0 | 2 | 3 | Die Bildsprache trägt bis zum Thron. Einzelne Details greifen dem Text vor oder widersprechen ihm. |
| **Gesamt** | **7/10** | **5** | **9** | **6** | **20 Befunde** |

**Stand und Grenzen.** `main` bei `d14a8f7d`, 20.12.2026. Unabhängige Prüfung von Spieltexten, Bedingungen, fertig geladenen Daten und ausgewählten Abläufen im Browser. Die Windows-Aufnahmen vom 19.12. und Zeitmarken waren in der Cloud nicht zugänglich. Ersatz gemäß Auftrag waren die 1.800 PNGs in `public/sprites/ui/scenes/kernszenen/`, Szenenaufbau, Abspieltakt und eigene Wiedergaben. Bildnummern zählen ab 01 in der jeweiligen Originalfolge. Aussagen zur Darstellung betreffen diese Fassung. Die Prüfung deckt weder aufnahmespezifische Ruckler der MP4s noch einen vollständigen manuellen Durchlauf auf allen Geräten ab.

## A · Story-Logik

### STARK

**A1 · Das Notizbuch nennt Täterinnen und eine künftige Festnahme.** Bei aktivem `case_05` vor `veiled_vey` stehen „Finde heraus, wer hinter dem Schleier steckt“ und „Stell Miriam Vey in der Resonanzkammer“ in derselben Liste. Bei `case_08` vor `link_motive` steht dort schon „Finde Miss Wrens Grund“. Bei `k2_akt4` ohne `k2_akt4_talk` und `k2_zunder_gone` soll man Zunder auf ihrem Kahn berichten und sieht bereits „Hol Zunder aus dem Wachhaus“. Erst das Gespräch mit Hale setzt die Festnahme. Auch `k4_aufstieg` nennt beim Erwachen schon die zu befreiende Ida und ihre Kiste, vor `k4s_fallbuch`. Zum Nachstellen „Aufträge“ öffnen und die offenen Schritte lesen. `src/core/GameState.js:787–788`, `src/ui/UiNotizbuch.js:681–692`, `src/data/quests.json:989,1022,1293,1309`, `src/data/wexmoor.json:789–815,11809–11811,13670–13677`, `src/data/calderwickStory.js:343–349`. **A empfohlen** – Namen und Wendungen erst nach dem zugehörigen Schluss oder Ereignis einsetzen. **B** – künftige Schritte nur als Fortschrittszahl zeigen.

**A2 · Die Anklage macht aus der Vermutung über Benji Gewissheit.** Fälle 7 und 8 offen, vor `case_78_showdown`. Für `d8_thread` Traumfäden und Schlafwandeln, für `link_motive` Pfändung und Tee verbinden. Quellen sind Nan, Molly, Geistsicht, Jasper nach beiden Vorfragen, Pfändungsbrief, Clara und Teedose. Kohlenspuren, Bettuntersuchung und Mollys Auskunft zu Benjis Auftrag auslassen. `f8` (01–40) und der lose Faden legen Benji nahe, belegen aber keinen Besuch im Kontor. Der Motivschluss nennt „ein Kind“. Unter „Es geht um St. Brigid“ steht trotzdem „Benji hat Thorne im Schlaf das Wasser gebracht“. `link_benji` ist ausdrücklich optional. Im geladenen Zustand waren `coal_prints` und `benji_missing` unbekannt, die Auswahl führte zu `showdown78`. `src/data/kernszenen.js:72`, `src/data/case_07.json:107–118`, `src/data/case_08.json:50–128,144–154,169–203`, `src/data/dialogues/fall78.json:449–517`, `src/data/quests.json:1280–1289`, `src/data/dialogues/revier.json:458–465,1379–1395`, `src/ui/UiDialog.js:79–80`. **A empfohlen** – ohne `link_benji` oder `d8_traumtuer` „ein Kind“ sagen. **B** – Marlowe nach dem Bericht selbst einen Beleg für den Namen liefern lassen.

**A3 · Der Akademieauftakt verrät Starlings Rauswurf.** Alle sechs `k2_known_*`-Viertel besuchen, am Akademietor nur Lamm begrüßen. Mit `dk2_turm` und `dk2_fremde` zu Zunder, ohne `wx_akte_starling` und `wx_wyle_student`. Sie sagt „Wenn dein Professor hier war …“. Bei weiterhin unbekanntem `wx_starling_student` erklärt `k2_a2`, zweite Zeile der Bilder 01–40, bereits „Er hat hier bei Magistra Brandt studiert und wurde hinausgeworfen.“ Danach soll man ermitteln, wer ihn kannte. `src/data/wexmoor.json:56–58,162–173,652–675,11622–11639,11760–11769,12875–12879`, `src/data/kernszenen.js:134`. **A empfohlen** – zunächst nur die Spur zur Akademie zeigen, bei belegtem Rauswurf die zweite Zeile freigeben. **B** – Zunder als Quelle für das Gerücht etablieren und die Szene als Vermutung formulieren.

**A4 · Zwei Nachtzug-Auftakte lösen die neuen Akten.** Bei Pfiff Akt 2 abschließen. `k3z_akt2_done` öffnet erst den eigenen Listeneintrag des Fahrmeisters. Schon `k3z_3`, Bilder 01–40, und die Zusammenfassung sagen „der Fahrmeister weiß nicht, dass er tot ist“. Auch die Beschränkung auf alte Sätze steht vor `k3a_31_d`. Nach `k3z_akt3_done` wiederholt sich das in `k3z_4`, Bilder 01–40, mit Vertuschung und wachsender Schlucht vor `k3a_41_d` und `k3a_42_d`. `src/data/kernszenen.js:141–142`, `src/data/packs/k3_akte/dialogues.json:174–182,206–214`, `src/data/packs/k3_akte/quests.json:158–165,235–244`, `src/data/packs/k3_akte/platzierung.json:1147–1165,1329–1342`, `src/data/packs/k3_akte/case.json:67–73,91–97,780–813`. **A empfohlen** – Trichter, Eintrag und Messnägel als Fragen einführen, Auflösung an die Schlüsse hängen. **B** – Pfiff nennt seine Theorie, die Akte verlangt ausdrücklich deren Prüfung.

**A5 · Zunder steht neben ihrem eigenen Abschiedszettel.** Nach der Befreiung aus dem Wachhaus ist `k2_zunder_free` gesetzt und `k2_zunder_gone` gelöscht. Lichtmeister werden und vor der Abreise im Torfstich wieder in den Kahn steigen. „Zunder kommt nicht mehr zum Kahn.“ Beide Epiloge bestätigen das. Mit `k2_met_zunder`, `kapitel2_done` und `k2_end_lichtmeister` liefert `sichtbar` für Zunder auf [11,6] aber weiterhin `true`. Die Interaktion heißt „Mit Juna ‚Zunder‘ Fenn sprechen“. Der Dialog zeigt dann über `lichtmeister_fort` nur den Zettel. `src/data/wexmoor.json:518–534,3271–3281,4038–4053,11524–11542,13567–13574`, `src/data/packs/k2_akte/epiloge.json:79–99`, `src/core/Testmodus.js:163–165`, `src/world/WorldSceneAufbau.js:255–269,289–292`, `src/world/WorldSceneSicht.js:44–54`. **A empfohlen** – in diesem Ende Zunder ausblenden und die Kiste mit dem Zettel am selben Feld lesbar machen. **B** – eine letzte persönliche Absage spielen und den Abschied danach in beiden Epilogen entsprechend datieren.

### MITTEL

**A6 · Barnaby ist zugleich frei und in der Nachbarzelle.** Bei aktivem `case_02` Barnaby nach dem Grund seiner Haft und nach Moll fragen. Bei Anselm und Halloway die Leuchter klären, Holt mit den zwei Quellen überzeugen. `barnaby_free` blendet Barnaby im Revier aus und in Ashgrove ein. Danach `c2_perfect` erreichen. „Moll sitzt in der Zelle neben Barnaby.“ `src/data/dialogues/revier.json:2522–2535,2623–2625,2067–2077,2215–2226`, `src/data/dialogues/ebba.json:205–212`, `src/data/dialogues/ashgrove.json:547–553`, `src/data/maps/revier.json:884–894`, `src/data/maps/ashgrove.json:586–596`, `src/data/case_02.json:81–83`. **A empfohlen** – auf die gerade frei gewordene Zelle reagieren. **B** – nur Molls Inhaftierung nennen.

**A7 · Rooks Lebenslauf folgt aus einem Dienstbuch.** Nach `briefed_03` reichen Stiefelregal und Dienstbuch für `mole` + `rook_nights`. Ohne Gespräch über den Chor ist `rook_choir` unbekannt. `rook_mole` erklärt dennoch beide Indizien für sicher. `e3`, Bilder 01–40, bekräftigt „Constable Rook sang als Junge in Veys Chor.“ Umgekehrt reicht die Chorvariante ohne Kenntnis der Fehlzeiten. `src/data/maps/revier.json:250–281`, `src/data/case_03.json:13–22,37`, `src/core/GameState.js:366–377`, `src/data/kernszenen.js:102`. **A empfohlen** – Schluss und Bildausschnitt an die belegte Spur anpassen. **B** – Rooks Vergangenheit als neue Information von Marlowe nachreichen.

**A8 · Die Abschriften wechseln die Handschrift.** Bei `c9_perfect` übergibt Marlowe schon an der Kuppel vier Abschriften. Mit `marlowe_trusts` gibt sie am Bahnsteig nochmals vier „in ihrer Handschrift“. Im Zug `fahrt_briefe` wählen. Nun liest man „Starlings Schrift ist eng und höflich“. Auch Kit und der heimliche Umschlag bei `c9_wrong` liefern Kopien. `src/data/case_09.json:192–197`, `src/data/packs/k1_finale/epiloge.json:68,78,96,114`, `src/data/uebergaenge.js:18–25,49–53,68–71`. **A empfohlen** – am Bahnsteig den vorhandenen Umschlag erwähnen und im Zug Starlings Wortwahl beschreiben. **B** – ein Original ausdrücklich beilegen und von der Abschrift unterscheiden.

### KLEIN

**A9 · Jory Pell weckt eine falsche Wiedererkennung.** In der Marsch nach `briefed_01` den Aalfänger bei „Das Lockfeuer“ treffen, später mit `k3_arrived` die Walzenstimme. Beide heißen Jory Pell und beide Geschichten handeln von nachgeahmten Stimmen. Der eine spricht über seinen Bruder Tam, der andere klopft an seinen Phonographen. Ob das derselbe Mann sein soll, bleibt offen. `src/data/nebenaufgaben.js:292–298`, `src/data/packs/k3_handel/npcs.json:74–77`, `src/data/packs/k3_handel/platzierung.json:202–212`, `src/data/packs/k3_handel/dialogues.json:1173–1179`. **A empfohlen** – bei getrennten Rollen einen Vornamen ändern. **B** – bei beabsichtigtem Wiedersehen Tam aufgreifen.

**A10 · Zunders Zettel springt vom Bahnsteig zum Turm.** Mit `k2_end_lichtmeister` liegt er „auf dem Bahnsteig … unter einem Stein“. Die Reiseszene zeigt denselben Satz „Fahr ruhig. Hier vermisst dich keiner.“ unter der Ortszeile „Wexmoor, Leuchtturm“. Das kann ein Rückblick sein, liest sich aber wie ein Ortswechsel. `src/data/uebergaenge.js:102,109–121`, `src/data/zwischenszenen.js:120–128`, erste Einstellung Wexmoor → Dunscar. **A empfohlen** – Güterbahnhof als Ort. **B** – den Turm als Blick aus dem abfahrenden Zug kennzeichnen.

**A11 · „Bis das Licht kam“ vermischt den alten Turm mit dem neuen Vertrag.** `dk2_rechnung` aus Pegel und Lichtern löst `k2e_rechnung` aus, Bilder 01–40. „Wexmoor sank jedes Jahr einen Zoll, bis das Licht kam.“ Zunder datiert das auf vor 30 Jahren, Sedge und `wx_tower_strangers` beschreiben bereits 300 Jahre Fremdenlicht. Das später in Lucents Haus beschlagnahmte Hauptbuch erklärt die neuen Zahlungen und „ein Jahr ohne Sinken“. Die Formulierung beim ersten Schluss legt dagegen nahe, damals sei der Turm angezündet worden. `src/data/wexmoor.json:92–106,255–264,312,449–458,11709,11718`, `src/data/kernszenen.js:158`. **A empfohlen** – „Vor dreißig Jahren hörte Wexmoor auf zu sinken“ und dann die Bezahlung mit Licht. **B** – vom veränderten Preis des Lichts sprechen und die Vertragsdetails dem Hauptbuch überlassen.

## B · Spieldesign

### MITTEL

**B1 · Barnabys Auftrag schickt dich zum suspendierten Holt.** `barnaby_case` offen lassen, `c3_holt` wählen, nach dem Epilog beide Leuchterbelege sammeln. `holt_suspended` blendet Holt aus. `questTarget` ergibt zugleich `id=marlowe` und „Leg Sergeant Holt die Beweise vor“. Marlowe selbst sagt erst „Holt ist fort“, dann „Holt soll ihn rauslassen“. Sie schließt den Auftrag ab. `src/data/case_03.json:46`, `src/data/maps/revier.json:865`, `src/data/quests.json:460`, `src/data/dialogues/revier.json:405–414,770–786`, `src/core/Guide.js:453–470`, `src/ui/UiHud.js:98`. **A empfohlen** – bei Suspendierung Marlowe als Ziel und Price für die Freilassung nennen. **B** – durchgehend „im Revier“ und „die Wache“ verwenden.

**B2 · Ein widerlegter Verdacht löst sofort eine Festnahme aus.** In Fall 8 bei Jasper „Miss Wren sagt, du lockst die Kinder weg“ wählen. `piper_home` setzt `piper_lure` auf `refuted`. Bei Marlowe unter „Es geht um St. Brigid“ die erste Antwort anklicken. `end_piper` setzt direkt `c8_piper`. Der schlechte Ausgang wird später klar, aber die Anklage übernimmt den Widerlegt-Status nicht. Für die frühe Tee-Lösung gibt es bereits „Ich suche weiter“. `src/data/case_08.json:7–12,74–79,259–272`, `src/data/dialogues/fall78.json:448–455,489–493`, `src/data/dialogues/revier.json:1371–1378,1410–1413,1428–1439,1491–1494`, `src/ui/UiDialog.js:54,179–182`. **A empfohlen** – „Widerlegt“ an der Aussage und eine Rückfrage. **B** – nach dem Gegenbeweis ausdrücklich „Trotzdem beschuldigen“ anbieten.

**B3 · Starling wiederholt seine Begrüßung direkt vor dem Kampf.** Mit `k3_starling_suche`, drei Spuren und `k3r_gott_gehoert` am Endbahnhof Feld `[8,10]` lesen, dann mit `auf_starling_gesehen` dort den Kampf starten. Beide Texte beginnen mit „Starling steht am Ende des Bahnsteigs“ und derselben persönlichen Rückblende aus `dsIntro`. So wirkt der Kampfbeginn wie ein Neustart. `src/data/aufstieg.js:296`, `src/data/starlingBogen.js:69–77,95–96,119,183–187`, `src/world/WorldSceneAktion.js:192`, `src/world/CombatScene.js:117–118`. **A empfohlen** – im Kampf auf die letzte Bemerkung antworten lassen. **B** – die Rückblende auf den Kampf verlegen, am Gleis den Zug und den Wexmoor-Abschied ausspielen.

**B4 · Die vollständige Enthüllung kann vor ihrem ersten Teil laufen.** Bei offenem Notizbuch konkurrieren pro Szene eigene 300-ms-Timer. Im Browser mit frischem K1-Stand `ui.openNotebook('quests')`, dann `ui.state.addConclusion('tower_lair')` und nach 765 ms Wartezeit `ui.state.addConclusion('felix_thief')` auslösen. Weitere 140 ms warten, dann `ui.close()`. Im Browser lagen die Ereignisse tatsächlich bei 0, 826 und 1.030 ms. `e4` ab Bild 01 startete bei 1,329 s, `e4__tower_lair` ab Bild 15 erst bei 8,900 s. Gegenprobe mit simulierten Timern und Schlüssen bei 0/770 ms. Schließen bei 980 ms gibt der Vollszene Vorrang (1.070 vor 1.200 ms), bei 1.120 ms startet der Teil zuerst. `src/ui/UiNotizbuchReiter.js:426–439`, `src/core/GameState.js:344–349`, `src/ui/Ui.js:174,761–771`, `src/data/kernszenen.js:104–106,180–192`. **A empfohlen** – eine gemeinsame Warteschlange in Auslösereihenfolge. **B** – beim Öffnen prüfen, ob eine vorgemerkte Vollszene den wartenden Teil bereits umfasst.

## C · Visuelles Design

### MITTEL

**C1 · Die Turm-Teilenthüllung zeigt schon den Chor aus Glas.** In Fall 4 nur `mott_plan` und `ezra_tones` sammeln und `tunnel_route` + `tower_tones` verbinden. `tower_lair` ist neu, `glass_vials` noch unbekannt. Die Zeile beschreibt den Gaskanal. In `e4__tower_lair`, Originalbilder 15–40, leuchten sechs Fläschchen unter der Glocke gemeinsam auf, gut sichtbar in 21, 27 und 35. Das zeigt einen Teil der separaten Erkenntnis `vials_choir`. Die Öffnungsreihenfolge bleibt offen. Bei 960 × 540 überdeckt die Textzeile zudem die unteren Glashälften. `src/data/case_04.json:115–137,242–269`, `src/data/kernszenen.js:104–106`, `src/data/kernszenenTakt.js:16`, `src/style.css:2168–2193`. **A empfohlen** – für den Teil den Ausschnitt auf Rohr, Uhr und Glocke legen. **B** – eine eigene Kanalansicht verwenden und die synchronen Lichtpunkte für den belegten Chor aufheben.

**C2 · Drei Teilenthüllungen enden mit über drei Sekunden auf demselben Motiv.** Mit Standardlesezeit, ohne Eingabe und jeweils nur dem genannten Schluss bleibt bei `e2__vey_motive` nach 2,610 s Bild 40 noch 3,476 s stehen. Bei `e5__voice_bell` hält Bild 18 für 3,224 s, bei `e6__thirteenth` Bild 40 für 3,158 s. Die Kamera fährt weiter. Die neue Taktdehnung greift, erreicht bei diesen Teilen aber ihr Limit von 1,5. `src/data/kernszenen.js:19–30,98–114`, `src/data/kernszenenTakt.js:14,17–18`, `src/ui/Zwischenszene.js:29,39–62,500–519,558–565`. **A empfohlen** – die Bewegung im jeweiligen Ausschnitt mit eigenen Zwischenbildern bis näher ans Leseende führen. **B** – für diese Teile einen individuellen Takt festlegen. Lesezeit beibehalten, keine Rückwärtsschleife.

### KLEIN

**C3 · Die stehende Uhr wirkt nach dem Schnitt verstellt.** Marlowe nennt 3:33. `f4` zeigt die Uhr in Bild 24 von außen passend, in 25–40 neben der Glocke spiegelverkehrt wie ungefähr 8:27. `e4`, Bilder 15–40, übernimmt die Innenansicht. Eine Rückansicht ist räumlich plausibel, der Wechsel ist bei einer ermittlungsrelevanten Uhrzeit schwer zu erkennen. `src/data/dialogues/revier.json:802`, `src/data/kernszenen.js:68,104–106`, `src/data/kernszenenTakt.js:6,16`. **A empfohlen** – auf der Rückseite die Achse deutlicher als Mechanik zeigen. **B** – die Zeit nur außen zeigen.

**C4 · Die Signale laufen als Welle.** Mit Start von `k3_starling` sagt die Meldung „gleichzeitig auf Grün“. In `k3_nacht` ist in Bild 08 links Grün, rechts Rot, in 14 alles grün. Der Untertitel selbst passt. `src/data/aufstieg.js:74–76`, `src/data/kernszenen.js:144`, `src/data/kernszenenTakt.js:43`. **A empfohlen** – die markante Welle behalten und „gleichzeitig“ durch „eins nach dem anderen“ ersetzen. **B** – alle Lampen in demselben Bild umschalten.

**C5 · Im englischen Spiel wechseln zwei Spitznamen.** `k2_a1`, Bilder 27–40, führt „Zunder of the Soot Society“ ein. Das Ziel lautet „Follow Tinder“, später „Tell Zunder“. In `k3_starling` steht „Ask around: Pfiff“, die Figur heißt „Ansel ‘Whistle’ Cedrow“. `src/i18n/GLOSSAR.md:65,80`, `src/i18n/en/kernszenen.json:6`, `src/i18n/en/kapitel2_wexmoor.json:487,836,972`, `src/i18n/en/starling_bogen.json:65`, `src/i18n/en/story_umbau.json:50`, `src/i18n/en/kapitel3_akte.json:47`, `src/core/I18n.js:125–136`. **A empfohlen** – die drei englischen Ziel- und Szenentexte auf Tinder und Whistle vereinheitlichen. **B** – falls beide Namen relevant sind, beim ersten Treffen einmal beide nennen.

## Werkzeugläufe

| Befehl oder Prüfschritt | Ergebnis |
|---|---|
| `npm ci --no-audit --no-fund && npm test` auf Ausgangsstand `7c6df005` | 27 Pakete installiert. 2.634 Tests, 2.629 bestanden, 2 fehlgeschlagen, 1 übersprungen, 2 TODO. Beide Fehlschläge betrafen ganze Testdateien. |
| `node --test --test-concurrency=1 tests/alte_spielstaende.test.js tests/durchspiel_gesamt.test.js` | 160 bestanden, 0 fehlgeschlagen. Der parallele Erstlauf bleibt als fehlgeschlagen protokolliert. |
| `node --test --test-concurrency=1 tests/kernszenen.test.js tests/typografie_zitate.test.js` auf `d14a8f7d` | Beide zwischenzeitlich geänderten Testdateien, 10 bestanden, 0 fehlgeschlagen. Kein zweiter Volltest. |
| `node tools/verweise.mjs` | Kaputte Verweise 0, übersprungene Datenvorräte 26. |
| `node tools/sackgassen.mjs` | Orte 163/174, Aufträge 305/326, hängende Schritte 0. Optimistische Suche. Die nicht erreichten Enden gehören zu K6. |
| `GOMAXPROCS=2 NODE_OPTIONS=--max-old-space-size=4096 taskset -c 1,2 npm run build` | Auf `d14a8f7d` erfolgreich in 2 min, 1.981 Bilder in acht Paketen. Vite meldete große Pakete und Bildpfade, die erst zur Laufzeit aufgelöst werden. Frühere Versuche parallel zum Volltest endeten mit Status 137. |
| Geladene Inhalte wie in `tools/verweise.mjs:91–92` | `loadContent()`, `GameState.meets`, `combine`, `questTarget` und Szenenfunktionen für die genannten Zustände geprüft. 24 Kombinationen für Rückblenden einschließlich beider Kampfvarianten, 20 für Thron und Karte. Das sind gesetzte Testzustände, keine 44 Durchspiele. |
| Kahn im gebauten Spiel, `state.sichtbar(npc)` und `state.pick(content.dialogues.zunder.start)` | Vier K2-Enden je mit und ohne `k2v_zunder_vertraut`. Achtmal sichtbare Figur, zweimal `lichtmeister_fort` statt Gespräch (A5). |
| Bild- und Textprüfung | 45 Folgen × 40 Bilder zu 480 × 270, 1.755 Nachbarvergleiche. 57 Szenen-IDs einschließlich der zwei Thronfassungen, zusätzlich Koop-Texte. 114 von 114 Schlüsseln aus `ksAlleTexte()` im EN-Szenenwörterbuch. |

## Geprüft, kein Fehler

Die folgenden 13 Abschnitte halten die Gegenproben fest. Verweise auf A–C zählen keinen Befund doppelt.

### 1 · Tote, Vermisste und Haft

Alle 32 K1-Enddatensätze mit ihren Folgen abgeglichen. Die Kennungen in der Tabelle sind die Endungen nach dem jeweiligen Fallpräfix, etwa `c1_half`.

| Fall | Geprüfte Ausgänge | Gegenprobe |
|---|---|---|
| 1 | good, half, drowned | Elias gerettet oder tot. Edmund unterscheidet beides in `src/data/dialogues/fall78.json:98–114`. |
| 2 | perfect, good, runaway, anselm | Hester gerettet, stumm gefunden oder weiter vermisst. `c2_wrong` trennt die beiden Verlustfälle in Kurier und Gerede. Anselms Kassenbuch entlastet ihn. Moll siehe A6. `src/data/case_02.json:81–92`, `src/data/packs/lore/zeitungen.json:102–129`, `src/data/packs/lore/gerede.json:48–55`. |
| 3 | perfect, good, holt | Rook verhaftet oder fort, Holt suspendiert. `src/data/case_03.json:44–46`, `src/data/packs/lore/zeitungen.json:172`. Ausnahme B1. |
| 4 | perfect, good, early, mask | Felix oder Jonas Pell verhaftet. Die frühe Festnahme garantiert keine Stimmenrückkehr. `src/data/case_04.json:299–354`, `src/data/packs/lore/zeitungen.json:194–245`. |
| 5 | perfect, good, early, rust | `vey_arrested` sperrt die Vey-Anklage in Fall 9. In Pfahldorf braucht Miriam `vey_fled` und `k2_akt3_done` vor `kapitel2_done`. `src/data/dialogues/revier.json:1553–1557`, `src/data/wexmoor.json:6546–6561`. |
| 6 | perfect, good, early, seer | Mews oder Orsolya abgeführt. Schattenverlust und Festnahme sind getrennt. `src/data/case_06.json:221–279`, `src/data/packs/lore/zeitungen.json:325–375`. |
| 7 und 8 | heir, wren sowie perfect, good, early, piper | `c7_wren` liegt in `src/data/case_08.json:273`. Benji gefunden oder verloren, falsche Haft für Edmund oder Jasper möglich. Beim Laden werden Edmund, Wren und Jasper am bisherigen Platz je nach Festnahme ausgeblendet. `src/data/questPacks.js:7–9,79–82`. |
| 9 | perfect, good, early, vey | Starling entkommt, die Fahndung variiert. Der Zweig mit Kit erklärt auch vorherige Haft, `src/data/packs/k1_finale/epiloge.json:68–78`. |

K2 und K3 sind in Abschnitt 6 aufgeschlüsselt. Gallowmeres Auftritt als Toter gehört zum Rätsel. Relevant ist der Zeitpunkt der Auflösung in A4.

### 2 · Namen und Rollen

Elias, Josiah und Edmund Thorne sind unterscheidbar. Die Verwandtschaft wird angesprochen (`src/data/dialogues/fall78.json:98–114`). Die Zuweisung von „L.“ zu Ilse Brandt folgt aus Befehlen und Briefen (`src/data/wexmoor.json:401–410`). Namensrisiken stehen in A9 und C5.

### 3 · Geografie

Kanal und Friedhof in Kettlegate, Nachtzug über das Moor, Güterbahnhof und Kahn in Wexmoor, Kalkberge zum Endbahnhof, Sturz zum Gleisfuß. `k2_meer` beschreibt ausdrücklich das Moor. Die Torfstecherin erklärt die Moorflut. `src/data/uebergaenge.js:49,65,76–78,103,127,155`, `src/data/zwischenszenen.js:129–149`, `src/data/aufstieg.js:17`. Ortszeile siehe A10.

### 4 · Zeitlinie

Herbst und die zwölfjährige Serie in `src/data/case_01.json:15,22,62` sind vereinbar. Die drei Wochen auf Kits Kahn sind in `src/data/wexmoor.json:540–561` erzählt. Die seit siebzig Jahren eingestellte Strecke steht sowohl im Aushang als auch in `k3z_1`, Bilder 01–40 (`src/data/packs/k3_akte/case.json:175`, `src/data/kernszenen.js:139`). Die mehr als fünfzig Jahre seit Starlings Studium und Brandts Vierzigjahresprognose bezeichnen verschiedene Zeiträume (`src/data/wexmoor.json:58,306`). Auch EN verwendet für den Rauswurf „more than fifty years ago“ (`src/i18n/en/story_umbau.json:23`). Der ältere Schlüssel mit dreißig Jahren in `src/i18n/en/kapitel2_wexmoor.json:841` passt nicht auf den aktuellen deutschen Satz. Zum Pegel siehe A11.

### 5 · Wissen und Teilenthüllungen

Für `e2`, `e4`, `e5`, `e6`, `e7` und `e8` beide Reihenfolgen mit `kernszeneFuer` getestet. Zwölfmal zuerst die passende Teil-ID, danach die volle ID und nach gesetzter Sichtmarke keine erneute Auswahl. `e7__d7_child`, Bilder 01–16, zeigt nur Schacht und Spuren. `e7__d7_canal`, 17–40, ergänzt die Wasserherkunft. `src/data/kernszenen.js:97–129,180–192`. Bildinhalt und Abspielreihenfolge sind getrennt zu prüfen, siehe C1 und B4.

### 6 · Abschiede, Anreise und Ende

- **K1.** `k1_flucht` bei `c9_wrong` und `star_shattered` endet mit Bild 26, vor Marlowes Auftritt. Bei `c9_early` deckt sie die Fahrt, bei `c9_perfect` auch den Abschied. Namentliche Briefzuordnung nur mit `d9_falle` oder `marlowe_trusts`. Die Rückblende unterscheidet Sieg, Niederlage, falsche Frau und leere Kuppel. `src/data/kernszenen.js:82–90`, `src/data/packs/k1_finale/epiloge.json:68–114`, `src/data/starlingBogen.js:69–95`.
- **K2.** `rein` führt von Brandts Haft über Marlowes Telegramm zu Hales Forderung, mit `k2_starling_witness` samt entkommenem Zeugen. `moor` führt vom gelöschten Feuer zu Zunders Frage nach der genauen Zahl. `lichtmeister` hat Starlings Brief und Zunders Absage. `meer` lässt Brandt im Amt und führt über Kit zur Kalkbahn. Die vier Zeitungsvarianten passen. Zur Figur am Kahn siehe A5. `src/data/wexmoor.json:473–561`, `src/data/packs/lore/zeitungen.json:620–676`, `src/data/uebergaenge.js:85–121`, `src/data/starlingBogen.js:83–95`.
- **K3.** Eine Niederlage gegen die Menschenform erlaubt einen neuen Versuch. Sieg über die Gestalt führt über Schaffner und Zug, Niederlage mit `auf_verbrannt` direkt in die Reise. `k3_thron_s` und `k3_thron_n`, je Zug 01–40 und Waage 01–40, unterscheiden Nachfahren und Getragenwerden in Einzahl und Mehrzahl. Danach folgen Sturz, Aufprall, Pfiffs Zettel und Kapitelkarte. Alle vier Nachtzugenden und die offene Akte liefern eigene Zettel. Das Schließen der Karte startet `k4_aufstieg` mit der Aufschlagstelle als erstem Ziel. Die Karte nennt ausdrücklich das Ende des Early Access und die Möglichkeit weiterzuspielen. `src/data/starlingBogen.js:119–125,152–161,186–209`, `src/data/kernszenen.js:42–56`, `src/data/zwischenszenen.js:140–151`, `src/data/aufstieg.js:37–65,335`, `src/core/GameState.js:721–749`.

### 7 · Ziele und Wegweiser

- **K1.** `questTarget` überspringt überholte optionale Schritte. Das HUD nennt bei verborgenen Zielen die Geistsicht, bei Sperren die Bedingung. `src/core/Guide.js:453–470`, `src/ui/UiHud.js:81–98`. Ausnahmen A1 und B1.
- **K2.** Die vorläufige Gleichsetzung in `k2_a3` folgt dem Schluss `dk2_lucent`. Zunder verlangt vor Akt 5 die Rettung und die drei Schlüsse zu Brandt, Motiv und Auslieferung. `src/data/wexmoor.json:11576–11610`, `src/data/kernszenen.js:135–137`.
- **K3.** Sequenz 4 für alle, dann drei verschiedene Spuren. Mit `k3_starling_suche`, `k3r_gott_gehoert` und drei Spuren zeigt das Ziel bereits auf `ds_starling_kampf`. Am selben Feld [8,10] ist erst der Bahnsteig lesbar, dann der Kampf sichtbar. Solo wechselt das Ziel bei `starling_k3_sieg` zum Schaffner, bei `auf_schaffner_p1` zum Zug. `src/data/aufstieg.js:82–98,110–116,138–145`, `src/data/starlingBogen.js:184–209`, `src/data/kernszenen.js:151–152`.
- **K4.** Aufwachen, Telegramm und Bleibe stehen vor dem Gang zu Vera. Das Fallbuch bestätigt die zwölf gestrichenen Namen des Auftakts und verweist auf Hesk im Röhrenhof. `src/data/calderwickStory.js:142–144,343–348`, `src/data/kernszenen.js:145`.

### 8 · Unwiderrufliche Entscheidungen

An beiden Bahnhöfen stehen Warnung und „Noch nicht“ nebeneinander, auch bei falscher Anklage und allen vier K2-Abschieden. `src/data/uebergaenge.js:27–28,35–36,43–44,121–122`. Bei ungenügend belegten Fäden nennt Marlowe die nötigen zwei Quellen je Schluss. Beim frühen Zugriff warnt sie, dass der Junge vermisst bleibt, und lässt weitersuchen. `src/data/dialogues/revier.json:1419–1439`. Zur abweichenden Beschuldigung siehe B2.

### 9 · Belohnungen und Rhythmus

Bestätigung, Widerlegung, Schluss, Ansehen und Auftragsende geben direkt Rückmeldung (`src/ui/Ui.js:166–179`). Die Geldwerte für früh/gut/perfekt steigen in Fall 4 von 15 über 25 auf 40, in 5, 6 und 8 von 15 über 30 auf 50. Kamera und Traumspule kommen bei perfekter Lösung hinzu. Fall 9 gibt für gut/perfekt 40/80. `src/data/case_04.json:299–340`, `src/data/case_05.json:207–247`, `src/data/case_06.json:221–265`, `src/data/case_08.json:206–255`, `src/data/case_09.json:207,231`. Lichtmeister bringt 150 statt 90 vor Gericht, kostet aber Zunders Vertrauen und 20 Ansehen, vor Gericht gibt es 45 Ansehen dazu (`src/data/wexmoor.json:473–539`). Das vermittelt den Preis der Entscheidung. Zum Rhythmus am Gleis siehe B3.

### 10 · Spielfluss und Auslöser

Fallauftakte enden mit `kapitel1_done`, die Flucht bleibt bis `k2_arrived` verfügbar. Die Folgekapitel prüfen ihre jeweilige Endmarke. `auf_starling_gesehen` verhindert ein nachträgliches „Dort wartet Starling“. Die Sichtmarke wird beim Vormerken gesetzt. Bei offenem Notizbuch wartete die Szene im Browser. Dieselbe Abfrage erfasst Dialoge, Ladebild und laufende Reise. `src/data/kernszenen.js:75,82,127,146–166,180–198`, `src/ui/Ui.js:174–178,754–771`. Zum Wettlauf zweier wartender Szenen siehe B4.

### 11 · Bildinhalt, Schnitte und Lesedauer

| Umfang | Gegen Untertitel, Auslöser und Fallinhalt geprüfte Folgen |
|---|---|
| K1 · 32 | `f1` bis `f9`, `k1_flucht`, `e1` bis `e10` und die zwölf Teile aus Abschnitt 5 |
| K2 · 13 | `k2_a1` bis `k2_a5` und `k2e_` mit erwartet, turm, rechnung, jagd, brandt, ausgeliefert, fremde, warum |
| K3/K4 · 12 | `k3_auftakt`, `k3z_1` bis `k3z_5`, `k3_nacht`, `k3_bahnsteig`, `k3e_vorhauer`, `k3_thron_s`, `k3_thron_n`, `k4_auftakt` |

**Sprünge.** Pro Bildpaar den absoluten Unterschied aller RGB-Kanäle über 480 × 270 Pixel gemittelt (0–255). Innerhalb jeder Folge alle dekodierten Bilder auf Gleichheit geprüft. Keine exakte Wiederholung, auch kein A–B–A. Die stärksten Wechsel sind erkennbare Schnitte. `k2e_brandt` wechselt von den Schriftstücken zum Siegel und weiter zur Linse (14→15 und 26→27, 75,67 und 75,37, je 300/500 ms). Es folgen `k2_a2` 14→15 mit 65,78, `k4_auftakt` 16→17 mit 63,41 und `e6` 28→29 mit 61,06. Bei zwei Haltezeiten unter 200 ms führt `k2_a1` 23→24 mit 34,51 (100/90 ms). Der Steckbrief wird rasch nach rechts gezogen. Bei der Sichtprüfung kein unbeabsichtigter Rücksprung erkennbar. `src/data/kernszenenTakt.js:18,23,26,31,47`.

**Takt.** Bei Standardtempo dauert jede Zeile 1.600 ms plus 42 ms je Zeichen, begrenzt auf 2.600 bis 7.000 ms. Zum Lesen kommt 1 s Vorlauf. Die Einstellung endet frühestens 1,5 s nach Erreichen des letzten Bildes. Nach Rundung und Addition der gedehnten Einzelzeiten bleiben bei `k3_thron_s` solo für Bild 40 der Waage noch 1,746 s Standzeit. `src/ui/Zwischenszene.js:29–62,500–519,558–565`. Die Ausnahmen stehen in C2.

**Browserprobe.** Im gebauten Spiel bei 960 × 540 über `window.__nebel.ui.zwischenszene(window.__nebel.kernszene(id), () => {})` die Szenen `f4`, `e4__tower_lair`, `k3z_3`, beide Thronfassungen und `k4_auftakt` aufgerufen. In diesen Stichproben waren die deutschen Zeilen lesbar. Zur Überdeckung siehe C1, zu Bild und Text A3, A4, A7, A11 und C3–C4.

### 12 · Bildsprache und Figuren

Gleiches Grundraster, kalte Nachtfarben und warme Lichtquellen verbinden die Kapitel. Zunders braune Jacke bleibt zwischen Kahn und Wache erkennbar (`k2_a1` 40, `k2_a4` 25). Marlowes dunkler Mantel und hochgestecktes Haar (`k1_flucht` 40), Veys Schleier (`e5` 40) und Brandts helle Haare an der Linse (`k2e_brandt` 36) trennen die Silhouetten. Mehrere Szenen zeigen nur Gegenstände oder Rückenansichten, Gesichtskontinuität ist dort nicht beurteilbar. In `f9` und `e10`, je 01–40, stehen Kuppel und Briefe im Vordergrund. In Bild 40 von `k3_bahnsteig` trägt Starling einen hellen Mantel ohne sichtbare okkulte Zeichen. Der Gestaltwechsel ist im Kampf getrennt (`src/data/kernszenen.js:73,82–90,108–109,122–125,133–136,151–152,160`, `src/data/starlingBogen.js:117–125`).

### 13 · Oberfläche und Sprache

Dunkle Fenster, helle Schrift, Messing für Akzente und getrennte Warnfarben sind in Menü, HUD, Dialog, Notizbuch und Kampf wiedererkennbar. Die Kapitelkarte folgt Pfiffs Zettel. `src/style.css:2–17,115–146,314,1485–1486,2168–2193`, `src/ui/TitleMenu.js:207–221`, `src/ui/UiHud.js:98`, `src/ui/UiDialog.js:137`, `src/ui/UiNotizbuch.js:681–692`, `src/ui/UiKampf.js:44–63`, `src/ui/Ui.js:706–712,718–734`. Bei `f4` nach 2,1 s, Bild 13, war „Weiter“ mit E bzw. A abgedunkelt. E ließ die Einstellung laufen. Nach den 6,26 s Bildfolge ist Weiter wieder aktiv. Überspringen hat eine eigene Einsekundensperre. `src/ui/Zwischenszene.js:523–525,585–599`, `src/data/kernszenenTakt.js:6`. Englische Benennungen siehe C5.
