# Nebelakten – Monster & Monsteranimationen

22 neue Monster, genau 200 PNG-Dateien. Ein eigenständiges Reservepaket für spätere Einsätze im Dnd-Repo. Erstellt am 30.11.2026. Kein Spielcode wurde verändert; die Einbindung in das Spiel erfolgt separat.

## Schnell ansehen

ZIP vollständig entpacken und `Monsterarchiv.html` im Browser öffnen. Suche, Lebensraumfilter, Animation, Tempo, Pause und Hintergrundwechsel funktionieren ohne Internet. Alternativ `Animationen.gif` oder `Vorschau.jpg` öffnen.

## Was genau enthalten ist

| Dateityp | Anzahl | Maße | Inhalt |
|---|---:|---|---|
| Vollständige Kampfblätter | 22 | 384×320 | 6 Spalten × 5 Reihen; 64×64 je Zelle |
| Einzelne Animationsstreifen | 110 | 384×64 | Je 6 Frames; fünf Aktionen pro Monster |
| Bestiarium-Porträts | 22 | 64×64 | Oberkörperausschnitt aus derselben Kreatur |
| Kartenfiguren | 22 | 32×48 | Statische Standpose, eine Blickrichtung |
| Kopf-Icons | 22 | 24×24 | Für HUD, Zugleiste und Bestiarium |
| UI-Sammelblätter | 2 | 528×24 / 1408×64 | Alle 22 Köpfe / Porträts, je eine Reihe |
| **Summe PNG** | **200** | | |

Die 200 Dateien sind Exporte von 22 Monstern, keine 200 verschiedenen Spezies. Kampfblatt und Einzelstreifen enthalten dieselben Animationen in zwei praktischen Ablageformen. Porträts, Kopf-Icons und Kartenfiguren sind aus den zugehörigen Monstern abgeleitet. Die beiden UI-Sammelblätter fassen die Einzelbilder zusätzlich als Atlanten zusammen. JPG-, GIF-, HTML- und Dokumentationsdateien zählen nicht zu den 200 PNGs.

Jedes Monster wurde als eigenes Blatt mit 20 Ausgangsposen generiert. Für das Repoformat wurden daraus 30 Zellen pro Kampfblatt angeordnet; die zusätzlichen Zellen sind bewusst gehaltene oder wiederholte Posen. Insgesamt 440 Ausgangsposen und 110 Aktionen.

## Framebelegung

| Reihe | Name | Indizes im Kampfblatt | Tempo | Verhalten |
|---:|---|---|---:|---|
| 0 | `idle` | 0–5 | 5 fps | Endlosschleife, Atmen |
| 1 | `attack1` | 6–11 | 8 fps | Einmal, körperlicher Angriff |
| 2 | `attack2` | 12–17 | 8 fps | Einmal, zweiter Angriff / Effekt |
| 3 | `hurt` | 18–23 | 9 fps | Einmal, Rückkehr zur Ruhe |
| 4 | `defeated` | 24–29 | 6 fps | Einmal, letzte Pose halten |

Frameindizes sind nullbasiert, zeilenweise. In beiden Angriffsreihen sind die ersten zwei Zellen dieselbe Ausholpose. Niederlage hält die letzte Pose in drei Zellen. Die einzelnen Animationsstreifen verwenden lokale Indizes 0–5. Nicht automatisch zum Idle zurückschalten, wenn `defeated` beendet ist.

## Dateipfade

- `public/sprites/battle/nm200_<monster>.png`
- `public/sprites/animations/monster200/nm200_<monster>_<aktion>.png`
- `public/sprites/portraits/monster200/nm200_<monster>.png`
- `public/sprites/characters/monster200/nm200_<monster>_stand.png`
- `public/sprites/ui/heads/monster200/nm200_<monster>.png`
- `public/sprites/ui/monster200/nm200_heads_atlas.png`
- `public/sprites/ui/monster200/nm200_portraits_atlas.png`
- `public/sprites/manifest-monster200.json`

