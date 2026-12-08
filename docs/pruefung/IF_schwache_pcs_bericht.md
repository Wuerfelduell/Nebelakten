# K1–K3 auf einem integrierten Grafikchip

**Auf dem Ryzen 7 5700U mit Radeon-Grafik liefen alle neun Szenen bei vollen Wettereffekten mit durchschnittlich 16,7 ms pro Bild.** Das höchste P95 lag bei 16,9 ms. Unter vierfacher CPU-Drosselung fiel der Nachtmarkt auf rund 19 Bilder/s (52,5 ms). Mit sparsamen Effekten waren es rund 37 Bilder/s (27,3 ms). Regen, Hintergrundladen und Systemlast fallen dort zusammen. Jede Kombination aus Szene, Profil und Stufe wurde einmal gemessen.

**Canvas ist für die Steam-Fassung ungeeignet.** Im simulierten Treiber-Ausfall brauchte der Nachtmarkt mit vollen Effekten 239,3 ms pro Bild. Auch bei ausgeschaltetem Wetter waren es 184,1 ms. Die Vergleichsbilder zeigen überstrahlte Figuren und Wege. Für die Store-Angaben dient der geprüfte Laptop mit beschleunigtem WebGL als konservative Referenz. [Steam-Anforderungen](../steam/mindestanforderungen.md)

## Messaufbau

Windows 11 x64 (Build 26300), AMD Ryzen 7 5700U, integrierte AMD Radeon Graphics, Treiber 31.0.21921.1000, 16 GB installierter RAM. Lokaler Produktionsbuild von `1099f94d`, 1280 × 720 CSS-Pixel, DPR 1, Maus und Tastatur. Playwright startet Chromium 153.0.8010.12 im Headless-Modus. Auf dem Messrechner liefen zeitweise weitere Prozesse. Insbesondere Kaltstartzeiten können dadurch schwanken.

| Profil | CPU | Grafik |
|---|---|---|
| normal | ohne Drosselung | Chromium-Standard |
| cpu4 | CDP-Drosselung ×4 | gleicher Renderer, zusätzlich V8-Sampling |
| software | CDP-Drosselung ×4 | Chromium ohne GPU und WebGL, erzwungene Prüfung des Canvas-Fallbacks |

Ein frischer Browserkontext je Profil und Effektstufe hat einen leeren Browsercache und keine Spielstände. Der Kaltstart reicht vom Navigationsbeginn bis zur aktiven Welt ohne blockierendes Menü mit steuerbarer Figur. Browserprozessstart, manuelle Titelbedienung und ein geleerter Betriebssystem-Dateicache gehören nicht zu dieser Zeit. Die Einstellung „Licht“ bleibt auf dem Desktop-Standard. Der Nachtmarkt ist jeweils die erste Szene. Das Spiel darf dabei regulär im Hintergrund nachladen.

Pro Tabellenzeile läuft die Szene nach der Ankunft mindestens 20 Sekunden. Die Figur geht mit wechselnden WASD-Richtungen über die echte Bewegungs- und Kollisionslogik. Im Notizbuch und in den beiden Kämpfen steht sie spielbedingt still. Der Boss wartet im Kampfmenü, im lokalen Koop ist die Pfadgestalt bei drei lebenden Gegnern aktiv. Die Kampflast beschreibt die dargestellte Kampfszene einschließlich HUD. Die Geistsicht-Probe füllt nur im Messstand die Nerven auf, damit die Sicht während des gesamten Fensters an bleibt.

**Bildzeit** ist der Abstand zweier aufeinanderfolgender `requestAnimationFrame`-Zeitstempel. Angegeben sind arithmetisches Mittel und 95. Perzentil (nächsthöherer Rang). 16,7 ms entsprechen etwa 60 Bildern/s, 25 ms etwa 40 Bildern/s. **JS** ist die Differenz von CDP `ScriptDuration` pro tatsächlich verstrichener Sekunde. **Objekte** zählt Einträge in den Displaylisten aktiver Szenen einschließlich Container- und Layer-Kindern. **Partikel** zählt lebende Phaser-Emitterpartikel sowie die Einträge im Wetter- und Spritzerpool. Separat gezeichnete Bodenspuren sind hier nicht enthalten. Tweens, angehängte DOM-Elemente und belegter JS-Heap sind Momentaufnahmen am Ende. Der Heap bildet nur einen Teil des Prozess- und System-RAM ab.

## Kaltstart und Renderer

