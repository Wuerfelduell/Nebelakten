# Codex-Paket EA2: Seq-2-Gestalt neu (Engelsform, alle 10 Pfade)

**Batch-Name:** `gestalt2b` · **30 PNGs** · Dateinamen mit Endung `_s2`

**Hochladen zu diesem Prompt:** `gestalt-vorlagen.zip`. Wenn die nachgebesserte Seq-3-Lieferung (`gestalt3b.zip`, Paket DZ2) schon da ist, **die auch hochladen** und als Seq-3-Vorlage verwenden; sonst gilt `vorlagen/seq3_aktuell/` plus die Seq-4-Vorlage.

Die mythische Gestalt wächst mit der Sequenz: Seq 4 roh → Seq 3 gefestigt → **Seq 2 engelhaft (dieses Paket)** → Seq 1 still. 

## 1. Warum die erste Seq-2-Lieferung abgelehnt wurde
Die erste Lieferung war ein **völlig anderer Stil**: flache Kegelfiguren aus Grundformen, nur 4–11 Farben, keine Schattierung, kein Bezug zur Seq-4/Seq-3-Gestalt; auf der Karte waren alle vier Richtungen gleich und ohne Laufbewegung. Das darf nicht wieder passieren:
- **Ausgangspunkt ist die Seq-3-Gestalt** desselben Pfades (gleicher Kopf, gleiche Hauptfarbe, gleiche Materialien). Man nimmt sie und lässt sie weiter wachsen. Nie bei null mit Grundformen anfangen.
- Detailgrad und Schattierung wie `vorlagen/seq4/` (16–32 Farben im Kampf).
- Karte: vier echte Richtungen (vorn, links, rechts, Rücken) mit je 4 Bewegungs-Frames.

## 2. Was Seq 2 ausmacht
Dieselbe Kreatur, jetzt **schwebend** (Füße 2–3 px über der Fußlinie, darunter ein kleiner dunkler Schatten auf y=44–46), mit **Flügeln oder Lichtbahnen, die aus dem Pfadmotiv gebaut sind** (keine Federn), und einem **hellen Kern** (Amber, sparsam Türkis). Füllt die Zelle fast ganz: Karte ca. 28×44 px, Kampf ca. 80×90 px, aber **1 px Abstand zum Zellrand**. Würdevoll, unheimlich, nicht niedlich. Weiß nur als Bein-Weiß `#ebcd8d`/`#bbae95`.

| Pfad | Seq 2: Engelsform (aufbauend auf Seq 3) |
|---|---|
| laterne | Das Messing-Laternengehäuse ist offen, darin eine reine Amberflamme statt Gesicht; sechs Lichtbahnen wie Flügel, jede endet in einer kleinen Laternenflamme; die schwebenden Laternen kreisen weiter |
| faden | Flügel aus gespannten Fäden wie Harfensaiten zwischen langen Nadeln (aus den Spinnfingern gewachsen); die Gestalt hängt an Fäden, die oben aus der Zelle laufen (am Zellrand abgeschnitten, 1 px vorher enden) |
| maske | Der Maskenkranz ist zu einem Fächer aus Masken geworden, zwei Flügel, alle Augen geschlossen; das Gesicht in der Mitte ist ein heller Spiegel; Theatermantel bleibt |
| echo | Die Glocke ist zur offenen Krone geworden; konzentrische Schallringe als Flügel; Doppelkontur (Echo) an den Kanten, 1 px versetzt, dunkler |
| kessel | Der Kupferkessel glüht innen amber; die Deckelkrone schwebt als Heiligenschein über dem Kopf; Flügel aus Dampf in festen Pixelwolken |
| eisen | Flügel aus aufgefächerten Eisenplatten wie Klingen, mit Nieten verbunden; ein schwerer Schmiedering schwebt hinter dem Rücken; glühende Fugen heller als bei Seq 3; Hammerarm bleibt |
| schluessel | Zwei Türrahmen als Flügel, durch die helles Licht fällt (aus dem Rückenschild gewachsen); Schlüssel kreisen wie ein Ring um die Hüfte; Gestalt schmal und hoch |
| sq_waage | Die Waagschalen sind zu großen Flügelscheiben geworden, ausbalanciert; ein Waagbalken liegt über den Schultern wie ein Joch; Augen verbunden |
| sq_moor | Flügel aus Schilf und Wollgras, in denen Wasser steht; Körper dunkel wie Moorwasser, das Wasserauge ist zu einem bleichen Licht in der Brust geworden |
| sq_uhr | Zwei riesige Uhrzeiger als Flügel, ein Ring aus Zahnrädern als Heiligenschein; das Pendel ist zur Lichtsäule unter dem Körper geworden |

