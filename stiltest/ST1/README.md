# Paket ST1 – Der Engelswächter des Fadens

Stiltest für Sequenz 1 des Pfads `faden`. Sechs Hände ziehen die Seidenfäden zwischen zwei Spindeln auf. Beim Hauptzauber öffnen sie ein Schicksalsnetz in Form eines Auges. Die Spindel in der Mitte bildet die Pupille.

Der Test steht für sich. Das Spiel lädt weder die Blätter noch die Animationen aus diesem Ordner.

| Blatt | Raster | Zellgröße | Gesamtgröße | Sichtbare Farben |
| --- | --- | --- | --- | --- |
| [Körper](hg_grenzwaechter__wt_faden.png) | 6 × 6, 36 Bilder | 384 × 384 px | 2304 × 2304 px | 62 |
| [Effekte](hg_grenzwaechter__wt_faden_fx.png) | `fx6`, 6 × 6, 36 Bilder | 384 × 384 px | 2304 × 2304 px | 57 |

Beide PNGs verwenden zusammen **62 sichtbare Farben**. Alpha ist immer 0 oder 255. Die Fußlinie liegt in der Körperzelle auf **y = 370**. Beim Kniefall und in der tiefen Verbeugung liegt dort der Saum. Alle Koordinaten und Bildnummern beginnen bei 0, gezählt wird zeilenweise von links oben.

## Kampfblatt

Die Belegung folgt `hg_grenzwaechter` in [manifest-halbgott.json](../../public/sprites/manifest-halbgott.json). Die ursprüngliche Zelle misst 128 × 128 px. Der Wächter wurde für das dreifache Raster neu gestaltet. [Die Vorlage](../../public/sprites/battle/hg_grenzwaechter__wt_faden.png) gab Silhouette, Haltung und Thema vor.

| Reihe | Animation | Bilder in Abspielreihenfolge | Bilder/s | Bewegung |
| --- | --- | --- | --- | --- |
| 0 | `idle` / `idle_p1` | 0, 1 | 6 / 4 | Atmen und lose Fäden |
| 0 | `idle_p2` | 2, 3 | 4 | Obere Hände anheben |
| 0 | `idle_p3` | 4, 5 | 4 | Fäden vor der Brust kreuzen |
| 1 | `attack1` | 6, 7, 8, 9, 10, 11 | 8 | Fadenschnitt |
| 2 | `attack2` | 12, 13, 14, 15, 16, 17 | 8 | Spindelwurf |
| 3 | `special` | 18, 19, 20, 21, 22, 23 | 8 | Schicksalsnetz |
| 4 | `hurt` | 24, 25, 26, 27, 28, 29 | 8 | Zurückweichen nach einem Treffer |
| 5 | `defeated` | 30, 31, 32, 33, 34, 35 | 8 | Einknicken, Krone verlieren, wieder aufrichten |

Für den Test läuft jede Folge vorwärts in Schleife. Nach dem letzten Bild folgt direkt das erste. Die Ausholposen sind 7 und 8 sowie 13 und 14. Das Manifest enthält für diesen Boss nur `defeated` als Abschluss. Bild 33 zeigt die tiefste Pose, 34 und 35 führen in die Ausgangshaltung zurück.

## Effekte zusammensetzen

| FX-Reihen | Animation | FX-Bilder | Körperbilder |
| --- | --- | --- | --- |
| 0–1 | `attack1` | 0–11 | 6–11 |
| 2–3 | `attack2` | 12–23 | 12–17 |
| 4–5 | `special` | 24–35 | 18–23 |

Die Effekte laufen mit **16 Bildern/s**. Zu jedem Körperbild gehören zwei aufeinanderfolgende Effektbilder. Beim Schicksalsnetz startet Körperbild 18 mit FX 24 und 25. Bei der größten Öffnung des Auges trifft Körperbild 21 auf FX 30 und 31.

Für eine Vorschau in voller Körperauflösung eine Fläche von **1152 × 1152 px** verwenden. Die 384er-Körperzelle bei **(576, 672)** zeichnen. Darüber die Effektzelle ab **(0, 0)** mit Faktor 3 und nächstem Nachbarn darstellen.

Das entspricht dem üblichen `fx6`-Versatz **(192, 224)** bei 384 × 384 px Vorschaugröße und einer auf 128 × 128 px dargestellten Körperzelle. Das Netz reicht bis x = 15 und y = 18. Es überschreitet die Körperzelle und endet innerhalb seiner eigenen Effektzelle.

## Abnahme

[Prüfbericht](abnahme/pruefung.txt) und [Prüftafel](abnahme/tafel.png) liegen hier im Testordner. Die linke Hälfte der Tafel bleibt bei neuen Dateien leer. Das Prüfwerkzeug begrenzt die Tafel auf 8000 px Höhe und schneidet die unteren Effektzeilen in der Vorschau ab. Das [Effektblatt](hg_grenzwaechter__wt_faden_fx.png) enthält alle sechs Reihen.

Zusätzlich wurden alle 72 Zellen einzeln auf Belegung, freie Außenkanten und doppelte Bilder geprüft. Der Test verändert keine Spielgrafik und keinen Eintrag im Manifest.
