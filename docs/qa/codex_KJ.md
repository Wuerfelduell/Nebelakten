# KJ – Leistungsbericht Kapitel 1–7

## Die 10 langsamsten Messstellen

Sortiert nach mittlerer Bildrate bei 4× CPU-Drosselung. Die Ursachen sind Hypothesen aus einem kurzen JS-Profil nach der jeweiligen 30-s-Messung. Die Source Maps liefern die Position der Funktion.

| Rang | Kapitel und Messstelle | FPS 1× / 4× | Kartenwechsel ms 1× / 4× | Ursachenvermutung | Vorschlag |
| --- | --- | --- | --- | --- | --- |
| 1 | K2 · Güterbahnhof Wexmoor (`wx_bahnhof`) | 31,9 / 12,7 | 3026 / 5879 | `src/world/WorldScene.js:356` (update, 32,1 ms eigene Stichprobenzeit) und `src/core/Kopfgeldjaeger.js:16` (kgjBeyonderSiege, 30,2 ms). Wiederholte Siegabfragen für Kopfgeldjäger könnten den Welt-Update verteuern. | Aufrufzahl je Frame prüfen. Bei konstanten Ergebnissen den Zähler erst nach Änderungen am Kampfstand neu berechnen. |
| 2 | K4 · Das Nietenviertel (`o3_eisen`) | 36,3 / 12,8 | 3051 / 6223 | `src/world/WorldScene.js:356` (update, 40,0 ms) und `src/core/Pathways.js:474` (passive, 11,1 ms eigene Stichprobenzeit). Die Abfrage passiver Pfadeffekte könnte bei gleichbleibender Sequenz wiederholt Arbeit verursachen. | Aufrufe und Rückgabewerte über mehrere aufeinanderfolgende Frames prüfen. Bei bestätigter Wiederholung die Auswertung an Änderungen von Pfad oder Sequenz binden. |
| 3 | K3 · Endbahnhof (`ds_endbahnhof`) | 30,9 / 13,3 | 3249 / 5284 | `src/world/WorldScene.js:356` (update, 43,4 ms eigene Stichprobenzeit). Zusätzlich `src/world/DunscarPassanten.js:359` (update). Figurenbewegung und das Synchronisieren sichtbarer Figuren könnten einen Teil der Frame-Zeit belegen. | Pro Karte die Zahl aktiver Figuren und die Zeit ihrer Updates erfassen. Bei bestätigten Kosten entfernte Figuren seltener aktualisieren. |
| 4 | K4 · Quittungsmarkt + Dunkelglasviertel (`split`) | 26,3 / 13,4 | 3092 / 6202 | `src/core/Party.js:140` (withPlayer, zusammen 37,4 ms eigene Stichprobenzeit auf drei Aufrufpfaden) und `src/world/WorldScene.js:356` (update, 12,2 ms). Spielerwechsel im Zustand und zwei aktive Weltszenen könnten den Aufwand pro Frame erhöhen. | Aufrufzahl und CPU-Zeit von withPlayer pro Hälfte erfassen. Den Szenenaufwand mit dem Einzelkartenlauf am Quittungsmarkt vergleichen. |
| 5 | K4 · Das Stillviertel (`o3_sq_uhr`) | 33,8 / 13,7 | 2750 / 6082 | `src/world/WorldScene.js:356` (update, 23,3 ms) und `src/core/Culling.js:20` (willRender, 14,1 ms eigene Stichprobenzeit). Wiederholte Sichtbarkeitsprüfungen könnten bei ruhender Kamera Zeit kosten. | Zahl der Sichtbarkeitsprüfungen pro Frame erfassen und prüfen, ob unveränderte Ergebnisse zwischen Kamerabewegungen wiederverwendbar sind. |
| 6 | K1 · Pestgassen (Quarantäne) (`pestgassen`) | 29,8 / 14,3 | 2878 / 9406 | `src/ui/Ui.js:492` (setPrompt, 7,5 ms eigene Stichprobenzeit). Häufige Aktualisierungen der Oberfläche könnten den Hauptthread belasten. | Im Chromium-Trace Style, Layout und Updates korrelieren. DOM-Änderungen an tatsächlich geänderte Werte binden. |
| 7 | K3 · Klopfbruch (`ds_klopfbruch`) | 36,0 / 14,7 | 2508 / 6214 | `src/world/WorldScene.js:356` (update, 7,1 ms eigene Stichprobenzeit). Zusätzlich `src/world/WetterBoden.js:205` (update). Beleuchtung oder animierte Wettereffekte könnten pro Frame zusätzliche Aktualisierungen auslösen. | Die Effekt-Pässe einzeln messen. Bei bestätigten Kosten sichtbare Effekte begrenzen oder seltener aktualisieren. |
| 8 | K4 · Das Garnviertel (`o3_faden`) | 35,3 / 14,9 | 2794 / 5579 | `src/world/Lighting.js:66` (update, 25,5 ms eigene Stichprobenzeit). Die Beleuchtung könnte bei ruhender Spielfigur weiter pro Frame aktualisiert werden. | Zahl und Kosten der Beleuchtungsaktualisierungen im Trace erfassen. Statische Lichter bei bestätigtem Aufwand seltener aktualisieren. |
| 9 | K3 · Rufschlucht (`ds_rufschlucht`) | 33,7 / 15,2 | 2726 / 5806 | `src/world/WorldScene.js:356` (update, 26,7 ms) und `src/ui/Ui.js:492` (setPrompt, 22,5 ms eigene Stichprobenzeit). Häufige Prompt-Aktualisierungen könnten die Frame-Zeit erhöhen. | Prompt-Aufrufe und Änderungen am angezeigten Text vergleichen. DOM-Änderungen an tatsächlich geänderte Inhalte binden. |
| 10 | K3 · Arbeiterbogen (`ds_arbeiterbogen`) | 29,7 / 15,3 | 2977 / 6713 | `src/core/Artifacts.js:102` (artifactEffects, 36,8 ms eigene Stichprobenzeit). Wiederholtes Ermitteln aktiver Artefakte und ihrer Effekte könnte die Hauptthread-Zeit erhöhen. | Artefakteffekte nach Spieler und Ausrüstung zwischenspeichern, sobald der Trace wiederholte identische Abfragen bestätigt. |

## Messumfang und Aufbau

**Messstand.** 364 gültige Messfenster für 174 Karten, sieben Kämpfe und einen Koop-Splitscreen auf `73e970554e1e506733439e0fd14cd027a578650d`. Die Kartenauswahl folgt den Stadtgruppen des Testmodus. Die erste Himmelsstadt-Karte gehört als Schauplatz des K4-Starling-Kampfs zu Kapitel 4. Die zweite wird bei Kapitel 6 geführt. Der Koop-Lauf wechselt mit Spieler 1 zum Quittungsmarkt und lässt Spieler 2 das Dunkelglasviertel betreten. Beide Kameras werden vor der Messung geprüft.

