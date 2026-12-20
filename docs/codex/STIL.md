# Grafik-Stil Nebelakten (für Codex)

Welt: neblige viktorianische Industriestädte, Gaslaternen, Ruß, Kanäle, Moor, Kalkbrüche. Okkult, melancholisch, nicht blutig. Eigene Welt: keine Anleihen an bestehende Spiele, Marken, echte Orte. Kein Text im Bild (außer der Auftrag verlangt das Spiel-Logo, das dann per Skript eingesetzt wird).

## Pixel-Regeln (alle Spielgrafiken)
- Harte Pixel, kein Anti-Aliasing, keine weichen Verläufe, kein Rauschen/Dithering.
- Umriss 1 px `#1a1c2c`; an beleuchteten Stellen darf er in eine dunklere Eigenfarbe übergehen (Sel-out), wie bei Starling und dem Ermittler.
- Licht oben links. **3–4 Schattenstufen je Material**, dazu **Glanzlichter** auf Metall, Glas, Leder, Haar, Federn und Stiefeln. Stoff mit sichtbaren Falten und etwas Textur (gesetzte Einzelpixel, kein Rauschen). **Keine einfarbige Fläche größer als 6x6 px.**
- Gedämpfte Farben: Schiefer, Nebelgrau, Ruß, Rost, Messing, Beinweiß, Ölschwarz. Bernstein `#f0c060` für Licht/Glut/Heiliges. Türkis `#6fe0d0` NUR in Einzelpixeln für Okkultes, nie als Leuchtrand um ein Objekt. Kein Pink, kein Knallgelb, kein Plastik-Lila.
- Transparente Grafik: Alpha nur 0 oder 255. Palette je Blatt ≤ 40 Farben.
- Ernst und erwachsen: Menschen mit Kopf ≈ 1/7 der Körperhöhe, echte Gesichter (Hautton mit Schattenstufen, Augenpartie, 1 Pixel Glanz), keine Grimassen, keine Comic-Proportionen.
- Lebendige Haltung: Dreiviertelansicht nach LINKS, Gewicht auf einem Bein, leicht gedrehte Schultern, Hände mit erkennbaren Fingern. Keine frontale, symmetrische Puppenpose. Ruhe-Animation atmet sichtbar (Schultern, Saum, Licht).
- Vorlage aus dem Spiel nennt der Auftrag. Gleiche Person = gleiches Gesicht, gleiche Kleidung, gleiche Palette wie die Vorlage.

## Arbeitsweise (Seb 20.12.: so entstehen schöne Blätter)
- **Groß generieren ist erwünscht:** Figur zuerst mit dem Bildgenerator groß erzeugen (z. B. 8-fach) im Stil der Pflichtvorlagen, dann ganzzahlig per Nearest Neighbor ins Zielraster, Palette reduzieren und im Raster **von Hand nachsetzen** (Kontur schließen, Restpixel weg, Gesicht und Hände Pixel für Pixel klären). Verkleinerte Malerei mit 100+ Farben oder verwaschenen Kanten wird abgelehnt.
- **Nicht erlaubt:** Figuren per Skript aus Rechtecken, Kreisen oder Musterblöcken zusammensetzen. Das ergab die abgelehnten „Programmierer-Grafiken“ (flach, blockig, steif; Pakete OJ, NA, NN, LQ/LR, PE–PG).
- Animation: Schlüsselposen ebenfalls groß erzeugen oder aus Bild 0 echt nachzeichnen, Zwischenposen im Raster setzen. Keine Überblendung, kein A-B-A-B, kein Bild doppelt, Fußlinie in allen Bildern gleich.

## Pflichtvorlagen (von Seb als schön abgenommen)
- `battle/enemy_starling.png` Bild 0 – Gesicht, Haare, Falten, Glanzlichter, Effektpixel
- `battle/battle_player.png` – Ermittler, Maßstab und Detailgrad für Menschen (48er-Zelle)
- `battle/enemy_k3p_lampengutachter_lf.png`, `battle/enemy_ez_ds_rangierer_lt.png`, `battle/enemy_ez_ds_streckenlaeufer_lt.png` – Arbeiter, Laternenträger
- `battle/enemy_sk_asche_haupt_ln.png`, `battle/enemy_sk_chor_haupt_ln.png` – Boss-Menschen (96er-Zelle)
- `battle/enemy_vielrufer_ks.png`, `battle/enemy_schwellenhund_ks.png` – Messing, Glas, Licht, Kreaturen
- NICHT als Vorlage: `battle/enemy_ke_thorne_pe.png` und Blätter mit Endung `_oj`, `_na`, `_nn`, `_lq`, `_lr`, `_ol` (zu flach).

