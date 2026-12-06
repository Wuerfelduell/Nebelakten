import { closeSync, createReadStream, openSync, unlinkSync, writeSync } from 'node:fs';

// CDP schickt die Aufnahme stückweise. Zwei vollständige Snapshots passen bei einem
// Leck womöglich selbst nicht mehr in den Heap des Messwerkzeugs.
export async function snapshot(cdp, pfad) {
  const datei = openSync(pfad, 'wx');
  let schreibfehler;
  const chunk = ({ chunk }) => {
    if (schreibfehler) return;
    try {
      const daten = Buffer.from(chunk);
      let pos = 0;
      while (pos < daten.length) pos += writeSync(datei, daten, pos, daten.length - pos);
    } catch (e) { schreibfehler = e; }
  };
  cdp.on('HeapProfiler.addHeapSnapshotChunk', chunk);
  let fertig = false;
  try {
    await cdp.send('HeapProfiler.enable');
    await cdp.send('HeapProfiler.collectGarbage');
    await cdp.send('HeapProfiler.takeHeapSnapshot', { reportProgress: false });
    if (schreibfehler) throw schreibfehler;
    fertig = true;
  } finally {
    cdp.off('HeapProfiler.addHeapSnapshotChunk', chunk);
    closeSync(datei);
    if (!fertig) unlinkSync(pfad);
  }
}