- **Umgebung.** Chromium 156.0.8078.79, headless, 1280 × 720, DPR 1. Cloud-Linux auf AMD EPYC 9V74 mit einer CPU-Quote von vier logischen Kernen. WebGL über ANGLE/Vulkan SwiftShader.
- **Kartenwechsel.** Ab `travelTo` bis zum ersten Phaser-`postrender` mit Zielkarte und abgeschlossener Kamerablende. Start im Revier. Für den Wechsel ins Revier beginnt der Lauf in Ashgrove. Der Messlauf überspringt Story-Zwischenszenen. Der Browserkontext verwendet seinen HTTP-Cache innerhalb einer Messreihe. Für die Fortsetzung ab Briarholt wurde ein neuer Kontext gestartet. Warme Varianten laden mit den in der Karte definierten `warm_if`-Flags.
- **Bildrate und Heap.** `requestAnimationFrame` zählt Frames für mindestens 30 s. P95 ist die 95. Perzentil der Frame-Abstände. Der verwendete JS-Heap über `Runtime.getHeapUsage` wird vor dem Kartenwechsel sowie unmittelbar vor und nach dem Zeitfenster genommen, ohne erzwungenen Garbage Collector. Die Texturzahl stammt am Ende aus dem gemeinsamen Phaser-TextureManager.
- **Vergleich.** Für jeden Lauf wird die Seite neu geladen. CDP setzt direkt vor dem Wechsel 1× bzw. 4×. Die Szenen werden mit ruhenden Spielfiguren bzw. im offenen, rundenbasierten Kampf gemessen. Die Kampfmessung läuft am Spielerzug ohne Angriffe. Der Testmodus bietet den K7-Kampf gegen Ismay Harrow ohne festen Ort an. Die Messung startet ihn im Registerkeller in Varrowmouth. Die Werte hängen vom Software-Renderer ab. Heap-Werte enthalten den JS-Speicher des Renderers und schwanken mit dem Garbage Collector. Texturschlüssel geben eine Anzahl an.
- **Profil.** Nach dem Messfenster werden 1,5 s CDP-CPU-Profil ausgewertet. Das sind Stichproben des JS-Hauptthreads. Für GPU-Kosten, Speicherlecks und die Ursache einzelner langsamer Kartenwechsel sind diese Stichproben allein zu schmal.

## Karten je Stadtgruppe

Werte jeweils 1× / 4×. Heap in MiB vor Kartenwechsel → vor Messfenster → nach Messfenster. Ladezeit und P95 in Millisekunden. `—` kennzeichnet einen fehlenden Messwert.

**Median über die erfassten Einzelkarten.** 41,1 / 22,8 FPS und 2601 / 5418 ms Ladezeit. Der Wechsel in die Pestgassen dauerte bei 4× mit 9406 ms am längsten.

### Kapitel 1 · Kettlegate

