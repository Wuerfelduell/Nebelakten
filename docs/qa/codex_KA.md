# KA – Prüfbericht Kapitel 4: Calderwick

**Datum:** 09.12.2026  
**Referenz:** `main` bei [a9c0af0bdcd5fc63b0928a9f4db902abcfc1e270](https://github.com/Wuerfelduell/Nebelakten/commit/a9c0af0bdcd5fc63b0928a9f4db902abcfc1e270)  
**Status: CI-Durchspiel bestanden; gezielte Spielabnahme offen.** Kapitel 4–7 sind Vorrat nach Early Access. Keine Änderungen an Spielcode, Story oder Balance.

Dieser Bericht aktualisiert die Teilprüfung vom 08.12.2026. Deren CI-Lauf [48121946281](https://github.com/Wuerfelduell/Nebelakten/actions/runs/48121946281) ist inzwischen ebenfalls erfolgreich abgeschlossen (damaliger Referenzcommit `67e3f2451871f186a8d8335d20025f3bae7c154c`). Maßgeblich für die folgenden Ergebnisse ist der neue Referenzcommit.

## 1. Testprotokoll

`AGENTS.md`, `docs/codex/CODE.md` und `docs/codex/ABNAHME.md` gelesen; Browser-Runner, die von ihm verwendete Bot-Standdefinition und die konkreten CI-Ergebnisse geprüft.

| Prüfung | Ergebnis | Beleg / Einschränkung |
| --- | --- | --- |
| Lokaler Checkout von main | Blockiert | `git ls-remote https://github.com/Wuerfelduell/Nebelakten.git refs/heads/main` → Exit 128, `Could not resolve host: github.com`. Kein Repository-Arbeitsbaum in der Ausführungsumgebung. |
| `npm run build` | CI bestanden, lokal nicht möglich | [Durchspiel-Job 148286800090](https://github.com/Wuerfelduell/Nebelakten/actions/runs/48299244499/job/148286800090), Schritt 6 erfolgreich; identischer Referenzcommit. Auch [Build/Tests](https://github.com/Wuerfelduell/Nebelakten/actions/runs/48299244541) erfolgreich. Der lokale Aufruf ohne Checkout endet mit ENOENT für package.json; kein Spiel-Buildfehler. |
| `npm run durchspiel:node` | Nicht ausgeführt | Kein lokaler Checkout. Der separate CI-Speichertest ist erfolgreich, aber nicht mit diesem npm-Befehl gleichzusetzen. |
| `node tools/durchspiel/browser.mjs --bis kapitel4_done` | Exakter Einzelaufruf nicht ausgeführt; vollständiger CI-Lauf bestanden | [Workflow 48299244499](https://github.com/Wuerfelduell/Nebelakten/actions/runs/48299244499), Job 148286800090, Schritt 8. Tatsächlicher Aufruf: `node tools/durchspiel/browser.mjs --seed "$SEED" --pfad "$PFAD"`, Seed 1, eisen, solo, DE, Ziel `kapitel7_done`. Das K4-Zielflag wird darin erreicht. |
| Speichern/Laden | CI bestanden | Derselbe Job, Schritt 9: `node tools/durchspiel/speichertest.mjs --seeds "$SEED" --pfad "$PFAD" --alle 2`. Log: OK, Seed 1, eisen, 145 Runden, 3434 Knoten, 143 Karten, 1108 Entscheidungen, 478 Kämpfe; K1 bis K7 erreicht. |
| `npm test` | CI bestanden | [Build-Job 148286799560](https://github.com/Wuerfelduell/Nebelakten/actions/runs/48299244541/job/148286799560), Schritt 5 erfolgreich. Nicht lokal wiederholt. |
| Browser-Rauchtest | CI bestanden | [Rauchtest-Job 148286799590](https://github.com/Wuerfelduell/Nebelakten/actions/runs/48299244449/job/148286799590), Schritt 7 erfolgreich. Kein Ersatz für KA. |
| `npx vite --port 5179` + gezielte Playwright-Prüfung | Blockiert | Vite/Node-Playwright und Checkout fehlen lokal. Als Ersatz das CI-Pages-Build-Artefakt 16281483382 heruntergeladen, entpackt und mit einem lokalen HTTP-Server auf Port 5179 bereitgestellt. Python-Playwright/Chromium: Navigation zu `http://127.0.0.1:5179/?testmodus=1` endet mit `net::ERR_BLOCKED_BY_ADMINISTRATOR`; kein Zugriff auf `window.__nebel`. Kein zusätzlicher lokaler Spielbefund. |
| Bildschirmfotos | CI-Bild K4 ausgewertet; keine neuen Problemstellenfotos | `kapitel_K4_Calderwick.png` im CI-Artefakt; keine gezielte Spielsitzung möglich. Da ausdrücklich nur der Bericht geändert werden soll, keine PNGs ins Repo geschrieben. |

### 1.1 Auswertung des vollständigen CI-Artefakts

[CI-Artefakt durchspiel-ergebnis, ID 16285385597](https://github.com/Wuerfelduell/Nebelakten/actions/runs/48299244499/artifacts/16285385597) (erstellt 09.12.2026, 12:26:50 UTC, Referenzcommit identisch; GitHub gibt Ablaufdatum 23.12.2026 an). ZIP tatsächlich heruntergeladen und `bericht.md`, `bericht.json`, `protokoll.txt` sowie das K4-Bild ausgewertet.

- `fertig: true`, `sackgasse: null`, `browserFehler: []`, `bericht.fehler: []`, `bericht.texte: []`, `bericht.abstuerze: []`.
- Gesamtlauf: 153 Runden, 3453 Gesprächsknoten, 143 Karten (143 in der Weltszene gezeigt), 1120 Entscheidungen, 479 Kämpfe, 739 s.
- Kapitelmarken: K3 abgeschlossen in Runde 52, K4 abgeschlossen in Runde 59, K5 in Runde 127; K7 in Runde 153. K4-Ende `cwa_kapitel4=cwa_buecher`, K5-Ende `kapitel5=bha_winter`.
- Aufstieg Seq 4 wird mit Karte `ds_endbahnhof` und Stand „K2 Wexmoor“ protokolliert. Das ist die letzte **abgeschlossene** Kapitelmarke, nicht der Aufenthaltsort (siehe KA-P2). Der Bot setzt die Sequenz direkt; es ist **kein Beleg** für einen regulären Aufstieg in Calderwick oder einen Story-Widerspruch.
- Kartenstichprobe für Calderwick: u. a. `cw_gleisfuss`, `cw_setzergasse`, `cw_quittungsmarkt`, `cw_roehrenhof`, `cw_witwenterrasse`, `cw_kronenarchiv`, `cw_archivsaal`, `cw_buchbinderei`, `cw_alte_setzerei`, `cw_sortiergrube`, `cw_sortierhalle`, `cw_nullfundament`, `cw_villa`, `cw_gepaeckhalle`, `cw_pfandhaus`, `cw_druckkammer`, `cw_kueche`, `o3_eisen`, `treffen_cw_pfandrunde`, `treffen_cw_bleisatz`. Diese Karten wurden aufgebaut, nicht zwingend vollständig per sichtbaren Spielinteraktionen begangen.
- Als „K4 Calderwick“ protokollierte echte Kampfszene: `vg_all_wegelagerer`, gewonnen nach 13 Zügen. Kein gezielter Kopfgeld-Boss-Kampfnachweis.
- 12 nie gewonnene Kämpfe im Gesamtlauf, keine Notaufstiege. Niederlagen sind keine Spielblocker an sich. Keine Balance-Vorschläge.

**Aussage:** Die automatisierte Hauptgeschichte kommt über K4 nach K5 und bis zum K7-Ziel. Kein Abbruch, keine gemeldete Sackgasse, keine gemeldeten Browser-/Inhalts-/Textfehler im geprüften Lauf. Ein vollständiger Abschluss ist nicht gleichbedeutend mit allen Nebenaufträgen, allen Hauptauftragszuständen, allen Pfaden oder allen Dialogabzweigen. Keine englische Übersetzungsprüfung im vorliegenden Lauf (`--en` fehlt, `enLuecken` nicht im JSON).

## 2. Funde nach Schweregrad

### Blocker

**Keine bestätigten Spielblocker** im vorliegenden CI-Lauf. Die fehlende lokale Ausführung bleibt ein Prüfblocker (Checkout/DNS, Chromium-Administratorsperre), kein Defekt des Spiels. Insbesondere können reale Wegsperren, fehlende Interaktionsziele und festhängende Aufträge außerhalb des erreichten Bot-Pfads nicht ausgeschlossen werden.

### Starke Verwirrung

**Keine bestätigte starke Verwirrung** durch eine nachgestellte Spielhandlung.

**KA-V1 – Folgeziel nach K4-Flag, Prüfbedarf:** CI-Screenshot `kapitel_K4_Calderwick.png` (1280 × 720) zeigt „Bleisatz im Hinterzimmer der Setzergasse“, „Auftrag erledigt: Drei Haushalte, ein Pfand“, einen neuen Hinweis „Das ruhende Rohr“, die Pfandrunden-Meldung und einen allgemeinen Aufstiegshinweis. Ein explizites nächstes Hauptziel ist in diesem Einzelbild nicht sichtbar. Daraus allein folgt keine fehlende Wegführung: Der Screenshot entsteht beim Wechsel der letzten abgeschlossenen Kapitelmarke, während der Bot laufend Karten und Zustände verändert und Meldungen schließt. Nachstellung: regulären Abschluss in Calderwick auslösen, ohne Bot das Journal und die nächste Reiseoption prüfen; bei unklarem Folgeziel genaue Quest/Flag/Karte und Screenshot festhalten. Beleg: CI-Artefakt, Bildname; `tools/durchspiel/browser.mjs:200–218`, `tools/durchspiel/bot.mjs:165`. **Noch kein bestätigter Spielfehler.**

### Kleinigkeit

**KA-K1 – Sichtbar verkürzte HUD-Zeile (DE, kein bestätigter EN-Fehler):** Im selben CI-K4-Bild ist links „Notizbuch → Pfad: Was du für den Aufstieg …“ mit Auslassungspunkten sichtbar. Die Zeile enthält einen Verweis aufs Notizbuch; die Kürzung kann beabsichtigt sein. Nachstellung: im regulären Spiel Aufstiegsziel verfolgen, Notizbuch/Pfad öffnen, vollständigen Text und Erreichbarkeit prüfen; danach EN und beide Koop-Hälften vergleichen. Beleg: CI-Artefakt, `kapitel_K4_Calderwick.png`, linke HUD-Zeile bei y ≈ 245. Keine Behauptung, dass der Volltext fehlt.

Keine bestätigten fehlenden englischen Übersetzungen oder abgeschnittenen englischen Texte; dieser Prüfbereich ist offen.

## 3. Grenzen des automatisierten Prüfverfahrens

Die folgenden belegten Eigenschaften des Testwerkzeugs sind **keine nachgewiesenen Spielfehler**. Referenz: `tools/durchspiel/browser.mjs` (Blob `f0d694e9dd5d36621277bf4813ad4346b792b861`) und `tools/durchspiel/bot.mjs` (Blob `7aa56d439192fe21d42b5aa51840c5e46081197c`).

| ID | Beleg | Konsequenz für KA |
| --- | --- | --- |
| KA-P1 | browser.mjs:103–125, 164–196: Karten werden direkt per state.map und Szenenneustart aufgebaut, Dialogmethoden direkt aufgerufen. | Keine vollständige Prüfung tatsächlicher Tür-, Wege-, NPC- oder Hinweis-Erreichbarkeit; sichtbare Wegführung nicht belegt. |
| KA-P2 | bot.mjs:19–28, 165, 413–425: Stand = letzte gesetzte Kapitelabschlussmarke; Aufstieg setzt pathway.seq und digestion direkt. | „Aufstieg bei K2 Wexmoor“ ist nicht zwingend Aufstieg in Wexmoor. Reguläre Tränke, Rituale, Voraussetzungen und Story-Reihenfolge separat prüfen. |
| KA-P3 | browser.mjs:207–208: Meldungen nach Bot-Schritten direkt schließen. | Nicht belegt, dass Spieler das Folgeziel erkennen oder das Fenster regulär verlassen können. |
| KA-P4 | browser.mjs:29, 139–155: Koop expliziter Schalter, Menü für zwei Spieler. Vorliegendes JSON: koop=false. | Weder Splitscreen, unterschiedliche Pfadviertel, beide Auftragsreihenfolgen noch gemeinsamer Rückweg geprüft. |
| KA-P5 | browser.mjs:220–244: gewöhnlicher Streifgegner als Stichprobe; Weiterklick-Timeout nach Kampf wird in Z. 239 abgefangen. | Kopfgeld-Bosse, Abgabe und Rückkehr in die Welt separat prüfen. Ein konkreter Hänger wurde nicht beobachtet. |
| KA-P6 | browser.mjs:31, 145, 253–267: --en opt-in, Wörterbuchprüfung für gelesene Dialogknoten; Z. 191 liest textContent. | Kein Nachweis für EN ohne --en; selbst mit --en keine Sichtprüfung der Textgrenzen, Menüs, Journal und Splitscreen. |
| KA-P7 | bot.mjs:569–578: aktive Hauptaufträge werden ermittelt, hängen aber nur dann im ausgegebenen sackgasse-Objekt, wenn das Zielflag fehlt. | sackgasse=null bei erreichtem Ziel beweist nicht, dass alle aktiven Aufträge sauber abgeschlossen wurden. Gezielt Questzustände am K4-Abschluss und K5-Eintritt kontrollieren. |
| KA-P8 | browser.mjs:277–304, bot.mjs:565–581: Berichte erfassen u. a. Stände, Aufstiege, Sackgassen, Abstürze, Textfehler; keine explizite Prüfung der drei zulässigen lebenden Seq-1-Wesen. | Story-Konsistenz bleibt separat zu prüfen; der Lauf widerlegt oder bestätigt keine Seq-1-Widersprüche. |

Keine Änderung an Tests oder Spielcode vorgeschlagen oder vorgenommen.

## 4. Offene Nachstellung im Spiel (KA-Abnahme)

Die folgenden Punkte sind ein Prüfplan, keine ausgeführten Aktionen. Je Fall: Ausgangsspielstand, Sprache, Pfad, Solo/Koop, Karten-ID, beobachtete Quest-/Flag-Zustände, Ergebnis und ggf. Screenshot festhalten. Keine internen Flags setzen, um fehlende Spielinteraktionen zu übergehen.

| Prüfpunkt | Konkrete Nachstellung / Soll |
| --- | --- |
| Ankunft Calderwick | Kapitel 3 regulär abschließen und nach Calderwick reisen. Nächstes Hauptziel ohne interne IDs aus Dialog, Journal, Karte ermitteln; Zielperson/Tür/Hinweis aufsuchen und normalen Rückweg prüfen. |
| Aufstieg Seq 4 | Voraussetzungen aus dem Spiel ermitteln, regulären Aufstieg durchführen, Sequenz und Auftragsfortschritt nach Rückkehr in die Welt und nach Speichern/Laden vergleichen. |
| Pfadviertel, solo | Zutritt, relevante Ansprechpartner, Hinweisaufnahme, Rückweg und Folgeziel über normale Spielinteraktionen prüfen. Abbruch/Wiederbetreten vor und nach dem Auftrag. |
| Pfadviertel, Koop | Zwei Spieler auf verschiedenen Pfaden regulär anmelden; getrennt in die Viertel wechseln, Aufgaben in beiden Reihenfolgen erledigen, zurückkehren, gemeinsame Fortsetzung auslösen. Beide Bildhälften auf blockierende Fenster, falsche Ziele oder unlesbare Texte prüfen. |
| Zirkel | Relevante Zirkelaufträge aus sichtbaren Hinweisen verfolgen. Zugang, Pflichtgespräch/-entscheidung, Erreichbarkeit von Personen und anschließend sichtbares Folgeziel prüfen; erneut betreten nach Abschluss. |
| Kopfgeld-Bosse | Jeden verfügbaren Auftrag annehmen, Ziel identifizieren, Boss regulär bekämpfen, Rückkehr in die Welt, Questabschluss und gegebenenfalls Abgabe prüfen. Niederlage allein ist kein Bug; relevant sind z. B. verlorene Questobjekte, nicht erneut erreichbare Pflichtkämpfe oder festhängende Modalzustände. |
| Übergang Kapitel 5 | Alle im Spiel kommunizierten Pflichtbedingungen erfüllen, Abschlussdialog und Reise nach Briarholt regulär auslösen. Kapitelstand, Zielkarte, Journal, aktive Aufträge, Spielerzustand und Fortsetzung nach Speichern/Laden prüfen. |
| Story-Konsistenz | Namen, Titel, Sequenzen und lebend/tot-Status mit früheren Kapiteln abgleichen. Nur Starling, Ismay und der Spieler dürfen lebende Seq-1-Wesen sein; historische/tote Wesen von gegenwärtig lebenden unterscheiden. Jeden möglichen Widerspruch mit genauem Dialog und Kontext belegen. |
| Englisch | Dieselben Abschnitte mit EN durchgehen; Dialog, Auswahl, Auftragsziel, Journal, Menü und beide Koop-Hälften auf fehlende/abgeschnittene Übersetzung und Platzhalter prüfen. |

## 5. Ausführung im vollständigen Checkout

In der geforderten Reihenfolge:

1. `npm run build`
2. `npm run durchspiel:node`
3. `node tools/durchspiel/browser.mjs --bis kapitel4_done` — exakte Zielmarke verifiziert in `tools/durchspiel/bot.mjs:24` (eingebunden über den im Auftrag genannten Runner).
4. Für ergänzende Abdeckung denselben Runner mit `--bis kapitel4_done --en` bzw. `--bis kapitel4_done --koop` ausführen. Für den tatsächlichen K5-Eintritt über das Abschlussflag hinaus spielen; z. B. voller Lauf wie CI plus gezielte Prüfung der Reise. Ergebnisse getrennt sichern: Der Runner löscht den Ordner `durchspiel-ergebnis/` beim Neustart (browser.mjs:34–35).
5. `npx vite --port 5179`; mit Playwright die Punkte aus Abschnitt 4 im echten Spiel nachstellen. `window.__nebel` zur Beobachtung nutzen. Problemstellen tatsächlich fotografieren und unter `docs/qa/codex_KA/` ablegen, sobald die gezielte Prüfung möglich ist; im Bericht referenzieren.

**Fazit:** Der aktuelle CI-Nachweis ersetzt den unvollständigen CI-Stand des Vortags. Der automatisierte Hauptstrang inklusive K4-Flag und K5-Fortsetzung, Build, Browser-Rauchtest und CI-Speichertest sind erfolgreich. Eine vollständige KA-Spielabnahme, insbesondere normale Seq-4-Progression, Coop-Splitscreen, Kopfgeld-Bosse, Wegweisung, Story-Regel und englische Textgrenzen, liegt nicht vor. Die lokalen Befehle und neuen Problemstellenfotos fehlen aus den dokumentierten Umgebungsgründen. Keine Balance-Vorschläge, keine Änderung außerhalb dieses Berichts.
