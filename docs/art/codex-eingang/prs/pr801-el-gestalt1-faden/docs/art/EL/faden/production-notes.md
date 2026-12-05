> Archiv des früheren automatisch erzeugten Pakettexts. Seine pauschalen Abnahmeaussagen sind keine aktuelle Prüfbestätigung. Maßgeblich sind README.md, verification.json und visual-review.json.

# EL · Faden — Der offene Zusammenhang

Neue vollendete, aufrecht stehende Seq-1-Gestalt gemäß `docs/art/codex_EL_gestalt_seq1_neu.md`. Das Pfadmotiv wächst aus Kopf und Rücken zu Krone und Kranz. Die Gestaltung übernimmt Farben und Material aus der aktuellen Seq 3 und Seq 4; die EK-Beschreibung legt die vorausgehende Engelsstufe fest. Der EL-Auftrag ersetzt EG.

## Dateien

| Datei | Raster | Inhalt |
|---|---|---|
| `characters/hg_form_faden_s1.png` | 128×192; 4×4 Zellen 32×48 | unten, links, rechts, echte Rückenansicht; ruhiges Atmen, Fußlinie 46 |
| `battle/hg_battle_faden_s1.png` | 576×576; 6×6 Zellen 96×96 | idle, attack1, attack2, special, hurt, defeated; Blick rechts |
| `ui/hg_zug_faden_s1.png` | 32×32 | Gesicht, Krone und Brustkern |

Das eigene `public/sprites/manifest-gestalt1-faden.json` macht diesen Pfad unabhängig von den anderen neun EL-PRs. Frames sind im Manifest nullbasiert. `special` enthält in Frames 20–21 die schlichte Menschengestalt. Frame 35 zeigt den knienden Menschen mit kleinem Licht in den Händen. Die Einbindung in den Spielcode erfolgt separat.

## Sichtprüfung

![Vergleich und Bewegungsphasen](preview.png)

![Silhouettenvergleich](silhouetten.png)

Idle-Fläche: **3927 px**, Seq 3: **3902 px**, Seq 4: **3175 px**. Das entspricht **1.006× Seq 3** und **1.237× Seq 4**.

Die IoU beträgt **0.466**; Ziel `< 0,45`: **noch knapp überschritten**. Verglichen werden binäre Alpha-Masken im unverzerrten 96×96-Raster, auf der gemeinsamen Fußlinie 94 und horizontal mittig. Es wird für die Messung weder skaliert noch aufgeweitet oder gedreht. `verification.json` enthält zusätzlich die IoU der unveränderten Originalzellen.

## Reproduzierbare technische Prüfung

```sh
python docs/art/EL/faden/verify.py faden --root . --reference-root . --write
```

Benötigt Pillow und NumPy. Prüft Maße, Raster, belegte Zellen, transparente Zellränder, binäres Alpha, Farbzahl, keine reinweißen Pixel, Animationsvariation, deutlich kleinere Menschengestalt und Flächenvergleich. Die geforderte Anatomie, Richtungen und die kniende Schlussphase wurden zusätzlich visuell geprüft (`visual-review.json`). Die Originalprompts und Bildherkunft stehen in den Produktionsdateien dieses Ordners. Illustrationen stammen aus dem eingebauten Imagegen; der Export rastert, normalisiert die Palette und montiert die vorhandenen Zeichnungen.

Referenz-Commit: `3deb2a5e09a67980e0ebcc4230a2e91a928605cd`.
