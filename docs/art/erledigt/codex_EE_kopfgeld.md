> **HOCHLADEN:** `kopfgeld-vorlagen.zip` · Projektordner: `codex-grok-prompts/pixel-art/vorlagen/kopfgeld-vorlagen.zip` · sonst nichts
> **CODEX-EINSTELLUNG:** kleines Modell, Aufwand niedrig (Routine-Kampfblätter, Menschen)
> **ABLAUF:** zuerst nur **Probe** (Teil A: `enemy_k4s_kg_aschmann.png`), dann stoppen und auf mein OK warten; danach Teil B (die übrigen 3)

# Paket EE: Die vier Kopfgeldziele von Calderwick (4 Kampfblätter)

Du hast keinen Zugriff auf das Spiel. Alles steht hier und in der Zip. **Liefere nur Bilder** (Abschnitt 4), keinen Code.

## 1. Worum es geht
Vier gesuchte Beyonder (Seq 4–3) in **Menschengestalt**, gegen die der Spieler kämpft. Ihre Kraft zeigt sich nur in den Effekten, nicht im Körper. Kein Monster, keine Kreaturform.

| Datei | Wer | Pfad | Aussehen | special |
|---|---|---|---|---|
| `enemy_k4s_kg_aschmann.png` | Gerold Aschmann, der Rückfällige | Kessel | verwahrloster Alchemist, fleckiger Kittel, zitternde Hände, Phiolengurt | grünliche Sudwolke |
| `enemy_k4s_kg_vell.png` | Ines Vell, die Stimme aus dem Schacht | Echo | hagere Frau in Bergmannsjacke, Grubenlampe am Helm, Mund offen | Schallring steigt aus dem Boden |
| `enemy_k4s_kg_dorn.png` | Kaspar Dorn, ohne Gesicht | Maske | Mann im Anzug, Gesicht glatt wie Wachs | Gesicht wechselt dreimal (drei verschiedene Masken) |
| `enemy_k4s_kg_hollin.png` | Marthe Hollin, Wegezoll | Eisen | Zöllnerin im Reitmantel, Schlagbaum-Stange als Waffe | eine Eisenschranke fällt vor ihr herab |

## 2. Format (alle 4 gleich)
- **576×576, Zellen 96×96, 6 Spalten × 6 Reihen:** idle, attack1, attack2, special, hurt, defeated (Raster wie `vorlagen/hg_battle_kessel.png`), aber **Blick nach links**.
- Figur ca. 40×80 px, Füße auf derselben Zeile wie in der Vorlage, in allen Frames gleiche Fußlinie.
- Stil der Menschen: wie `vorlagen/enemy_ez_torfmutter.png` und `enemy_k3k_staubschmuggler.png` (dort 48er Zellen; hier doppelt so groß **neu zeichnen**, nicht hochskalieren). Muss vor `vorlagen/bg_cw_gleisfuss.png` lesbar sein.
- Bewegung: **idle** Atmen · **attack1** Nahangriff, holt sichtbar aus, Frames 3 und 4 gleiche Ausholpose · **attack2** Pfadeffekt nach links · **special** wie Tabelle · **hurt** kippt zurück · **defeated** sinkt zu Boden.

## 3. Regeln
RGBA, **Alpha nur 0/255** · **Frame für Frame** erzeugen, nur ganzzahlig Nearest Neighbor verkleinern, per Skript setzen · 16–32 Farben je Blatt, Palette aus `vorlagen/battle_player.png` · Umriss 1 px `#1a1c2c`, kein Anti-Aliasing, keine Verläufe · nichts aufkleben · kein Text · 1 px Abstand zum Zellrand.

Style-Block vor jeden Bild-Prompt:
```
Top-down 3/4 pixel art for a dark 2D mystery game. Original foggy Victorian industrial world with occult undertones. Crisp hard pixels, no anti-aliasing, no gradients, 2-3 shades per material, light from top-left, 1px outline #1a1c2c. Max 32 muted colors: slate blue, fog grey, soot brown, moss green, rust, brass, bone white (#ebcd8d/#bbae95, never pure white); turquoise #6fe0d0 or violet only for occult effects. Melancholic, unsettling, never gory, never cute. Transparent background, no text. Avoid: flat shapes, vector or 3D look, chibi, anime eyes, existing games or franchises.
```
Beispiel (Hollin, attack1 Frame 3): `[STYLE] Single 96x96 battle sprite frame: a stern toll-keeper woman in a long riding coat swinging a striped iron barrier pole overhead, winding up for a heavy blow. Human, no creature features. Facing LEFT, figure ~40x80 px, feet on the bottom row.`

## 4. Lieferung: eine Zip `kopfgeld.zip`
Die 4 PNGs plus `preview.png` (jedes Blatt 2-fach, darunter Frame 0 vor `bg_cw_gleisfuss.png`). Vorher selbst prüfen: Maße, Alpha binär, 16–32 Farben, kein Pixel am Zellrand, Bewegung (attack1/attack2/special/defeated: ein Frame weicht ≥ 800 Pixel vom idle-Frame 0 ab).