| Karte | FPS | P95 ms | Ladezeit ms | JS-Heap MiB | Texturen |
| --- | --- | --- | --- | --- | --- |
| Altmarkt (`altmarkt`) | 39,2 / 18,5 | 33,4 / 100,0 | 2316 / 6224 | 125,2 → 142,4 → 155,2 / 215,9 → 222,4 → 132,9 | 4972 / 4973 |
| Ankerhof (`ankerhof`) | 33,7 / 20,5 | 50,0 / 83,3 | 2691 / 5464 | 137,8 → 123,8 → 76,1 / 136,7 → 123,9 → 75,6 | 4971 / 4971 |
| Ashgrove Lane (`ashgrove`) | 33,4 / 18,1 | 50,0 / 100,0 | 3405 / 6117 | 108,3 → 135,3 → 136,5 / 187,0 → 212,0 → 82,0 | 4970 / 4970 |
| Atelier Whitlock am Altmarkt (`atelier`) | 43,7 / 21,6 | 33,4 / 66,7 | 2551 / 5172 | 136,6 → 136,6 → 75,6 / 136,4 → 136,5 → 76,1 | 4950 / 4950 |
| Ballsaal der Villa Ashcombe (`ballsaal`) | 35,0 / 17,6 | 33,4 / 83,4 | 2653 / 5185 | 136,9 → 138,0 → 125,2 / 185,4 → 186,5 → 75,5 | 4950 / 4950 |
| Bestattungen Quint (`bestatter`) | 45,7 / 27,0 | 33,4 / 66,7 | 2254 / 4938 | 185,1 → 184,1 → 76,6 / 137,0 → 136,6 → 125,1 | 4950 / 4950 |
| Dein Büro (`buero`) | 48,6 / 28,3 | 33,4 / 66,6 | 2188 / 5419 | 169,7 → 186,6 → 76,0 / 136,5 → 136,3 → 74,9 | 4950 / 4950 |
| Krypta unter St. Ebba (`crypt`) | 44,8 / 25,9 | 33,4 / 66,7 | 2448 / 4136 | 119,7 → 135,9 → 75,4 / 136,2 → 137,0 → 75,4 | 4950 / 4950 |
| Kanalhafen (`docks`) | 34,9 / 17,5 | 33,5 / 83,4 | 2498 / 5846 | 119,2 → 126,0 → 125,9 / 170,3 → 177,0 → 77,2 | 4973 / 4971 |
| Ruine von St. Ebba (`ebba`) | 34,0 / 17,4 | 50,0 / 83,3 | 2644 / 5165 | 126,9 → 130,7 → 131,4 / 191,2 → 177,9 → 74,9 | 4958 / 4958 |
| Alte Gaskanäle (`gaskanaele`) | 38,0 / 21,3 | 50,0 / 83,3 | 2408 / 5748 | 119,9 → 122,8 → 75,5 / 137,0 → 137,9 → 74,9 | 4958 / 4958 |
| Glockengießerei Brannock (`giesserei`) | 41,8 / 19,7 | 33,4 / 83,4 | 2146 / 5049 | 184,5 → 185,3 → 175,1 / 234,3 → 235,1 → 126,1 | 4950 / 4950 |
| Hafenmeisterei (`hafenmeisterei`) | 47,8 / 27,2 | 33,4 / 66,7 | 2055 / 5328 | 185,2 → 184,0 → 76,6 / 120,9 → 137,9 → 74,9 | 4950 / 4950 |
| Haus Morrow (`haus_morrow`) | 47,5 / 27,7 | 33,4 / 66,7 | 2272 / 4594 | 121,1 → 137,8 → 93,2 / 135,8 → 136,3 → 76,2 | 4950 / 4950 |
| Haus Vey in Ashgrove (`haus_vey`) | 41,6 / 26,3 | 33,4 / 66,6 | 2335 / 4720 | 186,7 → 186,2 → 76,3 / 119,4 → 137,4 → 124,9 | 4950 / 4950 |
| Katakomben unter St. Ebba (`katakomben`) | 36,0 / 18,6 | 33,5 / 83,4 | 2564 / 5658 | 133,9 → 139,6 → 141,7 / 205,5 → 214,5 → 188,3 | 4953 / 4955 |
| Kontor Thorne am Altmarkt (`kontor_thorne`) | 42,5 / 23,8 | 33,4 / 66,7 | 2449 / 4419 | 185,1 → 185,7 → 124,9 / 185,6 → 186,4 → 77,1 | 4950 / 4950 |
| Kraterwald (`kraterwald`) | 33,6 / 20,5 | 50,0 / 83,4 | 2627 / 5667 | 148,1 → 150,0 → 82,6 / 71,1 → 84,2 → 76,8 | 4964 / 4961 |
| Schwarzwasser-Marsch (`marsch`) | 36,0 / 21,1 | 49,9 / 83,3 | 3049 / 5638 | 141,9 → 136,3 → 91,2 / 70,7 → 83,0 → 90,3 | 4961 / 4961 |
| Verlassene Mietwohnung (`mietskaserne`) | 49,0 / 29,2 | 33,4 / 66,6 | 2089 / 4645 | 135,7 → 134,9 → 75,8 / 136,8 → 137,0 → 76,8 | 4950 / 4950 |
| Nachtmarkt unter der Krähenbrücke (`nachtmarkt`) | 29,9 / 15,6 | 50,0 / 116,7 | 2538 / 5912 | 237,2 → 226,4 → 176,3 / 137,7 → 126,0 → 76,5 | 4958 / 4958 |
| Nordtor-Viertel (`nordtor`) | 30,4 / 20,8 | 50,0 / 83,3 | 2484 / 6038 | 136,6 → 132,5 → 78,8 / 138,1 → 135,4 → 148,7 | 4971 / 4971 |
| Nebelseite: Altmarkt (`ns_altmarkt`) | 42,9 / 23,6 | 33,4 / 66,7 | 2212 / 5376 | 168,3 → 173,2 → 126,4 / 186,5 → 173,9 → 125,7 | 4959 / 4959 |
| Nebelseite: Katakomben unter St. Ebba (`ns_katakomben`) | 43,3 / 22,5 | 33,4 / 83,3 | 2272 / 5486 | 170,4 → 173,8 → 78,6 / 138,6 → 125,5 → 77,7 | 4951 / 4951 |
| Nebelseite: Sternwarte am Krater (`ns_sternwarte`) | 47,5 / 25,6 | 33,4 / 66,7 | 2129 / 4680 | 185,7 → 184,5 → 76,0 / 137,0 → 137,3 → 125,9 | 4951 / 4951 |
| Pestgassen (Quarantäne) (`pestgassen`) | 29,8 / 14,3 | 50,0 / 100,0 | 2878 / 9406 | 231,2 → 245,4 → 248,1 / 87,4 → 83,9 → 96,5 | 4960 / 4962 |
| Pfandhaus Crane (`pfandhaus`) | 51,7 / 26,9 | 33,4 / 66,7 | 2303 / 4816 | 135,1 → 130,7 → 126,9 / 187,0 → 186,3 → 125,1 | 4950 / 4950 |
| Resonanzkammer unter der Gießerei (`resonanzkammer`) | 41,2 / 23,4 | 33,4 / 66,7 | 2195 / 4930 | 136,6 → 136,6 → 76,4 / 136,0 → 136,2 → 76,9 | 4950 / 4950 |
| Polizeirevier Kettlegate (`revier`) | 48,1 / 22,3 | 33,4 / 83,3 | 1089 / 2488 | 128,3 → 141,2 → 145,5 / 202,7 → 217,6 → 82,8 | 4970 / 4970 |
| Revier, hinterer Flügel (`revier_fluegel`) | 54,4 / 30,5 | 33,3 / 66,6 | 2078 / 4890 | 136,4 → 136,1 → 76,2 / 137,0 → 137,3 → 125,2 | 4950 / 4950 |
| Rostkapelle (`rostkapelle`) | 40,9 / 24,7 | 33,4 / 66,7 | 2076 / 5081 | 136,5 → 135,9 → 75,8 / 120,7 → 138,4 → 75,8 | 4950 / 4950 |
| Schlachthof am Nordtor (`schlachthof`) | 44,1 / 22,3 | 33,4 / 83,3 | 2517 / 5207 | 135,3 → 135,3 → 124,9 / 185,2 → 185,4 → 173,5 | 4950 / 4950 |
| Putzmacherei Grau (`schleierhaus`) | 43,8 / 25,6 | 33,4 / 66,7 | 2337 / 4339 | 136,5 → 137,4 → 75,2 / 136,5 → 137,3 → 124,0 | 4950 / 4950 |
| Spiegelkabinett am Nordtor (`spiegelkabinett`) | 39,3 / 23,8 | 33,4 / 66,7 | 3194 / 5378 | 136,6 → 136,9 → 76,8 / 119,8 → 137,3 → 124,3 | 4950 / 4950 |
| Sternwarte am Krater (`sternwarte`) | 41,4 / 16,3 | 33,4 / 116,7 | 2720 / 5324 | 234,8 → 234,1 → 244,9 / 300,4 → 317,3 → 81,4 | 4950 / 4950 |
| Zum Ertrunkenen Mond (`tavern`) | 38,6 / 23,6 | 33,4 / 66,7 | 2269 / 5748 | 192,8 → 192,9 → 126,6 / 187,5 → 187,1 → 176,4 | 4962 / 4962 |
| Lumen-Theater (`theater`) | 41,1 / 24,1 | 49,9 / 66,7 | 2174 / 5412 | 208,4 → 226,1 → 82,0 / 143,0 → 143,7 → 74,8 | 4950 / 4950 |
| Keller unter St. Brigid (`traumkeller`) | 36,3 / 22,4 | 49,9 / 83,3 | 2357 / 5461 | 135,9 → 135,8 → 76,7 / 137,1 → 136,9 → 86,5 | 4950 / 4950 |
| Hinterzimmer des Kreidezirkels (`treffen_kreide`) | 49,8 / 26,1 | 33,4 / 66,7 | 2072 / 5001 | 136,1 → 136,1 → 76,6 / 137,4 → 137,1 → 75,7 | 4950 / 4950 |
| Kohlenschuppen der Rußgesellschaft (`treffen_russ`) | 47,8 / 28,5 | 33,4 / 66,7 | 2171 / 5032 | 136,0 → 135,8 → 76,6 / 136,7 → 137,7 → 124,9 | 4950 / 4950 |
| Gewölbe der Stillen Waage (`treffen_waage`) | 48,4 / 24,9 | 33,4 / 66,7 | 2187 / 4944 | 136,1 → 136,7 → 76,0 / 137,7 → 138,2 → 75,9 | 4951 / 4950 |
| Uhrturm am Nordtor (`uhrturm`) | 43,0 / 21,2 | 33,4 / 83,4 | 2230 / 5560 | 120,0 → 137,0 → 74,7 / 136,1 → 136,7 → 75,4 | 4950 / 4950 |
| Waisenhaus St. Brigid (`waisenhaus`) | 44,5 / 24,4 | 33,4 / 66,7 | 2162 / 4795 | 136,9 → 137,3 → 77,1 / 136,3 → 137,0 → 76,5 | 4950 / 4950 |
| Lagerhaus 7 (`warehouse`) | 50,2 / 21,7 | 33,4 / 66,8 | 2455 / 5178 | 137,9 → 136,9 → 154,0 / 205,0 → 221,9 → 81,4 | 4950 / 4950 |

### Kapitel 2 · Wexmoor

