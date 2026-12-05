> **HOCHLADEN:** `starling-vorlagen.zip` · Projektordner: `codex-grok-prompts/pixel-art/vorlagen/starling-vorlagen.zip` · sonst nichts
> **CODEX-EINSTELLUNG:** großes Modell, Aufwand mittel (neues Boss-Design)
> **ABLAUF:** zuerst nur **Probe** (Teil A: `starling_s3.png` Reihen idle und phase_in), dann stoppen und auf mein OK warten; danach Teil B (Rest Seq 3, dann Seq 2, Büsten, Zugbilder)

# Paket EM: Starlings mythische Gestalt Seq 3 und Seq 2

Du hast keinen Zugriff auf das Spiel. Alles steht hier und in der Zip. **Liefere nur Bilder** (Abschnitt 5).

## 1. Worum es geht
Lucius Starling ist der Gegenspieler: blonder, zerzauster Professor im dunklen Mantel mit Brennglas, der Beyonder „erntet“ und ihre Kräfte als Sterne einsammelt. Er ist dem Spieler immer eine Stufe voraus:
- Kapitel 1 (fertig): Seq-4-„Sternsammler“ (`vorlagen/starling2.png`).
- **Dunscar:** Phase 1 als Mensch (`vorlagen/enemy_starling.png`), Phase 2 **Seq-3-Gestalt** (neu).
- **Thron, Kapitel 6:** Phase 2 **Seq-2-Gestalt** (neu). Angriffe: Brennglas des Alten, Sternregen, Zwölf Namen, Die letzte Ernte.

**Jede Stufe ist eine klar andere Gestalt** (Silhouette, Körperbau, Motiv), nicht nur größer oder heller. Gleich bleiben: heller Schopf, dunkler Mantelstoff, Messing, Brennglas, Sterne in Bein-Weiß und Türkis.

| Stufe | Gestalt | Silhouette |
|---|---|---|
| Seq 4 (fertig) | Mensch mit Messingbögen und Sternfunken | schlank, menschlich |
| **Seq 3 „Sternernter“** | Mantel aufgerissen zu einem bodenlangen **Nachthimmel-Umhang**, innen hängen an Ketten kleine Glasgefäße mit gefangenen Sternen (Beute). **Deutlich größer, vorgebeugt**, Arme lang und dürr; der rechte Arm ist zu einer langen **Messing-Sichel aus Astrolabium-Ringen** gewachsen; die linke Hand hält ein Brennglas so groß wie sein Kopf, dahinter ein riesig vergrößertes Auge. Haar steht wie bleiche Korona ab. Umhang schleift, Füße kaum sichtbar. | groß, gebückt, Sichel weit vorn |
| **Seq 2 „Hand des Alten“** | Kein Mensch mehr: ein schwebendes **Orrery** aus Messingringen. In der Mitte eine große **Brennglaslinse**, dahinter verschwommen sein Gesicht; der Schopf brennt oben als bleiche Flamme. Auf den Ringen kreisen **zwölf gefangene Sterne** in kleinen Käfigen. Zwei Flügel aus zerrissenem dunklem Sternkarten-Pergament mit hellen Punkten und Linien. Darunter hängen leere Mantelfetzen, zwei Mäntel übereinander. | breit, rund, schwebend |

## 2. Dateien
| Datei | Maße | Inhalt |
|---|---|---|
| `battle/starling_s3.png` | 1024×896, Zellen 128×128, 8×7 | Kampfblatt Seq 3, **Blick nach links** |
| `battle/starling_s2.png` | 1024×896, Zellen 128×128, 8×7 | Kampfblatt Seq 2, Blick nach links |
| `ui/X_08_boss_starling_s3.png` | 160×160 | Büste Seq 3 (Format wie `vorlagen/X_08_boss_starling2.png`) |
| `ui/X_08_boss_starling_s2.png` | 160×160 | Büste Seq 2 |
| `ui/zug_starling_s3.png` | 32×32 | Zugbild Seq 3, Blick links |
| `ui/zug_starling_s2.png` | 32×32 | Zugbild Seq 2, Blick links |

