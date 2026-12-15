# NY – Prüfung K1–K3 + K4-Einstieg

**7/10.** Pfiffs Zettel und die EA-Karte schließen K3 bewusst ab, doch in Fall 3 und 9 zeigt der Wegweiser auf unsichtbare Ziele und in Wexmoor widersprechen mehrere Szenen dem gewählten Ende.

Prüfstand `4d6d2450` · **1 BLOCKER** im Nebenauftrag, **5 STARK**, **9 KLEIN**. Beide Browserläufe erreichten K3. Der Spielerbot mit sichtbaren Hinweisen und Tasten kam bis Fall 3. Zustandsproben arbeiten mit `loadContent()` aus `tests/helpers.js`.

## Befunde nach Schwere

### BLOCKER

**B1 · Der Nebenauftrag „Das Ratsbuch“ hängt nach dem K2-Ende.** `src/data/wexmoor.json:1184–1193,4061–4067,11426–11436,13760–13777,13905–13956`. Auftrag bei Marlowe auf dem Kahn annehmen, das Buch holen und vor der Übergabe „Vor Gericht“ über Lucent wählen. „Gib Marlowe das Ratsbuch“ bleibt offen. `kapitel2_done` blendet die einzige Abgabestelle aus. Im geladenen Inhalt nach jedem der vier Endeffekte geprüft, jeweils `k2_s_marlowe = active` und `marlowe_wexmoor` unsichtbar. **Die Hauptgeschichte geht weiter.** **A (empfohlen)** Die Übergabe per Post erlauben. **B** Den Auftrag mit einer Erklärung schließen.

### STARK

**S1 · Im Lagerhaus 7 zeigt das HUD Vey, obwohl zuerst Rook dran ist.** `src/data/quests.json:355–366`, `src/data/maps/warehouse.json:218–245`, `src/data/dialogues/hafen.json:180–231`, `src/data/encounters.json:320`, `src/core/Guide.js:24–49,390–400`. Spielerbot, Seed 2, Fall 3. Bei der Rückkehr nach den Eiferern in Schritt 774 steht „Miriam Vey · hier“. Sichtbar ist Rook. Sein Gespräch startet `rook_fight`. Erst der Sieg setzt `rook_defeated` und schaltet Vey frei. Der Bot konnte Rook erneut ansprechen. Der Wegweiser sollte auch Siege aus Kämpfen berücksichtigen, die ein Gespräch startet. Erwartete Reihenfolge Eiferer → Rook → Vey.

**S2 · In der Sternwarte zeigt der Wegweiser zu früh auf den Spiegel.** `src/data/quests.json:1503–1510`, `src/core/Guide.js:44–49,388–400`, `src/data/maps/sternwarte.json:168–225`, `src/data/encounters.json:1565,1637,1655`. Fall 9 verfolgen, Marlowe Professor und Neumond nennen, die Sternwarte betreten. Für „Stelle den Drahtzieher“ liefert `aktuellesZiel` vor und nach dem Sternlicht `spiegel9`. Beide Male ist `meets(visible_if)` falsch. Erst die zweite Starling-Phase setzt `starling_beaten`. Der Wegweiser sollte die Effekte verketteter Kämpfe berücksichtigen und nacheinander `sternlicht9 → starling9 → spiegel9` zeigen.

**S3 · Der Bote nimmt die Entscheidung am Leuchtfeuer vorweg.** `src/data/wexmoor.json:16796,13934–13965`, `src/core/CombatRunde.js:151–164`, `src/core/GameState.js:619`, `src/data/zeitungEcho.js:70–71,137–143`, `src/core/Newspapers.js:15–17,35–37`. Nach dem Sieg bleibt „eine Flamme in einer Linse“. Noch vor Brandts Wahl löst `won_leuchtfeuer` die Meldung „Das Licht im Leuchtturm ist aus“ aus. Danach Kits Kahn oder den Ring wählen. Das Archiv behält die Meldung neben „brennt weiter“ (`src/data/packs/lore/zeitungen.json:658,673`, `src/data/zeitungEcho.js:139–144`). **A (empfohlen)** Die Dunkelmeldung erst bei `k2_end_moor` auslösen. **B** Vor der Wahl nur vom Verstummen der Stimmen berichten.

