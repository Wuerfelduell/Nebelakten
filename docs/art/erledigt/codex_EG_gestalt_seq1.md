# Codex-Paket EG: Mythische Gestalt auf Sequenz 1 (alle 10 Pfade)

> **Stand 30.11.2026: ersetzt durch Paket EL (Runde 15).** Seq 3 und Seq 2 werden mit EJ/EK neu gezeichnet; EG baut auf der alten Seq 2 auf. Wenn EG noch nicht an Codex gegangen ist, stattdessen `codex_EL_gestalt_seq1_neu.md` geben.

**Batch-Name:** `gestalt1` (Manifest: `public/sprites/manifest-gestalt1.json`) · **30 PNGs** · Dateinamen mit Endung `_s1` · Priorität 1

**Hochladen zu diesem Prompt (wenn Codex kein Repo hat):** `gestalt-vorlagen-s1.zip` (liegt in den Projektdateien unter `gestalt-seq1/`). Mit Repo-Zugriff stehen dieselben Vorlagen unter `public/sprites/` (Pfade in Abschnitt 0.0).

Die mythische Gestalt wächst mit der Sequenz: Seq 4 roh (Halbgott) → Seq 3 gefestigt (Heiliger) → Seq 2 schwebend mit Flügeln aus dem Pfadmotiv (Engel) → **Seq 1 vollendet (dieses Paket)**. Seq 4, 3 und 2 sind fertig und im Spiel. Für Seq 1 gibt es bisher nur eine alte „stille Endgestalt“ (`hg_form_<p>_still.png`, Paket DC1): sie ist im Kampf fast ein normaler Mensch mit Kreis, hat nur 18–29 Farben, kein Zugbild und keine Angriffe. Sie wird durch dieses Paket **ersetzt** (die alten Dateien bleiben liegen, nicht überschreiben).

## 0.0 Vorlagen
```
vorlagen/seq4/       Seq 4:  characters/hg_form_<p>.png, battle/hg_battle_<p>.png, ui/hg_zug_<p>.png
vorlagen/seq3/       Seq 3:  characters/hg_form_<p>_s3.png, battle/hg_battle_<p>_s3.png, ui/hg_zug_<p>_s3.png
vorlagen/seq2/       Seq 2:  characters/hg_form_<p>_s2.png, battle/hg_battle_<p>_s2.png, ui/hg_zug_<p>_s2.png   ← AUSGANGSPUNKT
vorlagen/seq1_alt/   alte stille Endgestalt (nur als Idee für „Schließen“ und Ruhe, NICHT als Stilvorlage)
vorlagen/referenz/   battle_player.png (Palette), manifest-halbgott.json (Manifest-Format), enemy_hs_engel_1.png (nur Stimmung),
                     kampf_seq4_3_2_1alt.png und karte_seq4_3_2_1alt.png (je Pfad Zeilen Seq 4 / 3 / 2 / alte Seq 1)
```
Im Repo: dieselben Dateien unter `public/sprites/characters/`, `public/sprites/battle/`, `public/sprites/ui/`.
Pfade `<p>`: `laterne, faden, maske, echo, kessel, eisen, schluessel, sq_waage, sq_moor, sq_uhr`.

## 1. Was Seq 1 ausmacht
Seq 1 ist die letzte Stufe vor dem Göttlichen (im Spiel „Engelskönig“, das Finale liegt in Varrowmouth). Die Gestalt ist **dieselbe Kreatur wie Seq 2**, jetzt **vollendet und ruhig**:
- **Ausgangspunkt ist die Seq-2-Gestalt** desselben Pfades: gleicher Kopf, gleiche Hauptfarbe, gleiche Materialien, gleiche Flügel aus dem Pfadmotiv. Nie bei null anfangen.
- **Größer und klarer:** Silhouette aufgeräumt, weniger Gewirr, jede Linie gewollt. Füllt die Zelle (Karte ca. 30×45 px, Kampf ca. 84×92 px), aber 1 px Abstand zum Rand.
- **Licht von innen:** der helle Kern aus Seq 2 ist jetzt die Quelle; Amber und Bein-Weiß `#ebcd8d`/`#bbae95` dominieren die Lichtstellen, Türkis `#6fe0d0` nur noch als feiner Rand. Kein Türkis-Gewitter, keine Rauchschwaden.
- **Krone:** jede Gestalt trägt ein kronenartiges Element aus ihrem Pfadmotiv (siehe Tabelle), ruhig über dem Kopf schwebend.
- **Schwebt höher:** Füße 3–4 px über der Fußlinie, darunter ein kleiner dunkler Schatten (Karte y=44–46, Kampf auf der Fußlinie der Vorlage), der stehen bleibt.
- **Stimmung:** würdevoll, still, beinahe gnädig, aber unheimlich in ihrer Ruhe. Nicht niedlich, nicht strahlend-kitschig.

