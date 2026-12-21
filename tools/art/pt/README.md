# PT – Karten-Look K1 bis K3

Die 62 Grafiken liegen in den ursprünglichen Blättern. Diese Werkzeuge messen die Ausschnitte und bauen Vergleichstafeln. Sie erzeugen keine Spielgrafiken.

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

Der zweite Aufruf vergleicht alle Kanäle aller Pixel außerhalb der Rechtecke mit dem Basisstand. Er prüft auch überlappende Rechtecke, Größe, Alpha, Farbzahl, Fußposition und die Änderungsquote. Der dateiweise Befund des ersten Aufrufs bleibt im Bericht. Die optionale Prüfung der Browserbilder folgt unten.

## Statische Gegenprobe

```sh
npm ci
STAT="$PT_DIR/statisch"
LIVE="$PT_DIR/browser"
SONDE="$PT_DIR/sonde"
mkdir -p "$LIVE" "$SONDE"
node tools/art/pt/lader.mjs "$STAT"
node tools/art/pt/kulisse.mjs "$STAT" alt
node tools/art/pt/bestand.mjs "$STAT" alt
IDS=$(node -p "Object.keys(require('$STAT/aufbau.json')).join(',')")
```

Der Lader protokolliert die Quellrechtecke beim Aufbau der Texturen. Er ruft den Karten- und Objektaufbau der Welt mit einem vereinfachten Szenenobjekt auf. Die Gegenprobe zählt auch bedingte Einträge und nur das beim Aufbau gesetzte Bild eines animierten Objekts.

## Browseraufnahmen

Mit Playwright und Chromium. In einem separaten, sauberen Arbeitsverzeichnis des PT-Commits laufen beide Durchgänge mit demselben Spielcode. Für den ersten Build werden dort die Requisiten aus dem Basisstand eingesetzt. Die folgenden Befehle ändern ausschließlich die Kopie der Requisiten im neuen Arbeitsverzeichnis. Die Kartensonde schreibt ihre Rohdaten nach `look-sonde/`.

```sh
git worktree add --detach "$PT_DIR/aufnahme" HEAD
(
  set -e
  cd "$PT_DIR/aufnahme"
  npm ci
  git restore --source="$PT_BASIS" --worktree -- public/sprites/props
  npm run build
  node --import ./tools/art/pt/aufnahme.mjs tools/look/sonde.mjs
  node --import ./tools/art/pt/aufnahme.mjs tools/kulisse/karten.mjs --nur "$IDS" --ziel "$LIVE/alt"
  git restore --source=HEAD --worktree -- public/sprites/props
  npm run build
  node --import ./tools/art/pt/aufnahme.mjs tools/kulisse/karten.mjs --nur "$IDS" --ziel "$LIVE/neu"
  ln -s "$LIVE/alt" "$SONDE/alt"
  node tools/art/pt/bestand.mjs "$SONDE" alt --browser --frames --sonde --quellen "$STAT"
)
for stand in alt neu
do
  node tools/art/pt/bestand.mjs "$LIVE" "$stand" --browser
done
node tools/art/pt/bericht.mjs "$LIVE" "$STAT" "$SONDE"
for art in kontakt objekte karten
do
  node tools/art/pt/boegen.mjs "$LIVE" "$art"
done
node tools/art/pt/pruefung.mjs "$PT_BASIS" "$LIVE"
```

Die Aufzeichnung verfolgt Bildquellen über Blob-URLs und Canvas-Kopien. Sie erfasst in derselben Szene die sichtbaren Phaser-Objekte, die Ausschnitte und die belegten Fassadenzellen. Die Sonde beobachtet einen späteren Animationszeitpunkt. Für die Helligkeitsumgebung dient das unbeleuchtete Bild des Kulissenwerkzeugs. Anordnung und Bildzeitpunkt können etwa bei Passanten, Beute und Wetter abweichen.

Die Auswahl der Ersetzungen kommt aus `docs/art/vergleich_PT/liste.json`. Die Kontaktbögen enthalten die ersten 120 Einträge der Browser-Rangfolge einschließlich geschützter Hinweise. Die Kartenpaare sind nach betroffenen Platzierungen sortiert. Bei der zusätzlichen Bildprüfung müssen Positionen und Anzeigegrößen der Ersetzungen in beiden Durchgängen übereinstimmen. Verdeckungen oder Einfärbungen können den direkten Farbvergleich einschränken.
