# Codex-Paket EH: Eigene Figuren für Maud Keel (Pfandleiherin) und Oda Kessel (Fasserin)

**Batch-Name:** `maud_oda` (Manifest: `public/sprites/manifest-maud_oda.json`) · **6 PNGs** · Priorität 4

**Stand im Spiel (29.11. geprüft):**
- **Maud Keel** (`wx_pfandleiherin`, Wexmoor, Salzmarkt; Einzelgängerin auf dem Pfad der Waage, Sequenz 6) hat Porträt (4 Stimmungen) und Kopf, aber ihre Kartenfigur ist sehr grob (13 Farben, passt kaum zum Porträt) und **im Kampf leiht sie sich ein umgefärbtes fremdes Blatt** (`enemy_ez_ds_walzenstimme`, ein Mann mit Messinghelm). Wer sie verrät, kämpft gegen jemand völlig anderen.
- **Oda Kessel** (`fasserin`, taucht bei geheimen Zirkeltreffen auf und fasst Beutestücke zu Artefakten) hat Laufblatt, 8 Stimmungen, Posen, Sitzbild und Werkbank. Es fehlt eine **Arbeitsanimation** (man sieht sie nie fassen) und ein Bild für das Ergebnis eines Auftrags (gelungen / missglückt).

Kein Kampfblatt für Oda: sie kämpft im Spiel nicht.

## 0. Gemeinsame Regeln (bitte zuerst lesen, gelten für jedes Bild)

Diese Datei ist **in sich vollständig**. **Keinen Spielcode ändern** (`src/` nicht anfassen). Andere Pakete laufen gleichzeitig: fasse nur die Dateien dieses Pakets an. Der Einbau ins Spiel passiert separat. Keine Extras, keine Varianten, die nicht unten stehen.

### 0.1 Harte Vorgaben (daran sind frühere Lieferungen gescheitert)
1. **Echte Transparenz:** PNG mit Alphakanal (RGBA oder indiziert mit Transparenzindex). Hintergrund **vollständig transparent** (Alpha 0), **binäres Alpha** (nur 0 oder 255), **kein** weißer, grauer oder schwarzer Rand, **kein** Schachbrettmuster als „Transparenz“ ins Bild gemalt. Leere Zellen komplett transparent. Ausnahme nur, wo unten ausdrücklich „opak“ steht.
2. **Exakte Maße:** Bildgröße, Zellgröße, Spalten, Reihen genau wie angegeben. Ein Motivpixel = ein Bildpixel.
3. **Frame für Frame erzeugen, nicht als Gesamtbild:** Jede Pose als eigenes Motiv generieren (gern größer, z. B. 8-fach), dann **nur ganzzahlig mit Nearest Neighbor** aufs Zielraster verkleinern, dann per Skript zum Sheet zusammensetzen. Niemals ein ganzes Sheet als ein Bild generieren und herunterrechnen (matschige Zellen, falsche Inhalte).
4. **Palette:** auf die Spielpalette indizieren, **max. 32 Farben je Datei**, keine Halbtöne durch Skalierung. Referenzpalette: `public/sprites/battle/battle_player.png` plus die je Abschnitt genannte Vorlage.
5. **Umriss:** 1 px Umriss `#1a1c2c` um Figuren, Gegner, Requisiten, Icons (nicht reines Schwarz). Kein Anti-Aliasing, keine Weichzeichnung, keine Verläufe.
6. **Raster der Vorlage übernehmen:** gleiche Zellgröße, Spaltenzahl, Reihenfolge der Animationen und gleiche Fußlinie wie die genannte Vorlage. Dann greift der Einbau ohne Änderung am Raster.
7. **Kein Text** im Bild (keine Buchstaben, Zahlen, Signatur, Wasserzeichen), außer wo ausdrücklich verlangt (Logo).
8. **Blickrichtung:** Kampfblätter von Gegnern schauen nach **links**, Kampfblätter des Spielers (Gestalt) nach **rechts**, wie die Vorlagen.

