# KJ – Leistungsbericht Kapitel 1–7

## Die zehn langsamsten Szenen

Sortiert nach aufsteigender Bildrate bei 4× CPU-Drosselung. Die Dateistellen stammen aus JavaScript-CPU-Stichproben nach dem jeweiligen Messfenster. Sie begründen die Vermutungen in der Tabelle.

| Rang | Kapitel und Szene | FPS 1× / 4× | p95 Bildabstand bei 4× | Vermutete Ursache | Vorschlag |
|---:|---|---:|---:|---|---|
| 1 | K6 · Stegviertel | 51,41 / 2,44 | 1 249,9 ms | Die wenigen verwertbaren JavaScript-Stichproben zeigen unter anderem den Zeichenpfad für das Stadtleben in Varrowmouth. Der dynamische Zeichenaufwand könnte zur niedrigen Bildrate beitragen. [`src/world/VarrowmouthLife.js:89`](../../src/world/VarrowmouthLife.js#L89) | Das Stegviertel länger profilieren und die Kosten der dynamischen Stadtgrafik mit eingefrorenen Layern vergleichen. |
| 2 | K5 · Kutschenhof (warm) | 21,52 / 4,47 | 433,3 ms | Das Nachladen blieb noch im Messfenster sichtbar. Die Texturzahl stieg dabei von 4275 auf 4553. Die Sprites konkurrieren vermutlich beim Dekodieren und Registrieren um Hauptthread-Zeit. [`src/world/Nachladen.js:52`](../../src/world/Nachladen.js#L52) | Texturregistrierung in kleinere Gruppen teilen und die Wechselzeit mit gestaffeltem Vorladen erneut messen. |
| 3 | K4 · Das Hallviertel | 31,45 / 4,58 | 450,0 ms | Bei 504 Anzeigeobjekten taucht die Sichtbarkeitsprüfung im CPU-Profil auf. Einzelprüfungen könnten bei dicht besetzten Kartenausschnitten ins Gewicht fallen. [`src/core/Culling.js:20`](../../src/core/Culling.js#L20) | Sichtbarkeitsprüfungen nach Kartenausschnitt zählen und die Kosten bei gemeinsam geprüften Objektgruppen vergleichen. |
| 4 | K4 · Das Dunkelglasviertel | 36,15 / 5,16 | 450,0 ms | Bei 633 Anzeigeobjekten taucht die Sichtbarkeitsprüfung im CPU-Profil auf. Einzelprüfungen könnten bei dicht besetzten Kartenausschnitten ins Gewicht fallen. [`src/core/Culling.js:20`](../../src/core/Culling.js#L20) | Sichtbarkeitsprüfungen nach Kartenausschnitt zählen und die Kosten bei gemeinsam geprüften Objektgruppen vergleichen. |
| 5 | K3 · Bruchstufen | 51,64 / 5,45 | 416,6 ms | Die synthetische Musik belegt mit 81 Stichproben Zeit auf dem Hauptthread beim Erzeugen der Stimmen. Das kann bei mehreren gleichzeitig geplanten Noten einzelne Bilder verzögern. [`src/core/MusicSynth.js:335`](../../src/core/MusicSynth.js#L335) | Stimmenerzeugung bündeln oder vorberechnen und A/B gegen die aktuelle Musik bei gleicher Szene messen. |
| 6 | K4 · Das Sudviertel | 41,01 / 5,74 | 366,7 ms | Abfragen der Artefakteffekte tauchen trotz ruhender Eingabe im Profil auf. Wiederholte Auswertung derselben Ausrüstung könnte Arbeit pro Frame verursachen. [`src/core/Artifacts.js:102`](../../src/core/Artifacts.js#L102) | Zeit und Häufigkeit der Effektabfragen messen. Ergebnisse bis zur nächsten Ausrüstungsänderung wiederverwenden. |
| 7 | K5 · Kesselgrund (warm) | 32,05 / 5,76 | 366,7 ms | Das Nachladen blieb noch im Messfenster sichtbar. Die Texturzahl stieg dabei von 4689 auf 5080. Die Sprites konkurrieren vermutlich beim Dekodieren und Registrieren um Hauptthread-Zeit. [`src/world/Nachladen.js:52`](../../src/world/Nachladen.js#L52) | Texturregistrierung in kleinere Gruppen teilen und die Wechselzeit mit gestaffeltem Vorladen erneut messen. |
| 8 | K3 · Endbahnhof | 34,18 / 5,88 | 300,0 ms | Bei 835 Anzeigeobjekten taucht die Sichtbarkeitsprüfung im CPU-Profil auf. Einzelprüfungen könnten bei dicht besetzten Kartenausschnitten ins Gewicht fallen. [`src/core/Culling.js:20`](../../src/core/Culling.js#L20) | Sichtbarkeitsprüfungen nach Kartenausschnitt zählen und die Kosten bei gemeinsam geprüften Objektgruppen vergleichen. |
| 9 | K1 · Ashgrove Lane | 20,72 / 5,89 | 283,3 ms | Das Nachladen blieb noch im Messfenster sichtbar. Die Texturzahl stieg dabei von 4313 auf 4855. Die Sprites konkurrieren vermutlich beim Dekodieren und Registrieren um Hauptthread-Zeit. [`src/world/Nachladen.js:52`](../../src/world/Nachladen.js#L52) | Texturregistrierung in kleinere Gruppen teilen und die Wechselzeit mit gestaffeltem Vorladen erneut messen. |
| 10 | K3 · Letzter Bahnsteig | 39,14 / 6,06 | 300,0 ms | Die Geh-Animation der Passanten fiel bei 772 Anzeigeobjekten in den Stichproben auf. Animationsaktualisierungen könnten sich mit dem übrigen Szenenaufwand summieren. [`src/world/DunscarPassanten.js:349`](../../src/world/DunscarPassanten.js#L349) | Animationskosten nach Sichtbereich erfassen und die Aktualisierung entfernter Passanten seltener testen. |

## Messaufbau

132 Messfenster über je 30 Sekunden, jeweils 58 Stadtkarten und Kartenvarianten, sieben Kämpfe und ein lokaler Splitscreen pro CPU-Stufe.

- Gemessener Stand `1099f94d0ceea89c7adef513220c3b3c96bc1816` von `main`, Produktionsbuild vom 8. Dezember 2026.
- Playwright 1.62.1 und Headless Chromium 156.0.8078.79 auf Intel Xeon Platinum 8370C. Browserfenster 1280 × 720, Phaser-Canvas 480 × 270. Gemessen wurde im Canvas-Fallback, nachdem der Software-WebGL-Start in dieser Umgebung mehrfach am Ladebildschirm hängen blieb.
- Die Stadtmessungen umfassen Stadtviertel und angrenzende Außenkarten, die zehn Calderwick-Ordensviertel und beide Aufstiege. Briarholt wurde in seinen kalten und warmen Kartenvarianten erfasst. In Kapitel 7 ist die Leuchtbank der Standort des Duells gegen Ismay.
- Je Messreihe ein frischer Browserkontext und ein lokaler Spielstand auf Normal. Die automatisierten Kartenwechsel verwenden den Spiel-Testzugriff auf Phaser und springen zum Einstiegspunkt der Zielkarte. Für die Ordensviertel wird die Zugangsbeschränkung beim Sprung im Testkontext aufgehoben. Dialoge am Einstieg werden für die Bildmessung geschlossen.
- Die sieben Begegnungen werden nach dem Laden der Kampfbilder über die reguläre Phaser-Kampfszene gestartet. Im lokalen Koop beginnt Spieler 1 in der Setzergasse. Spieler 2 betritt das Dunkelglasviertel über die Splitscreen-Funktion des Spiels.
- Kalte und warme Briarholt-Karten stammen aus verschiedenen Ladereihen. Die Himmelsstadt-Aufstiege verwenden in beiden CPU-Stufen denselben begehbaren Messpunkt auf Kachel (8, 9), weil am Standardeinstieg ein Kampf starten kann.
- Je Szene ein 30-Sekunden-Fenster im sichtbaren Spiel. Die Figuren bleiben am Messpunkt und im Kampf läuft die jeweilige Start- und Wartephase. Bildrate aus der Anzahl aufeinanderfolgender `requestAnimationFrame`-Intervalle geteilt durch ihre tatsächliche Laufzeit. p95 ist das 95. Perzentil dieser Bildabstände.
- Ladezeit vom Aufruf des Wechsels bis zum ersten Phaser-`postrender` mit aktiver, sichtbarer Zielkarte. Für Kämpfe beginnt die Zeit beim Laden der Kampfbilder und endet mit der ersten sichtbaren Kampfszene. Beim Splitscreen endet sie mit dem ersten Rendern beider Ansichten mit je 240 Pixeln Breite.
- JS-Heap mit CDP `Runtime.getHeapUsage` in MiB, jeweils vor dem Wechsel, direkt vor dem Bildmessfenster und danach. Browserinterne Garbage Collection läuft wie üblich. Texturen sind Einträge im gemeinsamen Phaser-Texture-Manager vor und nach dem Bildmessfenster.
- CPU 1× und 4× über `Emulation.setCPUThrottlingRate`. Die Reihen liefen auf den getrennten CPU-Gruppen 0–1 und 2–3. Das CPU-Profil für die Fundstellen lief jeweils weitere 2,5 Sekunden.

Der Texture-Manager enthält auch Texturen vorheriger Szenen und des Hintergrundladers. Die Einheit ist daher die Zahl der registrierten Texturschlüssel des gesamten Spiels. Ein einzelnes Messfenster unterliegt Schwankungen durch Ladevorgänge, GC und Browser-Scheduling.

## Kapitel 1 · Kettlegate

| Karte oder Begegnung | ID | FPS 1× / 4× | Laden ms 1× / 4× | JS-Heap MiB 1× | JS-Heap MiB 4× | Texturen 1× | Texturen 4× |
|---|---|---:|---:|---:|---:|---:|---:|
| Ashgrove Lane | `ashgrove` | 20,72 / 5,89 | 4 452 / 13 842 | 82,63 → 95,67 → 92,20 | 92,65 → 87,71 → 97,42 | 4252 → 4871 | 4313 → 4855 |
| Ruine von St. Ebba | `ebba` | 43,54 / 7,89 | 304 / 705 | 94,45 → 98,70 → 82,62 | 84,00 → 88,65 → 106,56 | 4982 → 5158 | 4996 → 5157 |
| Kanalhafen | `docks` | 50,24 / 6,49 | 348 / 1 122 | 92,72 → 99,69 → 87,74 | 83,81 → 89,63 → 96,94 | 5159 → 5158 | 5159 → 5158 |
| Altmarkt | `altmarkt` | 52,51 / 6,66 | 566 / 1 255 | 99,47 → 109,82 → 100,98 | 100,47 → 112,07 → 97,27 | 5158 → 5157 | 5157 → 5157 |
| Nachtmarkt unter der Krähenbrücke | `nachtmarkt` | 52,17 / 12,75 | 271 / 904 | 84,15 → 89,32 → 95,57 | 100,98 → 107,85 → 82,77 | 5157 → 5157 | 5157 → 5157 |
| Nordtor-Viertel | `nordtor` | 48,94 / 7,34 | 350 / 1 124 | 106,94 → 92,69 → 90,00 | 85,65 → 94,10 → 82,75 | 5157 → 5157 | 5158 → 5157 |
| Ankerhof | `ankerhof` | 54,24 / 14,33 | 398 / 722 | 101,54 → 106,91 → 99,00 | 86,71 → 92,08 → 83,05 | 5158 → 5158 | 5158 → 5158 |
| Pestgassen (Quarantäne) | `pestgassen` | 50,31 / 9,44 | 476 / 699 | 82,49 → 93,98 → 99,83 | 88,95 → 100,24 → 91,00 | 5162 → 5162 | 5160 → 5160 |

## Kapitel 2 · Wexmoor

| Karte oder Begegnung | ID | FPS 1× / 4× | Laden ms 1× / 4× | JS-Heap MiB 1× | JS-Heap MiB 4× | Texturen 1× | Texturen 4× |
|---|---|---:|---:|---:|---:|---:|---:|
| Güterbahnhof Wexmoor | `wx_bahnhof` | 53,41 / 9,89 | 706 / 1 623 | 88,88 → 98,67 → 82,76 | 97,29 → 106,73 → 95,09 | 5158 → 5158 | 5159 → 5158 |
| Torfstich am Moorrand | `wx_torfstich` | 53,44 / 13,74 | 355 / 436 | 97,46 → 102,48 → 92,75 | 104,16 → 108,47 → 103,89 | 5158 → 5158 | 5158 → 5158 |
| Salzmarkt | `wx_salzmarkt` | 48,11 / 12,47 | 364 / 368 | 83,05 → 90,76 → 86,37 | 88,60 → 94,50 → 86,80 | 5162 → 5160 | 5160 → 5162 |
| Bojenhafen | `wx_bojenhafen` | 55,17 / 10,73 | 343 / 508 | 104,87 → 87,87 → 108,06 | 95,10 → 100,54 → 83,44 | 5160 → 5159 | 5160 → 5159 |
| Oberstadt | `wx_oberstadt` | 49,71 / 11,32 | 342 / 861 | 97,34 → 103,50 → 99,62 | 92,06 → 102,09 → 90,25 | 5162 → 5162 | 5162 → 5163 |
| Altes Pfahldorf | `wx_pfahldorf` | 52,34 / 12,50 | 715 / 566 | 89,34 → 94,27 → 94,70 | 97,48 → 102,02 → 101,99 | 5159 → 5159 | 5159 → 5158 |
| Die Versunkene Altstadt | `wx_altstadt` | 48,91 / 8,49 | 335 / 519 | 90,35 → 99,71 → 99,67 | 109,49 → 84,01 → 88,78 | 5165 → 5165 | 5165 → 5165 |

## Kapitel 3 · Dunscar

| Karte oder Begegnung | ID | FPS 1× / 4× | Laden ms 1× / 4× | JS-Heap MiB 1× | JS-Heap MiB 4× | Texturen 1× | Texturen 4× |
|---|---|---:|---:|---:|---:|---:|---:|
| Endbahnhof | `ds_endbahnhof` | 34,18 / 5,88 | 884 / 2 010 | 85,78 → 92,01 → 86,63 | 94,47 → 101,17 → 92,57 | 5164 → 5165 | 5164 → 5165 |
| Schwellenring | `ds_schwellenring` | 50,15 / 7,99 | 360 / 853 | 87,27 → 96,30 → 98,39 | 96,88 → 108,11 → 86,27 | 5167 → 5167 | 5167 → 5167 |
| Arbeiterbogen | `ds_arbeiterbogen` | 56,04 / 7,99 | 360 / 679 | 83,77 → 93,17 → 83,52 | 92,98 → 100,91 → 83,65 | 5167 → 5166 | 5167 → 5167 |
| Kalkmarkt | `ds_kalkmarkt` | 52,31 / 6,53 | 362 / 777 | 105,29 → 114,58 → 88,31 | 91,87 → 100,42 → 96,38 | 5171 → 5169 | 5169 → 5170 |
| Bruchstufen | `ds_bruchstufen` | 51,64 / 5,45 | 338 / 1 024 | 84,63 → 93,67 → 85,70 | 103,63 → 110,96 → 83,14 | 5166 → 5166 | 5166 → 5166 |
| Signalhang | `ds_signalhang` | 37,28 / 6,70 | 438 / 1 391 | 102,65 → 111,60 → 103,08 | 88,47 → 98,23 → 84,60 | 5168 → 5168 | 5168 → 5169 |
| Letzter Bahnsteig | `ds_letzter_bahnsteig` | 39,14 / 6,06 | 376 / 826 | 93,46 → 103,23 → 102,18 | 89,16 → 97,81 → 91,00 | 5161 → 5160 | 5160 → 5161 |

## Kapitel 4 · Calderwick und erster Aufstieg

| Karte oder Begegnung | ID | FPS 1× / 4× | Laden ms 1× / 4× | JS-Heap MiB 1× | JS-Heap MiB 4× | Texturen 1× | Texturen 4× |
|---|---|---:|---:|---:|---:|---:|---:|
| Gleisfuß | `cw_gleisfuss` | 50,97 / 11,07 | 908 / 2 004 | 83,55 → 97,71 → 95,92 | 98,93 → 110,60 → 105,50 | 5159 → 5159 | 5159 → 5159 |
| Setzergasse | `cw_setzergasse` | 49,61 / 12,19 | 160 / 705 | 85,16 → 92,96 → 89,49 | 110,81 → 88,23 → 85,44 | 5158 → 5158 | 5158 → 5158 |
| Quittungsmarkt | `cw_quittungsmarkt` | 54,01 / 8,43 | 289 / 682 | 99,02 → 107,30 → 92,16 | 92,11 → 103,16 → 98,52 | 5158 → 5158 | 5158 → 5158 |
| Röhrenhof | `cw_roehrenhof` | 53,97 / 10,06 | 367 / 643 | 106,66 → 85,85 → 99,09 | 105,53 → 115,03 → 106,84 | 5158 → 5158 | 5158 → 5158 |
| Witwenterrasse | `cw_witwenterrasse` | 42,89 / 11,40 | 330 / 614 | 85,42 → 94,74 → 100,65 | 84,93 → 94,73 → 85,59 | 5158 → 5159 | 5158 → 5159 |
| Kronenarchiv | `cw_kronenarchiv` | 48,94 / 12,33 | 356 / 420 | 86,57 → 97,37 → 89,48 | 92,58 → 100,08 → 95,17 | 5159 → 5160 | 5158 → 5158 |
| Die Himmelsstadt | `hs_himmelsstadt` | 24,09 / 12,56 | 1 791 / 3 578 | 73,04 → 86,08 → 91,06 | 80,58 → 95,17 → 93,26 | 4271 → 4860 | 4336 → 5138 |
| Das Dunkelglasviertel | `o3_laterne` | 36,15 / 5,16 | 905 / 1 352 | 104,83 → 83,70 → 82,53 | 82,46 → 84,87 → 89,44 | 5170 → 5170 | 5170 → 5170 |
| Das Garnviertel | `o3_faden` | 32,75 / 6,45 | 418 / 818 | 100,24 → 109,37 → 83,77 | 87,79 → 88,99 → 85,85 | 5170 → 5171 | 5170 → 5170 |
| Das Larvenviertel | `o3_maske` | 38,25 / 6,62 | 435 / 756 | 83,14 → 91,76 → 99,90 | 83,43 → 90,33 → 88,94 | 5170 → 5170 | 5171 → 5170 |
| Das Hallviertel | `o3_echo` | 31,45 / 4,58 | 344 / 918 | 100,07 → 111,84 → 100,44 | 87,21 → 90,26 → 90,43 | 5170 → 5170 | 5170 → 5170 |
| Das Sudviertel | `o3_kessel` | 41,01 / 5,74 | 726 / 816 | 91,90 → 91,88 → 88,71 | 85,30 → 91,29 → 91,77 | 5170 → 5171 | 5170 → 5171 |
| Das Nietenviertel | `o3_eisen` | 35,86 / 6,99 | 321 / 1 084 | 85,50 → 95,29 → 105,97 | 91,36 → 88,24 → 91,11 | 5170 → 5170 | 5170 → 5170 |
| Das Türenviertel | `o3_schluessel` | 27,89 / 9,06 | 295 / 729 | 98,76 → 106,38 → 99,68 | 90,86 → 86,75 → 83,77 | 5170 → 5170 | 5170 → 5170 |
| Das Gewichtsviertel | `o3_sq_waage` | 29,44 / 6,90 | 335 / 889 | 94,98 → 106,01 → 88,86 | 82,53 → 93,84 → 92,26 | 5170 → 5170 | 5170 → 5170 |
| Das Faulviertel | `o3_sq_moor` | 49,14 / 7,05 | 420 / 1 147 | 86,44 → 97,51 → 108,40 | 87,79 → 84,54 → 87,95 | 5170 → 5170 | 5170 → 5170 |
| Das Stillviertel | `o3_sq_uhr` | 35,55 / 7,83 | 415 / 729 | 106,93 → 93,30 → 98,98 | 85,34 → 85,95 → 90,32 | 5170 → 5170 | 5170 → 5170 |

## Kapitel 5 · Briarholt

| Karte oder Begegnung | ID | FPS 1× / 4× | Laden ms 1× / 4× | JS-Heap MiB 1× | JS-Heap MiB 4× | Texturen 1× | Texturen 4× |
|---|---|---:|---:|---:|---:|---:|---:|
| Kutschenhof (kalt) | `bh_kutschenhof` | 56,37 / 12,17 | 763 / 1 447 | 103,60 → 84,90 → 109,75 | 102,95 → 84,91 → 91,89 | 5158 → 5158 | 5159 → 5158 |
| Kutschenhof (warm) | `bh_kutschenhof__warm` | 21,52 / 4,47 | 3 482 / 8 806 | 98,68 → 83,76 → 104,50 | 75,11 → 98,50 → 76,31 | 4347 → 5158 | 4275 → 4553 |
| Kesselgrund (kalt) | `bh_kesselgrund` | 45,82 / 11,33 | 338 / 579 | 108,82 → 93,78 → 84,31 | 112,45 → 88,42 → 106,29 | 5158 → 5158 | 5158 → 5158 |
| Kesselgrund (warm) | `bh_kesselgrund__warm` | 32,05 / 5,76 | 534 / 1 249 | 83,09 → 91,53 → 81,13 | 76,89 → 76,97 → 83,96 | 5157 → 5157 | 4689 → 5080 |
| Winterpromenade (kalt) | `bh_winterpromenade` | 37,71 / 12,32 | 380 / 642 | 86,93 → 98,84 → 87,29 | 86,54 → 96,94 → 90,82 | 5158 → 5158 | 5158 → 5158 |
| Winterpromenade (warm) | `bh_winterpromenade__warm` | 32,45 / 8,23 | 378 / 1 071 | 90,70 → 98,68 → 93,36 | 82,87 → 84,07 → 82,72 | 5158 → 5158 | 5147 → 5157 |
| Glasgärten (kalt) | `bh_glasgaerten` | 47,11 / 7,96 | 373 / 594 | 111,52 → 92,73 → 109,19 | 96,16 → 104,71 → 93,82 | 5158 → 5158 | 5158 → 5158 |
| Glasgärten (warm) | `bh_glasgaerten__warm` | 37,93 / 7,07 | 366 / 936 | 105,90 → 83,58 → 102,26 | 82,36 → 84,52 → 84,79 | 5157 → 5157 | 5157 → 5157 |
| Stillenhäuser (kalt) | `bh_stillenhaeuser` | 49,83 / 7,76 | 343 / 1 385 | 90,12 → 99,61 → 84,89 | 94,97 → 105,22 → 100,44 | 5158 → 5159 | 5158 → 5159 |
| Stillenhäuser (warm) | `bh_stillenhaeuser__warm` | 45,61 / 7,80 | 514 / 1 260 | 86,52 → 92,82 → 87,13 | 84,27 → 85,14 → 80,39 | 5157 → 5157 | 5157 → 5157 |
| Wurzelkranz (kalt) | `bh_wurzelkranz` | 54,37 / 14,06 | 342 / 570 | 94,82 → 99,45 → 92,35 | 84,60 → 85,21 → 85,73 | 5158 → 5158 | 5158 → 5158 |
| Wurzelkranz (warm) | `bh_wurzelkranz__warm` | 47,04 / 10,79 | 370 / 686 | 94,88 → 99,51 → 92,69 | 80,77 → 81,13 → 81,70 | 5157 → 5157 | 5157 → 5157 |

## Kapitel 6 · Varrowmouth und zweiter Aufstieg

| Karte oder Begegnung | ID | FPS 1× / 4× | Laden ms 1× / 4× | JS-Heap MiB 1× | JS-Heap MiB 4× | Texturen 1× | Texturen 4× |
|---|---|---:|---:|---:|---:|---:|---:|
| Zollhafen | `vm_zollhafen` | 47,06 / 8,96 | 749 / 4 152 | 96,73 → 107,12 → 87,28 | 84,09 → 85,39 → 88,50 | 5162 → 5162 | 5162 → 5162 |
| Stegviertel | `vm_stegviertel` | 51,41 / 2,44 | 427 / 420 | 92,47 → 91,59 → 105,64 | 86,99 → 88,18 → 88,92 | 5162 → 5162 | 5162 → 5162 |
| Schlickgassen | `vm_schlickgassen` | 56,20 / 11,31 | 357 / 2 012 | 112,05 → 96,68 → 88,97 | 88,55 → 90,40 → 86,78 | 5162 → 5162 | 5162 → 5162 |
| Oberstraße | `vm_oberstrasse` | 54,27 / 9,68 | 334 / 596 | 91,80 → 100,55 → 108,65 | 86,35 → 89,12 → 87,39 | 5162 → 5162 | 5162 → 5162 |
| Grenzzaun | `vm_grenzzaun` | 46,08 / 6,71 | 362 / 894 | 96,16 → 104,16 → 106,21 | 86,85 → 85,68 → 89,38 | 5163 → 5163 | 5162 → 5162 |
| Die Himmelsstadt | `hs_himmelsstadt2` | 42,08 / 19,61 | 261 / 398 | 89,18 → 94,92 → 96,79 | 82,58 → 88,33 → 86,80 | 4977 → 5149 | 5149 → 5149 |

## Kapitel 7 · Leuchtbank in Varrowmouth

| Karte oder Begegnung | ID | FPS 1× / 4× | Laden ms 1× / 4× | JS-Heap MiB 1× | JS-Heap MiB 4× | Texturen 1× | Texturen 4× |
|---|---|---:|---:|---:|---:|---:|---:|
| Leuchtbank | `vm_leuchtbank` | 34,95 / 9,14 | 1 100 / 1 724 | 99,66 → 108,63 → 93,79 | 82,00 → 83,72 → 82,35 | 5162 → 5162 | 5162 → 5162 |

## Kämpfe

| Karte oder Begegnung | ID | FPS 1× / 4× | Laden ms 1× / 4× | JS-Heap MiB 1× | JS-Heap MiB 4× | Texturen 1× | Texturen 4× |
|---|---|---:|---:|---:|---:|---:|---:|
| K1 · Professor Lucius Starling | `starling_fight` | 54,57 / 14,83 | 551 / 1 691 | 95,32 → 112,63 → 88,51 | 87,83 → 89,57 → 86,11 | 5160 → 5160 | 5160 → 5160 |
| K2 · Das Leuchtfeuer | `leuchtfeuer` | 41,20 / 13,36 | 602 / 536 | 102,67 → 106,52 → 89,93 | 100,89 → 103,11 → 100,29 | 5166 → 5166 | 5166 → 5166 |
| K3 · Lucius Starling | `ds_starling` | 28,69 / 13,76 | 77 / 375 | 89,49 → 91,23 → 89,98 | 90,99 → 92,34 → 107,31 | 5169 → 5169 | 5169 → 5169 |
| K4 · Letternläufer | `vg_cw_letternlaeufer` | 43,19 / 20,71 | 44 / 95 | 84,78 → 86,35 → 92,17 | 97,48 → 99,42 → 98,94 | 5162 → 5162 | 5161 → 5161 |
| K5 · Glasmotte | `vg_bh_glasmotte` | 44,68 / 21,92 | 59 / 141 | 106,20 → 107,67 → 84,41 | 84,31 → 85,55 → 93,50 | 5162 → 5162 | 5164 → 5164 |
| K6 · Gezeitenläufer | `vme_gezeitenlaeufer` | 43,71 / 16,39 | 41 / 138 | 102,10 → 104,54 → 90,63 | 110,24 → 111,57 → 102,38 | 5163 → 5163 | 5162 → 5162 |
| K7 · Ismay Harrow, Erzengel | `ismay_koenigin` | 48,81 / 24,36 | 325 / 600 | 113,33 → 85,86 → 91,14 | 93,11 → 96,06 → 87,84 | 5169 → 5169 | 5164 → 5164 |

## Lokaler Koop-Splitscreen in Calderwick

| Karte oder Begegnung | ID | FPS 1× / 4× | Laden ms 1× / 4× | JS-Heap MiB 1× | JS-Heap MiB 4× | Texturen 1× | Texturen 4× |
|---|---|---:|---:|---:|---:|---:|---:|
| Setzergasse / Dunkelglasviertel | `calderwick-splitscreen` | 22,23 / 9,42 | 683 / 1 053 | 90,67 → 84,07 → 108,38 | 98,43 → 96,91 → 90,58 | 4293 → 4939 | 4325 → 5102 |

## Verifikation

Der Produktionsbuild und die Playwright-Läufe waren erfolgreich. `npm test` meldete 351 bestandene Tests und einen Fehler in `tests/erfolge-audit.test.js`. Derselbe Test scheitert im separaten, unveränderten Checkout des gemessenen `main`-Stands.

## Erneut messen

Mit bereits verfügbarem Playwright und Chromium im Repo-Wurzelordner ausführen. Ein außerhalb des Repos bereitgestelltes Playwright kann über `NODE_PATH` aufgelöst werden.

```sh
npm ci
npm run build -- --sourcemap hidden
npm run preview -- --host 127.0.0.1 --port 3000 --strictPort
```

In einem zweiten Terminal starten. Jede Zeile auf Standardausgabe ist ein JSON-Messsatz.

```sh
node tools/codex/leistung.mjs --chromium "$(command -v chromium)" --canvas --source-maps dist/assets
```

`--kind` wählt `map`, `combat` oder `split`. Mit `--rate 1` oder `--rate 4` lässt sich eine CPU-Stufe einzeln messen. `--scene` lässt sich für mehrere IDs wiederholen.
