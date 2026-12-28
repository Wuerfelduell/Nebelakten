# QA – Logikprüfung Kapitel 1 bis 3

## 1. Kurzfazit

Die Haupthandlung trägt bis zum Sturz nach Calderwick. Die größten Lücken entstehen, wenn du Spuren in anderer Reihenfolge sammelst. Mehrfach verrät die Spielfigur selbst die noch offene Lösung.

| Kapitel | Note | Urteil |
| --- | --- | --- |
| K1 · Kettlegate | 7/10 | Die Täter sind auf den vollständigen Spurenwegen erschließbar, doch kurze Wege nehmen Rook, Mews und einzelne Beweisglieder vorweg. |
| K2 · Wexmoor | 7/10 | Alle vier Ausgänge haben passende Folgen, doch du kannst Brandt mit einem Schriftvergleich überführen, ohne die Schriftstücke zu sehen. |
| K3 · Dunscar bis K4 | 8/10 | Rache, Thron und Sturz greifen ineinander, während einzelne Rückblicke und der Koop-Dialog mehr Wissen voraussetzen als erworben wurde. |

**Prüfstand** · `main` bei `810314be`. Fertige Inhalte über `tests/helpers.js` mit `loadContent()` und dem Inhaltsbau in `src/data/buildContent.js` geladen. Beispielzustände in Node mit `GameState` geprüft, darunter Kombinationen, sichtbare Antworten und Folgeziele. Keine lückenlose Browserpartie. Englisch stichprobenartig an logikrelevanten Stellen. Frühere Befundüberschriften aus NY, PH und PO abgeglichen.

## 2. Befunde

Pfade ohne `src/` gelten ab `src/data/`. `!` bedeutet „fehlt“. In jedem Befund ist **A** der empfohlene kleinste Eingriff, **B** eine Alternative. Die Vorschläge lassen Entscheidungen und Spielwerte offen.

**Leseschlüssel** · Schon eine Quelle je Seite eines zulässigen Paars reicht für eine Schlussfolgerung. Für „sicher“ genügt ein passendes Paar mit je zwei Quellen. Weitere mögliche Wege müssen nicht belegt sein. Eine Bedingung am Folgeknoten schützt den sichtbaren Antworttext nicht. Siehe `src/core/GameState.js:217–224,283–285,365–377,450–451,539–543` und `kernszenen.js:207–218`.

### K1 · Kettlegate

#### BRUCH

**QA-K1-01 · Fall 3 verrät Täter und Treffpunkt im Revier**

`dialogues/revier.json:407–414,741–762` · `case_03.json:26–27,37–38`

Direkt nach der Einweisung mit aktivem `case_03`, `!case_03_raid` und ohne neue Spur bei Marlowe zur Beschuldigung gehen. Neben Holt steht bereits „Constable Rook. Und der Chor trifft sich im Lagerhaus 7 am Kanalhafen.“ Erst nach der Auswahl prüft das Spiel, ob `rook_mole` und `choir_docks` sicher sind. Auch wer bei `unsure3` landet, kennt nun die Adresse.

**A** Die Rook-Antwort bis zum Ortsfund auf den Namen begrenzen. **B** Die gesamte Aussage aus den beiden ermittelten Teilen aufbauen.

**QA-K1-02 · Fall 6 identifiziert den namenlosen Mann mit dem Stativ**

`dialogues/revier.json:1159,1204–1209` · `maps/ballsaal.json:91–108` · `case_06.json:22–24,69,105,171–180` · `dialogues/fall6.json:170,205` · `kernszenen.js:136–138`

Mit `case_06` zuerst zu Lady Ashcombe. `list_seen` und `ashcombe_shadow` ergeben `thirteenth`, vor dem Atelier, ohne `orsolya_mews` und `abel_drive`. Die Liste fragt eigens, wer der Mann war. Die Kerze zeigt den fehlenden Schatten der Gastgeberin. Das Buch nennt Lucan Mews, die Teilsequenz kennt sogar seinen eigenen fehlenden Schatten.