| Karte | FPS | P95 ms | Ladezeit ms | JS-Heap MiB | Texturen |
| --- | --- | --- | --- | --- | --- |
| Dein Haus in Wexmoor (`haus_wexmoor`) | 53,6 / 29,0 | 16,8 / 66,7 | 2410 / 5813 | 197,2 → 186,0 → 75,4 / 136,2 → 134,2 → 76,6 | 4950 / 4950 |
| Nebelseite: Der Floßfriedhof (`ns_flossfriedhof`) | 45,7 / 20,0 | 33,4 / 83,3 | 2485 / 4971 | 188,4 → 188,2 → 189,0 / 257,2 → 261,0 → 134,1 | 4959 / 4959 |
| Nebelseite: Salzmarkt (`ns_salzmarkt`) | 35,7 / 18,2 | 49,9 / 100,1 | 2619 / 5768 | 187,7 → 186,8 → 126,8 / 189,0 → 188,6 → 127,3 | 4959 / 4959 |
| Nebelseite: Die Torfbrüche (`ns_torfbrueche`) | 43,4 / 19,8 | 33,4 / 83,4 | 3044 / 5068 | 193,8 → 184,7 → 206,8 / 264,8 → 282,2 → 136,9 | 4959 / 4959 |
| Keller der Lichtlosen (`treffen_lichtlose`) | 49,8 / 25,6 | 33,4 / 66,7 | 2322 / 4682 | 136,6 → 125,5 → 77,1 / 136,8 → 134,6 → 75,2 | 4950 / 4950 |
| Der trockene Namensschrein (`treffen_namensgilde`) | 45,8 / 28,7 | 33,4 / 66,7 | 2685 / 5190 | 184,9 → 174,1 → 75,2 / 136,3 → 134,3 → 124,5 | 4950 / 4950 |
| Salzspeicher der Salzbrüder (`treffen_salz`) | 50,3 / 28,7 | 33,4 / 66,7 | 2552 / 5108 | 119,3 → 124,6 → 75,4 / 136,4 → 134,2 → 124,1 | 4950 / 4950 |
| Akademie der Sternkunde (`wx_akademie`) | 52,2 / 24,2 | 33,4 / 66,7 | 2441 / 4760 | 187,2 → 184,7 → 127,0 / 170,3 → 186,0 → 127,9 | 4950 / 4950 |
| Die Versunkene Altstadt (`wx_altstadt`) | 38,9 / 22,3 | 33,4 / 66,7 | 2381 / 6283 | 136,6 → 130,9 → 126,5 / 186,2 → 177,9 → 185,2 | 4968 / 4965 |
| Güterbahnhof Wexmoor (`wx_bahnhof`) | 31,9 / 12,7 | 50,0 / 133,3 | 3026 / 5879 | 184,0 → 174,9 → 201,6 / 253,9 → 252,4 → 82,1 | 4971 / 4972 |
| Bojenhafen (`wx_bojenhafen`) | 34,6 / 15,4 | 50,0 / 100,0 | 2822 / 5726 | 136,6 → 128,0 → 136,3 / 205,1 → 209,0 → 159,3 | 4972 / 4972 |
| Der Floßfriedhof (`wx_flossfriedhof`) | 28,6 / 17,9 | 50,1 / 83,4 | 2915 / 5739 | 265,4 → 262,2 → 132,6 / 192,7 → 181,4 → 98,0 | 4959 / 4959 |
| Zur Ertrunkenen Glocke (`wx_glocke`) | 52,9 / 35,0 | 33,3 / 50,1 | 2820 / 5052 | 138,3 → 78,3 → 89,6 / 136,6 → 134,9 → 75,5 | 4962 / 4962 |
| Dein Unterschlupf (`wx_kahn`) | 48,0 / 29,8 | 33,4 / 66,6 | 2615 / 4945 | 191,9 → 180,3 → 76,4 / 137,3 → 134,7 → 75,7 | 4950 / 4950 |
| Der Leuchtturm (`wx_leuchtturm`) | 40,7 / 23,8 | 33,4 / 66,8 | 2699 / 5624 | 136,1 → 129,4 → 99,4 / 121,1 → 129,5 → 141,2 | 4957 / 4955 |
| Das Lichtamt (`wx_lichtamt`) | 41,1 / 19,9 | 33,4 / 83,3 | 2593 / 5305 | 121,6 → 127,2 → 127,9 / 187,8 → 187,4 → 126,6 | 4953 / 4953 |
| Haus von Mr. Lucent (`wx_lucent`) | 55,4 / 33,2 | 16,8 / 66,6 | 2452 / 4859 | 171,4 → 177,0 → 75,7 / 137,0 → 134,0 → 89,4 | 4950 / 4950 |
| Oberstadt (`wx_oberstadt`) | 27,3 / 16,6 | 50,1 / 99,9 | 2729 / 6421 | 187,9 → 181,7 → 82,1 / 127,2 → 133,8 → 76,8 | 4974 / 4974 |
| Altes Pfahldorf (`wx_pfahldorf`) | 35,9 / 21,6 | 50,0 / 83,3 | 2679 / 5489 | 136,5 → 128,0 → 76,5 / 137,4 → 125,8 → 126,9 | 4971 / 4972 |
| Salzmarkt (`wx_salzmarkt`) | 29,7 / 17,3 | 50,0 / 100,0 | 2946 / 5861 | 141,6 → 135,5 → 131,9 / 86,1 → 78,3 → 76,7 | 4973 / 4974 |
| Das Salzwatt (`wx_salzwatt`) | 29,7 / 20,0 | 50,1 / 83,4 | 2990 / 5533 | 186,3 → 120,0 → 154,6 / 187,1 → 183,3 → 200,5 | 4962 / 4965 |
| Die Torfbrüche (`wx_torfbrueche`) | 38,7 / 24,5 | 33,5 / 66,7 | 2656 / 5942 | 170,5 → 178,2 → 78,5 / 138,8 → 128,2 → 128,6 | 4962 / 4961 |
| Torfstich am Moorrand (`wx_torfstich`) | 41,1 / 19,9 | 33,4 / 83,4 | 3034 / 5651 | 142,5 → 131,0 → 142,8 / 210,2 → 210,5 → 131,7 | 4959 / 4959 |
| Das Vergessmoor (`wx_vergessmoor`) | 33,8 / 16,2 | 50,0 / 100,0 | 2863 / 5534 | 148,7 → 162,4 → 159,6 / 219,0 → 220,1 → 83,7 | 4964 / 4963 |
| Wachhaus Oberstadt (`wx_wachhaus`) | 47,9 / 29,2 | 33,4 / 66,6 | 2368 / 5420 | 127,0 → 132,2 → 76,2 / 135,3 → 133,7 → 75,1 | 4952 / 4952 |
| Wachhaus, Zelle 3 (`wx_zelle`) | 55,0 / 33,1 | 33,3 / 66,6 | 2402 / 4844 | 120,1 → 124,2 → 75,2 / 136,2 → 132,8 → 75,2 | 4950 / 4950 |

### Kapitel 3 · Dunscar