Reihen der Kampfblätter (Aufbau wie `vorlagen/starling2.png`, ungenutzte Zellen leer):
| Reihe | Animation | Frames | Seq 3 | Seq 2 |
|---|---|---|---|---|
| 0 | idle | 4 | wiegt gebückt, Sterne flackern, Sichel pendelt | Ringe drehen, Sterne kreisen, Linse pulsiert |
| 1 | attack | 6 | Brennglas hoch, gebündelter Strahl nach links bis kurz vor den Rand | breiter Strahl aus der Linse |
| 2 | special | 6 | „Ernte“: Sichel holt aus (Frames 2–3 gleiche Pose), reißt nach links, Lichtfunken fliegen **zu ihm zurück** | „Die letzte Ernte“: Ringe kippen nach vorn, Lichtsichel über die ganze Breite |
| 3 | cast | 6 | „Sternregen“: Umhang öffnet sich, Sterne steigen auf und fallen nach links | „Zwölf Namen“: die zwölf Käfigsterne fliegen nacheinander nach links |
| 4 | hit | 3 | zuckt, Sterne fallen aus dem Umhang | Ringe verrutschen, Linse bekommt einen Riss |
| 5 | phase_in | 8 | Verwandlung **aus der Menschenform** (Frame 0 = Mensch wie `enemy_starling.png`): Mantel reißt auf, Sterne strömen hinein, Arm wächst zur Sichel; Frame 7 = idle Frame 0 | aus dem frierenden Mann mit zwei Mänteln: er steht auf, Ringe wachsen aus dem Rücken, Körper wird zur Linse; Frame 7 = idle Frame 0 |
| 6 | defeat | 6 | sinkt in die Knie, Sterne entweichen, letzter Frame: der Mensch kniet | Ringe fallen, Linse zerspringt, letzter Frame: der Mensch liegt am Boden |

Figur in der Zelle: Seq 3 ca. 100×120, Seq 2 ca. 120×120, Fußlinie y=122–124, 1 px Rand. Seq 2 schwebt 4 px über einem kleinen Schatten.

## 3. Regeln
RGBA, **Alpha nur 0/255** · **Frame für Frame**, nur ganzzahlig Nearest Neighbor verkleinern, per Skript setzen · 16–32 Farben je Kampfblatt, Farben aus `starling2.png` · Umriss 1 px `#1a1c2c`, kein Anti-Aliasing, keine Verläufe · Detailgrad wie `starling2.png` · nichts aufkleben · kein Text · Blick **nach links**.

Style-Block vor jeden Bild-Prompt:
```
Top-down 3/4 pixel art for a dark 2D mystery game. Original foggy Victorian industrial world with occult undertones. Crisp hard pixels, no anti-aliasing, no gradients, 2-3 shades per material, light from top-left, 1px outline #1a1c2c. Max 32 muted colors matching the reference: slate blue, fog grey, soot brown, rust, brass, bone white (#ebcd8d/#bbae95, never pure white); amber only for holy light; turquoise #6fe0d0 or violet only for occult effects. Melancholic, dignified, unsettling, never gory, never cute. Transparent background, no text. Avoid: flat shapes, vector or 3D look, chibi, anime eyes, existing games or franchises.
```
Beispiel (Seq 3, special Frame 3): `[STYLE] Boss "Lucius Starling", mythical saint form "star harvester": tall stooped figure, pale blond hair standing out like a bleached corona, dark professor's coat torn open into a floor-length night-sky cloak with small glass jars of captured bone-white and turquoise stars hanging on chains inside; right arm grown into a long brass sickle of astrolabe rings; left hand holds a magnifying glass as big as his head, one eye hugely enlarged. Sickle drawn far back for a wide reaping swing. Facing LEFT. 128x128 cell, figure ~100x120 px, feet on y=123.` Referenzbilder: `enemy_starling.png` (Gesicht, Haar) und `starling2.png` (Messing, Farben).

## 4. Lieferung: eine Zip `starling3.zip`
```
battle/starling_s3.png  battle/starling_s2.png  ui/X_08_boss_starling_s3.png  ui/X_08_boss_starling_s2.png  ui/zug_starling_s3.png  ui/zug_starling_s2.png
preview.png      Mensch | Seq 4 | Seq 3 | Seq 2 (idle Frame 0, darunter als schwarze Silhouette), 3-fach, Grund #2a2a33
```
Vor dem Liefern selbst prüfen: Maße, Alpha binär, Farbanzahl, belegte Zellen wie Tabelle, kein Pixel am Zellrand, Bewegung, phase_in Frame 0 deutlich schmaler als Frame 7, Silhouetten-IoU Seq 3 gegen `starling2` **< 0,45** und Seq 2 gegen Seq 3 **< 0,45**.
