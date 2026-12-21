# Absturz- und Spielstand-Fehler (Stand 30.11.2026, Woche 1 des EA-Plans)

Gesammelt aus: Durchspiel-Bot (Node und Browser), neuem Speichertest, `npm test`, Sackgassen-Prüfung, CI-Läufen,
offenen GitHub-Issues (keine) und TODOs im Code (keine). Frühere Funde aus den Projektnotizen sind mit aufgenommen,
soweit sie noch offen sind.

## Was gelaufen ist

| Prüfung | Umfang | Ergebnis |
|---|---|---|
| `npm test` | 1.748 Tests | alle grün |
| Durchspiel-Bot ohne Browser (`npm run durchspiel:node`) | alle 10 Pfade solo, 7 Pfade im Koop, 27 ganze Läufe K1–K7 | 0 Abstürze, 0 Sackgassen, 0 kaputte Texte |
| **Neu:** Speichertest (`node tools/durchspiel/speichertest.mjs`) | 13 ganze Läufe K1–K7 (10 Pfade solo, 3 Koop), alle 2 Runden speichern → frisch laden → mit dem geladenen Stand weiterspielen, zusammen über 900 Lade-Vorgänge | 1 echter Fehler (behoben, siehe B1), 1 kleiner Fund (K1) |
| Durchspiel im Browser (`npm run durchspiel`) und Rauchtest | Moor-Pfad solo und Schlüssel-Pfad auf Englisch je komplett K1–K7 (je 144 Karten in der echten Weltszene, echte Kämpfe je Kapitel); Maske im Koop bis K5; Rauchtest | Moor und Schlüssel/EN: bestanden, 0 Seiten-/Konsolenfehler. Maske Koop: keine Fehler bis K5, dann vom Zeitlimit hier abgebrochen (kein Spielfehler). Rauchtest bestanden |
| Sackgassen-Prüfung (`node tools/sackgassen.mjs`) | alle Aufträge und Orte | 0 hängende Schritte, 172/174 Orte erreichbar (die 2 fehlenden sind gewollt) |
| CI (Rauchtest, Durchspiel, Deploy) | letzte Läufe auf `main` | grün |

Der Durchspiel-Bot meldet daneben verlorene Kämpfe als Balance-Hinweise (z. B. `pegelherrin_register`,
`hs2_starling`, `o3_*_vize`). Die sind hier bewusst **nicht** als Fehler gelistet (Seb: keine voreiligen Balance-Änderungen).

## Playtest-Absicherung 21.12.2026 (EA-Plan W2: Build stabil)

| Prüfung | Umfang | Ergebnis |
|---|---|---|
| Speichertest | K1 bis Ende K3 (+K4-Einstieg), 9 Pfade solo, 6 Läufe im Koop, alle 1–3 Runden gespeichert und frisch geladen, über 600 Ladevorgänge | 0 Verluste, 0 Abstürze |
| Alte Spielstände im Browser | 67 Stände aus 9 Fassungen (12.11. bis 21.12.), neue Fixture `2026-12-21-e0721f1` | alle laden, Fortsetzen + Speichern ok |
| Browser-Durchspiel lokaler Koop | Laterne, Startwert 5, K1 bis Ende K3 im gebauten Spiel | bestanden, 0 Seiten-/Konsolenfehler |
| Online-Koop Netztest (`tools/net/koop_netztest.mjs`, lokaler TURN, 3–16 % Verlust) | 17 Prüfungen | 17/17 |
| Online-Koop Gast-Rückkehr (`tools/net/koop_rueckkehr.mjs`) | Gast lädt neu, kommt mit demselben Code zurück | ok |
| `npm test` | 2.840 Tests | alle grün |

| # | Fehler | Ort | Stand |
|---|---|---|---|
| B3 | **Speichern in der Ankunftsszene eines Kapitelübergangs.** „Aussteigen.“ (K1→K2) bzw. die Ankunft in Dunscar (K2→K3) erledigt den Wegweiser-Auftrag und setzt Merker, die Reise läuft aber erst nach dem Fenster. Der 5-s-Takt, das Autospeichern „Auftrag abgeschlossen“ oder ein Tabwechsel am Handy schrieben genau diesen Zwischenstand. Nach dem Neuladen stand man am Abfahrtsort mit leerem Wegweiser (im Browser nachgestellt). | `src/core/Spielstaende.js` `speichereWeltstand`, `src/main.js` `writeSave` | **behoben**: kein Speichern, solange ein Fenster mit ausstehendem Ortswechsel offen ist (ohne offenes Fenster wird immer gespeichert, ein hängender Ortswechsel sperrt also nie). Schon betroffene Stände bekommen beim Laden den Wegweiser zurück (nur in der Abfahrtsstadt). Test `tests/kapitel_uebergang_speichern.test.js`. |

