# KD – Prüfbericht Kapitel 7 (Varrowmouth) und Enden

**Stand:** 09.12.2026 · `main` bei `03f7a92029f72f3f000e228b1ad2881160083544`  
**Einordnung:** Vorrat nach Early Access (Kapitel 4–7). Nur Bericht, keine Spiel-, Daten-, Test- oder Balance-Änderung.  
**Abnahme:** teilweise geprüft; keine Freigabe sämtlicher Enden im echten Browser. Ein belegter Regelverstoß, ein wesentlicher Abdeckungsmangel und ein offener Grafikhinweis. Keine bestätigte spielerische Sackgasse im ausgewerteten Lauf.

## 1. Prüfgrundlage und Ausführungsstatus

Der lokale Checkout war in der Prüfumgebung nicht möglich. Der Versuch `GIT_TERMINAL_PROMPT=0 git ls-remote https://github.com/Wuerfelduell/Nebelakten.git refs/heads/main` endete mit `Could not resolve host: github.com` (Exit 128). Es lag kein Arbeitsbaum vor. GitHub-Dateizugriff und Actions-Protokolle waren dagegen verfügbar.

Deshalb wurden vorhandene, erfolgreiche Push-CI-Läufe **genau des oben genannten main-Commits** ausgewertet. Das sind keine neu gestarteten Tests. Gelesen wurden AGENTS.md, CODE.md, ABNAHME.md und tools/durchspiel/browser.mjs; die übrigen Fundstellen entstammen den CI-Protokollen.

| Prüfung | Ergebnis / Reichweite |
| --- | --- |
| `npm run build` | CI grün (Build-Job und Durchspiel-Job); Warnung zum Abspann-Trenner, siehe KD-K1. |
| `npm run durchspiel:node` | Nicht separat ausgeführt bzw. als eigener Aufruf nicht belegt. Ersatzbelege: npm-test-Hauptgeschichte (TAP 585) und separater Speichertest im Durchspiel-Job. |
| `node tools/durchspiel/browser.mjs --bis kapitel7_done` | CI grün, tatsächlicher Aufruf `node tools/durchspiel/browser.mjs --seed "$SEED" --pfad "$PFAD"` mit Seed 1 / eisen. Identisches Ziel per Default (browser.mjs:30). 716 s. |
| `npm test` | CI: 2383 Tests, 2380 pass, 0 fail, 0 cancelled, 1 skipped, 2 todo. Einer der TODO-Tests meldet die geforderte Sequenz-1-Regel als verletzt (KD-B1). |
| Speichern/Laden | CI: `node tools/durchspiel/speichertest.mjs --seeds "$SEED" --pfad "$PFAD" --alle 2` OK, 145 Runden, 72-mal gespeichert und geladen, 0 Speicherfunde, K7 erreicht. |
| `npx vite --port 5179` + gezielte Playwright-Wege | Nicht ausgeführt: Checkout fehlt. Ankunft, alle drei Tage, Ismays Duell, alle Schlussbilder, „Würdig“ und Abspann nicht selbst visuell geprüft. |
| Englisch im Browser | Nicht ausgeführt. Der vorhandene Browserlauf hatte kein `--en`. Wörterbuchtests bestanden, keine Aussage über Textüberlauf oder tatsächliche Darstellung. |

Belegquellen (alle zum angegebenen Commit):

