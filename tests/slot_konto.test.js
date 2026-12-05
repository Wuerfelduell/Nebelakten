import test from 'node:test';
import assert from 'node:assert/strict';
import { zugehoerigkeit, createSlotKonto } from '../src/core/SlotKonto.js';
import { runSync, slotStatus } from '../src/core/CloudSync.js';

const A = '11111111-1111-1111-1111-111111111111';
const B = '22222222-2222-2222-2222-222222222222';
const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; };
const st = (savedAt) => ({ v: 4, rev: 1, map: 'kg_x', flags: [], clues: [], conclusions: [], quests: {}, savedAt });
const row = (slot, ms) => ({ slot, save_rev: 1, client_saved_at: new Date(ms).toISOString() });

test('Zugehörigkeit: leer nie fremd, eigenes Konto eigen, anderes Konto fremd', () => {
  assert.equal(zugehoerigkeit({ map: {}, last: null, n: 1, account: A, hasLocal: false }), 'eigen');
  assert.equal(zugehoerigkeit({ map: { 1: A }, last: B, n: 1, account: A, hasLocal: true }), 'eigen');
  assert.equal(zugehoerigkeit({ map: { 1: B }, last: B, n: 1, account: A, hasLocal: true }), 'fremd');
  // offline gespielter Platz: erste Anmeldung auf dem Gerät übernimmt ihn, nach anderem Konto nicht mehr
  assert.equal(zugehoerigkeit({ map: {}, last: null, n: 2, account: A, hasLocal: true }), 'eigen');
  assert.equal(zugehoerigkeit({ map: {}, last: A, n: 2, account: A, hasLocal: true }), 'eigen');
  assert.equal(zugehoerigkeit({ map: {}, last: B, n: 2, account: A, hasLocal: true }), 'fremd');
});

test('Speicher: zuordnen, vergessen, kaputte Daten zählen als leer', () => {
  const s = mem();
  const k = createSlotKonto(s);
  assert.equal(k.assign(1, A), true);
  assert.equal(k.owner(1), A);
  assert.equal(k.assign(2, 'kein-konto!'), false);
  k.markDevice(B);
  assert.equal(k.status(1, B, true), 'fremd');
  assert.equal(k.status(3, B, true), 'eigen');
  k.forget(1);
  assert.equal(k.owner(1), null);
  s.setItem('nebelakten_slot_konto', '[1,2]');
  assert.equal(k.owner(1), null);
  s.setItem('nebelakten_slot_konto', '{"1":"<script>"}');
  assert.equal(k.owner(1), null);
});

test('Kontowechsel im selben Browser: fremde Welt wird weder hoch- noch überschrieben, leerer Platz lädt', async () => {
  const k = createSlotKonto(mem());
  const locals = { 1: st(9000), 2: null };
  k.assign(1, B); k.markDevice(B);
  const ups = []; const writes = [];
  const res = await runSync([1, 2], [row(1, 5000), row(2, 4000)], {
    local: (n) => locals[n],
    localRaw: (n) => (locals[n] ? JSON.stringify(locals[n]) : null),
    writeLocal: (n, d) => { writes.push(n); locals[n] = d; return true; },
    download: async () => st(4000),
    upload: async (n) => { ups.push(n); },
    allowed: (n, local) => k.status(n, A, !!local) === 'eigen',
    done: (n) => k.assign(n, A),
  }, { rev: 1 });
  assert.deepEqual(res.map((r) => [r.n, r.act, r.ok]), [[1, 'fremd', true], [2, 'download', true]]);
  assert.deepEqual(ups, []);
  assert.deepEqual(writes, [2]);
  assert.equal(k.owner(1), B);
  assert.equal(k.owner(2), A);
  assert.equal(slotStatus(locals[1], row(1, 5000), { rev: 1 }, { fremd: true }), 'fremd');
  // ausdrücklich zugeordnet: jetzt normaler Abgleich (hier neuer → hochladen)
  k.assign(1, A);
  const res2 = await runSync([1], [row(1, 5000)], {
    local: (n) => locals[n], localRaw: () => null, writeLocal: () => true, download: async () => null,
    upload: async (n) => { ups.push(n); }, allowed: (n, local) => k.status(n, A, !!local) === 'eigen',
  }, { rev: 1 });
  assert.equal(res2[0].act, 'upload');
  assert.deepEqual(ups, [1]);
});