**A** In beiden Texten zunächst nur den nicht gelisteten Mann benennen. **B** Die Liste um eine identifizierende Notiz ergänzen und den Schattenbefund einer Beobachtung von Orsolya oder Abel vorbehalten.

**QA-K1-03 · Fall 8 legt Wren eine noch ungehörte Aussage in den Mund**

`dialogues/fall5.json:401–421` · `maps/ashgrove.json:614–623` · `case_08.json:62–78` · `dialogues/fall78.json:325–329,443–457`

Nach Nan (`briefed_08`, `case_08` aktiv) direkt zu Jasper, `!wren_piper`, `!piper_home`. „Miss Wren sagt, du lockst die Kinder weg“ ist wählbar. Nan nennt die Flöte und berichtet, Wren halte Benji für weggelaufen. Den Vorwurf gegen Jasper äußert Wren erst im Heim.

**A** Zunächst nach der nächtlichen Flöte fragen. **B** Den Vorwurf mit `wren_piper` anbieten und vorher Nans Beobachtung zitieren.

#### UNSTIMMIG

**QA-K1-04 · Fall 1 setzt die Deutung des Siegels voraus**

`maps/ashgrove.json:115` · `dialogues/ashgrove.json:48–53,65–72,201,234,689–694,767–771` · `case_01.json:29–38,69–70`

`wax_seal` und `greta_grey_woman` vor `chapel_choir` verbinden. Das Auge ist noch unbestimmt, Greta kennt den Nachnamen der Besucherin. `vey_sigil` nennt den Chor, Miriam und deren Anwesenheit an der Brücke. Mit Ansehen ab 20 genügt statt Gretas Aussage sogar das namenlose `lamp_logbook`. Selbst Gretas spätere Erklärung des Zeichens belegt nur die Verbindung zum Chor.

**A** Die Frau als Spur führen und die Anwesenheit offenlassen. **B** Die genaue Zuordnung erst nach Gretas Symbolauskunft ausspielen.

**QA-K1-05 · Fall 2 macht aus Molls Silber eine belegte Zahlung Veys**

`case_02.json:20–36,71–72` · `dialogues/ebba.json:398,439` · `maps/revier.json:153–171`

`moll_shovel` und `anselm_silver` ergeben `grave_for_vey`. Auch mit `ivy_saw_moll` und `choir_members` (Archiv ab Ansehen 50) dazu ist die Kombination sicher, ohne `vey_payment`, `barnaby_silver` oder Geständnis. Die Akte belegt Molls alte Schuld bei Vey. Wer ihm jetzt Geld gegeben hat, bleibt offen.

**A** Die Bezahlung als Verdacht formulieren. **B** Anselm ein konkretes Merkmal des Chorsilbers nennen lassen.

**QA-K1-06 · Fall 3 verschmilzt zwei alternative Rook-Spuren**

`case_03.json:13–22,37` · `kernszenen.js:126`

`fenwick_fibres` und `duty_roster` reichen für `rook_mole`. Buch und Szene wissen damit schon von Rooks Kindheit im Chor. Umgekehrt ergänzt das Buch bei `fenwick_fibres` und `holt_rook` beide versäumten Wachen, obwohl `rook_nights` unbekannt ist. Das tritt auch ohne die Beschuldigung aus QA-K1-01 auf.

**A** Den gemeinsamen Verdacht auf Rook schildern. **B** Dienstbuch und Chorkindheit nach dem tatsächlich bekannten Zweig erzählen.

**QA-K1-07 · Fall 4 macht das Notenblatt zum Lebenslauf**

`case_04.json:17–19,83,94–107,226–239` · `kernszenen.js:128–129`

`diva_singing` mit `prompter_box` kombinieren, noch ohne `agnes_felix`. Die eigene Arie unter der Bühne und die gestrichene Sängerin im Souffleurkasten belasten den Souffleur. Weder Quelle erwähnt, dass Felix als Junge für Vey sang. `felix_thief` und die erste Teilsequenz behaupten es bereits.

