import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { auswerten } from '../tools/dauerlauf/bericht.mjs';
import { heapVergleichen } from '../tools/dauerlauf/heap.mjs';

test('Aufwärmphase endet, dauerhaft wachsende Listener bleiben sichtbar', () => {
  const messwerte = Array.from({ length: 31 }, (_, i) => ({
    sekunden: i * 60, ortswechsel: 4 * i, heapBytes: Math.min(i, 10) * 1000, stateListener: i, domKnoten: i === 3 ? 10001 : 123,
  }));
  const { verdacht, tabelle } = auswerten({ messwerte, orte: [] });
  assert.deepEqual(verdacht.map((v) => v.k), ['domKnoten', 'stateListener']);
  assert.ok(verdacht.at(-1).gruende.includes('+0,25 je Ortswechsel'));
  assert.equal(tabelle.find((r) => r.k === 'stateListener').proStunde, 60);
});

test('Textursprung wird dem gesamten Besuch einschließlich des ersten zugerechnet', () => {
  const orte = [
    { sekunden: 2, mapId: 'erste', texturBytesVorher: 100, texturBytesAnkunft: 120, texturBytes: 500 },
    { sekunden: 12, mapId: 'zweite', texturBytesVorher: 500, texturBytesAnkunft: 520, texturBytes: 550 },
  ];
  const { sprung } = auswerten({ messwerte: [], orte });
  assert.equal(sprung.mapId, 'erste');
  assert.equal(sprung.delta, 400);
});

test('Ein einmaliger Sprung durch neu geladene Texturen gilt als Plateau', () => {
  const messwerte = Array.from({ length: 16 }, (_, i) => ({ sekunden: i * 60, texturBytes: i < 13 ? 100 : 200 }));
  assert.deepEqual(auswerten({ messwerte, orte: [] }).verdacht, []);
});

test('Heap-Differenz erreicht das neue Objekt über eine starke Kante', async (t) => {
  const ordner = await mkdtemp(join(tmpdir(), 'nebel-heap-test-'));
  t.after(() => rm(ordner, { recursive: true, force: true }));
  const snapshot = (neu) => ({
    snapshot: {
      meta: {
        node_fields: ['type', 'name', 'id', 'self_size', 'edge_count'],
        node_types: [['synthetic', 'object'], 'string', 'number', 'number', 'number'],
        edge_fields: ['type', 'name_or_index', 'to_node'], edge_types: [['weak', 'property'], 'string_or_number', 'node'],
      },
      node_count: neu ? 4 : 2, edge_count: neu ? 4 : 1,
    },
    nodes: [0, 0, 1, 0, neu ? 2 : 1, 1, 1, 3, 10, neu ? 2 : 0, ...(neu ? [1, 2, 5, 50, 0, 1, 2, 7, 50, 0] : [])],
    edges: neu ? [0, 3, 10, 1, 4, 5, 1, 5, 10, 0, 3, 15] : [1, 4, 5],
    strings: ['Wurzel', 'Szene', 'Widget', 'schwach', 'welt', 'kind"\\name'],
  });
  const pfade = [join(ordner, 'a.heapsnapshot'), join(ordner, 'b.heapsnapshot')];
  await Promise.all(pfade.map((p, i) => writeFile(p, JSON.stringify(snapshot(i === 1)))));
  const [widget] = await heapVergleichen(...pfade);
  assert.equal(widget.typ, 'object / Widget');
  assert.equal(widget.mehr, 2);
  assert.equal(widget.byteDelta, 100);
  assert.equal(widget.neu, true);
  assert.equal(widget.pfad, 'GC-Wurzel / welt → Szene / kind"\\name → Widget');
});
