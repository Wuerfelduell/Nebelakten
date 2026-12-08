# K1–K3 auf einem integrierten Grafikchip

## Messaufbau

Windows 11 x64 (Build 26300), AMD Ryzen 7 5700U, integrierte AMD Radeon Graphics, Treiber 31.0.21921.1000, 16 GB installierter RAM. Lokaler Produktionsbuild von `1099f94d`, 1280 × 720 CSS-Pixel, DPR 1, Maus und Tastatur. Playwright startet vollständiges Chromium headless. Auf dem Messrechner liefen zeitweise weitere Prozesse. Insbesondere Kaltstartzeiten können dadurch schwanken.

| Profil | CPU | Grafik |
|---|---|---|
| normal | ohne Drosselung | Chromium-Standard |
| cpu4 | CDP-Drosselung ×4 | gleicher Renderer, zusätzlich V8-Sampling |
| software | CDP-Drosselung ×4 | Chromium ohne GPU und WebGL, erzwungene Prüfung des Canvas-Fallbacks |

Ein frischer Browserkontext je Profil und Effektstufe hat einen leeren Browsercache und keine Spielstände. Der Kaltstart reicht vom Navigationsbeginn bis zur aktiven, ungebremsten Welt mit steuerbarer Figur. Browserprozessstart, manuelle Titelbedienung und ein geleerter Betriebssystem-Dateicache gehören nicht zu dieser Zeit. Die Einstellung „Licht“ bleibt auf dem Desktop-Standard.

Pro Tabellenzeile läuft die Szene nach der Ankunft mindestens 20 Sekunden. Die Figur geht mit wechselnden WASD-Richtungen über die echte Bewegungs- und Kollisionslogik. Im Notizbuch und in den beiden Kämpfen steht sie spielbedingt still. Der Boss wartet im Kampfmenü, im lokalen Koop ist die Pfadgestalt bei drei lebenden Gegnern aktiv. Die Kampflast beschreibt die dargestellte Kampfszene einschließlich HUD. Die Geistsicht-Probe füllt nur im Messstand die Nerven auf, damit die Sicht während des gesamten Fensters an bleibt.

**Bildzeit** ist der Abstand zweier aufeinanderfolgender `requestAnimationFrame`-Zeitstempel. Angegeben sind arithmetisches Mittel und 95. Perzentil (nächsthöherer Rang). 16,7 ms entsprechen etwa 60 Bildern/s, 25 ms etwa 40 Bildern/s. **JS** ist die Differenz von CDP `ScriptDuration` pro tatsächlich verstrichener Sekunde. **Objekte** zählt Einträge in den Displaylisten aktiver Szenen einschließlich Container- und Layer-Kindern. **Partikel** zählt lebende Phaser-Emitterpartikel sowie die Einträge im Wetter- und Spritzerpool. Separat gezeichnete Bodenspuren sind hier nicht enthalten. Tweens, angehängte DOM-Elemente und belegter JS-Heap sind Momentaufnahmen am Ende. Der Heap bildet nur einen Teil des Prozess- und System-RAM ab.

## Zwischenstand · volle Wettereffekte

| Szene | Profil | Wetter | Ø ms | P95 ms | JS ms/s | Objekte | Partikel | Tweens | DOM | Heap MiB |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Kettlegate · Nachtmarkt, Nacht und Regen | normal | voll | 16.7 | 17.4 | 217.7 | 377 | 83 | 13 | 156 | 71.7 |
| Kettlegate · Nachtmarkt, Nacht und Regen | software | voll | 239.3 | 550 | 430.4 | 373 | 69 | 12 | 156 | 67.2 |
| Revier | normal | voll | 16.9 | 17.3 | 133.9 | 110 | 0 | 22 | 156 | 75.8 |
| Revier | software | voll | 121.8 | 233.4 | 312.4 | 110 | 0 | 22 | 156 | 77.3 |
| Wexmoor · Vergessmoor, Nebel | normal | voll | 16.7 | 17.3 | 276.8 | 383 | 14 | 14 | 158 | 80.4 |
| Wexmoor · Vergessmoor, Nebel | software | voll | 220 | 433.3 | 382.9 | 377 | 14 | 14 | 158 | 84.8 |
| Dunscar · Kalkmarkt | normal | voll | 16.9 | 17.2 | 244.9 | 788 | 0 | 37 | 156 | 83 |
| Dunscar · Kalkmarkt | software | voll | 124.1 | 283.3 | 457.1 | 791 | 0 | 39 | 156 | 94.8 |
| Nachtzug · Wagen | normal | voll | 16.7 | 17.3 | 95.8 | 46 | 0 | 4 | 156 | 83.1 |
| Nachtzug · Wagen | software | voll | 47 | 100 | 442.9 | 46 | 0 | 4 | 156 | 94.4 |
| Notizbuch im Revier | normal | voll | 16.7 | 17.3 | 105.9 | 106 | 0 | 21 | 272 | 84.8 |
| Notizbuch im Revier | software | voll | 69.9 | 116.7 | 483.7 | 106 | 0 | 21 | 272 | 89.3 |
| Geistsicht am Nachtmarkt | normal | voll | 16.7 | 16.8 | 239.7 | 320 | 0 | 12 | 167 | 102.4 |
| Geistsicht am Nachtmarkt | software | voll | 152.9 | 233.4 | 479.9 | 320 | 0 | 12 | 167 | 79.5 |
| K3-Boss · Lucius Starling | normal | voll | 16.7 | 16.8 | 79.1 | 11 | 0 | 0 | 249 | 94.7 |
| K3-Boss · Lucius Starling | software | voll | 53.9 | 100 | 337.3 | 11 | 0 | 0 | 249 | 78.5 |
| Lokaler Koop · 3 Archivratten, Pfadgestalt | normal | voll | 16.9 | 16.9 | 89.6 | 17 | 0 | 0 | 341 | 81.3 |
| Lokaler Koop · 3 Archivratten, Pfadgestalt | software | voll | 73.7 | 133.3 | 364.8 | 17 | 0 | 0 | 349 | 78.9 |

WebGL lief über ANGLE/D3D11 auf der integrierten Radeon. Ohne WebGL wählte Phaser Canvas. Am Nachtmarkt erscheinen weiße Lichtkreise über Boden und Figuren. Mit Geistsicht überstrahlen sie die Auren. Die weiteren Stufen und das CPU-Profil ergänzen den Vergleich.

## Wiederholen

```sh
npm run build -- --sourcemap hidden
node tools/leistung/desktop_schwach.mjs --ausgabe if-lokal
node tools/leistung/desktop_schwach.mjs --kurz
```

Der Kurzlauf prüft jede Szene in allen drei Profilen mit vollen Effekten für je eine Sekunde. Der reguläre Lauf schreibt je Profil und Stufe eine JSON-Datei nach jeder erfolgreichen Szene und für „voll“ Vergleichsbilder. Mit `--profil cpu4 --stufe voll` lässt sich eine Reihe wiederholen. Die optionalen lokalen Source Maps ordnen CDP-Positionen dem Original zu. Bei einem regulären Produktionsbuild enthält die Ausgabe die Position im Bundle.