**A** Zunächst das Blatt als Verbindung zu St. Ebba nennen. **B** Einen alten Besitzvermerk des Chorknaben auf das Blatt setzen.

**QA-K1-08 · Fälle 7/8 schreiben Benji den Gang ins Kontor zu**

`dialogues/revier.json:1416–1432` · `case_08.json:98–127,169–178` · `dialogues/fall78.json:534–544`

Beide Fälle aktiv. Je zwei Quellen über `nan_sleepwalk/molly_walk`, `thread_vision/piper_thread`, `pfaendung_letter/clara_protest` und `tea_tin/molly_tea`. Nur `d8_thread` und `link_motive` ziehen. Marlowes Antwort führt zu `showdown78` und nennt Benji als Überbringer. Sein leeres Bett ist bekannt, seine Verbindung zum Kohlenschacht fehlt. Erst der Webstuhl fragt ausdrücklich nach `link_benji`.

**A** Vor `link_benji` von einem Kind sprechen. **B** Eine eigene Antwort für die bereits belegte Identität anbieten.

**QA-K1-09 · Fall 9 setzt den Vermissten als Handelnden ein**

`dialogues/revier.json:1563–1580` · `dialogues/nordtor.json:604–611,685–689` · `case_09.json:27–37,49,140–146,163–172`

Nach der Einweisung direkt zu Bram. `police_star` und `bram9` ergeben `d9_stern`, ohne `sternkarte9` oder `d9_ernte`. Ein sichtbarer Stern und die Blutlieferung an die Sternwarte datieren einen Verdacht. Die Akte legt bereits fest, dass der seit drei Nächten Vermisste selbst den Stern herunterholt. Die Entführungshypothese bleibt zu diesem Zeitpunkt möglich.

**A** Ort und Termin nennen, den Handelnden offenlassen. **B** Die persönliche Zuschreibung nach der Erntespur ergänzen.

**QA-K1-10 · Altmarkt zitiert ein ungelesenes Heft**

`case_altmarkt.json:49–79,145–155` · `dialogues/altmarkt.json:822–830,863`

`greta_stall` aktiv. `greta_grimes` und `ned_grimes` reichen für die Konfrontation. Du zählst das Heft unter dem Fass mit auf, obwohl `grimes_ledger` fehlt. Mit `dice_lead` und `yard_dice` wird auch `grimes_silas` sicher. Die vier Quellen belegen Betrug und Schutzgeld getrennt. Erst das Heft verknüpft Silas mit Grimes.

**A** Nur gefundene Belege aufzählen und den Anteil bis zum Heft als Vermutung führen. **B** Ned einen konkreten Zahlungsvorgang schildern lassen.

#### KLEINIGKEIT

**QA-K1-11 · Altmarkt droht nach Holts Suspendierung mit Holt**

`case_03.json:46` · `dialogues/revier.json:480–491,800–803,820` · `dialogues/altmarkt.json:822–830,863–894`

Nach `c3_holt` mit `holt_suspended`, aktivem `greta_stall` und wahrscheinlichem `grimes_bribes` Grimes konfrontieren. Marlowe übernimmt Holts Arbeit. Du drohst weiterhin mit ihm, Grimes fürchtet ihn wie im Dienst. Als Bluff denkbar, im Gespräch unmarkiert.

**A** Allgemein mit dem Revier drohen. **B** Bei Suspendierung Marlowe nennen.

### K2 · Wexmoor

#### BRUCH

**QA-K2-01 · Eine frühere Ölbestellung widerlegt einen späteren Todesbericht**

`wexmoor.json:64–70,141,187–209,377–386,718–729,4558–4569,11712–11719,11877–11881`

