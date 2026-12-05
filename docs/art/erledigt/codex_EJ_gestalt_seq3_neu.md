> **ZUERST:** Die Projekt-Instructions dieses ChatGPT-Projekts gelten immer und müssen vollständig beachtet werden (Stil, Probe zuerst, Lieferung als PR, Gestalt = lebendes Wesen).
> **MODELL:** großes Modell, Aufwand hoch (neue Designs)
> **PROBE:** `laterne` und `eisen` (je 3 Dateien), dann stoppen. Danach die übrigen 8 Pfade.

# EJ: Mythische Gestalt Seq 3 „Der Heilige“ (10 Pfade)

Die Pfad-Gestalt des Spielers soll mit jeder Sequenz eine andere Kreatur werden. Die erste Probe wurde abgelehnt, weil sie wie eine Laterne und ein Amboss mit Beinen aussah. Seq 3 ist ein **Wesen**, klar größer und unheimlicher als Seq 4, geht noch auf eigenen Beinen (oder gleitet).

**Vorlagen im Repo** (`public/sprites/`):
- Seq 4, Farben und Material: `battle/hg_battle_<p>.png`, `characters/hg_form_<p>.png`, `ui/hg_zug_<p>.png`
- So nicht (heute: Seq 4 plus aufgeklebtes Brust-Emblem): `battle/hg_battle_<p>_s3.png`

| `<p>` | bleibt | **Seq 3: Wesen** |
|---|---|---|
| `laterne` | Amberflamme, dunkles Messing, Rußmantel | **Lichthagerer Riese:** viel größer und dürrer als Seq 4, vorgebeugt; Kopf ein Laternengehäuse, die Flamme darin ist das Gesicht mit zwei Lichtaugen; **Brustkorb ein offener Käfig aus Rippen**, darin eine zweite Flamme; Arme bis zu den Knien, Finger enden in Dochtflammen; zerrissener Rußmantel wie Flügelfetzen; drei kleine Laternen kreisen um den Kopf |
| `faden` | bleiche Fäden, Leinenbandagen, Nadeln | **Spinnen-Mumie:** bandagierter Oberkörper mit Gesicht, unten sechs lange Nadelbeine aus Fadenbündeln; vier Arme, zwei ziehen Fäden aus dem eigenen Leib |
| `maske` | beinweiße Masken, Theatermantel | **Dreigesichtiger:** hoher Mantel-Leib ohne Beine (gleitet), drei Köpfe auf langen Hälsen mit Masken (lachend, weinend, leer), vier Arme |
| `echo` | Glockenbronze, Türkis-Schall | **Glockenleib:** Unterleib eine geborstene Glocke, daraus wachsen Oberkörper und Kopf; Mund weit offen, Schallringe; Arme wie Glockenseile, lang bis zum Boden |
| `kessel` | Kupfer, Messing, grünes Elixier, Dampf | **Brodelnder Alchemist:** aufgeblähter Bauch als Kupferkessel mit Glut darunter, darauf ein dürrer Oberkörper mit Schutzbrillen-Gesicht; Rücken voller dampfender Röhren und Kolben; vier Arme mit Rohrgelenken |
| `eisen` | genietetes Eisen, Rost, rote Glut | **Schmiede-Titan:** aufrecht, riesig, breite Schultern; Gesicht eine Eisenmaske mit glühenden Augenschlitzen; Brust eine offene Esse zwischen eisernen Rippen; ein Arm wächst zu einem Hammer, die andere Hand hat Zangenfinger; Ketten und Nieten in der Haut, Glut sickert aus Rissen |
| `schluessel` | Beinschädel mit Schlüsselloch, Holz, Eisen | **Schlüsselbeiniger:** dürrer, gebückter Kapuzenkörper, Schädel mit Schlüsselloch als Auge, sechs lange Arme mit Dietrich-Fingern, Schlüsselbund als Schwanz |
| `sq_waage` | Messing-Waagschalen, Augenbinde, Robe | **Blinder Richter:** hohe Robengestalt mit Augenbinde, vier Arme: zwei tragen Waagschalen an Ketten, zwei ein Richtschwert; Robe fließt zum Boden |
| `sq_moor` | Torf, Moos, Wollgras, dunkles Wasser | **Torfhirsch-Mann:** dürr, vorgebeugt, Hirschschädel mit Geweih aus Mooreichenwurzeln, Irrlicht im Geweih; Arme schleifen am Boden; Haut aus Torfschichten |
| `sq_uhr` | Messing-Zahnräder, Zifferblatt, dunkles Tuch | **Pendelmann:** hager und lang, Kopf ein Zifferblatt mit zwei Augen zwischen den Strichen; offener Brustkasten mit schwingendem Pendel; Finger wie Uhrzeiger |

## Dateien je Pfad
| Datei | Maße | Inhalt |
|---|---|---|
| `characters/hg_form_<p>_s3.png` | 128×192, Zellen 32×48, 4×4 | Reihen unten, links, rechts, oben (Rücken); 4 Frames Gehen; Figur ca. 26×46, Fußlinie y=46 |
| `battle/hg_battle_<p>_s3.png` | 576×576, Zellen 96×96, 6×6 | Kampf-Standard, Blick rechts; Figur ca. 70×90 |
| `ui/hg_zug_<p>_s3.png` | 32×32 | Kopf und Brust |

special: das eingewachsene Motiv entfaltet sich (Rippenkäfig flammt auf, Esse speit Funken, Pendel schlägt aus …). defeated: sinkt zusammen, letzter Frame liegt.

Beispiel (Eisen, idle Frame 0): `[STYLE] Mythical creature form of the "Iron" path, saint stage: a towering upright iron titan, much larger than a man, broad shoulders, face an iron mask with glowing ember eye slits, chest an open forge with embers between iron ribs, right arm grows into a heavy sledgehammer, left hand has tong-like fingers, chains and rivets in its hide, ember light seeping from cracks. A living creature, not an object. Facing right. 96x96 cell, figure ~70x90 px, feet on the bottom row.`

Preview: Seq 4 | Seq 3 alt | Seq 3 neu; dazu `silhouetten.png` (IoU gegen Seq 4).