Nur notiert: Gesprächsknoten mit Kampf **und** Merker (13 Stück, z. B. `k2a_letztes_bild_falsch`, `cwa_*_kampf1`) speichern den Merker schon vor dem Kampf, weil „Vor dem Kampf“ beim Vormerken des Kampfs schreibt. Fast alle sind „versucht“-Merker, die das Gespräch nicht sperren; nicht geändert, sonst fehlte der Boss-Schnappschuss.

## Nachtprüfung 01.12.2026 (nach den Codex-Grafik-PRs EY–FD)

| Prüfung | Umfang | Ergebnis |
|---|---|---|
| Bilder im Browser (alle sofort geladen) | 4.505 Texturen, alle Kampfblätter gegen ihre Manifest-Animationen, alle Laufblätter (16×32, 4 Richtungen) | 0 fehlende Dateien/404, 0 Animationen mit fehlenden Bildern, keine schiefe Blattgröße |
| **Neu:** Kampf-Sweep (`node tools/kampfsweep/kampfsweep.mjs`) | alle 917 Begegnungen je einmal im echten Browser gestartet, ein paar Sekunden gekämpft, abgebrochen | 1 Absturz (B2, behoben), danach 0 Fehler, 0 Hänger |
| Speichertest | Maske, Faden, Uhr solo + Echo im Koop, je K1–K7, 193× gespeichert und geladen | 0 Verluste |
| `npm test` | 2.070 Tests | alle grün |

| # | Fehler | Ort | Stand |
|---|---|---|---|
| B2 | Kampfende konnte zweimal ausgelöst werden (ein noch ausstehender Zeitgeber nach dem letzten Schlag rief `over()` erneut, als der Kampf schon geschlossen wurde). Dann warf `ui.combatOver` („reading 'combat'“), die Kampfszene blieb hängen und **kein weiterer Kampf startete mehr**. Aufgefallen bei `vme_gezeitenlaeufer_elite`. | `src/world/CombatSceneAblauf.js` `over()`, `src/ui/UiKampf.js` `combatOver` | **behoben**: `over()` läuft nur einmal und nicht mehr, während die Szene geht; `combatOver` übersteht einen schon geschlossenen Kampf |

## Blocker

Keine offenen Blocker gefunden. Kein Absturz und keine Sackgasse in 27 Hauptgeschichte-Läufen, kein Stand, der
nicht lädt.

| # | Fehler | Ort | Reproduktion | Stand |
|---|---|---|---|---|
| B1 | Beim Laden verschwanden Bestiarium-Einträge **und die Gewöhnung** („Gegner lernen dich kennen“) aller Gegner, die es nur als Elite (`za_*_elite`, `nba_*_elite`, `ph_leuchtfeuer_elite`, 21 Stück) oder nur in Phasen (`k3o_unterschicht_phase2/3`, `k3o_gallowmere_phase2`) gibt. Betraf alle Zirkel-Aufträge in Dunscar, die Dunscar-Nebenaufgaben und die Ordnungs-Bosse. | `src/core/Bestiar.js` `loadBestiar` | Einen Zirkel-Auftrag in Dunscar kämpfen, speichern, neu laden: der Eintrag ist weg. | **behoben** in diesem PR (+ Test in `tests/gegner_lernen.test.js`) |

## Mittel (vor dem Playtest ansehen)

| # | Fehler | Ort | Reproduktion | Vorschlag |
|---|---|---|---|---|
| M1 | **Kein globaler Fehlerfang.** Wirft der Spielcode mitten im Spiel (Szene, Oberfläche), friert das Bild ein, ohne Meldung. Tester können nicht sagen, was passiert ist, und wir sehen den Fehler nie. | `src/main.js` (kein `window.onerror`/`unhandledrejection`) | Beliebigen Fehler in der Konsole werfen lassen: keine Anzeige, Spiel steht. | Fehler mit Ort/Karte/Kapitel in den letzten 20 Einträgen im Browser-Speicher merken, kurz anzeigen („Fehler aufgetreten, bitte N drücken“) und automatisch an die Playtest-Notiz hängen. Klein, sehr hilfreich für Woche 3. |
| M2 | **Speichern mitten im Kampf.** `writeSave` läuft alle 5 s auch während eines Kampfs. Schließt jemand den Tab im Kampf, liegt ein Stand mit verbrauchten Tränken und gesunkenem Leben vor, der Kampf selbst ist aber nicht gespeichert. (Es gibt eine Warnung beim Schließen, der Autospeicher „Vor dem Kampf“ bleibt als Rettung.) | `src/main.js` `writeSave` / `setInterval(writeSave, 5000)` | Kampf beginnen, einen Trank trinken, Tab nach 5 s schließen, neu laden. | **Erledigt (Seb 06.12.: mitten im Kampf nicht speichern):** `speichereWeltstand` (src/core/Spielstaende.js) schreibt nichts, solange `combat`/`combat2` läuft (Test `tests/autospeichern.test.js`). Im Browser geprüft 06.12.: Kampf starten, Geld/Leben ändern, 7 s warten, neu laden → Stand von vor dem Kampf, Koop-P2 ebenso. |
| M3 | Browser-Durchspiel braucht im Koop sehr lange (Maske Koop: K5 nach 25 Minuten auf 4 Kernen mit Parallellast). In CI läuft es solo in ~10 Minuten. | `tools/durchspiel/browser.mjs` | `node tools/durchspiel/browser.mjs --koop --pfad maske --seed 7` | Kein Spielfehler. Für Woche 5 (Härtetest) einen nächtlichen Koop-Lauf im Browser einplanen, die Nacht-CI wechselt bisher nur Pfad und Startwert, nie Koop. |

