# PQ – Playtest-Build stabil und schnell

**Für 5–8 eingeladene Tester mit Rückkanal bedingt geeignet.** Im geänderten Build erreichen beide Sprachen Ende K3 auch direkt nach dem Kaltstart mit Canvas. Größtes Restrisiko ist der erste Kampf bei leerem Cache auf schwacher Hardware. Wenn Bilder noch fehlen, wartet das Spiel. Unter Last lief dabei die Bot-Frist ab. Das zweite Risiko ist wachsender Grafikspeicher bei vielen neuen Orten. Für den ersten Termin Startzeit und Training auf einem echten Mobilgerät mitprotokollieren.

## Umfang

`npm test` mit Git-Zeilenumbrüchen (LF) auf `e421dc3e` · 2.855 bestanden, 0 Fehler, 0 übersprungen und 2 bestehende TODOs. Im ersten Windows-Checkout mit CRLF scheiterten die LF-Muster in `tests/muedigkeit.test.js:94` und `tests/sicherheit-pages.test.js:38`. Unverändert im frischen LF-Checkout wiederholt.

Vite-Produktionsbuild `3861ca11` (main bei Beginn), lokales Preview, Chromium Headless Shell 153.0.8010.12 unter Windows. Keine Hardware-GPU, daher Canvas und für WebGL SwiftShader. Touch ist emuliert. GitHub Pages, echtes Handy, physischer Controller und ein manueller 45–60-Minuten-Erstbesuch bleiben offen. [Messdaten und Einzelprotokolle](codex_PQ/) enthalten Ort, Zeit bzw. Prüfschritt, Browserstacks soweit verfügbar und auch die Fehlversuche.

| Prüfung am Ausgangsbuild | Ergebnis |
|---|---|
| Karten | 80 Stadt- und Innenkarten plus `hs_himmelsstadt`, `cw_gleisfuss`, `cw_buchbinderei`. 664/664 Kombinationen aus Tag/Nacht, DE/EN, PC 1280×720 und Touch 667×375. Je ≥5 s mit Tap-Steuerung über die längste freie Querstrecke, Zielabstand ≤3 px. Automatische Begegnungen dabei ausgespart. |
| Fenster | 57 Ansichten je Sprache und Gerät, 228/228 inkl. 13 Notizbuchreitern, M bzw. Touch-Markierung, Reise in drei Städten und Pad-Hilfe. Auf Touch ausgeblendete Einstellungen direkt über die UI aufgerufen. Kein bestätigter Überlauf. Der Abspann scrollt planmäßig (`src/ui/TitleMenu.js:612`), daher kein Befundbild. |
| Kampfszene | 448 eindeutige Begegnungen DE/PC, je zwei Runden. 198 im ersten Lauf, 250 vorzeitig beendete mit 10.000 Start-HP im flüchtigen Testkontext wiederholt. Zeitfenster und Phaser-Timer ×12. |
| Kernszenen | Je 57/57 in DE und EN bis zum automatischen Ende einschließlich beider Thronvarianten. Je 2.104 Bilder vorab dekodiert und als Quelle gesetzt. Die sichtbare Wiedergabe jedes Einzelbilds ist damit nicht belegt. |
| Neues Spiel bis `kapitel3_done` | Canvas mit am Titel geladenen Kampfbildern. DE 50 Runden, EN 48, je 83/83 Karten in der Weltszene. Durchspiel-Bot mit echten Kontrollkämpfen und simulierter übriger Handlung. |

**Nachprüfung mit PQ** · Neuer Build, Canvas ohne Vorladen am Titel, je ein frischer Kontext ohne Service Worker. Holt-Training mit 13 Zügen in beiden Sprachen bestanden. DE 48 Runden in 347 s, EN 50 Runden in 314 s, je 83 Karten und vier echte Kontrollkämpfe. In `bot-pq-kalt-*-log.json` jeweils null Diagnosen. Alle sieben erst zur Laufzeit aufgelösten [Vite-URLs](codex_PQ/build-urls.json) liefern HTTP 200 und die erwarteten Bytes.

## Befunde

Gleiche Meldungen sind gruppiert. Die einzelnen Vorkommen stehen in den JSON-Dateien. Kein HTTP 404, kein protokollierter Abruf einer fehlenden Phaser-Textur und kein `pageerror` in den abgeschlossenen A-Prüfungen. [42 von 42 abgebrochenen Medien-URLs](codex_PQ/nachprobe.json) lieferten beim Nachabruf HTTP 200 und exakt die Bytes des Builds.

