# KC – Prüfbericht Kapitel 6 (Himmelsstadt)

**Stand:** 09.12.2026 · **Prüfbasis:** `main` bei [a9c0af0bdcd5fc63b0928a9f4db902abcfc1e270](https://github.com/Wuerfelduell/Nebelakten/commit/a9c0af0bdcd5fc63b0928a9f4db902abcfc1e270) · Aktualisierung des KC-Berichts vom 08.12.2026.

**Status: Teilprüfung, keine Spielabnahme.** Kapitel 4–7 sind Vorrat nach dem Early Access. Dieser Bericht erfasst Arbeit für später. Keine Änderungen an Spielcode, Story oder Balance. Hoher Schwierigkeitsgrad ist beabsichtigt.

## 1. Ausführung und Nachweise

Der lokale Checkout fehlt weiterhin. `git ls-remote https://github.com/Wuerfelduell/Nebelakten.git refs/heads/main` scheitert mit Exit-Code 128: `Could not resolve host: github.com`. Node/npm sind vorhanden, aber ohne vollständige Arbeitskopie wurden keine lokalen Spieltests gestartet. Der GitHub-Dateizugriff funktioniert. Als belastbare Teilprüfung wurden die **abgeschlossenen Push-CI-Läufe desselben Commits** ausgewertet:

- [CI A: Test & Deploy, Build-Job 148286799560](https://github.com/Wuerfelduell/Nebelakten/actions/runs/48299244541/job/148286799560).
- [CI B: Durchspiel (Browser), Job 148286800090](https://github.com/Wuerfelduell/Nebelakten/actions/runs/48299244499/job/148286800090).
- [CI B: vorhandenes Durchspiel-Artefakt](https://github.com/Wuerfelduell/Nebelakten/actions/runs/48299244499/artifacts/16285385597) (vom CI erzeugt; nicht bildlich ausgewertet, kein eigener Screenshot).

| Prüfung | Ergebnis | Beleg / Grenze |
| --- | --- | --- |
| Repo-Regeln | Gelesen | `AGENTS.md`, `docs/codex/CODE.md`, `docs/codex/ABNAHME.md` |
| `npm run build` | CI bestanden | A: Vite 6.4.5, 1061 Module, 13,76 s; B: 13,77 s. Warnungen siehe KC-K04. |
| `npm run durchspiel:node` | Exakter CLI-Aufruf offen | A: Test Nr. 595 „Hauptgeschichte K1–K7 am Stück: alle Kapitel, keine Abstürze, keine fehlenden Inhalte oder Texte“ bestanden; kein Ersatz für separat protokollierten CLI-Aufruf. |
| `node tools/durchspiel/browser.mjs --bis kapitel6_done` | CI-Variante bestanden | B: `node tools/durchspiel/browser.mjs --seed "$SEED" --pfad "$PFAD"`, Seed 1, eisen, Standardziel `kapitel7_done`; K6 und K7 erreicht. Separater Stopp bei K6 nicht ausgeführt. Zielmarke `kapitel6_done` bestätigt in `tools/durchspiel/bot.mjs:26`, Standardziel in `tools/durchspiel/browser.mjs:30`. |
| Speichern/Laden | CI bestanden | B: `node tools/durchspiel/speichertest.mjs --seeds "$SEED" --pfad "$PFAD" --alle 2`, 72 Speicher-/Ladevorgänge, 0 Speicherfunde, alle sieben Kapitel erreicht. |
| `npx vite --port 5179` + gezielter Playwright-Rundgang | Nicht ausgeführt | Kein lokaler Checkout; keine eigene Interaktion mit `window.__nebel`. |
| Englischer Spielrundgang | Nicht ausgeführt | B ohne `--en`; kein Nachweis für Übersetzungen oder Textüberläufe. |
| Bildschirmfotos in `docs/qa/codex_KC/` | Keine | Ohne laufendes Spiel keine authentischen Problemstellenbilder. |

CI A (`npm test`): `# tests 2395`, `# pass 2392`, `# fail 0`, `# skipped 1`, `# todo 2`. Das grüne Ergebnis schließt die bekannten TODO-Verletzungen (KC-V04/V05) ausdrücklich nicht aus.

### Durchspiel-Protokoll (CI B, 09.12., Zeitstempel UTC)

| UTC | Protokoll |
| --- | --- |
| 12:21:48 | K5 Briarholt geschafft (Runde 127). |
| 12:24:12 | Echte Kampfszene K5: `bn_die_motte_im_sonntagsglas` → won (25 Züge). |
| 12:24:16 | Aufstieg Seq 3 bei K5 Briarholt (`bh_buegelraum`). |
| 12:24:21 | Aufstieg Seq 2 bei K5 Briarholt (`bh_buegelraum`); K6 Thron geschafft (Runde 133). |
| 12:25:02 | Echte Kampfszene K6: `bn_die_motte_im_sonntagsglas` → won (7 Züge). |
| 12:25:10 | K7 Varrowmouth geschafft (Runde 153). |
| 12:26:04 | Durchspiel-Test bestanden in 739 s; K6-Ende `kapitel6=k6_ende_koenig`. |

Gesamtlauf: 153 Runden, 3453 Gesprächsknoten, 143 Karten (143 in Weltszene gezeigt), 1120 Entscheidungen, 479 Kämpfe. Der Bericht weist keine Sackgasse, Absturz-, fehlende-Inhalte- oder kaputte-Texte-Sektion aus. Das gilt für den geprüften automatisierten Pfad, nicht alle Antworten, Pfade, Koop-Konstellationen oder Spielerwege.

„Nie gewonnene Kämpfe“: `price_wx_fight`, `ds_starling_gestalt` sowie alle zehn `s1b_*`-Begegnungen (schluessel, maske, sq_uhr, laterne, sq_waage, echo, eisen, faden, kessel, sq_moor). Da der Lauf trotzdem K7 abschließt, wird daraus keine Sackgasse und kein Balance-Fund abgeleitet.

### Weitere positive automatisierte Belege (CI A)

- Nr. 176: älterer Calderwick-Koop-Stand bis zum Thron; Nr. 177: älterer Briarholt-Stand bis zum Thron – bestanden.
- Nr. 248: Himmelsstadt ohne Monster, Niederlage führt nach Calderwick; Nr. 249: Thron verbrennt immer, Rückweg nach Calderwick – bestanden.
- Nr. 693: alle vier K6-Enden über Laden und getrennte Stände – bestanden.
- Nr. 2098: Fahrschein ruft Gestalt, Sieg zählt wie Starling-Sieg; Nr. 2099: Starling stirbt, hinterlässt Rest; als Seq 1 bereits an ihm vorbei – bestanden.
- Nr. 2227: Überfahrt nach dem Thron öffnet ersten Fall am Zollhafen; Nr. 2231: Anreise am Bügelraum erst nach Thron und einem Briarholt-Ende – bestanden.
- Nr. 2380: Himmelsstadt-Kämpfe, Niederlage nach Calderwick ohne Kapitel-Reset; Nr. 2381: K6 endet, Vera trägt Starling ein, Briarholt zeigt auf zweiten Zug; Nr. 2385: Aufstiegstext zweiter Zug nennt Briarholt-Ende – bestanden.

Die Testergebnisse sind Belege für die jeweiligen automatisierten Prüfungen, nicht für das UI-Layout oder alle Spielerentscheidungen. Die frühere CI-Einschränkung vom 08.12. („Durchspielen“ noch laufend) ist durch den abgeschlossenen aktuellen Lauf überholt.

## 2. Funde nach Schwere

Die folgenden Punkte unterscheiden **Spielbefunde** von **statisch belegten Grenzen der Prüfwerkzeuge**. Es gibt nun belegte Daten-/Regeltestbefunde sowie bestätigte Prüfwerkzeuggrenzen. Kein manuell reproduzierter Spielablauffehler; daraus folgt nicht, dass keine existieren.

### Blocker

**KC-B01 – Laufzeitprüfung blockiert (Prüfumgebung, kein Spielblocker)**

- Beleg: DNS-/Checkout-Fehler aus Abschnitt 1. Ohne Arbeitskopie können weder Node-Durchspiel noch lokale Browserprüfung stattfinden.
- Auswirkung: Der automatisierte K6-/K7-Abschluss ist belegt, der reguläre Spielerweg einschließlich der sichtbaren Pflichtinteraktionen jedoch nicht. Hängende Aufträge, fehlende Personen oder verschlossene Wege außerhalb des Bot-Laufs wurden nicht überprüft.
- Nachstellung: Aus einer vollständigen Arbeitskopie von `main` die Abfolge in Abschnitt 4 ausführen.
- Status: offen. Kein bestätigter Blocker im Spiel.

### Starke Verwirrung

**KC-V01 – Durchspiel-Bot ist kein Nachweis verständlicher Spielerführung (Prüflücke)**

- Beleg: [tools/durchspiel/browser.mjs:165–196](https://github.com/Wuerfelduell/Nebelakten/blob/a9c0af0bdcd5fc63b0928a9f4db902abcfc1e270/tools/durchspiel/browser.mjs#L165-L196), [202–219](https://github.com/Wuerfelduell/Nebelakten/blob/a9c0af0bdcd5fc63b0928a9f4db902abcfc1e270/tools/durchspiel/browser.mjs#L202-L219). Der Bot öffnet Dialoge über `N.ui.openDialogue`, wählt nach Zielknoten und schließt Meldungen über `N.ui.close`. Karten werden anschließend separat aufgebaut; dabei wird die Position zurückgesetzt (103–125).
- Folge: Ein erfolgreiches Durchspiel belegt nicht, dass der Spieler ohne internes Wissen den nächsten NPC, Hinweis oder Ausgang findet. Die tatsächliche Erreichbarkeit von Interaktionen über die Spielfigur und die Verständlichkeit der Aufgabenmeldungen sind damit nicht vollständig abgesichert.
- Nachstellung: In Himmelsstadt sämtliche Pflichtinteraktionen über sichtbare UI, echte Bewegung und die normalen Ausgänge durchführen; Zustandsdaten nur zur Diagnose verwenden. Nach jedem Abschnitt den nächsten Schritt aus sichtbaren Hinweisen bestimmen, ohne Flag-Manipulation.
- Status: Werkzeuggrenze bestätigt; konkrete Verwirrung im Spiel unbestätigt.

**KC-V02 – Halbgott-Kämpfe und Thronkampf nicht durch die echte Kampfszene einzeln abgesichert (Prüflücke)**

- Beleg: [tools/durchspiel/browser.mjs:220–247](https://github.com/Wuerfelduell/Nebelakten/blob/a9c0af0bdcd5fc63b0928a9f4db902abcfc1e270/tools/durchspiel/browser.mjs#L220-L247). Der zusätzliche echte Kampf wird einmal je `r.stand` angestoßen; die Auswahl nimmt gewöhnliche Streifgegner und filtert `boss`, `visible_if` und `kgj` aus, mit Rückfall auf `archive_rats`.
- Folge: Die Stichprobe garantiert nicht die echte Boss-Kampfszene samt Einstieg, Ende, Sieg-Folgeeffekten und Rückkehr zur Welt für jeden Pflichtkampf. Sie kann daher für K6 keine vollständige Abnahme liefern. **Aktueller konkreter CI-Beleg:** 12:24:12 UTC (K5) und 12:25:02 UTC (K6) meldet CI B denselben Gegner `bn_die_motte_im_sonntagsglas` als echte Kampfszene. Die Kapitelmarke allein belegt nicht den Aufenthalt am Thron oder die Boss-UI.
- Nachstellung: Jeden für den K6-Fortschritt erforderlichen Halbgott-Kampf und den Abschnitt am Thron im regulären Spiel einzeln prüfen. Danach Auftragsfortschritt, Dialoge und nächste Interaktion kontrollieren. Niederlagen an sich sind kein Fehler.
- Status: Werkzeuggrenze bestätigt; kein konkreter Kampffehler bestätigt.

**KC-V03 – Nachkampf-Zeitüberschreitung kann ohne eigene Fehlermeldung bleiben (Prüflücke)**

- Beleg: [tools/durchspiel/browser.mjs:237–246](https://github.com/Wuerfelduell/Nebelakten/blob/a9c0af0bdcd5fc63b0928a9f4db902abcfc1e270/tools/durchspiel/browser.mjs#L237-L246). `weiterklicken` wartet auf `ui.modal == null && __kampfEnde != null`, aber die Zeitüberschreitung nach 20 Sekunden wird durch `.catch(() => {})` unterdrückt. Anschließend wird die Kampfstichprobe protokolliert und die Oberfläche geschlossen.
- Folge: Ein hängendes Nachkampffenster oder ein fehlender End-Callback kann in dieser Stichprobe unbemerkt bleiben. Andere Prüfungen können den Fehler trotzdem erfassen.
- Nachstellung: Bei jedem Pflichtkampf nach dem Ergebnis beobachten, ob die normale UI selbstständig wieder erreichbar wird und die Folgeinteraktion freigibt. Bleibt ein Fenster hängen, Screenshot und Zustand sichern, bevor es geschlossen wird.
- Status: Statische Prüflücke, kein nachgestellter Hänger im Spiel.

**KC-V04 – Himmelsstadt-Engel ohne korrekte Engelsstufe (belegt: Daten-/Story-Regel)**

- Beleg: CI A, Test 431, 12:14:53 UTC, `tests/codex_JI_regeln.test.js:67:1`. Der Test „Nur Starling, Ismay und der Spieler dürfen Sequenz 1 haben, Engel haben Sequenz 2“ scheitert mit `ERR_ASSERTION`, ist aber als TODO „Belegte Fundstellen aus Auftrag JI“ markiert.
- Konkrete Meldungen: `Gegner hs_engel_1 ohne Engelsstufe`, `Gegner hs_engel_2 ohne Engelsstufe`, `Gegner hs_engel_3 ohne Engelsstufe`.
- Erwartung: Die Engel sind als Seq 2 konsistent klassifiziert. Ob der falsche/fehlende Rang im Kampf-HUD, Bestiar oder Dialog sichtbar wird, ist nicht manuell verifiziert. Kein Progressionsblocker nachgewiesen.
- Nachstellung: `node --test tests/codex_JI_regeln.test.js`; anschließend die drei Begegnungen im regulären Spiel einzeln prüfen.

**KC-V05 – Zusätzliche Seq-1-Metadaten widersprechen der automatisierten Regelprüfung (belegt; lebende Wesen nicht verifiziert)**

- Derselbe CI-Test 431 meldet `tier_seq = 1` für zehn Begegnungen: `s1b_laterne`, `s1b_faden`, `s1b_maske`, `s1b_echo`, `s1b_kessel`, `s1b_eisen`, `s1b_schluessel`, `s1b_sq_waage`, `s1b_sq_moor`, `s1b_sq_uhr`. Für `rivale_<pfad>_1` und `rivale2_<pfad>_1` (je alle zehn genannten Pfad-IDs) sowie `rivale_jagd_1` meldet er sowohl `tier_seq = 1` als auch `beyonder_seq = 1`.
- Das sind insgesamt 31 zusätzliche Begegnungs-IDs mit Seq-1-Metadaten, **nicht automatisch 31 weitere lebende Seq-1-Wesen**. Prüfungen, Projektionen, Tote und Varianten können andere Bedeutung haben; Kapitelzuordnung außerhalb der ausdrücklich benannten Himmelsstadt-Engel und Lebensstatus nicht geprüft. Die feste Regel bleibt: nur Starling, Ismay und Spieler dürfen lebende Seq-1-Wesen sein.
- Nachstellung: `node --test tests/codex_JI_regeln.test.js` (Datei:Zeile wie KC-V04); die tatsächlich in K6 auftretenden Figuren/Begegnungen, Ranganzeigen und Texte mit der Regel abgleichen, Lebensstatus und Fundort dokumentieren. Auch den Übergang nach K7 auf Widersprüche prüfen.

**KC-V06 – Starlings Lebensstatus / nächstes Ziel nach dem Thron (offener Konsistenz-Prüfpunkt, kein belegter Widerspruch)**

- CI A, Tests 248, 249, 2098, 2099, 2227, 2381, alle bestanden. Test 248 nennt „keiner fällt“ in Himmelsstadt, 2099 ausdrücklich Starlings Tod und Rest am Thron. Das kann verschiedene Gegner/Ereignisse meinen; die Testtitel alleine sind kein Story-Widerspruch.
- Nachstellen: Halbgott-Kampf gewinnen und verlieren, Rückfall nach Calderwick prüfen; dann Thron mit und ohne Fahrschein/Seq-1-Variante prüfen. Nach dem Ende den Vera-Eintrag, Rückweg, Briarholt-Hinweis auf den zweiten Zug und Ankunft am Zollhafen lesen. Festhalten, falls ein lebender Starling nach seinem Tod behauptet wird, ein vorzeitig verschwundener NPC eine notwendige Interaktion blockiert oder der Wegweiser an einem nicht mehr erreichbaren Ziel hängt.
- Erwartung: Dialoge, Register, Auftrag und Reisefreigabe widersprechen sich nicht. Status: offen, nicht als Fehler gezählt.

### Kleinigkeiten

**KC-K01 – Englischer Wörterbuchtest deckt Layout und andere Textarten nicht ab (Prüflücke; tatsächlicher Textfehler ggf. höher einstufen)**

- Beleg: [tools/durchspiel/browser.mjs:145, 253–267](https://github.com/Wuerfelduell/Nebelakten/blob/a9c0af0bdcd5fc63b0928a9f4db902abcfc1e270/tools/durchspiel/browser.mjs#L253-L267), [297–304](https://github.com/Wuerfelduell/Nebelakten/blob/a9c0af0bdcd5fc63b0928a9f4db902abcfc1e270/tools/durchspiel/browser.mjs#L297-L304). Nur bei `--en` werden besuchte Dialogknoten und Absätze auf Wörterbucheinträge geprüft. Diese Lücken sind Hinweise und fließen nicht in das Fehlerkriterium ein. Kein expliziter Layouttest für abgeschnittenen Text.
- Folge: Ein grüner Lauf schließt fehlende Übersetzungen in Antworten, Aufträgen, Hinweisen, Karten- oder Kampftexten sowie abgeschnittene Texte nicht aus.
- Nachstellung: K6 mit englischer UI erneut vollständig spielen. Insbesondere Dialogoptionen, Auftragsanzeige, Hinweise, Kampftexte und Kapitelübergang kontrollieren. Bei abgeschnittenen Pflichtinformationen als starke Verwirrung oder Blocker einstufen.
- Status: Werkzeuggrenze bestätigt, kein konkreter englischer Textfehler verifiziert.

**KC-K02 – K6-Endstand im Kopf des Browser-Skripts nicht aufgelistet (Dokumentationsbefund, Ziel nun bestätigt)**

- `tools/durchspiel/browser.mjs:1–14,26–32` nennt nur das Beispiel `kapitel7_done`. Die gültige K6-Marke steht in `tools/durchspiel/bot.mjs:26`: `kapitel6_done`.
- Der frühere offene Kandidat ist damit bestätigt. Aufruf: `node tools/durchspiel/browser.mjs --bis kapitel6_done`. Kein Spielproblem.

**KC-K03 – Veraltete Angabe zur Gestalt im Sackgassenbericht (Werkzeug-Fund)**

- `tools/durchspiel/browser.mjs:285–288` gibt bei Kampfverlusten im Sackgassenfall pauschal aus, der Bot kämpfe ohne Gestalt und Artefakte. `tools/durchspiel/bot.mjs:59–68` aktiviert jedoch bei Bossen bzw. Schwellengegnern die freigeschaltete Gestalt (ggf. für beide Spieler) und beendet sie danach.
- Nachstellung: Stellen vergleichen; bei einer künftigen Sackgasse mit Kampfverlusten auf diese unzutreffende Pauschalisierung achten. Die Angabe „ohne Gestalt“ ist nicht allgemein richtig. Kein solcher Sackgassenbericht in CI B; keine Forderung zur Kampf-Balance.

**KC-K04 – Build-Warnungen (global, K6-Wirkung nicht belegt)**

- CI A und B melden beim erfolgreichen Vite-Build zum Auflösungszeitpunkt nicht aufgelöste Referenzen: `./fonts/pixelify-sans/pixelify-sans.css`, `./sprites/ui/laden_1.png`, `./sprites/ui/titel/logo_2x.png`, `./sprites/ui/titel/logo_glimmen.png`, `./sprites/ui/abspann_trenner.png`, `./sprites/ui/laden_rahmen.png`, `./sprites/ui/laden_punkte.png`. Sie sollen zur Laufzeit aufgelöst werden. Außerdem Chunk-Größenwarnung > 2000 kB.
- Nachstellung: `npm run build`, CI B 12:13:30–44 UTC. Kein Nachweis, dass eine dieser Dateien im Spiel tatsächlich fehlt; Browserlauf ohne gemeldete Browserfehler. Für KC nur festgehalten, nicht repariert.

## 3. Offene Kapitel-6-Abnahme

| Abschnitt | Pflichtprüfung | Status |
| --- | --- | --- |
| Ankunft Himmelsstadt | Einleitung, aktuelle Aufgabe, erreichbarer Weg und verständlicher nächster Schritt | Offen |
| Vorhof | Personen, Hinweise, Ausgänge und Bedingungen nach jeder Pflichtinteraktion; keine Sackgasse | Offen |
| Halbgott-Kämpfe | Jeden Pflichtkampf regulär betreten und beenden; anschließend Fortschrittsbedingungen und Folgehinweise kontrollieren | Offen |
| Starling am Thron | Erreichbarkeit, Dialog- und Kampfverlauf soweit vorgesehen; Story-Konsistenz, Namen, Sequenzen und Lebensstatus | Offen |
| Übergang nach K7 | Regulären Übergang auslösen; tatsächlichen Kapitelstand, Karte und nächsten Auftrag kontrollieren | Offen |
| Deutsch und Englisch | Pflichtdialoge, Antwortoptionen, Hinweise, Aufträge, Kampfanzeigen und Übergang ohne fehlende oder abgeschnittene Texte | Offen |

Story-Soll: keine weiteren lebenden Seq-1-Wesen neben Starling, Ismay und Spieler. Widersprüche mit K1–K5 anhand des vollständigen Spielverlaufs belegen, nicht aus Vermutungen.

## 4. Wiederholungsanleitung

In vollständiger Arbeitskopie auf dem genannten Prüfcommit:

1. `npm run build` ausführen und Exit-Code festhalten.
2. `npm run durchspiel:node` ausführen; erreichte Stände, Abstürze, fehlende Inhalte und hängende Aufträge sichern.
3. `node tools/durchspiel/browser.mjs --bis kapitel6_done` ausführen. `durchspiel-ergebnis/bericht.md`, `bericht.json`, `protokoll.txt` und Fehlerbilder auswerten. Vor erneutem Lauf sichern: Das Skript löscht sein Ausgabe-Verzeichnis zu Beginn (Zeilen 34–35).
4. Englischen Durchspieltest mit `node tools/durchspiel/browser.mjs --bis kapitel6_done --en` wiederholen.
5. `npx vite --port 5179` starten. Mit Playwright auf `http://localhost:5179/` die in Abschnitt 3 genannten Stationen regulär durchlaufen. `window.__nebel.state`, `ui` und `content` für Diagnose verwenden, nicht um blockierte Storyschritte künstlich zu überspringen.
6. Bei jeder Problemstelle vor weiteren Aktionen Screenshot, sichtbaren Text, aktuellen Karten-/Kapitelstand, relevante Auftragszustände und letzte Aktion sichern. Screenshots unter `docs/qa/codex_KC/` ablegen. Funde mit Datei:Zeile oder reproduzierbaren Schritten nach Blocker / starke Verwirrung / Kleinigkeit eintragen.
7. Keine Balance-Empfehlungen aus Kampfverlusten oder hoher Schwierigkeit ableiten. Nur technisch oder inhaltlich belegte Probleme melden.

## 5. Fazit

CI-Build, automatisierter K1–K7-Browserlauf und Save/Load am geprüften Stand bestanden. Keine nachgewiesene Progressionssackgasse im geprüften Lauf. **Zwei konkrete Daten-/Regeltestbefunde (KC-V04/V05), drei bestätigte stärkere Prüfwerkzeuggrenzen (KC-V01–V03), ein offener Konsistenz-Prüfpunkt (KC-V06), vier kleinere Prüf-/Dokumentationsbefunde (KC-K01–K04).** Kein bestätigter manuell reproduzierter Spielfehler. Keine Freigabe für die manuelle K6-Abnahme, den exakten Node-CLI-Lauf, die englische Oberfläche oder die vollständige Einhaltung der Story-Regel. KC-B01 bleibt als Prüfblocker offen. Keine Spielcode-/Balanceänderung, keine erfundenen Testresultate oder Screenshots.
