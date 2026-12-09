# Codex KB – Prüfbericht Kapitel 5 (Briarholt)

**Status: Automatisierter Durchspielbeleg für aktuellen Prüfstand vorhanden; manuelle Teilprüfung offen, NICHT abgenommen.** Kapitel 5 ist Vorratsinhalt nach dem Early Access. Dieser Bericht ist ausschließlich eine Arbeitsliste für später; keine Spiel-, Story- oder Balanceänderungen.

Prüfstand des CI-Abgleichs vom 09.12.2026: `main`, Commit [a9c0af0bdcd5fc63b0928a9f4db902abcfc1e270](https://github.com/Wuerfelduell/Nebelakten/commit/a9c0af0bdcd5fc63b0928a9f4db902abcfc1e270). Der ursprüngliche Bericht bezog sich auf `67e3f2451871f186a8d8335d20025f3bae7c154c`; main ist inzwischen 51 Commits weiter. Die bisherigen statischen Prüflücken bleiben erhalten: der GitHub-Commitvergleich meldet keine Änderung an `tools/durchspiel/browser.mjs` oder `tools/durchspiel/bot.mjs`. Für diesen Abgleich gelesen: AGENTS.md, docs/codex/CODE.md, docs/codex/ABNAHME.md, das ausdrücklich genannte Browser-Durchspielskript, der bestehende KB-Bericht sowie CI-Jobstatus und Protokolle. Keine Änderungen an Spielcode, Tests oder CI.

## 1. Ausführung und Beleglage

| Prüfung | Ergebnis | Beleg / Einschränkung |
|---|---|---|
| `npm run build` | **CI erfolgreich**, nicht lokal ausgeführt | [Job 148286800090](https://github.com/Wuerfelduell/Nebelakten/actions/runs/48299244499/job/148286800090), Schritt 6: success; zum aktuellen Prüfstand. |
| `npm run durchspiel:node` | Nicht separat ausgeführt | Kein lokaler Checkout. Der erfolgreiche separate CI-Speichertest ist ergänzende Evidenz, kein Ersatz für diesen exakten Befehl. |
| `node tools/durchspiel/browser.mjs --bis kapitel5_done` | **Äquivalente Zielerreichung im CI-Gesamtdurchspiel nachgewiesen**, exakter K5-Stopp nicht separat ausgeführt | Schritt 8: success; tatsächlich `node tools/durchspiel/browser.mjs --seed "$SEED" --pfad "$PFAD"`, Ziel standardmäßig `kapitel7_done` (browser.mjs:26–31). K5 und K6 wurden erreicht. |
| `npx vite --port 5179` + eigener Playwright-Rundgang | Nicht ausgeführt | Kein lokales Spiel und kein eigener Zugriff auf `window.__nebel`. |
| Englisch im Browser | Nicht ausgeführt | CI-Befehl enthält kein `--en`; keine geprüften Übersetzungs- oder Layoutbefunde. |
| Zusätzlicher CI-Speichertest | **CI erfolgreich** | Schritt 9: `node tools/durchspiel/speichertest.mjs --seeds "$SEED" --pfad "$PFAD" --alle 2`; 72 Speicher-/Ladevorgänge, 0 Speicherfunde im Gesamtspiel. Nicht als eigener K5-Grenztest werten. |

Der lokale Git-Zugriff scheiterte erneut mit Exit-Code 128: `fatal: unable to access 'https://github.com/Wuerfelduell/Nebelakten.git/': Could not resolve host: github.com`. Nachstellung: `git ls-remote https://github.com/Wuerfelduell/Nebelakten.git refs/heads/main`. Kein vorhandener Checkout an den überprüften lokalen Ablageorten. Node v22.16.0 ist verfügbar, aber ohne Checkout und Abhängigkeiten nicht ausreichend.

### 1.1 Neuer CI-Beleg: 09.12.2026

Quelle: [Durchspiel-Workflow 48299244499](https://github.com/Wuerfelduell/Nebelakten/actions/runs/48299244499), [Jobprotokoll 148286800090](https://github.com/Wuerfelduell/Nebelakten/actions/runs/48299244499/job/148286800090), Schritt 8. Das zugehörige [CI-Artefakt 16285385597](https://github.com/Wuerfelduell/Nebelakten/actions/runs/48299244499/artifacts/16285385597) bestätigt den getesteten Commit; es enthält den automatischen Durchspielbericht und Bildschirmfotos (laut Upload-Schritt), ist aber nicht manuell als Bildbeleg ausgewertet.

Parameter: Seed 1, Pfad Eisen, ohne `--en` und ohne `--koop`. Zeitangaben UTC aus dem Joblog.

| Zeitpunkt | Protokollauszug / Befund |
|---|---|
| 12:19:58 | K4 Calderwick geschafft, Runde 59 |
| 12:21:17 | `Reise cw_gleisfuss → cw_gleisfuss` (auffällige Logzeile, siehe KB-K02) |
| 12:21:27 | Runde 94, Stand K4 Calderwick, Karte `bh_buegelraum` |
| 12:21:48 | Ende `bha_winter`; **K5 Briarholt geschafft (Runde 127)** |
| 12:24:12 | Echte Kampfszene im Stand K5: `bn_die_motte_im_sonntagsglas` → won (25 Züge) |
| 12:24:16 / 12:24:21 | Aufstiege Seq 3 und Seq 2, jeweils bei `bh_buegelraum` im Stand K5 |
| 12:24:21 | **K6 Thron geschafft (Runde 133)** |
| 12:25:10 | K7 Varrowmouth geschafft (Runde 153) |
| 12:26:04 | `Durchspiel-Test bestanden in 739 s`; Ziel `kapitel7_done` geschafft |

Gesamtbericht: 153 Runden, 3453 Gesprächsknoten, 143 Karten (143 in der Weltszene gezeigt), 1120 Entscheidungen und 479 Kämpfe. Die Zahlen beziehen sich auf das gesamte Spiel, nicht nur K5. Es gab in diesem Lauf keine als fatal gewerteten Abbrüche, Spielcode-Ausnahmen, fehlenden Inhalte, kaputten Texte oder Browserfehler (Erfolgskriterien: browser.mjs:285–309). Das ist keine Garantie gegen unbesuchte Zweige, hängende optionale Aufgaben oder visuell abgeschnittene Texte. Die im Gesamtbericht genannten zwölf nie gewonnenen Kämpfe sind allein keine Fehler; keine Balanceforderung.

Der separate Speichertest im selben Job (Schritt 9, 12:26:49 UTC) erreichte ebenfalls K1 bis K7, mit 145 Runden, 3434 Knoten, 143 Karten, 1108 Entscheidungen und 478 Kämpfen; K5-Ende wieder `bha_winter`, 72 Speicher-/Ladevorgänge ohne Speicherfund. Beide Tests belegen einen funktionierenden logischen Gesamtpfad, nicht sämtliche Entscheidungen oder die physische Spielerführung.

Auch der im ursprünglichen Bericht noch laufende [Job 147675544732 vom 08.12.](https://github.com/Wuerfelduell/Nebelakten/actions/runs/48121946281/job/147675544732) ist inzwischen erfolgreich abgeschlossen: K5 in Runde 121, K6 in Runde 126, Gesamtziel in 772 s, Speichertest mit 72 Vorgängen und 0 Speicherfunden. Der neuere CI-Beleg oben ersetzt ihn als primären Prüfstand.

Keine eigenen Bildschirmfotos erzeugt: Es wurde keine echte Spielszene manuell besucht und kein visuelles Problem nachgestellt. Daher keine zusätzlichen Dateien unter `docs/qa/codex_KB/`. Der verlinkte CI-Upload ist kein Ersatz für gezielte Problemfotos.

**Befundzahlen:** 0 bestätigte Spiel-Blocker, 0 bestätigte spielerseitige Verwirrungen, 0 bestätigte Spiel-Kleinfehler; der CI-Pfad ist grün, die manuelle Abnahme offen. Davon getrennt: 1 Prüfungsblocker, 5 statisch belegte Prüflücken, 2 kleinere Diagnosehinweise (davon 1 neue Logauffälligkeit). Keine vollständige Entwarnung.

## 2. Blocker

### KB-B01 – Manuelle K5-Abnahme blockiert (Prüfungsblocker, kein nachgewiesener Spielfehler)

Der lokale Zugriff scheitert vor dem Build beziehungsweise Start. Der grüne CI-Build und das grüne Gesamtdurchspiel belegen Kompilierbarkeit sowie einen logischen Pfad bis über K5 hinaus. Die physische Wegfindung, die vollständige Erzähllogik, englisches Layout und optionale Softlocks bleiben ohne eigenen Playwright-Rundgang offen.

Nachstellung: Git-Abfrage wie in Abschnitt 1. Für die spätere Abnahme die drei beauftragten Befehle in einem vollständigen Checkout des Prüfstands ausführen. Anschließend den tatsächlichen K4→K5→K6-Ablauf im Browser über die Spieloberfläche nachgehen.

## 3. Starke Verwirrung – statisch belegte Prüflücken, keine bestätigten Spielbefunde

### KB-V01 – Erreichbare Karten im Bot sind nicht zwingend zu Fuß erreichbar

**Beleg:** `tools/durchspiel/bot.mjs:336–369,450–488,515–525`; `tools/durchspiel/browser.mjs:103–125,174–195`.

Der Bot betrachtet Calderwick, Briarholt und Himmelsstadt als ein Gebiet, baut aus offenen Reiseverbindungen eine erreichbare Kartenmenge und setzt die aktuelle Karte direkt (Bot Z. 465). Die Browser-Sonde baut Karten über `N.state.map` und Szenenneustart auf, die Weltszene wird anschließend angehalten. Gespräche werden über die UI geöffnet, nicht zwingend durch das tatsächliche Anlaufen der Figur. Somit können die logische Erreichbarkeit und ein erfolgreicher Kartenaufbau belegt werden, aber nicht der physisch begehbare Weg zur Tür, Person oder Lesestelle.

**Nachprüfung:** In Briarholt von der Ankunftsstelle ohne direktes Setzen von Kartenposition, Flags oder Auftragszuständen bis zur Kurstadt, zu allen erforderlichen Figuren und zum Übergang laufen. Jede gesperrte Tür oder fehlende Person mit aktuellem Auftrag, Karte, sichtbarem Hinweis und Rückweg dokumentieren. Besonders nach einem Dialog, der eine Figur entfernt, den nächsten erforderlichen Interaktionspunkt tatsächlich anlaufen.

### KB-V02 – Ventilprüfung umgeht Bedienung und Rätselhinweise

**Beleg:** `tools/durchspiel/bot.mjs:209–215,527,541–558`.

Briarholts Leitungsrätsel ist ein konkreter Sonderfall: Der Bot überspringt normale Ventildialoge (`bha_ventil_*`), probiert bei Stillstand die vorhandenen Stellungen `warm`, `behaelter`, `klinik`, `kalt` durch, wendet deren Knoteneffekte mit `s.applyEffects` direkt an und setzt bei vorhandener Karte die Position auf `bh_buegelraum`. Die Schleife endet unter anderem bei `k5s_leitung_kalt`. Die Auswahl wird dabei nicht über das echte Tafelfenster überprüft.

**Nachprüfung:** Nach Ankunft in Briarholt die Leitungstafeln normal finden und bedienen. Eine falsche Stellung absichtlich wählen, Änderungen an den anderen Ventilen nachvollziehen und prüfen, ob der Kalt-Zustand ohne externes Wissen und ohne Zustandsmanipulation erreichbar bleibt. Nach Verlassen und erneutem Betreten der Karte prüfen, ob Tafeln, Rückmeldung und nächster Auftrag konsistent sind. Kein Vorschlag, das Rätsel leichter zu machen.

### KB-V03 – Zielmarke ist nicht der Nachweis eines begehbaren Übergangs nach K6

**Beleg:** `tools/durchspiel/bot.mjs:19–28,165,450–471,495–498,574–578`.

`kapitel5_done` ist die richtige Zielmarke nach Briarholt. Sobald sie gesetzt ist, stoppt die Bot-Logik; `bericht.fertig` hängt ebenfalls an diesem Flag. Das allein zeigt nicht, ob die Weiterreise tatsächlich sichtbar, anwählbar und begehbar ist. Der CI-Lauf vom 09.12. belegt nun zusätzlich, dass der Bot K6 und K7 erreicht. Eine tatsächliche Spielerreise über die Oberfläche ist damit weiterhin nicht nachgewiesen. `ctx.stand()` bezeichnet das letzte abgeschlossene Kapitel, nicht unbedingt den momentan gespielten Abschnitt.

**Nachprüfung:** Nach dem Abschluss des Sammlers der Linie die Zielmarke erfassen, den Abschlussdialog vollständig schließen, den Folgeauftrag lesen und den Übergang in Kapitel 6 (Thron) tatsächlich auslösen. Dort Ankunft und ersten handlungsfähigen Zustand prüfen; zusätzlich Speichern/Laden an der Grenze testen. Kein `kapitel6_done` als Ersatz für den eigentlichen K5-Abnahmepunkt.

### KB-V04 – Storykampf-Oberfläche der zehn Einzelgänger-Engel und des Sammlers nicht vollständig durch Automatik abgedeckt

**Beleg:** `tools/durchspiel/bot.mjs:190–204,248–251,474–478`; `tools/durchspiel/browser.mjs:220–246`.

Storykämpfe werden im gemeinsamen Bot mit der Kampflogik abgewickelt. Die zusätzliche echte Kampfszene im Browser nimmt einmal pro beobachtetem Stand einen gewöhnlichen Streifgegner (notfalls aus derselben Stadt oder `archive_rats`), gerade nicht gezielt alle K5-Gegner. Der jetzt vorliegende grüne CI-Lauf prüfte im Stand K5 tatsächlich nur die ausgewählte echte Kampfszene `bn_die_motte_im_sonntagsglas` (25 Züge, gewonnen). Er ist kein Beleg dafür, dass sämtliche zehn Einzelgänger-Engel und der Sammler in der echten Kampfszene funktionieren oder ihre Anschlussdialoge sichtbar sind.

**Nachprüfung:** Für jeden der zehn Engel separat Eintritt, Identität, Kampfstart, Ergebnis, Nachdialog, Flag/Auftragsfortschritt und Rückweg kontrollieren. Danach Sammler der Linie auf dieselbe Weise prüfen. Härte, Niederlagen und längere Kämpfe allein sind keine Fehler; nur technische Blockaden, unerreichbare Auslöser, widersprüchliche Zustände oder verlorener Fortschritt bei regulärem Abschluss aufnehmen.

### KB-V05 – Englische Vollständigkeit und abgeschnittene Texte nicht vollständig automatisch geprüft

**Beleg:** `tools/durchspiel/browser.mjs:30–31,140,148,191,255–265,297,303–309`; `tools/durchspiel/bot.mjs:230–246`.

`--en` ist eine separate Option. Der englische Wörterbuchtest iteriert über besuchte Dialogknoten und deren `node.text`; Varianten, Antworttexte, HUD-/Auftragstexte und unbesuchte Zweige sind dadurch nicht vollständig geprüft. Ein fehlender Wörterbucheintrag ist ein Hinweis, kein eigener Fehlschlag des Browserlaufs. Die Textabfrage über `textContent` beweist nicht, dass derselbe Text sichtbar und ohne Überlauf gerendert wird. Die Sonde nutzt einen festen Viewport 1280×720.

**Nachprüfung:** Englisch aktivieren, vom K4→K5-Übergang bis zum Beginn von K6 spielen. Dialogkörper, Varianten, Antwortknöpfe, Auftragsjournal, Karten-/Reisetexte und Ergebnis-/Folgedialoge auf nicht übersetztes Deutsch, Platzhalter und abgeschnittene Inhalte prüfen. Sichtbare englische Problemstellen mit Dialog-ID oder exaktem Spielschritt und Bildschirmfoto festhalten. Lange Texte bei kleinerem spielbaren Fenster ebenfalls prüfen.

## 4. Kleinigkeiten

### KB-K01 – Automatische Kapitelfotos sind nicht zwingend Belege für die fragliche UI

**Beleg:** `tools/durchspiel/browser.mjs:203–219,244,271`.

Das Skript schließt Meldungen am Ende eines Bot-Abschnitts und nimmt Kapitelfotos beim Standwechsel vor der nächsten Kartensonde auf. Ein solches Bild kann die gerade relevante Meldung oder Interaktion nicht mehr zeigen. Kein nachgewiesener Spielgrafikfehler. Für konkrete Befunde Fotos unmittelbar vor/nach der problematischen Interaktion sichern; nicht die automatisch erzeugten Kapitelfotos als Ersatz für die Nachstellung verwenden.

### KB-K02 – Reiseprotokoll meldet identische Quell- und Zielkarte (neue Diagnoseauffälligkeit)

**Beleg:** CI-Job 148286800090, Schritt 8, 09.12.2026 12:21:17 UTC: `Reise cw_gleisfuss → cw_gleisfuss`; danach 12:21:27 Runde 94, Karte `bh_buegelraum`, und erfolgreicher K5-Abschluss. Dieselbe Logzeile trat im älteren Job 147675544732 am 08.12. auf.

Das ist kein nachgewiesener Spielfehler oder eine Sackgasse: Die Automatik setzt ihren Weg erfolgreich fort. Es ist aber unklar, ob lediglich der Protokolltext die falsche Quell- oder Zielkarte ausgibt oder ob der Reiseablauf tatsächlich einen Zwischenzustand erzeugt. Die Logzeile allein kann die sichtbare Ankunft in Briarholt nicht belegen.

**Nachprüfung:** In Calderwick am Übergang nach Briarholt die Reise normal auslösen. Karte vor und nach dem Reisevorgang, sichtbares Ziel, Ankunftspunkt, aktueller Auftrag und nächste Interaktion erfassen. Nur wenn Reise oder Anzeige im Spiel tatsächlich fehlerhaft sind, einen Spielbefund mit konkreten Schritten und Screenshot erfassen.

## 5. Offene spielerseitige Abnahme – noch keine Befunde

| Abschnitt | Konkret zu prüfen | Status |
|---|---|---|
| Ankunft Briarholt | Ankunftsdialog, Ortsname, nächster Auftrag, Ausstieg und Zugang zur Kurstadt ohne Debug-Sprung | Offen |
| Kurstadt / Leitung | Hinweise, Türen, Personen, Ventile, falsche Reihenfolge, Wiederbetreten | Offen |
| Zehn Einzelgänger-Engel | Jeweils Name, Sequenz, Auffindbarkeit, Kampf, Resultat, Fortschritt, nächste Spur. Anzahl tatsächlich prüfen, nicht annehmen. | Offen |
| Sammler der Linie | Verständliche Freischaltung, Identität, Motiv, Kampf-/Dialogende, kein verlorener Pflichtfortschritt | Manuell offen; CI erreicht K5-Abschlussflag und Ende `bha_winter` |
| Übergang nach Kapitel 6 | Abschlussflag, Folgeauftrag, sichtbare Reise, tatsächliche Ankunft und Handlungsfähigkeit | Logischer Folgefortschritt in CI belegt (K6 abgeschlossen); physischer Übergang offen |
| Kontinuität K1–K4 ↔ K5 | Namen, Titel, Sequenzen, frühere Todes-/Überlebensentscheidungen, Rückkehr bereits verschwundener Figuren; relevante Varianten mit unterschiedlichen Spielständen prüfen | Offen |
| Feste Storyregel | Lebende Seq-1-Wesen ausschließlich Starling, Ismay und der Spieler. Jeden K5-Engel und den Sammler nach expliziter Bezeichnung, Lebensstatus und Sequenz kontrollieren; Erinnerungen, Tote und Erscheinungen nicht ohne Beleg als lebend zählen. Kein viertes lebendes Seq-1-Wesen. | Offen |
| Englisch | Dialoge, Optionen, Journal, Hinweise, Reise, Kampfende und Layout bis K6 | Offen |

Die Storyregel ist eine Anforderung aus dem Auftrag und **keine verifizierte Eigenschaft der gegenwärtigen Spieldaten**. Das CI-Gesamtprotokoll enthält Spieleraufstiege und Begegnungs-IDs, aber keine vollständigen Angaben über Lebensstatus und Sequenzen sämtlicher K5-Figuren. Insbesondere sind die IDs `s1b_*` aus der Liste nie gewonnener Kämpfe kein Nachweis zusätzlicher lebender Seq-1-Wesen. Namen, Sequenzen und Todeszustände der K5-Figuren bleiben manuell zu prüfen.

## 6. Reproduzierbare Restprüfung und Belegformat

Auf einem vollständigen Checkout mit den bestehenden Abhängigkeiten:

```sh
npm run build
npm run durchspiel:node
node tools/durchspiel/browser.mjs --bis kapitel5_done
node tools/durchspiel/browser.mjs --bis kapitel5_done --en
npx vite --port 5179
```

Die beiden Browserläufe schreiben jeweils nach `durchspiel-ergebnis/` und räumen dieses Verzeichnis beim Start auf (`tools/durchspiel/browser.mjs:25,34–35`). Bericht des ersten Laufs vor dem zweiten separat sichern. Im Vite-Spiel die Oberfläche tatsächlich bedienen; `window.__nebel.state/ui/content` für Diagnose, nicht zur erzwungenen Erfüllung von Fortschrittsbedingungen verwenden.

Für jeden echten Fehler: Schweregrad (Blocker / starke Verwirrung / Kleinigkeit), Karte, aktueller Auftrag, Spielstand/Entscheidung, Sprache, genaue Schritte, erwartet/tatsächlich, Datei:Zeile sofern ermittelbar, Screenshot unter `docs/qa/codex_KB/`. Fehler erst nach reproduzierbarem Nachweis in die Spielfundliste aufnehmen.

**Abnahmestatus:** offen. Automatisierter Gesamtpfad für den aktuellen Prüfstand durch CI nachgewiesen. Exakter Node-Befehl, eigener K5-Stopp, englischer Lauf, manueller Rundgang und gezielte Bildschirmfotos bleiben offen. Keine Balancevorschläge, keine Reparaturen und keine behaupteten eigenen Spielergebnisse.