In `k2_akt2` den Boten lesen, dann Zunders Liste holen. Der Fremde wurde „gestern“ tot gefunden, Lucent hat „letzte Woche“ doppelt bestellt. `wx_zunder_liste` allein setzt `wx_starling_dead` auf `refuted`. Auch Hespers Beobachtung war vorgestern. Mit `wx_brack_lights` dazu erklärt `dk2_lucent` bereits die Identität und Lichtnatur, obwohl Brack nur Lichter auf dem Wasser sah und `wx_hesper_lucent` fehlen kann.

**A** Die Lieferliste um eine persönlich beobachtete Abholung nach dem Leichenfund mit erkennbarem Lichtmerkmal ergänzen. **B** Die Todesmeldung zunächst als zweifelhaft und Lucent als Spur führen, bis die Begegnung die Verwechslung auflöst.

**QA-K2-02 · Die Opfer des Turms verraten vorzeitig Brandts Auftrag**

`wexmoor.json:235–239,259–263,413–422,13115–13122,13585–13589,13613–13642,14084–14086` · `kernszenen.js:176–178,194–201`

Nach Lucent (`wx_sammler`, `k2_akt3_done`) in `k2_akt4` gleich zu Sedge. Ohne `dk2_brandt`, `wx_hale_befehl` und `wx_briefe_L` genügt `wx_sedge_fremde` für `dk2_warum`. Beide Quellen beschreiben Amt und Opfer. Buch und Szene wissen, dass Brandt dich „reif brennen“ soll. Genau das erklärt sie selbst erst später.

**A** Bis zur Zuordnung von L. nur den Zweck des Turms enthüllen. **B** Den persönlichen Auftrag getrennt mit dem Brief oder Brandts Geständnis erzählen.

**QA-K2-03 · Brandt verliert denselben Ring zweimal**

`wexmoor.json:486,530,14130–14131,14183–14185` · `starlingBogen.js:284–294` · `src/core/CombatRunde.js:201–202`

„Die Stadt braucht das Feuer. Aber nicht dich.“ wählen und `wx_brandt_meister` gewinnen. Im Siegtext rutscht der Ring Brandt vom Finger. Direkt in `k2_lichtmeister` schaut sie zu, wie du ihn ihr vom Finger ziehst. Beim Ausgang `rein` liegt er folgerichtig bereits lose.

**A** Den Ring im Amtsende von der Stufe aufnehmen. **B** Beim Kampf um das Amt den Ring bis zur Übergabe am Finger lassen.

#### UNSTIMMIG

**QA-K2-04 · Die weitergeleitete Post verrät ihren Inhalt**

`wexmoor.json:172–185,365–374,11700–11708,13386–13399,13410–13426` · `uebergaenge.js:51–71`

Auf der Anreise schlafen (`!k2_reise_briefe`). In der Akademie nur Wyle nach Schüler und Post fragen. `wx_wyle_student` und `wx_wyle_L` ergeben `dk2_schueler` und zählen für Zunder. Wyle kennt Anschrift und Weiterleitung. Die Schlussfolgerung kennt schon Befehle und Gegenlieferungen aus dem ungelesenen Bündel `wx_briefe_L`.

**A** Ohne Bündel beim fortgesetzten Kontakt zum Lichtamt bleiben. **B** Wyle einen konkreten Briefinhalt bezeugen lassen.

**QA-K2-05 · Marlowes Haftbefehl beruht auf einer ungesehenen Handschrift**

`wexmoor.json:179–185,241–251,401–410,7000,13741–13745,13792–13799,13902–13908,13940`

Nach QA-K2-04 mit `k2_akt4_talk` Hale befragen. `wx_wyle_L` und `wx_hale_befehl` reichen für `dk2_brandt`, selbst ohne `wx_briefe_L` und `wx_original_befehl`. Nach Zunders Rettung genügt der Schluss bei Marlowe. Zwei mündliche Auskünfte werden zum Schriftvergleich. Tatsächlich vergleichbar wären die steile Antwort von L. und Brandts Unterschrift, Starling schreibt winzig.

