# Paket ST3 – Der Engelswächter des Fadens

**Stiltest für Sequenz 1 · Dunkle Tusche und Holzschnitt**

Sechs Hände führen zwei Spindeln. Wenn die oberen Hände die Fäden straffen, öffnet sich im Netz ein Auge. Beim Kniefall reißen die Fäden und knüpfen sich für den nächsten Durchlauf wieder zusammen.

![Der Fadenwächter in Ruhe, beim Zaubern, bei beiden Angriffen, beim Treffer und beim Kniefall](Vorschau.gif)

## Blätter

Alle drei PNGs haben sechs Spalten und sechs Zeilen ohne Abstand. Die Zählung beginnt oben links bei 0 und läuft zeilenweise nach rechts. Beide Kampfblätter zeigen dieselben 36 Posen.

| Blatt | Größe in Pixeln | Zelle in Pixeln | Unterste belegte Zeile der Figur |
| --- | ---: | ---: | ---: |
| [Kampfblatt 1×](hg_grenzwaechter__wt_faden.png) | 1728 × 1728 | 288 × 288 | 278 |
| [Kampfblatt 2×](hg_grenzwaechter__wt_faden_2x.png) | 3456 × 3456 | 576 × 576 | 557 |
| [Effekte · fx6](hg_grenzwaechter__wt_faden_fx.png) | 2304 × 2304 | 384 × 384 | – |

Der Saum markiert die Fußlinie, auch im Kniefall. Alle Blätter verwenden Alpha 0 oder 255 und vier Druckfarben. Tusche `#130F10`, dunkles Pergament `#AF9067`, helles Pergament `#F3DFB7` und Blutrot `#D12A27` liegen auf transparentem Grund.

## Bildfolgen

Die Bildnummern und Geschwindigkeiten folgen `hg_grenzwaechter` in [manifest-halbgott.json](../../public/sprites/manifest-halbgott.json). Die Referenz für Silhouette und Motiv ist der [Fadenwächter](../../public/sprites/battle/hg_grenzwaechter__wt_faden.png) des Pfads `faden`.

| Animation | Zeile | Bilder in Abspielreihenfolge | Bilder/s |
| --- | ---: | --- | ---: |
| Ruhe · `idle` | 0 | 0, 1 | 6 |
| Ruhe I · `idle_p1` | 0 | 0, 1 | 4 |
| Ruhe II · `idle_p2` | 0 | 2, 3 | 4 |
| Ruhe III · `idle_p3` | 0 | 4, 5 | 4 |
| Fadenschnitt · `attack1` | 1 | 6, 7, 8, 9, 10, 11 | 8 |
| Spindelwurf · `attack2` | 2 | 12, 13, 14, 15, 16, 17 | 8 |
| Schicksalsnetz · `special` | 3 | 18, 19, 20, 21, 22, 23 | 8 |
| Treffer · `hurt` | 4 | 24, 25, 26, 27, 28, 29 | 8 |
| Niederlage · `defeated` | 5 | 30, 31, 32, 33, 34, 35 | 8 |

Für den Stiltest läuft jede Folge vom letzten Bild direkt ins erste zurück. Die Ruhephasen sind einzelne Schleifen. Das Manifest enthält für diesen Wächter nur die Niederlage als Abschluss. Der Test bleibt vom Spiel getrennt.

## Effekte auflegen

Lege die linke obere Ecke der 288er-Körperzelle bei **(72, 72)** in die 384er-Effektzelle. Zeichne den Effekt vor der Figur. Für das große Kampfblatt verdopple den Effekt ohne Glättung auf 768 × 768 und setze die Figur bei **(144, 144)** ein.

| Folge | Effektzeilen | Effektbilder | Körperbilder |
| --- | ---: | ---: | ---: |
| Fadenschnitt | 0–1 | 0–11 | 6–11 |
| Spindelwurf | 2–3 | 12–23 | 12–17 |
| Schicksalsnetz | 4–5 | 24–35 | 18–23 |

Pro Körperbild laufen zwei Effektbilder mit 16 Bildern/s. Zum Beispiel gehören die Effektbilder 24 und 25 zu Körperbild 18. Beide Ebenen beginnen nach 0,75 Sekunden wieder gemeinsam. Bei Körperbild 21 und Effektbild 30 reicht das Netz 63 Pixel nach links, 58 nach oben und 10 nach rechts über die Körperzelle. Die Außenkante der Effektzelle bleibt frei.

[Prüftafel](abnahme/tafel.png) · [Prüfbericht](abnahme/pruefung.txt)
