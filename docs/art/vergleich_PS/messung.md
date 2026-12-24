# PS – Kernszenen flüssig K1 bis K4-Einstieg

Basis ist `main` bei `e0721f195ea9cce12fe1aee59807a52ec8a15061`. Die 45 Szenen enthalten je 40 Bilder.
Von 1800 PNGs sind **1745 bytegleich** (SHA-256 über die vollständigen Dateien).
Alle 55 Ersatzbilder sind deckend, 480 × 270 px, Modus P und haben die Farbtabelle ihres jeweiligen Originals.
Erstes und letztes Bild jeder Einstellung sind bytegleich. Das Messskript prüft diese Grenzen und die Farbtabelle jedes Ersatzbildes.

## Die bearbeiteten Einstellungen

Jeder Szenenname verlinkt auf die zugehörige Tafel. Oben steht jeweils die alte, unten die neue Folge.
Gold kennzeichnet Ersatzbilder. Die Filme zeigen den kompletten Ablauf links alt und rechts neu.
FFmpeg liest die PNGs direkt. Für jeden Film wurden alle 40 Zeitstempel und Dauern mit ffprobe gegen
`KS_TAKT` geprüft, einschließlich des letzten Bildes. Die Beschriftung liegt außerhalb der Spielfläche.

| Tafel | Ersatzbilder | Größter Sprung alt | Größter Sprung neu | Min. geänderte Pixel | Vergleich und Größe |
|---|---|---:|---:|---:|---|
| [ov_f3_spur_revier](ov_f3_spur_revier.png) | 30, 31, 32, 33, 34, 35, 36, 37, 38, 39 | 12,62 % (39→40) | 10,53 % (34→35) | 58,81 % | [Film](ov_f3_spur_revier.mp4) · 7620 ms · 1 027 898 B |
| [ow_f7_kontor](ow_f7_kontor.png) | 08, 09, 10, 11 | 13,29 % (11→12) | 12,54 % (09→10) | 53,75 % | [Film](ow_f7_kontor.mp4) · 6780 ms · 576 795 B |
| [ox_e5_schleier](ox_e5_schleier.png) | 20, 21, 22, 23, 24, 25 | 32,24 % (21→22) | 25,47 % (23→24) | 69,22 % | [Film](ox_e5_schleier.mp4) · 7660 ms · 1 326 791 B |
| [oy_e9_ernte](oy_e9_ernte.png) | 02, 03, 04, 05, 06, 07, 08, 09, 10, 11 | 13,01 % (07→08) | 8,88 % (06→07) | 44,88 % | [Film](oy_e9_ernte.mp4) · 7920 ms · 764 370 B |
| [pa_k2_ankunft](pa_k2_ankunft.png) | 19, 20, 21, 22, 23, 24, 25 | 33,49 % (23→24) | 26,25 % (20→21) | 60,89 % | [Film](pa_k2_ankunft.mp4) · 7760 ms · 1 559 647 B |
| [pa_k2e_turm](pa_k2e_turm.png) | 31, 32, 33, 34, 35, 36, 37, 38, 39 | 24,33 % (39→40) | 21,46 % (35→36) | 57,98 % | [Film](pa_k2e_turm.mp4) · 7690 ms · 1 405 041 B |
| [pc_k4_auftakt](pc_k4_auftakt.png) | 18, 19, 20, 21, 22, 23, 24, 25, 26 | 34,90 % (22→23) | 17,00 % (23→24) | 48,97 % | [Film](pc_k4_auftakt.mp4) · 7190 ms · 871 944 B |

### Sichtprüfung

- **Revier** · Der Kegel streift die Gitterstäbe früher und läuft am Auge langsamer aus. Der Schlosskörper steht fest.
- **Kontor** · Schulter, Griff und Tür folgen der Öffnung. Die Gegenbewegung in 07–09 entfällt.
- **Schleier** · Die vier geprägten Scheiben kippen auf getrennten Bahnen. Die Schatten rücken beim Aufsetzen an die Ränder.
- **Ernte und K4-Auftakt** · Die beiden Blätter lösen sich zeitversetzt. Die Falz bleibt fest, die freien Ecken laufen nach. Das Sternbild erscheint beim Freilegen. In K4 sind nur 18–26 ersetzt.
- **Ankunft** · Die Finger schließen früher am Aushang. Beim Abziehen verkürzt sich das Blatt perspektivisch und die Unterkante folgt der Hand.
- **Turm** · Licht wandert über die Ringe und durch das Fenster. Der Drehwinkel der Messingstreben bleibt erhalten.

## Messung aller Szenen