**A** Bei mündlicher Beweislage den Verdacht über das Amt begründen. **B** Den Schriftvergleich als eigene Bestätigung bei Vorlage beider Stücke erzählen.

**QA-K2-06 · Die Kontrolle verspricht ein unbekanntes Dienstzeichen**

`packs/k2_akte/akt5_neu.json:102–114,127–140` · `wexmoor.json:13758–13765,13819`

In `k2_akt5` erstmals einsteigen, `!k2v_boot_bereit`, `!k2_hale_ally`. Bei `k2v_boot_polizei` stellt der Erzähler Hales „bekanntes Zeichen“ und Abwarten zur Wahl. Ohne Bündnis bleibt nur Abwarten, ein Zeichen wurde nie vereinbart.

**A** Im Grundtext nur die Kontrolle beschreiben. **B** Das Zeichen im Erzähltext an dieselbe Bedingung wie die Antwort knüpfen.

#### KLEINIGKEIT

**QA-K2-07 · Vierzig Jahre gehalten, dreißig Jahre Stillstand**

`wexmoor.json:94,263,306–312,13436,14175,16966`

Nach Sedge und Pegelpfahl `moor_kampf` wählen. Brandt sagt „Vierzig Jahre habe ich gehalten.“ Dreißig Jahre gelten für Fremdenlicht und Stillstand, vierzig für die damalige Prognose. Eine längere Amtszeit ist möglich. Der Satz lässt offen, welche Zeitspanne sie meint.

**A** Die Zahl in der Kampfzeile weglassen. **B** Falls Amtszeit gemeint ist, den früheren Beginn ausdrücklich von der Umstellung des Feuers trennen.

### K3 · Dunscar und K4-Einstieg

#### BRUCH

**QA-K3-01 · Der Partner kennt Gallowmeres Motiv vor Beginn der Zugakte**

`packs/k3_akte/platzierung.json:347–366` · `packs/koop_k3/geplauder.json:423–447` · `packs/k3_akte/dialogues.json:2547,2685` · `src/core/Koop.js:16–23`

Zu zweit nach der Ankunft ohne Gespräch mit Pfiff zum Kalkmarkt. `koop_aktiv`, `k3_arrived` und das automatisch gesetzte `k3a_akt4_done` genügen bei `!k3a_akt5_done`. `pickChat` liefert `koop_pl_ds_16` trotz `!k3z_aktiv`. Stimme A erklärt Gallowmeres Wunsch nach Erinnerung und seinen Zwang. Stimme B spricht von „seinem“ Wunsch ohne Bezugsperson.

**A** Das Gespräch am erreichten `k3z_akt4_done` ausrichten. **B** Vorher nur über eine Beobachtung am Markt sprechen.

#### UNSTIMMIG

**QA-K3-02 · Am Endbahnhof erinnerst du dich an ein ausgelassenes Gespräch**

`uebergaenge.js:87,129–155` · `zwischenszenen.js:131` · `packs/k3_akte/platzierung.json:353` · `aufstieg.js:167–169`

Etwa nach `k2_end_moor` im Zug schlafen oder hinaussehen. Ohne `k3a_bergmann_gehoert` und ohne Rivaleneinwurf warnt der Bergmann nur vor Dunkelheit. Bei der Ankunft hast du angeblich schon im Zug gehört, dass etwas Uraltes Starling schützt. Nur die aktive Nachfrage macht diese Verbindung.

**A** Ohne Gespräch den Schutz als offene Frage stehen lassen. **B** Pfiff das Gerücht bei der Ankunft erstmals aussprechen lassen.

**QA-K3-03 · Die leere Kuppel hinterlässt eine persönliche Erinnerung**

`maps/sternwarte.json:232–240` · `case_09.json:236–245` · `uebergaenge.js:147` · `starlingBogen.js:65–75,95–96,145–146`

