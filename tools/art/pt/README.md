# PT – Karten-Look K1 bis K3

Die 60 Grafiken liegen in den ursprünglichen Blättern. Dieses Werkzeug misst die Ausschnitte und baut Vergleichstafeln. Es erzeugt keine Spielgrafik.

## Rechtecke prüfen

Aus dem Repo-Stamm mit Node 24, Git, Python mit Pillow und pngjs 7. Die Hilfsabhängigkeit lässt sich in einem temporären Verzeichnis installieren. Für beschriftete Tafeln braucht man zusätzlich ImageMagick 7 mit DejaVu Sans und DejaVu Sans Bold.

```sh
PT_DIR=$(mktemp -d)
npm install --prefix "$PT_DIR" --no-audit --no-fund pngjs@7
export NODE_PATH="$PT_DIR/node_modules"
export PT_BASIS=e0721f195ea9cce12fe1aee59807a52ec8a15061
python3 tools/codex/pruefen.py PT --basis "$PT_BASIS"
node tools/art/pt/pruefung.mjs "$PT_BASIS"
```

Der zweite Aufruf vergleicht alle Kanäle aller Pixel außerhalb der Rechtecke mit dem Basisstand. Er prüft auch überlappende Rechtecke, Größe, Alpha, Farbzahl, Fußposition und die Änderungsquote. Der dateiweise Befund des ersten Aufrufs bleibt im Bericht.

## Statische Auswertung erneut erstellen

```sh
node tools/art/pt/lader.mjs "$PT_DIR"
for stand in alt neu
do
  node tools/art/pt/kulisse.mjs "$PT_DIR" "$stand"
  node tools/art/pt/bestand.mjs "$PT_DIR" "$stand"
done
node tools/art/pt/bericht.mjs "$PT_DIR"
for art in kontakt objekte karten
do
  node tools/art/pt/boegen.mjs "$PT_DIR" "$art"
done
```

Der Lader protokolliert die Quellrechtecke beim Aufbau der Texturen. Er ruft den Karten- und Objektaufbau der Welt mit einem vereinfachten Szenenobjekt auf. Das dient dem Vergleich bei identischen Positionen. Variablen des Spielstands, zusätzliche Effekte, Sichtbarkeitswechsel und die Auswahl des aktuellen Animationsbilds werden dabei nicht simuliert. Die Tabelle zählt daher auch bedingte Einträge und nur das erfasste Bild eines animierten Objekts. Für die alten Blätter liest das Werkzeug aus Git. Das aktuelle Arbeitsverzeichnis liefert die neuen Blätter.

Die Auswahl der Ersetzungen kommt aus `docs/art/vergleich_PT/liste.json`. Die Kontaktbögen enthalten die ersten 120 Einträge der Rangfolge einschließlich geschützter Hinweise. Die Kartenpaare sind nach Anzahl der betroffenen Platzierungen sortiert. Ein Vergleich mit einer Browseraufnahme bleibt für bewegte und bedingt eingeblendete Dekoration sinnvoll.
