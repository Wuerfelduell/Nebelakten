# KC – Prüfbericht Kapitel 6 (Himmelsstadt)

**Stand:** 08.12.2026 · **Prüfbasis:** `main` bei [67e3f2451871f186a8d8335d20025f3bae7c154c](https://github.com/Wuerfelduell/Nebelakten/commit/67e3f2451871f186a8d8335d20025f3bae7c154c)

**Status: Teilprüfung, keine Spielabnahme.** Kapitel 4–7 sind Vorrat nach dem Early Access. Dieser Bericht erfasst Arbeit für später. Keine Änderungen an Spielcode, Story oder Balance. Hoher Schwierigkeitsgrad ist beabsichtigt.

## 1. Ausführung und Nachweise

| Prüfung | Ergebnis | Beleg / Einschränkung |
| --- | --- | --- |
| Repo-Regeln | Gelesen | `AGENTS.md`, `docs/codex/CODE.md`, `docs/codex/ABNAHME.md` |
| `npm run build` | CI: erfolgreich; lokal nicht ausgeführt | [Durchspiel-Workflow 48121946281, Job 147675544732](https://github.com/Wuerfelduell/Nebelakten/actions/runs/48121946281/job/147675544732): Checkout, npm ci, Playwright-Browser und Build abgeschlossen mit `success`. |
| `npm run durchspiel:node` | Nicht ausgeführt | Kein lokaler Checkout; kein entsprechendes verifiziertes Ergebnis. |
| `node tools/durchspiel/browser.mjs --bis <K6-Endstand>` | Nicht ausgeführt | Im vorhandenen CI-Lauf war der Schritt „Durchspielen“ bei der letzten Abfrage noch `in_progress`; Zielerreichung und konkrete Fehler unbekannt. Kein abgeschlossener Bericht vorliegend. |
| `npx vite --port 5179` + gezielter Playwright-Rundgang | Nicht ausgeführt | Keine lokale lauffähige Arbeitskopie. |
| Englischer Spielrundgang | Nicht ausgeführt | Statisch geprüft wurde nur, was das Durchspielskript abdeckt. |
| Bildschirmfotos in `docs/qa/codex_KC/` | Keine | Ohne laufendes Spiel keine authentischen Aufnahmen. |

Der GitHub-Dateizugriff funktionierte. Die lokale Laufzeit hatte Node/npm, aber keinen Repo-Checkout. Der Versuch `git ls-remote https://github.com/Wuerfelduell/Nebelakten.git refs/heads/main` endete mit Exit-Code 128:

```text
fatal: unable to access 'https://github.com/Wuerfelduell/Nebelakten.git/': Could not resolve host: github.com
```

Der vorhandene CI-Build ist ein externer Nachweis, kein eigener Testlauf. Auch ein später grüner CI-Durchspieltest ersetzt den gezielten Rundgang nicht. Es wurden keine weiteren Quelldateien außerhalb der genannten Regeln und des Browser-Durchspielskripts gelesen.

## 2. Funde nach Schwere

Die folgenden Punkte unterscheiden **Spielbefunde** von **statisch belegten Grenzen der Prüfwerkzeuge**. Es gibt keine reproduzierten Kapitel-6-Spielfehler; daraus folgt nicht, dass keine existieren.

### Blocker

**KC-B01 – Laufzeitprüfung blockiert (Prüfumgebung, kein Spielblocker)**

- Beleg: DNS-/Checkout-Fehler aus Abschnitt 1. Ohne Arbeitskopie können weder Node-Durchspiel noch lokale Browserprüfung stattfinden.
- Auswirkung: Erreichen von Himmelsstadt, Abschluss der Halbgott-Kämpfe, Starling am Thron und Übergang nach K7 sind nicht belegt. Hängende Aufträge, fehlende Personen oder verschlossene Wege wurden nicht überprüft.
- Nachstellung: Aus einer vollständigen Arbeitskopie von `main` die Abfolge in Abschnitt 4 ausführen.
- Status: offen. Kein bestätigter Blocker im Spiel.

### Starke Verwirrung

**KC-V01 – Durchspiel-Bot ist kein Nachweis verständlicher Spielerführung (Prüflücke)**

- Beleg: [tools/durchspiel/browser.mjs:165–196](https://github.com/Wuerfelduell/Nebelakten/blob/67e3f2451871f186a8d8335d20025f3bae7c154c/tools/durchspiel/browser.mjs#L165-L196), [202–219](https://github.com/Wuerfelduell/Nebelakten/blob/67e3f2451871f186a8d8335d20025f3bae7c154c/tools/durchspiel/browser.mjs#L202-L219). Der Bot öffnet Dialoge über `N.ui.openDialogue`, wählt nach Zielknoten und schließt Meldungen über `N.ui.close`. Karten werden anschließend separat aufgebaut; dabei wird die Position zurückgesetzt (103–125).
- Folge: Ein erfolgreiches Durchspiel belegt nicht, dass der Spieler ohne internes Wissen den nächsten NPC, Hinweis oder Ausgang findet. Die tatsächliche Erreichbarkeit von Interaktionen über die Spielfigur und die Verständlichkeit der Aufgabenmeldungen sind damit nicht vollständig abgesichert.
- Nachstellung: In Himmelsstadt sämtliche Pflichtinteraktionen über sichtbare UI, echte Bewegung und die normalen Ausgänge durchführen; Zustandsdaten nur zur Diagnose verwenden. Nach jedem Abschnitt den nächsten Schritt aus sichtbaren Hinweisen bestimmen, ohne Flag-Manipulation.
- Status: Werkzeuggrenze bestätigt; konkrete Verwirrung im Spiel unbestätigt.

**KC-V02 – Halbgott-Kämpfe und Thronkampf nicht durch die echte Kampfszene einzeln abgesichert (Prüflücke)**

- Beleg: [tools/durchspiel/browser.mjs:220–247](https://github.com/Wuerfelduell/Nebelakten/blob/67e3f2451871f186a8d8335d20025f3bae7c154c/tools/durchspiel/browser.mjs#L220-L247). Der zusätzliche echte Kampf wird einmal je `r.stand` angestoßen; die Auswahl nimmt gewöhnliche Streifgegner und filtert `boss`, `visible_if` und `kgj` aus, mit Rückfall auf `archive_rats`.
- Folge: Die Stichprobe garantiert nicht die echte Boss-Kampfszene samt Einstieg, Ende, Sieg-Folgeeffekten und Rückkehr zur Welt für jeden Pflichtkampf. Sie kann daher für K6 keine vollständige Abnahme liefern.
- Nachstellung: Jeden für den K6-Fortschritt erforderlichen Halbgott-Kampf und den Abschnitt am Thron im regulären Spiel einzeln prüfen. Danach Auftragsfortschritt, Dialoge und nächste Interaktion kontrollieren. Niederlagen an sich sind kein Fehler.
- Status: Werkzeuggrenze bestätigt; kein konkreter Kampffehler bestätigt.

**KC-V03 – Nachkampf-Zeitüberschreitung kann ohne eigene Fehlermeldung bleiben (Prüflücke)**

- Beleg: [tools/durchspiel/browser.mjs:237–246](https://github.com/Wuerfelduell/Nebelakten/blob/67e3f2451871f186a8d8335d20025f3bae7c154c/tools/durchspiel/browser.mjs#L237-L246). `weiterklicken` wartet auf `ui.modal == null && __kampfEnde != null`, aber die Zeitüberschreitung nach 20 Sekunden wird durch `.catch(() => {})` unterdrückt. Anschließend wird die Kampfstichprobe protokolliert und die Oberfläche geschlossen.
- Folge: Ein hängendes Nachkampffenster oder ein fehlender End-Callback kann in dieser Stichprobe unbemerkt bleiben. Andere Prüfungen können den Fehler trotzdem erfassen.
- Nachstellung: Bei jedem Pflichtkampf nach dem Ergebnis beobachten, ob die normale UI selbstständig wieder erreichbar wird und die Folgeinteraktion freigibt. Bleibt ein Fenster hängen, Screenshot und Zustand sichern, bevor es geschlossen wird.
- Status: Statische Prüflücke, kein nachgestellter Hänger im Spiel.

**KC-V04 – Story-Regel der drei lebenden Sequenz-1-Wesen ist nicht abgenommen (Prüflücke)**

- Soll laut Auftrag: Ausschließlich Starling, Ismay und der Spieler dürfen lebende Seq-1-Wesen sein. Historische Tote oder Darstellungen sind nicht automatisch ein Verstoß; der Spieler muss nicht bereits zu jedem Zeitpunkt Seq 1 erreicht haben.
- Beleg: Die sichtbaren Berichtskriterien in [tools/durchspiel/browser.mjs:276–308](https://github.com/Wuerfelduell/Nebelakten/blob/67e3f2451871f186a8d8335d20025f3bae7c154c/tools/durchspiel/browser.mjs#L276-L308) enthalten keine explizite Abnahme dieser Figurenregel. Die zugrundeliegenden Storydaten und Bot-Implementierung wurden nicht gelesen.
- Nachstellung: Alle in K6 auftretenden Figuren und Lore-Aussagen anhand der sichtbaren Dialoge, Kampfbezeichnungen, Akten und des vorangegangenen Spielverlaufs abgleichen. Je Aussage Name, Sequenz, Lebensstatus, Fundort und genauen Wortlaut notieren. Auch den Übergang nach K7 auf Widersprüche prüfen.
- Status: offen; kein Verstoß behauptet.

### Kleinigkeiten

**KC-K01 – Englischer Wörterbuchtest deckt Layout und andere Textarten nicht ab (Prüflücke; tatsächlicher Textfehler ggf. höher einstufen)**

- Beleg: [tools/durchspiel/browser.mjs:145, 253–267](https://github.com/Wuerfelduell/Nebelakten/blob/67e3f2451871f186a8d8335d20025f3bae7c154c/tools/durchspiel/browser.mjs#L253-L267), [297–304](https://github.com/Wuerfelduell/Nebelakten/blob/67e3f2451871f186a8d8335d20025f3bae7c154c/tools/durchspiel/browser.mjs#L297-L304). Nur bei `--en` werden besuchte Dialogknoten und Absätze auf Wörterbucheinträge geprüft. Diese Lücken sind Hinweise und fließen nicht in das Fehlerkriterium ein. Kein expliziter Layouttest für abgeschnittenen Text.
- Folge: Ein grüner Lauf schließt fehlende Übersetzungen in Antworten, Aufträgen, Hinweisen, Karten- oder Kampftexten sowie abgeschnittene Texte nicht aus.
- Nachstellung: K6 mit englischer UI erneut vollständig spielen. Insbesondere Dialogoptionen, Auftragsanzeige, Hinweise, Kampftexte und Kapitelübergang kontrollieren. Bei abgeschnittenen Pflichtinformationen als starke Verwirrung oder Blocker einstufen.
- Status: Werkzeuggrenze bestätigt, kein konkreter englischer Textfehler verifiziert.

**KC-K02 – K6-Endstand im Kopf des Browser-Skripts nicht aufgelistet (Dokumentationsbefund)**

- Beleg: [tools/durchspiel/browser.mjs:1–14, 26–32](https://github.com/Wuerfelduell/Nebelakten/blob/67e3f2451871f186a8d8335d20025f3bae7c154c/tools/durchspiel/browser.mjs#L1-L32). Der Kopf nennt nur das Beispiel `kapitel7_done`; der Parameter wird ohne eigene Liste der gültigen Zwischenstände weitergereicht.
- Folge: Der exakte K6-Endstand lässt sich aus dieser Datei allein nicht verifizieren. `kapitel6_done` ist ein naheliegender, aber hier nicht bestätigter Kandidat.
- Nachstellung: Vor Ausführung den tatsächlichen K6-Endstand in der Durchspiel-Standdefinition bestätigen; Ziel und erreichten Stand im Ergebnis festhalten.
- Status: bestätigt; kein Spielproblem.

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
3. Gültigen K6-Endstand bestätigen; `node tools/durchspiel/browser.mjs --bis <bestätigter K6-Endstand>` ausführen. `durchspiel-ergebnis/bericht.md`, `bericht.json`, `protokoll.txt` und Fehlerbilder auswerten. Vor erneutem Lauf sichern: Das Skript löscht sein Ausgabe-Verzeichnis zu Beginn (Zeilen 34–35).
4. Englischen Durchspieltest mit demselben Ziel und `--en` wiederholen.
5. `npx vite --port 5179` starten. Mit Playwright auf `http://localhost:5179/` die in Abschnitt 3 genannten Stationen regulär durchlaufen. `window.__nebel.state`, `ui` und `content` für Diagnose verwenden, nicht um blockierte Storyschritte künstlich zu überspringen.
6. Bei jeder Problemstelle vor weiteren Aktionen Screenshot, sichtbaren Text, aktuellen Karten-/Kapitelstand, relevante Auftragszustände und letzte Aktion sichern. Screenshots unter `docs/qa/codex_KC/` ablegen. Funde mit Datei:Zeile oder reproduzierbaren Schritten nach Blocker / starke Verwirrung / Kleinigkeit eintragen.
7. Keine Balance-Empfehlungen aus Kampfverlusten oder hoher Schwierigkeit ableiten. Nur technisch oder inhaltlich belegte Probleme melden.

## 5. Fazit

CI-Build erfolgreich. Die lokale Prüfung und damit die eigentliche Kapitel-6-Abnahme sind nicht abgeschlossen. **0 bestätigte Spielbefunde (keine Aussage über Fehlerfreiheit)**; dokumentiert sind ein Prüfblocker, vier stärker relevante Prüflücken und zwei kleinere Prüf-/Dokumentationsbefunde. Kein Spielcode geändert, keine erfundenen Testresultate oder Screenshots.
