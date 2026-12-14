# KD – Prüfbericht Kapitel 7 (Varrowmouth) und Enden

**Stand:** 09.12.2026 · `main` bei `e36072de3764b9f79f0af862e28a19f52133d15f` (11:33:49 UTC / 12:33:49 MEZ).  
**Einordnung:** Vorrat nach Early Access. Keine Änderung an Spielcode, Daten, Tests oder Balance.  
**Nachprüfung:** Aktualisiert den bereits vorhandenen KD-Bericht zum früheren Stand `03f7a92029f72f3f000e228b1ad2881160083544`. Der neue Stand ist anhand seiner CI-Protokolle, des heruntergeladenen Durchspiel-Artefakts und des gebauten Pages-Artefakts ausgewertet. Kein eigenständig vollständig absolvierter Playwright-Endentest.

## 1. Prüfgrundlage und Ausführungsstatus

Gelesen: AGENTS.md, CODE.md, ABNAHME.md, tools/durchspiel/browser.mjs sowie der bestehende KD-Bericht. Weitere Befunde stammen aus den CI-Ergebnissen (nicht aus einer zusätzlichen Suche durch den Spielcode).

Lokaler Versuch: `git ls-remote --heads https://github.com/Wuerfelduell/Nebelakten.git main` → `Could not resolve host: github.com` (Exit 128). Kein lokaler Quellcode-Checkout; kein eigenes npm-Build und kein Start des Vite-Entwicklungsservers. GitHub-Dateizugriff und Actions-Artefakte waren dagegen verfügbar.

Das exakte Pages-Build wurde heruntergeladen, in ein temporäres Verzeichnis entpackt und unter `http://localhost:5179/Nebelakten/` über einen statischen HTTP-Server bereitgestellt. HTTP lieferte 200; Python-Playwright mit Chromium konnte die Seite jedoch weder über localhost noch über 127.0.0.1 öffnen: `Page.goto: net::ERR_BLOCKED_BY_ADMINISTRATOR`. Der Browser kam nicht bis window.__nebel. Das ist eine Einschränkung der Prüfumgebung, kein Spielfehler. Keine Umgehung der Sperre.

| Prüfung | Ergebnis / Reichweite |
| --- | --- |
| `npm run build` | Vorhandene CI-Läufe des exakten Prüfstands grün. Warnung zum Abspann-Trenner (KD-K1). |
| `npm run durchspiel:node` | Separater Aufruf nicht ausgeführt bzw. nicht belegt. Ersatzbelege: Node-Hauptgeschichtentest TAP 593, Speichertest und Endentests. |
| `node tools/durchspiel/browser.mjs --bis kapitel7_done` | Vorhandener CI-Lauf grün, tatsächlicher Aufruf `node tools/durchspiel/browser.mjs --seed "$SEED" --pfad "$PFAD"` (Seed 1, eisen, solo). Identisches Ziel per Default (`browser.mjs:30`), 701 s. |
| `npm test` | CI grün: 2393 Tests, 2390 pass, 0 fail, 0 cancelled, 1 skipped, 2 todo. Einer der TODO-Tests meldet die Sequenz-1-Regel (KD-B1). |
| Speichern/Laden | CI: `node tools/durchspiel/speichertest.mjs --seeds "$SEED" --pfad "$PFAD" --alle 2` OK, 149 Runden, 74-mal gespeichert/geladen, 0 Speicherfunde, K7 erreicht. |
| Gezieltes Playwright-Spiel auf Port 5179 | Statisches CI-Build verfügbar, Navigation lokal gesperrt. Keine eigenen Spielhandlungen, kein neuer Lauf zu allen Enden. |
| Englisch im Browser | CI-Browser ohne `--en`; relevante Wörterbuchtests bestanden. Fehlende/abgeschnittene EN-Texte in der tatsächlichen UI nicht abschließend geprüft. |

### Belege (alle neuen Läufe zum Prüfstand)