### 0.2 Style-Block (vor jeden Bild-Prompt setzen, wo `[STYLE BLOCK]` steht)
```
STYLE GUIDE (apply to every asset):
Top-down 3/4 perspective pixel art for a 2D mystery/investigation game, in the readable, cozy-clean style of classic farming/life-sim pixel games, but dark and atmospheric.
Setting: an original foggy Victorian-era industrial world with occult undertones: cobblestone streets, gas lamps, soot-stained brick, wrought iron, canals, chapels, secret societies, alchemical potions.
Pixels: crisp hard-edged pixels, no anti-aliasing, no blur, no gradients; deliberate 2-tone checker dithering only on large surfaces. 1px dark outline in deep blue-grey (#1a1c2c, not pure black) on characters, creatures, props and icons.
Palette: limited muted palette of max 32 colors, matching the existing game sprites. Desaturated slate blues, fog greys, soot browns, mossy greens, rust and brass, bone white (#ebcd8d / #bbae95 instead of pure white); warm amber only for lamp light and holy light; turquoise #6fe0d0 or deep violet reserved for occult/supernatural effects, used sparingly.
Lighting: flat base colors with 2-3 shade steps; light from top-left. Do not bake night darkness into sprites.
Mood: melancholic, mysterious, slightly unsettling, never gory.
Output: TRANSPARENT background (real alpha channel, no checkerboard, no white or black backdrop) unless stated otherwise, orthographic, no text, no letters, no numbers, no watermark, no signature.
Avoid: 3D render look, painterly style, photorealism, chibi exaggeration, anime eyes, references to existing games, films or franchises.
```

### 0.3 Lieferung
- **Bevorzugt als Pull Request** ins Repo `Wuerfelduell/Nebelakten`: PNGs genau unter den Pfaden unten (`public/sprites/...`), bestehende Dateien nicht überschreiben, außer es steht da.
- **Zusätzlich oder falls kein PR geht: eine Zip** `<batch>.zip` mit genau dieser Struktur:
  ```
  <batch>.zip
  ├── public/sprites/...            (alle PNGs, Pfade wie unten)
  ├── public/sprites/manifest-<batch>.json
  ├── raw/                          (Rohbilder vor dem Verkleinern, je Frame)
  ├── preview.png                   (alle Bilder in 3-facher Größe auf dunkelgrauem Grund #2a2a33, beschriftet erlaubt)
  └── check.txt                     (Ausgabe des Prüfskripts)
  ```
- **Manifest** `public/sprites/manifest-<batch>.json` im Format von `public/sprites/manifest-halbgott.json` (je Eintrag `id`, `file`, `width`, `height`, `frameWidth`, `frameHeight`, `columns`, `rows`, `transparent`, `animations` mit Frame-Listen und `frameRate`, bei Laufblättern `baseline`).
- **Prüfskript** `tools/art/<batch>/check.py` (Pillow), prüft je Datei: Maße, Zellraster, Farbanzahl ≤ 32, Alpha nur 0/255, keine halbtransparenten oder weißen Randpixel, keine komplett leeren Pflichtzellen, nicht pixelgleich mit der Vorlage. Ausgabe nach `docs/art/batch-<batch>-validation.json` bzw. `check.txt`. **Erst liefern, wenn alles grün ist.**
- Prompts in `docs/art/batch-<batch>-generation.json`, Vorschau `docs/art/batch-<batch>-preview.png`, eine Zeile in `docs/art/README.md`.

