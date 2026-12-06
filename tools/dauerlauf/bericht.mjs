import { mkdir, rename, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { heapVergleichen } from './heap.mjs';

const MiB = 1024 ** 2;
const kennzahlen = [
  ['heapBytes', 'JS-Heap nach GC (MiB)', MiB], ['domKnoten', 'DOM-Knoten'], ['domListener', 'DOM-Listener'],
  ['dokumente', 'Dokumente'], ['texturen', 'Phaser-Texturen'], ['texturenGL', 'Hochgeladene Texturen'],
  ['texturBytes', 'Hochgeladene Texturen (MiB)', MiB], ['aktiveSzenen', 'Aktive Szenen'],
  ['weltObjekte', 'Spielobjekte Welt 1'], ['welt2Objekte', 'Spielobjekte Welt 2'], ['kampfObjekte', 'Spielobjekte Kampf'],
  ['tweens', 'Tweens'], ['timer', 'Timer'], ['stateListener', 'Listener am Spielstand'],
  ['weltDestroyListener', 'Destroy-Listener der Hauptwelt'], ['verwaisteGlUniforms', 'GL-Uniforms gelöschter Programme'],
  ['frameMittelMs', 'Bildzeit Mittel (ms)'], ['frameP95Ms', 'Bildzeit P95 (ms)'],
  ['frameAnzahl', 'Bildintervalle im 10-s-Fenster'], ['frameP99Ms', 'Bildzeit P99 (ms)'], ['frameMaxMs', 'Längste Bildzeit (ms)'],
];
const format = (n, stellen = 2) => Number.isFinite(n) ? n.toLocaleString('de-DE', { maximumFractionDigits: stellen }) : '–';
const zelle = (s) => String(s).replace(/[\r\n]/g, ' ').replaceAll('|', '\\|').replaceAll('<', '&lt;');

function csv(zeilen, standard) {
  const spalten = [...new Set([...standard, ...zeilen.flatMap(Object.keys)])];
  const wert = (x) => {
    const s = x == null ? '' : typeof x === 'object' ? JSON.stringify(x) : String(x);
    return /[",\r\n]/.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s;
  };
  return [spalten.join(','), ...zeilen.map((z) => spalten.map((k) => wert(z[k])).join(','))].join('\n') + '\n';
}

async function speichern(ordner, name, inhalt) {
  const pfad = join(ordner, name);
  await writeFile(pfad + '.tmp', inhalt, 'utf8');
  await rename(pfad + '.tmp', pfad);
}

export async function schreibenDaten(ordner, daten) {
  await mkdir(ordner, { recursive: true });
  const snapshots = daten.snapshots.map((s) => ({ ...s, pfad: relative(ordner, s.pfad).replaceAll('\\', '/') }));
  await Promise.all([
    speichern(ordner, 'messwerte.csv', csv(daten.messwerte, ['sekunden', 'ortswechsel'])),
    speichern(ordner, 'texturen.csv', csv(daten.orte, ['sekunden', 'mapId', 'texturBytes', 'texturenGL'])),
    speichern(ordner, 'daten.json', JSON.stringify({ ...daten, snapshots }, null, 2) + '\n'),
  ]);
}

function steigung(punkte, x, y) {
  if (punkte.length < 2) return null;
  const mittel = (k) => punkte.reduce((a, p) => a + p[k], 0) / punkte.length;
  const mx = mittel(x), my = mittel(y);
  let zaehler = 0, nenner = 0;
  for (const p of punkte) {
    zaehler += (p[x] - mx) * (p[y] - my);
    nenner += (p[x] - mx) ** 2;
  }
  return nenner ? zaehler / nenner : null;
}

function median(werte) {
  if (!werte.length) return null;
  const sortiert = werte.toSorted((a, b) => a - b);
  const mitte = (sortiert.length - 1) / 2;
  return (sortiert[Math.floor(mitte)] + sortiert[Math.ceil(mitte)]) / 2;
}

export function auswerten({ messwerte, orte }) {
  const tabelle = [], verdacht = [];
  const warm = messwerte.filter((p) => p.sekunden >= 600);
  for (const [k, label, teiler = 1] of kennzahlen) {
    const p = messwerte.filter((m) => Number.isFinite(m[k]));
    if (!p.length) continue;
    const s = steigung(p, 'sekunden', k);
    tabelle.push({ k, label, start: p[0][k] / teiler, ende: p.at(-1)[k] / teiler, proStunde: s == null ? null : s * 3600 / teiler });
    if (k.startsWith('frame') || k === 'aktiveSzenen') continue;
    const gruende = [];
    if (k === 'domKnoten' && Math.max(...p.map((m) => m[k])) > 10000) gruende.push('Mehr als 10.000 DOM-Knoten nach GC');
    if (k === 'texturBytes' && (p.some((m) => m[k] > 1e9) || orte.some((m) => Math.max(m.texturBytes, m.texturBytesAnkunft ?? 0, m.texturBytesSpitze ?? 0) > 1e9))) gruende.push('GL-Schätzung über 1 GB');
    // Drei Fenster mit je mindestens zwei Messungen verhindern, dass allein ein
    // einmaliger Sprung beim Start als stetiges Wachstum erscheint.
    const w = warm.filter((m) => Number.isFinite(m[k]));
    if (w.length >= 6) {
      const dauer = w.at(-1).sekunden - w[0].sekunden;
      const drittel = [[], [], []];
      for (const m of w) drittel[Math.min(2, Math.floor(3 * (m.sekunden - w[0].sekunden) / dauer))].push(m[k]);
      const mitte = drittel.map(median);
      const trennung = w[0].sekunden + dauer / 2;
      const ansteigend = [w.filter((m) => m.sekunden < trennung), w.filter((m) => m.sekunden >= trennung)]
        .every((haelfte) => steigung(haelfte, 'sekunden', k) > 0);
      if (drittel.every((a) => a.length >= 2) && mitte[0] < mitte[1] && mitte[1] < mitte[2] && ansteigend) {
        gruende.push(`Mediane nach Minute 10 (${mitte.map((n) => format(n / teiler)).join(' → ')})`);
        if (k === 'stateListener' || k === 'domListener') {
          const jeOrt = steigung(w, 'ortswechsel', k);
          if (jeOrt > 0) gruende.push(`+${format(jeOrt, 4)} je Ortswechsel`);
        }
      }
    }
    if (gruende.length) verdacht.push({ k, label, gruende });
  }
  let sprung = null;
  for (const ort of orte) {
    const delta = ort.texturBytes - ort.texturBytesVorher;
    if (delta > 0 && (!sprung || delta > sprung.delta)) sprung = { ...ort, delta };
  }
  return { tabelle, verdacht, sprung, warmMessungen: warm.length };
}

function zeitkurve(werte) {
  if (!werte.length) return '–';
  const min = Math.min(...werte), max = Math.max(...werte);
  const zeichen = '▁▂▃▄▅▆▇█';
  return werte.map((n) => zeichen[max > min ? Math.round((n - min) * 7 / (max - min)) : 0]).join('');
}

function snapshotPaar(snapshots) {
  let paar, abweichung = Infinity;
  for (let i = 0; i < snapshots.length; i++) {
    for (let j = i + 1; j < snapshots.length; j++) {
      const intervall = snapshots[j].sekunden - snapshots[i].sekunden;
      if (intervall <= 0 || Math.abs(intervall - 900) >= abweichung) continue;
      abweichung = Math.abs(intervall - 900); paar = [snapshots[i], snapshots[j]];
    }
  }
  return paar;
}

export async function berichten(ordner, daten) {
  const { metadata: m, messwerte, orte, ereignisse, fehler, snapshots } = daten;
  const { tabelle, verdacht, sprung, warmMessungen } = auswerten(daten);
  const dauer = messwerte.at(-1)?.sekunden ?? 0;
  const zaehler = new Map();
  for (const e of ereignisse) zaehler.set(e.art, (zaehler.get(e.art) ?? 0) + 1);
  const zeilen = [
    `## ${m.modus} · ${format(dauer / 60)} Minuten`, '',
    `${messwerte.length} Messpunkte, ${orte.length} Ortswechsel, ${new Set(orte.map((o) => o.mapId)).size}/${m.karten?.length ?? '?'} verschiedene Karten. Start ${m.startzeit}. Stand \`${m.commit}\`.`, '',
    `Chromium ${m.chromium}, Desktop ${m.viewport}. Renderer ${m.gpu?.renderer ?? 'unbekannt'}. Chromium meldet für das GPU-Raster-Flag „${m.gpu?.gpuRasterFlag == null ? 'unbekannt' : m.gpu.gpuRasterFlag ? 'gesetzt' : 'aus'}“ und für die Rasterisierung „${m.gpu?.rasterisierung ?? 'unbekannt'}“. ${m.gpu?.hinweis ?? ''}`, '',
    'Die Steigung ist die lineare Regression über alle gültigen Zeitpunkte. Die Bildzeiten erfassen rAF-Abstände der letzten zehn Sekunden vor der GC.', '',
    '| Messgröße | Start | Ende | Steigung je Stunde |', '|---|---:|---:|---:|',
    ...tabelle.map((r) => `| ${r.label} | ${format(r.start)} | ${format(r.ende)} | ${format(r.proStunde, 3)} |`), '',
    `Zu Beginn waren \`${messwerte[0]?.szenennamen || '–'}\` aktiv, am Ende \`${messwerte.at(-1)?.szenennamen || '–'}\`.`, '',
    `Das Protokoll erfasst ${[...zaehler].map(([k, v]) => `${zelle(k)} × ${v}`).join(', ') || 'keine Aktionen'}.`, '',
    '### Grafikspeicher', '',
  ];
  const gl = messwerte.map((p) => p.texturBytes).filter(Number.isFinite);
  if (gl.length) {
    zeilen.push(`Minutenkurve \`${zeitkurve(gl)}\` · Minimum ${format(Math.min(...gl) / MiB)} MiB, Maximum ${format(Math.max(...gl) / MiB)} MiB.`, '',
      'Die Schätzung zählt Breite × Höhe × 4 Bytes je hochgeladener GL-Textur. Treiberreserven und zusätzliche Grafikpuffer liegen außerhalb der Schätzung.', '');
  }
  if (sprung) zeilen.push(`Der größte Nettozuwachs betrug **+${format(sprung.delta / MiB)} MiB** in \`${sprung.mapId}\` (Minute ${format(sprung.sekunden / 60)}). Gemessen vom Stand vor der Reise bis einschließlich der Aktionen am Ziel.`, '');
  else zeilen.push('Kein positiver Nettozuwachs bei den protokollierten Kartenbesuchen.', '');
  zeilen.push('<details><summary>GL-Kurve als CSV (Minutenmessungen)</summary>', '', '```csv',
    csv(messwerte.map(({ sekunden, texturenGL, texturBytes }) => ({ sekunden, texturenGL, texturBytes })), ['sekunden', 'texturenGL', 'texturBytes']).trimEnd(),
    '```', '', '</details>', '', '### Leckverdacht', '',
    `Die Trendprüfung verwendet ${warmMessungen} Messpunkte ab Minute 10. Ein Trend erfordert positive Steigungen in beiden Hälften dieser Zeit sowie ansteigende Mediane in drei gleich langen Abschnitten mit je mindestens zwei Messpunkten. Einzelwerte über 10.000 DOM-Knoten oder 1 GB GL-Texturen werden gesondert markiert.`, '');
  if (verdacht.length) {
    for (const v of verdacht) zeilen.push(`- **${v.label}**. ${v.gruende.join('. ')}.`);
    zeilen.push('');
  } else {
    zeilen.push(warmMessungen >= 6 ? 'Keine Messgröße erfüllt die Verdachtskriterien.' : 'Die Laufzeit reicht für die Trendprüfung nach dem Aufwärmen nicht aus. Die Schwellwerte wurden nicht überschritten.', '');
  }
  let heap, heapOhnePfad;
  if (verdacht.length) {
    const paar = snapshotPaar(snapshots);
    if (paar) {
      ({ mitPfad: heap, ohnePfad: heapOhnePfad } = await heapVergleichen(paar[0].pfad, paar[1].pfad));
      zeilen.push(`Der Heap-Vergleich für die aufgeführten Auffälligkeiten umfasst Minute ${format(paar[0].sekunden / 60)} bis ${format(paar[1].sekunden / 60)} (Abstand ${format((paar[1].sekunden - paar[0].sekunden) / 60)} Minuten). Die Tabelle zeigt bis zu zehn wachsende Typen nach Zuwachs der eigenen Bytes. Jeder Pfad führt über starke Referenzen von der GC-Wurzel zu einem Beispiel des Typs. GL-Speicher selbst liegt außerhalb des JS-Heaps.`, '',
        '| Typ | Δ Anzahl | Δ eigene Bytes | Haltepfad im späteren Snapshot |', '|---|---:|---:|---|',
        ...heap.map((g) => `| ${zelle(g.typ)} | ${format(g.mehr)} | ${format(g.byteDelta)} | ${zelle(g.pfad)} (${g.neu ? 'neu' : 'Bestand'}) |`), '');
      if (heapOhnePfad.length) zeilen.push('Bei der Rangbildung erreichten folgende Typen die Auswahlgrenze, für die der Snapshot keinen durchgehend starken Haltepfad belegt. Schwache Referenzen und bedingte WeakMap-Kanten wurden bei der Pfadsuche ausgelassen.', '',
        '| Typ ohne nachgewiesenen starken Haltepfad | Δ Anzahl | Δ eigene Bytes |', '|---|---:|---:|',
        ...heapOhnePfad.map((g) => `| ${zelle(g.typ)} | ${format(g.mehr)} | ${format(g.byteDelta)} |`), '');
    } else zeilen.push('Für den Heap-Vergleich fehlen zwei abgeschlossene Snapshots im vorgesehenen Abstand von 15 Minuten.', '');
  }
  if (fehler.length) zeilen.push('### Lauffehler', '', ...fehler.map((f) => '- ' + zelle(typeof f === 'string' ? f : JSON.stringify(f))), '');
  await schreibenDaten(ordner, { ...daten, auswertung: { tabelle, verdacht, sprung, heap, heapOhnePfad } });
  const markdown = zeilen.join('\n');
  await speichern(ordner, 'bericht.md', markdown);
  return markdown;
}
