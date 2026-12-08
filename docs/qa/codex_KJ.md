# KJ · Leistung in Kapitel 1–7

Stand `1099f94d`. 180 von 364 gültigen 30-Sekunden-Messungen. Der Katalog der Testreise umfasst 174 Karten-IDs. Dazu kommen sieben Kapitelkämpfe und eine Calderwick-Koop-Szene.

## Die zehn langsamsten Stellen

Je Szene zählt die niedrigere mittlere rAF-Bildrate der beiden Profile. Bei Gleichstand entscheidet die höhere p95-Framezeit. Die Ursachen sind Hypothesen für eine gezielte Gegenprobe.

| Rang | Szene | FPS 1× / 4× | Langsameres Profil · p95 | Mögliche Ursache und Fundstelle | Vorschlag |
|---:|---|---:|---:|---|---|
| 1 | `split_calderwick` | 23,1 / 8,7 | 4× · 233,4 ms | Beide Welten zeichnen gleichzeitig (246 + 225 als sichtbar markierte Objekte). [WorldScene.js:207](../../src/world/WorldScene.js#L207) | Dieselbe Position mit nur einer Kamera gegenmessen und die Renderzeit je Hälfte erfassen. |
| 2 | `leuchtfeuer` | 23,3 / 8,7 | 4× · 266,7 ms | Die Kampfbühne hält 25 sichtbare Objekte. Nebel, Effekte und Gegneranzeige laufen im Szenen-Update. [CombatScene.js:144](../../src/world/CombatScene.js#L144) | Renderzeit für Nebel und Kampf-FX getrennt in den aufgezeichneten Phasen messen. |
| 3 | `ds_starling` | 20,2 / 10,4 | 4× · 250,0 ms | Die Kampfbühne hält 25 sichtbare Objekte. Nebel, Effekte und Gegneranzeige laufen im Szenen-Update. [CombatScene.js:144](../../src/world/CombatScene.js#L144) | Renderzeit für Nebel und Kampf-FX getrennt in den aufgezeichneten Phasen messen. |
| 4 | Keller der Lichtlosen `treffen_lichtlose` | 35,0 / 11,5 | 4× · 150,0 ms | 8 Dekoreinträge, 42 als sichtbar markierte Objekte. Beim Aufbau wird Dekor als Sprite angelegt. [WorldSceneAufbau.js:154](../../src/world/WorldSceneAufbau.js#L154) | Im gleichen Kamerabild Draw Calls zählen und unbewegliche Dekoration testweise zu einer Ebene zusammenfassen. |
| 5 | Nordtor-Viertel `nordtor` | 34,1 / 12,6 | 4× · 116,7 ms | 10 definierte NPCs auf der Karte. Bewegung, Zusatzeffekte und Blickrichtung werden pro Tick geprüft. [WorldScene.js:383](../../src/world/WorldScene.js#L383) | CPU-Zeit dieser drei Aufrufe mit Anzahl aktiver NPCs abgleichen und eine Distanzbegrenzung erproben. |
| 6 | Altmarkt `altmarkt` | 29,5 / 12,8 | 4× · 116,7 ms | 23 definierte NPCs auf der Karte. Bewegung, Zusatzeffekte und Blickrichtung werden pro Tick geprüft. [WorldScene.js:383](../../src/world/WorldScene.js#L383) | CPU-Zeit dieser drei Aufrufe mit Anzahl aktiver NPCs abgleichen und eine Distanzbegrenzung erproben. |
| 7 | `ismay_koenigin` | 23,2 / 13,2 | 4× · 183,4 ms | Die Kampfbühne hält 26 sichtbare Objekte. Nebel, Effekte und Gegneranzeige laufen im Szenen-Update. [CombatScene.js:144](../../src/world/CombatScene.js#L144) | Renderzeit für Nebel und Kampf-FX getrennt in den aufgezeichneten Phasen messen. |
| 8 | Nachtmarkt unter der Krähenbrücke `nachtmarkt` | 28,5 / 13,4 | 4× · 100,1 ms | 12 definierte NPCs auf der Karte. Bewegung, Zusatzeffekte und Blickrichtung werden pro Tick geprüft. [WorldScene.js:383](../../src/world/WorldScene.js#L383) | CPU-Zeit dieser drei Aufrufe mit Anzahl aktiver NPCs abgleichen und eine Distanzbegrenzung erproben. |
| 9 | `hs2_starling` | 23,9 / 13,5 | 4× · 216,6 ms | Die Kampfbühne hält 24 sichtbare Objekte. Nebel, Effekte und Gegneranzeige laufen im Szenen-Update. [CombatScene.js:144](../../src/world/CombatScene.js#L144) | Renderzeit für Nebel und Kampf-FX getrennt in den aufgezeichneten Phasen messen. |
| 10 | Kanalhafen `docks` | 26,8 / 13,6 | 4× · 116,6 ms | 7 definierte NPCs auf der Karte. Bewegung, Zusatzeffekte und Blickrichtung werden pro Tick geprüft. [WorldScene.js:383](../../src/world/WorldScene.js#L383) | CPU-Zeit dieser drei Aufrufe mit Anzahl aktiver NPCs abgleichen und eine Distanzbegrenzung erproben. |

## Messbedingungen

- Windows 11 Home, AMD Ryzen 7 5700U with Radeon Graphics, 15,4 GiB RAM. Playwright mit Chromium 153.0.8010.12 (headless), 1280 × 720 CSS-Pixel, DPR 1. WebGL-Renderer: `ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)`. SwiftShader rendert in Software. Die absoluten FPS gelten für diesen Rechner und Renderer.
- Lokale Vite-Produktionsvorschau. Neuer QA-Spielstand mit `?aufstieg=calderwick`, Start an der Vorgabe der Testreise, Zugang zu den Pfadvierteln. Die Kapitelzuordnung folgt den Schauplätzen. Die Spalte „Von“ hält den tatsächlichen Ausgangsort fest. Innenräume, Nebenorte und warme Varianten haben eigene Zeilen.
- Pro Route und CPU-Profil ein frischer Browserkontext. Jede Zielszene läuft einmal normal und einmal mit CDP `Emulation.setCPUThrottlingRate` auf 4. Die Drosselung gilt für den Renderer-Hauptthread. Dateicache, Hintergrundnachladen und automatische Speicherbereinigung können einzelne Messungen beeinflussen.
- Ladezeit: unmittelbar vor `travelTo` bis zum ersten Phaser-`postrender` mit neuem Spielerobjekt auf der angeforderten Karte. Die 300-ms-Ausblendung zählt mit, erzählerische Reiseszenen sind übersprungen. Beim Kampf zählt die Zeit vom Aufruf `startCombat` bis zur gerenderten Kampfszene. Beim Koop müssen beide Karten in getrennten Kamerabereichen sichtbar sein.
- Bildrate: Anzahl der rAF-Intervalle geteilt durch ihre tatsächliche Laufzeit, mindestens 30 s. p95 ist das 95. Perzentil der Intervalldauer. Auf Karten bleibt die Figur am Einstieg stehen. Ein modaler Hinweis setzt das Zeitfenster nach dem Schließen zurück. Im Kampf bestätigt das Skript die Einführung, wählt ab Sekunde 12 bis zu zweimal die markierte Aktion und reagiert auf Takt- und Abwehrfenster.
- Heap: belegter JS-Heap mit Chromiums `--enable-precise-memory-info` am ersten und letzten rAF, in MiB, ohne erzwungenen GC. Texturen: registrierte Schlüssel im Phaser TextureManager zu denselben Zeitpunkten, einschließlich bereits geladener anderer Karten. Beide Werte sind Prozess- bzw. Spielbestände. Die Messung erfasst weder VRAM noch die Größe einzelner Texturen.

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
| Wachhaus Oberstadt `wx_wachhaus` | – | 1× | ausstehend | – | – | – | – |
| Wachhaus Oberstadt `wx_wachhaus` | – | 4× | ausstehend | – | – | – | – |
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
| Rußgesellschaft im Kalten Ofen `treffen_kalkofen` | – | 4× | ausstehend | – | – | – | – |
| Kreidezirkel im Stummen Stellwerk `treffen_stellwerk` | `treffen_kalkofen` | 1× | 50,4 | 33,4 | 344 | 104,1 → 110,3 | 4570 → 5161 |
| Kreidezirkel im Stummen Stellwerk `treffen_stellwerk` | – | 4× | ausstehend | – | – | – | – |
| Salzbrüder im alten Streusalzspeicher `treffen_salzds` | `treffen_stellwerk` | 1× | 52,4 | 33,4 | 325 | 115,6 → 112,2 | 5161 → 5161 |
| Salzbrüder im alten Streusalzspeicher `treffen_salzds` | – | 4× | ausstehend | – | – | – | – |
| Endbahnhof `ds_endbahnhof` | `treffen_salzds` | 1× | 35,7 | 33,4 | 346 | 113,2 → 116,0 | 5167 → 5167 |
| Endbahnhof `ds_endbahnhof` | – | 4× | ausstehend | – | – | – | – |
| Schwellenring `ds_schwellenring` | `ds_endbahnhof` | 1× | 34,1 | 33,4 | 369 | 121,2 → 111,6 | 5171 → 5171 |
| Schwellenring `ds_schwellenring` | – | 4× | ausstehend | – | – | – | – |
| Arbeiterbogen `ds_arbeiterbogen` | `ds_schwellenring` | 1× | 35,6 | 33,4 | 348 | 113,3 → 115,0 | 5170 → 5171 |
| Arbeiterbogen `ds_arbeiterbogen` | – | 4× | ausstehend | – | – | – | – |
| Kalkmarkt `ds_kalkmarkt` | `ds_arbeiterbogen` | 1× | 35,5 | 33,4 | 336 | 118,4 → 112,1 | 5172 → 5173 |
| Kalkmarkt `ds_kalkmarkt` | – | 4× | ausstehend | – | – | – | – |
| Bruchstufen `ds_bruchstufen` | `ds_kalkmarkt` | 1× | 35,6 | 33,4 | 334 | 115,2 → 120,7 | 5170 → 5170 |
| Bruchstufen `ds_bruchstufen` | – | 4× | ausstehend | – | – | – | – |
| Signalhang `ds_signalhang` | `ds_bruchstufen` | 1× | 35,1 | 33,4 | 341 | 117,4 → 124,1 | 5172 → 5173 |
| Signalhang `ds_signalhang` | – | 4× | ausstehend | – | – | – | – |
| Pfiffs Speisewagen `ds_speisewagen` | `ds_signalhang` | 1× | 58,8 | 16,8 | 332 | 126,4 → 124,0 | 5165 → 5165 |
| Pfiffs Speisewagen `ds_speisewagen` | – | 4× | ausstehend | – | – | – | – |
| Runddepot `ds_runddepot` | `ds_speisewagen` | 1× | 56,7 | 33,3 | 305 | 121,7 → 127,4 | 5161 → 5161 |
| Runddepot `ds_runddepot` | – | 4× | ausstehend | – | – | – | – |
| Klangprüfhaus `ds_pruefhaus` | `ds_runddepot` | 1× | 59,9 | 16,7 | 321 | 132,5 → 114,1 | 5161 → 5161 |
| Klangprüfhaus `ds_pruefhaus` | – | 4× | ausstehend | – | – | – | – |
| Zur letzten Schicht `ds_teesaal` | `ds_pruefhaus` | 1× | 59,7 | 16,8 | 332 | 119,3 → 115,8 | 5161 → 5161 |
| Zur letzten Schicht `ds_teesaal` | – | 4× | ausstehend | – | – | – | – |
| Altes Lohnbüro `ds_lohnbuero` | `ds_teesaal` | 1× | 59,7 | 16,7 | 333 | 120,4 → 125,7 | 5161 → 5162 |
| Altes Lohnbüro `ds_lohnbuero` | – | 4× | ausstehend | – | – | – | – |
| Nachtzug: Personenwagen `ds_nachtzug_wagen` | `ds_lohnbuero` | 1× | 59,8 | 16,8 | 329 | 117,3 → 109,8 | 5161 → 5161 |
| Nachtzug: Personenwagen `ds_nachtzug_wagen` | – | 4× | ausstehend | – | – | – | – |
| Nachtzug: Führerstand `ds_nachtzug_lok` | `ds_nachtzug_wagen` | 1× | 59,8 | 16,8 | 324 | 114,2 → 111,4 | 5161 → 5161 |
| Nachtzug: Führerstand `ds_nachtzug_lok` | – | 4× | ausstehend | – | – | – | – |
| Rangierwüste `ds_rangierwueste` | – | 1× | ausstehend | – | – | – | – |
| Rangierwüste `ds_rangierwueste` | – | 4× | ausstehend | – | – | – | – |
| Klopfbruch `ds_klopfbruch` | – | 1× | ausstehend | – | – | – | – |
| Klopfbruch `ds_klopfbruch` | – | 4× | ausstehend | – | – | – | – |
| Rufschlucht `ds_rufschlucht` | – | 1× | ausstehend | – | – | – | – |
| Rufschlucht `ds_rufschlucht` | – | 4× | ausstehend | – | – | – | – |
| Letzter Bahnsteig `ds_letzter_bahnsteig` | – | 1× | ausstehend | – | – | – | – |
| Letzter Bahnsteig `ds_letzter_bahnsteig` | – | 4× | ausstehend | – | – | – | – |
| Unterschicht `ds_unterschicht` | – | 1× | ausstehend | – | – | – | – |
| Unterschicht `ds_unterschicht` | – | 4× | ausstehend | – | – | – | – |
| Schlackengrube `ds_schlackengrube` | – | 1× | ausstehend | – | – | – | – |
| Schlackengrube `ds_schlackengrube` | – | 4× | ausstehend | – | – | – | – |
| Gasthaus „Zum Prellbock“ `ds_gasthaus` | – | 1× | ausstehend | – | – | – | – |
| Gasthaus „Zum Prellbock“ `ds_gasthaus` | – | 4× | ausstehend | – | – | – | – |
| Kalkapotheke `ds_apotheke` | – | 1× | ausstehend | – | – | – | – |
| Kalkapotheke `ds_apotheke` | – | 4× | ausstehend | – | – | – | – |
| Nebelseite: Endbahnhof `ns_bahnhof` | – | 1× | ausstehend | – | – | – | – |
| Nebelseite: Endbahnhof `ns_bahnhof` | – | 4× | ausstehend | – | – | – | – |
| Nebelseite: Schwellenring `ns_schwellenring` | – | 1× | ausstehend | – | – | – | – |
| Nebelseite: Schwellenring `ns_schwellenring` | – | 4× | ausstehend | – | – | – | – |
| Nebelseite: Pfiffs Speisewagen `ns_speisewagen` | – | 1× | ausstehend | – | – | – | – |
| Nebelseite: Pfiffs Speisewagen `ns_speisewagen` | – | 4× | ausstehend | – | – | – | – |
| Dein Haus in Dunscar `haus_dunscar` | – | 1× | ausstehend | – | – | – | – |
| Dein Haus in Dunscar `haus_dunscar` | – | 4× | ausstehend | – | – | – | – |

### K4 · Himmelsstadt und Calderwick

| Ziel | Von | CPU | FPS | p95 ms | Laden ms | Heap MiB → | Texturen → |
|---|---|---:|---:|---:|---:|---:|---:|
| Gleisfuß `cw_gleisfuss` | `treffen_schichtbund` | 1× | 27,9 | 50,0 | 443 | 118,9 → 114,1 | 5162 → 5162 |
| Gleisfuß `cw_gleisfuss` | `treffen_schichtbund` | 4× | 16,7 | 83,3 | 906 | 112,8 → 116,0 | 5163 → 5163 |
| Setzergasse `cw_setzergasse` | – | 1× | ausstehend | – | – | – | – |
| Setzergasse `cw_setzergasse` | – | 4× | ausstehend | – | – | – | – |
| Quittungsmarkt `cw_quittungsmarkt` | – | 1× | ausstehend | – | – | – | – |
| Quittungsmarkt `cw_quittungsmarkt` | – | 4× | ausstehend | – | – | – | – |
| Röhrenhof `cw_roehrenhof` | – | 1× | ausstehend | – | – | – | – |
| Röhrenhof `cw_roehrenhof` | – | 4× | ausstehend | – | – | – | – |
| Witwenterrasse `cw_witwenterrasse` | – | 1× | ausstehend | – | – | – | – |
| Witwenterrasse `cw_witwenterrasse` | – | 4× | ausstehend | – | – | – | – |
| Kronenarchiv `cw_kronenarchiv` | – | 1× | ausstehend | – | – | – | – |
| Kronenarchiv `cw_kronenarchiv` | – | 4× | ausstehend | – | – | – | – |
| Klammers Buchbinderei `cw_buchbinderei` | – | 1× | ausstehend | – | – | – | – |
| Klammers Buchbinderei `cw_buchbinderei` | – | 4× | ausstehend | – | – | – | – |
| Gepäckhalle `cw_gepaeckhalle` | – | 1× | ausstehend | – | – | – | – |
| Gepäckhalle `cw_gepaeckhalle` | – | 4× | ausstehend | – | – | – | – |
| Lotties Pfandhaus `cw_pfandhaus` | – | 1× | ausstehend | – | – | – | – |
| Lotties Pfandhaus `cw_pfandhaus` | – | 4× | ausstehend | – | – | – | – |
| Sortierhalle `cw_sortierhalle` | – | 1× | ausstehend | – | – | – | – |
| Sortierhalle `cw_sortierhalle` | – | 4× | ausstehend | – | – | – | – |
| Gemeinschaftsküche `cw_kueche` | – | 1× | ausstehend | – | – | – | – |
| Gemeinschaftsküche `cw_kueche` | – | 4× | ausstehend | – | – | – | – |
| Archivsaal `cw_archivsaal` | – | 1× | ausstehend | – | – | – | – |
| Archivsaal `cw_archivsaal` | – | 4× | ausstehend | – | – | – | – |
| Direktorenvilla `cw_villa` | – | 1× | ausstehend | – | – | – | – |
| Direktorenvilla `cw_villa` | – | 4× | ausstehend | – | – | – | – |
| Druckkammer `cw_druckkammer` | – | 1× | ausstehend | – | – | – | – |
| Druckkammer `cw_druckkammer` | – | 4× | ausstehend | – | – | – | – |
| Alte Setzerei `cw_alte_setzerei` | – | 1× | ausstehend | – | – | – | – |
| Alte Setzerei `cw_alte_setzerei` | – | 4× | ausstehend | – | – | – | – |
| Sortiergrube `cw_sortiergrube` | – | 1× | ausstehend | – | – | – | – |
| Sortiergrube `cw_sortiergrube` | – | 4× | ausstehend | – | – | – | – |
| Nullfundament `cw_nullfundament` | – | 1× | ausstehend | – | – | – | – |
| Nullfundament `cw_nullfundament` | – | 4× | ausstehend | – | – | – | – |
| Landstraße `reise_landstrasse` | – | 1× | ausstehend | – | – | – | – |
| Landstraße `reise_landstrasse` | – | 4× | ausstehend | – | – | – | – |
| Das Dunkelglasviertel `o3_laterne` | – | 1× | ausstehend | – | – | – | – |
| Das Dunkelglasviertel `o3_laterne` | – | 4× | ausstehend | – | – | – | – |
| Das Garnviertel `o3_faden` | – | 1× | ausstehend | – | – | – | – |
| Das Garnviertel `o3_faden` | – | 4× | ausstehend | – | – | – | – |
| Das Larvenviertel `o3_maske` | – | 1× | ausstehend | – | – | – | – |
| Das Larvenviertel `o3_maske` | – | 4× | ausstehend | – | – | – | – |
| Das Hallviertel `o3_echo` | – | 1× | ausstehend | – | – | – | – |
| Das Hallviertel `o3_echo` | – | 4× | ausstehend | – | – | – | – |
| Das Sudviertel `o3_kessel` | – | 1× | ausstehend | – | – | – | – |
| Das Sudviertel `o3_kessel` | – | 4× | ausstehend | – | – | – | – |
| Das Nietenviertel `o3_eisen` | – | 1× | ausstehend | – | – | – | – |
| Das Nietenviertel `o3_eisen` | – | 4× | ausstehend | – | – | – | – |
| Das Türenviertel `o3_schluessel` | – | 1× | ausstehend | – | – | – | – |
| Das Türenviertel `o3_schluessel` | – | 4× | ausstehend | – | – | – | – |
| Das Gewichtsviertel `o3_sq_waage` | – | 1× | ausstehend | – | – | – | – |
| Das Gewichtsviertel `o3_sq_waage` | – | 4× | ausstehend | – | – | – | – |
| Das Faulviertel `o3_sq_moor` | – | 1× | ausstehend | – | – | – | – |
| Das Faulviertel `o3_sq_moor` | – | 4× | ausstehend | – | – | – | – |
| Das Stillviertel `o3_sq_uhr` | – | 1× | ausstehend | – | – | – | – |
| Das Stillviertel `o3_sq_uhr` | – | 4× | ausstehend | – | – | – | – |
| Bleisatz im Hinterzimmer der Setzergasse `treffen_cw_bleisatz` | – | 1× | ausstehend | – | – | – | – |
| Bleisatz im Hinterzimmer der Setzergasse `treffen_cw_bleisatz` | – | 4× | ausstehend | – | – | – | – |
| Pfandrunde unter dem Quittungsmarkt `treffen_cw_pfandrunde` | – | 1× | ausstehend | – | – | – | – |
| Pfandrunde unter dem Quittungsmarkt `treffen_cw_pfandrunde` | – | 4× | ausstehend | – | – | – | – |
| Die Himmelsstadt `hs_himmelsstadt` | `vm_zollhafen` | 1× | 30,0 | 50,0 | 416 | 119,8 → 112,8 | 5162 → 5162 |
| Die Himmelsstadt `hs_himmelsstadt` | `vm_zollhafen` | 4× | 17,4 | 83,3 | 1092 | 119,4 → 119,1 | 5162 → 5162 |

### K5 · Briarholt

| Ziel | Von | CPU | FPS | p95 ms | Laden ms | Heap MiB → | Texturen → |
|---|---|---:|---:|---:|---:|---:|---:|
| Kutschenhof `bh_kutschenhof` | `cw_gleisfuss` | 1× | 28,0 | 50,0 | 416 | 118,0 → 109,8 | 5162 → 5161 |
| Kutschenhof `bh_kutschenhof` | `cw_gleisfuss` | 4× | 16,7 | 83,4 | 780 | 115,9 → 111,8 | 5161 → 5161 |
| Kutschenhof `bh_kutschenhof__warm` | – | 1× | ausstehend | – | – | – | – |
| Kutschenhof `bh_kutschenhof__warm` | – | 4× | ausstehend | – | – | – | – |
| Kesselgrund `bh_kesselgrund` | – | 1× | ausstehend | – | – | – | – |
| Kesselgrund `bh_kesselgrund` | – | 4× | ausstehend | – | – | – | – |
| Kesselgrund `bh_kesselgrund__warm` | – | 1× | ausstehend | – | – | – | – |
| Kesselgrund `bh_kesselgrund__warm` | – | 4× | ausstehend | – | – | – | – |
| Winterpromenade `bh_winterpromenade` | – | 1× | ausstehend | – | – | – | – |
| Winterpromenade `bh_winterpromenade` | – | 4× | ausstehend | – | – | – | – |
| Winterpromenade `bh_winterpromenade__warm` | – | 1× | ausstehend | – | – | – | – |
| Winterpromenade `bh_winterpromenade__warm` | – | 4× | ausstehend | – | – | – | – |
| Glasgärten `bh_glasgaerten` | – | 1× | ausstehend | – | – | – | – |
| Glasgärten `bh_glasgaerten` | – | 4× | ausstehend | – | – | – | – |
| Glasgärten `bh_glasgaerten__warm` | – | 1× | ausstehend | – | – | – | – |
| Glasgärten `bh_glasgaerten__warm` | – | 4× | ausstehend | – | – | – | – |
| Stillenhäuser `bh_stillenhaeuser` | – | 1× | ausstehend | – | – | – | – |
| Stillenhäuser `bh_stillenhaeuser` | – | 4× | ausstehend | – | – | – | – |
| Stillenhäuser `bh_stillenhaeuser__warm` | – | 1× | ausstehend | – | – | – | – |
| Stillenhäuser `bh_stillenhaeuser__warm` | – | 4× | ausstehend | – | – | – | – |
| Wurzelkranz `bh_wurzelkranz` | – | 1× | ausstehend | – | – | – | – |
| Wurzelkranz `bh_wurzelkranz` | – | 4× | ausstehend | – | – | – | – |
| Wurzelkranz `bh_wurzelkranz__warm` | – | 1× | ausstehend | – | – | – | – |
| Wurzelkranz `bh_wurzelkranz__warm` | – | 4× | ausstehend | – | – | – | – |
| Frosts Bügelraum `bh_buegelraum` | – | 1× | ausstehend | – | – | – | – |
| Frosts Bügelraum `bh_buegelraum` | – | 4× | ausstehend | – | – | – | – |
| Kutschenhalle `bh_kutschenhalle` | – | 1× | ausstehend | – | – | – | – |
| Kutschenhalle `bh_kutschenhalle` | – | 4× | ausstehend | – | – | – | – |
| Kutschenhalle `bh_kutschenhalle__warm` | – | 1× | ausstehend | – | – | – | – |
| Kutschenhalle `bh_kutschenhalle__warm` | – | 4× | ausstehend | – | – | – | – |
| Musikpavillon `bh_pavillon` | – | 1× | ausstehend | – | – | – | – |
| Musikpavillon `bh_pavillon` | – | 4× | ausstehend | – | – | – | – |
| Musikpavillon `bh_pavillon__warm` | – | 1× | ausstehend | – | – | – | – |
| Musikpavillon `bh_pavillon__warm` | – | 4× | ausstehend | – | – | – | – |
| Ehemalige Verkaufshalle `bh_verkaufshalle` | – | 1× | ausstehend | – | – | – | – |
| Ehemalige Verkaufshalle `bh_verkaufshalle` | – | 4× | ausstehend | – | – | – | – |
| Ehemalige Verkaufshalle `bh_verkaufshalle__warm` | – | 1× | ausstehend | – | – | – | – |
| Ehemalige Verkaufshalle `bh_verkaufshalle__warm` | – | 4× | ausstehend | – | – | – | – |
| Speisesaal und Teeküche `bh_speisesaal` | – | 1× | ausstehend | – | – | – | – |
| Speisesaal und Teeküche `bh_speisesaal` | – | 4× | ausstehend | – | – | – | – |
| Speisesaal und Teeküche `bh_speisesaal__warm` | – | 1× | ausstehend | – | – | – | – |
| Speisesaal und Teeküche `bh_speisesaal__warm` | – | 4× | ausstehend | – | – | – | – |
| Einwilligungsarchiv `bh_aktenraum` | – | 1× | ausstehend | – | – | – | – |
| Einwilligungsarchiv `bh_aktenraum` | – | 4× | ausstehend | – | – | – | – |
| Einwilligungsarchiv `bh_aktenraum__warm` | – | 1× | ausstehend | – | – | – | – |
| Einwilligungsarchiv `bh_aktenraum__warm` | – | 4× | ausstehend | – | – | – | – |
| Greavesends Labor `bh_labor` | – | 1× | ausstehend | – | – | – | – |
| Greavesends Labor `bh_labor` | – | 4× | ausstehend | – | – | – | – |
| Greavesends Labor `bh_labor__warm` | – | 1× | ausstehend | – | – | – | – |
| Greavesends Labor `bh_labor__warm` | – | 4× | ausstehend | – | – | – | – |
| Mutterhaus und Zeichenstube `bh_mutterhaus` | – | 1× | ausstehend | – | – | – | – |
| Mutterhaus und Zeichenstube `bh_mutterhaus` | – | 4× | ausstehend | – | – | – | – |
| Mutterhaus und Zeichenstube `bh_mutterhaus__warm` | – | 1× | ausstehend | – | – | – | – |
| Mutterhaus und Zeichenstube `bh_mutterhaus__warm` | – | 4× | ausstehend | – | – | – | – |
| Verteilanlage `bh_verteilanlage` | – | 1× | ausstehend | – | – | – | – |
| Verteilanlage `bh_verteilanlage` | – | 4× | ausstehend | – | – | – | – |
| Verteilanlage `bh_verteilanlage__warm` | – | 1× | ausstehend | – | – | – | – |
| Verteilanlage `bh_verteilanlage__warm` | – | 4× | ausstehend | – | – | – | – |
| Kaltes Palmhaus `bh_kaltes_palmhaus` | – | 1× | ausstehend | – | – | – | – |
| Kaltes Palmhaus `bh_kaltes_palmhaus` | – | 4× | ausstehend | – | – | – | – |
| Kaltes Palmhaus `bh_kaltes_palmhaus__warm` | – | 1× | ausstehend | – | – | – | – |
| Kaltes Palmhaus `bh_kaltes_palmhaus__warm` | – | 4× | ausstehend | – | – | – | – |
| Verlassene Wäscherei `bh_verlassene_waescherei` | – | 1× | ausstehend | – | – | – | – |
| Verlassene Wäscherei `bh_verlassene_waescherei` | – | 4× | ausstehend | – | – | – | – |
| Verlassene Wäscherei `bh_verlassene_waescherei__warm` | – | 1× | ausstehend | – | – | – | – |
| Verlassene Wäscherei `bh_verlassene_waescherei__warm` | – | 4× | ausstehend | – | – | – | – |
| Wurzelkammer `bh_wurzelkammer` | – | 1× | ausstehend | – | – | – | – |
| Wurzelkammer `bh_wurzelkammer` | – | 4× | ausstehend | – | – | – | – |
| Wurzelkammer `bh_wurzelkammer__warm` | – | 1× | ausstehend | – | – | – | – |
| Wurzelkammer `bh_wurzelkammer__warm` | – | 4× | ausstehend | – | – | – | – |

### K6 · Zweite Himmelsstadt

| Ziel | Von | CPU | FPS | p95 ms | Laden ms | Heap MiB → | Texturen → |
|---|---|---:|---:|---:|---:|---:|---:|
| Die Himmelsstadt `hs_himmelsstadt2` | – | 1× | ausstehend | – | – | – | – |
| Die Himmelsstadt `hs_himmelsstadt2` | – | 4× | ausstehend | – | – | – | – |

### K7 · Varrowmouth

| Ziel | Von | CPU | FPS | p95 ms | Laden ms | Heap MiB → | Texturen → |
|---|---|---:|---:|---:|---:|---:|---:|
| Zollhafen `vm_zollhafen` | `bh_kutschenhof` | 1× | 28,6 | 50,0 | 429 | 114,0 → 116,4 | 5166 → 5165 |
| Zollhafen `vm_zollhafen` | `bh_kutschenhof` | 4× | 17,3 | 83,3 | 930 | 113,3 → 117,5 | 5165 → 5165 |
| Stegviertel `vm_stegviertel` | – | 1× | ausstehend | – | – | – | – |
| Stegviertel `vm_stegviertel` | – | 4× | ausstehend | – | – | – | – |
| Schlickgassen `vm_schlickgassen` | – | 1× | ausstehend | – | – | – | – |
| Schlickgassen `vm_schlickgassen` | – | 4× | ausstehend | – | – | – | – |
| Oberstraße `vm_oberstrasse` | – | 1× | ausstehend | – | – | – | – |
| Oberstraße `vm_oberstrasse` | – | 4× | ausstehend | – | – | – | – |
| Wrackfeld `vm_wrackfeld` | – | 1× | ausstehend | – | – | – | – |
| Wrackfeld `vm_wrackfeld` | – | 4× | ausstehend | – | – | – | – |
| Leuchtbank `vm_leuchtbank` | – | 1× | ausstehend | – | – | – | – |
| Leuchtbank `vm_leuchtbank` | – | 4× | ausstehend | – | – | – | – |
| Registerkeller `vm_registerkeller` | – | 1× | ausstehend | – | – | – | – |
| Registerkeller `vm_registerkeller` | – | 4× | ausstehend | – | – | – | – |
| Grenzzaun `vm_grenzzaun` | – | 1× | ausstehend | – | – | – | – |
| Grenzzaun `vm_grenzzaun` | – | 4× | ausstehend | – | – | – | – |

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

Im Repository `npm ci` und `npm run build` ausführen. Für lokale Quellzeilen kann `npm run build -- --sourcemap` verwendet werden. Danach in zwei Terminals:

```sh
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

```sh
node tools/codex/leistung.mjs http://127.0.0.1:4173/ > leistung.jsonl
```

Das Skript schreibt Plan, Messwerte und etwaige Fehler als JSONL. `KJ_FILTER` begrenzt einen Nachlauf auf passende Szenen-IDs. Beim vollständigen Lauf werden die Szenen seriell gemessen. Die JSONL-Rohdaten enthalten zusätzlich die tatsächliche Dauer, Framezahl, beobachtete Kampfphasen und Objektzahlen.