### 0.4 Zusatzregeln für Kampfblätter (Lehren aus DZ/EA, 28.11.)
Die ersten Seq-3/Seq-2-Lieferungen mussten nachgebessert werden. Diese Fehler bitte nicht wiederholen:
1. **Echte Bewegung:** Kampfblätter, die fast unbewegt sind (nur 1 px Wackeln), sind unbrauchbar. Angriffe holen sichtbar aus, Treffer kippen den Körper, Niederlagen sinken zu Boden. Prüfskript: in jeder Angriffs-, Spezial- und Niederlagen-Reihe weicht mindestens ein Frame deutlich vom ersten idle-Frame ab (Alpha-Maske, Richtwert ≥ 800 Pixel bei 96er-Zellen, ≥ 350 bei 64er, ≥ 200 bei 48er).
2. **Nichts aufkleben:** Zusätze (Rahmen, Kästen, Flügel, Waffen, Effekte) gehören zur Figur, mit Umriss, Schattierung und Überschneidung. Keine flachen, einfarbigen Rechtecke oder Bögen, die wie aufgeklebt über der Figur liegen.
3. **Stil der Vorlage:** gleicher Detailgrad, 2–3 Schattenstufen, **mindestens 16 Farben je Kampfblatt** (höchstens 32). Keine flachen Grundformen (Kegel, Kreise, Rechtecke ohne Schattierung).
4. **1 px Abstand zum Zellrand** in jeder Zelle; Effekte enden vorher, nichts wird angeschnitten.
5. **Gleiche Fußlinie** in allen Frames einer Reihe (außer bei schwebenden Figuren, dort steht der Schatten fest).


## 1. Vorlagen (bitte alle ansehen)
- Maud, Aussehen: `public/sprites/portraits/wx_pfandleiherin_emotions.png` (256x64) und `portraits/heads/wx_pfandleiherin.png`: ältere Frau, graues, im Nacken gebundenes Haar, dunkle Strickmütze, dunkler, abgetragener Mantel mit hohem Kragen, kleiner heller Anhänger an einer Kette, wache, abschätzende Augen. Ihre Requisiten: eine **Juwelierlupe**, Münzen, die sie in **zwei gleich schwere Häufchen** legt („Die Hand lügt nicht“). Pfandtisch: `props/wx_pfandtisch.png` (48x32).
- Maud, alt (zum Vergleich, so nicht): `characters/wx_pfandleiherin_walk.png`, `battle/enemy_wx_pfandleiherin.png`.
- Raster-Vorlagen: Laufblatt `characters/fasserin_walk.png` (64x128), Menschen-Gegner im Kampf `battle/enemy_ez_torfmutter.png` und `battle/enemy_ez_schleusenuhr.png` (288x240, Zellen 48x48, 6 Spalten, Reihen idle, attack1, attack2, hurt, defeated; das sind Mauds Einzelgänger-Kollegen in Wexmoor, Stil und Größe genau so).
- Oda, Aussehen: `portraits/fasserin_emotions.png`, `portraits/fasserin_emotions2.png`, `characters/fasserin_walk.png`, `characters/fasserin_sit.png`, `characters/fasserin_posen.png`: junge Handwerkerin, hellblondes Haar unter braunem Kopftuch, Monokel-Lupe am Auge, braune Lederschürze über dunklem Hemd. Werkbank: `props/fasserin_werkbank.png`, `props/fasserin_werkbank_zustaende.png`, Zangen `props/fasserin_zangen.png`.
- Opake Szenenbilder 240x135: `ui/hg_seq4_laterne.png` (Bildaufbau, Palette).

