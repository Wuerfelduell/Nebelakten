# Zehn Überlagerungen und Effekte in der Spielpalette

- Erzeugt mit `python3 tools/art/overlays/overlays.py` (`public/sprites/fx/ov_*.png`, `manifest-overlays.json`).
- Bilder: `python3 tools/art/overlays/vergleich.py`. Test: `tests/overlays.test.js`.
- Palette `manifest-halbgott.json` (Codex-Hauptpalette), nur Palettenfarben.

## Halbtransparent und binäres Alpha

Die Bilder selbst haben binäres Alpha, wie es die Regel verlangt. Die Halbtransparenz kommt aus der Deckkraft beim Zeichnen. So macht es das Spiel schon mit den Wetterkacheln `C_08_weather` (`setAlpha(0.35)`).

- Im Manifest stehen je Blatt die empfohlene Deckkraft (`alpha`), die Mischart (`blend`: NORMAL oder ADD für Licht) und `kachelbar`.
- Weiche Ränder entstehen durch geordnetes Rastern (Bayer 4×4), Kerne sind flächig. Es gibt also kein Fliegengitter über der ganzen Fläche.

## Die zehn Blätter (Bilder nebeneinander, Animation `loop`)

| Blatt | Bildgröße × Bilder | Deckkraft, Mischart | kachelbar |
|---|---|---|---|
| ov_regenschleier: schräger Regen | 64×64 × 4 | 0,5 NORMAL | ja, nahtlos |
| ov_schneefall: Flocken mit Pendeln | 64×64 × 4 | 0,85 NORMAL | ja |
| ov_nebelbank: treibende Nebelbänke | 64×64 × 4 | 0,35 NORMAL | ja, in beide Richtungen |
| ov_lichtkegel: Laternenlicht nach unten, flackert | 48×64 × 2 | 0,35 ADD | nein |
| ov_gluehwuermchen: kreisen und blinken | 64×64 × 4 | 0,9 ADD | ja |
| ov_funkenflug: aufsteigende Funken | 32×64 × 4 | 0,9 ADD | senkrecht |
| ov_gullydampf: Dampf aus dem Gitter | 32×48 × 4 | 0,5 NORMAL | nein |
| ov_mondlicht: schräge Lichtstreifen | 64×64 × 2 | 0,25 ADD | ja |
| ov_staubtanz: Staubflocken im Lichtstrahl | 32×48 × 4 | 0,6 ADD | nein |
| ov_gischt: Gischt an Kaimauern | 64×32 × 4 | 0,6 NORMAL | waagerecht |

Nahtlos heißt: Die Muster haben Perioden, die die Kachelgröße teilen, und die Bewegung pro Bild ist ein ganzer Teiler. Das letzte Bild läuft also ohne Sprung in das erste über.

## Einbau

- **Glühwürmchen** liegen jetzt nachts über dem Vergessmoor: sechs Stellen, Deko mit Schleifenanimation, sichtbar nur mit dem Nachtflag. Daten in `src/data/overlayEinsatz.js`.
- Alle zehn Blätter sind in `ANIM_SHEETS` registriert. `manifest-overlays.json` wird geladen und ist in `playSheetAnim` bekannt.
- **ov_nebelbank** ist ein nahtloser Ersatz für die Nebelkacheln aus `C_08_weather`. Laut `WorldScene.buildWeather` sind diese „nicht nahtlos (harte 64er-Kanten)“, deshalb wird dort bei Nebel nur der Nebel verdichtet. Keine Karte nutzt im Moment `weather: 'fog'`, deshalb habe ich `buildWeather` nicht umgebaut.
- Regen am Hafen und am Nordtor bleibt bei `C_08`.
- Laternenlicht, Funken, Gullydampf, Mondlicht, Staub und Gischt liegen bereit, sind aber noch nirgends gesetzt.

## Sichtprüfung

- Nebel, Mondlicht und Lichtkegel waren zuerst vollflächig gerastert und sahen über der Karte wie ein Fliegengitter aus. Jetzt haben sie flächige Kerne und gerasterte Ränder.
- Der Nebel hatte danach treppige, eckige Kanten (ein Diagonalanteil im Muster). Jetzt sind es runde Bänke.
- In der Vorschau waren die ADD-Effekte zuerst doppelt abgeschwächt und unsichtbar. Das lag am Vergleichsskript, nicht an den Bildern; es rechnet jetzt wie Phaser ADD.
- Ehrlich: Gullydampf und Staub sind auf hellem Boden kaum zu sehen. Sie wirken erst in dunklen Ecken oder nachts.