## 3. Bewegung
**Karte (je Reihe 4 Frames):** Schweben statt Gehen: Körper 1 px auf und ab, Flügel bewegen sich leicht, Schatten bleibt stehen. Reihe „oben“ zeigt den **Rücken** mit den Flügelansätzen.

**Kampf (je Reihe 6 Frames, Ablauf wie in `vorlagen/seq4/battle/hg_battle_<p>.png`):**
- idle: langsames Schweben, Körper 1–2 px auf und ab, Flügel atmen
- attack1: Flügelschlag mit dem Pfadmotiv nach vorn (rechts), Frames 3 und 4 sind eine gleiche Ausholpose
- attack2: Lichtbahn/Pfadmotiv schießt weit nach rechts, sichtbarer Effekt bis an den rechten Zellrand (1 px Abstand)
- special: volle Entfaltung, Flügel ganz offen, heller Kern leuchtet, Effekt rund um die Figur
- hurt: Flügel zucken zusammen, Körper kippt nach hinten
- defeated: Flügel lösen sich in Pfadmaterial auf, die Figur sinkt zu Boden, letzter Frame ein Rest am Boden

## 4. Bild-Prompt (je Frame, Beispiel Uhr, idle Frame 1)
```
[STYLE BLOCK]
Single pixel-art sprite frame, transparent background. Mythical creature form of the "Clock" path, angelic stage: the same clockwork figure as the reference image (exposed gear movement in the torso, blank clock-face head, brass and dark cloth), now hovering a few pixels above the ground; two enormous clock hands spread behind it like wings, a halo ring of interlocking brass gears above the head, the pendulum has become a column of soft amber light below the body. Shaded brass with 2-3 tones, 1px outline #1a1c2c. Pose: calm hovering, wings slightly open. Facing right, 3/4 top-down view. Fits a 96x96 cell, figure about 80 px wide and 90 px tall, 1 px margin to the cell edge.
```
Als Bildreferenz **immer mitgeben**: Frame 0 der Seq-3-Gestalt (nachgebessert oder `vorlagen/seq3_aktuell/`) für Aussehen und Farben, und den gleichen Frame der Seq-4-Vorlage für die Pose.

## 0. Gemeinsame Regeln (gelten für jedes Bild)

Du hast **keinen Zugriff aufs Spiel-Repo**. Alles, was du brauchst, steht in dieser Datei und in der hochgeladenen `gestalt-vorlagen.zip`:
```
vorlagen/seq4/          Seq-4-Gestalt (Grundform): characters/hg_form_<p>.png, battle/hg_battle_<p>.png, ui/hg_zug_<p>.png
vorlagen/seq3_aktuell/  bisherige Seq-3-Lieferung: characters/hg_form_<p>_s3.png, battle/hg_battle_<p>_s3.png, ui/hg_zug_<p>_s3.png
vorlagen/seq1/          Seq-1-Endgestalt („still“): characters/…_still.png, battle/…_still.png
vorlagen/referenz/      battle_player.png (Palettenreferenz), enemy_hs_engel_1.png (nur Stimmung, nicht kopieren),
                        manifest-halbgott.json (Manifest-Format), kampf_/karte_seq4_3_2_1.png (Vergleich je Pfad, Zeilen Seq 4/3/2/1)
```
Pfade `<p>`: `laterne, faden, maske, echo, kessel, eisen, schluessel, sq_waage, sq_moor, sq_uhr`.

### 0.1 Harte Vorgaben
1. **Echte Transparenz:** RGBA-PNG, Hintergrund Alpha 0, **nur Alpha 0 oder 255**, kein Rand, kein gemaltes Schachbrett. Leere Bereiche voll transparent.
2. **Exakte Maße und Raster** (Tabelle unten). Ein Motivpixel = ein Bildpixel.
3. **Frame für Frame erzeugen:** jede Pose einzeln (gern 8-fach größer), **nur ganzzahlig mit Nearest Neighbor** verkleinern, per Skript zum Sheet zusammensetzen. Nie ein ganzes Sheet als ein Bild generieren.
4. **Palette:** max. **32 Farben je Datei**, keine Halbtöne durch Skalierung. Farben aus der jeweiligen Seq-4-Vorlage plus `battle_player.png`. **Mindestens 16 Farben** je Kampfblatt, damit Schattierung da ist.
5. **Umriss:** 1 px `#1a1c2c` um die Figur (nicht reines Schwarz). Kein Anti-Aliasing, keine Verläufe.
6. **Stil = Seq-4-Vorlage:** gleicher Detailgrad, 2–3 Schattenstufen, Licht von oben links. Keine flachen Grundformen (Kegel, Rechtecke, Kreise ohne Schattierung).
7. **Kein Text** im Bild.
8. **Kampfblätter schauen nach rechts.**
9. Nichts darf über den Zellrand ragen (1 px Abstand zum Rand in jeder Zelle).