| Ort · Sprache/Gerät | Meldung und Auslöser | Ursache / Fundstelle | Status |
|---|---|---|---|
| Start, DE/EN PC, WebGL | `Bis zum Training: Zeitüberschreitung` bei kaltem Klick auf Neues Spiel | `tools/durchspiel/browser.mjs:88,156` begrenzt das Warten. `src/world/WorldSceneAktion.js:396,480` lädt Kampfbilder nach. | Ladeaufwand reduziert. Vorladen am Titel separat ausgewiesen. |
| Nach K3, DE PC WebGL | `cw_gleisfuss` nach 15 s nicht bereit, danach `TypeError … setVelocity` im Bot-Aufruf | `tools/durchspiel/browser.mjs:109–124,233–244` startet trotz fehlender Bereitschaft. In `src/world/WorldSceneAktion.js:446` fehlt dann der Physikkörper. | Nur im erzwungenen Übergang. Im Bot nach erfolglosem Aufbau stoppen und auf `create` sowie `player.body` warten. |
| Wexmoor, EN PC WebGL | `wx_torfbrueche` überschreitet dieselbe Frist, `Cannot pause non-running Scene world`, dann in `wx_wachhaus` `Texture key already in use: gear_korruption_overlay` | `tools/durchspiel/browser.mjs:118–124` pausiert die unfertige Szene. Phaser `addSpriteSheet` meldet beim Folgeladen einen doppelten Schlüssel. | Folge des überlappenden Aufbaus plausibel. Bei regulär abgewarteten Neustarts nicht reproduziert. Bot unverändert. |
| Orts- und Kampfwechsel, DE/EN PC, MP3 auch Touch | `Musikdatei … play() … interrupted by a call to pause()` u. a. Ebba, Docks, `grubenkampf` und `za_stellwerksecho_elite`. Dazu abgebrochene MP3-Anfragen. | `src/core/MusicSynth.js:327–335`, ein ausgemusterter Layer wartete noch auf `play()`. | Behoben. Metadaten-Listener beim Abbau entfernt. Nur `AbortError` eines bereits entfernten Layers bleibt stumm. Laufende und echte Fehler werden gemeldet. |
| Bestiarium DE Touch, Kernszenen DE PC | `net::ERR_ABORTED` beim Wechsel von Einträgen bzw. Bildern. 5 Icons und 27 Bildanfragen im kalten Szenenlauf. | `src/ui/Ui.js:641`, `src/ui/Zwischenszene.js:511–520` ersetzt die Bildquelle im festen Takt. | Nachabruf fehlerfrei. Am Bild-Element 1.587 (DE) bzw. 2.096 (EN) Ladeereignisse trotz je 2.104 gesetzter Bilder. Unter Last können Bilder ausfallen. Wechsel erst nach Dekodierung separat auf das Timing prüfen. |
| WebGL-Start, PC | `GPU stall due to ReadPixels`, auch beim abgebrochenen ersten Szenenstart | Chromium/SwiftShader, Treiberort `/:0`, kein JS-Stack | Gerätehinweis. Canvas-Läufe vollständig. |
| Docks DE und Ashgrove EN PC, Touch-Lauf DE/EN | 4× `Karte lädt nicht`, 4 kurze Wege bei 20-s-Grenze in `wx_oberstadt`, `ds_signalhang` und `marsch` | `tools/qa/pq/karten.mjs:84–128`, langsamer Aufbau und geringe Bildrate | Wiederholt mit bis zu 90 s Wegzeit. Alle Ziele erreicht. Bei EN Ashgrove auch `ERR_ABORTED` für `erfolge2_icons.png` beim Seitenwechsel, Nachabruf OK. Erstversuche in `karten.json`. |
| Salzmarkt und Gasthaus EN PC, Tag | `Einer Streife entkommen` und `Die Wache sucht woanders` fehlen in der Textsuche | `src/core/Wanted.js:94,102` | EN-Schlüssel ergänzen lassen. Keine Textänderung in PQ. |
| Notizbuch EN PC/Touch | Je 154 identische `__i18nMissing`-Kandidaten, darunter 117 dynamische Preisangaben, zehn Fundtitel, 17 Angriffe | `src/ui/UiNotizbuch.js:305,646–647`, `src/ui/UiNotizbuchReiter.js:385` | Platzhalter prüfen und sichtbare Treffer wie „Warten lassen“ gegen das Wörterbuch abgleichen. Kandidatenzahl ist keine Anzahl sichtbarer Fehler. |
| Lokale Messserver, Windows | `/` liefert 404, teils fehlt `Fortsetzen` nach starren 3 s | `tools/ladezeit/startbilder.mjs:16` und `interaktion.mjs:21,102–116`, Windows-Trennzeichen und zu frühe Übernahme des Browserzustands | Behoben und getestet. Aktiven Platz am Titelkriterium prüfen. Speicherlogik unverändert. |
| Dauerlauf, Ballsaal, PC | Bei Besuch 81 wartet die Route nach Laden auf `ballsaal`, tatsächlich `wx_kahn` | `tools/dauerlauf/rundgang.mjs:162–182`, beabsichtigte Reisesperre in `src/core/GameState.js:1265–1271` | Messskript mit Timeout beendet. Für weitere Läufe die Route an die erlaubte Stadt anpassen. |
| Desktop-Messung, PC | Basis vor Boss nach 180 s abgebrochen. Bei PQ zweimal Kampf im Moor, einmal unerwarteter Zustand in Dunscar ohne offenes Modal. | `tools/leistung/desktop_schwach.mjs:114,147–154` wartet auf die Kampfszene bzw. verlangt eine freie Laufprobe mit Passanten in Dunscar. Der genaue Auslöser in Dunscar ist offen. | Drei ungültige PQ-Proben in `leistung.json` unter `abbrueche`. Alle drei Reihen mit denselben Kriterien wiederholt. |