| Pfad | Seq-1-Titel | Seq 1: vollendete Gestalt (aufbauend auf Seq 2) | Krone |
|---|---|---|---|
| `laterne` | Das unbequeme Licht | Das Laternengehäuse ist fast ganz zu klarem Glas mit Messingrippen geworden, darin eine ruhige Amberflamme in Menschengestalt, die nicht flackert; die sechs Lichtbahnen haben sich hinter ihr zu einem geschlossenen Lichtring verbunden; die kleinen Laternen stehen still in einem Kreis um sie | Ring aus sechs kleinen, stillen Flammen |
| `faden` | Der offene Zusammenhang | Die Harfenfaden-Flügel sind gelöst: die Fäden hängen offen und frei nach unten wie ein langer Mantel, die Gestalt hängt an **nichts** mehr (keine Fäden nach oben); die langen Nadeln stehen als Fächer hinter den Schultern | Kranz aus aufrecht stehenden Nadeln, ein offener Faden dazwischen |
| `maske` | Das unvermietete Gesicht | Der Maskenfächer bleibt als zwei Flügel, aber alle Masken sind leer, beinweiß und nach innen gedreht; vorn trägt die Gestalt **ein einziges eigenes Gesicht** (ruhig, menschlich, Augen offen) statt Spiegel; Theatermantel fällt schwer und sauber | schmaler Reif aus kleinen geschlossenen Masken |
| `echo` | Die letzte Zuhörstelle | Die Schallringe stehen still als feine, konzentrische Ringe hinter ihr (Flügel); die Doppelkontur aus Seq 2 ist verschwunden, die Umrisse **decken sich**; Mund und Glockenkehle geschlossen; reglose Staubkörnchen in der Luft | die offene Glockenkrone, jetzt still und golden gefasst |
| `kessel` | Der unverlorene Rest | Der Kupferkessel ist innen klar wie Wasser, in der Mitte ein amberfarbener Kern; die Dampfflügel sind zu klaren, gläsernen Tropfenflügeln kondensiert; kein Dampf mehr | die Deckelkrone als ruhiger Heiligenschein |
| `eisen` | Die bleibende Stütze | Die Eisenplatten-Flügel tragen einen **Brückenbogen** über dem Kopf (die Gestalt trägt die Brücke, statt eine zu sein); Fugen glühen ruhig amber; der Schmiedering liegt als Fundament unter den Füßen; Hammerarm gesenkt | Schlussstein des Brückenbogens |
| `schluessel` | Die unverwehrte Tür | Die beiden Türrahmen-Flügel stehen weit offen; in der Brust eine offene Tür, aus der warmes Licht fällt; der Schlüsselring hängt still an der Hüfte, keine Schlösser mehr zu sehen | kleiner Torbogen mit Lichtfüllung |
| `sq_waage` | Die quittierte Last | Die Flügelscheiben stehen **genau im Gleichgewicht**, die Ketten hängen locker; die Augenbinde ist abgenommen und liegt um den Hals; das Joch ruht leicht auf den Schultern | waagerechter Waagbalken als Diadem |
| `sq_moor` | Das erinnerte Fehlende | Die Schilf- und Wollgrasflügel stehen ruhig; im dunklen Torfkörper ziehen sich **helle Linien wie Schriftzeilen** durch die Schichten (keine echten Buchstaben, nur helle Striche); das bleiche Brustlicht ist zu einem ruhigen, runden Mond geworden | Kranz aus Wollgras mit hellen Spitzen |
| `sq_uhr` | Die gewährte Minute | Die Zeigerflügel stehen still auf einer Stellung (kurz vor zwölf); der Doppelumriss deckt sich; die Pendel-Lichtsäule darunter ist ruhig und schmal; das Uhrwerk im Rumpf läuft sichtbar langsam | der Zahnrad-Heiligenschein, jetzt geschlossen und still |

## 2. Bewegung
**Karte (je Reihe 4 Frames):** Schweben: Körper 1 px auf und ab, Flügel/Motiv atmen leicht, Krone bleibt über dem Kopf, Schatten bleibt stehen. Reihe „oben“ zeigt den **Rücken** mit Flügelansätzen (Kopf oben, nicht gedreht).