## Formate
| Art | Ort | Maße | Hinweise |
|---|---|---|---|
| Kampfblatt Mensch (auch Elite/Kopfgeld) | `public/sprites/battle/enemy_<id>.png` | Zelle 48, Raster `standard` 6x5 = 288x240 | Figur 42–44 px hoch wie der Ermittler, Füße auf Zeile 46, Blick nach LINKS. Größe kommt aus der Zeichnung (das Spiel skaliert alle Blätter gleich 1,5) |
| Kampfblatt Kreatur/Konstrukt | dito | Zelle 64, `standard` 384x320 | Wesen 48–56 px, Boden auf Zeile 62 |
| Kampfblatt Boss-Mensch | dito | Zelle 96, `boss` 6x6 = 576x576 | Figur 62–66 px (≈1,5× Ermittler, NICHT 84–90), Füße auf Zeile 94; freier Platz ist für Effekte |
| Kampfblatt Monster/Gestalt | dito | Zelle 64/96/128 | höchstens 100 px hoch (Bühne skaliert 1,5) |
| Raster `standard` | | Reihen: idle 4 · attack1 6 · attack2 6 · hurt 3 · defeated 6 | leere Zellen transparent |
| Raster `boss` | | Reihen GENAU in dieser Reihenfolge: idle 4 · attack1 6 · attack2 6 · special 6 · hurt 3 · defeated 6 | falsche Reihenfolge = falsche Animation im Kampf (PG-Fehler) |
| Überschreiben vorhandener Blätter | | Raster, Reihen, Frame-Anzahl NICHT ändern | Datei öffnen und übernehmen |
| Ermittler (Maßstab) | `battle/battle_player.png` | Zelle 48 | 44 px hoch |
| Kartenfigur (Laufblatt) | `public/sprites/characters/<id>.png` | 64x128 = 4x4 Bilder à 16x32 | Reihen unten, links, rechts, oben (wie vorhandene, z. B. `characters/cwp_fallgast.png`); Mensch ~29–30 px hoch, Füße unten an der Zelle |
| Kopf (Notizbuch/Wegweiser) | `public/sprites/portraits/heads/<id>.png` | 24x24 | |
| Dialogporträt | `public/sprites/portraits/<id>_emotions.png` | 256x64 = 4 Bilder à 64x64 | Reihenfolge: neutral, misstrauisch, erschrocken, lächelnd; flacher Grund `#252b38`, Brustbild |
| Item-Icon | `public/sprites/items/<id>.png` (+ `items/32/<id>.png`) | 16x16 (32x32) | Motiv 12–15 px, 8–14 Farben, Stilvorlage `items/dsz_*.png` |
| Kampfhintergrund | `public/sprites/battle/bg_<ort>.png` | 480x270, deckend | Boden unten ca. 60 px frei für Figuren |
| Boss-Zwischenszene | `public/sprites/ui/zwischenszenen/<ordner>/cs_*.png` | 480x270 transparent | Figur = Kampfblatt ganzzahlig vergrößert, Füße y=240, x=300 |
| Bestiar-Karte | `public/sprites/ui/bestiary/gr_<id>.png` | 96x128 | Pergament-Karte wie die übrigen (heller Grund, dunkler Rand, Ringbindung links, Figur 70–80 px, leeres Namensfeld), keine Schrift; Figur = Kampfblatt, gleicher Detailgrad |
| Boss-Büste | `public/sprites/ui/FD_boss_<id>.png` | 160x160 | |

## Häufige Ablehnungsgründe (aus Sebs Prüfungen)
- Figur sieht nicht aus wie im Spiel (immer gegen das Kampfblatt vergleichen).
- „Goofy“: Comic-Proportionen, grelle Farben (Pink/Orange/Gelb), Grimassen. Ernst bleiben.
- Flach und blockig: große einfarbige Flächen, keine Glanzlichter, keine Textur, frontale Puppenpose (aus Formen gebaut statt gezeichnet).
- Verwaschen, keine Gesichter.
- Zu klein: Menschen deutlich unter 42 px wirken neben dem Ermittler wie Kinder.
- Leuchtränder, Rauschen, verkleinerte Malerei.
- Zwischenbilder als Überblendung statt echter Zwischenpose.
