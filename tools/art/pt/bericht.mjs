import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { round } from './messung.mjs';
const [, , dir] = process.argv;
const out = 'docs/art/vergleich_PT/';
mkdirSync(out, { recursive: true });
const load = (n) => JSON.parse(readFileSync(dir + '/' + n + '.json'));
const key = (o) => o.datei + '@' + o.rect;
const alt = load('alt'),
  neu = load('neu');
const vorher = JSON.parse(readFileSync(out + 'liste.json'));
const ersetzt = new Set(vorher.map(key)),
  auswahl = new Set(alt.filter((o) => ersetzt.has(key(o))).map((o) => o.rang));
if (auswahl.size !== ersetzt.size) throw Error('Auswahl stimmt nicht mit der Aufnahme überein');
writeFileSync(dir + '/auswahl.json', JSON.stringify([...auswahl]));
const sum = (arr) => round(arr.reduce((s, n) => s + n, 0));
const gruppe = alt.filter((o) => auswahl.has(o.rang));
const map = new Map(neu.map((o) => [key(o), o]));
const records = gruppe.map((o) => ({
  rang: o.rang,
  datei: o.datei,
  rect: o.rect,
  namen: o.namen,
  karten: o.karten,
  anzahl: o.n,
  vorher: o.m,
  nachher: map.get(key(o)).m,
}));
writeFileSync(out + 'liste.json', JSON.stringify(records, null, 2) + '\n');
const n = alt.length,
  karten = new Set(alt.flatMap((o) => o.karten)),
  fassaden = alt.filter((o) => o.datei.includes('/facades/')).length;
const zeilen = [
  '# PT – Karten-Look K1 bis K3',
  '',
  'Die Auswertung erfasst ' +
    n +
    ' unterschiedliche Bildrechtecke auf ' +
    new Set(alt.map((o) => o.datei)).size +
    ' Blättern. ' +
    (n - fassaden) +
    ' Rechtecke stammen aus `props/`, ' +
    fassaden +
    ' aus `facades/`. Auf ' +
    karten.size +
    ' der 80 untersuchten Karten liegen insgesamt ' +
    sum(alt.map((o) => o.n)) +
    ' Platzierungen aus diesen beiden Ordnern.',
  '',
  'Für ' +
    records.length +
    ' statische Objekte auf ' +
    new Set(records.map((o) => o.datei)).size +
    ' Blättern gibt es Neuzeichnungen. Sie betreffen ' +
    sum(gruppe.map((o) => o.n)) +
    ' Platzierungen auf ' +
    new Set(gruppe.flatMap((o) => o.karten)).size +
    ' Karten. Der summierte Rangwert dieser Objekte sinkt von ' +
    sum(records.map((o) => o.vorher.wert)) +
    ' auf ' +
    sum(records.map((o) => o.nachher.wert)) +
    '. Bei ' +
    records.filter((o) => o.nachher.wert > o.vorher.wert).length +
    ' Motiven steigt der Wert. Größe, Kontrast, einzelne Glanzpixel und lange Konturen können den Wert erhöhen.',
  '',
  '## Umfang der Messung',
  '',
  'Die Browserläufe von Sonde und Kulissenwerkzeug brachen beim Laden ab. Grundlage sind deshalb die statischen Kartendaten und Zeichenaufrufe der Welt. Die Tafeln zeigen diesen Kartenaufbau ohne Spielfiguren, Licht oder Kampf. Die Gegenüberstellung ist kein Nachweis eines vollständigen Browserdurchlaufs. Sichtbarkeitsbedingungen, wechselnde Animationsbilder und zusätzliche, erst im laufenden Spiel erzeugte Objekte können abweichen.',
  '',
  'Die Zuordnung folgt dem Szenenlader, den Ausschnitten beim Texturaufbau, der Bodenebene und den Platzierungen von Dekoration und Interaktionen. Für bedingte Stücke zählt die definierte Platzierung. Bei Animationen ist nur das erfasste Bild gezählt. Fassadenzellen werden einzeln aufgeführt und für die Naht zu ihren Nachbarn beibehalten. Kacheln aus tilesets und Figuren aus characters sind ausgeschlossen.',
  '',
  'Die Auswahl folgt der Rangfolge der statischen Requisiten. Helle Hinweise, Leseobjekte, animierte Serien, bedingte Hausausstattung und zusammenhängende Fassadenteile blieben erhalten. Ein besserer Maßstab bei besonders hohen Tischgruppen und Toren würde das Neusetzen von Platzierungen oder Blockern erfordern. Die Fußlinien bleiben unverändert.',
  '',
  '## Leseschlüssel',
  '',
  '- **Rang** bezieht sich auf den Ausgangszustand. In der Spalte **Neu** steht der Wert nach der Änderung. Pfade sind relativ zu `public/sprites/`. Die vier Zahlen nennen x, y, Breite, Höhe in Pixeln.',
  '- **K/V** zählt verschiedene Karten und alle Platzierungen. **F** zählt sichtbare RGB-Farben. **Max %** ist der Anteil der größten zusammenhängenden gleichfarbigen Fläche an den sichtbaren Pixeln. Nur gemeinsame Kanten verbinden Pixel.',
  '- **>36** zählt Flächen mit mehr als 36 Pixeln, einschließlich langer Linien. **7×7** zählt die Flächen, in die ein ganzes einfarbiges 7×7-Feld passt. **A** zählt halbtransparente Pixel, **E** nur einmal vorkommende Farben, **T** die Randpixel im RGB-Abstand ≤50 von #6fe0d0.',
  '- **H/Fig.** zeigt sichtbare Höhe in Pixeln und das Verhältnis zu 29,5 px. Vergleichswerte sind 1,3 für Türen, 0,5 für Tische, 1,6 für Standlaternen. Bei Tischgruppen zählen auch Gegenstände und Stühle.',
  '- **Y/Δ** nennt mittlere Helligkeit des Objekts und Differenz zum 8-Pixel-Ring um das Bildrechteck, gemittelt über alle Platzierungen. Y = 0,2126 R + 0,7152 G + 0,0722 B.',
  '- **Wert** ist die Auffälligkeit multipliziert mit 1 + 0,55 log₂(V) + 0,45 log₂(K). Die Auffälligkeit addiert Flächen, Farbzahl über 40, Einzelfarbenanteil, Teilalpha, Türkis, starke Helligkeits- und Größenabweichungen. Die Gewichtung steht in [messung.mjs](../../../tools/art/pt/messung.mjs).',
  '',
  '## Rangliste',
  '',
  '| Rang | Blatt und Rechteck | Textur | K/V | F | Max % | >36 | 7×7 | A | E | T | H/Fig. | Y/Δ | Wert | Neu |',
  '|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|',
];
for (const o of alt) {
  const m = o.m;
  zeilen.push(
    '| ' +
      [
        o.rang,
        '`' + o.datei.slice(15) + '` [' + o.rect + ']',
        o.namen.join(', '),
        o.karten.length + '/' + o.n,
        m.farben,
        m.anteil,
        m.gross,
        m.block,
        m.halb,
        m.einzel,
        m.tuerkis,
        m.hoehe + '/' + m.figur,
        m.hell + '/' + (m.delta ?? '–'),
        m.wert,
        auswahl.has(o.rang) ? map.get(key(o)).m.wert : '–',
      ].join(' | ') +
      ' |',
  );
}
writeFileSync(out + 'bestand.md', zeilen.join('\n') + '\n');
console.log(zeilen[2], zeilen[4]);