**Kampf (je Reihe 6 Frames, Raster und Ablauf wie `vorlagen/seq2/battle/hg_battle_<p>_s2.png`):** Die Figur selbst bewegt sich ruhiger als bei Seq 2, **die Wirkung ist aber größer**: Bewegung kommt aus Flügeln, Motiv und Effekten.
- **idle:** fast still, Körper 1 px Atem, Krone und Motiv drehen oder pulsieren langsam
- **attack1:** ein ruhiger, weiter Flügel- oder Motivschlag nach rechts; Frames 3 und 4 sind dieselbe Ausholpose
- **attack2:** das Pfadmotiv greift weit nach rechts (Lichtbahn, Faden, Schallring, Brückenbogen …) bis kurz vor den rechten Zellrand
- **special („Schließen“):** Frames 1–2 die Gestalt zieht sich zusammen, Frames 3–4 sie ist für einen Moment **ein schlichter Mensch** in dunklem Mantel mit hellem Kern in der Brust (Idee aus `seq1_alt`), Frames 5–6 sie entfaltet sich wieder voll, ein großer ruhiger Lichtring um die Figur
- **hurt:** sie wird kaum getroffen: der Kern flackert, die Flügel zucken, Körper kippt 2–3 px nach hinten
- **defeated:** das Licht zieht sich in den Kern zurück, Flügel und Krone zerfallen in Pfadmaterial (Glas, Fäden, Masken, Ringe, Tropfen, Platten, Türsplitter, Ketten, Schilf, Zeiger), die Figur sinkt; letzter Frame: ein kniender Mensch mit einem kleinen Licht in den Händen

**Zugbild (32×32):** Kopf, Krone und Brustkern aus dem neuen Kampfblatt, Blick nach rechts.

## 3. Bild-Prompt (je Frame, Beispiel Uhr, idle Frame 1)
```
[STYLE BLOCK]
Single pixel-art sprite frame, transparent background. Mythical creature form of the "Clock" path at its final, perfected stage: the same clockwork figure as the reference image (exposed gear movement in the torso, blank clock-face head, brass and dark cloth, two enormous clock hands as wings), now calmer, larger and cleaner. The clock-hand wings stand still at a few minutes to twelve, the double outline has merged into one, a closed halo of interlocking brass gears floats above the head like a crown, a narrow calm column of amber light hangs below the body. Light comes from inside the chest. Hovering 3-4 px above a small dark ground shadow. Shaded brass with 2-3 tones, 1px outline #1a1c2c. Pose: still, dignified, wings open. Facing right, 3/4 top-down view. Fits a 96x96 cell, figure about 84 px wide and 92 px tall, 1 px margin to the cell edge.
```
Als Bildreferenz **immer mitgeben:** den gleichen Frame der **Seq-2-Gestalt** (`vorlagen/seq2/…_s2.png`) für Aussehen, Farben und Pose, dazu Frame 0 der Seq-4-Vorlage für den Detailgrad. Bei „special“ Frames 3–4 zusätzlich einen Frame aus `vorlagen/seq1_alt/battle/hg_form_<p>_still.png` (nur für die schlichte Menschengestalt).

## 4. Gemeinsame Regeln (gelten für jedes Bild)

### 4.1 Harte Vorgaben
1. **Echte Transparenz:** RGBA-PNG, Hintergrund Alpha 0, **nur Alpha 0 oder 255**, kein Rand, kein gemaltes Schachbrett. Leere Bereiche voll transparent.
2. **Exakte Maße und Raster** (Tabelle 4.2). Ein Motivpixel = ein Bildpixel.
3. **Frame für Frame erzeugen:** jede Pose einzeln (gern 8-fach größer), **nur ganzzahlig mit Nearest Neighbor** verkleinern, per Skript zum Sheet zusammensetzen. Nie ein ganzes Sheet als ein Bild generieren.
4. **Palette:** max. **32 Farben je Datei**, keine Halbtöne durch Skalierung. Farben aus der Seq-2-Vorlage desselben Pfades plus `battle_player.png`. **Mindestens 16 Farben** je Kampfblatt.
5. **Umriss:** 1 px `#1a1c2c` um die Figur (nicht reines Schwarz). Kein Anti-Aliasing, keine Verläufe.
6. **Stil = Seq-2/Seq-4-Vorlage:** gleicher Detailgrad, 2–3 Schattenstufen, Licht von oben links (plus Licht aus dem Kern). Keine flachen Grundformen.
7. **Nichts aufkleben:** Krone, Flügel, Bogen, Rahmen sind Teil der Figur, mit Schattierung und Überschneidung; keine flachen, einfarbigen Kästen oder Bögen über der Figur (das war die Rest-Schwäche bei Seq 3/2: Eisen-Kasten, Moor-Kasten, Schlüssel-Rahmen, Kessel-Bogen).
8. **Kein Text** im Bild (auch die „Schriftzeilen“ beim Moor sind nur helle Striche).
9. **Kampfblätter schauen nach rechts.**
10. Nichts ragt über den Zellrand (1 px Abstand in jeder Zelle).