| Profil | Wetter | Phaser | Navigation bis spielbar (s) |
|---|---|---:|---:|
| normal | voll | WEBGL | 22,8 |
| normal | sparsam | WEBGL | 23,8 |
| normal | aus | WEBGL | 13,3 |
| cpu4 | voll | WEBGL | 74,4 |
| cpu4 | sparsam | WEBGL | 58,1 |
| cpu4 | aus | WEBGL | 41,7 |
| software | voll | CANVAS | 74,2 |
| software | sparsam | CANVAS | 49,0 |
| software | aus | CANVAS | 49,8 |

In allen sechs WebGL-Reihen meldete der Treiber ANGLE, AMD Radeon Graphics, D3D11 (VS/PS 5.0). Die drei Software-Reihen liefen mit Phaser Canvas. Ein Kaltstart gilt jeweils für den gesamten Rundgang der jeweiligen Stufe.

In den 54 Laufproben legte die Figur je 539 bis 1.442 Spielpixel zurück. Auf dem Kalkmarkt waren je nach Lauf sechs bis neun Passanten aktiv.

## Messwerte je Szene

| Szene | Profil | Wetter | Ø ms | P95 ms | JS ms/s | Objekte | Partikel | Tweens | DOM | Heap MiB |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Kettlegate · Nachtmarkt, Nacht und Regen | normal | voll | 16,7 | 16,9 | 205,9 | 377 | 76 | 13 | 156 | 100,5 |
| Kettlegate · Nachtmarkt, Nacht und Regen | normal | sparsam | 16,7 | 16,8 | 193,1 | 304 | 48 | 12 | 156 | 85,4 |
| Kettlegate · Nachtmarkt, Nacht und Regen | normal | aus | 16,7 | 16,8 | 144,3 | 247 | 0 | 12 | 156 | 76 |
| Kettlegate · Nachtmarkt, Nacht und Regen | cpu4 | voll | 52,5 | 100,2 | 452,1 | 377 | 72 | 13 | 156 | 85,7 |
| Kettlegate · Nachtmarkt, Nacht und Regen | cpu4 | sparsam | 27,3 | 66,7 | 522 | 309 | 51 | 13 | 156 | 84 |
| Kettlegate · Nachtmarkt, Nacht und Regen | cpu4 | aus | 22,2 | 50 | 466,7 | 250 | 0 | 12 | 156 | 80,9 |
| Kettlegate · Nachtmarkt, Nacht und Regen | software | voll | 239,3 | 550 | 430,4 | 373 | 69 | 12 | 156 | 67,2 |
| Kettlegate · Nachtmarkt, Nacht und Regen | software | sparsam | 209,9 | 316,7 | 398,1 | 304 | 47 | 12 | 156 | 92,8 |
| Kettlegate · Nachtmarkt, Nacht und Regen | software | aus | 184,1 | 383,2 | 373,7 | 248 | 0 | 12 | 156 | 94,3 |
| Revier | normal | voll | 16,7 | 16,8 | 112,4 | 106 | 0 | 21 | 156 | 97,4 |
| Revier | normal | sparsam | 16,7 | 16,8 | 109,1 | 105 | 0 | 21 | 156 | 91,4 |
| Revier | normal | aus | 16,7 | 16,8 | 92,5 | 108 | 0 | 23 | 156 | 72,9 |
| Revier | cpu4 | voll | 16,9 | 17,6 | 510,4 | 106 | 0 | 21 | 156 | 85,3 |
| Revier | cpu4 | sparsam | 17 | 16,8 | 578,6 | 105 | 0 | 21 | 156 | 84 |
| Revier | cpu4 | aus | 16,8 | 16,9 | 463,1 | 108 | 0 | 23 | 156 | 82 |
| Revier | software | voll | 121,8 | 233,4 | 312,4 | 110 | 0 | 22 | 156 | 77,3 |
| Revier | software | sparsam | 129,7 | 200 | 334,1 | 105 | 0 | 21 | 156 | 97,8 |
| Revier | software | aus | 130,1 | 316,6 | 327,6 | 108 | 0 | 22 | 156 | 96,3 |
| Wexmoor · Vergessmoor, Nebel | normal | voll | 16,7 | 16,8 | 244,6 | 373 | 14 | 14 | 158 | 93,9 |
| Wexmoor · Vergessmoor, Nebel | normal | sparsam | 16,7 | 16,8 | 225,1 | 377 | 8 | 14 | 158 | 101,5 |
| Wexmoor · Vergessmoor, Nebel | normal | aus | 16,7 | 16,8 | 165 | 379 | 0 | 14 | 158 | 76 |
| Wexmoor · Vergessmoor, Nebel | cpu4 | voll | 21,8 | 33,5 | 861,5 | 381 | 14 | 14 | 158 | 86 |
| Wexmoor · Vergessmoor, Nebel | cpu4 | sparsam | 20,3 | 33,4 | 843,4 | 381 | 8 | 14 | 158 | 91,1 |
| Wexmoor · Vergessmoor, Nebel | cpu4 | aus | 17,8 | 33,3 | 668,9 | 373 | 0 | 14 | 158 | 88,7 |
| Wexmoor · Vergessmoor, Nebel | software | voll | 220 | 433,3 | 382,9 | 377 | 14 | 14 | 158 | 84,8 |
| Wexmoor · Vergessmoor, Nebel | software | sparsam | 187,7 | 266,6 | 464,6 | 381 | 8 | 14 | 158 | 85,2 |
| Wexmoor · Vergessmoor, Nebel | software | aus | 239,5 | 616,6 | 472,1 | 379 | 0 | 15 | 159 | 109,7 |
| Dunscar · Kalkmarkt | normal | voll | 16,7 | 16,8 | 225,2 | 791 | 0 | 37 | 156 | 93,2 |
| Dunscar · Kalkmarkt | normal | sparsam | 16,7 | 16,9 | 206,4 | 745 | 0 | 38 | 156 | 111,5 |
| Dunscar · Kalkmarkt | normal | aus | 16,7 | 16,9 | 167 | 696 | 0 | 37 | 156 | 76,7 |
| Dunscar · Kalkmarkt | cpu4 | voll | 20,7 | 33,4 | 841,7 | 791 | 0 | 37 | 156 | 89,7 |
| Dunscar · Kalkmarkt | cpu4 | sparsam | 17,9 | 33,3 | 821,5 | 744 | 0 | 38 | 156 | 98,6 |
| Dunscar · Kalkmarkt | cpu4 | aus | 18,2 | 33,3 | 794,7 | 706 | 0 | 40 | 156 | 96,9 |
| Dunscar · Kalkmarkt | software | voll | 124,1 | 283,3 | 457,1 | 791 | 0 | 39 | 156 | 94,8 |
| Dunscar · Kalkmarkt | software | sparsam | 180,3 | 233,4 | 476 | 741 | 0 | 37 | 156 | 88 |
| Dunscar · Kalkmarkt | software | aus | 215,6 | 383,3 | 469,7 | 698 | 0 | 37 | 156 | 93 |
| Nachtzug · Wagen | normal | voll | 16,7 | 16,8 | 92,3 | 46 | 0 | 4 | 156 | 81,6 |
| Nachtzug · Wagen | normal | sparsam | 16,7 | 17 | 75,2 | 45 | 0 | 4 | 156 | 82,3 |
| Nachtzug · Wagen | normal | aus | 16,7 | 16,8 | 76,5 | 44 | 0 | 4 | 156 | 77,9 |
| Nachtzug · Wagen | cpu4 | voll | 16,9 | 17,3 | 418 | 46 | 0 | 4 | 156 | 83,3 |
| Nachtzug · Wagen | cpu4 | sparsam | 16,8 | 16,8 | 509,4 | 45 | 0 | 4 | 156 | 81,9 |
| Nachtzug · Wagen | cpu4 | aus | 16,9 | 16,8 | 430,4 | 44 | 0 | 4 | 156 | 81,2 |
| Nachtzug · Wagen | software | voll | 47 | 100 | 442,9 | 46 | 0 | 4 | 156 | 94,4 |
| Nachtzug · Wagen | software | sparsam | 61,7 | 83,4 | 456,6 | 45 | 0 | 4 | 156 | 81,6 |
| Nachtzug · Wagen | software | aus | 74,7 | 183,3 | 454,9 | 44 | 0 | 4 | 156 | 78,8 |
| Notizbuch im Revier | normal | voll | 16,7 | 16,9 | 114,4 | 106 | 0 | 21 | 272 | 83,9 |
| Notizbuch im Revier | normal | sparsam | 16,7 | 17 | 85,5 | 105 | 0 | 21 | 272 | 83,3 |
| Notizbuch im Revier | normal | aus | 16,7 | 16,8 | 79,9 | 104 | 0 | 21 | 272 | 76,7 |
| Notizbuch im Revier | cpu4 | voll | 16,7 | 16,8 | 551,8 | 106 | 0 | 21 | 272 | 84,4 |
| Notizbuch im Revier | cpu4 | sparsam | 16,7 | 17,1 | 485,3 | 105 | 0 | 21 | 272 | 84,3 |
| Notizbuch im Revier | cpu4 | aus | 16,7 | 16,8 | 519,9 | 104 | 0 | 21 | 272 | 82,8 |
| Notizbuch im Revier | software | voll | 69,9 | 116,7 | 483,7 | 106 | 0 | 21 | 272 | 89,3 |
| Notizbuch im Revier | software | sparsam | 79,6 | 133,2 | 475,7 | 105 | 0 | 21 | 272 | 82,9 |
| Notizbuch im Revier | software | aus | 93,1 | 166,7 | 483,7 | 104 | 0 | 21 | 272 | 79 |
| Geistsicht am Nachtmarkt | normal | voll | 16,7 | 16,8 | 220,9 | 325 | 0 | 13 | 167 | 88 |
| Geistsicht am Nachtmarkt | normal | sparsam | 16,7 | 16,8 | 181,4 | 258 | 0 | 12 | 167 | 88,6 |
| Geistsicht am Nachtmarkt | normal | aus | 16,7 | 16,8 | 164,2 | 205 | 0 | 12 | 167 | 84,5 |
| Geistsicht am Nachtmarkt | cpu4 | voll | 24,5 | 33,5 | 770,5 | 325 | 0 | 13 | 167 | 86,6 |
| Geistsicht am Nachtmarkt | cpu4 | sparsam | 20,3 | 33,4 | 730,3 | 257 | 0 | 12 | 167 | 87,6 |
| Geistsicht am Nachtmarkt | cpu4 | aus | 22,7 | 33,5 | 721,3 | 208 | 0 | 13 | 167 | 86,3 |
| Geistsicht am Nachtmarkt | software | voll | 152,9 | 233,4 | 479,9 | 320 | 0 | 12 | 167 | 79,5 |
| Geistsicht am Nachtmarkt | software | sparsam | 148,3 | 233,3 | 491,1 | 258 | 0 | 12 | 167 | 80,9 |
| Geistsicht am Nachtmarkt | software | aus | 198,2 | 316,6 | 493,4 | 207 | 0 | 13 | 167 | 81,5 |
| K3-Boss · Lucius Starling | normal | voll | 16,7 | 16,8 | 64,6 | 11 | 0 | 0 | 249 | 82,4 |
| K3-Boss · Lucius Starling | normal | sparsam | 16,7 | 17 | 56,3 | 11 | 0 | 0 | 249 | 89 |
| K3-Boss · Lucius Starling | normal | aus | 16,7 | 16,8 | 50,5 | 11 | 0 | 0 | 249 | 81,6 |
| K3-Boss · Lucius Starling | cpu4 | voll | 16,7 | 17,2 | 350,2 | 11 | 0 | 0 | 249 | 84,7 |
| K3-Boss · Lucius Starling | cpu4 | sparsam | 16,7 | 17,2 | 344,7 | 11 | 0 | 0 | 249 | 84,2 |
| K3-Boss · Lucius Starling | cpu4 | aus | 16,9 | 16,9 | 442,3 | 11 | 0 | 0 | 249 | 83,8 |
| K3-Boss · Lucius Starling | software | voll | 53,9 | 100 | 337,3 | 11 | 0 | 0 | 249 | 78,5 |
| K3-Boss · Lucius Starling | software | sparsam | 59,1 | 100 | 343,6 | 11 | 0 | 0 | 249 | 83,3 |
| K3-Boss · Lucius Starling | software | aus | 142,1 | 266,6 | 368,4 | 11 | 0 | 0 | 249 | 79,2 |
| Lokaler Koop · 3 Archivratten, Pfadgestalt | normal | voll | 16,7 | 16,8 | 83,6 | 17 | 0 | 0 | 350 | 86,7 |
| Lokaler Koop · 3 Archivratten, Pfadgestalt | normal | sparsam | 16,7 | 16,9 | 69,5 | 17 | 0 | 0 | 350 | 85 |
| Lokaler Koop · 3 Archivratten, Pfadgestalt | normal | aus | 16,7 | 16,8 | 63,8 | 17 | 0 | 0 | 350 | 74,8 |
| Lokaler Koop · 3 Archivratten, Pfadgestalt | cpu4 | voll | 16,7 | 16,9 | 501,5 | 17 | 0 | 0 | 349 | 85,4 |
| Lokaler Koop · 3 Archivratten, Pfadgestalt | cpu4 | sparsam | 16,9 | 18 | 439,8 | 17 | 0 | 0 | 349 | 87,2 |
| Lokaler Koop · 3 Archivratten, Pfadgestalt | cpu4 | aus | 17,1 | 17,3 | 492,6 | 17 | 0 | 0 | 349 | 86,2 |
| Lokaler Koop · 3 Archivratten, Pfadgestalt | software | voll | 73,7 | 133,3 | 364,8 | 17 | 0 | 0 | 349 | 78,9 |
| Lokaler Koop · 3 Archivratten, Pfadgestalt | software | sparsam | 85 | 116,8 | 348,9 | 17 | 0 | 0 | 349 | 81,6 |
| Lokaler Koop · 3 Archivratten, Pfadgestalt | software | aus | 76,7 | 133,3 | 377,6 | 17 | 0 | 0 | 349 | 79 |