Vor `briefed_09` den Astronomen nie besuchen, dann `c9_early` mit `star_fallen`, ohne `c9_wrong` und `starling_k1_niederlage`. Am Fenster erinnerst du dich an sein Lächeln in beiden Städten. Am Bahnsteig sieht er „älter aus als in Kettlegate“, unmittelbar bevor er die ausgebliebene Begegnung bestätigt.

**A** In der Razziafassung den Vergleich weglassen. **B** Als bekannte Vergleichsfigur ausdrücklich Lucents Lichtabdruck verwenden.

**QA-K3-04 · Pfiff soll vor dem Zwangsaufruf gewarnt haben**

`packs/k3_akte/dialogues.json:79–92,221–253,3914–3917,3982–3992,4101–4123` · `packs/k3_akte/platzierung.json:1840–1852` · `packs/k3_akte/case.json:828–838,984–1000` · `packs/k3_akte/epiloge.json:126`

Mit `k3z_akt4_done` und `k3a_44_d` direkt zum Urteil, `!k3a_bilanz5`, `!k3a_akt5_done`. „Die Schicht ist vollzählig“ ist möglich. Pfiff hat um eine Kostenabwägung gebeten. Die Station warnt allgemein vor Endgültigkeit. Der Epilog schreibt Pfiff dennoch die persönliche Warnung zu, die erst die übersprungene fünfte Besprechung erwähnt.

**A** Im kurzen Weg auf Pfiffs Bitte um Abwägung zurückverweisen. **B** Pfiff unmittelbar vor der Bestätigung zu Wort kommen lassen.

**QA-K3-05 · Das Kalkblatt erklärt das Moor für beruhigt**

`zeitungEcho.js:366–375,402–411` · `wexmoor.json:489,511` · `packs/k3_nebenquests/items.json:12`

Mit `kapitel2_done`, `hg_in_dunscar`, Ansehen ab 50, `!ze_ankunft_dunscar` und `!kapitel3_done` erscheint nach `k2_end_rein` und `k2_end_moor` dieselbe Würdigung. Du hast angeblich „das Moor zum Schweigen“ gebracht. Nach der Verhaftung hörst du es nachts atmen. Nach dem Löschen sinkt Wexmoor wieder, und Zunder meldet steigendes Wasser. Eine Übertreibung des Blatts wäre denkbar, eine Quelle dafür fehlt.

**A** Die Befreiung der Lichter als gemeinsamen Erfolg nennen. **B** Je nach Ausgang Brandts Verhaftung oder das erloschene Feuer melden.

#### KLEINIGKEIT

**QA-K3-06 · Zwölf frühe Koop-Reaktionen haben kein Zeitfenster**

`packs/koop_k3/geplauder.json:2–168,170–335` · `packs/k3_akte/platzierung.json:353–363` · `src/core/Koop.js:16–23`

Im neuen Durchlauf setzt die Ankunft `k3_arrived` und `k3a_akt1_done` bis `k3a_akt4_done` gemeinsam. Damit schließen sich bei `koop_pl_ds_01` bis `06` Ankunft und fehlender erster Abschluss aus. `07` bis `12` verlangen den zweiten ohne den dritten. Unter allen vier K2-Ausgängen fehlen so auch passende Reaktionen auf die Abreise.

**A** Die ersten Gespräche bis zum Einstieg in die freiwillige Akte anbieten, die mittleren an deren Fortschritt binden. **B** Die Abreisereaktionen einmalig an die Ankunft legen und die übrigen dem jeweiligen Besuch zuordnen.

## 3. Zeitachse

Zeitangaben beziehen sich auf die jeweilige Aussage. Die Reihenfolge freier Ermittlungen legt keinen gemeinsamen Kalendertag fest.