### 4.2 Raster (je Pfad 3 Dateien, zusammen 30)
| Datei | Maße | Zelle | Spalten×Reihen | Reihen |
|---|---|---|---|---|
| Karte `characters/hg_form_<p>_s1.png` | 128×192 | 32×48 | 4×4 | unten (zum Betrachter), links, rechts, **oben = Rückenansicht**; je 4 Frames; Schatten auf y=44–46, Figur schwebt darüber |
| Kampf `battle/hg_battle_<p>_s1.png` | 576×576 | 96×96 | 6×6 | idle, attack1, attack2, special, hurt, defeated (je 6 Frames); gleiche Schattenlinie wie die Seq-2-Vorlage |
| Zugbild `ui/hg_zug_<p>_s1.png` | 32×32 | 1 Bild | | Kopf/Krone/Oberkörper aus dem neuen Kampfblatt |

### 4.3 Style-Block (vor jeden Bild-Prompt, wo `[STYLE BLOCK]` steht)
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

### 4.4 Lieferung
Mit Repo-Zugriff: Pull Request nur mit diesen Dateien unter `public/sprites/…` (keine bestehende Datei überschreiben, `src/` nicht anfassen). **Zusätzlich** (oder ohne Repo nur) eine Zip `gestalt1.zip`:
```
public/sprites/characters/…   public/sprites/battle/…   public/sprites/ui/…
public/sprites/manifest-gestalt1.json   (Format wie referenz/manifest-halbgott.json; Kartenblätter mit baseline 46,
                                         Kampfblätter mit den sechs Animationen idle, attack1, attack2, special, hurt, defeated)
raw/            Rohbilder je Frame
preview.png     je Pfad eine Spalte: Seq 4 | Seq 3 | Seq 2 | Seq 1 neu (Kampf-Frame 0 und Karte vorn), 3-fach, Grund #2a2a33
check.txt       Ausgabe deines Prüfskripts (Pillow)
```
Das Prüfskript prüft je Datei: Maße, Raster, Farben 16–32 (Kampf) bzw. ≤ 32, Alpha nur 0/255, keine weißen Pixel (> 240 in allen Kanälen), keine leere Zelle, kein Motivpixel am Zellrand, **Bewegung**: in attack1, attack2, special und defeated weicht mindestens ein Frame um ≥ 800 Pixel (Alpha-Maske) vom ersten idle-Frame ab; special Frames 3–4 sind deutlich schmaler als idle (Menschengestalt); in der Reihe „oben“ der Karte liegt der Kopf oben. **Erst liefern, wenn alles grün ist.**

## 5. Abnahme (☐ vor Lieferung abhaken)
☐ 30 Dateien, Namen exakt (`_s1`) · ☐ Maße und Raster genau · ☐ Alpha binär · ☐ 16–32 Farben im Kampf · ☐ jede Gestalt sofort als Weiterentwicklung der **Seq-2-Gestalt** erkennbar · ☐ ruhiger, größer, klarer als Seq 2, Licht von innen, Krone aus dem Pfadmotiv · ☐ kein Türkis-Gewitter · ☐ nichts aufgeklebt · ☐ Karte: vier Richtungen, Rücken oben, Schweben · ☐ Kampfreihen bewegen sich (Prüfskript grün), special mit kurzer Menschengestalt · ☐ nichts am Zellrand · ☐ preview.png Seq 4 | 3 | 2 | 1 + check.txt

---
**Einbau (macht nicht Codex):**
1. Dateien nach `public/sprites/…`, in `src/world/assets.js` wie `_s2` registrieren (Karte, Kampf, Zugbild).
2. `formStageKeys` in `src/core/Pathways.js`: Stufe `still` durch `s1` ersetzen (Kampf `hg_battle_<p>_s1`, Zugbild `hgzug_<p>_s1`); die alten `_still`-Dateien bleiben als Rückfall.
3. `GEGNER_VARIANTEN` um `hg_battle_<p>_s1 → hg_battle_<p>` ergänzen (Animationen), Glühen in `src/data/gestaltAnker.js` für `_s1` eintragen.
4. Prüfung im Browser wie bei PR #721 (Playwright, `state.pathway = {id, seq: 1, digestion: 100, form: true}`).