1755 benachbarte Paare ergeben nach Abzug der 67 Schnitte 1688 Bewegungsintervalle je Stand.
Die Bereiche in `tools/art/ps/einstellungen.json` enthalten Startbild, x, y, Breite und Höhe je Einstellung.
Die Sichtprüfung der Kontaktbögen entscheidet bei unklaren Schnitten. 58 Schnitte erfüllen beide Indizien
(über 45 % Änderung und mindestens 300 ms Standzeit davor). Bei sechs weiteren ist die Standzeit kürzer.
Die drei Übergänge unter 45 % sind der Wechsel der Laternenansicht nach 16 (430 ms),
die Bahnsteigtotale nach 14 (320 ms, 41,59 %) und der Wechsel vom Steinbruch zur Schalttafel nach 16 im Rundruf
(300 ms, 44,99537 %). Die beiden letzten Korrelationsspitzen liegen bei 0,022 und 0,018.

- **Sprung und Median** messen den Flächenanteil, bei dem mindestens ein RGB-Kanal um mehr als 24 Stufen wechselt. In Klammern steht das größte Paar.
- **Motiv** ist der maximale Schritt des nach Kantenstärke gewichteten Umrissschwerpunkts im Motivfenster, in Pixeln. Bei mehreren Figuren oder Reflexen bewegt sich auch der gemeinsame Schwerpunkt.
- **Licht** ist der größte Betrag der mittleren Helligkeitsänderung über die ganze Bildfläche, gewichtet mit 0,2126 R + 0,7152 G + 0,0722 B.
- **Versatz** ist der längste ganzzahlige Verschiebungsvektor dx/dy in Pixeln aus der normierten FFT-Kreuzkorrelation mit Hann-Fenster. In Klammern steht die Höhe des Peaks. Bewegte Objekte können das Maximum bestimmen. Eine kleine Spitze bedeutet geringe Sicherheit.
- **Doppel** zählt RGB-identische Nachbarn. **ABA** markiert Dreiergruppen innerhalb einer Einstellung, wenn A und C weniger als halb so stark abweichen wie der kleinere Nachbarschritt und beide Schritte über 0,1 % liegen.
- Ein Wert gilt für beide Stände, ein Pfeil trennt alt und neu. **Identisch** zählt bytegleiche Dateien. Die Schnittspalte nennt das letzte Bild vor jedem Wechsel.