**S4 · Zunder kehrt trotz Abschied an den Kahn zurück.** `src/data/wexmoor.json:533,3853,11526–11537`, `src/data/lagerfeuer.js:23,189–196`, `src/core/Lagerfeuer.js:97–106`. Den Ring übernehmen, auf dem Kahn Zunders Zettel lesen, in der Koje schlafen. Laut Karte „Zunder kommt nicht mehr zum Kahn“. In `k2_abschied` sitzt sie dort und drückt dir einen Becher in die Hand. **A (empfohlen)** Ihre Warnung auf dem Zettel lassen und persönliche Feuerrunden nach der Amtsübernahme ausblenden. **B** Den Besuch als ausdrücklich letzte Ausnahme erzählen.

**S5 · Nach drei Wochen auf Kits Kahn stehst du wieder im Turm.** `src/data/wexmoor.json:552–556,1334–1364,13960–13965`, `src/core/GameState.js:1057–1066`, `src/ui/Ui.js:1028–1030`. Bei Brandt über Kit fliehen (`k2_meer`). „Drei Wochen später legt Kits Kahn nachts am Torfstich an.“ Im Zustandsversuch mit `s.map='wx_leuchtturm'` und `s.applyEffects({ending:'k2_meer'})` bleibt die Karte `wx_leuchtturm`. Der nächste Brief liegt auf Zunders Kahn. In `main` bei `0a8d9a13` führt die Flucht nun übers Moor („Hinaus aufs Moor“, Z. 542), Anlegestelle und fehlender Ortswechsel bleiben gleich. **A (empfohlen)** Nach der Kapitelkarte am Torfstich einsetzen. **B** Den Rückweg zum Turm erzählen.

### KLEIN

**L1 · Fall 7 kann die Abreise verdrängen.** `src/data/dialogues/revier.json:458–465,1375,1412,1494,177–182`, `src/data/case_08.json:259–271`, `src/core/GameState.js:655–660`, `src/core/Guide.js:575–577`. Fall 7 annehmen, das Kontor aufschieben, über Nan und Marlowe Fall 8 öffnen, den Rattenfänger und danach in Fall 9 Vey beschuldigen. Neben `k1_abreise` bleibt Fall 7 aktiv. `aktuellesZiel` nennt „Mr. Ambrose Finch“. **A (empfohlen)** Die Abreise automatisch verfolgen, Fall 7 wählbar lassen. **B** Vor dem Einsteigen auf den offenen Fall hinweisen.

**L2 · Vey sitzt angeblich schon ein.** `src/data/einwohnerGeplauder.js:79`, `src/data/dialogues/revier.json:1553–1557`, `src/data/case_09.json:262`, `src/data/uebergaenge.js:33`. Bei `c9_vey` kann man „Miriam Vey sitzt“ hören. Die Wahl setzt voraus, dass Vey nicht verhaftet ist. Der Bahnhof nennt „in Abwesenheit verurteilt“. **A (empfohlen)** „Sie suchen Vey.“ **B** Als unsicheres Gerücht kennzeichnen.

**L3 · Die Abfahrtszeit schwankt.** `src/data/packs/lore/zeitungen.json:495,511,529,546`, `src/data/case_09.json:204`, `src/data/zwischenszenen.js:100–111`. Der Kurier meldet in allen vier Varianten „Die Verbindung nach Wexmoor fährt weiter im Morgengrauen“. Die Reisesequenz zeigt Nachtfahrt und Morgenankunft. **A (empfohlen)** Im Kurier Abfahrt und Ankunft trennen. **B** Ausdrücklich einen zweiten Zug nennen.

**L4 · Trotz Freispruch droht Hale mit Festnahme.** `src/data/wexmoor.json:489,4520–4533,9092–9095,13536,13658–13660`. Hales Auftrag annehmen, Turmliste holen, vor der Rückgabe „Vor Gericht“ wählen. Nach „einen Freispruch, schwarz auf weiß“ eröffnet Hale die Übergabe mit „Ich müsste dich festnehmen“. **A (empfohlen)** Nach Freispruch andere Begrüßung verwenden. **B** Direkt zur Übergabe springen.

**L5 · Zwei Opfermarken werden zu Stimmen.** `src/data/dunscarAnschlag.js:185–194,228`, `src/data/aufstieg.js:115,135–145`, `src/core/GameState.js:642–647`. Am Endbahnhof den Ortskundigen fragen, „Die Spur des Alten“ annehmen und die Marken in Klopfbruch und Rufschlucht lesen. „Drei Stimmen, drei Richtungen“ passt nur zu drei Gesprächen. **A (empfohlen)** „Drei Spuren“ schreiben. **B** Eine zweite Meldung für gemischte Funde anbieten.