| Karte | FPS | P95 ms | Ladezeit ms | JS-Heap MiB | Texturen |
| --- | --- | --- | --- | --- | --- |
| Kalkapotheke (`ds_apotheke`) | 56,9 / 31,4 | 16,8 / 50,1 | 2536 / 5023 | 136,0 → 123,6 → 76,5 / 137,5 → 135,4 → 76,4 | 4951 / 4951 |
| Arbeiterbogen (`ds_arbeiterbogen`) | 29,7 / 15,3 | 50,0 / 100,0 | 2977 / 6713 | 201,7 → 225,8 → 222,7 / 281,3 → 186,3 → 202,6 | 4979 / 4980 |
| Bruchstufen (`ds_bruchstufen`) | 30,4 / 16,2 | 50,0 / 83,4 | 2930 / 5658 | 191,1 → 197,1 → 189,5 / 242,9 → 244,9 → 190,0 | 4979 / 4980 |
| Endbahnhof (`ds_endbahnhof`) | 30,9 / 13,3 | 50,0 / 116,7 | 3249 / 5284 | 169,7 → 177,5 → 200,9 / 254,6 → 254,3 → 83,0 | 4976 / 4976 |
| Gasthaus „Zum Prellbock“ (`ds_gasthaus`) | 48,1 / 32,2 | 33,4 / 50,1 | 2650 / 5477 | 265,0 → 282,3 → 81,7 / 142,0 → 140,9 → 75,3 | 4966 / 4966 |
| Kalkmarkt (`ds_kalkmarkt`) | 31,4 / 15,4 | 50,0 / 116,6 | 3191 / 5684 | 254,0 → 248,0 → 259,3 / 319,1 → 343,3 → 195,2 | 4981 / 4981 |
| Klopfbruch (`ds_klopfbruch`) | 36,0 / 14,7 | 49,9 / 133,4 | 2508 / 6214 | 314,6 → 319,3 → 325,0 / 391,4 → 406,0 → 140,2 | 4961 / 4962 |
| Letzter Bahnsteig (`ds_letzter_bahnsteig`) | 32,2 / 16,9 | 50,0 / 100,0 | 2805 / 5453 | 142,8 → 135,6 → 171,2 / 211,6 → 218,6 → 143,0 | 4973 / 4973 |
| Altes Lohnbüro (`ds_lohnbuero`) | 53,5 / 30,8 | 33,3 / 50,1 | 2217 / 4714 | 168,9 → 174,0 → 75,4 / 136,6 → 137,2 → 75,2 | 4950 / 4950 |
| Nachtzug: Führerstand (`ds_nachtzug_lok`) | 52,5 / 33,6 | 33,3 / 50,1 | 2622 / 4808 | 169,4 → 174,1 → 75,8 / 120,7 → 136,7 → 136,7 | 4950 / 4950 |
| Nachtzug: Personenwagen (`ds_nachtzug_wagen`) | 54,2 / 35,3 | 33,3 / 50,0 | 2545 / 4489 | 135,9 → 123,9 → 76,2 / 137,3 → 135,2 → 124,4 | 4950 / 4950 |
| Klangprüfhaus (`ds_pruefhaus`) | 52,4 / 33,6 | 33,3 / 50,1 | 2465 / 4780 | 120,0 → 125,2 → 74,3 / 135,5 → 133,1 → 75,6 | 4950 / 4950 |
| Rangierwüste (`ds_rangierwueste`) | 33,1 / 17,5 | 50,0 / 83,4 | 2715 / 5377 | 204,3 → 223,5 → 238,9 / 239,7 → 247,9 → 253,8 | 4962 / 4962 |
| Rufschlucht (`ds_rufschlucht`) | 33,7 / 15,2 | 50,0 / 133,3 | 2726 / 5806 | 199,0 → 193,4 → 199,2 / 272,7 → 280,7 → 83,4 | 4962 / 4963 |
| Runddepot (`ds_runddepot`) | 50,2 / 29,0 | 33,4 / 66,6 | 2792 / 5313 | 136,1 → 125,8 → 125,8 / 186,4 → 185,8 → 75,4 | 4958 / 4958 |
| Schlackengrube (`ds_schlackengrube`) | 30,3 / 18,9 | 50,0 / 83,4 | 2901 / 7102 | 343,4 → 351,1 → 140,0 / 198,4 → 194,6 → 211,6 | 4971 / 4970 |
| Schwellenring (`ds_schwellenring`) | 27,6 / 16,7 | 50,1 / 83,4 | 3010 / 5253 | 142,6 → 133,5 → 96,7 / 134,6 → 131,9 → 145,0 | 4980 / 4980 |
| Signalhang (`ds_signalhang`) | 28,2 / 16,8 | 50,0 / 100,0 | 3097 / 5579 | 249,5 → 246,1 → 268,3 / 318,1 → 318,0 → 252,4 | 4981 / 4982 |
| Pfiffs Speisewagen (`ds_speisewagen`) | 46,5 / 25,6 | 33,4 / 66,7 | 2217 / 5841 | 304,4 → 302,9 → 80,0 / 140,9 → 139,2 → 128,1 | 4954 / 4954 |
| Zur letzten Schicht (`ds_teesaal`) | 54,5 / 34,3 | 33,3 / 50,0 | 2507 / 5021 | 136,9 → 125,0 → 74,9 / 135,9 → 134,0 → 125,1 | 4962 / 4962 |
| Unterschicht (`ds_unterschicht`) | 35,5 / 20,7 | 49,9 / 83,3 | 2709 / 6172 | 198,9 → 197,7 → 216,1 / 270,9 → 277,1 → 283,7 | 4962 / 4962 |
| Dein Haus in Dunscar (`haus_dunscar`) | 53,5 / 30,5 | 33,3 / 66,6 | 2487 / 5838 | 185,6 → 174,4 → 76,4 / 136,2 → 134,1 → 123,8 | 4950 / 4950 |
| Nebelseite: Endbahnhof (`ns_bahnhof`) | 43,4 / 22,2 | 33,4 / 83,3 | 2494 / 5441 | 135,7 → 135,9 → 77,0 / 120,0 → 138,2 → 74,7 | 4959 / 4959 |
| Nebelseite: Schwellenring (`ns_schwellenring`) | 42,1 / 23,1 | 33,4 / 66,7 | 2983 / 5266 | 135,9 → 126,9 → 76,8 / 136,8 → 137,2 → 76,2 | 4959 / 4959 |
| Nebelseite: Pfiffs Speisewagen (`ns_speisewagen`) | 46,8 / 29,0 | 33,4 / 66,6 | 2595 / 4819 | 136,7 → 134,6 → 76,1 / 136,5 → 134,1 → 153,9 | 4951 / 4951 |
| Rußgesellschaft im Kalten Ofen (`treffen_kalkofen`) | 41,5 / 25,2 | 33,4 / 66,7 | 2740 / 5021 | 120,3 → 125,6 → 75,8 / 136,2 → 135,2 → 76,3 | 4950 / 4950 |
| Salzbrüder im alten Streusalzspeicher (`treffen_salzds`) | 46,3 / 21,9 | 33,4 / 83,4 | 2973 / 5964 | 119,9 → 125,8 → 125,2 / 170,7 → 185,9 → 124,5 | 4950 / 4950 |
| Stille Waage unter dem Runddepot (`treffen_schichtbund`) | 40,2 / 21,5 | 33,4 / 83,3 | 2636 / 5146 | 120,4 → 123,4 → 76,0 / 137,0 → 135,8 → 75,5 | 4950 / 4951 |
| Kreidezirkel im Stummen Stellwerk (`treffen_stellwerk`) | 42,8 / 19,8 | 33,4 / 83,3 | 2429 / 5588 | 137,3 → 137,1 → 125,2 / 185,2 → 183,7 → 75,8 | 4950 / 4950 |

### Kapitel 4 · Calderwick und erste Himmelsstadt-Karte

