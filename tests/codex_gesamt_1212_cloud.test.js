// Codex-Gesamtprüfung 12.12.2026: drei Cloud-Speicher-Risiken (Löschen fremder Plätze, abgebrochener Erst-Download,
// neuere Spielversion gegen jüngeren Zeitstempel).
import test from 'node:test';
import assert from 'node:assert/strict';
import { planSlot, runSync } from '../src/core/CloudSync.js';
import { createSlotKonto, createErstabgleich, createCloudLoeschen } from '../src/core/SlotKonto.js';

const A = '11111111-1111-1111-1111-111111111111';
const B = '22222222-2222-2222-2222-222222222222';
const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; };
const st = (savedAt, rev = 1) => ({ v: 4, rev, map: 'revier', flags: [], clues: [], conclusions: [], quests: {}, savedAt });
const row = (slot, ms, rev = 1) => ({ slot, save_rev: rev, client_saved_at: new Date(ms).toISOString() });

test('neuere Spielversion in der Cloud schlägt jüngeren lokalen Stand (kein Upload)', () => {
  assert.equal(planSlot(st(15000), row(1, 10000, 2), { rev: 1 }), 'newer-version');
  assert.equal(planSlot(st(10000), row(1, 10000, 2), { rev: 1 }), 'newer-version');
  assert.equal(planSlot(null, row(1, 10000, 2), { rev: 1 }), 'newer-version');
  assert.equal(planSlot(st(15000), row(1, 10000, 1), { rev: 1 }), 'upload');
});

test('Erstabgleich bleibt je Platz offen, bis ein Download klappt (abgebrochener Download lädt beim 2. Versuch nicht hoch)', async () => {
  const s = mem();
  const konto = createSlotKonto(s);
  const erst = createErstabgleich(s);
  const local = { 1: st(15000), 2: st(15000) };
  const rows = [row(1, 10000), row(2, 10000)];
  const log = [];
  let failSlot1 = true;
  const erstOffen = (n) => !konto.owner(n) && (!konto.last() || erst.offen(A).includes(n));
  const runOnce = async () => {
    if (!konto.last()) erst.merke(A, [1, 2].filter((n) => local[n] && !konto.owner(n)));
    const io = {
      local: (n) => local[n] ?? null,
      localRaw: (n) => (local[n] ? JSON.stringify(local[n]) : null),
      writeLocal: (n, x) => { local[n] = x; return true; },
      backupLocal: () => true,
      download: async (n) => { log.push(`down${n}`); if (n === 1 && failSlot1) throw new Error('abgebrochen'); return st(10000); },
      upload: async (n) => { log.push(`up${n}`); },
      allowed: (n, l) => konto.status(n, A, !!l) === 'eigen',
      done: (n) => konto.assign(n, A),
      erstVerknuepft: (n) => erstOffen(n),
    };
    const res = await runSync([1, 2], rows, io, { rev: 1 });
    konto.markDevice(A);
    return res;
  };
  const r1 = await runOnce();
  assert.equal(r1.find((r) => r.n === 1).ok, false);
  assert.equal(r1.find((r) => r.n === 2).act, 'download');
  failSlot1 = false;
  const r2 = await runOnce();
  assert.equal(r2.find((r) => r.n === 1).act, 'download', 'Platz 1 holt weiter die Konto-Welt');
  assert.ok(!log.includes('up1'), 'der frische lokale Stand darf die Konto-Welt nicht überschreiben');
  assert.equal(erstOffen(1), false);
  assert.equal(erstOffen(2), false);
  // anderes Konto später auf dem Gerät: kein Erstabgleich, ungeklärte Plätze bleiben fremd
  assert.deepEqual(erst.offen(B), []);
});

test('Cloud-Löschungen: vormerken, nur für das genannte Konto, neuerer Vermerk bleibt', () => {
  const s = mem();
  const l = createCloudLoeschen(s);
  assert.equal(l.merke(A, 1, 5000), true);
  assert.equal(l.merke('kein konto', 1, 5000), false);
  assert.deepEqual(l.offen(A), [[1, 5000]]);
  assert.deepEqual(l.offen(B), []);
  l.merke(A, 1, 7000);
  l.erledigt(A, 1, 5000); // alter Vermerk: der neuere bleibt
  assert.deepEqual(l.offen(A), [[1, 7000]]);
  l.erledigt(A, 1);
  assert.deepEqual(l.offen(A), []);
  s.setItem('nebelakten_cloud_loeschen', '[1]');
  assert.deepEqual(l.offen(A), []);
});

test('main.js: Löschen fragt erst den Besitzer ab, Albtraum und Menü nutzen denselben Weg', async () => {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.match(src, /onDeleteSlot: \(n\) => \{ const besitz = cloud\.besitz\(n\); clearSave\(n\); cloud\.platzGeloescht\(n, besitz\); \}/);
  assert.match(src, /const besitz = cloud\.besitz\(n\);[^\n]*\n\s*clearSave\(n\);/);
  assert.doesNotMatch(src, /Cloud\.deleteSave\(n\)\.then/);
  assert.match(src, /Cloud\.deleteSave\(n, \{ account: b\.account \}\)/);
  const cloudSrc = readFileSync(new URL('../src/net/Cloud.js', import.meta.url), 'utf8');
  assert.match(cloudSrc, /if \(account && user\.id !== account\) throw new Error\('anderes Konto'\)/);
});
