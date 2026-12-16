# Paket ST1b – Engelswächter des Fadens

Stiltest für Sequenz 1 des Pfads `faden` auf Basis von [ST1, PR #367](https://github.com/Wuerfelduell/Nebelakten/pull/367). Das Schicksalsnetz wächst aus den Fäden der sechs Hände. Wenn es sich öffnet, wird die Spindel im Auge sichtbar. Beim Sieg bleiben die Fäden gespannt. Bei der Niederlage fällt die Krone und der Wächter bleibt am Boden.

Jede Folge hat ein Körperblatt und ein synchrones Effektblatt. [manifest.json](manifest.json) enthält die Dateinamen, Zellmaße, Bildnummern, Geschwindigkeiten und das Verhalten am Ende jeder Folge. Die Dateien werden nur in diesem Stiltest verwendet.

## Abspielen

| Folge | Körper | Licht und Partikel | Bilder/s | Ablauf |
| --- | --- | --- | ---: | --- |
| Ruhe | [idle.png](idle.png) | [idle_fx.png](idle_fx.png) | 15 | Schleife, 2 s |
| Fadenschnitt | [angriff.png](angriff.png) | [angriff_fx.png](angriff_fx.png) | 24 | Schleife, 1,25 s |
| Schicksalsnetz | [zauber.png](zauber.png) | [zauber_fx.png](zauber_fx.png) | 20 | Schleife, 1,5 s |
| Treffer | [treffer.png](treffer.png) | [treffer_fx.png](treffer_fx.png) | 24 | Schleife, 1,25 s |
| Sieg | [sieg.png](sieg.png) | [sieg_fx.png](sieg_fx.png) | 15 | Einmal, 2 s, Bild 29 halten |
| Niederlage | [niederlage.png](niederlage.png) | [niederlage_fx.png](niederlage_fx.png) | 15 | Einmal, 2 s, Bild 29 halten |

**Raster pro PNG** · 2304 × 1920 px, 6 Spalten × 5 Reihen, 30 Zellen à 384 × 384 px. Die Nummerierung beginnt auf jedem Blatt links oben bei 0. Körper und Effekt zeigen immer dieselbe Bildnummer.

| Reihe | Bilder von links nach rechts |
| ---: | --- |
| 0 | 0, 1, 2, 3, 4, 5 |
| 1 | 6, 7, 8, 9, 10, 11 |
| 2 | 12, 13, 14, 15, 16, 17 |
| 3 | 18, 19, 20, 21, 22, 23 |
| 4 | 24, 25, 26, 27, 28, 29 |

Die Schleifen wechseln direkt von Bild 29 zu Bild 0. Für die Zwischenposen bewegen sich Oberkörper, Arme, Flügel, Fäden, Stoff und Haar in eigenen Bahnen. Es gibt keine Überblendungen zwischen fertigen Bildern.

## Ebenen ausrichten

Die Körperzelle entspricht im Effektblatt einem **128 × 128 px** großen Feld bei **(192, 224)**, gemessen von links oben. Dadurch bleibt links und oben Platz für das Schicksalsnetz. Für eine Vorschau in voller Körperauflösung gelten folgende Schritte.

1. Eine transparente Fläche von 1152 × 1152 px anlegen.
2. Die Körperzelle in Originalgröße 384 × 384 px bei **(576, 672)** zeichnen. Die letzte belegte Zeile der Zelle ist y = 370, in der Vorschau also y = 1042.
3. Die passende Effektzelle bei **(0, 0)** über die ganze Fläche zeichnen, dreifach skaliert mit linearer Filterung und normaler Alpha-Komposition. Vor dem Skalieren die einzelne Zelle ausschneiden, damit keine benachbarten Bilder einfließen.

Die Körper verwenden gemeinsam 60 sichtbare Farben und Alpha 0 oder 255. Die FX liegen in RGBA mit nicht vormultipliziertem Alpha vor. Die Lichtkegel, Fadensäume und bewegungsunscharfen Partikel nutzen Zwischenwerte. Im Hauptzauber kommen alle 256 Alphastufen vor.

## Prüfung

Alle 180 Körperbilder und 180 Effektbilder sind unterschiedlich. Jedes Bild hat einen transparenten Außenrand. In allen Körperbildern liegt die Fuß- oder Saumlinie auf y = 370.

Der allgemeine [Prüfbericht](abnahme/pruefung.txt) kennzeichnet alle sechs FX-Blätter wegen der hier ausdrücklich zugelassenen Halbtransparenz mit `NACHBESSERN`. Er enthält keine weiteren Beanstandungen. Die automatisch erzeugte [Tafel](abnahme/tafel.png) ist bei 8000 px Höhe abgeschnitten. Für alle Folgen sind die vollständigen Blätter oben verlinkt.