| Karte | FPS | P95 ms | Ladezeit ms | JS-Heap MiB | Texturen |
| --- | --- | --- | --- | --- | --- |
| Alte Setzerei (`cw_alte_setzerei`) | 43,9 / 24,9 | 33,4 / 66,7 | 2841 / 5411 | 70,5 → 77,8 → 86,8 / 84,2 → 82,5 → 83,2 | 4953 / 4951 |
| Archivsaal (`cw_archivsaal`) | 44,3 / 24,1 | 33,4 / 66,7 | 2484 / 5398 | 137,2 → 126,1 → 124,8 / 185,2 → 183,4 → 124,2 | 4950 / 4950 |
| Klammers Buchbinderei (`cw_buchbinderei`) | 44,1 / 24,9 | 33,4 / 66,7 | 2591 / 5026 | 193,2 → 190,5 → 131,4 / 191,9 → 189,7 → 124,4 | 4950 / 4950 |
| Druckkammer (`cw_druckkammer`) | 44,1 / 26,2 | 33,4 / 66,7 | 2659 / 4862 | 135,8 → 123,8 → 75,4 / 136,4 → 134,5 → 88,3 | 4950 / 4950 |
| Gepäckhalle (`cw_gepaeckhalle`) | 45,0 / 23,6 | 33,4 / 83,3 | 2604 / 4724 | 185,5 → 184,4 → 125,3 / 186,0 → 184,4 → 125,0 | 4950 / 4950 |
| Gleisfuß (`cw_gleisfuss`) | 36,8 / 21,9 | 33,4 / 83,3 | 2736 / 5601 | 168,1 → 178,7 → 205,3 / 257,9 → 261,6 → 268,7 | 4971 / 4971 |
| Kronenarchiv (`cw_kronenarchiv`) | 34,3 / 15,7 | 50,0 / 100,0 | 2872 / 5910 | 137,5 → 129,6 → 146,9 / 200,7 → 223,9 → 133,5 | 4970 / 4971 |
| Gemeinschaftsküche (`cw_kueche`) | 44,8 / 25,7 | 33,4 / 66,7 | 2344 / 4961 | 136,3 → 124,0 → 75,9 / 137,3 → 135,5 → 76,8 | 4962 / 4962 |
| Nullfundament (`cw_nullfundament`) | 44,0 / 27,5 | 33,4 / 66,6 | 2724 / 5614 | 126,6 → 133,9 → 131,8 / 191,6 → 179,3 → 208,9 | 4951 / 4952 |
| Lotties Pfandhaus (`cw_pfandhaus`) | 43,9 / 23,6 | 33,4 / 66,7 | 2591 / 4880 | 186,2 → 172,8 → 75,0 / 136,8 → 135,0 → 76,0 | 4950 / 4950 |
| Quittungsmarkt (`cw_quittungsmarkt`) | 34,5 / 16,7 | 50,0 / 100,0 | 3190 / 5269 | 136,0 → 126,9 → 157,9 / 205,5 → 211,2 → 83,3 | 4971 / 4970 |
| Röhrenhof (`cw_roehrenhof`) | 28,3 / 18,6 | 50,1 / 83,4 | 3094 / 5809 | 70,5 → 79,9 → 76,3 / 119,9 → 128,4 → 76,6 | 4970 / 4970 |
| Setzergasse (`cw_setzergasse`) | 26,8 / 19,8 | 66,7 / 83,3 | 3316 / 6411 | 70,9 → 79,8 → 75,7 / 136,4 → 128,1 → 125,2 | 4970 / 4970 |
| Sortiergrube (`cw_sortiergrube`) | 45,0 / 21,0 | 33,4 / 83,4 | 2574 / 5443 | 143,3 → 132,8 → 171,2 / 211,0 → 214,1 → 82,5 | 4951 / 4952 |
| Sortierhalle (`cw_sortierhalle`) | 45,9 / 26,1 | 33,4 / 66,7 | 2522 / 4948 | 136,0 → 122,4 → 75,1 / 136,0 → 134,3 → 75,3 | 4950 / 4950 |
| Direktorenvilla (`cw_villa`) | 41,5 / 25,3 | 33,4 / 66,7 | 2570 / 4920 | 185,9 → 172,8 → 125,0 / 185,6 → 183,6 → 74,5 | 4950 / 4950 |
| Witwenterrasse (`cw_witwenterrasse`) | 34,0 / 24,3 | 50,0 / 66,7 | 2701 / 5098 | 137,9 → 130,7 → 78,0 / 137,5 → 129,6 → 150,4 | 4970 / 4970 |
| Die Himmelsstadt (`hs_himmelsstadt`) | 37,3 / 22,9 | 49,9 / 83,3 | 2600 / 5697 | 70,1 → 77,5 → 74,8 / 136,3 → 126,8 → 76,8 | 4951 / 4951 |
| Das Hallviertel (`o3_echo`) | 28,8 / 17,8 | 50,1 / 99,9 | 3004 / 6419 | 121,5 → 151,4 → 83,7 / 144,2 → 141,5 → 164,4 | 4983 / 4984 |
| Das Nietenviertel (`o3_eisen`) | 36,3 / 12,8 | 33,4 / 133,4 | 3051 / 6223 | 319,6 → 328,8 → 347,3 / 400,7 → 405,7 → 138,2 | 4975 / 4976 |
| Das Garnviertel (`o3_faden`) | 35,3 / 14,9 | 50,0 / 116,7 | 2794 / 5579 | 193,2 → 187,9 → 216,0 / 266,1 → 272,6 → 83,1 | 4975 / 4975 |
| Das Sudviertel (`o3_kessel`) | 31,7 / 16,3 | 50,0 / 100,1 | 3264 / 6215 | 216,6 → 226,4 → 227,4 / 246,0 → 251,0 → 274,7 | 4983 / 4983 |
| Das Dunkelglasviertel (`o3_laterne`) | 33,4 / 19,1 | 50,0 / 83,4 | 2537 / 6088 | 72,0 → 84,7 → 91,4 / 147,5 → 150,3 → 132,6 | 4975 / 4975 |
| Das Larvenviertel (`o3_maske`) | 35,7 / 19,6 | 50,0 / 83,3 | 3144 / 6271 | 127,0 → 138,4 → 154,8 / 205,7 → 208,2 → 235,3 | 4976 / 4975 |
| Das Türenviertel (`o3_schluessel`) | 33,9 / 22,0 | 50,0 / 83,3 | 3448 / 5987 | 198,3 → 192,6 → 204,6 / 264,1 → 264,0 → 291,4 | 4975 / 4975 |
| Das Faulviertel (`o3_sq_moor`) | 28,6 / 18,1 | 66,7 / 83,3 | 3282 / 6749 | 317,1 → 209,1 → 150,7 / 75,9 → 77,2 → 87,8 | 4975 / 4975 |
| Das Stillviertel (`o3_sq_uhr`) | 33,8 / 13,7 | 50,0 / 133,4 | 2750 / 6082 | 142,5 → 145,6 → 173,8 / 227,4 → 235,3 → 83,0 | 4984 / 4983 |
| Das Gewichtsviertel (`o3_sq_waage`) | 30,5 / 16,8 | 50,0 / 100,0 | 3311 / 5980 | 198,6 → 195,9 → 208,3 / 264,2 → 267,3 → 251,9 | 4983 / 4983 |
| Landstraße (`reise_landstrasse`) | 39,4 / 22,8 | 33,4 / 83,4 | 2729 / 5416 | 224,8 → 231,2 → 77,8 / 143,8 → 163,1 → 82,0 | 4951 / 4951 |
| Bleisatz im Hinterzimmer der Setzergasse (`treffen_cw_bleisatz`) | 54,5 / 28,9 | 33,3 / 66,7 | 2440 / 5126 | 144,2 → 141,5 → 131,6 / 191,4 → 188,8 → 76,0 | 4950 / 4950 |
| Pfandrunde unter dem Quittungsmarkt (`treffen_cw_pfandrunde`) | 54,8 / 31,9 | 33,3 / 66,6 | 2573 / 4574 | 137,0 → 123,4 → 75,8 / 136,2 → 134,3 → 98,4 | 4950 / 4950 |

### Kapitel 5 · Briarholt