## Leistung

Ausgangswert → PQ. Die Rechnerlast schwankte stark. Belastbar sind vor allem die gezählten Zugriffe und Bytewerte. Die Browserwerte sind Einzelläufe, keine Prognose für physische Geräte. [Messreihen](codex_PQ/leistung.json) enthalten auch die früheren Läufe unter höherer Last.

| Gezielter Vergleich | Vorher | Nachher |
|---|---:|---:|
| HUD ausgeblendet, Attributänderungen in 31 × 5.000 Aufrufen | 155.000 | 0 |
| HUD je 5.000 Aufrufe, Median | 9,1 ms | 1,0 ms |
| Hintergrundlader, Texturabfragen für 600 Bilder | 545.700 | 11.095 |
| Verwaltung ohne Netz und Dekodierung, Median aus 11 Läufen | 76,951 ms | 12,382 ms |
| Kanal, dynamische Indexzugriffe bei 512 Zellen × 40 Takte | 20.480 | 0 |
| PNGs im Diff in Bytes | 48.597.680 | 37.300.432 |
| Startbilder | 1.981 | 2.028 |

- `src/ui/Ui.js:498` hält den festen Hinweis bereit und setzt die Klasse nur bei Wechsel. Im Lastprofil von `wx_vergessmoor` entfielen 5,04 % auf `setPrompt`.
- `src/world/Nachladen.js:78–105,153` setzt die Suche beim nächsten Auftrag fort. Bei noch ausstehenden Bildern entfällt der vollständige Listenscan. Nach dem Szenen-Loader wird auch der Anfang nochmals geprüft.
- `src/world/WorldSceneAufbau.js:62–80` hält vier Indizes je Kacheltyp vor (Lastprofil Nachtmarkt 1,58 %). Alle 20.992 Kachelaufrufe einschließlich Anfangsphase sind identisch.
- `npx vite build --sourcemap hidden` und `node tools/ladezeit/startbilder.mjs` lieferten erneut dieselbe neue Liste, 63 Zugänge und 16 Abgänge. Acht Pakete mit 6,1 MB.
- `git log --since=2026-12-15 --name-only -- public/sprites` auf der Basis ergab 5.631 noch vorhandene PNGs. `tools/png_verlustfrei.py` mit pyoxipng bearbeitete nach seinen Schutzfiltern 5.596. Gegen den Ausgangscommit sind 2.170 kleiner, je einmal mit Pillow nachgeprüft, einschließlich RGB transparenter Pixel. [Einzelnachweis](codex_PQ/png.csv) · [Git-Statistik](codex_PQ/png-stat.txt).

### K1–K3 und K4-Einstieg

Je zwei Messungen in der Reihenfolge Basis, PQ, PQ, Basis. Mittel pro Karte, Canvas mit Touch 844×390 und CPU ×4. Je 12 s im Stand nach abgeschlossener Hintergrundladung und GC. `stepAvg` reicht von `prestep` bis `postrender`. DOM-Elemente und Texturen sind Mittelwerte, ein einzelner Wert gilt für beide Builds.