**L6 · Im Koop schließen die Zugtüren zweimal.** `src/data/starlingBogen.js:100–101,111,198–199`. Nach dem Sieg und dem Schaffner heißt es erst „Die Türen schließen sich ohne Laut“ und nach dem Einsteigen des Mitspielers „Die Tür schließt sich erst, als ihr beide drin seid“. **A (empfohlen)** Den Koop-Satz direkt nach „Du steigst ein“ einfügen und den ersten Türsatz streichen. **B** Einen eigenen gemeinsamen Einstieg schreiben.

**L7 · Marlowes englischer Rat hat einen doppelten Punkt.** `src/data/dialogues/revier.json:345,503`, `src/core/Guide.js:520`, `src/ui/UiDialog.js:64`, `src/i18n/en/kapitel1_faelle.json:131`, `src/i18n/en/system_texte.json:172`. Fall 1 vor der ersten Spur, Marlowe um Rat bitten. Der eingesetzte Text endet auf `… something cold.”. Try here`. Bei bereits punktiertem Fakt den äußeren Punkt weglassen.

**L8 · Das Telegramm klingt kostenpflichtig.** `src/data/marloweTelegramm.js:19,22,27–30`. „Für ein paar Münzen“ und „verlangt trotzdem für fünf“ können mittellose Spieler abschrecken. Bei 0 Schilling ist „Marlowe kabeln“ wählbar, danach steht `k4_telegramm` bei weiterhin 0 Schilling. **A (empfohlen)** Marlowe die Gebühr übernehmen lassen und das vor der Wahl sagen. **B** Den Preiswitz streichen.

**L9 · Das englische Koop-HUD zeigt deutsche Sequenznamen.** `src/ui/UiHud.js:280–287`, `src/i18n/en/faehigkeiten.json:697,740`. Englische Browserprobe mit Kessel und Schlüssel auf Sequenz 4. Neben „Player 1“ und „Player 2“ stehen auch nach elf Sekunden „Seq 4 Rückstandsbrauer“ und „Seq 4 Schwellenlücke“. Vor dem Zusammensetzen von `seqText` die vorhandenen Übersetzungen „Residue Brewer“ und „Threshold Gap“ einsetzen.

## Werkzeugläufe