Der Präfix `nm200_` trennt das Paket von vorhandenen Gegnern. Beim späteren Kopieren die Struktur unter `public/sprites/` beibehalten. Das Manifest folgt den Feldern des Repoformats (`frameWidth`, `frameHeight`, `columns`, `rows`, `animations`, `frameRate`, `repeat`). Es enthält außerdem eine Monsterliste und alle 200 Assets. Es ist ein Integrationsvorschlag und wurde nicht im laufenden Spiel getestet.

## Darstellung und Grenzen

Alle PNGs besitzen binäres Alpha (0 oder 255) und verwenden ausschließlich die gemeinsame 32-Farben-Palette aus `manifest-fasserin.json`. Skalieren mit Nearest Neighbor / deaktivierter Glättung. Kampfzellen besitzen einen transparenten Rand. Die Kartenfiguren sind Standbilder, keine vierseitigen Laufblätter. Porträts sind hochskalierte Pixel-Ausschnitte, keine separat gezeichneten Porträts. Die Animationsposen stammen aus Bildgenerierung; vor einem endgültigen Spieleinsatz kann je nach Szene weitere pixelweise Bereinigung sinnvoll sein.

## Monsterliste

| Nr. | Monster | Gruppe | ID |
|---:|---|---|---|
| 01 | Rußschlund | Industrie | `nm200_russschlund` |
| 02 | Nietenschrecke | Industrie | `nm200_nietenschrecke` |
| 03 | Glasbauch | Industrie | `nm200_glasbauch` |
| 04 | Kettenschnapper | Industrie | `nm200_kettenschnapper` |
| 05 | Schlackenkoloss | Industrie | `nm200_schlackenkoloss` |
| 06 | Moorlauerer | Moor | `nm200_moorlauerer` |
| 07 | Torfkrabbe | Moor | `nm200_torfkrabbe` |
| 08 | Schilfhexe | Moor | `nm200_schilfhexe` |
| 09 | Pilzträger | Moor | `nm200_pilztraeger` |
| 10 | Wurzelmaul | Moor | `nm200_wurzelmaul` |
| 11 | Salzkriecher | Küste | `nm200_salzkriecher` |
| 12 | Tangwandler | Küste | `nm200_tangwandler` |
| 13 | Glockenqualle | Küste | `nm200_glockenqualle` |
| 14 | Ankeraal | Küste | `nm200_ankeraal` |
| 15 | Muschelbrüter | Küste | `nm200_muschelbrueter` |
| 16 | Fadenwolf | Okkult | `nm200_fadenwolf` |
| 17 | Porzellanschreier | Okkult | `nm200_porzellanschreier` |
| 18 | Siegelmotte | Okkult | `nm200_siegelmotte` |
| 19 | Schattenmarder | Okkult | `nm200_schattenmarder` |
| 20 | Pendelspinner | Okkult | `nm200_pendelspinner` |
| 21 | Gruftkauz | Gruft | `nm200_gruftkauz` |
| 22 | Aschenhirsch | Gruft | `nm200_aschenhirsch` |

## Herkunft und Prüfung

Originalgrafiken per integrierter Bildgenerierung. Keine fremden Monsterbilder wurden heruntergeladen oder übernommen. Stil und Palette orientieren sich an den gelesenen Repo-Vorgaben. Prompts, Motive und Frame-Mapping: `docs/generation.json`. Dateiliste: `docs/assets.csv`. Technische Prüfung: `docs/validation.json`. Prüfer erneut ausführen mit `python tools/check.py` (Python 3, Pillow und NumPy erforderlich).

Die Prüfung kontrolliert Anzahl, Maße, Palette, Alpha, nichtleere Frames, transparente Zellränder, unterschiedliche Animationsposen, gehaltene Ausholposen, finale Niederlagenposen, Manifestpfade und Dateihashes.