| Ort | Skript ms/s | Schritt ms | Heap MiB | DOM-Elemente | Texturen |
|---|---:|---:|---:|---:|---:|
| nachtmarkt | 452,45 → 451,39 | 42,21 → 33,31 | 101,68 → 104,06 | 165 | 5.779 |
| wx_vergessmoor | 449,73 → 456,75 | 42,71 → 39,11 | 84,19 → 89,58 | 167 | 5.782,5 |
| ds_kalkmarkt | 488,12 → 498,63 | 50,70 → 45,45 | 86,70 → 96,83 | 165 | 5.805 |

Die mittlere Dauer eines Spielschritts sank um 21 %, 8 % und 10 %. Die Skriptzeit pro Sekunde blieb auf dem Markt ähnlich und stieg im Moor und in Dunscar leicht. Der Heap lag am Ende des Messfensters in allen drei Fällen höher. Der erste Vergleich unter paralleler Testlast zeigte längere Schritte mit PQ und steht ebenfalls in den Daten. Keine belastbare Aussage zur allgemeinen CPU- oder Speicherersparnis.

`PROF=1` mit `messen.mjs` in Calderwick, Quittungsmarkt im Regen, Koop-Profil CPU ×4. Bei direkter Wiederholung ohne weitere Testlast stieg `scriptMsS` von 194 auf 210 und `stepAvg` von 10,97 auf 12,80 ms. Heap 120,7 → 120,6 MiB, DOM-Knoten 6.070 → 6.051, Listener 7.347 → 7.347. Am K4-Einstieg ist damit keine Beschleunigung belegt.

### Desktop

`desktop_schwach.mjs`, 1280×720, je 20 s. Für den direkten Vergleich jeweils der Nachtmarkt in Bewegung. `normal` und `cpu4` laufen mit SwiftShader, `software` mit Canvas und CPU ×4. `js` misst Skriptzeit pro Sekunde. Die Bildintervalle enthalten auch das Warten auf die Softwaregrafik.

| Profil · Effekte | Skript ms/s | mittleres Bildintervall ms | Heap MiB |
|---|---:|---:|---:|
| normal · voll | 58,50 → 51,00 | 59,60 → 53,20 | 96,30 → 94,90 |
| normal · sparsam | 55,90 → 51,00 | 57,00 → 51,90 | 91,30 → 86,30 |
| normal · aus | 52,30 → 49,40 | 48,30 → 50,80 | 84,20 → 80,70 |
| cpu4 · voll | 159,30 → 161,00 | 74,50 → 73,90 | 110,00 → 85,60 |
| cpu4 · sparsam | 167,90 → 160,60 | 90,00 → 73,30 | 97,00 → 108,80 |
| cpu4 · aus | 157,90 → 155,70 | 76,80 → 72,30 | 101,50 → 97,30 |
| software · voll | 331,80 → 378,20 | 127,80 → 113,40 | 105,30 → 97,40 |
| software · sparsam | 357,70 → 384,70 | 135,50 → 120,90 | 83,30 → 101,20 |
| software · aus | 354,80 → 394,70 | 131,50 → 114,60 | 83,20 → 104,00 |

Der PQ-Build hat alle 81 Kombinationen aus neun Szenen, drei Profilen und drei Effektstufen abgeschlossen. Die Bildintervalle auf dem Markt waren in acht von neun Vergleichspaaren kürzer. Im Softwareprofil stieg die Skriptzeit pro Sekunde bei allen drei Stufen. Beim Ausgangsbuild brach die erste Messreihe vor dem Boss ab. Für den Vergleich wurde der Nachtmarkt in allen neun Konfigurationen wiederholt.

### Ladezeit

`interaktion.mjs` mit Canvas, Desktop 1280×720 und Touch 844×390 (CPU ×4, 20 Mbit/s, 40 ms). Kalt mit leerem Cache, warm im selben Kontext. Titel bis zum bedienbaren Menü, ab Klick bis zur aktiven Welt mit Spieler ohne Ladebild. Die Messung endet vor dem Nachweis eines frei spielbaren Trainings.

