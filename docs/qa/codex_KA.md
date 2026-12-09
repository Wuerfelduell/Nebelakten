# KA – Prüfbericht Kapitel 4: Calderwick

**Datum:** 08.12.2026  
**Referenz:** `main` bei [67e3f2451871f186a8d8335d20025f3bae7c154c](https://github.com/Wuerfelduell/Nebelakten/commit/67e3f2451871f186a8d8335d20025f3bae7c154c)  
**Status: Teilprüfung; keine Spielabnahme.** Kapitel 4–7 sind Vorrat nach Early Access. Keine Änderungen an Spielcode, Story oder Balance.

## 1. Testprotokoll

Die Regeln `AGENTS.md`, `docs/codex/CODE.md` und `docs/codex/ABNAHME.md` wurden gelesen. Zusätzlich wurde der im Auftrag genannte Browser-Runner statisch geprüft.

| Prüfung | Ergebnis | Beleg |
| --- | --- | --- |
| Lokaler Checkout von `main` | Blockiert | `git ls-remote https://github.com/Wuerfelduell/Nebelakten.git refs/heads/main` → Exit 128, `Could not resolve host: github.com`. Kein lokaler Repository-Arbeitsbaum. |
| `npm run build` | Bestanden in vorhandener CI; nicht lokal ausgeführt | [CI-Durchspiel, Job 147675544732](https://github.com/Wuerfelduell/Nebelakten/actions/runs/48121946281/job/147675544732), Schritt `Run npm run build`: completed/success; ebenso npm ci und Playwright-Browser. Identischer Referenzcommit. |
| `npm run durchspiel:node` | Nicht ausgeführt / kein Ergebnis | Kein lokaler Checkout; kein entsprechendes verifiziertes CI-Ergebnis. |
| `node tools/durchspiel/browser.mjs --bis …` | Nicht lokal ausgeführt; CI-Durchspiel noch laufend zum Prüfzeitpunkt | [Workflow 48121946281](https://github.com/Wuerfelduell/Nebelakten/actions/runs/48121946281), Schritt `Durchspielen`: in_progress. Abruf der Job-Logs ergab HTTP 404 (BlobNotFound). Kein abgeschlossener Bericht zum Auswerten. |
| `npx vite --port 5179` + gezielte Playwright-Prüfung | Nicht ausgeführt | Ohne Checkout kein lokales Spiel und kein `window.__nebel`. |
| Bildschirmfotos in `docs/qa/codex_KA/` | Keine | Keine gerenderte Spielsitzung; keine nachstellbaren Problemstellen fotografiert. |

**Wichtig:** Die CI-Metadaten belegen ausschließlich den erfolgreichen Build, nicht das Bestehen des Durchspiels. Es wurden weder ein Abbruch in Kapitel 4 noch hängende Aufträge beobachtet; aufgrund der fehlenden Ausführung kann aber auch keiner ausgeschlossen werden. Das Fehlen eines Befunds ist kein Bestehensnachweis.

## 2. Funde nach Schweregrad

### Blocker

Keine bestätigten Spielblocker. Die fehlende lokale Ausführung ist ein **Prüfblocker**, kein Fehler des Spiels. Nachstellung: obiger Git-Befehl, Exit 128. Der erfolgreiche Build in GitHub Actions hebt diesen Prüfblocker nicht auf.

### Starke Verwirrung

Keine bestätigten Fälle. Insbesondere Wegweisung in Calderwick, Pfadviertel im Koop, Zirkel, Kopfgeld-Aufträge und Kapitelübergang sind nicht praktisch geprüft.

### Kleinigkeit

Keine bestätigten Fälle. Englische Textlücken oder visuelle Textabschnitte sind nicht praktisch geprüft.

## 3. Statische Prüfbefunde am Browser-Runner

Die folgenden Punkte betreffen den Aussageumfang des Testwerkzeugs, **nicht nachgewiesene Spielfehler**. Zeilenangaben beziehen sich auf `tools/durchspiel/browser.mjs` (Blob `f0d694e9dd5d36621277bf4813ad4346b792b861`) aus der Referenz.

| ID | Befund / Beleg | Konsequenz für KA |
| --- | --- | --- |
| KA-P1 | Z. 103–125: Karten werden durch direkte Zuweisung an `state.map`, Zurücksetzen der Position und Neustart der Szene aufgebaut. Z. 164–196: Bot arbeitet auf dem Spielstand und ruft Dialogmethoden direkt auf. | Ein erfolgreicher Durchspielbericht ersetzt keine Prüfung tatsächlicher Tür-, Wege-, NPC- oder Hinweis-Erreichbarkeit, noch der verständlichen Wegführung. |
| KA-P2 | Z. 207–208: Meldungsfenster werden nach Bot-Schritten geschlossen, z. B. bei erledigten Aufträgen oder Kapitelende. | Der Bot belegt nicht, dass die sichtbare Auftragsmeldung das nächste Ziel erklärt oder durch reguläres Weiterklicken verlässlich verlassen werden kann. |
| KA-P3 | Z. 29, 139–155: Koop ist ein expliziter Schalter; der Browser-Runner startet eine Seite mit 1280 × 720 und benutzt bei `--koop` das Menü für zwei Spieler. | Ein Standardlauf ist kein Koop-Nachweis. Auch ein erfolgreicher Koop-Lauf belegt noch nicht das Auseinanderlaufen und Wiederzusammenfinden in den Pfadvierteln oder die Lesbarkeit beider Bildhälften. |
| KA-P4 | Z. 220–244: Die Stichprobe der echten Kampfszene wählt einen gewöhnlichen Streifgegner, nicht gezielt den Kopfgeld-Boss. Z. 239 unterdrückt eine Zeitüberschreitung beim Weiterklicken nach dem Kampf. | Boss-spezifische Darstellung, Rückkehr aus dem Kampf und Auftragsfortschritt müssen separat geprüft werden. Der unterdrückte Timeout ist eine Prüflücke; ein konkreter Hänger im Spiel wurde nicht reproduziert. |
| KA-P5 | Z. 31, 145, 253–267: Englisch ist opt-in (`--en`); geprüft werden besuchte Dialogknoten mit fehlendem Wörterbucheintrag. Z. 191 liest `textContent`, nicht sichtbare Textgrenzen. | Ein grüner Lauf ohne `--en` deckt die Englischprüfung nicht ab. Auch der englische Lauf beweist nicht, dass Text in Dialog, Journal, Auftragsanzeige oder Splitscreen vollständig sichtbar ist. |
| KA-P6 | Z. 277–304: Bericht erfasst u. a. erreichte Stände, Aufstiege, Sackgassen, Abstürze und Textfehler. In diesem Runner ist keine explizite Prüfung der drei zulässigen lebenden Sequenz-1-Wesen sichtbar. | Story-Konsistenz muss durch Sichtung tatsächlicher Gespräche und Zustände ergänzt werden. Daraus folgt kein nachgewiesener Story-Widerspruch. |

Die Prüflücken sind kein Vorschlag zur Änderung des Spielcodes oder zur Abschwächung von Tests.

## 4. Offene Nachstellung im Spiel (KA-Abnahme)

Die Schritte sind ein Prüfplan, keine ausgeführten Aktionen. Je Fall: Ausgangsspielstand, Sprache, Pfad, Solo/Koop, Karten-ID, beobachtete Quest-/Flag-Zustände, tatsächliches Ergebnis und ggf. Screenshot festhalten.

| Prüfpunkt | Konkrete Nachstellung / Soll |
| --- | --- |
| Ankunft Calderwick | Kapitel 3 regulär abschließen und nach Calderwick reisen. Ohne Kenntnis interner IDs den nächsten Hauptauftrag aus Dialog, Journal und Kartenhinweisen ermitteln. Zielperson/Tür/Hinweis aufsuchen und normalen Rückweg prüfen. |
| Aufstieg Seq 4 | Voraussetzungen aus dem Spiel ermitteln, regulären Aufstieg ausführen. Sequenz und Auftragsfortschritt nach Rückkehr in die Welt sowie nach Speichern/Laden vergleichen. Keine Balancebewertung. |
| Pfadviertel, solo | Zutritt, relevante Ansprechpartner, Hinweisaufnahme, Rückweg und Folgeziel über normale Spielinteraktionen prüfen. Abbruch/Wiederbetreten vor und nach dem Auftrag. |
| Pfadviertel, Koop | Zwei Spieler regulär anmelden; auf verschiedenen Pfaden getrennt in die Viertel wechseln, Aufgaben in beiden Reihenfolgen erledigen, zurückkehren und gemeinsame Fortsetzung auslösen. Beide Bildhälften auf blockierende Fenster, falsche Ziele oder unlesbare Texte prüfen. Keine Fortschrittsflags manuell setzen. |
| Zirkel | Relevante Zirkelaufträge aus den sichtbaren Hinweisen verfolgen. Zugang, Pflichtgespräch/-entscheidung, Erreichbarkeit von Personen und anschließend sichtbares Folgeziel prüfen; erneut betreten nach Abschluss. |
| Kopfgeld-Bosse | Jeden im Spiel verfügbaren Kopfgeldauftrag annehmen, Ziel identifizieren, Boss regulär bekämpfen, Rückkehr in die Welt, Questabschluss und gegebenenfalls Abgabe prüfen. Niederlage allein ist kein Bug; relevant sind z. B. verlorene Questobjekte, nicht erneut erreichbare Pflichtkämpfe oder festhängende Modalzustände. |
| Übergang Kapitel 5 | Alle im Spiel kommunizierten Pflichtbedingungen erfüllen, Abschlussdialog und Reise nach Briarholt regulär auslösen. Kapitelstand, Zielkarte, Journal, Spielerzustand und Fortsetzung nach Speichern/Laden prüfen. |
| Story-Konsistenz | Namen, Titel, Sequenzen und lebend/tot-Status mit den früheren Kapiteln abgleichen. Nur Starling, Ismay und der Spieler dürfen lebende Seq-1-Wesen sein; Erwähnungen historischer/toter Wesen von gegenwärtig lebenden unterscheiden. Jeden möglichen Widerspruch mit genauem Dialog/Kontext belegen. |
| Englisch | Dieselben Abschnitte mit EN durchgehen; Dialog, Auswahl, Auftragsziel, Journal, Menü und beide Koop-Hälften auf fehlende/abgeschnittene Übersetzung und Platzhalter prüfen. |

## 5. Ausführung im vollständigen Checkout

In der vom Auftrag geforderten Reihenfolge:

1. `npm run build`
2. `npm run durchspiel:node`
3. `node tools/durchspiel/browser.mjs --bis <gültiger Stand nach Kapitel 4>`  
   Der Kopf des gelesenen Runners (Z. 3, 26–31) dokumentiert `kapitel7_done` als Beispiel/Standard, nicht die vollständige Standliste. Den exakten K4-Endstand vor Ausführung in der Bot-Standdefinition bestätigen, statt einen geratenen Wert als getestet zu protokollieren.
4. Zusätzlich Browser-Runner mit demselben Ziel und `--en` bzw. `--koop` ausführen; Ergebnisse getrennt sichern. Achtung: Z. 34–35 löscht beim erneuten Start den Ordner `durchspiel-ergebnis/`. Pro Lauf `bericht.md`, `bericht.json`, `protokoll.txt` und Bilder vor dem nächsten Start separat sichern.
5. `npx vite --port 5179`; mit Playwright die Punkte aus Abschnitt 4 im echten Spiel nachstellen. `window.__nebel` zur Beobachtung nutzen. Problemstellen tatsächlich fotografieren und im Bericht mit `docs/qa/codex_KA/` referenzieren.

**Fazit:** Build in CI erfolgreich, Kapitel 4 nicht abgenommen. Eine Einstufung der tatsächlichen Spielbefunde nach Blocker / starke Verwirrung / Kleinigkeit bleibt offen, bis Durchspielberichte und gezielte Spielprüfung vorliegen. Keine Balance-Vorschläge und keine Änderung außerhalb dieses Berichts.
