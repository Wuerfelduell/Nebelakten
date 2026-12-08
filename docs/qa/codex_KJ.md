# KJ · Leistung in Kapitel 1–7

Stand `1099f94d`. 19 von 364 gültigen 30-Sekunden-Messungen. Der Katalog der Testreise umfasst 174 Karten-IDs. Dazu kommen sieben Kapitelkämpfe und eine Calderwick-Koop-Szene.

## Die zehn langsamsten Stellen

Je Szene zählt die niedrigere mittlere rAF-Bildrate der beiden Profile. Bei Gleichstand entscheidet die höhere p95-Framezeit. Die Ursachen sind Hypothesen für eine gezielte Gegenprobe.

| Rang | Szene | FPS 1× / 4× | Langsameres Profil · p95 | Mögliche Ursache und Fundstelle | Vorschlag |
|---:|---|---:|---:|---|---|
| 1 | `split_calderwick` | 23,1 / 8,7 | 4× · 233,4 ms | Beide Welten zeichnen gleichzeitig (246 + 225 als sichtbar markierte Objekte). [WorldScene.js:207](../../src/world/WorldScene.js#L207) | Dieselbe Position mit nur einer Kamera gegenmessen und die Renderzeit je Hälfte erfassen. |
| 2 | `leuchtfeuer` | 23,3 / 8,7 | 4× · 266,7 ms | Die Kampfbühne hält 25 sichtbare Objekte. Nebel, Effekte und Gegneranzeige laufen im Szenen-Update. [CombatScene.js:144](../../src/world/CombatScene.js#L144) | Renderzeit für Nebel und Kampf-FX getrennt in den aufgezeichneten Phasen messen. |
| 3 | `ds_starling` | 20,2 / 10,4 | 4× · 250,0 ms | Die Kampfbühne hält 25 sichtbare Objekte. Nebel, Effekte und Gegneranzeige laufen im Szenen-Update. [CombatScene.js:144](../../src/world/CombatScene.js#L144) | Renderzeit für Nebel und Kampf-FX getrennt in den aufgezeichneten Phasen messen. |
| 4 | `ismay_koenigin` | 23,2 / 13,2 | 4× · 183,4 ms | Die Kampfbühne hält 26 sichtbare Objekte. Nebel, Effekte und Gegneranzeige laufen im Szenen-Update. [CombatScene.js:144](../../src/world/CombatScene.js#L144) | Renderzeit für Nebel und Kampf-FX getrennt in den aufgezeichneten Phasen messen. |
| 5 | `hs2_starling` | 23,9 / 13,5 | 4× · 216,6 ms | Die Kampfbühne hält 24 sichtbare Objekte. Nebel, Effekte und Gegneranzeige laufen im Szenen-Update. [CombatScene.js:144](../../src/world/CombatScene.js#L144) | Renderzeit für Nebel und Kampf-FX getrennt in den aufgezeichneten Phasen messen. |
| 6 | `bha_aussaat_schwarm` | 24,5 / 13,7 | 4× · 183,4 ms | Die Kampfbühne hält 26 sichtbare Objekte. Nebel, Effekte und Gegneranzeige laufen im Szenen-Update. [CombatScene.js:144](../../src/world/CombatScene.js#L144) | Renderzeit für Nebel und Kampf-FX getrennt in den aufgezeichneten Phasen messen. |
| 7 | `hs_starling` | 24,8 / 14,6 | 4× · 183,3 ms | Die Kampfbühne hält 25 sichtbare Objekte. Nebel, Effekte und Gegneranzeige laufen im Szenen-Update. [CombatScene.js:144](../../src/world/CombatScene.js#L144) | Renderzeit für Nebel und Kampf-FX getrennt in den aufgezeichneten Phasen messen. |
| 8 | `starling_fight` | 24,5 / 15,5 | 4× · 133,4 ms | Die Kampfbühne hält 24 sichtbare Objekte. Nebel, Effekte und Gegneranzeige laufen im Szenen-Update. [CombatScene.js:144](../../src/world/CombatScene.js#L144) | Renderzeit für Nebel und Kampf-FX getrennt in den aufgezeichneten Phasen messen. |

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
| Polizeirevier Kettlegate `revier` | – | 4× | ausstehend | – | – | – | – |
| Ashgrove Lane `ashgrove` | – | 1× | ausstehend | – | – | – | – |
| Ashgrove Lane `ashgrove` | – | 4× | ausstehend | – | – | – | – |
| Ruine von St. Ebba `ebba` | – | 1× | ausstehend | – | – | – | – |
| Ruine von St. Ebba `ebba` | – | 4× | ausstehend | – | – | – | – |
| Krypta unter St. Ebba `crypt` | – | 1× | ausstehend | – | – | – | – |
| Krypta unter St. Ebba `crypt` | – | 4× | ausstehend | – | – | – | – |
| Kanalhafen `docks` | – | 1× | ausstehend | – | – | – | – |
| Kanalhafen `docks` | – | 4× | ausstehend | – | – | – | – |
| Lagerhaus 7 `warehouse` | – | 1× | ausstehend | – | – | – | – |
| Lagerhaus 7 `warehouse` | – | 4× | ausstehend | – | – | – | – |
| Altmarkt `altmarkt` | – | 1× | ausstehend | – | – | – | – |
| Altmarkt `altmarkt` | – | 4× | ausstehend | – | – | – | – |
| Zum Ertrunkenen Mond `tavern` | – | 1× | ausstehend | – | – | – | – |
| Zum Ertrunkenen Mond `tavern` | – | 4× | ausstehend | – | – | – | – |
| Nachtmarkt unter der Krähenbrücke `nachtmarkt` | – | 1× | ausstehend | – | – | – | – |
| Nachtmarkt unter der Krähenbrücke `nachtmarkt` | – | 4× | ausstehend | – | – | – | – |
| Nordtor-Viertel `nordtor` | – | 1× | ausstehend | – | – | – | – |
| Nordtor-Viertel `nordtor` | – | 4× | ausstehend | – | – | – | – |
| Lumen-Theater `theater` | – | 1× | ausstehend | – | – | – | – |
| Lumen-Theater `theater` | – | 4× | ausstehend | – | – | – | – |
| Uhrturm am Nordtor `uhrturm` | – | 1× | ausstehend | – | – | – | – |
| Uhrturm am Nordtor `uhrturm` | – | 4× | ausstehend | – | – | – | – |
| Alte Gaskanäle `gaskanaele` | – | 1× | ausstehend | – | – | – | – |
| Alte Gaskanäle `gaskanaele` | – | 4× | ausstehend | – | – | – | – |
| Schlachthof am Nordtor `schlachthof` | – | 1× | ausstehend | – | – | – | – |
| Schlachthof am Nordtor `schlachthof` | – | 4× | ausstehend | – | – | – | – |
| Sternwarte am Krater `sternwarte` | – | 1× | ausstehend | – | – | – | – |
| Sternwarte am Krater `sternwarte` | – | 4× | ausstehend | – | – | – | – |
| Schwarzwasser-Marsch `marsch` | – | 1× | ausstehend | – | – | – | – |
| Schwarzwasser-Marsch `marsch` | – | 4× | ausstehend | – | – | – | – |
| Katakomben unter St. Ebba `katakomben` | – | 1× | ausstehend | – | – | – | – |
| Katakomben unter St. Ebba `katakomben` | – | 4× | ausstehend | – | – | – | – |
| Pestgassen (Quarantäne) `pestgassen` | – | 1× | ausstehend | – | – | – | – |
| Pestgassen (Quarantäne) `pestgassen` | – | 4× | ausstehend | – | – | – | – |
| Kraterwald `kraterwald` | – | 1× | ausstehend | – | – | – | – |
| Kraterwald `kraterwald` | – | 4× | ausstehend | – | – | – | – |
| Ankerhof `ankerhof` | – | 1× | ausstehend | – | – | – | – |
| Ankerhof `ankerhof` | – | 4× | ausstehend | – | – | – | – |
| Rostkapelle `rostkapelle` | – | 1× | ausstehend | – | – | – | – |
| Rostkapelle `rostkapelle` | – | 4× | ausstehend | – | – | – | – |
| Haus Morrow `haus_morrow` | – | 1× | ausstehend | – | – | – | – |
| Haus Morrow `haus_morrow` | – | 4× | ausstehend | – | – | – | – |
| Putzmacherei Grau `schleierhaus` | – | 1× | ausstehend | – | – | – | – |
| Putzmacherei Grau `schleierhaus` | – | 4× | ausstehend | – | – | – | – |
| Glockengießerei Brannock `giesserei` | – | 1× | ausstehend | – | – | – | – |
| Glockengießerei Brannock `giesserei` | – | 4× | ausstehend | – | – | – | – |
| Haus Vey in Ashgrove `haus_vey` | – | 1× | ausstehend | – | – | – | – |
| Haus Vey in Ashgrove `haus_vey` | – | 4× | ausstehend | – | – | – | – |
| Resonanzkammer unter der Gießerei `resonanzkammer` | – | 1× | ausstehend | – | – | – | – |
| Resonanzkammer unter der Gießerei `resonanzkammer` | – | 4× | ausstehend | – | – | – | – |
| Atelier Whitlock am Altmarkt `atelier` | – | 1× | ausstehend | – | – | – | – |
| Atelier Whitlock am Altmarkt `atelier` | – | 4× | ausstehend | – | – | – | – |
| Ballsaal der Villa Ashcombe `ballsaal` | – | 1× | ausstehend | – | – | – | – |
| Ballsaal der Villa Ashcombe `ballsaal` | – | 4× | ausstehend | – | – | – | – |
| Spiegelkabinett am Nordtor `spiegelkabinett` | – | 1× | ausstehend | – | – | – | – |
| Spiegelkabinett am Nordtor `spiegelkabinett` | – | 4× | ausstehend | – | – | – | – |
| Kontor Thorne am Altmarkt `kontor_thorne` | – | 1× | ausstehend | – | – | – | – |
| Kontor Thorne am Altmarkt `kontor_thorne` | – | 4× | ausstehend | – | – | – | – |
| Waisenhaus St. Brigid `waisenhaus` | – | 1× | ausstehend | – | – | – | – |
| Waisenhaus St. Brigid `waisenhaus` | – | 4× | ausstehend | – | – | – | – |
| Keller unter St. Brigid `traumkeller` | – | 1× | ausstehend | – | – | – | – |
| Keller unter St. Brigid `traumkeller` | – | 4× | ausstehend | – | – | – | – |
| Pfandhaus Crane `pfandhaus` | – | 1× | ausstehend | – | – | – | – |
| Pfandhaus Crane `pfandhaus` | – | 4× | ausstehend | – | – | – | – |
| Bestattungen Quint `bestatter` | – | 1× | ausstehend | – | – | – | – |
| Bestattungen Quint `bestatter` | – | 4× | ausstehend | – | – | – | – |
| Hafenmeisterei `hafenmeisterei` | – | 1× | ausstehend | – | – | – | – |
| Hafenmeisterei `hafenmeisterei` | – | 4× | ausstehend | – | – | – | – |
| Verlassene Mietwohnung `mietskaserne` | – | 1× | ausstehend | – | – | – | – |
| Verlassene Mietwohnung `mietskaserne` | – | 4× | ausstehend | – | – | – | – |
| Revier, hinterer Flügel `revier_fluegel` | – | 1× | ausstehend | – | – | – | – |
| Revier, hinterer Flügel `revier_fluegel` | – | 4× | ausstehend | – | – | – | – |
| Dein Büro `buero` | – | 1× | ausstehend | – | – | – | – |
| Dein Büro `buero` | – | 4× | ausstehend | – | – | – | – |
| Gewölbe der Stillen Waage `treffen_waage` | – | 1× | ausstehend | – | – | – | – |
| Gewölbe der Stillen Waage `treffen_waage` | – | 4× | ausstehend | – | – | – | – |
| Hinterzimmer des Kreidezirkels `treffen_kreide` | – | 1× | ausstehend | – | – | – | – |
| Hinterzimmer des Kreidezirkels `treffen_kreide` | – | 4× | ausstehend | – | – | – | – |
| Kohlenschuppen der Rußgesellschaft `treffen_russ` | – | 1× | ausstehend | – | – | – | – |
| Kohlenschuppen der Rußgesellschaft `treffen_russ` | – | 4× | ausstehend | – | – | – | – |
| Nebelseite: Altmarkt `ns_altmarkt` | – | 1× | ausstehend | – | – | – | – |
| Nebelseite: Altmarkt `ns_altmarkt` | – | 4× | ausstehend | – | – | – | – |
| Nebelseite: Sternwarte am Krater `ns_sternwarte` | – | 1× | ausstehend | – | – | – | – |
| Nebelseite: Sternwarte am Krater `ns_sternwarte` | – | 4× | ausstehend | – | – | – | – |
| Nebelseite: Katakomben unter St. Ebba `ns_katakomben` | – | 1× | ausstehend | – | – | – | – |
| Nebelseite: Katakomben unter St. Ebba `ns_katakomben` | – | 4× | ausstehend | – | – | – | – |

### K2 · Wexmoor

| Ziel | Von | CPU | FPS | p95 ms | Laden ms | Heap MiB → | Texturen → |
|---|---|---:|---:|---:|---:|---:|---:|
| Keller der Lichtlosen `treffen_lichtlose` | `revier` | 1× | 35,0 | 33,4 | 418 | 103,3 → 113,8 | 4514 → 5161 |
| Keller der Lichtlosen `treffen_lichtlose` | – | 4× | ausstehend | – | – | – | – |
| Salzspeicher der Salzbrüder `treffen_salz` | – | 1× | ausstehend | – | – | – | – |
| Salzspeicher der Salzbrüder `treffen_salz` | – | 4× | ausstehend | – | – | – | – |
| Der trockene Namensschrein `treffen_namensgilde` | – | 1× | ausstehend | – | – | – | – |
| Der trockene Namensschrein `treffen_namensgilde` | – | 4× | ausstehend | – | – | – | – |
| Güterbahnhof Wexmoor `wx_bahnhof` | – | 1× | ausstehend | – | – | – | – |
| Güterbahnhof Wexmoor `wx_bahnhof` | – | 4× | ausstehend | – | – | – | – |
| Torfstich am Moorrand `wx_torfstich` | – | 1× | ausstehend | – | – | – | – |
| Torfstich am Moorrand `wx_torfstich` | – | 4× | ausstehend | – | – | – | – |
| Dein Unterschlupf `wx_kahn` | – | 1× | ausstehend | – | – | – | – |
| Dein Unterschlupf `wx_kahn` | – | 4× | ausstehend | – | – | – | – |
| Wachhaus, Zelle 3 `wx_zelle` | – | 1× | ausstehend | – | – | – | – |
| Wachhaus, Zelle 3 `wx_zelle` | – | 4× | ausstehend | – | – | – | – |
| Salzmarkt `wx_salzmarkt` | – | 1× | ausstehend | – | – | – | – |
| Salzmarkt `wx_salzmarkt` | – | 4× | ausstehend | – | – | – | – |
| Bojenhafen `wx_bojenhafen` | – | 1× | ausstehend | – | – | – | – |
| Bojenhafen `wx_bojenhafen` | – | 4× | ausstehend | – | – | – | – |
| Oberstadt `wx_oberstadt` | – | 1× | ausstehend | – | – | – | – |
| Oberstadt `wx_oberstadt` | – | 4× | ausstehend | – | – | – | – |
| Altes Pfahldorf `wx_pfahldorf` | – | 1× | ausstehend | – | – | – | – |
| Altes Pfahldorf `wx_pfahldorf` | – | 4× | ausstehend | – | – | – | – |
| Akademie der Sternkunde `wx_akademie` | – | 1× | ausstehend | – | – | – | – |
| Akademie der Sternkunde `wx_akademie` | – | 4× | ausstehend | – | – | – | – |
| Haus von Mr. Lucent `wx_lucent` | – | 1× | ausstehend | – | – | – | – |
| Haus von Mr. Lucent `wx_lucent` | – | 4× | ausstehend | – | – | – | – |
| Das Vergessmoor `wx_vergessmoor` | – | 1× | ausstehend | – | – | – | – |
| Das Vergessmoor `wx_vergessmoor` | – | 4× | ausstehend | – | – | – | – |
| Wachhaus Oberstadt `wx_wachhaus` | – | 1× | ausstehend | – | – | – | – |
| Wachhaus Oberstadt `wx_wachhaus` | – | 4× | ausstehend | – | – | – | – |
| Der Leuchtturm `wx_leuchtturm` | – | 1× | ausstehend | – | – | – | – |
| Der Leuchtturm `wx_leuchtturm` | – | 4× | ausstehend | – | – | – | – |
| Das Salzwatt `wx_salzwatt` | – | 1× | ausstehend | – | – | – | – |
| Das Salzwatt `wx_salzwatt` | – | 4× | ausstehend | – | – | – | – |
| Zur Ertrunkenen Glocke `wx_glocke` | – | 1× | ausstehend | – | – | – | – |
| Zur Ertrunkenen Glocke `wx_glocke` | – | 4× | ausstehend | – | – | – | – |
| Die Versunkene Altstadt `wx_altstadt` | – | 1× | ausstehend | – | – | – | – |
| Die Versunkene Altstadt `wx_altstadt` | – | 4× | ausstehend | – | – | – | – |
| Der Floßfriedhof `wx_flossfriedhof` | – | 1× | ausstehend | – | – | – | – |
| Der Floßfriedhof `wx_flossfriedhof` | – | 4× | ausstehend | – | – | – | – |
| Das Lichtamt `wx_lichtamt` | – | 1× | ausstehend | – | – | – | – |
| Das Lichtamt `wx_lichtamt` | – | 4× | ausstehend | – | – | – | – |
| Die Torfbrüche `wx_torfbrueche` | – | 1× | ausstehend | – | – | – | – |
| Die Torfbrüche `wx_torfbrueche` | – | 4× | ausstehend | – | – | – | – |
| Nebelseite: Salzmarkt `ns_salzmarkt` | – | 1× | ausstehend | – | – | – | – |
| Nebelseite: Salzmarkt `ns_salzmarkt` | – | 4× | ausstehend | – | – | – | – |
| Nebelseite: Der Floßfriedhof `ns_flossfriedhof` | – | 1× | ausstehend | – | – | – | – |
| Nebelseite: Der Floßfriedhof `ns_flossfriedhof` | – | 4× | ausstehend | – | – | – | – |
| Nebelseite: Die Torfbrüche `ns_torfbrueche` | – | 1× | ausstehend | – | – | – | – |
| Nebelseite: Die Torfbrüche `ns_torfbrueche` | – | 4× | ausstehend | – | – | – | – |
| Dein Haus in Wexmoor `haus_wexmoor` | – | 1× | ausstehend | – | – | – | – |
| Dein Haus in Wexmoor `haus_wexmoor` | – | 4× | ausstehend | – | – | – | – |

### K3 · Dunscar

| Ziel | Von | CPU | FPS | p95 ms | Laden ms | Heap MiB → | Texturen → |
|---|---|---:|---:|---:|---:|---:|---:|
| Stille Waage unter dem Runddepot `treffen_schichtbund` | `treffen_lichtlose` | 1× | 31,3 | 33,4 | 368 | 112,4 → 114,3 | 5161 → 5162 |
| Stille Waage unter dem Runddepot `treffen_schichtbund` | – | 4× | ausstehend | – | – | – | – |
| Rußgesellschaft im Kalten Ofen `treffen_kalkofen` | – | 1× | ausstehend | – | – | – | – |
| Rußgesellschaft im Kalten Ofen `treffen_kalkofen` | – | 4× | ausstehend | – | – | – | – |
| Kreidezirkel im Stummen Stellwerk `treffen_stellwerk` | – | 1× | ausstehend | – | – | – | – |
| Kreidezirkel im Stummen Stellwerk `treffen_stellwerk` | – | 4× | ausstehend | – | – | – | – |
| Salzbrüder im alten Streusalzspeicher `treffen_salzds` | – | 1× | ausstehend | – | – | – | – |
| Salzbrüder im alten Streusalzspeicher `treffen_salzds` | – | 4× | ausstehend | – | – | – | – |
| Endbahnhof `ds_endbahnhof` | – | 1× | ausstehend | – | – | – | – |
| Endbahnhof `ds_endbahnhof` | – | 4× | ausstehend | – | – | – | – |
| Schwellenring `ds_schwellenring` | – | 1× | ausstehend | – | – | – | – |
| Schwellenring `ds_schwellenring` | – | 4× | ausstehend | – | – | – | – |
| Arbeiterbogen `ds_arbeiterbogen` | – | 1× | ausstehend | – | – | – | – |
| Arbeiterbogen `ds_arbeiterbogen` | – | 4× | ausstehend | – | – | – | – |
| Kalkmarkt `ds_kalkmarkt` | – | 1× | ausstehend | – | – | – | – |
| Kalkmarkt `ds_kalkmarkt` | – | 4× | ausstehend | – | – | – | – |
| Bruchstufen `ds_bruchstufen` | – | 1× | ausstehend | – | – | – | – |
| Bruchstufen `ds_bruchstufen` | – | 4× | ausstehend | – | – | – | – |
| Signalhang `ds_signalhang` | – | 1× | ausstehend | – | – | – | – |
| Signalhang `ds_signalhang` | – | 4× | ausstehend | – | – | – | – |
| Pfiffs Speisewagen `ds_speisewagen` | – | 1× | ausstehend | – | – | – | – |
| Pfiffs Speisewagen `ds_speisewagen` | – | 4× | ausstehend | – | – | – | – |
| Runddepot `ds_runddepot` | – | 1× | ausstehend | – | – | – | – |
| Runddepot `ds_runddepot` | – | 4× | ausstehend | – | – | – | – |
| Klangprüfhaus `ds_pruefhaus` | – | 1× | ausstehend | – | – | – | – |
| Klangprüfhaus `ds_pruefhaus` | – | 4× | ausstehend | – | – | – | – |
| Zur letzten Schicht `ds_teesaal` | – | 1× | ausstehend | – | – | – | – |
| Zur letzten Schicht `ds_teesaal` | – | 4× | ausstehend | – | – | – | – |
| Altes Lohnbüro `ds_lohnbuero` | – | 1× | ausstehend | – | – | – | – |
| Altes Lohnbüro `ds_lohnbuero` | – | 4× | ausstehend | – | – | – | – |
| Nachtzug: Personenwagen `ds_nachtzug_wagen` | – | 1× | ausstehend | – | – | – | – |
| Nachtzug: Personenwagen `ds_nachtzug_wagen` | – | 4× | ausstehend | – | – | – | – |
| Nachtzug: Führerstand `ds_nachtzug_lok` | – | 1× | ausstehend | – | – | – | – |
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
| Gleisfuß `cw_gleisfuss` | – | 1× | ausstehend | – | – | – | – |
| Gleisfuß `cw_gleisfuss` | – | 4× | ausstehend | – | – | – | – |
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
| Die Himmelsstadt `hs_himmelsstadt` | – | 1× | ausstehend | – | – | – | – |
| Die Himmelsstadt `hs_himmelsstadt` | – | 4× | ausstehend | – | – | – | – |

### K5 · Briarholt

| Ziel | Von | CPU | FPS | p95 ms | Laden ms | Heap MiB → | Texturen → |
|---|---|---:|---:|---:|---:|---:|---:|
| Kutschenhof `bh_kutschenhof` | – | 1× | ausstehend | – | – | – | – |
| Kutschenhof `bh_kutschenhof` | – | 4× | ausstehend | – | – | – | – |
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
| Zollhafen `vm_zollhafen` | – | 1× | ausstehend | – | – | – | – |
| Zollhafen `vm_zollhafen` | – | 4× | ausstehend | – | – | – | – |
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