## Fünf größte Kostentreiber

Sortiert nach dem höchsten beobachteten Anteil an der gesamten Profilzeit in einem 20-Sekunden-Fenster. Die Häufigkeit zeigt, wie oft eine Funktion unter den ersten fünf der 27 CPU-Profile lag.

| Funktion und Fundstelle | Höchster Eigenzeitanteil | Szene und Wetter | Top-5-Platzierungen / 27 | Arbeit |
|---|---|---:|---:|---:|
| `batchSprite · node_modules/phaser/dist/phaser.js:186615` | 5,01 % | Dunscar · Kalkmarkt · sparsam | 22 | Phaser berechnet die Eckpunkte und UV-Koordinaten der Sprites für den WebGL-Zeichenaufruf. |
| `CircumferencePoint · node_modules/phaser/dist/phaser.js:89703` | 3,99 % | Wexmoor · Vergessmoor, Nebel · voll | 4 | Phaser berechnet Punkte auf dem Umfang einer Ellipse. Die Fundstelle allein ordnet die Ellipsen keinem einzelnen Wettereffekt zu. |
| `SpriteWebGLRenderer · node_modules/phaser/dist/phaser.js:81361` | 3,28 % | Dunscar · Kalkmarkt · aus | 8 | Der Sprite-Renderer übernimmt die sichtbare Figur in die Renderliste und übergibt sie zur Verarbeitung. |
| `batchTexture · node_modules/phaser/dist/phaser.js:186784` | 3,2 % | Dunscar · Kalkmarkt · sparsam | 19 | Die WebGL-Pipeline verarbeitet Texturflächen. |
| `exists · node_modules/phaser/dist/phaser.js:217480` | 2,86 % | Kettlegate · Nachtmarkt, Nacht und Regen · voll | 3 | Der Texturmanager prüft, ob ein Schlüssel bereits geladen ist. Im selben Nachtmarktprofil erscheint auch `Nachladen.resolve`. |