| Karte | FPS | P95 ms | Ladezeit ms | JS-Heap MiB | Texturen |
| --- | --- | --- | --- | --- | --- |
| Einwilligungsarchiv (`bh_aktenraum`) | 44,4 / 27,4 | 33,4 / 66,7 | 2789 / 4936 | 118,6 → 123,9 → 74,6 / 135,3 → 133,9 → 96,6 | 4950 / 4950 |
| Einwilligungsarchiv (`bh_aktenraum__warm`) | 47,5 / 27,8 | 33,4 / 66,7 | 2506 / 5289 | 136,4 → 125,0 → 76,3 / 135,6 → 133,6 → 97,0 | 4950 / 4950 |
| Frosts Bügelraum (`bh_buegelraum`) | 40,3 / 19,3 | 33,4 / 100,0 | 2566 / 5920 | 135,8 → 122,5 → 76,3 / 135,6 → 134,1 → 76,2 | 4958 / 4958 |
| Glasgärten (`bh_glasgaerten`) | 45,8 / 23,9 | 33,4 / 66,7 | 2384 / 4838 | 141,4 → 134,7 → 167,1 / 210,4 → 213,6 → 136,4 | 4970 / 4970 |
| Glasgärten (`bh_glasgaerten__warm`) | 43,6 / 18,6 | 33,4 / 83,5 | 2510 / 5523 | 196,8 → 189,9 → 217,9 / 266,6 → 267,1 → 103,3 | 4970 / 4970 |
| Kaltes Palmhaus (`bh_kaltes_palmhaus`) | 36,4 / 26,4 | 50,0 / 66,7 | 2685 / 5428 | 143,2 → 147,4 → 82,2 / 142,3 → 136,3 → 161,2 | 4961 / 4961 |
| Kaltes Palmhaus (`bh_kaltes_palmhaus__warm`) | 37,4 / 23,4 | 50,0 / 66,7 | 2489 / 6630 | 210,1 → 210,6 → 83,7 / 127,3 → 136,8 → 161,5 | 4959 / 4961 |
| Kesselgrund (`bh_kesselgrund`) | 40,5 / 26,1 | 33,4 / 66,7 | 2513 / 5108 | 83,4 → 79,1 → 107,9 / 140,3 → 139,2 → 92,7 | 4971 / 4971 |
| Kesselgrund (`bh_kesselgrund__warm`) | 36,3 / 24,6 | 50,0 / 66,7 | 2386 / 5211 | 147,5 → 149,7 → 82,2 / 141,7 → 131,1 → 170,2 | 4971 / 4970 |
| Kutschenhalle (`bh_kutschenhalle`) | 42,3 / 20,3 | 33,4 / 83,3 | 2567 / 5120 | 135,3 → 123,1 → 151,0 / 201,7 → 218,6 → 81,6 | 4958 / 4958 |
| Kutschenhalle (`bh_kutschenhalle__warm`) | 39,1 / 24,5 | 50,0 / 66,7 | 2750 / 5043 | 125,6 → 131,4 → 75,6 / 135,3 → 134,7 → 76,4 | 4958 / 4958 |
| Kutschenhof (`bh_kutschenhof`) | 35,3 / 19,4 | 50,0 / 83,4 | 2684 / 5492 | 142,0 → 133,4 → 76,3 / 135,8 → 124,7 → 75,3 | 4970 / 4970 |
| Kutschenhof (`bh_kutschenhof__warm`) | 39,6 / 22,9 | 33,4 / 66,7 | 3709 / 6183 | 112,7 → 114,4 → 128,4 / 187,9 → 209,4 → 84,6 | 4970 / 4970 |
| Greavesends Labor (`bh_labor`) | 48,6 / 28,5 | 33,4 / 66,7 | 2696 / 4838 | 118,8 → 135,0 → 74,6 / 135,2 → 133,6 → 92,3 | 4950 / 4950 |
| Greavesends Labor (`bh_labor__warm`) | 46,8 / 26,8 | 33,4 / 66,7 | 2294 / 4773 | 133,9 → 133,4 → 77,5 / 137,8 → 136,4 → 74,3 | 4950 / 4950 |
| Mutterhaus und Zeichenstube (`bh_mutterhaus`) | 46,8 / 24,3 | 33,4 / 83,3 | 2574 / 5198 | 135,0 → 121,7 → 74,5 / 134,6 → 132,9 → 74,5 | 4950 / 4950 |
| Mutterhaus und Zeichenstube (`bh_mutterhaus__warm`) | 48,9 / 25,7 | 33,4 / 66,7 | 2607 / 4891 | 134,6 → 121,6 → 152,2 / 205,2 → 220,7 → 79,9 | 4950 / 4950 |
| Musikpavillon (`bh_pavillon`) | 37,5 / 20,3 | 50,0 / 83,3 | 2647 / 5370 | 135,8 → 135,6 → 74,4 / 136,3 → 136,1 → 75,1 | 4958 / 4958 |
| Musikpavillon (`bh_pavillon__warm`) | 38,7 / 24,5 | 33,4 / 66,7 | 3055 / 4908 | 135,5 → 135,3 → 75,3 / 119,0 → 136,8 → 75,0 | 4958 / 4958 |
| Speisesaal und Teeküche (`bh_speisesaal`) | 46,3 / 29,7 | 33,4 / 66,6 | 2825 / 4656 | 119,5 → 125,5 → 75,0 / 136,4 → 135,0 → 77,8 | 4962 / 4962 |
| Speisesaal und Teeküche (`bh_speisesaal__warm`) | 46,6 / 27,4 | 33,4 / 66,7 | 2484 / 4886 | 146,8 → 137,0 → 81,1 / 142,0 → 140,3 → 73,6 | 4950 / 4950 |
| Stillenhäuser (`bh_stillenhaeuser`) | 43,8 / 22,3 | 33,4 / 66,8 | 2540 / 4985 | 154,6 → 153,7 → 82,6 / 87,1 → 75,2 → 75,3 | 4962 / 4962 |
| Stillenhäuser (`bh_stillenhaeuser__warm`) | 41,1 / 23,5 | 33,4 / 66,7 | 2655 / 5490 | 135,3 → 126,5 → 77,2 / 136,5 → 138,2 → 81,3 | 4963 / 4962 |
| Ehemalige Verkaufshalle (`bh_verkaufshalle`) | 42,7 / 22,9 | 33,4 / 66,7 | 2564 / 5437 | 136,3 → 126,2 → 75,0 / 134,8 → 134,1 → 76,1 | 4958 / 4958 |
| Ehemalige Verkaufshalle (`bh_verkaufshalle__warm`) | 40,8 / 22,6 | 33,4 / 83,3 | 2597 / 5542 | 136,2 → 124,9 → 74,4 / 134,7 → 134,4 → 76,3 | 4958 / 4958 |
| Verlassene Wäscherei (`bh_verlassene_waescherei`) | 37,0 / 25,2 | 50,0 / 66,7 | 2762 / 6098 | 209,8 → 213,4 → 83,2 / 142,4 → 134,5 → 147,1 | 4959 / 4961 |
| Verlassene Wäscherei (`bh_verlassene_waescherei__warm`) | 34,5 / 23,1 | 50,0 / 66,7 | 2867 / 6680 | 204,8 → 208,6 → 81,4 / 142,4 → 134,4 → 140,1 | 4963 / 4962 |
| Verteilanlage (`bh_verteilanlage`) | 48,4 / 27,7 | 33,4 / 66,7 | 2681 / 4716 | 140,7 → 130,1 → 73,9 / 134,2 → 132,8 → 91,3 | 4950 / 4950 |
| Verteilanlage (`bh_verteilanlage__warm`) | 44,5 / 24,6 | 33,4 / 83,4 | 2567 / 5724 | 134,5 → 121,8 → 77,5 / 136,6 → 134,2 → 96,7 | 4950 / 4950 |
| Winterpromenade (`bh_winterpromenade`) | 40,0 / 26,4 | 33,4 / 66,7 | 2463 / 4266 | 210,3 → 216,5 → 82,9 / 126,8 → 135,0 → 141,2 | 4970 / 4970 |
| Winterpromenade (`bh_winterpromenade__warm`) | 41,7 / 21,1 | 33,4 / 83,4 | 2339 / 5642 | 210,6 → 223,8 → 238,8 / 84,9 → 85,6 → 82,3 | 4971 / 4970 |
| Wurzelkammer (`bh_wurzelkammer`) | 37,7 / 18,0 | 33,4 / 83,4 | 2589 / 4965 | 211,2 → 221,0 → 242,2 / 83,8 → 83,3 → 82,3 | 4959 / 4959 |
| Wurzelkammer (`bh_wurzelkammer__warm`) | 37,2 / 19,1 | 33,4 / 83,4 | 3800 / 5518 | 71,1 → 82,9 → 82,6 / 121,3 → 147,8 → 81,3 | 4961 / 4960 |
| Wurzelkranz (`bh_wurzelkranz`) | 46,1 / 25,5 | 33,4 / 66,7 | 2462 / 5437 | 119,9 → 126,2 → 75,4 / 135,8 → 136,2 → 76,1 | 4950 / 4950 |
| Wurzelkranz (`bh_wurzelkranz__warm`) | 47,0 / 23,3 | 33,4 / 66,7 | 2601 / 5433 | 120,0 → 125,6 → 75,1 / 135,3 → 135,6 → 76,3 | 4950 / 4950 |