## 2. Dateien
| Datei | Maße | Inhalt |
|---|---|---|
| `characters/wx_pfandleiherin_walk.png` | 64x128 (16x32, 4x4: unten, links, rechts, oben; Fußlinie y=30) | **Ersetzt die alte Datei (überschreiben erlaubt).** Maud passend zum Porträt: Strickmütze, grauer Knoten, dunkler Mantel, Lupe an einer Schnur, leicht gebeugt, ruhiger, sparsamer Gang. 16–32 Farben. |
| `battle/enemy_wx_pfandleiherin.png` | 288x240 (48x48, 6x5: idle, attack1, attack2, hurt, defeated) | **Ersetzt die alte Datei (überschreiben erlaubt).** Blick **links**. idle: wiegt eine Münze auf der flachen Hand. attack1 „Erster Schlag“: schneller Schlag mit dem Handrücken, die Lupe blitzt (Frames 3 und 4 gleiche Ausholpose). attack2 „Sequenz 6 / Ausgleich“: sie hebt die Hand, über dem Gegner (links, Zellrand beachten) erscheinen zwei schwere Messinggewichte, die herabsinken; dezenter goldener Schimmer. hurt: kippt zurück, Mütze verrutscht. defeated: sinkt auf die Knie, Münzen rollen aus dem Mantel, letzter Frame am Boden. Figur ca. 22x40 px. |
| `characters/wx_pfandleiherin_posen.png` | 96x32 (6 Frames à 16x32 in einer Reihe, Fußlinie y=30) | Maud steht hinter dem Pfandtisch (Tisch **nicht** mitzeichnen, nur Oberkörper und Hände in Tischhöhe): Frame 1–2 hebt die Lupe ans Auge und prüft, Frame 3–4 legt Münzen in zwei Häufchen, Frame 5–6 wiegt beide Hände gegeneinander. |
| `characters/fasserin_arbeit.png` | 256x32 (8 Frames à 32x32 in einer Reihe) | Oda sitzt an ihrer Werkbank (Werkbank wie `props/fasserin_werkbank.png` im Bild mit drin, wie bei `fasserin_sit.png`): 1 legt das Stück ein, 2–3 prüft durch die Monokel-Lupe, 4–5 biegt mit der Zange die Fassung, kleiner Funke, 6 kurzer türkiser Schimmer aus dem Stück, 7–8 hält das gefasste Artefakt hoch und betrachtet es. |
| `ui/fasserin_gelungen.png` | 240x135, **opak** | Nahaufnahme Werkbank im Lampenlicht: ein gefasstes Artefakt liegt fertig auf einem Tuch, Odas Hände ziehen sich zurück, warmes Amber, ruhig. |
| `ui/fasserin_missglueckt.png` | 240x135, **opak** | Dieselbe Werkbank: das Stück ist in der Fassung gesprungen, Splitter, ein dünner Rauchfaden, Oda legt die Zange weg (nur Hände und Unterarm), kühleres Licht. Kein Feuer, keine Explosion. |

## 3. Bild-Prompt (Beispiel Maud, attack2 Frame 3)
```
[STYLE BLOCK]
Single 48x48 battle sprite frame, transparent background: Maud Keel, an elderly pawnbroker woman with grey hair tied in a knot under a dark knitted cap, worn dark high-collared coat, a jeweller's loupe on a cord, raising her open right hand; to the left two heavy brass counterweights appear in the air above her target with a faint golden shimmer. Facing left, 3/4 top-down view, figure about 22x40 px, feet on the same row as the reference sheet, 1 px margin to the cell edge.
```
Bildreferenz immer mitgeben: Mauds Porträt (`wx_pfandleiherin_emotions.png`) für Gesicht und Kleidung, ein Frame von `enemy_ez_torfmutter.png` für Größe und Stil. Bei Oda: `fasserin_sit.png` und `fasserin_emotions.png`.

## 4. Abnahme
☐ 6 Dateien, Namen exakt · ☐ Maud auf Karte, im Kampf und im Porträt sofort als dieselbe Frau erkennbar · ☐ Kampfblatt 288x240, Blick links, Reihen bewegen sich (Prüfskript ≥ 200 Pixel bei 48er-Zellen) · ☐ Odas Arbeitsanimation zeigt sichtbar Arbeit, Werkbank passt zu `props/fasserin_werkbank.png` · ☐ Szenenbilder opak 240x135, kein Text · ☐ Alpha binär (außer opake Bilder), 16–32 Farben bei Figuren · ☐ Vorschau + check.txt

**Einbau (macht nicht Codex):** `enemy_wx_pfandleiherin` aus `GEGNER_VARIANTEN` in `src/world/assets.js` streichen (dann gilt das eigene Blatt, Raster 48 wie bisher registrieren); `ANIM_SHEETS.wx_pfandleiherin_posen` und `ANIM_SHEETS.fasserin_arbeit` (32x32) anlegen und beim Pfandtisch bzw. bei Odas Werkbank im Treffen abspielen; die zwei Szenenbilder im Abholfenster der Fassung (`collectOrders`, Gelungen/Missglückt) zeigen.