| Szene | Schnitt nach | Sprung | Median % | Motiv px | Licht | Versatz dx/dy | Doppel | ABA | Identisch |
|---|---|---|---|---|---|---|---:|---:|---:|
| `ov_f1_laterne` | 16 | 8,31 % (07→08) | 1,18 | 3,38 | 2,77 | +0/+0 (0,98) | 0 | 1 | 40 |
| `ov_f2_kindergrab` | 14 | 8,44 % (30→31) | 2,51 | 4,31 | 2,22 | +0/+0 (0,96) | 0 | 0 | 40 |
| `ov_f3_spur_revier` | 14, 28 | 12,62 % (39→40) → 10,53 % (34→35) | 3,42 | 7,57 → 6,70 | 1,39 → 1,32 | +0/+0 (0,90) | 0 | 0 | 30 |
| `ov_f4_turmuhr` | 12, 24 | 9,52 % (28→29) | 4,11 | 6,43 | 4,52 | +0/+0 (0,50) | 0 | 0 | 40 |
| `ov_f5_glocke` | 16, 26 | 15,97 % (01→02) | 5,33 | 8,64 | 1,18 | +16/-2 (0,21) | 0 | 0 | 40 |
| `ow_f6_fotoplatte` | 16 | 11,30 % (25→26) | 4,30 | 8,80 | 3,77 | +0/+0 (0,96) | 0 | 0 | 40 |
| `ow_f7_kontor` | 12 | 13,29 % (11→12) → 12,54 % (09→10) | 2,58 | 11,23 → 7,08 | 2,16 → 2,28 | +4/-2 (0,08) → -15/+0 (0,10) | 0 | 1 → 0 | 36 |
| `ow_f8_schlafsaal` | 22 | 10,69 % (08→09) | 2,33 | 7,65 | 1,62 | +0/+0 (0,95) | 0 | 0 | 40 |
| `ow_f9_stern` | 14, 26 | 6,29 % (32→33) | 2,17 | 3,35 | 0,26 | +0/+0 (0,88) | 0 | 0 | 40 |
| `ow_k1_flucht` | 12, 26 | 19,86 % (34→35) | 10,23 | 13,15 | 2,02 | +85/+0 (0,17) | 0 | 0 | 40 |
| `ox_e1_elias` | 14, 26 | 4,62 % (16→17) | 0,94 | 7,96 | 0,61 | +0/+0 (0,84) | 0 | 0 | 40 |
| `ox_e2_wiegenlied` | 18, 28 | 10,78 % (22→23) | 4,97 | 26,28 | 1,12 | +9/+28 (0,05) | 0 | 1 | 40 |
| `ox_e3_rook` | 22 | 12,40 % (29→30) | 5,21 | 4,25 | 2,45 | +10/-3 (0,21) | 0 | 0 | 40 |
| `ox_e4_phiolen` | 14 | 10,21 % (20→21) | 5,62 | 9,12 | 2,33 | +0/+0 (0,54) | 0 | 0 | 40 |
| `ox_e5_schleier` | 18, 26 | 32,24 % (21→22) → 25,47 % (23→24) | 5,89 | 11,40 → 9,44 | 1,64 → 1,74 | +16/+45 (0,10) → +17/+19 (0,05) | 0 | 0 | 34 |
| `oy_e6_schattenmann` | 16, 28 | 8,10 % (04→05) | 4,68 | 5,82 | 2,17 | +0/+0 (0,98) | 0 | 0 | 40 |
| `oy_e7_kohlenschacht` | 16, 26 | 8,70 % (37→38) | 1,97 | 6,81 | 0,80 | +0/+0 (0,79) | 0 | 0 | 40 |
| `oy_e8_traumfaden` | 16 | 8,97 % (10→11) | 2,26 | 3,52 | 0,44 | +0/+0 (0,35) | 0 | 0 | 40 |
| `oy_e9_ernte` | 12, 26 | 13,01 % (07→08) → 8,88 % (06→07) | 3,43 | 8,54 → 7,02 | 4,86 → 3,48 | +0/+0 (0,51) | 0 | 0 | 30 |
| `oz_e10_briefe` | 14, 26 | 8,11 % (19→20) | 5,38 | 5,96 | 1,84 | +13/-1 (0,29) | 0 | 0 | 40 |
| `pa_k2_ankunft` | 14, 26 | 33,49 % (23→24) → 26,25 % (20→21) | 11,76 | 26,70 → 18,69 | 14,49 → 3,90 | +115/-8 (0,07) → +67/-3 (0,04) | 0 | 0 | 33 |
| `pa_k2_lichtmann` | 14, 26 | 17,71 % (01→02) | 6,63 | 5,16 | 2,56 | +27/+0 (0,48) | 0 | 0 | 40 |
| `pa_k2_schueler` | 14, 26 | 25,27 % (20→21) | 9,20 | 8,06 | 4,18 | +0/+0 (0,94) | 0 | 0 | 40 |
| `pa_k2_wache` | 14, 28 | 12,97 % (19→20) | 5,15 | 5,77 | 0,95 | +0/+0 (0,46) | 0 | 0 | 40 |
| `pa_k2e_erwartet` | 14, 26 | 14,42 % (06→07) | 7,98 | 4,77 | 2,37 | +20/+0 (0,55) | 0 | 0 | 40 |
| `pa_k2e_jagd` | 14 | 9,00 % (15→16) | 3,98 | 6,37 | 0,31 | +7/-3 (0,18) | 0 | 0 | 40 |
| `pa_k2e_rechnung` | – | 7,87 % (17→18) | 3,73 | 4,10 | 0,64 | +0/+0 (0,77) | 0 | 0 | 40 |
| `pa_k2e_turm` | 16, 26 | 24,33 % (39→40) → 21,46 % (35→36) | 7,95 | 5,13 | 6,37 → 4,31 | +7/+0 (0,16) | 0 | 0 | 31 |
| `pb_k2_leuchtfeuer` | 22 | 18,63 % (04→05) | 13,58 | 3,82 | 1,31 | +0/+0 (0,26) | 0 | 0 | 40 |
| `pb_k2e_ausgeliefert` | 10, 18, 28 | 18,02 % (07→08) | 6,49 | 11,49 | 4,28 | +32/+0 (0,42) | 0 | 0 | 40 |
| `pb_k2e_brandt` | 14, 26 | 14,68 % (09→10) | 8,26 | 16,98 | 7,66 | +42/+0 (0,70) | 0 | 0 | 40 |
| `pb_k2e_fremde` | 20 | 8,16 % (07→08) | 7,09 | 5,51 | 0,69 | +0/+0 (0,93) | 0 | 0 | 40 |
| `pb_k2e_warum` | 18 | 24,89 % (07→08) | 14,40 | 5,90 | 7,03 | +0/+0 (0,50) | 0 | 0 | 40 |
| `pb_k3_auftakt` | 14, 26 | 15,41 % (08→09) | 9,36 | 8,07 | 1,65 | +26/+0 (0,34) | 0 | 0 | 40 |
| `pb_k3z_billett` | 20 | 8,50 % (11→12) | 3,99 | 4,09 | 1,65 | +16/+0 (0,32) | 0 | 0 | 40 |
| `pb_k3z_schicht` | 20 | 17,89 % (37→38) | 9,74 | 1,83 | 0,30 | +0/+4 (0,23) | 0 | 0 | 40 |
| `pc_k3_bahnsteig` | 14 | 4,53 % (10→11) | 2,56 | 2,13 | 0,72 | +0/+0 (0,55) | 0 | 0 | 40 |
| `pc_k3_nacht` | 14, 30 | 15,56 % (24→25) | 4,06 | 19,78 | 1,96 | +38/+0 (0,38) | 0 | 0 | 40 |
| `pc_k3_thron` | 20 | 10,39 % (30→31) | 3,88 | 0,70 | 0,15 | +0/+0 (0,95) | 0 | 0 | 40 |
| `pc_k3_zug_himmel` | 20 | 17,72 % (39→40) | 9,90 | 5,79 | 0,32 | +14/-7 (0,48) | 0 | 0 | 40 |
| `pc_k3e_vorhauer` | 20 | 3,68 % (22→23) | 3,10 | 4,78 | 0,84 | +0/+0 (0,86) | 0 | 0 | 40 |
| `pc_k3z_feierabend` | 22 | 10,34 % (09→10) | 7,06 | 3,23 | 0,68 | +0/+0 (0,63) | 0 | 0 | 40 |
| `pc_k3z_rundruf` | 16 | 9,75 % (37→38) | 3,43 | 9,98 | 3,58 | +0/+0 (0,75) | 0 | 0 | 40 |
| `pc_k3z_stimmen` | 20 | 6,04 % (19→20) | 3,52 | 1,22 | 0,30 | +0/+0 (0,51) | 0 | 0 | 40 |
| `pc_k4_auftakt` | 16 | 34,90 % (22→23) → 17,00 % (23→24) | 3,68 | 4,57 → 4,33 | 2,88 → 2,55 | +0/+0 (0,76) | 0 | 0 | 31 |