| Profil · Sprache | Besuch | Titel s | Ab Klick s | Gesamt s | Netz bis Titel MB |
|---|---|---:|---:|---:|---:|
| desktop · DE | kalt weiter | 8,15 → 6,86 | 0,88 → 0,60 | 9,03 → 7,46 | 9,00 → 8,90 |
| desktop · DE | warm weiter | 7,18 → 7,26 | 0,90 → 1,11 | 8,08 → 8,37 | 0,00 → 0,00 |
| desktop · DE | warm neu | 5,29 → 6,73 | 1,39 → 3,04 | 6,67 → 9,77 | 0,00 → 0,00 |
| desktop · EN | kalt weiter | 9,63 → 8,96 | 1,13 → 0,86 | 10,76 → 9,83 | 11,30 → 11,20 |
| desktop · EN | warm weiter | 9,32 → 8,20 | 2,28 → 3,02 | 11,60 → 11,23 | 0,00 → 0,00 |
| desktop · EN | warm neu | 6,80 → 7,05 | 1,22 → 1,76 | 8,02 → 8,81 | 0,00 → 0,00 |
| handy · DE | kalt weiter | 44,92 → 37,57 | 27,82 → 22,94 | 72,74 → 60,52 | 9,10 → 8,90 |
| handy · DE | warm weiter | 17,39 → 26,94 | 5,94 → 7,13 | 23,33 → 34,07 | 0,00 → 0,00 |
| handy · DE | warm neu | 21,16 → 25,50 | 6,33 → 6,42 | 27,50 → 31,93 | 0,00 → 0,00 |
| handy · EN | kalt weiter | 26,14 → 30,88 | 34,11 → 13,31 | 60,24 → 44,19 | 11,30 → 11,20 |
| handy · EN | warm weiter | 29,26 → 26,51 | 12,05 → 4,19 | 41,32 → 30,70 | 0,00 → 0,00 |
| handy · EN | warm neu | 28,76 → 26,36 | 9,35 → 4,67 | 38,11 → 31,03 | 0,00 → 0,00 |

Bei kaltem Fortsetzen sanken die Anfragen bis zum Titel auf dem Desktop von 182 auf 127 (DE) und 191 auf 134 (EN), auf dem Handy von 185 auf 123 und 191 auf 134. Die Gesamtzeit sank in allen vier Fällen. Der englische Handy-Titel allein brauchte länger, warme Starts schwankten. Ein Durchlauf je Kombination, zeitweise neben PNG-Packen bzw. Tests. Die Gerätezeiten sind daher nur Anhaltspunkte.

### Dauerlauf und Vorschläge

`dauerlauf.mjs --minuten 30`, Solo, 1280×800, SwiftShader, [31 Messpunkte über 1.800 s](codex_PQ/dauerlauf.json). 81 unterschiedliche Ankünfte, 80 Besuche abgeschlossen. Ab etwa Minute 27 wartete die Route im letzten Besuch. Messung bis Minute 30, danach Timeout beim Abschluss. `metadata.commit` ist der beim Start ausgecheckte Code, `metadata.build` der tatsächlich ausgelieferte Basisbuild. Die großen lokalen Heap-Snapshots sind nicht im PR.

| Messgröße | Anfang | Ende |
|---|---:|---:|
| JS-Heap nach GC (MiB) | 69,34 | 99,34 |
| DOM-Knoten / DOM-Listener | 4.371 / 5.294 | 5.885 / 7.347 |
| Phaser-Texturen / GL-Texturen | 4.304 / 1.699 | 5.791 / 2.132 |
| GL-Schätzung (MiB) | 16,17 | 47,25 |
| Listener am Spielstand | 127 | 127 |

Ab Minute 10 steigen die Drittelmediane von 97,15 über 98,92 auf 99,08 MiB Heap und von 39,18 über 44,27 auf 47,25 MiB GL. Verdacht auf Wachstum. Neue Karten und Hintergrundladung erklären einen Teil. Zum Nachweis eines Lecks dieselben bereits geladenen Orte mehrfach in legaler Reihenfolge besuchen und nach GC vergleichen.

Neben den umgesetzten Änderungen zeigen die Profile diese Kandidaten. Prozentwerte sind einzelne CPU-Stichprobenanteile am Gesamtzeitfenster, teils unter hoher Systemlast. Sie sind keine erwartete Beschleunigung.