- [Durchspiel (Browser, ganze Geschichte), Run 48246411624](https://github.com/Wuerfelduell/Nebelakten/actions/runs/48246411624), Job 148106373595, 09.12.2026, 06:48–07:01 UTC (07:48–08:01 MEZ). Relevante Schritte: Build, Durchspielen, Speichern und Laden.
- [Test & Deploy, Run 48246411658](https://github.com/Wuerfelduell/Nebelakten/actions/runs/48246411658), Job 148105886900, 09.12.2026, 06:46–06:51 UTC. Relevante Schritte: npm test, npm run build.
- [Rauchtest, Run 48246411623](https://github.com/Wuerfelduell/Nebelakten/actions/runs/48246411623), Job 148105887212, erfolgreich laut Schrittstatus; kein Nachweis für alle K7-Enden.
- [Vorhandenes CI-Artefakt durchspiel-ergebnis](https://github.com/Wuerfelduell/Nebelakten/actions/runs/48246411624/artifacts/16257536590) (14 Tage Aufbewahrung laut Log). Verlinkt, nicht als eigenes Bildschirmfoto ausgegeben; Bildinhalt nicht ausgewertet.

### Ergebnis des vorhandenen Browserlaufs

- K1 Kettlegate → K2 Wexmoor → K3 Dunscar → K4 Calderwick → K5 Briarholt → K6 Thron → K7 Varrowmouth.
- `K7 Varrowmouth geschafft (Runde 217)` (06:59:35 UTC); `Ziel kapitel7_done: geschafft` (07:00:22 UTC).
- 217 Runden, 3453 Gesprächsknoten, 148 Karten (alle 148 in der Weltszene gezeigt), 1116 Entscheidungen, 505 Kämpfe.
- Echter K7-Kampf: `vme_zollgeist → won (6 Züge)`. Das ist nicht Ismays Duell.
- Im Abschlussbericht keine gemeldete Sackgasse, fehlenden Inhalte, kaputten Texte oder Abstürze. Das gilt nur für die durchlaufenen Schritte und die vorhandenen Prüfkriterien.
- 11 nie gewonnene Kämpfe: `ds_starling_gestalt` sowie die zehn `s1b_*` aus KD-B1. Kein Balance-Fund; hohe Härte ist gewollt.
- Endenliste endet bei `kapitel6=k6_ende_koenig`; kein separat ausgewiesener K7-Endenschlüssel, kein Nachweis für „Würdig“. Aufstiegsliste endet bei Seq 2. Die Tests 2227–2230 benutzen ebenfalls die historischen `k6_ende_*`-IDs für Varrowmouth; daraus allein folgt kein falsches Kapitelende (siehe KD-V1).

## 2. Blocker

### KD-B1 – Sequenz-1-Regel weiterhin nicht erfüllt (bestätigter Daten-/Regelverstoß; Story-Abnahmeblocker)

**Soll:** Nur Starling, Ismay und der Spieler dürfen lebende Sequenz-1-Wesen sein; Engel sind Sequenz 2. Keine weiteren echten lebenden Sequenz-1-Pfadgänger.

**Ist / Beleg:** Im CI-Protokoll von Run 48246411658 meldet TAP 426 am 09.12.2026 um 06:48:07 UTC `not ok ... # TODO Belegte Fundstellen aus Auftrag JI`. Testort `tests/codex_JI_regeln.test.js:67`, Assertion bei :99, Hilfsfunktion :15. Die folgenden IDs und Felder werden konkret beanstandet:

| Datensatz | Abweichung laut Assertion |
| --- | --- |
| `hs_engel_1`, `hs_engel_2`, `hs_engel_3` | ohne Engelsstufe |
| `s1b_laterne`, `s1b_faden`, `s1b_maske`, `s1b_echo`, `s1b_kessel`, `s1b_eisen`, `s1b_schluessel`, `s1b_sq_waage`, `s1b_sq_moor`, `s1b_sq_uhr` | jeweils `tier_seq = 1` |
| `rivale_<pfad>_1` und `rivale2_<pfad>_1` für laterne, faden, maske, echo, kessel, eisen, schluessel, sq_waage, sq_moor, sq_uhr (20 Datensätze) | jeweils `tier_seq = 1` und `beyonder_seq = 1` |
| `rivale_jagd_1` | `tier_seq = 1` und `beyonder_seq = 1` |

**Nachstellen:** Auf demselben Commit `node --test tests/codex_JI_regeln.test.js`; TODO-Ausgabe samt Fundliste prüfen, nicht nur den Exit-Code. Im späteren Browser-Review bei den Ritualwächtern und Rivalen zusätzlich prüfen, ob sie als lebende Seq-1-Wesen bezeichnet werden. Auch Engel aus K6 auf Stufenangabe kontrollieren.

**Auswirkung:** Widerspruch zur ausdrücklich festgelegten Weltregel auf Datenebene; der CI-Gesamtstatus bleibt wegen TODO grün. TAP 1784 (keine weiteren Seq-1-Pfadgänger, zehn Engel erzählt als Seq 2) besteht gleichzeitig. Die erzählerische Darstellung kann also teilweise korrekt sein, während Kampfmetadaten davon abweichen. Nicht nachgewiesen ist, dass sämtliche genannten Varianten tatsächlich als zusätzliche lebende Wesen im Spiel erscheinen. Keine Aussage über falsche Kampfwerte; kein Vorschlag zur Abschwächung. Bereits in JI dokumentiert, keine neue Entdeckung behauptet.

## 3. Starke Verwirrung / erhebliche Prüflücke

### KD-V1 – Grünes Kapitelziel ist kein Nachweis für alle Varrowmouth-Enden und den Abspann (bestätigte Abdeckungslücke, kein nachgewiesener Spielfehler)

**Beleg:** `tools/durchspiel/browser.mjs:30` (Ziel), :206–208 (Bot-Schritte, Modale werden geschlossen), :215–220 (Kapitelbilder, ein echter Kampf je Kapitel), :248 (Abbruch bei Bot-Ende), :279–281 (Ausgabe von Ziel und Enden), :303 (Fehlerkriterium). Der sichtbare Runner verlangt weder die Anzeige eines bestimmten Endbildes noch vollständiges Durchklicken des Abspanns oder alle Endvarianten. Im tatsächlichen Log endet die Endenliste mit `kapitel6=k6_ende_koenig`; `vme_zollgeist` ist der einzige ausgewiesene echte K7-Kampf. Kein Seq-1-Aufstieg in der Berichtsliste.

**Nachstellen:** CI-Log 48246411624, 07:00:22 UTC, Abschlussbericht lesen; anschließend jeden Endweg getrennt mit echter UI und unverändertem Spielstand vor der Entscheidung ablaufen. Historische `k6_ende_*`-IDs anhand des angezeigten Ausgangs und der gesetzten Flags zuordnen. Nicht aus dem Präfix auf einen Fehler schließen.

**Auswirkung:** Ein grüner Hauptdurchlauf kann als vollständige K7-Abnahme missverstanden werden. Ob die UI nach drei Tagen klar zum richtigen Ziel führt, ob Ismays echtes Duell, „Würdig“, Schlussbilder und Abspann erreichbar sind, bleibt offen. Der bestehende Node-Teststand deckt die Endlogik teilweise ab (Abschnitt 5), aber nicht die sichtbare Bedienung. Kein Beleg für ein tatsächlich fehlendes Ende oder eine Sackgasse.

## 4. Kleinigkeit / offener Hinweis

### KD-K1 – Build-Warnung zum Abspann-Trenner (bestätigte Warnung, sichtbarer Grafikfehler nicht bestätigt)

**Beleg:** Run 48246411624, Build 06:48:11 UTC, und Run 48246411658, Build 06:51:41 UTC:

```
./sprites/ui/abspann_trenner.png referenced in ./sprites/ui/abspann_trenner.png didn't resolve at build time, it will remain unchanged to be resolved at runtime
```

Der zweite Log führt die Datei später erneut in der Sprite-Liste auf. Das ist keine 404-Bestätigung und kein Beweis, dass die Datei fehlt.

**Nachstellen:** `npm run build`, Abspann eines Endes öffnen, Netzwerkanfragen für `abspann_trenner.png` prüfen; sichtbare Trennlinie und Pfadauflösung unter Preview und unter dem tatsächlichen Deployment-Pfad vergleichen. Nur wenn Grafik fehlt oder falscher Pfad geladen wird, als Darstellungsfehler bestätigen und Bildschirmfoto sichern.

## 5. Bereits belegte Teilprüfungen (Node-CI, keine eigene visuelle Prüfung)

Die Nummern beziehen sich auf die TAP-Ausgabe von Job 148105886900; sie belegen die bestandenen Prüfungen anhand ihrer Testtitel, nicht darüber hinausgehende Browserabdeckung.

| Bereich | Bestandene Tests / Bedeutung | Offene manuelle Prüfung |
| --- | --- | --- |
| Ankunft und Auftragskette | 2215, 2218–2225: Überfahrt nach Thron, acht Karten, Anreise-Bedingungen, Tam/Zollschreiber als Hauptakte, fünf Akte, Kapitelende-Flag, Oststeg, Wrackmutter, Gezeiten | Sichtbare Hinweise, Wege, Tages-/Gezeitenwechsel, geschlossene Türen und erreichbare Personen ohne Bot-Hilfe. |
| Drei Tage | 2265, 2268–2270, 2274–2275: Duell erst nach drittem Tag, Leserwahl, Räumung, Treffen und Reload | Tagesseite, Handlungszähler, Kartenmarker, tatsächlich erreichbare Aktionen und nächstes Ziel an jedem Tag. |
| Ismay / Enden | 2227–2230: `k6_ende_koenig` und `k6_ende_ismay`, solo und Koop; 2259: drei Ismay-Enden mit Bild, Abspann, Spielende; 1759: Antworten aus Treffen in drei Epilogen | Jeden Ausgang separat erreichen und sämtliche Tafeln visuell prüfen; genaue Zuordnung der regulären Enden und ggf. weiterer Verzweigungen anhand der Spiel-UI. |
| Geheimes Ende „Würdig“ | 2261–2264, 2271: Romanze und keinerlei Abwehr, Parade oder Angriff verhindern das Verschonen, Aussetzen möglich, sichtbares Zögern laut Testtitel; 714: Würdig ist geheim | Positiver Weg ausschließlich mit Aussetzen und negative Kontrollwege im echten Ismay-Kampf. Sichtbare Hinweise, Endbild, Abspann und geheime Freischaltung prüfen. |
| Nach dem Ende | 3–8: Abspann-Flags, Tafeln, Sequenz/Verzicht/Rivale, Koop, Menü/Musik, Wörterbuch; 2272–2273: Tam bietet letzten Gang nicht erneut an, Einwohner haben Gesprächseinstieg | Abspann bis zum Menü, Rückkehr in Spielstand, kein erneut angebotener letzter Gang, korrektes Ende und Nachgespräche. |
| Speicherstände | 171, 178, 447–448: K7 JSON-Rundlauf, alter Spielstand bis zu einem Ende, Solo und Koop | Bei Ankunft, an jedem Tageswechsel und vor/nach Ismay sichern und laden, ohne unbeabsichtigtes Überspringen. |
| Story-Regeln | 1746 (Verzicht auf Seq 1), 1784 (zehn Engel erzählt Seq 2), 2087 (Starling stirbt am Thron und lässt Rest) | Namen, Anreden, Lebensstatus, Pfad-/Sequenz-Bezüge über alle tatsächlichen Epilogtexte abgleichen; KD-B1 bleibt offen. |
| Englisch | 8, 2226, 2258, 2266, 2257: Wörterbuch und relevante Texte bestanden | Alle Wege mit EN-UI, fehlende Texte, abgeschnittene Dialoge/Buttons, Tagesseiten, Schlussbilder und Abspann kontrollieren. |

Zweiter CI-TODO (TAP 430, `tests/codex_JI_regeln.test.js:147`, `holt.tip`) betrifft die separate Regel, dass nur Marlowe Tipps gibt. Kein K7-Bezug aus den Logs erkennbar, daher kein weiterer KD-Fund.

## 6. Offene Nachprüfung vor einer späteren Abnahme

Auf einem vollständigen Checkout des Prüfstands ausführen:

```sh
npm run build
npm run durchspiel:node
node tools/durchspiel/browser.mjs --bis kapitel7_done
node tools/durchspiel/browser.mjs --bis kapitel7_done --en
npx vite --port 5179
```

Zwischen den Browserläufen die erzeugten Berichte separat sichern: der Runner leert `durchspiel-ergebnis/` beim Start (browser.mjs:34–35). Der EN-Modus prüft nur gelesene Texte auf Wörterbuchtreffer (browser.mjs:31, 255–265); EN-Lücken sind nicht Teil des Fehlerkriteriums (:303). Deshalb zusätzlich echte UI prüfen, nicht bloß den Exit-Code.

Mit Playwright auf localhost (window.__nebel.state/ui/content nur zur Diagnose, nicht zum Erzwingen von Endflags):

1. Spielstand nach Thron → Bügelraum → Zollhafen. Hauptakte, sichtbaren nächsten Auftrag, NPCs, Eingänge, Hinweis-Erreichbarkeit, beide Gezeiten und Sperren prüfen. Kein absichtlich veränderter Fortschritt.
2. Jeden der drei Tage über echte verfügbare Handlungen ablaufen. Vor und nach Tageswechsel speichern/laden. Insbesondere Tag 3: echtes Duell erscheint erst dann; Menü, Journal und NPC-Hinweise müssen denselben Fortschritt zeigen.
3. Vor dem Endzweig einen gemeinsamen Ausgangsspielstand sichern; alle regulären Enden über ihre vorgesehenen Entscheidungen, Verzicht/Aufstieg und Ismay-Kampf getrennt nachvollziehen. Ergebnisse als tatsächliche End-ID, Text, Flag, Seq und Lebensstatus festhalten.
4. Geheimer Weg mit Romanze, nur aussetzen, niemals abwehren/parieren oder angreifen; getrennte Kontrollläufe ohne Romanze, mit einer Parade und mit Angriff. Keine Kampfwerte verändern. „Würdig“ und seine tatsächliche Freischaltung protokollieren.
5. Je Ausgang Endbild, Epilog, Abspann bis Ende und Rückkehr ins Menü; nach Laden Ende und Tam-/Einwohnerdialoge kontrollieren. Wiederholung auf Englisch, auch bei kleinem Viewport; sichtbare Texte auf Überlauf und abgeschnittene Schaltflächen prüfen. Namen, Seq und Lebensstatus mit vorherigen Kapiteln abgleichen.
6. Bei jeder Problemstelle Spielstand, Karte, Tag/Gezeit, Flag, genauer letzter Schritt und Fehlermeldung sichern. Bildschirmfoto nach `docs/qa/codex_KD/` (nur reale Problemstelle; kein Platzhalter).

**Bildschirmfotos:** Keine neuen Fotos aufgenommen, weil keine eigene Browserinstanz mit Repo-Spiel gestartet werden konnte. Der vorhandene CI-Artefaktlink steht in Abschnitt 1. Es wird ausschließlich dieser Markdown-Bericht geliefert.

## 7. Fazit

Der vorhandene Hauptdurchlauf erreicht Varrowmouth und das Kapitelziel ohne gemeldeten Fortschrittsblocker. Die Sequenz-1-Regel ist im JI-TODO-Test weiterhin konkret verletzt. Der gezielte visuelle Durchlauf aller Enden inklusive „Würdig“ und Abspann sowie die Prüfung englischer Darstellung sind nicht abgeschlossen; aus der grünen CI darf keine vollständige K7-Abnahme abgeleitet werden. Keine Balance-Empfehlungen und keine Reparaturen im Rahmen von KD.