### 0.2 Raster (für jeden Pfad 3 Dateien, zusammen 30)
| Datei | Maße | Zelle | Spalten×Reihen | Reihen |
|---|---|---|---|---|
| Karte `characters/hg_form_<p>_<stufe>.png` | 128×192 | 32×48 | 4×4 | unten (zum Betrachter), links, rechts, **oben = Rückenansicht**; je 4 Frames; Schatten auf y=44–46, Figur schwebt darüber |
| Kampf `battle/hg_battle_<p>_<stufe>.png` | 576×576 | 96×96 | 6×6 | idle, attack1, attack2, special, hurt, defeated (je 6 Frames); Schatten auf der untersten Reihe, Figur schwebt 2–3 px darüber |
| Zugbild `ui/hg_zug_<p>_<stufe>.png` | 32×32 | 1 Bild | | Kopf/Oberkörper aus dem neuen Kampfblatt |

### 0.3 Style-Block (vor jeden Bild-Prompt)
```
STYLE GUIDE (apply to every asset):
Top-down 3/4 perspective pixel art for a 2D mystery/investigation game, readable and clean like classic farming/life-sim pixel games, but dark and atmospheric.
Setting: an original foggy Victorian-era industrial world with occult undertones: gas lamps, soot-stained brick, wrought iron, canals, chapels, secret societies, alchemical potions.
Pixels: crisp hard-edged pixels, no anti-aliasing, no blur, no gradients; 2-3 shade steps per material, light from top-left. 1px outline #1a1c2c on the figure.
Palette: max 32 muted colors matching the reference sprite: slate blues, fog greys, soot browns, mossy greens, rust and brass, bone white (#ebcd8d / #bbae95, never pure white); warm amber only for lamp/holy light; turquoise #6fe0d0 or deep violet only for occult effects, sparingly.
Mood: melancholic, mysterious, dignified, slightly unsettling, never gory, never cute.
Output: TRANSPARENT background (real alpha), no text, no watermark.
Avoid: flat geometric shapes, vector look, 3D render look, painterly style, chibi, anime eyes, references to existing games or franchises.
```

### 0.4 Lieferung
Eine Zip `<batch>.zip`:
```
public/sprites/characters/…   public/sprites/battle/…   public/sprites/ui/…
public/sprites/manifest-<batch>.json   (Format wie referenz/manifest-halbgott.json; Kartenblätter mit baseline 46)
raw/            Rohbilder je Frame
preview.png     je Pfad eine Spalte: Seq 4 | neue Datei | (bei Seq 2 zusätzlich Seq 3 und Seq 1), 3-fach, Grund #2a2a33
check.txt       Ausgabe deines Prüfskripts (Pillow)
```
Das Prüfskript prüft je Datei: Maße, Raster, Farben 16–32 (Kampf) bzw. ≤ 32, Alpha nur 0/255, keine weißen Pixel (>240), keine leere Zelle, kein Motivpixel am Zellrand, **Bewegung**: in attack1, attack2, special und defeated weicht mindestens ein Frame um ≥ 800 Pixel (Alpha-Maske) vom ersten idle-Frame ab, in der Reihe „oben“ der Karte liegt der Kopf oben (oberste Motivzeile in der oberen Zellhälfte). **Erst liefern, wenn alles grün ist.**

## 5. Abnahme (☐ vor Lieferung abhaken)
☐ 30 Dateien, Namen exakt (`_s2`) · ☐ Maße und Raster genau · ☐ Alpha binär · ☐ 16–32 Farben im Kampf · ☐ **gleicher Stil und Detailgrad wie Seq 4/3, keine Grundformen** · ☐ jede Gestalt sofort als Weiterentwicklung der Seq-3-Gestalt erkennbar · ☐ schwebt, Flügel aus dem Pfadmotiv, heller Kern · ☐ Karte: vier verschiedene Richtungen, Rücken oben, Bewegung · ☐ Kampfreihen bewegen sich (Prüfskript grün) · ☐ nichts am Zellrand · ☐ preview.png mit Seq 4 | Seq 3 | Seq 2 neu | Seq 1 je Pfad + check.txt