| Befehl | Ergebnis |
| --- | --- |
| `npm ci` | 27 Pakete installiert |
| `npm test` | [Vollständiger PR-Lauf](https://github.com/Wuerfelduell/Nebelakten/actions/runs/49592829142/job/152714661012) · 2.654 bestanden, 0 Fehler, 2 TODO. Ein DOM-Test mangels Chromium automatisch übersprungen, lokal bestanden. Erster lokaler Lauf mit reduziertem Checkout · 2.625 bestanden, 9 Fehler wegen fehlender Dateien, 2 TODO. |
| `node --test tests/freunde.test.js tests/k3_ruf.test.js tests/playtest.test.js tests/sicherheit-pages.test.js tests/sicherheit2_online.test.js tests/sicherheit_cloud.test.js tests/steamPresence.test.js` | Derselbe Commit mit vollständigen Testvoraussetzungen und LF wie im Git-Objekt (`tests/sicherheit-pages.test.js:38` prüft wörtlich auf LF). 60 bestanden, 0 fehlgeschlagen. |
| `node tools/sackgassen.mjs` | 163/174 Orte, 303/324 Aufträge, 0 hängende Schritte. Die sechs unerreichten Enden gehören zu K6. Der Test kombiniert mögliche Zustände und erkennt B1 daher nicht. |
| `node tools/verweise.mjs` | 0 kaputte Verweise, 26 Datenvorräte übersprungen |
| `npm run build` | 1.119 Module, 1.981 Bilder in acht Paketen. Vite meldete zur Laufzeit aufzulösende Bildpfade. |
| `node tools/durchspiel/browser.mjs --seed 2 --pfad kessel --bis kapitel3_done --en` | Bestanden, 44 Runden, 1.769 Knoten, 82 Karten, 0 gemeldete EN-Lücken, 0 Browserfehler |
| `node tools/durchspiel/browser.mjs --seed 3 --pfad schluessel --koop --bis kapitel3_done` | Bestanden, 48 Runden, 1.906 Knoten, 82 Karten, 0 Browserfehler |
| `npm run speichertest -- --bis kapitel3_done` | OK bis K3, Eisen, Seed 1, 48 Runden, 16 Ladungen, 0 Speicherfunde |
| `npm run spielerbot -- --bis kapitel1_done --profil normal --seed 2` | Fall 1 gelöst (159), Hester gerettet (433), Stillstand vor Rook (779). K1 blieb offen. |

Lokal Windows mit Node 24.24.0. Beide statischen Skripte liefen direkt ohne Ausgabe (`tools/sackgassen.mjs:130–133`, `tools/verweise.mjs:90–92`). Deshalb zusätzlich die exportierten Prüfungen mit geladenem Inhalt und Windows-Pfaden ausgeführt, beim Flag-Scan `src/world/assets.js` ausgenommen. Browser über separat gestartete Vite-Preview mit URL als letztem Argument. Ein früher Versuch während der Erstellung von `sw.js` ergab im Koop und beim Spielerbot einen MIME-Fehler (`text/html`). Die ersten Browserläufe überschritten vor Holt das Zeitlimit, EN auch mit 420 s bei 99 % der Kampfbilder. Nach dem vollständigen Build und mit längeren Wartefristen liefen beide Varianten bis K3. Der Konsolenfehler trat dabei nicht mehr auf.

Beide Durchspiel-Bots wählten das Training und nutzten danach den Spielzustand (`tools/durchspiel/browser.mjs:144–162,203–209`). Nur der Spielerbot startete regulär mit dem Fall und bediente das Spiel über sichtbare Informationen und Tasten. Er meldete „Absturz“, als die Auswertung nach 60 Schritten ohne Fortschritt einen älteren QA-Bericht öffnen wollte (`ENOENT`, `tools/spielerbot/spieler.mjs:168–178`). Der alte Bericht blieb ungelesen. Im letzten Bild bot Rook noch „Du hast Hester in die Krypta getragen“ an (S1).

## Geprüft, kein Fehler

### 1. Kettlegate, Fälle 1–9

Der Standardstart führt über Marlowe in den Fall. Holt kann bei Gefahr oder vor dem ersten Kampf einspringen (`src/core/Lehrstunde.js:111–130`). 63 Schritte aller neun Fälle auf Quellen, Ziele und Schluss-Paare geprüft. Beispiel für eine Ersatzspur sind Fenwicks Fasern bei Verlust von Hesters Aussage (`src/data/dialogues/revier.json:641,656`). Falsche Anklagen haben Folgen. Fall 1 nennt die „eigene falsche Geschichte“, Fall 2 spricht den Beschuldigten frei, nach der Holt-Anklage ändert sich die Besetzung des Reviers (`src/data/case_01.json:83`, `src/data/case_02.json:92`, `src/data/maps/revier.json:855–879`). Der EN-Lauf führte trotz der Fehlanklagen bis `c9_vey` und `kapitel1_done`. Einschränkungen bei der Zielführung siehe S1, S2 und L1.

### 2. Bahnhof und Reise nach Wexmoor

Alle vier Endeffekte einzeln angewendet. Je ein Ticket und `k1_abreise`. Bei `c9_perfect` wartet Marlowe, bei `c9_vey` steht Veys Urteil auf dem Steckbrief, bei `c9_good` und `c9_early` greift der allgemeine Abschied. Erst das Einsteigen setzt `k2_arrived` und sperrt die Rückreise (`src/data/uebergaenge.js:18–44,75–76,177–186`, `src/core/Travel.js:38`).

### 3. Wexmoors vier Ausgänge

Brandts Wahl im geladenen Inhalt geprüft. „Vor Gericht“ verlangt Hale, Marlowe, zwei Schlüsse und Lucent oder das Ratsbuch. Moor und Ring sind direkt wählbar. Für die Flucht mit Kit zählen Kits Spur oder die Bootsabsprache (`src/data/wexmoor.json:13905–13965`). Endkarten, Zeitungen und Anreise auf Zeit, Ort und Beteiligte abgeglichen. Die Widersprüche stehen oben.

### 4. Vier Abschiede nach Dunscar

Jeweils den aktiven Brief, seine Wirkung und die freigeschaltete Reise bis `ds_endbahnhof/zug` geprüft. Der Brief liegt beim Ring im Turm, sonst auf dem Kahn. Beim Freispruch kommen Hale und Zunder, beim Moor Zunder, beim Ring bleibt ihr Zettel, bei `k2_meer` kommen Kit und Zunder (`src/data/wexmoor.json:1232–1367`, `src/data/packs/k3_akte/platzierung.json:141–328`, `src/data/uebergaenge.js:99–102,154–159`).

### 5. Dunscar und der Zug nach oben

Das offene Kapitelziel nennt Sequenz 5 und 4. Bei 4/5 im Koop blieb die Suche gesperrt, bei 4/4 begann sie. Zehn benannte Gesprächspartner und sechs Ortskundige waren mit passender Gesprächswahl vorhanden. Dazu kommen drei Marken, Bote und Hüter nach dem ersten Gerücht. Derselbe Ortskundige zweimal zählt einmal. Endbahnhof → Schwellenring → Arbeiterbogen löste die Meldung einmal aus und machte den Bahnsteig auf Feld 26/14 sichtbar (`src/data/aufstieg.js:78–94,119–145`, `src/core/GameState.js:642–647,686–690`).

Die Menschenform erlaubt nach einer Niederlage einen neuen Versuch. Nach Sieg über die Gestalt geht es über Schaffner und Zug, bei Niederlage trägt Starling dich selbst. Thron und Verbrennen sind hier erzählt, die frei begehbare Himmelsstadt ist kein Pflichtziel (`src/data/starlingBogen.js:100–124,150–155,181–206`, `src/data/zwischenszenen.js:140–148`).

### 6. EA-Ende und Rückblicke

24 Kombinationen geprüft. Bei den K1-Enden mit Kampf richten sich Bahnsteig und Kampfintro nach Sieg über das Abbild oder Niederlage. Sonst unterscheiden sie Razzia und Vey. Bei Moor wird nach der Zahl gefragt, bei Freispruch nach dem Gericht. Ring und Flucht verwenden den allgemeinen Anschluss (`src/data/starlingBogen.js:69–96`). Pfiffs Zettel reagiert auf offen, Feierabend, Stilllegung, Gegenstimme und vollzählige Schicht. Die Karte trennt Sieg mit Fahrschein von Niederlage, nennt „Hier endet der Early-Access-Inhalt“ und erklärt das Weiterspielen. Die Narbe am Himmel verbindet den Sturz mit Calderwick (`src/data/aufstieg.js:37–65`). In beiden Durchspielen verlor der Bot gegen die Gestalt. Sieg und Niederlage zusätzlich mit gesetzten Kampfergebnissen geprüft.

### 7. Erste Minuten in Calderwick

Nach dem Wegklicken führt der Wegweiser zur Aufschlagstelle, zum Telegramm und zu Klammer. Im geladenen Auftrag „Die Ernte der Gefallenen“ bleiben alle drei Schritte vorn. Die Begrüßung in der Buchbinderei setzt `k4_bleibe` (`src/data/aufstieg.js:324–327,498–505`, `src/data/calderwickStory.js:336–343`). Marlowes „SUCH DIR EIN BETT“ erklärt den nächsten Schritt.

### 8. Anrede, Begriffe und Englisch

In den geprüften Spieleransprachen blieb das Du erhalten. „Pfadgänger“ → „Pathwalker“, „Pfad“ → „Path“. Die Wörterbuchsuche nach ganzen Wörtern `Pathway(s)` und `Beyonder(s)` blieb leer. 38.005 Schlüsselpaare ohne abweichende Platzhalternamen oder -nummern. Absatzweiser Abgleich von 32.810 Textstellen aus dem geladenen Gesamtbestand ausgewählter Felder ohne Lücke. Zusätzlich 63 Szenenzeilen, sechs Holt-Überschriften, 236 erzeugte Rat-Zeilen, 80 Karten- und 56 Rückblickzeilen geprüft. Die dynamische Anzeige kann trotz Eintrag deutsch bleiben (L9). Keine Vollerhebung aller Bildschirme.

### 9. Spielstände, lokale Mitspieler und Browser

Zustandsprobe mit `GameState.serialize → JSON → new GameState(...).load`. Solo und Koop × beide Ausgänge der Pfadgestalt × fünf Nachtzugstände ergaben 20 Varianten und 110 erfolgreiche Ladungen. Nach Sieg bleibt der Schaffner offen. Sein Tor prüft im Koop beide Siegmarken. Vor dem Aufprall holt `sturzOffen()` die Reise nach, beim Zettel bleibt dieser offen, nach seiner Bestätigung kommt nur die Karte. K4 startet genau einmal. P2 und Sequenz blieben erhalten (`src/core/GameState.js:509–516,708–744`, `src/core/CombatRunde.js:164`, `src/world/WorldScene.js:368–371`, `src/ui/Ui.js:698–729`). Die Probe setzte Kampfergebnisse und Torbedingungen gezielt und lud die gespeicherten Zustände im Speicher neu. Die Tafeln wurden separat im Browser durchgeklickt (DE solo mit Niederlage, EN Koop mit Sieg). Bis zur Bestätigung der Karte blieb `k4_aufstieg` aus, danach war er aktiv und verfolgt. Die tatsächlichen Autospeicherzeitpunkte wurden damit nicht gemessen.
