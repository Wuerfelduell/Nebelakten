# KJ · Leistung in Kapitel 1–7

Stand `1099f94d`. 364 von 364 gültigen 30-Sekunden-Messungen. Der Katalog der Testreise umfasst 174 Karten-IDs. Dazu kommen sieben Kapitelkämpfe und eine Calderwick-Koop-Szene.

## Die zehn langsamsten Stellen

Je Szene zählt die niedrigere mittlere rAF-Bildrate der beiden Profile. Bei Gleichstand entscheidet die höhere p95-Framezeit. Die Nachlauf-Spalte zeigt eine separate 4×-Messung mit V8-Profiler. Für jede Hypothese stehen die Treffer an der verlinkten Stelle im Verhältnis zu allen Stichproben mit zuordenbarem Spielcode. Die Rangfolge stammt aus der Hauptreihe.

| Rang | Szene | FPS 1× / 4× | Langsameres Profil · p95 | Nachlauf 4× FPS | Mögliche Ursache und Fundstelle | Vorschlag |
|---:|---|---:|---:|---:|---|---|
| 1 | `split_calderwick` | 23,1 / 8,7 | 4× · 233,4 ms | 12,4 | Die beiden Welten enthalten zusammen 471 als sichtbar markierte Objekte. Beim Zugriff auf Spieler 2 werden persönliche Werte getauscht und das Inventar geprüft. 277/2612 Stichproben. [src/core/Party.js:140](../../src/core/Party.js#L140) | Die Aufrufzahl und Laufzeit von `withPlayer(2)` je Bildhälfte messen und mit der Solo-Szene im Eisenviertel vergleichen. |
| 2 | `leuchtfeuer` | 23,3 / 8,7 | 4× · 266,7 ms | 18,8 | Die Kampfanzeige sucht DOM-Elemente und schreibt Namen, Leisten und Zustände erneut. Das kann besonders beim Wechsel zwischen Zug und Trefferanzeige Zeit kosten. 61/864 Stichproben. [src/ui/UiKampf.js:95](../../src/ui/UiKampf.js#L95) | DOM-Aktualisierungen pro Zug zählen und unveränderte Leisten in einer Gegenprobe überspringen. |
| 3 | `ds_starling` | 20,2 / 10,4 | 4× · 250,0 ms | 15,8 | Der Renderer berechnet für Bilder und Sprites deren Lage und Ausdehnung relativ zur Kamera. Diese Prüfung fiel im Starling-Kampf häufig ins Profil. 170/869 Stichproben. [src/core/Culling.js:28](../../src/core/Culling.js#L28) | Aufrufe und verworfene Sprites pro Frame messen. Für eine Kampfbühne mit fester Kamera den Nutzen der Prüfung separat testen. |
| 4 | Keller der Lichtlosen `treffen_lichtlose` | 35,0 / 11,5 | 4× · 150,0 ms | 31,1 | Die Abfrage aktiver Artefakte durchsucht das Inventar auch in diesem kleinen Innenraum. Der deutlich schnellere Nachlauf spricht für einen zusätzlichen Einfluss der Laufbedingungen. 324/2173 Stichproben. [src/core/Artifacts.js:93](../../src/core/Artifacts.js#L93) | Aufrufe pro Tick zählen und eine zwischengespeicherte Liste bei unverändertem Inventar erproben. |
| 5 | Nordtor-Viertel `nordtor` | 34,1 / 12,6 | 4× · 116,7 ms | 25,9 | Die Beleuchtung prüft Lichtquellen gegen den Kameraausschnitt und aktualisiert den Schimmer. Im dicht besetzten Viertel kann diese Arbeit zur Framezeit beitragen. 267/1965 Stichproben. [src/world/Lighting.js:66](../../src/world/Lighting.js#L66) | Innen und außerhalb des Bilds liegende Lichtquellen getrennt zählen und die Lichtzeit im selben Ausschnitt vergleichen. |
| 6 | Altmarkt `altmarkt` | 29,5 / 12,8 | 4× · 116,7 ms | 18,2 | Auf dem Altmarkt treffen viele Figuren auf eine dynamisch aktualisierte Beleuchtung. Die Profilstichproben zeigen Arbeit in der Lichtaktualisierung. 235/1985 Stichproben. [src/world/Lighting.js:66](../../src/world/Lighting.js#L66) | Zeit pro Lichtquelle beim identischen Markt-Ausschnitt erfassen und statische Lichter in einer Gegenprobe bündeln. |
| 7 | `ismay_koenigin` | 23,2 / 13,2 | 4× · 183,4 ms | 17,6 | Für Bilder und Sprites prüft `willRender` erst Phaser-Sichtbarkeit und dann den Kameraausschnitt. Beide Prüfungen fallen auch auf der kleinen Kampfbühne an. 36/744 Stichproben. [src/core/Culling.js:20](../../src/core/Culling.js#L20) | Verhältnis der Sichtbarkeitstests zu tatsächlich ausgesparten Zeichenvorgängen auf der Bossbühne messen. |
| 8 | Nachtmarkt unter der Krähenbrücke `nachtmarkt` | 28,5 / 13,4 | 4× · 100,1 ms | 22,0 | Während der Marktansicht wird die Liste mitgeführter Gegenstände nach aktiven Artefakten gefiltert. Wiederholte vollständige Durchläufe können Zeit kosten. 242/1877 Stichproben. [src/core/Artifacts.js:93](../../src/core/Artifacts.js#L93) | Die Zahl der Inventardurchläufe bei stillstehender Figur messen und denselben Ausschnitt mit einer einmal je Änderung berechneten Liste prüfen. |
| 9 | `hs2_starling` | 23,9 / 13,5 | 4× · 216,6 ms | 18,6 | Der Gamepad-Menütakt fragt bei jedem rAF die Geräte ab. In dieser Messung lief er auch während des Tastaturkampfs. 46/733 Stichproben. [src/ui/MenuPad.js:88](../../src/ui/MenuPad.js#L88) | Gamepad-Abfrage und Geräteanzeige im Kampf ohne angeschlossenen Controller getrennt messen. |
| 10 | Kanalhafen `docks` | 26,8 / 13,6 | 4× · 116,6 ms | 17,4 | Das Licht-Update prüft Quellen, berechnet Flackern und setzt Position und Deckkraft der Lichtgrafiken. Im Hafen war dieser Pfad in der CPU-Probe sichtbar. 230/1724 Stichproben. [src/world/Lighting.js:66](../../src/world/Lighting.js#L66) | Kosten für Lichtprüfung und Zeichnen der Dunkelheit getrennt erfassen. Den Hafen bei gleicher Uhrzeit und Kamera vergleichen. |

## Bildrate, Kartenwechsel und Speicher

- Über alle 174 Karten lag der Median der mittleren Bildrate bei **43,6 FPS normal** und **30,6 FPS mit 4× CPU-Drosselung**. Im Eisen-Pfadviertel allein waren es 43,6 / 28,8 FPS. Im Koop mit dem Gleisfuß in der zweiten Bildhälfte waren es 23,1 / 8,7 FPS.
- Der längste Kartenwechsel führte in beiden Profilen vom Gleisfuß in die zweite Himmelsstadt und dauerte **639 ms normal** und **1.415 ms bei 4×**. Enthalten sind Ausblendung, Szenenwechsel und erster gerenderter Frame.
- Den größten Heap-Zuwachs während eines Kartenfensters gab es normal im Salzwatt (+24,7 MiB) und bei 4× in der warmen Wurzelkammer (+18,1 MiB). Der größte Zuwachs registrierter Texturen betrug +958 in der Ruine von St. Ebba und +892 im Kesselgrund (4×). Das Spiel lädt Bilder nach dem Start im Hintergrund nach. [src/main.js:347](../../src/main.js#L347)

Der Keller der Lichtlosen erreichte in der Hauptreihe 11,5 FPS bei 4× und im späteren Profil-Nachlauf 31,1 FPS. Die Einzelwerte reagieren auf Laufbedingungen. Für die Ursachenzuordnung wurde jeweils das letzte 30-Sekunden-Fenster des V8-Profils ausgewertet und die tiefste mit der Vite-Sourcemap auf `src/` abbildbare Funktion pro Stichprobe gezählt. Browser-, Phaser- und GPU-Zeit können außerhalb dieser Zuordnung liegen.

## Messbedingungen

- Windows 11 Home, AMD Ryzen 7 5700U with Radeon Graphics, 15,4 GiB RAM. Playwright mit Chromium 153.0.8010.12 (headless), 1280 × 720 CSS-Pixel, DPR 1. WebGL lief über `ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)`. SwiftShader rendert in Software. Die absoluten FPS gelten für diesen Rechner und Renderer.
- Lokale Vite-Produktionsvorschau. Neuer QA-Spielstand mit `?aufstieg=calderwick`, Start an der Vorgabe der Testreise, Zugang zu den Pfadvierteln. Die Kapitelzuordnung folgt den Schauplätzen. Die Spalte „Von“ hält den tatsächlichen Ausgangsort fest. Innenräume, Nebenorte und warme Varianten haben eigene Zeilen.
- Pro Route und CPU-Profil ein frischer Browserkontext. Jede Zielszene läuft einmal normal und einmal mit CDP `Emulation.setCPUThrottlingRate` auf 4. Die Drosselung gilt für den Renderer-Hauptthread. Dateicache, Hintergrundnachladen und automatische Speicherbereinigung können einzelne Messungen beeinflussen.
- Die Ladezeit reicht von unmittelbar vor `travelTo` bis zum ersten Phaser-`postrender` mit neuem Spielerobjekt auf der angeforderten Karte. Die 300-ms-Ausblendung zählt mit, erzählerische Reiseszenen sind übersprungen. Beim Kampf zählt die Zeit vom Aufruf `startCombat` bis zur gerenderten Kampfszene. Beim Koop müssen beide Karten in getrennten Kamerabereichen sichtbar sein.
- Die Bildrate ergibt sich aus der Anzahl der rAF-Intervalle geteilt durch ihre tatsächliche Laufzeit von mindestens 30 s. p95 ist das 95. Perzentil der Intervalldauer. Auf Karten bleibt die Figur am Einstieg stehen. Ein modaler Hinweis setzt das Zeitfenster nach dem Schließen zurück. Im Kampf bestätigt das Skript die Einführung, wählt ab Sekunde 12 bis zu zweimal die markierte Aktion und reagiert auf Takt- und Abwehrfenster.
- Chromiums `--enable-precise-memory-info` liefert den belegten JS-Heap am ersten und letzten rAF in MiB. Die Speicherbereinigung erfolgte automatisch. Für die Texturzahl wurden zu denselben Zeitpunkten die Schlüssel des Phaser TextureManagers gezählt, einschließlich zuvor und im Hintergrund geladener Texturen.

Die Einzelmessungen liefen am 8. Dezember 2026 auf einem gemeinsam genutzten Rechner. Hintergrundlast und Cachezustand konnten sich über die mehrstündige Reihe ändern. Bei K4, K6 und K7 erreichte der Kampf innerhalb seines Fensters auch die Ergebnisphase. Die Kampfszene blieb bis zum Messende aktiv.

**Wachhaus Oberstadt.** Am Standardeinstieg (13, 9) auf der Route der Flurstreife entstand in beiden Profilen vor Ablauf des Zeitlimits kein gültiges 30-Sekunden-Fenster. Für den Nachlauf wurde erst der Kartenwechsel gemessen und danach die Figur auf Feld (4, 3) im westlichen Dienstraum gesetzt. Von dort liefen beide Fenster vollständig durch. Der Nachlauf und der anschließende Ortswechsel zum Leuchtturm begannen jeweils auf einem frischen Stand am Gleisfuß.

## Messwerte

Jede Karte zeigt die beiden Profile. Heap und Texturen stehen jeweils in der Reihenfolge Anfang → Ende. Bei den Kämpfen bezeichnet „Von“ die Karte, auf der die Begegnung gestartet wurde.

### K1 · Kettlegate

| Ziel | Von | CPU | FPS | p95 ms | Laden ms | Heap MiB → | Texturen → |
|---|---|---:|---:|---:|---:|---:|---:|
| Polizeirevier Kettlegate `revier` | `cw_gleisfuss` | 1× | 32,1 | 49,9 | 537 | 113,7 → 119,1 | 4194 → 4451 |
| Polizeirevier Kettlegate `revier` | `cw_gleisfuss` | 4× | 14,6 | 200,0 | 1225 | 111,5 → 112,2 | 4194 → 4212 |
| Ashgrove Lane `ashgrove` | `cw_gleisfuss` | 1× | 23,6 | 50,1 | 500 | 99,9 → 99,4 | 4198 → 4204 |
| Ashgrove Lane `ashgrove` | `cw_gleisfuss` | 4× | 16,3 | 183,3 | 1384 | 115,8 → 119,2 | 4198 → 4229 |
| Ruine von St. Ebba `ebba` | `ashgrove` | 1× | 24,4 | 50,1 | 370 | 100,5 → 113,2 | 4204 → 5162 |
| Ruine von St. Ebba `ebba` | `ashgrove` | 4× | 14,2 | 100,1 | 461 | 102,1 → 109,4 | 4272 → 5161 |
| Krypta unter St. Ebba `crypt` | `ebba` | 1× | 35,8 | 33,4 | 367 | 112,2 → 123,0 | 5161 → 5161 |
| Krypta unter St. Ebba `crypt` | `ebba` | 4× | 18,9 | 99,9 | 569 | 110,4 → 113,9 | 5161 → 5161 |
| Kanalhafen `docks` | `crypt` | 1× | 26,8 | 50,0 | 355 | 116,7 → 123,0 | 5162 → 5163 |
| Kanalhafen `docks` | `crypt` | 4× | 13,6 | 116,6 | 945 | 112,8 → 115,5 | 5163 → 5162 |
| Lagerhaus 7 `warehouse` | `docks` | 1× | 37,4 | 33,4 | 362 | 128,0 → 126,3 | 5161 → 5161 |
| Lagerhaus 7 `warehouse` | `docks` | 4× | 18,4 | 83,4 | 517 | 120,1 → 109,9 | 5161 → 5161 |
| Altmarkt `altmarkt` | `warehouse` | 1× | 29,5 | 49,9 | 407 | 123,7 → 111,4 | 5165 → 5166 |
| Altmarkt `altmarkt` | `warehouse` | 4× | 12,8 | 116,7 | 1210 | 111,6 → 112,8 | 5165 → 5165 |
| Zum Ertrunkenen Mond `tavern` | `altmarkt` | 1× | 32,8 | 33,4 | 349 | 113,6 → 115,3 | 5161 → 5162 |
| Zum Ertrunkenen Mond `tavern` | `altmarkt` | 4× | 17,5 | 83,4 | 342 | 114,6 → 117,2 | 5161 → 5162 |
| Nachtmarkt unter der Krähenbrücke `nachtmarkt` | `tavern` | 1× | 28,5 | 50,0 | 371 | 117,5 → 112,9 | 5161 → 5161 |
| Nachtmarkt unter der Krähenbrücke `nachtmarkt` | `tavern` | 4× | 13,4 | 100,1 | 621 | 119,0 → 110,9 | 5161 → 5162 |
| Nordtor-Viertel `nordtor` | `nachtmarkt` | 1× | 34,1 | 33,4 | 360 | 113,0 → 117,8 | 5164 → 5164 |
| Nordtor-Viertel `nordtor` | `nachtmarkt` | 4× | 12,6 | 116,7 | 921 | 113,8 → 116,1 | 5165 → 5164 |
| Lumen-Theater `theater` | `nordtor` | 1× | 49,4 | 33,4 | 315 | 116,2 → 110,7 | 5161 → 5162 |
| Lumen-Theater `theater` | `nordtor` | 4× | 19,1 | 83,3 | 829 | 114,1 → 118,2 | 5161 → 5161 |
| Uhrturm am Nordtor `uhrturm` | `theater` | 1× | 47,1 | 33,4 | 323 | 115,6 → 115,1 | 5161 → 5161 |
| Uhrturm am Nordtor `uhrturm` | `theater` | 4× | 17,8 | 83,4 | 541 | 122,5 → 122,5 | 5161 → 5161 |
| Alte Gaskanäle `gaskanaele` | `uhrturm` | 1× | 41,8 | 33,4 | 331 | 120,0 → 119,9 | 5161 → 5161 |
| Alte Gaskanäle `gaskanaele` | `uhrturm` | 4× | 15,1 | 116,6 | 661 | 118,9 → 109,6 | 5161 → 5161 |
| Schlachthof am Nordtor `schlachthof` | `gaskanaele` | 1× | 47,3 | 33,4 | 348 | 118,0 → 112,3 | 5161 → 5161 |
| Schlachthof am Nordtor `schlachthof` | `gaskanaele` | 4× | 21,3 | 83,2 | 529 | 114,0 → 113,0 | 5161 → 5161 |
| Sternwarte am Krater `sternwarte` | `schlachthof` | 1× | 46,8 | 33,4 | 323 | 116,8 → 117,1 | 5161 → 5161 |
| Sternwarte am Krater `sternwarte` | `schlachthof` | 4× | 29,6 | 50,0 | 411 | 117,2 → 116,2 | 5161 → 5161 |
| Schwarzwasser-Marsch `marsch` | `sternwarte` | 1× | 38,4 | 33,4 | 362 | 120,0 → 121,4 | 5166 → 5166 |
| Schwarzwasser-Marsch `marsch` | `sternwarte` | 4× | 26,4 | 50,0 | 554 | 118,3 → 122,9 | 5168 → 5168 |
| Katakomben unter St. Ebba `katakomben` | `marsch` | 1× | 38,4 | 33,4 | 327 | 114,3 → 122,8 | 5166 → 5166 |
| Katakomben unter St. Ebba `katakomben` | `marsch` | 4× | 24,4 | 50,1 | 429 | 123,1 → 123,4 | 5163 → 5163 |
| Pestgassen (Quarantäne) `pestgassen` | `katakomben` | 1× | 34,7 | 33,4 | 326 | 117,6 → 125,3 | 5168 → 5168 |
| Pestgassen (Quarantäne) `pestgassen` | `katakomben` | 4× | 22,3 | 50,1 | 517 | 125,1 → 121,0 | 5164 → 5164 |
| Kraterwald `kraterwald` | `pestgassen` | 1× | 37,2 | 33,4 | 349 | 119,3 → 116,0 | 5163 → 5163 |
| Kraterwald `kraterwald` | `pestgassen` | 4× | 27,3 | 50,0 | 523 | 114,2 → 122,0 | 5164 → 5164 |
| Ankerhof `ankerhof` | `kraterwald` | 1× | 38,5 | 33,4 | 322 | 123,0 → 119,1 | 5162 → 5162 |
| Ankerhof `ankerhof` | `kraterwald` | 4× | 31,1 | 33,4 | 396 | 128,6 → 122,8 | 5163 → 5164 |
| Rostkapelle `rostkapelle` | `ankerhof` | 1× | 47,2 | 33,4 | 318 | 123,9 → 116,2 | 5162 → 5162 |
| Rostkapelle `rostkapelle` | `ankerhof` | 4× | 36,7 | 33,4 | 341 | 127,4 → 121,8 | 5162 → 5162 |
| Haus Morrow `haus_morrow` | `rostkapelle` | 1× | 54,5 | 33,3 | 313 | 120,4 → 125,1 | 5162 → 5162 |
| Haus Morrow `haus_morrow` | `rostkapelle` | 4× | 39,5 | 33,4 | 362 | 125,9 → 111,1 | 5162 → 5162 |
| Putzmacherei Grau `schleierhaus` | `haus_morrow` | 1× | 46,3 | 33,4 | 325 | 126,5 → 114,2 | 5162 → 5162 |
| Putzmacherei Grau `schleierhaus` | `haus_morrow` | 4× | 35,1 | 33,4 | 381 | 115,6 → 113,7 | 5162 → 5162 |
| Glockengießerei Brannock `giesserei` | `schleierhaus` | 1× | 45,8 | 33,4 | 311 | 119,3 → 114,9 | 5162 → 5162 |
| Glockengießerei Brannock `giesserei` | `schleierhaus` | 4× | 34,2 | 33,4 | 364 | 118,6 → 115,2 | 5162 → 5162 |
| Haus Vey in Ashgrove `haus_vey` | `giesserei` | 1× | 50,9 | 33,4 | 305 | 119,7 → 127,6 | 5162 → 5162 |
| Haus Vey in Ashgrove `haus_vey` | `giesserei` | 4× | 37,2 | 33,4 | 352 | 119,8 → 125,0 | 5162 → 5162 |
| Resonanzkammer unter der Gießerei `resonanzkammer` | `haus_vey` | 1× | 40,0 | 33,4 | 319 | 117,5 → 130,7 | 5162 → 5162 |
| Resonanzkammer unter der Gießerei `resonanzkammer` | `haus_vey` | 4× | 33,8 | 33,4 | 368 | 129,2 → 123,9 | 5162 → 5162 |
| Atelier Whitlock am Altmarkt `atelier` | `resonanzkammer` | 1× | 35,8 | 33,4 | 336 | 135,2 → 118,8 | 5162 → 5162 |
| Atelier Whitlock am Altmarkt `atelier` | `resonanzkammer` | 4× | 37,0 | 33,4 | 367 | 114,2 → 121,8 | 5162 → 5162 |
| Ballsaal der Villa Ashcombe `ballsaal` | `atelier` | 1× | 30,4 | 33,4 | 332 | 123,5 → 141,0 | 5162 → 5162 |
| Ballsaal der Villa Ashcombe `ballsaal` | `atelier` | 4× | 30,1 | 50,0 | 380 | 126,5 → 124,5 | 5162 → 5162 |
| Spiegelkabinett am Nordtor `spiegelkabinett` | `ballsaal` | 1× | 32,2 | 33,4 | 348 | 118,7 → 128,9 | 5162 → 5162 |
| Spiegelkabinett am Nordtor `spiegelkabinett` | `ballsaal` | 4× | 34,1 | 33,4 | 341 | 129,3 → 121,7 | 5162 → 5162 |
| Kontor Thorne am Altmarkt `kontor_thorne` | `spiegelkabinett` | 1× | 33,6 | 33,4 | 335 | 133,3 → 131,3 | 5162 → 5162 |
| Kontor Thorne am Altmarkt `kontor_thorne` | `spiegelkabinett` | 4× | 35,3 | 33,4 | 368 | 126,4 → 111,7 | 5162 → 5162 |
| Waisenhaus St. Brigid `waisenhaus` | `kontor_thorne` | 1× | 35,2 | 33,4 | 345 | 136,1 → 113,2 | 5162 → 5162 |
| Waisenhaus St. Brigid `waisenhaus` | `kontor_thorne` | 4× | 35,3 | 33,4 | 372 | 116,5 → 119,0 | 5162 → 5162 |
| Keller unter St. Brigid `traumkeller` | `waisenhaus` | 1× | 32,9 | 33,4 | 349 | 118,0 → 124,3 | 5162 → 5162 |
| Keller unter St. Brigid `traumkeller` | `waisenhaus` | 4× | 34,4 | 33,4 | 377 | 123,5 → 129,0 | 5162 → 5162 |
| Pfandhaus Crane `pfandhaus` | `traumkeller` | 1× | 38,6 | 33,4 | 353 | 128,2 → 127,0 | 5162 → 5163 |
| Pfandhaus Crane `pfandhaus` | `traumkeller` | 4× | 39,0 | 33,4 | 417 | 117,1 → 126,1 | 5162 → 5163 |
| Bestattungen Quint `bestatter` | `pfandhaus` | 1× | 36,6 | 33,4 | 325 | 130,8 → 115,0 | 5162 → 5162 |
| Bestattungen Quint `bestatter` | `pfandhaus` | 4× | 38,0 | 33,4 | 371 | 129,9 → 121,3 | 5162 → 5162 |
| Hafenmeisterei `hafenmeisterei` | `bestatter` | 1× | 39,1 | 33,4 | 348 | 119,0 → 119,1 | 5162 → 5162 |
| Hafenmeisterei `hafenmeisterei` | `bestatter` | 4× | 40,3 | 33,4 | 368 | 125,3 → 118,9 | 5162 → 5162 |
| Verlassene Mietwohnung `mietskaserne` | `hafenmeisterei` | 1× | 36,7 | 33,4 | 325 | 123,0 → 119,5 | 5162 → 5162 |
| Verlassene Mietwohnung `mietskaserne` | `hafenmeisterei` | 4× | 38,2 | 33,4 | 372 | 123,0 → 118,9 | 5162 → 5162 |
| Revier, hinterer Flügel `revier_fluegel` | `mietskaserne` | 1× | 42,6 | 33,4 | 360 | 123,7 → 121,6 | 5162 → 5162 |
| Revier, hinterer Flügel `revier_fluegel` | `mietskaserne` | 4× | 41,9 | 33,4 | 373 | 123,0 → 117,9 | 5162 → 5162 |
| Dein Büro `buero` | `revier_fluegel` | 1× | 42,8 | 33,4 | 356 | 126,2 → 114,8 | 5162 → 5162 |
| Dein Büro `buero` | `revier_fluegel` | 4× | 43,7 | 33,4 | 402 | 119,2 → 121,6 | 5162 → 5162 |
| Gewölbe der Stillen Waage `treffen_waage` | `buero` | 1× | 38,1 | 33,4 | 341 | 119,1 → 127,7 | 5162 → 5163 |
| Gewölbe der Stillen Waage `treffen_waage` | `buero` | 4× | 36,9 | 33,4 | 364 | 125,8 → 127,3 | 5162 → 5162 |
| Hinterzimmer des Kreidezirkels `treffen_kreide` | `treffen_waage` | 1× | 49,1 | 33,4 | 321 | 132,2 → 130,4 | 5162 → 5162 |
| Hinterzimmer des Kreidezirkels `treffen_kreide` | `treffen_waage` | 4× | 39,0 | 33,4 | 345 | 117,6 → 119,6 | 5162 → 5163 |
| Kohlenschuppen der Rußgesellschaft `treffen_russ` | `treffen_kreide` | 1× | 48,8 | 33,4 | 315 | 134,7 → 117,9 | 5162 → 5163 |
| Kohlenschuppen der Rußgesellschaft `treffen_russ` | `treffen_kreide` | 4× | 38,7 | 33,4 | 347 | 123,7 → 119,0 | 5162 → 5162 |
| Nebelseite: Altmarkt `ns_altmarkt` | `treffen_russ` | 1× | 40,3 | 33,4 | 333 | 124,9 → 137,0 | 5165 → 5165 |
| Nebelseite: Altmarkt `ns_altmarkt` | `treffen_russ` | 4× | 31,3 | 33,4 | 429 | 126,0 → 126,7 | 5165 → 5165 |
| Nebelseite: Sternwarte am Krater `ns_sternwarte` | `ns_altmarkt` | 1× | 45,6 | 33,4 | 315 | 141,9 → 136,8 | 5163 → 5163 |
| Nebelseite: Sternwarte am Krater `ns_sternwarte` | `ns_altmarkt` | 4× | 38,3 | 33,4 | 383 | 131,8 → 136,9 | 5163 → 5163 |
| Nebelseite: Katakomben unter St. Ebba `ns_katakomben` | `ns_sternwarte` | 1× | 45,6 | 33,4 | 329 | 142,5 → 140,3 | 5163 → 5163 |
| Nebelseite: Katakomben unter St. Ebba `ns_katakomben` | `ns_sternwarte` | 4× | 35,1 | 33,4 | 414 | 142,2 → 120,2 | 5163 → 5163 |

### K2 · Wexmoor

| Ziel | Von | CPU | FPS | p95 ms | Laden ms | Heap MiB → | Texturen → |
|---|---|---:|---:|---:|---:|---:|---:|
| Keller der Lichtlosen `treffen_lichtlose` | `revier` | 1× | 35,0 | 33,4 | 418 | 103,3 → 113,8 | 4514 → 5161 |
| Keller der Lichtlosen `treffen_lichtlose` | `revier` | 4× | 11,5 | 150,0 | 594 | 103,3 → 108,8 | 4286 → 5162 |
| Salzspeicher der Salzbrüder `treffen_salz` | `cw_gleisfuss` | 1× | 48,0 | 33,4 | 532 | 112,9 → 99,5 | 4194 → 4371 |
| Salzspeicher der Salzbrüder `treffen_salz` | `cw_gleisfuss` | 4× | 25,8 | 133,3 | 996 | 125,0 → 121,8 | 4194 → 4230 |
| Der trockene Namensschrein `treffen_namensgilde` | `treffen_salz` | 1× | 49,2 | 33,4 | 335 | 101,8 → 113,0 | 4399 → 5162 |
| Der trockene Namensschrein `treffen_namensgilde` | `treffen_salz` | 4× | 29,6 | 66,7 | 277 | 128,0 → 132,5 | 4273 → 5161 |
| Güterbahnhof Wexmoor `wx_bahnhof` | `treffen_namensgilde` | 1× | 37,6 | 33,4 | 349 | 114,1 → 116,9 | 5163 → 5163 |
| Güterbahnhof Wexmoor `wx_bahnhof` | `treffen_namensgilde` | 4× | 25,7 | 50,1 | 530 | 141,0 → 110,4 | 5163 → 5162 |
| Torfstich am Moorrand `wx_torfstich` | `wx_bahnhof` | 1× | 48,7 | 33,4 | 330 | 116,4 → 119,6 | 5162 → 5162 |
| Torfstich am Moorrand `wx_torfstich` | `wx_bahnhof` | 4× | 31,6 | 33,4 | 436 | 112,3 → 112,7 | 5162 → 5162 |
| Dein Unterschlupf `wx_kahn` | `wx_torfstich` | 1× | 60,0 | 16,7 | 324 | 118,9 → 118,8 | 5161 → 5161 |
| Dein Unterschlupf `wx_kahn` | `wx_torfstich` | 4× | 39,6 | 33,4 | 441 | 114,4 → 115,7 | 5161 → 5161 |
| Wachhaus, Zelle 3 `wx_zelle` | `wx_kahn` | 1× | 60,0 | 16,8 | 331 | 123,0 → 120,6 | 5161 → 5161 |
| Wachhaus, Zelle 3 `wx_zelle` | `wx_kahn` | 4× | 48,1 | 33,4 | 364 | 116,1 → 111,1 | 5161 → 5161 |
| Salzmarkt `wx_salzmarkt` | `wx_zelle` | 1× | 34,5 | 33,4 | 350 | 113,6 → 123,4 | 5165 → 5166 |
| Salzmarkt `wx_salzmarkt` | `wx_zelle` | 4× | 23,7 | 50,1 | 504 | 111,9 → 117,3 | 5164 → 5164 |
| Bojenhafen `wx_bojenhafen` | `wx_salzmarkt` | 1× | 39,0 | 33,4 | 325 | 132,0 → 124,4 | 5164 → 5164 |
| Bojenhafen `wx_bojenhafen` | `wx_salzmarkt` | 4× | 27,2 | 50,0 | 455 | 118,1 → 111,9 | 5163 → 5164 |
| Oberstadt `wx_oberstadt` | `wx_bojenhafen` | 1× | 33,9 | 33,4 | 324 | 117,0 → 124,7 | 5165 → 5166 |
| Oberstadt `wx_oberstadt` | `wx_bojenhafen` | 4× | 23,0 | 50,1 | 444 | 113,0 → 119,4 | 5165 → 5165 |
| Altes Pfahldorf `wx_pfahldorf` | `wx_oberstadt` | 1× | 41,1 | 33,4 | 367 | 118,7 → 117,7 | 5163 → 5162 |
| Altes Pfahldorf `wx_pfahldorf` | `wx_oberstadt` | 4× | 28,6 | 50,0 | 402 | 117,7 → 122,2 | 5163 → 5163 |
| Akademie der Sternkunde `wx_akademie` | `wx_pfahldorf` | 1× | 59,3 | 16,8 | 327 | 123,9 → 112,1 | 5161 → 5161 |
| Akademie der Sternkunde `wx_akademie` | `wx_pfahldorf` | 4× | 41,2 | 33,4 | 388 | 120,0 → 109,9 | 5161 → 5161 |
| Haus von Mr. Lucent `wx_lucent` | `wx_akademie` | 1× | 60,0 | 16,8 | 313 | 116,5 → 122,7 | 5161 → 5161 |
| Haus von Mr. Lucent `wx_lucent` | `wx_akademie` | 4× | 46,5 | 33,4 | 391 | 112,3 → 112,7 | 5161 → 5161 |
| Das Vergessmoor `wx_vergessmoor` | `wx_lucent` | 1× | 37,6 | 33,4 | 363 | 116,7 → 118,9 | 5169 → 5169 |
| Das Vergessmoor `wx_vergessmoor` | `wx_lucent` | 4× | 25,9 | 50,0 | 538 | 116,0 → 115,9 | 5168 → 5168 |
| Wachhaus Oberstadt `wx_wachhaus` | `cw_gleisfuss` | 1× | 50,6 | 33,4 | 515 | 115,7 → 101,6 | 4196 → 4539 |
| Wachhaus Oberstadt `wx_wachhaus` | `cw_gleisfuss` | 4× | 25,8 | 133,3 | 1088 | 110,2 → 123,9 | 4196 → 4272 |
| Der Leuchtturm `wx_leuchtturm` | `cw_gleisfuss` | 1× | 39,1 | 33,4 | 606 | 115,5 → 103,7 | 4212 → 4483 |
| Der Leuchtturm `wx_leuchtturm` | `cw_gleisfuss` | 4× | 20,5 | 150,0 | 1404 | 126,1 → 100,9 | 4216 → 4246 |
| Das Salzwatt `wx_salzwatt` | `wx_leuchtturm` | 1× | 34,2 | 33,4 | 470 | 106,2 → 130,9 | 4516 → 5168 |
| Das Salzwatt `wx_salzwatt` | `wx_leuchtturm` | 4× | 19,9 | 83,3 | 524 | 116,6 → 110,8 | 4299 → 5167 |
| Zur Ertrunkenen Glocke `wx_glocke` | `wx_salzwatt` | 1× | 59,9 | 16,8 | 345 | 138,0 → 109,8 | 5162 → 5162 |
| Zur Ertrunkenen Glocke `wx_glocke` | `wx_salzwatt` | 4× | 43,4 | 33,4 | 444 | 112,1 → 113,2 | 5162 → 5162 |
| Die Versunkene Altstadt `wx_altstadt` | `wx_glocke` | 1× | 41,3 | 33,4 | 345 | 111,5 → 112,7 | 5170 → 5170 |
| Die Versunkene Altstadt `wx_altstadt` | `wx_glocke` | 4× | 28,5 | 50,0 | 458 | 115,7 → 117,6 | 5172 → 5172 |
| Der Floßfriedhof `wx_flossfriedhof` | `wx_altstadt` | 1× | 36,1 | 33,4 | 331 | 116,5 → 117,4 | 5163 → 5163 |
| Der Floßfriedhof `wx_flossfriedhof` | `wx_altstadt` | 4× | 27,5 | 50,0 | 397 | 117,9 → 113,7 | 5163 → 5163 |
| Das Lichtamt `wx_lichtamt` | `wx_flossfriedhof` | 1× | 45,5 | 33,4 | 330 | 116,8 → 111,5 | 5165 → 5165 |
| Das Lichtamt `wx_lichtamt` | `wx_flossfriedhof` | 4× | 31,1 | 33,4 | 420 | 112,2 → 115,5 | 5165 → 5165 |
| Die Torfbrüche `wx_torfbrueche` | `wx_lichtamt` | 1× | 43,3 | 33,4 | 342 | 114,4 → 114,3 | 5164 → 5164 |
| Die Torfbrüche `wx_torfbrueche` | `wx_lichtamt` | 4× | 30,6 | 33,4 | 420 | 121,7 → 121,3 | 5164 → 5164 |
| Nebelseite: Salzmarkt `ns_salzmarkt` | `wx_torfbrueche` | 1× | 40,1 | 33,4 | 364 | 120,6 → 112,9 | 5163 → 5163 |
| Nebelseite: Salzmarkt `ns_salzmarkt` | `wx_torfbrueche` | 4× | 29,3 | 49,9 | 438 | 120,7 → 114,9 | 5163 → 5163 |
| Nebelseite: Der Floßfriedhof `ns_flossfriedhof` | `ns_salzmarkt` | 1× | 52,7 | 33,3 | 326 | 118,6 → 117,4 | 5163 → 5163 |
| Nebelseite: Der Floßfriedhof `ns_flossfriedhof` | `ns_salzmarkt` | 4× | 35,5 | 33,4 | 410 | 112,7 → 118,4 | 5163 → 5163 |
| Nebelseite: Die Torfbrüche `ns_torfbrueche` | `ns_flossfriedhof` | 1× | 53,2 | 33,4 | 318 | 117,2 → 119,2 | 5163 → 5163 |
| Nebelseite: Die Torfbrüche `ns_torfbrueche` | `ns_flossfriedhof` | 4× | 36,1 | 33,4 | 380 | 116,8 → 114,6 | 5163 → 5163 |
| Dein Haus in Wexmoor `haus_wexmoor` | `ns_torfbrueche` | 1× | 60,0 | 16,7 | 319 | 117,0 → 115,9 | 5162 → 5162 |
| Dein Haus in Wexmoor `haus_wexmoor` | `ns_torfbrueche` | 4× | 45,2 | 33,4 | 386 | 119,6 → 109,9 | 5162 → 5162 |

### K3 · Dunscar

| Ziel | Von | CPU | FPS | p95 ms | Laden ms | Heap MiB → | Texturen → |
|---|---|---:|---:|---:|---:|---:|---:|
| Stille Waage unter dem Runddepot `treffen_schichtbund` | `treffen_lichtlose` | 1× | 31,3 | 33,4 | 368 | 112,4 → 114,3 | 5161 → 5162 |
| Stille Waage unter dem Runddepot `treffen_schichtbund` | `treffen_lichtlose` | 4× | 19,0 | 66,8 | 626 | 110,1 → 111,6 | 5161 → 5161 |
| Rußgesellschaft im Kalten Ofen `treffen_kalkofen` | `cw_gleisfuss` | 1× | 41,3 | 33,4 | 537 | 112,5 → 102,1 | 4194 → 4539 |
| Rußgesellschaft im Kalten Ofen `treffen_kalkofen` | `cw_gleisfuss` | 4× | 23,3 | 133,4 | 1000 | 111,6 → 128,1 | 4194 → 4236 |
| Kreidezirkel im Stummen Stellwerk `treffen_stellwerk` | `treffen_kalkofen` | 1× | 50,4 | 33,4 | 344 | 104,1 → 110,3 | 4570 → 5161 |
| Kreidezirkel im Stummen Stellwerk `treffen_stellwerk` | `treffen_kalkofen` | 4× | 28,6 | 66,7 | 425 | 103,6 → 108,1 | 4277 → 5161 |
| Salzbrüder im alten Streusalzspeicher `treffen_salzds` | `treffen_stellwerk` | 1× | 52,4 | 33,4 | 325 | 115,6 → 112,2 | 5161 → 5161 |
| Salzbrüder im alten Streusalzspeicher `treffen_salzds` | `treffen_stellwerk` | 4× | 36,7 | 33,4 | 389 | 109,3 → 111,7 | 5161 → 5161 |
| Endbahnhof `ds_endbahnhof` | `treffen_salzds` | 1× | 35,7 | 33,4 | 346 | 113,2 → 116,0 | 5167 → 5167 |
| Endbahnhof `ds_endbahnhof` | `treffen_salzds` | 4× | 24,0 | 50,1 | 544 | 113,1 → 117,0 | 5167 → 5169 |
| Schwellenring `ds_schwellenring` | `ds_endbahnhof` | 1× | 34,1 | 33,4 | 369 | 121,2 → 111,6 | 5171 → 5171 |
| Schwellenring `ds_schwellenring` | `ds_endbahnhof` | 4× | 24,1 | 50,1 | 570 | 118,2 → 110,2 | 5171 → 5171 |
| Arbeiterbogen `ds_arbeiterbogen` | `ds_schwellenring` | 1× | 35,6 | 33,4 | 348 | 113,3 → 115,0 | 5170 → 5171 |
| Arbeiterbogen `ds_arbeiterbogen` | `ds_schwellenring` | 4× | 24,3 | 50,1 | 513 | 114,0 → 117,0 | 5171 → 5172 |
| Kalkmarkt `ds_kalkmarkt` | `ds_arbeiterbogen` | 1× | 35,5 | 33,4 | 336 | 118,4 → 112,1 | 5172 → 5173 |
| Kalkmarkt `ds_kalkmarkt` | `ds_arbeiterbogen` | 4× | 23,5 | 50,1 | 480 | 119,6 → 117,4 | 5172 → 5172 |
| Bruchstufen `ds_bruchstufen` | `ds_kalkmarkt` | 1× | 35,6 | 33,4 | 334 | 115,2 → 120,7 | 5170 → 5170 |
| Bruchstufen `ds_bruchstufen` | `ds_kalkmarkt` | 4× | 24,9 | 50,1 | 473 | 120,3 → 125,2 | 5170 → 5171 |
| Signalhang `ds_signalhang` | `ds_bruchstufen` | 1× | 35,1 | 33,4 | 341 | 117,4 → 124,1 | 5172 → 5173 |
| Signalhang `ds_signalhang` | `ds_bruchstufen` | 4× | 24,0 | 50,1 | 501 | 136,2 → 129,3 | 5172 → 5172 |
| Pfiffs Speisewagen `ds_speisewagen` | `ds_signalhang` | 1× | 58,8 | 16,8 | 332 | 126,4 → 124,0 | 5165 → 5165 |
| Pfiffs Speisewagen `ds_speisewagen` | `ds_signalhang` | 4× | 40,2 | 33,4 | 429 | 138,9 → 120,1 | 5165 → 5165 |
| Runddepot `ds_runddepot` | `ds_speisewagen` | 1× | 56,7 | 33,3 | 305 | 121,7 → 127,4 | 5161 → 5161 |
| Runddepot `ds_runddepot` | `ds_speisewagen` | 4× | 38,5 | 33,4 | 373 | 125,3 → 120,4 | 5161 → 5161 |
| Klangprüfhaus `ds_pruefhaus` | `ds_runddepot` | 1× | 59,9 | 16,7 | 321 | 132,5 → 114,1 | 5161 → 5161 |
| Klangprüfhaus `ds_pruefhaus` | `ds_runddepot` | 4× | 43,8 | 33,4 | 377 | 125,1 → 115,5 | 5161 → 5161 |
| Zur letzten Schicht `ds_teesaal` | `ds_pruefhaus` | 1× | 59,7 | 16,8 | 332 | 119,3 → 115,8 | 5161 → 5161 |
| Zur letzten Schicht `ds_teesaal` | `ds_pruefhaus` | 4× | 40,7 | 33,4 | 401 | 120,4 → 122,6 | 5161 → 5161 |
| Altes Lohnbüro `ds_lohnbuero` | `ds_teesaal` | 1× | 59,7 | 16,7 | 333 | 120,4 → 125,7 | 5161 → 5162 |
| Altes Lohnbüro `ds_lohnbuero` | `ds_teesaal` | 4× | 42,9 | 33,4 | 355 | 126,9 → 117,2 | 5161 → 5161 |
| Nachtzug: Personenwagen `ds_nachtzug_wagen` | `ds_lohnbuero` | 1× | 59,8 | 16,8 | 329 | 117,3 → 109,8 | 5161 → 5161 |
| Nachtzug: Personenwagen `ds_nachtzug_wagen` | `ds_lohnbuero` | 4× | 42,2 | 33,4 | 379 | 121,5 → 114,2 | 5161 → 5161 |
| Nachtzug: Führerstand `ds_nachtzug_lok` | `ds_nachtzug_wagen` | 1× | 59,8 | 16,8 | 324 | 114,2 → 111,4 | 5161 → 5161 |
| Nachtzug: Führerstand `ds_nachtzug_lok` | `ds_nachtzug_wagen` | 4× | 42,2 | 33,4 | 349 | 118,5 → 114,9 | 5161 → 5161 |
| Rangierwüste `ds_rangierwueste` | `ds_nachtzug_lok` | 1× | 35,3 | 33,4 | 362 | 122,6 → 129,6 | 5164 → 5164 |
| Rangierwüste `ds_rangierwueste` | `ds_nachtzug_lok` | 4× | 23,2 | 50,1 | 546 | 126,0 → 125,2 | 5168 → 5168 |
| Klopfbruch `ds_klopfbruch` | `ds_rangierwueste` | 1× | 35,5 | 33,4 | 337 | 130,3 → 125,9 | 5166 → 5166 |
| Klopfbruch `ds_klopfbruch` | `ds_rangierwueste` | 4× | 25,7 | 50,1 | 488 | 125,5 → 126,8 | 5167 → 5167 |
| Rufschlucht `ds_rufschlucht` | `ds_klopfbruch` | 1× | 39,3 | 33,4 | 326 | 122,4 → 125,7 | 5165 → 5165 |
| Rufschlucht `ds_rufschlucht` | `ds_klopfbruch` | 4× | 27,3 | 50,0 | 451 | 123,1 → 121,2 | 5168 → 5168 |
| Letzter Bahnsteig `ds_letzter_bahnsteig` | `ds_rufschlucht` | 1× | 35,8 | 33,4 | 337 | 119,2 → 117,6 | 5164 → 5164 |
| Letzter Bahnsteig `ds_letzter_bahnsteig` | `ds_rufschlucht` | 4× | 24,5 | 50,1 | 445 | 130,0 → 117,2 | 5164 → 5164 |
| Unterschicht `ds_unterschicht` | `ds_letzter_bahnsteig` | 1× | 38,7 | 33,4 | 319 | 130,9 → 112,2 | 5165 → 5165 |
| Unterschicht `ds_unterschicht` | `ds_letzter_bahnsteig` | 4× | 26,3 | 50,0 | 484 | 129,9 → 131,8 | 5166 → 5166 |
| Schlackengrube `ds_schlackengrube` | `ds_unterschicht` | 1× | 34,2 | 33,4 | 352 | 127,0 → 117,1 | 5175 → 5175 |
| Schlackengrube `ds_schlackengrube` | `ds_unterschicht` | 4× | 24,2 | 50,1 | 459 | 145,5 → 131,2 | 5173 → 5173 |
| Gasthaus „Zum Prellbock“ `ds_gasthaus` | `ds_schlackengrube` | 1× | 59,0 | 16,8 | 337 | 128,2 → 133,4 | 5166 → 5167 |
| Gasthaus „Zum Prellbock“ `ds_gasthaus` | `ds_schlackengrube` | 4× | 43,1 | 33,4 | 432 | 141,9 → 136,7 | 5167 → 5166 |
| Kalkapotheke `ds_apotheke` | `ds_gasthaus` | 1× | 60,0 | 16,7 | 326 | 137,9 → 133,4 | 5163 → 5163 |
| Kalkapotheke `ds_apotheke` | `ds_gasthaus` | 4× | 44,3 | 33,4 | 375 | 140,9 → 128,3 | 5163 → 5163 |
| Nebelseite: Endbahnhof `ns_bahnhof` | `ds_apotheke` | 1× | 53,9 | 33,3 | 319 | 138,7 → 135,6 | 5163 → 5163 |
| Nebelseite: Endbahnhof `ns_bahnhof` | `ds_apotheke` | 4× | 35,3 | 33,4 | 375 | 133,5 → 137,8 | 5163 → 5163 |
| Nebelseite: Schwellenring `ns_schwellenring` | `ns_bahnhof` | 1× | 52,8 | 33,3 | 331 | 142,1 → 139,2 | 5163 → 5163 |
| Nebelseite: Schwellenring `ns_schwellenring` | `ns_bahnhof` | 4× | 35,6 | 33,4 | 387 | 143,8 → 139,8 | 5163 → 5163 |
| Nebelseite: Pfiffs Speisewagen `ns_speisewagen` | `ns_schwellenring` | 1× | 59,2 | 16,8 | 332 | 139,4 → 126,9 | 5163 → 5163 |
| Nebelseite: Pfiffs Speisewagen `ns_speisewagen` | `ns_schwellenring` | 4× | 41,4 | 33,4 | 397 | 113,1 → 123,2 | 5163 → 5163 |
| Dein Haus in Dunscar `haus_dunscar` | `ns_speisewagen` | 1× | 60,0 | 16,7 | 339 | 131,5 → 135,6 | 5162 → 5162 |
| Dein Haus in Dunscar `haus_dunscar` | `ns_speisewagen` | 4× | 46,8 | 33,4 | 367 | 127,7 → 121,2 | 5162 → 5162 |

### K4 · Himmelsstadt und Calderwick

| Ziel | Von | CPU | FPS | p95 ms | Laden ms | Heap MiB → | Texturen → |
|---|---|---:|---:|---:|---:|---:|---:|
| Gleisfuß `cw_gleisfuss` | `treffen_schichtbund` | 1× | 27,9 | 50,0 | 443 | 118,9 → 114,1 | 5162 → 5162 |
| Gleisfuß `cw_gleisfuss` | `treffen_schichtbund` | 4× | 16,7 | 83,3 | 906 | 112,8 → 116,0 | 5163 → 5163 |
| Setzergasse `cw_setzergasse` | `cw_gleisfuss` | 1× | 34,3 | 33,4 | 526 | 118,1 → 117,8 | 4194 → 4497 |
| Setzergasse `cw_setzergasse` | `cw_gleisfuss` | 4× | 18,9 | 150,0 | 1068 | 117,2 → 100,5 | 4196 → 4265 |
| Quittungsmarkt `cw_quittungsmarkt` | `cw_setzergasse` | 1× | 39,6 | 33,4 | 373 | 131,8 → 131,3 | 4526 → 5162 |
| Quittungsmarkt `cw_quittungsmarkt` | `cw_setzergasse` | 4× | 23,4 | 66,7 | 464 | 115,1 → 111,1 | 4311 → 5161 |
| Röhrenhof `cw_roehrenhof` | `cw_quittungsmarkt` | 1× | 39,4 | 33,4 | 338 | 113,3 → 131,1 | 5162 → 5162 |
| Röhrenhof `cw_roehrenhof` | `cw_quittungsmarkt` | 4× | 27,6 | 50,0 | 483 | 112,3 → 114,0 | 5163 → 5163 |
| Witwenterrasse `cw_witwenterrasse` | `cw_roehrenhof` | 1× | 41,2 | 33,4 | 322 | 142,0 → 138,6 | 5161 → 5162 |
| Witwenterrasse `cw_witwenterrasse` | `cw_roehrenhof` | 4× | 28,4 | 50,0 | 445 | 117,8 → 110,0 | 5161 → 5161 |
| Kronenarchiv `cw_kronenarchiv` | `cw_witwenterrasse` | 1× | 38,8 | 33,4 | 338 | 117,4 → 115,7 | 5162 → 5161 |
| Kronenarchiv `cw_kronenarchiv` | `cw_witwenterrasse` | 4× | 27,0 | 50,0 | 442 | 113,0 → 112,5 | 5161 → 5161 |
| Klammers Buchbinderei `cw_buchbinderei` | `cw_kronenarchiv` | 1× | 49,5 | 33,4 | 334 | 121,5 → 111,8 | 5161 → 5161 |
| Klammers Buchbinderei `cw_buchbinderei` | `cw_kronenarchiv` | 4× | 35,6 | 33,4 | 401 | 117,8 → 116,3 | 5161 → 5161 |
| Gepäckhalle `cw_gepaeckhalle` | `cw_buchbinderei` | 1× | 50,4 | 33,4 | 320 | 116,3 → 133,2 | 5161 → 5161 |
| Gepäckhalle `cw_gepaeckhalle` | `cw_buchbinderei` | 4× | 36,0 | 33,4 | 378 | 120,7 → 110,7 | 5161 → 5161 |
| Lotties Pfandhaus `cw_pfandhaus` | `cw_gepaeckhalle` | 1× | 50,2 | 33,4 | 320 | 138,2 → 109,7 | 5161 → 5162 |
| Lotties Pfandhaus `cw_pfandhaus` | `cw_gepaeckhalle` | 4× | 35,8 | 33,4 | 389 | 115,6 → 116,3 | 5161 → 5161 |
| Sortierhalle `cw_sortierhalle` | `cw_pfandhaus` | 1× | 49,5 | 33,4 | 327 | 110,7 → 111,8 | 5161 → 5161 |
| Sortierhalle `cw_sortierhalle` | `cw_pfandhaus` | 4× | 36,1 | 33,4 | 378 | 114,3 → 114,8 | 5161 → 5161 |
| Gemeinschaftsküche `cw_kueche` | `cw_sortierhalle` | 1× | 49,1 | 33,4 | 333 | 113,2 → 114,9 | 5161 → 5161 |
| Gemeinschaftsküche `cw_kueche` | `cw_sortierhalle` | 4× | 35,1 | 33,4 | 398 | 119,7 → 110,4 | 5161 → 5161 |
| Archivsaal `cw_archivsaal` | `cw_kueche` | 1× | 48,1 | 33,4 | 307 | 115,5 → 111,2 | 5161 → 5161 |
| Archivsaal `cw_archivsaal` | `cw_kueche` | 4× | 35,0 | 33,4 | 373 | 111,0 → 112,1 | 5161 → 5161 |
| Direktorenvilla `cw_villa` | `cw_archivsaal` | 1× | 48,3 | 33,4 | 314 | 112,1 → 111,3 | 5161 → 5161 |
| Direktorenvilla `cw_villa` | `cw_archivsaal` | 4× | 35,4 | 33,4 | 359 | 112,5 → 113,5 | 5161 → 5161 |
| Druckkammer `cw_druckkammer` | `cw_villa` | 1× | 49,5 | 33,4 | 321 | 112,1 → 114,3 | 5161 → 5161 |
| Druckkammer `cw_druckkammer` | `cw_villa` | 4× | 35,5 | 33,4 | 381 | 114,2 → 117,9 | 5161 → 5161 |
| Alte Setzerei `cw_alte_setzerei` | `cw_druckkammer` | 1× | 47,1 | 33,4 | 342 | 115,8 → 113,0 | 5163 → 5163 |
| Alte Setzerei `cw_alte_setzerei` | `cw_druckkammer` | 4× | 31,6 | 49,9 | 495 | 119,2 → 110,1 | 5163 → 5163 |
| Sortiergrube `cw_sortiergrube` | `cw_alte_setzerei` | 1× | 51,0 | 33,4 | 327 | 112,7 → 112,4 | 5162 → 5162 |
| Sortiergrube `cw_sortiergrube` | `cw_alte_setzerei` | 4× | 34,0 | 33,4 | 412 | 112,9 → 116,0 | 5162 → 5162 |
| Nullfundament `cw_nullfundament` | `cw_sortiergrube` | 1× | 49,5 | 33,4 | 331 | 119,2 → 114,7 | 5163 → 5163 |
| Nullfundament `cw_nullfundament` | `cw_sortiergrube` | 4× | 33,8 | 33,4 | 414 | 114,9 → 121,1 | 5163 → 5163 |
| Landstraße `reise_landstrasse` | `cw_nullfundament` | 1× | 54,9 | 33,3 | 327 | 114,1 → 117,9 | 5162 → 5162 |
| Landstraße `reise_landstrasse` | `cw_nullfundament` | 4× | 35,7 | 33,4 | 397 | 118,5 → 123,1 | 5163 → 5163 |
| Das Dunkelglasviertel `o3_laterne` | `reise_landstrasse` | 1× | 37,9 | 33,4 | 369 | 120,9 → 119,3 | 5175 → 5174 |
| Das Dunkelglasviertel `o3_laterne` | `reise_landstrasse` | 4× | 25,7 | 50,1 | 549 | 125,4 → 114,0 | 5174 → 5174 |
| Das Garnviertel `o3_faden` | `o3_laterne` | 1× | 41,9 | 33,4 | 344 | 124,1 → 122,5 | 5174 → 5174 |
| Das Garnviertel `o3_faden` | `o3_laterne` | 4× | 27,7 | 50,0 | 478 | 118,1 → 115,2 | 5174 → 5174 |
| Das Larvenviertel `o3_maske` | `o3_faden` | 1× | 42,2 | 33,4 | 317 | 119,5 → 121,2 | 5174 → 5175 |
| Das Larvenviertel `o3_maske` | `o3_faden` | 4× | 27,8 | 50,0 | 480 | 118,4 → 118,4 | 5174 → 5174 |
| Das Hallviertel `o3_echo` | `o3_maske` | 1× | 38,9 | 33,4 | 330 | 118,3 → 127,3 | 5174 → 5175 |
| Das Hallviertel `o3_echo` | `o3_maske` | 4× | 26,4 | 50,0 | 512 | 130,2 → 131,7 | 5174 → 5175 |
| Das Sudviertel `o3_kessel` | `o3_echo` | 1× | 37,2 | 33,4 | 333 | 126,0 → 111,6 | 5174 → 5175 |
| Das Sudviertel `o3_kessel` | `o3_echo` | 4× | 25,1 | 50,1 | 487 | 127,7 → 124,3 | 5175 → 5174 |
| Das Nietenviertel `o3_eisen` | `o3_kessel` | 1× | 43,6 | 33,4 | 347 | 115,2 → 117,3 | 5174 → 5174 |
| Das Nietenviertel `o3_eisen` | `o3_kessel` | 4× | 28,8 | 50,0 | 465 | 135,6 → 124,8 | 5174 → 5174 |
| Das Türenviertel `o3_schluessel` | `o3_eisen` | 1× | 42,2 | 33,4 | 339 | 116,9 → 117,2 | 5174 → 5176 |
| Das Türenviertel `o3_schluessel` | `o3_eisen` | 4× | 28,2 | 50,0 | 487 | 117,6 → 124,2 | 5175 → 5176 |
| Das Gewichtsviertel `o3_sq_waage` | `o3_schluessel` | 1× | 39,1 | 33,4 | 346 | 121,7 → 114,9 | 5174 → 5175 |
| Das Gewichtsviertel `o3_sq_waage` | `o3_schluessel` | 4× | 26,1 | 50,1 | 476 | 118,9 → 127,7 | 5175 → 5174 |
| Das Faulviertel `o3_sq_moor` | `o3_sq_waage` | 1× | 40,2 | 33,4 | 337 | 118,3 → 120,8 | 5174 → 5175 |
| Das Faulviertel `o3_sq_moor` | `o3_sq_waage` | 4× | 26,8 | 50,0 | 461 | 122,3 → 131,3 | 5175 → 5174 |
| Das Stillviertel `o3_sq_uhr` | `o3_sq_moor` | 1× | 38,8 | 33,4 | 337 | 119,4 → 124,1 | 5175 → 5174 |
| Das Stillviertel `o3_sq_uhr` | `o3_sq_moor` | 4× | 25,8 | 50,0 | 487 | 127,3 → 135,1 | 5175 → 5174 |
| Bleisatz im Hinterzimmer der Setzergasse `treffen_cw_bleisatz` | `o3_sq_uhr` | 1× | 60,0 | 16,8 | 322 | 123,1 → 130,8 | 5162 → 5162 |
| Bleisatz im Hinterzimmer der Setzergasse `treffen_cw_bleisatz` | `o3_sq_uhr` | 4× | 43,8 | 33,4 | 399 | 141,4 → 123,5 | 5162 → 5162 |
| Pfandrunde unter dem Quittungsmarkt `treffen_cw_pfandrunde` | `treffen_cw_bleisatz` | 1× | 59,7 | 16,8 | 314 | 135,3 → 117,0 | 5162 → 5162 |
| Pfandrunde unter dem Quittungsmarkt `treffen_cw_pfandrunde` | `treffen_cw_bleisatz` | 4× | 44,0 | 33,4 | 358 | 127,9 → 140,0 | 5162 → 5162 |
| Die Himmelsstadt `hs_himmelsstadt` | `vm_zollhafen` | 1× | 30,0 | 50,0 | 416 | 119,8 → 112,8 | 5162 → 5162 |
| Die Himmelsstadt `hs_himmelsstadt` | `vm_zollhafen` | 4× | 17,4 | 83,3 | 1092 | 119,4 → 119,1 | 5162 → 5162 |

### K5 · Briarholt

| Ziel | Von | CPU | FPS | p95 ms | Laden ms | Heap MiB → | Texturen → |
|---|---|---:|---:|---:|---:|---:|---:|
| Kutschenhof `bh_kutschenhof` | `cw_gleisfuss` | 1× | 28,0 | 50,0 | 416 | 118,0 → 109,8 | 5162 → 5161 |
| Kutschenhof `bh_kutschenhof` | `cw_gleisfuss` | 4× | 16,7 | 83,4 | 780 | 115,9 → 111,8 | 5161 → 5161 |
| Kutschenhof `bh_kutschenhof__warm` | `cw_gleisfuss` | 1× | 39,1 | 33,4 | 548 | 116,4 → 102,0 | 4194 → 4421 |
| Kutschenhof `bh_kutschenhof__warm` | `cw_gleisfuss` | 4× | 21,2 | 150,0 | 1117 | 117,4 → 116,3 | 4195 → 4231 |
| Kesselgrund `bh_kesselgrund` | `bh_kutschenhof__warm` | 1× | 43,8 | 33,4 | 342 | 106,3 → 124,9 | 4443 → 5162 |
| Kesselgrund `bh_kesselgrund` | `bh_kutschenhof__warm` | 4× | 24,5 | 66,7 | 361 | 127,7 → 109,9 | 4270 → 5162 |
| Kesselgrund `bh_kesselgrund__warm` | `bh_kesselgrund` | 1× | 44,2 | 33,4 | 336 | 118,0 → 115,7 | 5161 → 5161 |
| Kesselgrund `bh_kesselgrund__warm` | `bh_kesselgrund` | 4× | 29,7 | 50,0 | 483 | 111,1 → 114,4 | 5161 → 5161 |
| Winterpromenade `bh_winterpromenade` | `bh_kesselgrund__warm` | 1× | 45,0 | 33,4 | 344 | 126,0 → 125,8 | 5161 → 5161 |
| Winterpromenade `bh_winterpromenade` | `bh_kesselgrund__warm` | 4× | 30,5 | 50,0 | 459 | 115,4 → 111,6 | 5161 → 5162 |
| Winterpromenade `bh_winterpromenade__warm` | `bh_winterpromenade` | 1× | 45,3 | 33,4 | 327 | 120,4 → 110,3 | 5161 → 5162 |
| Winterpromenade `bh_winterpromenade__warm` | `bh_winterpromenade` | 4× | 30,2 | 50,0 | 458 | 113,9 → 113,5 | 5161 → 5161 |
| Glasgärten `bh_glasgaerten` | `bh_winterpromenade__warm` | 1× | 49,2 | 33,4 | 324 | 111,9 → 115,7 | 5161 → 5161 |
| Glasgärten `bh_glasgaerten` | `bh_winterpromenade__warm` | 4× | 33,4 | 33,4 | 425 | 115,2 → 117,2 | 5161 → 5161 |
| Glasgärten `bh_glasgaerten__warm` | `bh_glasgaerten` | 1× | 46,8 | 33,4 | 350 | 116,3 → 112,9 | 5161 → 5161 |
| Glasgärten `bh_glasgaerten__warm` | `bh_glasgaerten` | 4× | 31,2 | 33,4 | 422 | 118,8 → 110,1 | 5161 → 5162 |
| Stillenhäuser `bh_stillenhaeuser` | `bh_glasgaerten__warm` | 1× | 52,2 | 33,4 | 336 | 114,8 → 116,9 | 5161 → 5162 |
| Stillenhäuser `bh_stillenhaeuser` | `bh_glasgaerten__warm` | 4× | 34,0 | 33,4 | 454 | 111,9 → 112,9 | 5161 → 5162 |
| Stillenhäuser `bh_stillenhaeuser__warm` | `bh_stillenhaeuser` | 1× | 51,4 | 33,4 | 348 | 118,1 → 110,3 | 5161 → 5161 |
| Stillenhäuser `bh_stillenhaeuser__warm` | `bh_stillenhaeuser` | 4× | 33,9 | 33,4 | 430 | 115,9 → 116,8 | 5161 → 5162 |
| Wurzelkranz `bh_wurzelkranz` | `bh_stillenhaeuser__warm` | 1× | 54,7 | 33,3 | 333 | 117,3 → 116,7 | 5161 → 5161 |
| Wurzelkranz `bh_wurzelkranz` | `bh_stillenhaeuser__warm` | 4× | 36,3 | 33,4 | 406 | 119,3 → 112,0 | 5161 → 5161 |
| Wurzelkranz `bh_wurzelkranz__warm` | `bh_wurzelkranz` | 1× | 53,6 | 33,3 | 322 | 116,8 → 119,9 | 5161 → 5161 |
| Wurzelkranz `bh_wurzelkranz__warm` | `bh_wurzelkranz` | 4× | 35,8 | 33,4 | 383 | 111,1 → 112,5 | 5161 → 5161 |
| Frosts Bügelraum `bh_buegelraum` | `bh_wurzelkranz__warm` | 1× | 47,0 | 33,4 | 325 | 118,9 → 118,0 | 5161 → 5161 |
| Frosts Bügelraum `bh_buegelraum` | `bh_wurzelkranz__warm` | 4× | 32,0 | 33,4 | 362 | 117,8 → 114,4 | 5161 → 5161 |
| Kutschenhalle `bh_kutschenhalle` | `bh_buegelraum` | 1× | 48,0 | 33,4 | 330 | 123,4 → 110,5 | 5161 → 5161 |
| Kutschenhalle `bh_kutschenhalle` | `bh_buegelraum` | 4× | 32,8 | 33,4 | 370 | 119,3 → 115,4 | 5161 → 5161 |
| Kutschenhalle `bh_kutschenhalle__warm` | `bh_kutschenhalle` | 1× | 47,9 | 33,4 | 324 | 115,7 → 114,4 | 5161 → 5161 |
| Kutschenhalle `bh_kutschenhalle__warm` | `bh_kutschenhalle` | 4× | 33,3 | 33,4 | 379 | 120,2 → 118,7 | 5161 → 5161 |
| Musikpavillon `bh_pavillon` | `bh_kutschenhalle__warm` | 1× | 45,5 | 33,4 | 327 | 112,4 → 118,7 | 5161 → 5161 |
| Musikpavillon `bh_pavillon` | `bh_kutschenhalle__warm` | 4× | 32,9 | 33,4 | 383 | 123,9 → 124,7 | 5161 → 5161 |
| Musikpavillon `bh_pavillon__warm` | `bh_pavillon` | 1× | 45,5 | 33,4 | 315 | 124,4 → 123,3 | 5161 → 5161 |
| Musikpavillon `bh_pavillon__warm` | `bh_pavillon` | 4× | 32,8 | 33,4 | 372 | 122,2 → 122,6 | 5161 → 5161 |
| Ehemalige Verkaufshalle `bh_verkaufshalle` | `bh_pavillon__warm` | 1× | 50,0 | 33,4 | 321 | 114,8 → 115,1 | 5161 → 5161 |
| Ehemalige Verkaufshalle `bh_verkaufshalle` | `bh_pavillon__warm` | 4× | 35,6 | 33,4 | 367 | 127,6 → 112,3 | 5161 → 5161 |
| Ehemalige Verkaufshalle `bh_verkaufshalle__warm` | `bh_verkaufshalle` | 1× | 49,6 | 33,4 | 328 | 120,1 → 117,6 | 5161 → 5161 |
| Ehemalige Verkaufshalle `bh_verkaufshalle__warm` | `bh_verkaufshalle` | 4× | 34,8 | 33,4 | 385 | 117,1 → 116,0 | 5161 → 5161 |
| Speisesaal und Teeküche `bh_speisesaal` | `bh_verkaufshalle__warm` | 1× | 52,3 | 33,3 | 318 | 123,3 → 126,2 | 5161 → 5161 |
| Speisesaal und Teeküche `bh_speisesaal` | `bh_verkaufshalle__warm` | 4× | 38,3 | 33,4 | 397 | 113,6 → 119,7 | 5161 → 5161 |
| Speisesaal und Teeküche `bh_speisesaal__warm` | `bh_speisesaal` | 1× | 51,7 | 33,4 | 329 | 130,7 → 123,4 | 5161 → 5161 |
| Speisesaal und Teeküche `bh_speisesaal__warm` | `bh_speisesaal` | 4× | 38,0 | 33,4 | 354 | 116,4 → 122,1 | 5161 → 5161 |
| Einwilligungsarchiv `bh_aktenraum` | `bh_speisesaal__warm` | 1× | 55,2 | 33,3 | 322 | 127,9 → 123,1 | 5161 → 5161 |
| Einwilligungsarchiv `bh_aktenraum` | `bh_speisesaal__warm` | 4× | 38,4 | 33,4 | 365 | 118,4 → 116,5 | 5161 → 5161 |
| Einwilligungsarchiv `bh_aktenraum__warm` | `bh_aktenraum` | 1× | 54,9 | 33,3 | 312 | 127,7 → 120,6 | 5161 → 5161 |
| Einwilligungsarchiv `bh_aktenraum__warm` | `bh_aktenraum` | 4× | 37,7 | 33,4 | 371 | 120,9 → 122,0 | 5161 → 5161 |
| Greavesends Labor `bh_labor` | `bh_aktenraum__warm` | 1× | 54,1 | 33,3 | 337 | 112,4 → 118,8 | 5161 → 5161 |
| Greavesends Labor `bh_labor` | `bh_aktenraum__warm` | 4× | 38,6 | 33,4 | 364 | 126,7 → 120,5 | 5161 → 5161 |
| Greavesends Labor `bh_labor__warm` | `bh_labor` | 1× | 53,4 | 33,3 | 311 | 123,3 → 119,5 | 5161 → 5161 |
| Greavesends Labor `bh_labor__warm` | `bh_labor` | 4× | 37,8 | 33,4 | 351 | 124,7 → 119,7 | 5161 → 5161 |
| Mutterhaus und Zeichenstube `bh_mutterhaus` | `bh_labor__warm` | 1× | 55,8 | 33,3 | 320 | 124,0 → 120,6 | 5161 → 5161 |
| Mutterhaus und Zeichenstube `bh_mutterhaus` | `bh_labor__warm` | 4× | 38,5 | 33,4 | 355 | 124,0 → 116,7 | 5161 → 5161 |
| Mutterhaus und Zeichenstube `bh_mutterhaus__warm` | `bh_mutterhaus` | 1× | 53,2 | 33,3 | 318 | 125,1 → 115,8 | 5161 → 5161 |
| Mutterhaus und Zeichenstube `bh_mutterhaus__warm` | `bh_mutterhaus` | 4× | 38,3 | 33,4 | 346 | 120,9 → 116,7 | 5161 → 5161 |
| Verteilanlage `bh_verteilanlage` | `bh_mutterhaus__warm` | 1× | 54,4 | 33,3 | 314 | 120,3 → 114,7 | 5161 → 5161 |
| Verteilanlage `bh_verteilanlage` | `bh_mutterhaus__warm` | 4× | 37,6 | 33,4 | 374 | 121,1 → 114,9 | 5161 → 5161 |
| Verteilanlage `bh_verteilanlage__warm` | `bh_verteilanlage` | 1× | 52,9 | 33,3 | 317 | 119,3 → 118,7 | 5161 → 5161 |
| Verteilanlage `bh_verteilanlage__warm` | `bh_verteilanlage` | 4× | 37,4 | 33,4 | 361 | 119,1 → 114,1 | 5161 → 5161 |
| Kaltes Palmhaus `bh_kaltes_palmhaus` | `bh_verteilanlage__warm` | 1× | 46,5 | 33,4 | 346 | 128,5 → 118,3 | 5165 → 5165 |
| Kaltes Palmhaus `bh_kaltes_palmhaus` | `bh_verteilanlage__warm` | 4× | 30,3 | 33,4 | 532 | 123,6 → 118,9 | 5166 → 5166 |
| Kaltes Palmhaus `bh_kaltes_palmhaus__warm` | `bh_kaltes_palmhaus` | 1× | 44,9 | 33,4 | 334 | 128,0 → 122,9 | 5164 → 5172 |
| Kaltes Palmhaus `bh_kaltes_palmhaus__warm` | `bh_kaltes_palmhaus` | 4× | 28,9 | 50,0 | 439 | 127,9 → 125,5 | 5162 → 5171 |
| Verlassene Wäscherei `bh_verlassene_waescherei` | `bh_kaltes_palmhaus__warm` | 1× | 35,9 | 33,4 | 324 | 128,4 → 119,5 | 5170 → 5170 |
| Verlassene Wäscherei `bh_verlassene_waescherei` | `bh_kaltes_palmhaus__warm` | 4× | 24,5 | 50,1 | 488 | 128,9 → 122,1 | 5171 → 5171 |
| Verlassene Wäscherei `bh_verlassene_waescherei__warm` | `bh_verlassene_waescherei` | 1× | 35,7 | 33,4 | 330 | 139,8 → 124,7 | 5171 → 5171 |
| Verlassene Wäscherei `bh_verlassene_waescherei__warm` | `bh_verlassene_waescherei` | 4× | 24,4 | 50,1 | 460 | 140,0 → 142,0 | 5170 → 5170 |
| Wurzelkammer `bh_wurzelkammer` | `bh_verlassene_waescherei__warm` | 1× | 34,5 | 33,4 | 350 | 145,8 → 154,4 | 5172 → 5172 |
| Wurzelkammer `bh_wurzelkammer` | `bh_verlassene_waescherei__warm` | 4× | 23,4 | 50,1 | 444 | 144,8 → 133,7 | 5170 → 5170 |
| Wurzelkammer `bh_wurzelkammer__warm` | `bh_wurzelkammer` | 1× | 34,2 | 33,4 | 329 | 146,6 → 116,0 | 5171 → 5171 |
| Wurzelkammer `bh_wurzelkammer__warm` | `bh_wurzelkammer` | 4× | 22,4 | 50,1 | 501 | 122,4 → 140,5 | 5171 → 5171 |

### K6 · Zweite Himmelsstadt

| Ziel | Von | CPU | FPS | p95 ms | Laden ms | Heap MiB → | Texturen → |
|---|---|---:|---:|---:|---:|---:|---:|
| Die Himmelsstadt `hs_himmelsstadt2` | `cw_gleisfuss` | 1× | 34,1 | 33,4 | 639 | 127,8 → 130,2 | 4220 → 4529 |
| Die Himmelsstadt `hs_himmelsstadt2` | `cw_gleisfuss` | 4× | 19,7 | 150,0 | 1415 | 121,3 → 129,9 | 4220 → 4296 |

### K7 · Varrowmouth

| Ziel | Von | CPU | FPS | p95 ms | Laden ms | Heap MiB → | Texturen → |
|---|---|---:|---:|---:|---:|---:|---:|
| Zollhafen `vm_zollhafen` | `bh_kutschenhof` | 1× | 28,6 | 50,0 | 429 | 114,0 → 116,4 | 5166 → 5165 |
| Zollhafen `vm_zollhafen` | `bh_kutschenhof` | 4× | 17,3 | 83,3 | 930 | 113,3 → 117,5 | 5165 → 5165 |
| Stegviertel `vm_stegviertel` | `cw_gleisfuss` | 1× | 39,4 | 33,4 | 561 | 126,3 → 130,7 | 4201 → 4536 |
| Stegviertel `vm_stegviertel` | `cw_gleisfuss` | 4× | 21,3 | 133,4 | 1200 | 124,5 → 120,2 | 4200 → 4257 |
| Schlickgassen `vm_schlickgassen` | `vm_stegviertel` | 1× | 44,6 | 33,4 | 361 | 115,9 → 136,5 | 4569 → 5166 |
| Schlickgassen `vm_schlickgassen` | `vm_stegviertel` | 4× | 25,0 | 66,7 | 635 | 135,4 → 131,1 | 4313 → 5167 |
| Oberstraße `vm_oberstrasse` | `vm_schlickgassen` | 1× | 47,4 | 33,4 | 347 | 123,0 → 136,5 | 5166 → 5165 |
| Oberstraße `vm_oberstrasse` | `vm_schlickgassen` | 4× | 32,8 | 33,4 | 469 | 143,9 → 118,3 | 5165 → 5165 |
| Wrackfeld `vm_wrackfeld` | `vm_oberstrasse` | 1× | 42,2 | 33,4 | 362 | 149,6 → 132,1 | 5168 → 5168 |
| Wrackfeld `vm_wrackfeld` | `vm_oberstrasse` | 4× | 27,3 | 50,0 | 531 | 130,7 → 138,1 | 5169 → 5169 |
| Leuchtbank `vm_leuchtbank` | `vm_wrackfeld` | 1× | 43,0 | 33,4 | 348 | 142,9 → 138,5 | 5168 → 5168 |
| Leuchtbank `vm_leuchtbank` | `vm_wrackfeld` | 4× | 30,6 | 49,9 | 437 | 148,5 → 114,4 | 5166 → 5166 |
| Registerkeller `vm_registerkeller` | `vm_leuchtbank` | 1× | 43,7 | 33,4 | 338 | 122,5 → 136,4 | 5167 → 5167 |
| Registerkeller `vm_registerkeller` | `vm_leuchtbank` | 4× | 30,0 | 49,9 | 450 | 117,3 → 120,6 | 5166 → 5166 |
| Grenzzaun `vm_grenzzaun` | `vm_registerkeller` | 1× | 41,3 | 33,4 | 342 | 146,8 → 127,8 | 5168 → 5168 |
| Grenzzaun `vm_grenzzaun` | `vm_registerkeller` | 4× | 29,6 | 49,9 | 455 | 123,3 → 123,3 | 5167 → 5167 |

### Je ein Kampf pro Kapitel

| Ziel | Von | CPU | FPS | p95 ms | Laden ms | Heap MiB → | Texturen → |
|---|---|---:|---:|---:|---:|---:|---:|
| K1 · `starling_fight` | `sternwarte` | 1× | 24,5 | 66,6 | 222 | 99,2 → 97,7 | 4196 → 4202 |
| K1 · `starling_fight` | `sternwarte` | 4× | 15,5 | 133,4 | 3105 | 126,5 → 98,1 | 4196 → 4201 |
| K2 · `leuchtfeuer` | `wx_leuchtturm` | 1× | 23,3 | 66,6 | 565 | 105,6 → 103,7 | 4213 → 4219 |
| K2 · `leuchtfeuer` | `wx_leuchtturm` | 4× | 8,7 | 266,7 | 747 | 126,5 → 100,2 | 4216 → 4258 |
| K3 · `ds_starling` | `ds_endbahnhof` | 1× | 20,2 | 66,7 | 157 | 126,8 → 109,2 | 4202 → 4287 |
| K3 · `ds_starling` | `ds_endbahnhof` | 4× | 10,4 | 250,0 | 1232 | 122,2 → 98,9 | 4202 → 4221 |
| K4 · `hs_starling` | `hs_himmelsstadt` | 1× | 24,8 | 50,1 | 165 | 127,5 → 114,6 | 4210 → 4395 |
| K4 · `hs_starling` | `hs_himmelsstadt` | 4× | 14,6 | 183,3 | 888 | 125,9 → 111,5 | 4210 → 4234 |
| K5 · `bha_aussaat_schwarm` | `bh_wurzelkammer` | 1× | 24,5 | 50,1 | 172 | 128,2 → 120,6 | 4210 → 4375 |
| K5 · `bha_aussaat_schwarm` | `bh_wurzelkammer` | 4× | 13,7 | 183,4 | 952 | 134,8 → 112,7 | 4211 → 4235 |
| K6 · `hs2_starling` | `hs_himmelsstadt2` | 1× | 23,9 | 50,1 | 182 | 127,9 → 128,1 | 4222 → 4427 |
| K6 · `hs2_starling` | `hs_himmelsstadt2` | 4× | 13,5 | 216,6 | 921 | 125,8 → 113,9 | 4222 → 4246 |
| K7 · `ismay_koenigin` | `vm_leuchtbank` | 1× | 23,2 | 66,6 | 174 | 129,4 → 132,2 | 4208 → 4368 |
| K7 · `ismay_koenigin` | `vm_leuchtbank` | 4× | 13,2 | 183,4 | 915 | 129,9 → 115,2 | 4209 → 4233 |

### Calderwick · Lokaler Koop-Splitscreen

Spieler 1 betritt das Eisen-Pfadviertel `o3_eisen`, Spieler 2 bleibt am Gleisfuß `cw_gleisfuss`.

| Ziel | Von | CPU | FPS | p95 ms | Laden ms | Heap MiB → | Texturen → |
|---|---|---:|---:|---:|---:|---:|---:|
| `split_calderwick` | `cw_gleisfuss` | 1× | 23,1 | 66,6 | 729 | 130,4 → 129,4 | 4213 → 4442 |
| `split_calderwick` | `cw_gleisfuss` | 4× | 8,7 | 233,4 | 2378 | 142,3 → 120,3 | 4213 → 4237 |

## Reproduktion

Im Repository `npm ci` und `npm run build` ausführen. Für lokale Quellzeilen kann `npm run build -- --sourcemap` verwendet werden. Für die lokale Vorschau und die Messung je ein Terminal öffnen. Der passende Browser lässt sich mit `npx playwright install chromium` installieren.

```sh
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

```sh
node tools/codex/leistung.mjs http://127.0.0.1:4173/ > leistung.jsonl
```

Das Skript schreibt Plan, Messwerte und etwaige Fehler als JSONL. `KJ_FILTER` begrenzt einen Nachlauf auf passende Szenen-IDs. Beim vollständigen Lauf werden die Szenen seriell gemessen. Die JSONL-Rohdaten enthalten zusätzlich die tatsächliche Dauer, Framezahl, beobachtete Kampfphasen und Objektzahlen.

Für die CPU-Gegenprobe dieselben Startbefehle mit `KJ_PROFIL=1` und einem `KJ_FILTER` für die zehn oben aufgeführten IDs verwenden. Der Nachlauf erfasst bei 4× alle 2 ms einen V8-Stapel und schreibt das CDP-Profil als eigenen JSONL-Datensatz.
