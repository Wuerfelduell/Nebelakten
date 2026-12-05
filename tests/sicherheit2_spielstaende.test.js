import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSaves } from '../src/core/Spielstaende.js';
import { runSync } from '../src/core/CloudSync.js';
import * as Cloud from '../src/net/Cloud.js';

const alt = { v: 2, map: 'revier', flags: [], clues: [], conclusions: [], quests: {} };
const einzelplatz = () => {
  const werte = new Map();
  const storage = { getItem: k => werte.get(k) ?? null, setItem: (k, v) => werte.set(k, v), removeItem: k => werte.delete(k) };
  return { storage, saves: createSaves(storage, { rev: 1 }) };
};

test('Datei und lokaler Platz weisen reservierte Eigenschaftsnamen auch in Listen zurück', () => {
  const { storage, saves } = einzelplatz();
  assert.ok(saves.write(1, alt));
  assert.ok(saves.writeAuto(1, alt));
  const vorher = saves.raw(1);
  for (const key of ['__proto__', 'constructor', 'prototype']) {
    const text = JSON.stringify({ ...alt, zusatz: [{ [key]: 1 }] });
    assert.ok(saves.importText(1, text).error);
    assert.equal(saves.raw(1), vorher);
    storage.setItem(saves.key(2), text);
    assert.equal(saves.read(2), null);
  }
  storage.setItem(saves.key(1), saves.raw(2));
  assert.equal(saves.readSafe(1)?.from, 'auto');
});

test('Dateiimport prüft die Verschachtelung und erhält historische rohe und verpackte v2-Stände', () => {
  const { saves } = einzelplatz();
  let verschachtelt = {};
  for (let i = 0; i < 66; i++) verschachtelt = [verschachtelt];
  assert.ok(saves.parseImport(JSON.stringify({ ...alt, zusatz: verschachtelt })).error);
  const mitUeberlauf = JSON.stringify({ ...alt, zusatz: ['ZAHL'] }).replace('"ZAHL"', '1e400');
  assert.ok(saves.parseImport(mitUeberlauf).error);
  assert.deepEqual(saves.parseImport(JSON.stringify(alt)).stand, alt);
  assert.deepEqual(saves.parseImport(JSON.stringify({ art: 'nebelakten-spielstand', stand: alt })).stand, alt);
});

test('Der SDK-Pfad für Cloud-Spielstände prüft Hauptstand und Vorgänger vor der Freigabe', async t => {
  const id = '00000000-0000-4000-8000-000000000001';
  let payload = alt;
  let length;
  let angefordert;
  const fetch = t.mock.method(globalThis, 'fetch', async input => {
    const url = new URL(input.url ?? input);
    if (url.pathname === '/auth/v1/token') {
      return Response.json({ access_token: 'lokaler-test', token_type: 'bearer', expires_in: 3600,
        refresh_token: 'lokaler-test', user: { id, email: 'test@example.invalid' } });
    }
    assert.equal(url.pathname, '/rest/v1/nebelakten_saves');
    assert.equal(url.searchParams.get('user_id'), 'eq.' + id);
    assert.equal(url.searchParams.get('slot'), 'eq.1');
    angefordert = url.searchParams.get('select');
    return Response.json([{ [angefordert]: payload }], { headers: length ? { 'Content-Length': length } : {} });
  });
  const sb = await Cloud.client();
  t.after(() => sb.auth.stopAutoRefresh());
  await Cloud.signIn('test@example.invalid', 'lokaler-test');
  for (const prev of [false, true]) {
    await t.test(prev ? 'Cloud-Sicherung' : 'Cloud-Hauptstand', async () => {
      payload = alt;
      assert.deepEqual(await Cloud.downloadSave(1, { prev }), alt);
      assert.equal(angefordert, prev ? 'prev_payload' : 'payload');
      for (const ungueltig of [{ v: 4 }, { ...alt, savedAt: 1e99 }, { ...alt, extra: [{ constructor: 1 }] }]) {
        payload = ungueltig;
        assert.equal(await Cloud.downloadSave(1, { prev }), null);
      }
    });
  }
  await t.test('Abgewiesener Cloud-Abgleich erhält den Platz und seine vorhandene Sicherung', async () => {
    const { saves } = einzelplatz();
    const gut = { ...alt, savedAt: 1000 };
    assert.ok(saves.write(1, gut, { keepTime: true }));
    assert.ok(saves.saveBackup(1, JSON.stringify({ ...alt, map: 'docks' })));
    const vorher = [saves.raw(1), saves.backupRaw(1)];
    payload = { v: 4, savedAt: 5000 };
    const [ergebnis] = await runSync([1], [{ slot: 1, save_rev: 1, client_saved_at: new Date(5000).toISOString() }], {
      local: n => saves.valid(n), localRaw: n => saves.raw(n), download: n => Cloud.downloadSave(n),
      writeLocal: (n, stand) => saves.replace(n, stand, { keepTime: true }),
    }, { rev: 1 });
    assert.equal(ergebnis.ok, false);
    assert.deepEqual([saves.raw(1), saves.backupRaw(1)], vorher);
  });
  await t.test('Angekündigte Übergröße wird schon bei einer winzigen nachgebildeten Antwort abgewiesen', async () => {
    length = String(32 * 1024 * 1024 + 1);
    payload = alt;
    await assert.rejects(Cloud.downloadSave(1));
    length = undefined;
  });
  assert.ok(fetch.mock.callCount() >= 4);
});

test('Cloud-Datenstrom ohne verlässliche Längenangabe zählt dekodierte Bytes bis zur Grenze', async () => {
  const antwort = (headers = {}) => new Response(new ReadableStream({
    start(controller) {
      controller.enqueue(new Uint8Array([0xc3, 0xbc]));
      controller.enqueue(new Uint8Array([0x21]));
      controller.close();
    },
  }), { headers });
  assert.equal(await Cloud.begrenzteSpielstandAntwort(antwort(), 3).text(), 'ü!');
  for (const kopf of [{}, { 'content-length': '1' }]) {
    await assert.rejects(Cloud.begrenzteSpielstandAntwort(antwort(kopf), 2).text(), RangeError);
  }
});