## CPU-Profil je Szene und Wetterstufe

Die Prozentwerte gewichten das jeweilige Blatt im V8-Aufrufstapel mit seinem CDP-Zeitintervall. Der Nenner umfasst die gesamte Aufnahme einschließlich Wartezeit. Die Rangliste enthält Funktionen aus den Spiel- und Phaser-Bundles. Native Grafiktreiberarbeit läuft außerhalb dieser JavaScript-Profile. Die Zeilennummern beziehen sich auf den Ausgangsbuild.

| Szene | Wetter | 1 | 2 | 3 | 4 | 5 |
|---|---|---:|---:|---:|---:|---:|
| Kettlegate · Nachtmarkt, Nacht und Regen | voll | `exists` 2,86 % | `resolve` 1,4 % | `update` 1,35 % | `batchSprite` 1,27 % | `render` (Z. 182818) 0,91 % |
| Kettlegate · Nachtmarkt, Nacht und Regen | sparsam | `exists` 1,73 % | `batchSprite` 1,64 % | `update` 1,51 % | `SpriteWebGLRenderer` 1,16 % | `resolve` 1,09 % |
| Kettlegate · Nachtmarkt, Nacht und Regen | aus | `batchSprite` 1,79 % | `exists` 1,67 % | `update` 1,3 % | `batchQuad` 1 % | `St.50792.n.emit` 0,99 % |
| Revier | voll | `set` 1,78 % | `batchQuad` 1,54 % | `update` 1,5 % | `batchTexture` 1,47 % | `TilemapLayerWebGLRenderer` 0,98 % |
| Revier | sparsam | `update` 1,76 % | `batchTexture` 1,64 % | `batchQuad` 1,58 % | `batchSprite` 1,13 % | `St.50792.n.emit` 1,1 % |
| Revier | aus | `batchQuad` 1,83 % | `batchTexture` 1,59 % | `update` 1,53 % | `batchSprite` 1,14 % | `applyITRS` 1,05 % |
| Wexmoor · Vergessmoor, Nebel | voll | `CircumferencePoint` 3,99 % | `batchSprite` 2,64 % | `render` (Z. 182818) 2,06 % | `batchQuad` 2,02 % | `SpriteWebGLRenderer` 1,77 % |
| Wexmoor · Vergessmoor, Nebel | sparsam | `batchSprite` 2,99 % | `CircumferencePoint` 2,78 % | `render` (Z. 182818) 2,56 % | `SpriteWebGLRenderer` 2,2 % | `batchQuad` 2,08 % |
| Wexmoor · Vergessmoor, Nebel | aus | `batchSprite` 2,83 % | `render` (Z. 182818) 2,46 % | `batchQuad` 2,11 % | `set` 1,77 % | `SpriteWebGLRenderer` 1,56 % |
| Dunscar · Kalkmarkt | voll | `batchSprite` 4,47 % | `SpriteWebGLRenderer` 2,83 % | `sortByDepth` 2,57 % | `batchTexture` 2,51 % | `imOff` 2,45 % |
| Dunscar · Kalkmarkt | sparsam | `batchSprite` 5,01 % | `batchTexture` 3,2 % | `SpriteWebGLRenderer` 3,08 % | `batchQuad` 2,77 % | `imOff` 2,3 % |
| Dunscar · Kalkmarkt | aus | `batchSprite` 4,47 % | `SpriteWebGLRenderer` 3,28 % | `batchTexture` 2,9 % | `batchQuad` 2,46 % | `render` (Z. 182818) 2,23 % |
| Nachtzug · Wagen | voll | `batchTexture` 1,82 % | `batchQuad` 1,09 % | `update` 1,02 % | `step` 0,95 % | `St.50792.n.emit` 0,78 % |
| Nachtzug · Wagen | sparsam | `batchTexture` 1,7 % | `batchQuad` 1,23 % | `update` 1,19 % | `flush` 1,04 % | `batchSprite` 0,97 % |
| Nachtzug · Wagen | aus | `batchTexture` 1,69 % | `batchQuad` 1,17 % | `St.50792.n.emit` 1,01 % | `update` 1 % | `batchSprite` 0,88 % |
| Notizbuch im Revier | voll | `batchTexture` 2,47 % | `TilemapLayerWebGLRenderer` 1,58 % | `batchQuad` 1,48 % | `batchSprite` 1,28 % | `RunCull` 1,25 % |
| Notizbuch im Revier | sparsam | `batchTexture` 2,57 % | `batchQuad` 1,93 % | `TilemapLayerWebGLRenderer` 1,54 % | `RunCull` 1,1 % | `St.50792.n.emit` 0,93 % |
| Notizbuch im Revier | aus | `batchTexture` 2,12 % | `batchQuad` 1,78 % | `batchSprite` 1,71 % | `TilemapLayerWebGLRenderer` 1,36 % | `flush` 1,1 % |
| Geistsicht am Nachtmarkt | voll | `batchSprite` 2,14 % | `update` 2,01 % | `batchQuad` 1,8 % | `SpriteWebGLRenderer` 1,61 % | `render` (Z. 182818) 1,55 % |
| Geistsicht am Nachtmarkt | sparsam | `batchSprite` 1,99 % | `CircumferencePoint` 1,99 % | `batchTexture` 1,69 % | `render` (Z. 182818) 1,57 % | `update` 1,45 % |
| Geistsicht am Nachtmarkt | aus | `batchSprite` 2,28 % | `CircumferencePoint` 1,83 % | `batchQuad` 1,82 % | `render` (Z. 182818) 1,61 % | `update` 1,61 % |
| K3-Boss · Lucius Starling | voll | `batchQuad` 1,68 % | `batchTexture` 1,29 % | `render` (Z. 182818) 0,87 % | `St.50792.n.emit` 0,84 % | `batchSprite` 0,7 % |
| K3-Boss · Lucius Starling | sparsam | `batchQuad` 1,74 % | `batchTexture` 1,32 % | `applyITRS` 0,88 % | `St.50792.n.emit` 0,87 % | `render` (Z. 11715) 0,82 % |
| K3-Boss · Lucius Starling | aus | `batchTexture` 1,81 % | `batchQuad` 1,54 % | `TilemapLayerWebGLRenderer` 1,15 % | `render` (Z. 182818) 1,12 % | `St.50792.n.emit` 1,11 % |
| Lokaler Koop · 3 Archivratten, Pfadgestalt | voll | `TilemapLayerWebGLRenderer` 2,14 % | `RunCull` 1,95 % | `batchTexture` 1,94 % | `batchQuad` 1,71 % | `batchSprite` 1,54 % |
| Lokaler Koop · 3 Archivratten, Pfadgestalt | sparsam | `batchQuad` 1,75 % | `batchTexture` 1,74 % | `batchSprite` 1,57 % | `St.50792.n.emit` 1,51 % | `TilemapLayerWebGLRenderer` 1,33 % |
| Lokaler Koop · 3 Archivratten, Pfadgestalt | aus | `batchTexture` 2,17 % | `batchQuad` 1,95 % | `TilemapLayerWebGLRenderer` 1,88 % | `batchSprite` 1,7 % | `St.50792.n.emit` 1,42 % |