### Kapitel 6 · Himmelsstadt

| Karte | FPS | P95 ms | Ladezeit ms | JS-Heap MiB | Texturen |
| --- | --- | --- | --- | --- | --- |
| Die Himmelsstadt (`hs_himmelsstadt2`) | 32,9 / 21,5 | 50,0 / 83,3 | 3084 / 5780 | 135,7 → 126,4 → 77,4 / 136,9 → 128,0 → 76,1 | 4962 / 4962 |

### Kapitel 7 · Varrowmouth

| Karte | FPS | P95 ms | Ladezeit ms | JS-Heap MiB | Texturen |
| --- | --- | --- | --- | --- | --- |
| Grenzzaun (`vm_grenzzaun`) | 32,6 / 18,5 | 50,0 / 83,4 | 3288 / 5862 | 120,0 → 129,1 → 158,7 / 208,7 → 209,3 → 81,5 | 4966 / 4963 |
| Leuchtbank (`vm_leuchtbank`) | 35,4 / 21,3 | 50,0 / 83,4 | 3002 / 5880 | 75,5 → 70,7 → 95,1 / 149,8 → 151,7 → 81,4 | 4963 / 4963 |
| Oberstraße (`vm_oberstrasse`) | 41,1 / 22,1 | 33,4 / 66,8 | 2587 / 5792 | 141,5 → 133,9 → 159,8 / 74,2 → 83,9 → 74,0 | 4974 / 4974 |
| Registerkeller (`vm_registerkeller`) | 39,7 / 18,7 | 49,9 / 100,0 | 2716 / 5445 | 87,4 → 78,8 → 75,3 / 135,5 → 125,1 → 75,2 | 4963 / 4964 |
| Schlickgassen (`vm_schlickgassen`) | 41,4 / 16,8 | 33,4 / 100,0 | 3101 / 6321 | 141,9 → 131,0 → 162,8 / 207,4 → 231,2 → 80,7 | 4974 / 4974 |
| Stegviertel (`vm_stegviertel`) | 38,7 / 19,8 | 33,4 / 83,4 | 2678 / 5575 | 118,6 → 128,2 → 154,9 / 207,8 → 210,4 → 81,4 | 4975 / 4974 |
| Wrackfeld (`vm_wrackfeld`) | 36,7 / 21,8 | 33,4 / 66,7 | 2761 / 5495 | 134,6 → 129,6 → 158,1 / 203,7 → 212,0 → 140,2 | 4967 / 4967 |
| Zollhafen (`vm_zollhafen`) | 37,7 / 24,9 | 33,4 / 66,7 | 3008 / 4819 | 75,6 → 86,0 → 76,4 / 131,5 → 127,8 → 151,3 | 4974 / 4975 |

## Kämpfe und Calderwick im Koop

Ladezeit in Millisekunden. In Klammern steht zusätzlich die Zeit bis zur aktiven Kampfszene bzw. zu beiden aktiven Koop-Kameras. Die Sonde überspringt Boss-Intros per Escape.

| Kapitel und Szenario | FPS | P95 ms | Kartenwechsel (+ Einstieg) | JS-Heap MiB | Texturen |
| --- | --- | --- | --- | --- | --- |
| K1 · Professor Lucius Starling (`starling_fight`, `sternwarte`) | 35,5 / 29,6 | 50,0 / 50,0 | 2214 (+ 2116) / 5409 (+ 5896) | 199,1 → 217,4 → 80,7 / 141,3 → 161,7 → 74,5 | 4952 / 4952 |
| K2 · Das Leuchtfeuer (`leuchtfeuer`, `wx_leuchtturm`) | 35,6 / 23,1 | 50,0 / 66,6 | 2845 (+ 2188) / 5415 (+ 4738) | 119,5 → 142,4 → 124,4 / 185,0 → 187,8 → 75,6 | 4962 / 4958 |
| K3 · Lucius Starling (`ds_starling`, `ds_endbahnhof`) | 32,8 / 20,0 | 50,0 / 66,7 | 2931 (+ 2512) / 5462 (+ 5686) | 119,6 → 150,3 → 150,2 / 204,8 → 148,9 → 82,7 | 4978 / 4978 |
| K4 · Lucius Starling, Hand des Alten (`hs_starling`, `hs_himmelsstadt`) | 35,1 / 24,8 | 50,0 / 50,1 | 2994 (+ 2118) / 5871 (+ 5416) | 143,2 → 147,4 → 75,7 / 136,0 → 138,5 → 76,0 | 4953 / 4953 |
| K4 · Quittungsmarkt + Dunkelglasviertel (`split`, `cw_quittungsmarkt`) | 26,3 / 13,4 | 66,6 / 116,8 | 3092 (+ 1036) / 6202 (+ 2690) | 202,4 → 104,9 → 97,9 / 163,9 → 175,0 → 145,2 | 4987 / 4986 |
| K5 · Der Sammler der Linie, Heiliger (`k5s_sammler`, `bh_verteilanlage`) | 38,6 / 28,4 | 49,9 / 50,0 | 2812 (+ 2061) / 5168 (+ 5374) | 136,6 → 135,3 → 74,3 / 135,8 → 97,8 → 75,1 | 4952 / 4952 |
| K6 · Lucius Starling, Hand des Alten (`hs2_starling`, `hs_himmelsstadt2`) | 32,5 / 23,5 | 50,0 / 50,1 | 2729 (+ 2060) / 5484 (+ 4977) | 135,9 → 141,7 → 126,2 / 185,6 → 188,6 → 125,6 | 4964 / 4964 |
| K7 · Ismay Harrow, Erzengel (`ismay_koenigin`, `vm_registerkeller`) | 31,0 / 23,0 | 50,1 / 66,7 | 2933 (+ 2304) / 5754 (+ 5737) | 170,2 → 192,5 → 75,8 / 120,2 → 139,7 → 75,5 | 4966 / 4966 |

**Quittungsmarkt im Vergleich.** Auf der Einzelkarte wurden 34,5 / 16,7 FPS gemessen. Mit Quittungsmarkt und Dunkelglasviertel gleichzeitig waren es 26,3 / 13,4 FPS. Die Werte stehen in der Reihenfolge 1× / 4×.

## Reproduktion

Im Repo-Wurzelordner mit den installierten Projektabhängigkeiten ausführen.

```sh
npm run build -- --sourcemap
npm run preview -- --host 127.0.0.1 --port 3000 --strictPort
```

In einer zweiten Shell die Messung als JSONL ausgeben. Optional einzelne Karten- oder Kampf-IDs bzw. `split` anhängen.

```sh
CHROMIUM=/usr/bin/chromium node tools/codex/leistung.mjs > /tmp/kj-values.jsonl
```
