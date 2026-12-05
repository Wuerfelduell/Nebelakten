# EL / sq_moor — Das erinnerte Fehlende

## Dateien

- `public/sprites/battle/hg_battle_sq_moor_s1.png`: 576×576, 6×6 Zellen zu 96×96.
- `public/sprites/characters/hg_form_sq_moor_s1.png`: 128×192, 4×4 Zellen zu 32×48; Fußlinie y=46.
- `public/sprites/ui/hg_zug_sq_moor_s1.png`: 32×32.

Kampfreihen: idle, attack1, attack2, special, hurt, defeated. Karte: unten, links, rechts, echte Rückenansicht. Die Gestalt steht. Kranz und Krone sind aus Kopf und Rücken gewachsene Körperteile.

## Erstellung

Neue Rasterkunst mit dem eingebauten Imagegen-Werkzeug. Material- und Farbvorlagen: aktuelle Seq-3- und Seq-4-Kampfblätter desselben Pfades. Die alte Seq-2-Grafik wurde nicht verwendet. Zum Prüfzeitpunkt war kein neuer EK-Branch verfügbar. Die menschliche Stillform diente nur als Vorbild für Schließen/Niederlage.

`prompts.txt` enthält die tatsächlich ausgeführten Iterationen und den durch das Bildlimit blockierten Folgeauftrag. `generation.json` nennt die gewählten Quellen, SHA-256, Zuschnitte, Rastertransformationen und Palette. Technischer Export mit ImageMagick: Alpha-Schwelle 128, Nearest Neighbor, Wiederherstellung des geforderten 1px-Außenumrisses #1a1c2c nach dem Rasterexport, feste Zellgrenzen, Palette der neuen Seq 3 (höchstens 32 sichtbare Farben). Keine programmatisch gezeichneten Ersatzwesen.

## Prüfung

Technische Prüfung bestanden: Maße, Zellbelegung, binäres Alpha, Farbanzahl, weiße Pixel, Zellränder, Animationsvariation, deutlich kleinere Menschen in special3–4. Native Exporte und Vorschau visuell geprüft.

Idlefläche 4685 px; Seq3 3853 px; Seq4 4220 px. IoU unten/mittig registriert: 0.511953; Ziel <0,45 **nicht erreicht**. Vergleich erfolgt ohne Größenänderung der Referenz.

## Offene Abweichungen

- IoU target<0.45 not reached: 0.511953; shapes not warped to optimize metric.
- Special cells22/23 show a calm ring around chest/upper torso, smaller than the requested full large light ring. Early closing cells18/19 are modest crown contraction, not full encasement in both frames. Correction blocked by imagegen daily usage limit.

`preview.png` zeigt Seq3 und neue Seq1 sowie Karte, Zugbild, Schließen und Niederlage. `silhouetten.png` zeigt den nachvollziehbaren Alphamaskenvergleich. Es wurde kein Spielcode verändert.