| Funktion | Fundstelle im Ausgangsbuild |
|---|---|
| `applyITRS` | `node_modules/phaser/dist/phaser.js:47293` |
| `batchQuad` | `node_modules/phaser/dist/phaser.js:179175` |
| `batchSprite` | `node_modules/phaser/dist/phaser.js:186615` |
| `batchTexture` | `node_modules/phaser/dist/phaser.js:186784` |
| `CircumferencePoint` | `node_modules/phaser/dist/phaser.js:89703` |
| `exists` | `node_modules/phaser/dist/phaser.js:217480` |
| `flush` | `node_modules/phaser/dist/phaser.js:178810` |
| `imOff` | `src/core/Culling.js:28` |
| `render` | `node_modules/phaser/dist/phaser.js:11715` |
| `render` | `node_modules/phaser/dist/phaser.js:182818` |
| `resolve` | `src/world/Nachladen.js:52` |
| `RunCull` | `node_modules/phaser/dist/phaser.js:230107` |
| `set` | `node_modules/phaser/dist/phaser.js:176080` |
| `sortByDepth` | `node_modules/phaser/dist/phaser.js:34333` |
| `SpriteWebGLRenderer` | `node_modules/phaser/dist/phaser.js:81361` |
| `St.50792.n.emit` | `node_modules/phaser/dist/phaser.js:183` |
| `step` | `node_modules/phaser/dist/phaser.js:201003` |
| `TilemapLayerWebGLRenderer` | `node_modules/phaser/dist/phaser.js:226390` |
| `update` | `src/world/WorldScene.js:356` |

