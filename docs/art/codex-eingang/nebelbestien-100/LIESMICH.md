# Nebelakten · Nebelbestien

20 Monster aus Kettlegate, Wexmoor, Dunscar, Calderwick, Briarholt, Varrowmouth und den Nebelpfaden. Das Paket enthält 100 transparente PNGs mit insgesamt 900 belegten Animationsframes.

Öffne **Bestiarium.html** nach dem Entpacken im Browser. Wähle ein Monster und eine Bewegung. **Einzelbild** schaltet pausiert durch die Frames. Alle Bilder sind in die Vorschau eingebettet. Sie läuft offline.

## Kampfblätter

Die 20 Dateien unter `public/sprites/battle/enemy_nb_<monster>.png` messen 576 × 480 Pixel. Die Zellen sind 96 × 96 Pixel groß. Alle Gegner blicken nach links. Die fünf Reihen verwenden die Belegung aus `manifest-rivalen.json`. Frame-Indizes werden ab 0 gezählt.

| Reihe | Animationsname | Frame-Indizes | Bilder/s | Wiedergabe |
| --- | --- | --- | --- | --- |
| 1 | idle | 0–3 | 6 | Schleife |
| 2 | attack | 6–11 | 8 | einmal |
| 3 | special | 12–17 | 8 | einmal |
| 4 | hurt | 18–20 | 8 | einmal |
| 5 | defeated | 24–27 | 6 | einmal |

## Zusatzbewegungen

Unter `public/sprites/battle/nebelbestien/` liegen vier eigenständige PNG-Streifen pro Monster. Jeder Streifen hat eine Reihe, dieselbe Zellgröße und dieselbe Ausrichtung wie das zugehörige Kampfblatt. Die Wiedergabe läuft von links nach rechts mit acht Bildern pro Sekunde.

| Dateiendung | Bewegung | Frames | Bildgröße |
| --- | --- | --- | --- |
| _emerge.png | Auftauchen | 5 | 480 × 96 px |
| _guard.png | Deckung | 5 | 480 × 96 px |
| _charge.png | Aufladen | 6 | 576 × 96 px |
| _threat.png | Drohen | 6 | 576 × 96 px |

## Übernahme ins Dnd-Repo

Kopiere den enthaltenen Ordner `public/sprites/` in die entsprechende Projektstruktur. In `public/sprites/manifest-nebelbestien.json` stehen die Schlüssel, relativen Pfade, Maße, Framefolgen, Abspielraten und SHA-256-Prüfsummen für alle 100 Dateien. Lade beim Einbau die gewünschten Blätter als Spritesheets mit 96 × 96 Pixeln pro Frame und weise ihren Schlüssel dem jeweiligen Gegner zu. Transparente Restzellen der Kampfblätter sind im Manifest ausgespart.

Beispiel für die Kupferunke: `enemy_nb_kupferunke` enthält den Kesselsprung unter `attack` und Überdruck unter `special`. Aufladen liegt im eigenen Blatt `enemy_nb_kupferunke_charge`. Alle Farben stammen aus der Palette von `manifest-halbgott.json`.