### Auffällige unveränderte Folgen

- `pc_k3_nacht` · Die Fenster bewegen sich von 19 bis 29 jeweils um 38 px nach rechts. Mehr Wagenfläche im Bild erhöht die Differenz. Der Hintergrund bleibt verankert.
- `ox_e1_elias` · 34→35, 36→37 und 38→39 unterscheiden sich auf dieser Basis bereits in 220, 244 und 236 Pixeln über der Schwelle.
- Die Zählung ergibt 0 → 0 Doppelbilder und 3 → 2 ABA-Verdachtsfälle. Bei der Laterne (04–06) flackert das Gaslicht, beim Wiegenlied (32–34) dreht sich die Walze der Spieluhr. Die Bilder sind verschieden. Das Flackern und die Bewegung der Spieluhr bleiben erhalten.

## Abnahme je Bild

Hier zählt jede tatsächliche RGB-Änderung gegenüber demselben Bild auf main. Der Schwellwert 24 aus der Bewegungstabelle gilt hier nicht. Mindestanteil je Ersatzbild ist 40 %.

- **ov_f3_spur_revier** 30 59,80 % · 31 58,81 % · 32 60,72 % · 33 63,66 % · 34 66,80 % · 35 69,61 % · 36 70,03 % · 37 68,80 % · 38 66,41 % · 39 61,78 %
- **ow_f7_kontor** 08 63,38 % · 09 62,67 % · 10 61,11 % · 11 53,75 %
- **ox_e5_schleier** 20 71,70 % · 21 73,35 % · 22 74,37 % · 23 71,50 % · 24 70,29 % · 25 69,22 %
- **oy_e9_ernte** 02 51,65 % · 03 51,27 % · 04 52,14 % · 05 52,07 % · 06 56,17 % · 07 58,05 % · 08 55,62 % · 09 44,88 % · 10 46,91 % · 11 48,24 %
- **pa_k2_ankunft** 19 60,89 % · 20 70,69 % · 21 76,44 % · 22 81,09 % · 23 82,41 % · 24 72,95 % · 25 61,31 %
- **pa_k2e_turm** 31 57,98 % · 32 58,13 % · 33 66,64 % · 34 64,06 % · 35 60,93 % · 36 67,34 % · 37 64,74 % · 38 65,28 % · 39 65,39 %
- **pc_k4_auftakt** 18 56,60 % · 19 56,30 % · 20 54,30 % · 21 59,49 % · 22 63,12 % · 23 60,92 % · 24 48,97 % · 25 51,72 % · 26 49,80 %

## Reproduktion

Vom Repository-Stamm mit Python 3, Pillow, NumPy, SciPy, Node, Git und ffprobe.
Die CSV-Option schreibt zusätzlich alle Einzelpaare beider Stände samt Zeit, Motivposition, Korrelation und Zweierschritt.

```sh
python3 tools/art/ps/messung.py --csv /tmp/ps-paare.csv
python3 tools/codex/pruefen.py PS
```
