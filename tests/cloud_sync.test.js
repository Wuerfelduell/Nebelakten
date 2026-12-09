import test from 'node:test';
import assert from 'node:assert/strict';
import { planSlot, runSync, slotStatus } from '../src/core/CloudSync.js';
import { createSaves } from '../src/core/Spielstaende.js';
import { readFileSync } from 'node:fs';

const st = (savedAt, extra = {}) => ({ v: 4, rev: 1, map: 'kg_x', flags: [], clues: [], conclusions: [], quests: {}, savedAt, ...extra });
const row = (slot, ms, extra = {}) => ({ slot, save_rev: 1, client_saved_at: new Date(ms).toISOString(), ...extra });

test('Plan: neuerer Stand gewinnt', () => {
  assert.equal(planSlot(null, null), 'none');
  assert.equal(planSlot(st(1000), null), 'upload');
  assert.equal(planSlot(null, row(1, 1000), { rev: 1 }), 'download');
  assert.equal(planSlot(st(5000), row(1, 5000), { rev: 1 }), 'none');
  assert.equal(planSlot(st(5000), row(1, 5400), { rev: 1 }), 'none'); // unter 1 s Toleranz
  assert.equal(planSlot(st(9000), row(1, 5000), { rev: 1 }), 'upload');
  assert.equal(planSlot(st(1000), row(1, 5000), { rev: 1 }), 'download');
  assert.equal(planSlot({ v: 4, rev: 1 }, row(1, 5000), { rev: 1 }), 'download'); // alter Stand ohne Stempel
  assert.equal(planSlot(st(1000), row(1, 5000, { save_rev: 2 }), { rev: 1 }), 'newer-version');
  assert.equal(slotStatus(st(9000), row(1, 5000), { rev: 1 }), 'hier-neuer');
  assert.equal(slotStatus(null, row(1, 5000), { rev: 1 }), 'nur-cloud');
});

function memStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}

test('Abgleich: Cloud neuer → lokaler Stand wird Sicherung; hier neuer → hochladen; nur Cloud → laden', async () => {
  const saves = createSaves(memStorage(), { rev: 1 });
  saves.write(1, st(1000, { map: 'alt' }), { keepTime: true });
  saves.write(2, st(9000, { map: 'neu_hier' }), { keepTime: true });
  const cloud = { 1: st(5000, { map: 'cloud_neu' }), 2: st(4000, { map: 'cloud_alt' }), 3: st(7000, { map: 'nur_cloud' }) };
  const rows = [row(1, 5000), row(2, 4000), row(3, 7000)];
  const uploads = [];
  const res = await runSync([1, 2, 3], rows, {
    local: (n) => saves.valid(n),
    localRaw: (n) => saves.raw(n),
    writeLocal: (n, s) => saves.write(n, s, { keepTime: true }),
    backupLocal: (n, raw) => saves.saveBackup(n, raw, { force: true }),
    download: async (n) => cloud[n],
    upload: async (n, s) => { uploads.push([n, s.map]); },
  }, { rev: 1 });
  assert.deepEqual(res.map((r) => [r.n, r.act, r.ok]), [[1, 'download', true], [2, 'upload', true], [3, 'download', true]]);
  assert.equal(saves.valid(1).map, 'cloud_neu');
  assert.equal(saves.backup(1).map, 'alt');
  assert.equal(saves.valid(1).savedAt, 5000); // Stempel aus der Cloud bleibt, sonst lüde er gleich wieder hoch
  assert.deepEqual(uploads, [[2, 'neu_hier']]);
  assert.equal(saves.valid(3).map, 'nur_cloud');
  assert.equal(saves.backup(3), null);
});

test('Fehler eines Platzes bricht den Abgleich nicht ab', async () => {
  const saves = createSaves(memStorage(), { rev: 1 });
  saves.write(1, st(9000), { keepTime: true });
  saves.write(2, st(9000), { keepTime: true });
  let n2 = false;
  const res = await runSync([1, 2], [], {
    local: (n) => saves.valid(n), localRaw: (n) => saves.raw(n), writeLocal: () => true, backupLocal: () => true, download: async () => null,
    upload: async (n) => { if (n === 1) throw new Error('netz'); n2 = true; },
  }, { rev: 1 });
  assert.equal(res[0].ok, false);
  assert.equal(n2, true);
});

