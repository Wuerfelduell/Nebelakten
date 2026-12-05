# Codex-Paket DZ2: Seq-3-Gestalt nachbessern (alle 10 Pfade)

**Batch-Name:** `gestalt3b` · **30 PNGs** · Dateinamen wie bisher mit Endung `_s3` (sie ersetzen die alte Lieferung)

**Hochladen zu diesem Prompt:** `gestalt-vorlagen.zip` (enthält Seq-4-Vorlagen, die bisherige Seq-3-Lieferung, Seq 1 und Referenzen).

Die mythische Gestalt eines Pfades wächst mit der Sequenz: Seq 4 roh → **Seq 3 gefestigt („Heiliger“)** → Seq 2 engelhaft → Seq 1 still. Die erste Seq-3-Lieferung (`vorlagen/seq3_aktuell/`) war technisch sauber, hatte aber vier Mängel. Diese Runde behebt genau die.

## 1. Was falsch war und was jetzt gilt
1. **Kampfblätter fast unbewegt.** Alle 36 Frames waren fast dieselbe Standpose. **Neu:** Übernimm die Bewegung der Seq-4-Vorlage `vorlagen/seq4/battle/hg_battle_<p>.png` **Reihe für Reihe und Frame für Frame**: gleiche Pose, gleiche Effekte, gleicher Ablauf, nur mit der gewachsenen Seq-3-Figur.
   - idle: ruhiges Atmen/Schweben (1–2 px)
   - attack1: Ausholen und Nahangriff mit dem Hauptmotiv; Frames 3 und 4 (0-basiert 2/3 der Reihe) sind die gleiche Ausholpose wie in der Vorlage, mit Schlag-Effekt (Bogen, Funken) wie in der Vorlage
   - attack2: das Pfadmotiv greift weit aus (Licht, Fäden, Masken, Schallring, Dampf, Hammer, Tür, Waagschale, Torfranke, Pendel), sichtbarer Effekt
   - special: großer Pfadeffekt um die Figur (Aura, Ringe, Partikel), bleibt in der Zelle
   - hurt: deutliches Zurückzucken, nach hinten geneigt
   - defeated: die Figur bricht zusammen und zerfällt in ihr Pfadmaterial, letzter Frame liegt am Boden oder ist nur noch ein Rest
2. **Reihe „oben“ der Karte war eine auf den Kopf gestellte Vorderansicht.** **Neu:** echte **Rückenansicht** (Hinterkopf, Rücken, Rückseite der Zusätze), 4 Lauf-Frames, Kopf oben, Füße auf y=46, wie `vorlagen/seq4/characters/hg_form_<p>.png` Reihe 4.
3. **Zusätze wirkten aufgeklebt** (flache Rechtecke ohne Schattierung und Umriss). **Neu:** Jeder Zusatz ist Teil des Körpers: gleiche Schattierung (2–3 Stufen), gleicher Umriss, Material sichtbar (Messing glänzt, Eisen hat Nieten und Rost, Moos ist ungleichmäßig), überlappt den Körper natürlich.
4. **Die Figur war nur leicht vergrößert.** **Neu:** sichtbar gewachsen: Karte ca. 24×45 px statt 20×44, Kampf ca. 60×90 px statt 48×85.

