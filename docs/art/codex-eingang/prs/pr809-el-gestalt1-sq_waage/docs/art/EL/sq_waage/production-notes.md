# EL / sq_waage — Die quittierte Last

## Dateien

- `public/sprites/battle/hg_battle_sq_waage_s1.png`: 576×576, 6×6 Zellen zu 96×96.
- `public/sprites/characters/hg_form_sq_waage_s1.png`: 128×192, 4×4 Zellen zu 32×48; Fußlinie y=46.
- `public/sprites/ui/hg_zug_sq_waage_s1.png`: 32×32.

Kampfreihen: idle, attack1, attack2, special, hurt, defeated. Karte: unten, links, rechts, echte Rückenansicht. Die Gestalt steht. Kranz und Krone sind aus Kopf und Rücken gewachsene Körperteile.

## Erstellung

Neue Rasterkunst mit dem eingebauten Imagegen-Werkzeug. Material- und Farbvorlagen: aktuelle Seq-3- und Seq-4-Kampfblätter desselben Pfades. Die alte Seq-2-Grafik wurde nicht verwendet. Zum Prüfzeitpunkt war kein neuer EK-Branch verfügbar. Die menschliche Stillform diente nur als Vorbild für Schließen/Niederlage.

`prompts.txt` enthält die tatsächlich ausgeführten Iterationen und den durch das Bildlimit blockierten Folgeauftrag. `generation.json` nennt die gewählten Quellen, SHA-256, Zuschnitte, Rastertransformationen und Palette. Technischer Export mit ImageMagick: Alpha-Schwelle 128, Nearest Neighbor, feste Zellgrenzen, Palette der neuen Seq 3 (höchstens 32 sichtbare Farben). Keine programmatisch gezeichneten Ersatzwesen.

## Prüfung

Technische Prüfung bestanden: Maße, Zellbelegung, binäres Alpha, Farbanzahl, weiße Pixel, Zellränder, Animationsvariation, deutlich kleinere Menschen in special3–4. Native Exporte und Vorschau visuell geprüft.

Idlefläche 3992 px; Seq3 3451 px; Seq4 2985 px. IoU unten/mittig registriert: 0.507290; Ziel <0,45 **nicht erreicht**. Vergleich erfolgt ohne Größenänderung der Referenz.

## Offene Abweichungen

- IoU target<0.45 not reached: 0.507290; shapes not warped to optimize metric.
- Special cell18 is the beginning of contraction; clear crown encasement appears in cell19. Separate regenerated icon was blocked; delivered icon is mechanically cropped from final battle artwork.

`preview.png` zeigt Seq3 und neue Seq1 sowie Karte, Zugbild, Schließen und Niederlage. `silhouetten.png` zeigt den nachvollziehbaren Alphamaskenvergleich. Es wurde kein Spielcode verändert.
