# Traileraufnahmen für Kapitel 1 bis 3

Im Projektordner einmal die Abhängigkeiten und Chromium installieren und das Spiel bauen.

```sh
npm ci
npx playwright install chromium
npm run build
npm run trailer
```

Eine einzelne Szene lässt sich mit `npm run trailer -- --nur geistsicht` wiederholen. Mit `npm run trailer -- --sprache en` entstehen die englischen Takes unter `trailer-aufnahmen/en/` (Gespräch, Fallwand und Oberflächen auf Englisch). Mit `--fps 30` sinkt die angeforderte Aufnahmefrequenz von 60 auf 30 Bilder/s. Die tatsächlich aufgenommenen Bilder hängen von der Rendergeschwindigkeit ab.

Unter `trailer-aufnahmen/` liegen pro Szene `<id>_roh.webm` (VP9, 10 Mbit/s Zielbitrate) und `<id>.png` (1920 × 1080). Ist ffmpeg mit libx264 im PATH, entsteht außerdem `<id>.mp4` (1920 × 1080, 60 fps, CRF 14). Musik und Geräusche aus den AudioContexts des Spiels liegen als separate Opus-Spur in `<id>_ton.webm`. Mit ffmpeg entsteht zusätzlich `<id>_mit_ton.mp4` mit AAC-Ton. Bei leerer oder fehlerhafter Tonspur bleibt das Bild erhalten und die Übersicht nennt den Grund. Die Welt und die Kämpfe stammen vom 480 × 270 großen Spiel-Canvas. Fallwand und Gespräch verwenden eine Screenshotfolge des ganzen 960 × 540 großen Fensters. Beide Formate werden mit ganzzahliger Nachbarskalierung vergrößert.

Der lokale Vite-Vorschauserver verwendet einen freien Port. Jede Szene beginnt mit demselben frischen Spielstand. Geladene Spielgrafik wird innerhalb des Aufnahmelaufs wiederverwendet. Der Teststart überspringt Holts Training. Gegnernamen, Ortsschilder, Zielmarken und Sprechblasen der Passanten erscheinen in den Welt-Takes nicht, damit kein Spieltext ins Bild kommt. Am Ende zeigt die Übersicht Dateien und Fehler je Szene. Bei Fehlern liefert der Befehl Exit-Code 1.

| ID | Ausschnitt |
| --- | --- |
| nebelgasse | Kameraschwenk über den Kanal von Ashgrove im Nebel |
| altmarkt | Ermittler und Passanten zwischen den Marktständen |
| geistsicht | Geistsicht enthüllt das Siegel an der Brücke |
| fallwand | Zwei Beobachtungen ergeben den Schluss „Kein Unfall“ |
| greta | Greta beantwortet eine Frage zur letzten Nacht |
| wexmoor | Regen über der Oberstadt mit Uhrturm |
| chorfanatiker | Angriff, Abwehr und Fertigkeit im Lagerhaus |
| koop | Zwei Ermittler laufen am Kanal entlang |
| bahnhof | Bahnsteig von Wexmoor mit Lok und Güterwagen |
| kalkmarkt | Der offene Markt von Dunscar |
| aufstieg | Der erste Trank und der Aufstieg auf Sequenz 9 |
| starling | Die ersten Schläge in der Sternwarte, vor der Entscheidung |

Starling trifft auf einen Ermittler der für diesen Kampf vorgesehenen Sequenz 7. Für beide Kampfausschnitte laufen die Animationspausen mit Faktor 1,4. Die Takteingaben und die Abwehr verwenden die Kampfuhr des Spiels.

## Eine Szene ergänzen

In `szenen.mjs` einen Eintrag mit `szene(id, titel, map, tile, dauer, extra)` anlegen. Die Koordinaten bezeichnen eine begehbare Kachel, die Dauer liegt zwischen drei und acht Sekunden. Karte und gegebenenfalls Kampf-ID gehören in die Datenfelder `map` und `encounter`, damit der Test sie nachschlägt. Der gemeinsame Aufbau stellt Ort, Zeit und Wetter ein. Eigene Aktionen erhalten mit `nebel.evaluate(...)` Zugriff auf den Spielstand und mit `page.keyboard` auf die Steuerung. `standzeit` wählt den Zeitpunkt des PNG in Millisekunden. Mit `node --test tests/trailer_szenen.test.js` das Drehbuch prüfen, dann den neuen Ausschnitt einzeln aufnehmen.

## Musik für den Schnitt

`npm run trailer:musik` spielt Stücke aus K1–K3 über die Galerie-Wahl des Hauptmenüs und legt sie als WAV (48 kHz) unter `trailer-aufnahmen/musik/` ab: titel 90 s, ermittlung 45 s, geistsicht 30 s, kampf_okkult 40 s, boss 45 s, wexmoor_nacht 30 s, ds_ankunft 30 s, fall_geloest 30 s. Ein einzelnes Stück: `npm run trailer:musik -- --nur titel --sekunden 120`. Das Skript prüft, dass wirklich das gewählte Stück läuft.

## Rohschnitt und Screenshots

`python3 tools/trailer/rohschnitt.py trailer-aufnahmen de rohschnitt_de.mp4` (bzw. `en`) baut aus den Takes und der Musik den Rohschnitt nach dem Plan oben in der Datei (ffmpeg nötig). Steam-Screenshots aus denselben Szenen, aber mit HUD: `node tools/steam/screenshots.mjs` (siehe `docs/steam/screenshots/LIESMICH.md`). Der Spielstart für beide liegt in `start.mjs`.