test('Schreiben stempelt savedAt; Wiederherstellen und Import stempeln frisch', () => {
  const saves = createSaves(memStorage(), { rev: 1 });
  const t0 = Date.now();
  saves.write(1, st(5));
  assert.ok(saves.valid(1).savedAt >= t0);
  saves.saveBackup(1, JSON.stringify(st(5, { map: 'b' })), { force: true });
  saves.restore(1);
  assert.equal(saves.valid(1).map, 'b');
  assert.ok(saves.valid(1).savedAt >= t0);
  saves.importText(2, JSON.stringify(st(5)));
  assert.ok(saves.valid(2).savedAt >= t0);
});

test('EN-Wörterbuch hat alle Konto-Texte', () => {
  const en = JSON.parse(readFileSync(new URL('../src/i18n/en/konto_cloud.json', import.meta.url)));
  for (const k of ['Konto & Cloud', 'Anmelden', 'Konto erstellen', 'Jetzt abgleichen', 'Abmelden', 'E-Mail oder Passwort stimmt nicht.']) assert.ok(en[k], k);
});

test('Erstes Konto auf neuem Gerät: mitgebrachte Cloud-Welt geht vor einem eben begonnenen Spiel, lokaler Stand wird Sicherung', async () => {
  const saves = createSaves(memStorage(), { rev: 1 });
  saves.write(1, st(9000, { map: 'neues_spiel_exe' }), { keepTime: true });
  saves.write(2, st(9000, { map: 'nur_hier' }), { keepTime: true });
  const cloud = { 1: st(5000, { map: 'browser_welt' }) };
  const uploads = [];
  const io = (erst) => ({
    local: (n) => saves.valid(n), localRaw: (n) => saves.raw(n),
    writeLocal: (n, s) => saves.replace(n, s, { keepTime: true }),
    download: async (n) => cloud[n], upload: async (n, s) => { uploads.push([n, s.map]); },
    erstVerknuepft: () => erst,
  });
  const res = await runSync([1, 2], [row(1, 5000)], io(true), { rev: 1 });
  assert.deepEqual(res.map((r) => [r.n, r.act, r.ok, !!r.vorrang]), [[1, 'download', true, true], [2, 'upload', true, false]]);
  assert.equal(saves.valid(1).map, 'browser_welt');
  assert.equal(saves.backup(1).map, 'neues_spiel_exe');
  assert.deepEqual(uploads, [[2, 'nur_hier']]);
  // Schon verknüpft: normale Regel, der neuere lokale Stand lädt hoch
  saves.write(1, st(9000, { map: 'weitergespielt' }), { keepTime: true });
  uploads.length = 0;
  const res2 = await runSync([1], [row(1, 5000)], io(false), { rev: 1 });
  assert.deepEqual(res2.map((r) => [r.act, !!r.vorrang]), [['upload', false]]);
  assert.deepEqual(uploads, [[1, 'weitergespielt']]);
});

test('Mail-Rücksprung: Steam-Fassung (app://) führt auf die Browserfassung', async () => {
  const { redirectUrl, WEB_URL } = await import('../src/net/Cloud.js');
  assert.equal(redirectUrl({ protocol: 'app:', origin: 'app://nebelakten', pathname: '/index.html' }, false), WEB_URL);
  assert.equal(redirectUrl({ protocol: 'https:', origin: 'https://wuerfelduell.github.io', pathname: '/Nebelakten/' }, true), WEB_URL);
  assert.equal(redirectUrl({ protocol: 'https:', origin: 'https://wuerfelduell.github.io', pathname: '/Nebelakten/' }, false), 'https://wuerfelduell.github.io/Nebelakten/');
});