## Klein

| # | Fehler | Ort | Reproduktion | Vorschlag |
|---|---|---|---|---|
| K1 | Unruhe kann beim Speichern auf 100 stehen, beim Laden wird sie auf 99 gesetzt. Selten (4 von 13 Läufen je einmal), nicht gezielt nachstellbar; vermutlich ein Speichern genau zwischen „Unruhe erreicht 100“ und dem Kontrollverlust. Folge: nach dem Laden kein Kontrollverlust, sondern 99 %. | `src/core/Pathways.js` `setUnruhe`/`loadPathway` | Speichertest mit mehreren Pfaden laufen lassen. | Harmlos fürs Spiel, nur beobachten. Der Speichertest wertet 100 → 99 als gewollt, damit CI nicht zufällig rot wird. |
| K2 | Laden schließt „Der eigene Span“ (`k3h_aufnahme`) sofort ab, wenn er im laufenden Spiel noch offen ist. `dunscarOffen()` läuft nur beim Laden, nicht bei der Ankunft. Wer nie neu lädt, behält den Auftrag offen. | `src/core/GameState.js` `dunscarOffen` | In Dunscar mit Dora sprechen (Auftrag startet), speichern, laden: Auftrag erledigt. | **Erledigt 06.12.:** Die Ankunft nimmt dich schon auf, Doras Frage („Was ist der Schichtbund?“) startet den Auftrag danach nicht mehr (Test `tests/k3_schichtbund_geisterauftrag.test.js`). |
| K3 | Lade-Tipps nennen Tasten auch am Handy („drücke V“). | Ladebildschirm | Am Handy laden. | aus Handy-Prüfung (PR #762), noch offen |
| K4 | Meldungen liegen über offenen Dialogen. | Oberfläche | Meldung während eines Gesprächs auslösen. | aus Handy-Prüfung (PR #762), noch offen |
| K5 | Grammatik: Gilden-Rangprüfungs-Gegner („Lichtloser Glasmotte“), Gildenansprache „Ein Mitglied von Das Haus …“ (EN fehlt der ganze Satz). | Gilden-Texte | Rangprüfung ansehen. | aus QA-Lauf (PR #678), noch offen |
| K6 | `k2v_krabbe` nur während `k2_akt5` abschließbar, danach verpasst. | Kapitel 2 | Akt V abschließen, ohne die Krabbe. | aus Sackgassen-Prüfung (PR #478), noch offen |
| K7 | `tools/audio/sfx/audio.test.mjs` (nicht in `npm test`) schlägt fehl, erwartet keine „schichten“-Lautstärke. | Werkzeug | `node tools/audio/sfx/audio.test.mjs` | Test anpassen oder löschen |

## Beim Laden gewollt umgebaut (kein Fehler)

Der Speichertest meldet diese Änderungen absichtlich nicht: „neu“-Marken verbrauchter Gegenstände, Stadt-Merker
`hg_in_<stadt>`, Saison-Merker `fs_saison_stand_*`, leere `seq4`-Angaben, Unruhe höchstens 99, nachgetragene Standardwerte, aus Hinweisen
abgeleitete Signalrufe.

## Neues Werkzeug

`npm run speichertest` bzw. `node tools/durchspiel/speichertest.mjs [--seeds 1,2] [--pfad eisen,laterne] [--koop] [--alle 2] [--bis kapitel7_done]`

Spielt die Hauptgeschichte wie der Durchspiel-Bot, speichert alle N Runden wie das Spiel (serialize → JSON-Text),
lädt in einen frischen Spielstand und spielt mit dem geladenen Stand weiter. Meldet, wenn ein Stand nicht lädt, wenn
beim Laden etwas verloren geht (Feld, Listeneintrag, kleinere Zahl) oder wenn der Bot danach nicht mehr durchkommt.
Ein Lauf dauert etwa 1–2 Minuten. Läuft jetzt auch in CI im Durchspiel-Workflow (bei PRs mit dem Pfad des Browser-Laufs, nachts im Koop).