## 2. Aussehen je Pfad (Seq 3 = Seq-4-Gestalt + folgendes)
Die Gestalt muss **sofort als dieselbe Kreatur** wie Seq 4 erkennbar sein (Silhouette, Hauptfarbe, Kopf).
| Pfad | Seq 3 | Besonders beachten (alte Lieferung) |
|---|---|---|
| laterne | Körper wird ein Laternengehäuse aus dunklem Messing mit drei Glasfenstern, ruhiges Amberlicht dahinter; zwei kleine Laternen schweben an Ketten um die Schultern | Gehäuse war ein flacher Kasten auf der Brust: jetzt rundes Messinggehäuse mit Glanzlicht, Fenstersprossen, Licht fällt auf den Mantel |
| faden | Mehr Fäden, straff wie Saiten; vier dünne Spinnfinger aus dem Rücken, an jedem eine Nadel; Nähte sauber | gut gelungen, nur Bewegung und Rückenansicht nachbessern |
| maske | Kranz aus fünf Masken um den Kopf, das mittlere Gesicht glatt und leer; Mantel aus Theaterstoff mit Faltenwurf | Masken waren weiße Flecken: jetzt schattierte Masken mit Augenlöchern in Bein-Weiß |
| echo | Rumpf ist ein offener Glockenkörper; drei Schallringe kreisen um ihn (Bein-Weiß), Mund ein dunkles Loch mit schwachem Türkis | Ringe als echte Bögen mit Lücken, nicht als dünne Striche |
| kessel | Bauch ist ein Kupferkessel mit Deckelkrone, zwei Dampfsäulen aus den Schultern; Arme mit Messingrohren umwickelt, Tropfen grünlich | **war ein flacher Bogen auf der Brust**: jetzt runder, gewölbter Kupferkessel mit Nieten, Glanzlicht, Deckel mit Griff, Dampf in festen Pixelwolken |
| eisen | Breiter, Plattenpanzer aus genieteten Eisenplatten; ein Arm endet in einem Hammerkopf; Rost an den Kanten, zwischen den Platten glüht es rot-orange | **war ein Kasten wie ein Bildschirm**: jetzt mehrere überlappende Panzerplatten über Brust und Schultern, Nieten, Rostkanten, glühende Fugen dazwischen; Hammerkopf am Arm, nicht schwebend daneben |
| schluessel | Türrahmen hinter der Gestalt wie ein Rückenschild; großer Schlüsselring am Gürtel (sieben Schlüssel); Hände länger, Finger wie Dietriche | **war ein dünner Rechteck-Umriss**: jetzt massiver Holz-/Steinrahmen mit Tiefe und Schattierung, teils von der Figur verdeckt; Schlüsselring klein am Gürtel statt Zahnreihe |
| sq_waage | Zwei Waagschalen schweben links und rechts auf Schulterhöhe, an der Brust ein Pendelstein als Gegengewicht; Haltung aufrecht und streng | Balken war eine flache Linie: jetzt Messing mit Schattierung |
| sq_moor | Größer und schwerer, Moos und Wollgras über den Schultern, im Brustkorb ein dunkles Wasserauge; Schlick an den Füßen (nur Karte) | **Wasserauge war ein Kasten**: jetzt eine unregelmäßige, nasse Öffnung im Torf mit dunklem Wasser, Glanzpunkt und Moosrand |
| sq_uhr | Im Rumpf ein sichtbares Uhrwerk mit zwei Zahnrädern, langes Pendel unter dem Körper; Kopf wie ein Zifferblatt ohne Ziffern | Zahnräder als Linien: jetzt mit Zähnen, Messing schattiert, Pendel schwingt in idle |

## 3. Bild-Prompt (je Frame, Beispiel Eisen, attack1 Frame 3)
```
[STYLE BLOCK]
Single pixel-art sprite frame, transparent background. Mythical creature form of the "Iron" path, stage two: the same hulking riveted iron colossus as the reference image, but larger and more solid; overlapping riveted iron armor plates over chest and shoulders with rusty edges and a faint red-orange glow in the seams; one arm ends in a heavy hammer head. Pose: winding up a heavy overhead hammer blow, body twisted back, exactly like the reference frame. Facing right, 3/4 top-down view. Fits a 96x96 cell, figure about 60 px wide and 90 px tall, feet on the bottom row.
```
Als Bildreferenz **immer zwei Bilder mitgeben**: den gleichen Frame aus `vorlagen/seq4/battle/hg_battle_<p>.png` (für die Pose) und Frame 0 aus `vorlagen/seq3_aktuell/battle/hg_battle_<p>_s3.png` (für die Zusätze, aber besser gemalt).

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
| Karte `characters/hg_form_<p>_<stufe>.png` | 128×192 | 32×48 | 4×4 | unten (zum Betrachter), links, rechts, **oben = Rückenansicht**; je 4 Lauf-Frames; Fußlinie y=46 |
| Kampf `battle/hg_battle_<p>_<stufe>.png` | 576×576 | 96×96 | 6×6 | idle, attack1, attack2, special, hurt, defeated (je 6 Frames); Füße auf der untersten Reihe |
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

## 4. Abnahme (☐ vor Lieferung abhaken)
☐ 30 Dateien, Namen exakt (`_s3`) · ☐ Maße und Raster genau · ☐ Alpha binär · ☐ 16–32 Farben im Kampf · ☐ Kampfreihen bewegen sich wie in der Seq-4-Vorlage (Prüfskript: Bewegung grün) · ☐ defeated bricht zusammen · ☐ Karte Reihe „oben“ = Rückenansicht, Kopf oben · ☐ keine flachen, unschattierten Zusätze · ☐ sichtbar größer als Seq 4 · ☐ preview.png + check.txt
