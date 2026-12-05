# Seq-3-Gestalten: mehr Bewegung in Angriff, Spezial und Niederlage

Erzeugt mit `python3 tools/art/heilige_bewegung/bewegung.py`. Bilder: `python3 tools/art/heilige_bewegung/vergleich.py`. Test: `tests/heilige_bewegung.test.js`.

## Welche Blätter

- Dateien mit `_s3` gibt es im Repo nicht.
- Die Kampfblätter der Seq-3-Gestalten sind die **Heiligen der Höfe** (`battle/enemy_hs_heiliger_<pfad>.png`, Grok GA Teil 5, `manifest-heilige.json`), je Pfad eins, also genau zehn. In `assets.js` stehen sie als „Heilige der Höfe (Seq 3)“.
- Befund: In beiden Angriffen sind die ersten drei Bilder fast gleich, dann springt die Waffe heraus und bleibt stehen. Es gibt kein Ausholen. Die Spezialfertigkeit ändert sich über sechs Bilder kaum.
- In der Niederlage liegen acht der zehn Gestalten am Ende schon, kippen aber in einem Bild von stehend zu liegend. Der Kessel-Heilige kniet nur.

## Was geändert wurde

Raster (96×96, 6×6), Größe (576×576), Reihen und Bildraten bleiben gleich. Das Manifest ist unverändert. Es kommen nur Farben vor, die im jeweiligen Original schon stehen; Alpha bleibt binär. Alles entsteht pixelgenau durch Verschieben, Scheren, Stauchen und Drehen um 90° plus einzelne Pixel in Blattfarben, ohne Glättung. Quelle ist immer der Stand `d044db4d`, das Skript ist also wiederholbar.

| Reihe | vorher | nachher |
|---|---|---|
| attack1, attack2 | Ruhe, Ruhe, Ruhe, Schlag, Schlag, Schlag | Ruhe, Ausholen (zurücklehnen), Gewicht ganz hinten (das sind die Haltebilder 7/8 und 13/14 aus dem Manifest), Vorschnellen mit Wischspur, Treffer mit Funken, Zurücknehmen |
| special | sechs fast gleiche Bilder | die Gestalt hebt sich um bis zu 5 px; ein Ring am Boden und einer um den Körper wachsen; Funken steigen auf; in Bild 3 leuchtet sie auf (nächsthellere Blattfarbe gleichen Farbtons) |
| defeated | Sprung von stehend zu liegend (beim Kessel nur Knien) | Knien, Einsacken, nach hinten kippen, liegen mit Staub, verlöschen (dunklere Blattfarben). Wo eine gezeichnete Liegepose vorhanden ist, bleibt sie erhalten. |

idle und hurt bleiben unverändert.

## Sichtprüfung

- Die Wischspur lag zuerst als dunkles Rauschen auf dem Rücken der Gestalt. Jetzt nimmt sie nur, was vor die Gestalt schnellt (Waffe, Strahl).
- Beim Aufleuchten sprang der goldene Schlüssel-Heilige zuerst ins Rosa. Jetzt nimmt das Aufleuchten nur hellere Farben ähnlichen Farbtons, sonst bleibt die Farbe.
- Zuerst habe ich jede Niederlage durch Drehen gebaut. Bei acht Blättern war das schlechter als die vorhandene gezeichnete Liegepose. Jetzt wird nur noch beim Kessel-Heiligen gedreht.
- Ehrlich: Der Kessel-Heilige liegt deshalb als gedrehte und flach gestauchte Kniepose am Boden. Das wirkt steifer als die gezeichneten Posen der anderen.
- Das Ausholen ist eine Scherung des Ruhebilds, also ein Zurücklehnen und kein neu gezeichneter Arm.
