# Grafik-Stil Nebelakten (für Codex)

Welt: neblige viktorianische Industriestädte, Gaslaternen, Ruß, Kanäle, Moor, Kalkbrüche. Okkult, melancholisch, nicht blutig. Eigene Welt: keine Anleihen an bestehende Spiele, Marken, echte Orte. Kein Text im Bild (außer der Auftrag verlangt das Spiel-Logo, das dann per Skript eingesetzt wird).

## Pixel-Regeln (alle Spielgrafiken)
- Harte Pixel, kein Anti-Aliasing, keine Verläufe, kein Rauschen/Dithering.
- Umriss 1 px `#1a1c2c` (Sel-out = dunklere Eigenfarbe erlaubt). Licht oben links, 2–3 Schattenstufen.
- Gedämpfte Farben: Schiefer, Nebelgrau, Ruß, Rost, Messing, Beinweiß. Bernstein `#f0c060` für Licht/Heiliges. Türkis `#6fe0d0` NUR sparsam für Okkultes, nie als Leuchtrand um ein Objekt.
- Transparente Grafik: Alpha nur 0 oder 255.
- Groß generieren ist ok, aber am Ende im Zielraster sauber setzen (ganzzahlig Nearest Neighbor, danach Kanten/Umriss im Raster nachsetzen). Verkleinerte Malerei mit 100+ Farben wird abgelehnt.
- Vorlage aus dem Spiel nennt der Auftrag. Gleiche Person = gleiches Gesicht, gleiche Kleidung, gleiche Palette wie die Vorlage.

## Formate
| Art | Ort | Maße | Hinweise |
|---|---|---|---|
| Kampfblatt Mensch | `public/sprites/battle/enemy_<id>.png` | Zelle 48, Raster `standard` 6x5 = 288x240 | Figur 38–42 px hoch, Füße auf Zeile 46, Blick nach LINKS |
| Kampfblatt Boss/Elite-Mensch | dito | Zelle 64, `standard` 384x320 oder `boss` 6x6 = 384x384 | Figur 52–58 px |
| Kampfblatt Monster/Gestalt | dito | Zelle 64/96/128 | höchstens 100 px hoch (Bühne skaliert 1,5) |
| Raster `standard` | | Reihen: idle 4 · attack1 6 · attack2 6 · hurt 3 · defeated 6 | leere Zellen transparent |
| Raster `boss` | | Reihen: idle 4 · attack1 6 · attack2 6 · special 6 · hurt 3 · defeated 6 | |
| Überschreiben vorhandener Blätter | | Raster, Reihen, Frame-Anzahl NICHT ändern | Datei öffnen und übernehmen |
| Ermittler (Maßstab) | `battle/battle_player.png` | Zelle 48 | 44 px hoch |
| Kartenfigur (Laufblatt) | `public/sprites/characters/<id>.png` | 64x128 = 4x4 Bilder à 16x32 | Reihen unten, links, rechts, oben (wie vorhandene, z. B. `characters/cwp_fallgast.png`); Mensch ~29–30 px hoch, Füße unten an der Zelle |
| Kopf (Notizbuch/Wegweiser) | `public/sprites/portraits/heads/<id>.png` | 24x24 | |
| Dialogporträt | `public/sprites/portraits/<id>_emotions.png` | 256x64 = 4 Bilder à 64x64 | Reihenfolge: neutral, misstrauisch, erschrocken, lächelnd; flacher Grund `#252b38`, Brustbild |
| Item-Icon | `public/sprites/items/<id>.png` (+ `items/32/<id>.png`) | 16x16 (32x32) | Motiv 12–15 px, 8–14 Farben, Stilvorlage `items/dsz_*.png` |
| Kampfhintergrund | `public/sprites/battle/bg_<ort>.png` | 480x270, deckend | Boden unten ca. 60 px frei für Figuren |
| Boss-Zwischenszene | `public/sprites/ui/zwischenszenen/<ordner>/cs_*.png` | 480x270 transparent | Figur = Kampfblatt ganzzahlig vergrößert, Füße y=240, x=300 |
| Bestiar-Karte | `public/sprites/ui/bestiary/gr_<id>.png` | 96x128 | Figur wie Kampfblatt, dunkler Grund |
| Boss-Büste | `public/sprites/ui/FD_boss_<id>.png` | 160x160 | |

## Häufige Ablehnungsgründe (aus Sebs Prüfungen)
- Figur sieht nicht aus wie im Spiel (immer gegen das Kampfblatt vergleichen).
- „Goofy“: Comic-Proportionen, grelle Farben (Pink/Orange/Gelb), Grimassen. Ernst bleiben.
- Verwaschen, keine Gesichter, einfarbige Flächen.
- Leuchtränder, Rauschen, verkleinerte Malerei.
- Zwischenbilder als Überblendung statt echter Zwischenpose.
