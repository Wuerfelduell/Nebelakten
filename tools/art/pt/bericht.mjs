import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { round } from './messung.mjs';
const [, , dir, basis, sonde] = process.argv;
const out = 'docs/art/vergleich_PT/';
mkdirSync(out, { recursive: true });
const load = (n) => JSON.parse(readFileSync(dir + '/' + n + '.json'));
const key = (o) => o.datei + '@' + o.rect;
const alt = load('alt'),
  neu = load('neu');
const statisch = JSON.parse(readFileSync(basis + '/alt.json'));
const haupt = new Map(alt.map((o) => [key(o), o.rang]));
const erfasst = new Set([...haupt.keys(), ...statisch.map(key)]);
const umfang = JSON.parse(readFileSync(sonde + '/umfang.json'));
const zweit = JSON.parse(readFileSync(sonde + '/alt.json'));
const zusaetzlich = zweit.filter((o) => !erfasst.has(key(o)));
const vorherErfasst = new Set([...erfasst, ...zusaetzlich.map(key)]);
const nurNeu = neu.filter((o) => !vorherErfasst.has(key(o)));
const imBrowser = new Set([...alt, ...zweit, ...neu].map(key));
const aufgenommen = [...new Set(alt.flatMap((o) => o.karten))].sort();
if (
  aufgenommen.length !== 80 ||
  !aufgenommen.every((id) =>
    ['alt', 'neu'].every((stand) => existsSync(dir + '/' + stand + '/' + id + '.png')),
  )
)
  throw Error('Kartenpaare fehlen');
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
  'Die Sonde hat auf ' +
    umfang.karten +
    ' Karten insgesamt ' +
    umfang.anzahl.toLocaleString('de-DE') +
    ' Einträge aller Ebenen aufgezeichnet. Für die spätere Zuordnung der Rechtecke wurden die Texturen unmittelbar danach ein zweites Mal ausgelesen. Bei einem Bildwechsel gehen beide beobachteten Bilder getrennt in die Sondenmessung ein. Die Hauptrangliste verwendet pro Karte eine Originalaufnahme mit dem Kulissenwerkzeug und den sichtbaren Phaser-Objekten. Es gibt je eine alte und neue Aufnahme für alle 80 Karten. Die zwölf Vergleiche zeigen die Karten mit den meisten geänderten Platzierungen. Bei Gleichstand entscheidet die Kartenkennung. Die Kontaktbögen enthalten die ersten 120 Einträge der Hauptrangliste.',
  '',
  'Der lokale Browser verwendete einen in Teilschritten erstellten Build mit Phaser 3.90. Für die Aufnahmen wurden Ton und das Laden der Kampfbilder eingeschränkt. Die Weltgrafiken blieben unverändert eingebunden. Kameragröße und Abschalten der Beleuchtung bestimmt das Kulissenwerkzeug. Figuren, Beute und Animationsphasen können zwischen Aufnahmen abweichen.',
  '',
  'Die Zuordnung verfolgt die geladenen Bilder über Canvas-Kopien zum Bildrechteck der Textur. Gezählt sind sichtbare Einträge und belegte Fassadenzellen der Bodenebene. Bei Animationen zählt das beobachtete Bild. Ausgeschlossen sind Kacheln aus tilesets, Figuren aus characters, Effekte und Bedienelemente.',
  '',
  'Die [statische Gegenprobe](#statische-gegenprobe) enthält auch bedingte Einträge und andere Fassadenvarianten. ' +
    (erfasst.size - alt.length) +
    ' ihrer Rechtecke fehlen in der Hauptaufnahme. Die Listen werden für die Häufigkeit getrennt ausgewertet. Bei der Sonde wurden ' +
    zweit.length +
    ' Rechtecke erfasst, bei der neuen Aufnahme ' +
    neu.length +
    '. Alle Browserläufe zusammen belegen ' +
    imBrowser.size +
    ' unterschiedliche Rechtecke. Einschließlich der statischen Gegenprobe sind es ' +
    (vorherErfasst.size + nurNeu.length) +
    ' unterschiedliche Bildrechtecke.',
  '',
  'Die Auswahl der ersten 60 Requisiten folgt der statischen Rangliste. Die Browseraufnahmen ergänzen die Öllampe mit 65 und die Kerzengruppe mit 45 Platzierungen. Helle Hinweise, Leseobjekte, animierte Serien, bedingte Hausausstattung und zusammenhängende Fassadenteile blieben erhalten. Ein besserer Maßstab bei besonders hohen Tischgruppen und Toren würde das Neusetzen von Platzierungen oder Blockern erfordern. Die Fußlinien bleiben unverändert.',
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
function zeile(o, vergleich) {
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
        vergleich,
      ].join(' | ') +
      ' |',
  );
}
for (const o of alt) zeile(o, auswahl.has(o.rang) ? map.get(key(o)).m.wert : '–');
function tabelle(titel, text, daten) {
  zeilen.push(
    '',
    '## ' + titel,
    '',
    text,
    '',
    '| Rang | Blatt und Rechteck | Textur | K/V | F | Max % | >36 | 7×7 | A | E | T | H/Fig. | Y/Δ | Wert | Hauptrang |',
    '|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|',
  );
  for (const o of daten) zeile(o, haupt.get(key(o)) ?? 'Zusatz');
}
tabelle(
  'Statische Gegenprobe',
  'Die erste Messung im Kartenaufbau ergab ' +
    statisch.length +
    ' unterschiedliche Rechtecke und ' +
    sum(statisch.map((o) => o.n)) +
    ' Platzierungen. Nach dieser Rangliste wurden die Motive ausgewählt. Die Spalte Hauptrang verweist auf dasselbe Bildrechteck der Browseraufnahme. Zusatz bezeichnet dort nicht beobachtete Bildrechtecke. Die Häufigkeit umfasst hier auch bedingt sichtbare Objekte und das beim Aufbau gesetzte Bild einer Animation.',
  statisch,
);
if (zusaetzlich.length)
  tabelle(
    'Zusätzliche Bilder der Sonde',
    'Diese Rechtecke wurden beim zweiten Beobachtungszeitpunkt erfasst. Der Rang bezieht sich auf den vollständigen Sondenlauf. Die Helligkeitsumgebung stammt von der gleichen Position der unbeleuchteten Karte.',
    zusaetzlich,
  );
if (nurNeu.length)
  tabelle(
    'Weitere Bilder im neuen Durchlauf',
    'Diese Varianten waren nur zum Aufnahmezeitpunkt des neuen Durchlaufs zu sehen. Keine davon wurde überschrieben. Rang und Helligkeitsumgebung stammen aus dem neuen Durchlauf.',
    nurNeu,
  );
writeFileSync(out + 'bestand.md', zeilen.join('\n') + '\n');
console.log(zeilen[2], zeilen[4]);
