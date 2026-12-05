// Sammelpakete der Startbilder (beim Bauen, siehe vite.config.js → sammelpakete()).
//
// Beim Start lädt das Spiel gut 1.600 einzelne Bilder. Am Handy kostet jede Datei vor allem Verwaltung (Anfrage, Antwort,
// Bild anlegen), kaum Bytes. Darum legt der Bau die Bilder aus tools/ladezeit/startbilder.json byte-genau hintereinander
// in wenige Dateien (dist/pakete/bilder-<n>-<hash>.json, je eine Liste der Bilder als Base64) und schreibt dazu
// dist/pakete/pakete.json (Pfad → Paket, Stelle). Das Spiel holt die Pakete und gibt Phaser jedes Bild als data:-Adresse
// mit denselben PNG-Bytes (core/Sammelpakete.js): optisch identisch, nur viel weniger Anfragen. Base64 statt roher Bytes,
// weil Blob-Adressen am Handy pro Bild teuer sind (Abgleich mit dem Browser-Prozess); gzip holt die Base64-Größe zurück.
// Fehlt eine Datei (umbenannt, gelöscht), bleibt sie einfach draußen; Bilder, die nicht in der Liste stehen, lädt das Spiel wie bisher einzeln.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** Liste lesen: Pfade relativ zur Seite (z. B. "sprites/characters/x.png"), nur Bilder unter sprites/. */
export function leseListe(datei) {
  const roh = JSON.parse(readFileSync(datei, 'utf8'));
  const liste = Array.isArray(roh) ? roh : roh.dateien;
  return [...new Set(liste.filter((p) => typeof p === 'string' && /^sprites\/.+\.png$/.test(p) && !p.includes('..')))];
}

/**
 * Pakete bauen. quelle: Ordner mit den Dateien (dist/), ziel: Ordner für die Pakete (dist/pakete).
 * Verteilt die Dateien in Listen-Reihenfolge auf `anzahl` etwa gleich große Pakete (die vorderen kommen beim Start zuerst).
 * Liefert den Inhalt von pakete.json: { version, pakete: [{ datei, bytes, bilder: [Pfad, …] }] } (Stelle in bilder = Stelle im Paket).
 */
export function bauePakete(quelle, ziel, liste, { anzahl = 8 } = {}) {
  const da = liste.filter((p) => { const f = join(quelle, p); return existsSync(f) && statSync(f).isFile(); });
  const groessen = da.map((p) => statSync(join(quelle, p)).size);
  const gesamt = groessen.reduce((a, b) => a + b, 0);
  const n = Math.max(1, Math.min(anzahl, da.length));
  const proPaket = gesamt / n;
  const pakete = [];
  let teile = [];
  let bytes = 0;
  let index = [];
  const abschliessen = () => {
    if (!teile.length) return;
    const text = JSON.stringify(teile.map((b) => b.toString('base64')));
    const hash = createHash('sha256').update(text).digest('hex').slice(0, 10);
    const datei = `bilder-${pakete.length}-${hash}.json`;
    mkdirSync(ziel, { recursive: true });
    writeFileSync(join(ziel, datei), text);
    pakete.push({ datei, bytes, bilder: index });
    teile = [];
    bytes = 0;
    index = [];
  };
  da.forEach((p, i) => {
    const buf = readFileSync(join(quelle, p));
    index.push(p);
    teile.push(buf);
    bytes += buf.length;
    if (bytes >= proPaket && pakete.length < n - 1) abschliessen();
    if (i === da.length - 1) abschliessen();
  });
  const json = { version: 2, pakete };
  mkdirSync(ziel, { recursive: true });
  writeFileSync(join(ziel, 'pakete.json'), JSON.stringify(json));
  return json;
}