## Sichtprüfung

Die Bildpaare zeigen je eine Aufnahme mit vollen Effekten nach dem Messfenster. WebGL steht links, Canvas rechts. Die Bilder sind auf insgesamt rund 513 KiB verkleinert. Bewegung und Wetteranimation laufen in beiden Aufnahmen unabhängig.

| Szene | Beobachtung | Links WebGL · rechts Canvas |
|---|---|---:|
| Nachtmarkt | In Canvas bleiben Regen und HUD sichtbar. Weiße Lichtflächen verdecken Boden, Händler und Spielfigur. | [Bildpaar](if_bilder/nachtmarkt.jpg) |
| Revier | Die warm getönten Lichtkegel werden weiß. Möbel im Lampenlicht verlieren ihre Konturen. | [Bildpaar](if_bilder/revier.jpg) |
| Vergessmoor | Der Nebel ist vorhanden. Helle Flecken fallen im dunklen Moor deutlich stärker auf. | [Bildpaar](if_bilder/wexmoor.jpg) |
| Kalkmarkt | Die Marktfläche und ihre Beschriftungen sind sichtbar. Das Licht überdeckt Passanten und Pflaster. | [Bildpaar](if_bilder/dunscar.jpg) |
| Nachtzug | Einrichtung und HUD sind erkennbar. Mehrere weiße Flächen verdecken den Wagen. | [Bildpaar](if_bilder/nachtzug.jpg) |
| Notizbuch | Reiter, Schrift und Rahmen bleiben lesbar. Die helle Welt ist an den Seiten sichtbar. | [Bildpaar](if_bilder/notizbuch.jpg) |
| Geistsicht | Das HUD meldet Geistsicht. Unter WebGL sind die Auren klar vom Boden getrennt, in Canvas verschmelzen sie mit dem überhellten Licht. | [Bildpaar](if_bilder/geistsicht.jpg) |
| Lucius Starling | Boss, Kulisse und Kampf-HUD sind in beiden Aufnahmen erkennbar. | [Bildpaar](if_bilder/boss.jpg) |
| Koop | Drei Gegner, zwei Spielerfelder und der Gestaltstatus sind in beiden Aufnahmen erkennbar. | [Bildpaar](if_bilder/koop.jpg) |