// V8 schreibt Kopf, Knoten, Kanten und zuletzt die Zeichenkettentabelle. Die
// Zahlenfelder landen ohne JSON-Zwischenkopie direkt in typisierten Arrays.
export async function leseHeapSnapshot(pfad, mitKanten = true) {
  let phase = 'kopf', rest = '', meta, knoten, kanten;
  let kantenzahl, position = 0, zahl = -1;
  const namen = [];
  let literal = '', inString = false, maskiert = false;
  for await (const chunk of createReadStream(pfad, { encoding: 'utf8' })) {
    let text = rest + chunk;
    rest = '';
    while (text.length) {
      if (phase === 'kopf' || phase === 'vorKanten' || phase === 'vorNamen') {
        const muster = { kopf: /"nodes"\s*:\s*\[/, vorKanten: /"edges"\s*:\s*\[/, vorNamen: /"strings"\s*:\s*\[/ }[phase];
        const feld = muster.exec(text);
        if (!feld) {
          rest = phase === 'kopf' ? text : text.slice(-32);
          break;
        }
        if (phase === 'kopf') {
          const kopf = JSON.parse(text.slice(0, feld.index).replace(/,\s*$/, '}')).snapshot;
          meta = kopf.meta;
          knoten = new Float64Array(kopf.node_count * meta.node_fields.length);
          kantenzahl = kopf.edge_count * meta.edge_fields.length;
          if (mitKanten) kanten = new Uint32Array(kantenzahl);
          phase = 'knoten';
        } else phase = phase === 'vorKanten' ? 'kanten' : 'namen';
        text = text.slice(feld.index + feld[0].length);
      } else if (phase === 'knoten' || phase === 'kanten') {
        const ziel = phase === 'knoten' ? knoten : kanten;
        const klammer = text.indexOf(']');
        if (ziel) {
          for (let i = 0, ende = klammer < 0 ? text.length : klammer + 1; i < ende; i++) {
            const ziffer = text.charCodeAt(i) - 48;
            if (ziffer >= 0 && ziffer <= 9) zahl = zahl < 0 ? ziffer : zahl * 10 + ziffer;
            else if (zahl >= 0) { ziel[position++] = zahl; zahl = -1; }
          }
        }
        if (klammer < 0) break;
        if (ziel && position !== ziel.length) throw Error(`Unvollständige Heap-Tabelle: ${phase}`);
        position = 0;
        phase = phase === 'knoten' ? 'vorKanten' : 'vorNamen';
        text = text.slice(klammer + 1);
      } else {
        let anfang = 0;
        for (let i = 0; i < text.length; i++) {
          const c = text[i];
          if (!inString) {
            if (c === ']') return { meta, knoten, kanten, namen };
            if (c === '"') { inString = true; anfang = i; }
          } else if (maskiert) maskiert = false;
          else if (c === '\\') maskiert = true;
          else if (c === '"') {
            const name = JSON.parse(literal + text.slice(anfang, i + 1));
            namen.push(name.length > 200 ? name.slice(0, 199) + '…' : name);
            literal = ''; inString = false;
          }
        }
        if (inString) literal += text.slice(anfang);
        break;
      }
    }
  }
  throw Error(`Unvollständiger Heap-Snapshot: ${pfad}`);
}

function felder(meta, art) {
  return Object.fromEntries(meta[art + '_fields'].map((name, i) => [name, i]));
}
function gruppieren({ meta, knoten, namen }, ids) {
  const f = felder(meta, 'node'), breite = meta.node_fields.length;
  const arten = meta.node_types[f.type];
  const gruppen = new Map(), typen = [];
  for (let i = 0; i < knoten.length; i += breite) {
    const art = arten[knoten[i + f.type]], name = namen[knoten[i + f.name]];
    const typ = art === 'object' || art === 'native' ? `${art} / ${name}` : art;
    let gruppe = gruppen.get(typ);
    if (!gruppe) { gruppe = { typ, anzahl: 0, bytes: 0 }; gruppen.set(typ, gruppe); }
    gruppe.anzahl++;
    gruppe.bytes += knoten[i + f.self_size];
    if (ids) ids.add(knoten[i + f.id]);
    else typen.push(gruppe);
  }
  return { gruppen, typen };
}

// Breitensuche ab der GC-Wurzel. Eine schwache Kante allein hält kein Objekt.
// Bei Ephemerons wäre der Wert zusätzlich vom Erreichen des Schlüssels abhängig.
function haltepfade({ meta, knoten, kanten, namen }, typen, wachstum, alteIds) {
  const ziele = new Set(wachstum.map((g) => g.typ));
  const n = felder(meta, 'node'), e = felder(meta, 'edge');
  const nb = meta.node_fields.length, eb = meta.edge_fields.length;
  const anzahl = knoten.length / nb, arten = meta.edge_types[e.type];
  const kantenStart = new Uint32Array(anzahl + 1);
  for (let i = 0; i < anzahl; i++) kantenStart[i + 1] = kantenStart[i] + knoten[i * nb + n.edge_count] * eb;
  if (kantenStart[anzahl] !== kanten.length) throw Error('Knoten und Kanten passen nicht zusammen');
  const vorgaenger = new Int32Array(anzahl).fill(-1), eingang = new Uint32Array(anzahl);
  const schlange = new Uint32Array(anzahl);
  vorgaenger[0] = 0;
  const treffer = new Map(), bestand = new Map();
  for (let pos = 0, ende = 1; pos < ende && treffer.size < ziele.size; pos++) {
    const i = schlange[pos], typ = typen[i].typ;
    if (ziele.has(typ)) {
      if (!alteIds.has(knoten[i * nb + n.id])) {
        if (!treffer.has(typ)) treffer.set(typ, i);
      } else if (!bestand.has(typ)) bestand.set(typ, i);
    }
    for (let k = kantenStart[i]; k < kantenStart[i + 1]; k += eb) {
      const j = kanten[k + e.to_node] / nb;
      if (vorgaenger[j] >= 0) continue;
      const art = arten[kanten[k + e.type]];
      if (art === 'weak' || (art === 'internal' && namen[kanten[k + e.name_or_index]]?.includes('part of key'))) continue;
      vorgaenger[j] = i; eingang[j] = k; schlange[ende++] = j;
    }
  }
  const mitPfad = [], ohnePfad = [];
  for (const gruppe of wachstum) {
    let i = treffer.get(gruppe.typ) ?? bestand.get(gruppe.typ);
    if (i == null) { ohnePfad.push(gruppe); continue; }
    const teile = [];
    while (i !== 0) {
      const k = eingang[i], art = arten[kanten[k + e.type]], wert = kanten[k + e.name_or_index];
      const eigenschaft = art === 'element' || art === 'hidden' ? `[${wert}]` : namen[wert];
      const name = namen[knoten[i * nb + n.name]];
      teile.push(`${eigenschaft} → ${name || '(anonym)'}`); i = vorgaenger[i];
    }
    mitPfad.push({ ...gruppe, neu: treffer.has(gruppe.typ), pfad: ['GC-Wurzel', ...teile.reverse()].join(' / ') });
    if (mitPfad.length === 10) break;
  }
  return { mitPfad, ohnePfad };
}

export async function heapVergleichen(frueh, spaet) {
  const alteIds = new Set();
  const { gruppen: vorher } = gruppieren(await leseHeapSnapshot(frueh, false), alteIds);
  const nachher = await leseHeapSnapshot(spaet);
  const { gruppen, typen } = gruppieren(nachher);
  const wachstum = [...gruppen.values()].map(({ typ, anzahl, bytes }) => ({
    typ, anzahl, bytes, mehr: anzahl - (vorher.get(typ)?.anzahl ?? 0), byteDelta: bytes - (vorher.get(typ)?.bytes ?? 0),
  })).filter((g) => g.mehr > 0 || g.byteDelta > 0)
    .sort((a, b) => b.byteDelta - a.byteDelta || b.mehr - a.mehr || a.typ.localeCompare(b.typ));
  return haltepfade(nachher, typen, wachstum, alteIds);
}