- [Durchspiel, Run 48292648977](https://github.com/Wuerfelduell/Nebelakten/actions/runs/48292648977), Job 148263851073, 11:33–11:47 UTC, Schritte Build, Durchspielen und Speichern/Laden.
- [Test & Deploy, Run 48292649011](https://github.com/Wuerfelduell/Nebelakten/actions/runs/48292649011), Build-Job 148263852964, npm-test-Ergebnis 11:41:02 UTC. Deploy ebenfalls erfolgreich.
- [Rauchtest, Run 48292649006](https://github.com/Wuerfelduell/Nebelakten/actions/runs/48292649006), Job 148263851261, Schritte erfolgreich laut Status; kein Beleg für alle K7-Enden.
- [Durchspiel-Artefakt 16277973776](https://github.com/Wuerfelduell/Nebelakten/actions/runs/48292648977/artifacts/16277973776), ZIP heruntergeladen und ausgewertet: `bericht.json`, `bericht.md`, `protokoll.txt`, `kapitel_K7_Varrowmouth.png` (Aufbewahrung laut Log 14 Tage).
- [Pages-Build-Artefakt 16279708354](https://github.com/Wuerfelduell/Nebelakten/actions/runs/48292649011/artifacts/16279708354), lokal heruntergeladen und entpackt (kein Quellcode-Checkout).

### Konkretes Ergebnis des Browserlaufs

- K1 Kettlegate → K2 Wexmoor → K3 Dunscar → K4 Calderwick → K5 Briarholt → K6 Thron → K7 Varrowmouth.
- `K7 Varrowmouth geschafft (Runde 149)`, 11:45:31 UTC; `Ziel kapitel7_done: geschafft`, 11:46:31 UTC.
- 149 Runden, 3458 Gesprächsknoten, 143 Karten (143 in der Weltszene gezeigt), 1115 Entscheidungen, 472 Kämpfe.
- `bericht.json`: `fertig: true`, `sackgasse: null`, `fehler: []`, `texte: []`, `abstuerze: []`, `browserFehler: []`.
- Alle acht Varrowmouth-Karten wurden im CI-Runner aufgebaut: `vm_zollhafen`, `vm_oberstrasse`, `vm_stegviertel`, `vm_schlickgassen`, `vm_wrackfeld`, `vm_leuchtbank`, `vm_grenzzaun`, `vm_registerkeller`. Kartenaufbau ist nicht gleich manueller Prüfung sämtlicher Wege und NPCs.
- Echter K7-Kampf: `vme_zollgeist → won (8 Züge)`, nicht Ismays Duell. Das Bild aus K7 zeigt dagegen den Epilog nach dem Endkampf (KD-V2).
- Endenliste endet bei `kapitel6=k6_ende_koenig`; die historischen `k6_ende_*`-IDs werden auch in den bestandenen K7-Tests benutzt. Nicht aus dem Präfix auf einen Fehler schließen. Aufstiegsliste endet bei Seq 2; kein Nachweis für „Würdig“.
- Zwölf nie gewonnene Kämpfe: `price_wx_fight`, `ds_starling_gestalt`, die zehn `s1b_*`. Härte gewollt, kein Balance-Fund.
- Keine bestätigte spielerische Sackgasse im ausgewerteten Hauptdurchlauf. Gegenüber dem früheren KD-Stand erneut ein bestandener Durchlauf; andere Entscheidungen und Laufzeit, daher kein isolierter Leistungs- oder Balance-Vergleich.

## 2. Blocker

### KD-B1 – Sequenz-1-Regel weiterhin nicht erfüllt (erneut belegter Daten-/Regelverstoß; Story-Abnahmeblocker)

**Soll:** Nur Starling, Ismay und der Spieler dürfen lebende Sequenz-1-Wesen sein; Engel sind Sequenz 2.

**Ist / Beleg:** Test & Deploy, Run 48292649011, TAP 429, 11:36:06 UTC: `not ok ... # TODO Belegte Fundstellen aus Auftrag JI`. Testort `tests/codex_JI_regeln.test.js:67`, Assertion :99, Hilfsfunktion :15. Die Assertion nennt unverändert die folgenden 34 Datensätze:

| Datensatz | Abweichung laut Assertion |
| --- | --- |
| `hs_engel_1`, `hs_engel_2`, `hs_engel_3` | ohne Engelsstufe |
| `s1b_laterne`, `s1b_faden`, `s1b_maske`, `s1b_echo`, `s1b_kessel`, `s1b_eisen`, `s1b_schluessel`, `s1b_sq_waage`, `s1b_sq_moor`, `s1b_sq_uhr` | jeweils `tier_seq = 1` |
| `rivale_<pfad>_1` und `rivale2_<pfad>_1` für laterne, faden, maske, echo, kessel, eisen, schluessel, sq_waage, sq_moor, sq_uhr (20 Datensätze) | jeweils `tier_seq = 1` und `beyonder_seq = 1` |
| `rivale_jagd_1` | `tier_seq = 1` und `beyonder_seq = 1` |

**Nachstellen:** Auf demselben Commit `node --test tests/codex_JI_regeln.test.js`; TODO-Ausgabe samt Fundliste prüfen, nicht nur den Exit-Code. Im Story-Review prüfen, welche dieser Begegnungen tatsächlich als lebende Wesen auftreten und wie sie in Dialog/Bestiarium bezeichnet werden.

**Auswirkung:** Widerspruch zur festgelegten Weltregel auf Datenebene; der CI-Gesamtstatus bleibt wegen TODO grün. TAP 1794 besteht gleichzeitig: die zehn werden erzählerisch als Engel (Seq 2) geführt. Aus Kampfmetadaten allein folgt nicht, dass es 31 zusätzliche lebende Wesen gibt. Keine Änderung der Kampfwerte und keine Balance-Empfehlung. Bereits in JI und im älteren KD-Bericht bekannt, jetzt am neuen Stand erneut nachgewiesen.

## 3. Starke Verwirrung / erhebliche Prüflücke

### KD-V1 – Grünes Kapitelziel ist kein Nachweis für alle Enden und den Abspann (bekannte Abdeckungslücke)

**Beleg:** `tools/durchspiel/browser.mjs:30` (Ziel), :206–208 (Bot-Schritte, Modale werden geschlossen), :215–220 (Kapitelbilder, echter Kampf je Kapitel), :248 (Abbruch bei Bot-Ende), :279–281 (Ziel/Enden), :303 (Fehlerkriterium). Der Runner verlangt weder die Anzeige eines bestimmten Endbildes noch vollständiges Durchklicken des Abspanns oder alle Endvarianten. Der neue Lauf erreicht einen Epilog im Registerkeller; nur `k6_ende_koenig` ist ausgewiesen. Kein eigener sichtbarer Ismay-Kampf und kein Nachweis für „Würdig“.

**Nachstellen:** CI-Bericht und `bericht.json` zum Run 48292648977 vergleichen. Jeden Endweg getrennt mit echter UI und unverändertem Ausgangsspielstand vor der Entscheidung ablaufen (Abschnitt 6).

**Auswirkung:** Grünes Kapitelziel kann als vollständige K7-Abnahme missverstanden werden. Ob die UI nach drei Tagen klar zum richtigen Ziel führt, ob Ismays echtes Duell, „Würdig“, alle Schlussbilder und Abspann erreichbar sind, bleibt offen. Keine belegte Sackgasse allein aufgrund der Testlücke.

### KD-V2 – Zwei Meldungen verdecken den Epilogtext (neu, visuell belegt; Dauer offen)

**Ort:** Registerkeller, Epilog „Die Stadt danach“, Screenshot `kapitel_K7_Varrowmouth.png` des oben genannten CI-Artefakts, Auflösung 1280×720. Beim Kapitelabschluss liegt über dem offenen Buch sowohl der Erfolgshinweis „Briarholter Begegnungen“ als auch der Ortsbanner „Registerkeller / Gefahrenstufe 1“. Sie verdecken mehrere Zeilen des Textes und einen Teil der Überschrift. „Weiter“ ist noch sichtbar. Im rechten Ereignisbereich stehen Ismay, ihr Rest und der gewonnene Kampf.

![Verdeckter Epilogtext – Ausschnitt aus dem CI-Bild](codex_KD/KD-V2-epilog-overlay-ausschnitt.png)

**Belegqualität:** Der angehängte Ausschnitt ist aus dem echten CI-Bild zugeschnitten (x225–965, y35–207), halbiert per Nearest Neighbor und für die Übertragung auf 32 Farben reduziert. Keine neu erzeugte Szene. Das unveränderte Vollbild ist als `kapitel_K7_Varrowmouth.png` im verlinkten ZIP verfügbar. SHA-256 des Vollbilds: `5702a2b9dc5c861ef4c9bf3e296cd4eee8ca85779087b4f41892d7d1d53c37f1`.

**Nachstellen:** Seed 1, Pfad Eisen, solo, `node tools/durchspiel/browser.mjs --bis kapitel7_done --seed 1 --pfad eisen`; Kapitelbild prüfen. Im normalen Spiel den Endkampf und die erste Epilogseite im Registerkeller öffnen, während eine Erfolgs-/Ortsmeldung erscheint. Prüfen, ob Meldungen bei laufender oder angehaltener Weltszene selbst verschwinden und der Text vor dem Weiterblättern vollständig lesbar wird.

**Auswirkung:** In diesem belegten Moment ist der Epilog nicht vollständig lesbar. Die Meldungen können zeitlich begrenzt sein; der Runner hält Szenen teilweise an und fotografiert beim Kapitelwechsel (:195, :215–217, :246). Ob die Verdeckung im normalen Spiel anhält, konnte nicht reproduziert werden. Kein behaupteter dauerhaft abgeschnittener Text und keine Behauptung, dass ein Ende fehlt.

## 4. Kleinigkeit / offener Hinweis

### KD-K1 – Build-Warnung zum Abspann-Trenner (erneut bestätigt; Datei vorhanden)

**Beleg:** Run 48292648977, Build 11:34:33 UTC, und Run 48292649011, Build 11:41:02 UTC:

```
./sprites/ui/abspann_trenner.png referenced in ./sprites/ui/abspann_trenner.png didn't resolve at build time, it will remain unchanged to be resolved at runtime
```

Neu überprüft: Die Datei `sprites/ui/abspann_trenner.png` ist im heruntergeladenen Pages-Build vorhanden (3205 Bytes); ein statischer HTTP-Abruf unter `/Nebelakten/sprites/ui/abspann_trenner.png` antwortete mit 200, image/png. Die Warnung ist **kein Beleg für eine fehlende Datei**. Der tatsächliche Abspann konnte im Browser nicht geöffnet werden.

**Nachstellen:** Abspann eines Endes unter Vite und Deployment-Pfad öffnen, Netzwerkanfragen/Pfadauflösung und sichtbare Trennlinie prüfen. Nur bei fehlender Grafik als Darstellungsfehler bestätigen.

## 5. Bereits belegte Teilprüfungen (Node-CI, keine eigene visuelle Prüfung)

Die Nummern beziehen sich auf die aktuelle TAP-Ausgabe von Job 148263852964. Sie belegen bestandene Tests anhand der Testtitel, nicht darüber hinausgehende Browserabdeckung.

| Bereich | Bestandene Tests / Bedeutung | Offene manuelle Prüfung |
| --- | --- | --- |
| Ankunft / Auftragskette | 2228–2235: acht Karten, Anreise erst nach Thron und Briarholt-Ende, Tam/Zollschreiber, fünf Akte, Kapitelende, Oststeg, Wrackmutter, Gezeiten | Sichtbarer nächster Auftrag, Tages-/Gezeitenwechsel, gesperrte Türen, Hinweise ohne Bot-Hilfe. |
| Figuren / Erreichbarkeit | 2242, 2266: Zwischenszenen und Figuren auf Karten; Einwohner nach Ankunft sichtbar, vom Eingang erreichbar, mit Dialog | Sichtbare Figuren/Marker während verschiedener Gezeiten und Tagesstände. |
| Drei Tage | 2275, 2278–2280, 2284: Duell erst nach drittem Tag, Leserwahl, Räumung, Treffen und Reload | Tagesseite, Handlungszähler, Kartenmarker und tatsächlich erreichbare Aktionen jedes Tages. |
| Ismay / Enden | 2237–2240: `k6_ende_koenig` und `k6_ende_ismay`, solo und Koop; 2269: drei Ismay-Enden mit Bild, Abspann, Spielende; 1769: Antworten aus Treffen in drei Epilogen | Jeden Ausgang separat erreichen, genaue Zuordnung der regulären Enden/weiteren Verzweigungen anhand der Spiel-UI, Tafeln und Abspann. |
| Geheimes Ende „Würdig“ | 2271–2274, 2281: Romanze + keinerlei Abwehr/Parade/Angriff ermöglicht Verschonen, Aussetzen möglich, Zögern laut Testtitel; 722: Würdig ist geheim | Positiver Weg ausschließlich mit Aussetzen und negative Kontrollwege im echten Ismay-Kampf, sichtbare Hinweise, tatsächliche Freischaltung. |
| Nach dem Ende | 3–8: Abspann-Flags, Tafeln, Seq/Verzicht/Rivale, Koop, Menü/Musik, Wörterbuch; 2282–2283: kein erneut angebotener letzter Gang, Einwohner haben Gesprächseinstieg | Abspann bis Menü, Rückkehr in Spielstand, Nachgespräche, KD-V2 nachstellen. |
| Speicherstände | 450–451: K7-Speicher-Rundlauf solo/Koop; Speichertest im Durchspiel-Job 74× | Ankunft, jeder Tageswechsel, vor/nach Ismay sichern und laden, keine übersprungene Handlung. |
| Story-Regeln | 1756: Verzicht auf Seq 1; 1794: zehn Engel erzählt Seq 2; 2097: Starling stirbt am Thron und lässt Rest | Namen, Anreden, Lebensstatus und Sequenzen in tatsächlichen Epilogtexten abgleichen; KD-B1 bleibt offen. |
| Englisch | 8, 2236, 2267–2268, 2276: relevante Wörterbücher aktuell; EN-Haupttexte vorhanden | EN-UI, fehlende Texte, abgeschnittene Dialoge/Buttons, Tagesseiten, Schlussbilder, Abspann. |

Zweiter CI-TODO (TAP 433, `tests/codex_JI_regeln.test.js:147`, `holt.tip`) betrifft die separate Regel, dass nur Marlowe Tipps gibt. Kein K7-Bezug aus den Logs erkennbar, daher kein weiterer KD-Fund.

## 6. Offene Nachprüfung vor einer späteren Abnahme

Auf vollständigem Checkout des Prüfstands ausführen:

```sh
npm run build
npm run durchspiel:node
node tools/durchspiel/browser.mjs --bis kapitel7_done
node tools/durchspiel/browser.mjs --bis kapitel7_done --en
npx vite --port 5179
```

Zwischen Browserläufen Berichte separat sichern: der Runner leert `durchspiel-ergebnis/` beim Start (browser.mjs:34–35). Der EN-Modus prüft gelesene Texte auf Wörterbuchtreffer (:31, :255–265); EN-Lücken sind nicht Teil des Fehlerkriteriums (:303). Deshalb zusätzlich echte UI prüfen, nicht bloß den Exit-Code.

1. Spielstand nach Thron → Bügelraum → Zollhafen. Hauptakte, sichtbaren nächsten Auftrag, NPCs, Eingänge, Hinweis-Erreichbarkeit, beide Gezeiten und Sperren prüfen. Kein absichtlich veränderter Fortschritt.
2. Jeden der drei Tage über echte verfügbare Handlungen ablaufen. Vor und nach Tageswechsel speichern/laden. Insbesondere Tag 3: echtes Duell erscheint erst dann; Menü, Journal und NPC-Hinweise müssen denselben Fortschritt zeigen.
3. Vor dem Endzweig einen gemeinsamen Ausgangsspielstand sichern; alle regulären Enden über ihre vorgesehenen Entscheidungen, Verzicht/Aufstieg und Ismay-Kampf getrennt nachvollziehen. Ergebnisse als tatsächliche End-ID, Text, Flag, Seq und Lebensstatus festhalten.
4. Geheimer Weg mit Romanze, nur aussetzen, niemals abwehren/parieren oder angreifen; getrennte Kontrollläufe ohne Romanze, mit einer Parade und mit Angriff. Keine Kampfwerte verändern. „Würdig“ und tatsächliche Freischaltung protokollieren.
5. Je Ausgang Endbild, Epilog, Abspann bis Ende und Rückkehr ins Menü; nach Laden Ende und Tam-/Einwohnerdialoge kontrollieren. Auf Englisch wiederholen, auch bei kleinem Viewport; sichtbare Texte auf Überlauf und abgeschnittene Schaltflächen prüfen. Namen, Seq und Lebensstatus mit vorherigen Kapiteln abgleichen.
6. Bei jeder Problemstelle Spielstand, Karte, Tag/Gezeit, Flag, genauer letzter Schritt und Fehlermeldung sichern. Bildschirmfoto nach `docs/qa/codex_KD/`. Die Dauer der in KD-V2 belegten Verdeckung gezielt prüfen.

**Bildschirmfotos:** Keine neuen Fotos aus einem eigenen Spiel aufgenommen. Ein tatsächliches CI-Bild wurde untersucht; der Ausschnitt zu KD-V2 liegt neben dem Bericht. Vollbild und CI-Berichte über den Artefaktlink in Abschnitt 1. Keine künstlichen Platzhalter.

## 7. Fazit

Der neue CI-Hauptdurchlauf erreicht Varrowmouth und das Kapitelziel ohne gemeldeten Fortschrittsblocker. Die Sequenz-1-Regel bleibt als JI-TODO-Test verletzt. Neu belegt: Meldungen überlagern die erste sichtbare Epilogseite; Dauer im normalen Spiel offen. Die Warnung zum Abspann-Trenner wurde eingegrenzt (Datei im Build vorhanden). Alle Enden inklusive „Würdig“, Abspann und englische Darstellung sind **nicht vollständig visuell abgenommen**. Keine Balance-Empfehlungen und keine Reparaturen im Rahmen von KD.