| Ereignis | Tag oder Zeitraum | Quelle und Abgleich |
| --- | --- | --- |
| Starling verlässt die Akademie | Vor über 50 Jahren | `wexmoor.json:58` |
| Ernte für den Abnehmer | 41 Jahre bis Kettlegate | `starlingBogen.js:75`. Andere Dauer als der Betrieb des Turms. |
| Fremdenlicht und Pegelstillstand | Seit 30 Jahren | `wexmoor.json:94,263,306–312`. **Unklar** sind Brandts 40 Jahre in QA-K2-07. |
| St. Ebba brennt, Lilian stirbt mit sieben | Herbst vor zwölf Jahren | `case_01.json:62` · `case_02.json:20,52` |
| Fall 1, Summen und vereistes Glas | Herbst, Mitternacht bis zum folgenden Morgen | `case_01.json:20–26` |
| Hester verschwindet, Moll bei den Gräbern | Dieselbe Nacht | `case_02.json:25–28,37–38` |
| Odiles Stimme und Turmuhr | Zweiter Akt, in derselben Nacht 3:33 Uhr | `dialogues/revier.json:836` |
| Brannock und die Glocke | Drei Nächte Ofenbetrieb, Schlag für Neumond vorgesehen | `case_05.json:56,110–116` |
| Ball der Ashcombes | Vier Tage vor Marlowes Einweisung | `dialogues/revier.json:1159` |
| Kontor und Heim | Drohung am Vortag, Fund am Morgen, Räumung zum Monatsende | `case_07.json:69,111–117` · `dialogues/revier.json:1302` |
| Sternwarte | Starling seit drei Nächten fort, Stern mittags sichtbar, Lieferung bei Neumond | `dialogues/revier.json:1563` · `case_09.json:140–146`. Kein Beleg für denselben Neumond wie in Fall 5. |
| Nachtzug nach Wexmoor | Steckbriefe ab Dienstagnacht, Zug frühestens Freitag, Einfahrt bei Morgengrauen | `wexmoor.json:120–130` · `uebergaenge.js:78` · `zwischenszenen.js:112` |
| Todesmeldung und Öl | Bestellung letzte Woche, Hesper vorgestern, Leichenfund gestern | `wexmoor.json:191–209`. **Widerspruch** in der Widerlegung, QA-K2-01. |
| Turm und Abreise | Bei Flucht drei Wochen auf dem Moor, sonst kein gemeinsamer Abstand gesetzt | `wexmoor.json:486–491,508–511,530,555` |
| Kalkbahn | Abends Abfahrt, Ankunft nach Mitternacht | `zwischenszenen.js:120–134`. **Widerspruch** beim Rückblick ohne Gespräch, QA-K3-02. |
| Nachtzugakte | Bruchstrecke seit 70 Jahren eingestellt, Gallowmeres Weiterfahrbefehl vor dem Verschluss | `packs/k3_akte/case.json:175,607,619` |
| Bahnsteig, Thron, Sturz | Nacht des Aufstiegs, Aufschlag in Calderwick bei Nacht | `kernszenen.js:168` · `starlingBogen.js:101–107,157–159` · `zwischenszenen.js:141–150` |

## 4. Geprüft, hält

**Kettlegate.** Nasse Spuren und Mantel führen zu Elias. Edmund unterscheidet Rettung und Tod seines Vetters (`case_01.json:39–48,75–82`, `dialogues/fall78.json:97–114,150–160`). Pimm entlastet Holt gegen den auffällig platzierten Zettel (`case_03.json:23–25`). Bei Brannock widerlegt die zurückgewiesene Zinnlieferung die Rostspur. Miete, verrutschtes Gesicht und der falsch gesummte Ton führen unabhängig zu Vey (`case_05.json:86–104`). Die neu gegossene Glocke verträgt sich auch mit `bell_secured` aus Fall 3.

**Kontor und Heim.** Edmund hat ein überprüfbares Alibi. Der Traumkörper erklärt die Spur ohne Rückweg und den trockenen Raum. Die Teilsequenzen trennen zunächst Schacht, Wasser, Fäden und Tee (`case_07.json:69–105`, `case_08.json:178–202`, `kernszenen.js:140–146`). Bei allen vier K1-Ausgängen sind die Abschriften im Zug erklärbar, auch über Kit oder den heimlichen Umschlag (`case_09.json:192`, `packs/k1_finale/epiloge.json:68,78,96,114`, `uebergaenge.js:49–71`).