Die Geistsicht setzt im WebGL-Pfad eine Farbmatrix und eine Vignette über Kamera-Post-FX ein (`src/world/WorldSceneSicht.js`, `setVisionFx`). Das Canvas-Bild behält das Geistsicht-Overlay. Ein Bildpaar kann den Beitrag einzelner Tönungen oder Blend-Modi zur Überstrahlung nicht trennen.

## Änderungen nach der Ausgangsmessung

**Dunscar, Sichtbarkeitsprüfung.** Bei vollen Effekten entfielen 2,45 % der gesamten CPU-Profilzeit auf `imOff` (`src/core/Culling.js:28`). Für einen Anker innerhalb der Kamera kann der positive Sicherheitsrand das Bild nie ausschließen. Die Prüfung gibt dort jetzt sofort „sichtbar“ zurück. Im identischen Kalkmarkt-Ausschnitt mit neun Passanten und 480 sichtbar geschalteten Image-/Sprite-Objekten einschließlich der Objekte außerhalb der Kamera sanken die Abfragen von `displayWidth` und `displayHeight` von **952 auf 620** pro Durchgang (−34,9 %). Alle 480 Sichtbarkeitsentscheidungen stimmten überein.

Für den Zeitvergleich liefen beide Funktionen im selben Chromium-Tab bei CPU ×4 nach Abschluss des Hintergrundladens über dieselben Objekte (Typ Image oder Sprite, `visible`, `renderFlags === 15`). Pro Zeitfenster gab es 400 Durchläufe. Nach zwei Aufwärmpaaren folgten acht Paare mit wechselnder Reihenfolge. Die Medianzeit sank von **3.882 auf 2.588 ms** je 192.000 Aufrufe (−33,3 %). Diese Zahl misst die Sichtbarkeitsprüfung isoliert.