- `src/core/Gear.js:13` (0,51 %) und `src/world/HalbgottRitual.js:59` (0,46 %) auf dem Nachtmarkt. Ausrüstung und Schattenbesitzer höchstens pro Update wiederverwenden. Vorher Spielerwechsel und Gestaltwechsel abdecken.
- `src/core/Culling.js:28` (0,35 % in Dunscar). Kameragrenzen je Frame berechnen. Sichtbarkeit an Kartenrändern und bei zwei Kameras gesondert absichern.
- `src/core/GameState.js:800` (0,30 %) und `src/core/Kopfgeldjaeger.js:16` (0,29 %) im Moor. Aufrufer von `openLeads` und der Siegzählung messen, bevor Ergebnisse zwischengespeichert werden. Gefahr veralteter Questanzeigen.
- `src/core/Relations.js:94` (0,17 %, Nachtmarkt). Mehrfache Abfragen derselben Stimmung pro Frame zählen. Erst bei verlässlicher Invalidierung zusammenfassen.

## Wiederholen

Ab Repo-Wurzel mit installierten Projektabhängigkeiten und Playwright-Chromium. Die Browserläufe schreiben nach `docs/qa/codex_PQ/` und ersetzen gleichnamige Einzelergebnisse. Vorherige Läufe vor Wiederholungen sichern. PowerShell, Preview in gesondertem Terminal.

~~~powershell
npx vite build --sourcemap hidden
node tools/ladezeit/startbilder.mjs
# Nach Listenänderungen noch einmal bauen.
npx vite preview --host 127.0.0.1 --port 4287 --strictPort
~~~

~~~powershell
$env:CANVAS='1'
node tools/qa/pq/karten.mjs --jobs 2
node tools/qa/pq/fenster.mjs
$env:TEMPO='12'
node tools/qa/pq/kampf.mjs
node tools/qa/pq/kampf.mjs --nachpruefen
node tools/qa/pq/szenen.mjs
$env:PQ_VORLADEN='1'
node --import ./tools/qa/pq/bot-log.mjs tools/durchspiel/browser.mjs --bis kapitel3_done 'http://127.0.0.1:4287/?sw=aus'
# Ausgaben in durchspiel-ergebnis/ sichern und mit --en wiederholen.
node tools/qa/pq/hud.mjs 3861ca11
node tools/qa/pq/nachladen.mjs 3861ca11
node tools/qa/pq/kanal.mjs 3861ca11
python tools/qa/pq/png.py 3861ca11
~~~

`URL` ändert die Vorschauadresse für die PQ-Sonden. `karten.mjs --weiter` holt offene Wege nach, `--direkt` verzichtet auf Service Worker und Vorladen, `--nur ebba,docks --ziel datei.json` grenzt Nachprüfungen ein. Auch protokollierte Warnungen setzen den Exitcode. `PQ_BILDER` bestimmt den lokalen Ordner für Überlaufkandidaten. `log.mjs` zeichnet Diagnosen auf, `buehne.mjs` startet Kampf und Kernszenen. `bot-log.mjs` ergänzt den unveränderten Bot um `diagnose.json`. Für Kaltstart `PQ_VORLADEN` weglassen. `png.py` benötigt Pillow und vergleicht den Arbeitsbaum mit dem Basiscommit.

~~~powershell
$env:PQ_TIMEOUT='540000'
node --import ./tools/qa/pq/headless.mjs tools/leistung/desktop_schwach.mjs --ausgabe ../pq-desktop
node --import ./tools/qa/pq/headless.mjs tools/dauerlauf/dauerlauf.mjs --minuten 30
$env:PROF='1'
node --import ./tools/qa/pq/headless.mjs tools/qa/pq/profil.mjs
$env:ONLY='calderwick'
node --import ./tools/qa/pq/headless.mjs tools/leistung/messen.mjs http://127.0.0.1:4287/ PQ 4
$env:ONLY='desktop,handy'
$env:PQ_CANVAS='1'
node --import ./tools/qa/pq/headless.mjs tools/ladezeit/interaktion.mjs PQ
~~~

Der komplette Chromium-Kanal ließ sich hier nicht starten (`spawn UNKNOWN`). `headless.mjs` nutzt die installierte Headless Shell und verlängert mit `PQ_TIMEOUT` Wartegrenzen in Millisekunden. Messfenster und feste Bot-Fristen bleiben gleich. `PQ_CANVAS` nur für die Ladezeitmessung setzen. `profil.mjs` ergänzt die ab K4 angelegte Auswahl von `messen.mjs` um drei Karten von K1–K3. `DIST` bezeichnet bei getrenntem Vergleich den passenden Build-Ordner.