**Wexmoor.** Der Abdruck zählt, das Lichtamt verbrennt, Starling erhält den Zehnten. Das erklärt Lucents Abhängigkeit vom Öl und Starlings spätere körperliche Anwesenheit (`wexmoor.json:13577–13589,14085–14096`). Die Kahn-Szene verschiebt Zunders Verhaftung bis `k2_kahn_leer` und entfällt nach `k2_zunder_free` (`kernszenen.js:174–183`).

| K2-Ausgang | Auslöser am Turm | Bestätigte Folge in Briefen, Zeitung und Reise |
| --- | --- | --- |
| `rein` | Hale verbündet, Marlowe da, beide Schlüsse, dazu Lucent als Zeuge oder Ratsbuch | Ölfeuer, Brandt in Haft. Nur die Zeugenfassung meldet die verschwundene Hülle. Hale will Starling lebend. |
| `moor` | Löschen gewählt und Brandt besiegt | Feuer aus. Zunders Liste führt zur Kalkbahn. Ihr Brief beschreibt steigendes Wasser, ihre Frage nach der Opferzahl erreicht Starling. |
| `lichtmeister` | Amt gewählt und Brandt besiegt | Wärterwechsel, Starling schickt die Fahrkarte. Zunder erfüllt nur noch die bezahlte Bestellung. |
| `meer` | Flucht mit `wx_kit_seen` oder `k2_kit_boot` | Brandt bleibt im Amt. Kit findet die Quittung, Zunder bestätigt die Flucht. |

Belege in `wexmoor.json:474–555,14096–14155`, `starlingBogen.js:84–95,263`, `uebergaenge.js:86–103,112–120`, `packs/k3_nebenquests/items.json:6–24`, `packs/k3_nebenquests/dialog_zusaetze.json:625–671` und `zeitungEcho.js:145–157`. Die Chronik übernimmt das gespeicherte Ende (`chronik.js:10`, `src/core/Chronik.js:98–102`). Die spätere Rufmeldung im Kalkblatt ist separat bewertet.

**Epiloge.** In 336 konstruierten Kombinationen der vier Enden mit Hale, Price, Rowe, Zunders Vertrauen, Veys Flucht und den drei Krabbenständen erschien jede der sechs Seiten genau einmal. Für `rein` war Hale gesetzt. Das prüft die Auswahlbedingungen, keine 336 vollständigen Spielverläufe (`packs/k2_akte/epiloge.json:1–660`).

**Dunscar bis Calderwick.** Gallowmeres berechtigte Erinnerung an den Verschluss entschuldigt seinen eigenen früheren Befehl nicht. Nach allen vier Urteilen ändern sich seine Antworten passend (`packs/k3_akte/case.json:607–619`, `dunscarStimmen.js:400–407`). Starlings Auftrag verlangt einen herangewachsenen Halbgott. Den Grund kennt er in beiden Ausgängen nicht. Beim Sieg folgst du ihm mit Fahrschein, bei Niederlage trägt er dich. Das Wiegen erklärt den gemeinsamen Sturz (`starlingBogen.js:101–113,152–161`).

**Kapitelkarte und Koop.** Alle 20 Kombinationen aus offenem Nachtzug oder vier Urteilen, Sieg oder Niederlage und Solo oder Koop geprüft. Pfiffs Zettel folgt der Zugakte, der Fahrschein dem Sieg. Beide Ermittler werden nach oben gebracht und im Fallbuch erfasst. Der Übergang lässt K4 offen (`aufstieg.js:38–55,82–107`, `zwischenszenen.js:141–150`, `calderwickStory.js:139–144`). Bei den geprüften englischen Namen, Personen und Enthüllungen ergab sich kein zusätzlicher, allein durch Übersetzung verursachter Bruch.