Die Wetterautomatik wertet vier Abschnitte von je fünf Sekunden aktiver Welt-Spielzeit aus. Liegen alle vier unter 40 Bildern/s und fehlt eine gespeicherte Wahl, stellt sie auf „sparsam“ und zeigt einen Hinweis auf Deutsch oder Englisch. Eine vorhandene oder inzwischen getroffene Wahl hat Vorrang. Menüs und ausgeblendete Tabs pausieren die Messung. Spieler können die Einstellung anschließend im Menü ändern.

Die Steam-Fassung prüft die WebGL-Erzeugung vor dem Laden des Spiels. Unter Electron 45.6.1 erreichte der normale Start das Titelmenü. Mit gesperrten 3D-APIs und deaktiviertem Software-Rasterizer endete der Start vor dem Spiel mit dem deutschen beziehungsweise englischen Treiberhinweis. Die Startprüfung übernimmt die Sprache des Systems. Der Chromium-Treiberfilter bleibt aktiv.

## Wiederholen

```sh
npm run build -- --sourcemap hidden
node tools/leistung/desktop_schwach.mjs --ausgabe if-lokal
node tools/leistung/desktop_schwach.mjs --kurz
```

Der Kurzlauf prüft jede Szene in allen drei Profilen mit vollen Effekten für je eine Sekunde. Der reguläre Lauf schreibt je Profil und Stufe eine JSON-Datei nach jeder erfolgreichen Szene und für „voll“ Vergleichsbilder. Mit `--profil cpu4 --stufe voll` lässt sich eine Reihe wiederholen. Die optionalen lokalen Source Maps ordnen CDP-Positionen dem Original zu. Bei einem regulären Produktionsbuild enthält die Ausgabe die Position im Bundle.
