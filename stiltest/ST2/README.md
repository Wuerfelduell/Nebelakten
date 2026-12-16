# Paket ST2 – Engelswächter des Fadens

Stiltest für Sequenz 1 des Pfads `faden`. Die sechs Hände spannen leuchtende Fäden zwischen den Flügeln und zwei Spindeln. Beim Hauptzauber schließt sich das Schicksalsnetz um die Figur und löst sich nach links. Das Spiel lädt diese Testblätter nicht.

| Blatt | Raster | Zelle | Gesamtmaß |
| --- | --- | --- | --- |
| [Kampfblatt](hg_grenzwaechter__wt_faden_st2.png) | 6 × 6 | 320 × 320 px | 1920 × 1920 px |
| [Effektblatt](hg_grenzwaechter__wt_faden_st2_fx.png) | 6 × 6 (`fx6`) | 384 × 384 px | 2304 × 2304 px |

Beide PNGs verwenden 8 Bit je RGBA-Kanal. Die Konturen sind geglättet. Licht und Fäden nutzen Teiltransparenz. Alle Indizes und Koordinaten zählen ab 0, von links oben zeilenweise. Zwischen den Zellen gibt es keine Stege.

## Kampfblatt

Die Silhouette folgt [hg_grenzwaechter__wt_faden.png](../../public/sprites/battle/hg_grenzwaechter__wt_faden.png). Der [Engelswächter](../../src/data/seqHoch.js) verwendet die Basis `hg_grenzwaechter`. Deren Eintrag in [manifest-halbgott.json](../../public/sprites/manifest-halbgott.json) legt die 36 Bildplätze und die Abspielraten fest.

| Bewegung | Zeile | Bildfolge | Bilder/s |
| --- | --- | --- | ---: |
| Ruhe · `idle` | 0 | 0, 1 | 6 |
| Ruhe · `idle_p1` | 0 | 0, 1 | 4 |
| Ruhe · `idle_p2` | 0 | 2, 3 | 4 |
| Ruhe · `idle_p3` | 0 | 4, 5 | 4 |
| Fadenstoß · `attack1` | 1 | 6, 7, 8, 9, 10, 11 | 8 |
| Spindelbogen · `attack2` | 2 | 12, 13, 14, 15, 16, 17 | 8 |
| Schicksalsnetz · `special` | 3 | 18, 19, 20, 21, 22, 23 | 8 |
| Treffer · `hurt` | 4 | 24, 25, 26, 27, 28, 29 | 8 |
| Niederlage · `defeated` | 5 | 30, 31, 32, 33, 34, 35 | 8 |
| Siegesgeste für ST2 | 0 | 0, 1, 2, 3, 4, 5, 4, 3, 2, 1 | 6 |

Für den Test läuft jede Folge vom letzten Bild direkt ins erste. Die Niederlage enthält das Einknicken und Wiederaufrichten. Das Manifest enthält keinen eigenen Siegesclip. Die Siegesgeste kombiniert daher die drei Ruhephasen, bis der Wächter den Kopf hebt und die Hände öffnet.

**Standlinie** · Die Füße sind wie in der Vorlage vom Gewand verdeckt. Die Saumspitze bleibt in allen 36 Bildern bei `y = 307` (Alpha ≥ 128). Die geglättete Kante reicht bis `y = 308`. Der feste Bezugspunkt ist `(164, 307)`.

## Effektblatt und Überlagerung

Zeichne den Körper in Originalgröße bei `(48, 48)` innerhalb einer 384er-Zelle und lege den Effekt bei `(0, 0)` mit normaler Alpha-Mischung darüber. Der Bezugspunkt liegt dann bei `(212, 355)`. Links und oben bleiben je 48 px für die Fäden, rechts und unten je 16 px. Die Effektfläche bleibt vollständig sichtbar.

| Spur | Effektzeilen | Effektbilder bei 16 Bildern/s | Körperbilder bei 8 Bildern/s |
| --- | --- | --- | --- |
| `attack1` | 0–1 | 0–5, 6–11 | 6–11 |
| `attack2` | 2–3 | 12–17, 18–23 | 12–17 |
| `special` | 4–5 | 24–29, 30–35 | 18–23 |

Zu jedem Körperbild gehören zwei aufeinanderfolgende Effektbilder. Beide Spuren dauern je Durchlauf 750 ms. Der Hauptzauber beginnt mit Körperbild 18 und den Effekten 24 und 25. Bei Körperbild 21 und den Effekten 30 und 31 öffnet sich das Netz ganz. Die Effekte 29 bis 34 reichen über die Körperzelle hinaus. Alle übrigen Bewegungen laufen ohne Effektblatt.
