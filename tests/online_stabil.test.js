import { test } from 'node:test';
import assert from 'node:assert/strict';
import { iceServers, hasTurn, resetIceCache, relayOnly } from '../src/net/config.js';
import { netErrorText, netEndText, qualityLevel, qualityText } from '../src/net/meldungen.js';
import en from '../src/i18n/en/online_stabil.json' with { type: 'json' };
import enAlt from '../src/i18n/en/online_koop.json' with { type: 'json' };
import { readFileSync } from 'node:fs';

const store = new Map();
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };

test('ICE-Server: Abruf scheitert → nur STUN; Abruf-Adresse liefert TURN dazu', async () => {
  store.clear(); resetIceCache();
  // Eingebaute Abruf-Adresse (Metered) nicht erreichbar → nur STUN, kein Absturz
  const plain = await iceServers(async () => { throw new Error('nicht erreichbar'); });
  assert.ok(plain.length >= 2 && plain.every((s) => /^stun:/.test(s.urls)));
  assert.equal(hasTurn(), true, 'Umleitung ist eingerichtet (TURN_CREDENTIALS_URL)');
  resetIceCache();
  store.set('nebelakten_turn_url', 'https://beispiel.metered.live/api/v1/turn/credentials?apiKey=x');
  let calls = 0;
  const fake = async () => { calls++; return { ok: true, json: async () => [{ urls: 'stun:stun.relay.metered.ca:80' }, { urls: 'turn:global.relay.metered.ca:80', username: 'u', credential: 'p' }] }; };
  const list = await iceServers(fake);
  assert.ok(list.some((s) => s.urls === 'turn:global.relay.metered.ca:80' && s.username === 'u'));
  assert.ok(!list.some((s) => s.urls === 'stun:stun.relay.metered.ca:80')); // nur TURN-Einträge übernehmen
  await iceServers(fake);
  assert.equal(calls, 1, 'Zugänge werden zwischengespeichert');
  assert.equal(hasTurn(), true);
});

test('ICE-Server: Abruf scheitert (offline, Kontingent leer) → weiter ohne Umleitung', async () => {
  store.clear(); resetIceCache();
  store.set('nebelakten_turn_url', 'https://x.example/turn');
  const a = await iceServers(async () => ({ ok: false, status: 403, json: async () => ({}) }));
  assert.ok(a.length >= 2 && a.every((s) => /^stun:/.test(s.urls)));
  const b = await iceServers(async () => { throw new Error('offline'); });
  assert.ok(b.every((s) => /^stun:/.test(s.urls)));
  const c = await iceServers(async () => ({ ok: true, json: async () => ({ iceServers: [{ urls: ['turns:t.example:443?transport=tcp'], username: 'a', credential: 'b' }] }) }));
  assert.ok(c.some((s) => Array.isArray(s.urls) && s.urls[0].startsWith('turns:')));
});

test('ICE-Server: fester Eintrag im Browser und „nur Umleitung“ zum Testen', async () => {
  store.clear(); resetIceCache();
  store.set('nebelakten_turn', JSON.stringify({ urls: 'turn:127.0.0.1:3478', username: 'n', credential: 'a' }));
  assert.ok((await iceServers()).some((s) => s.urls === 'turn:127.0.0.1:3478'));
  assert.equal(relayOnly(), false);
  store.set('nebelakten_relay', '1');
  assert.equal(relayOnly(), true);
});

test('Meldungen: jeder Fehler sagt, was los ist und was hilft', () => {
  assert.match(netErrorText('p2p', false), /anderes Netz/);
  assert.match(netErrorText('p2p', true), /Umleitung/);
  assert.match(netErrorText('timeout', false), /Treffpunkt/);
  assert.match(netErrorText('nortc', false), /WebRTC/);
  assert.match(netErrorText('offline', false), /offline/);
  assert.match(netEndText('host'), /Raum geschlossen/);
  assert.match(netEndText('timeout'), /nicht mehr erreichbar/);
  assert.ok(netEndText('???').length > 10);
});

test('Verbindungsgüte: drei Stufen nach Ping und Verlust', () => {
  assert.equal(qualityLevel({ rtt: 40, loss: 0 }), 'gut');
  assert.equal(qualityLevel({ rtt: 150, loss: 0 }), 'mittel');
  assert.equal(qualityLevel({ rtt: 60, loss: 5 }), 'mittel');
  assert.equal(qualityLevel({ rtt: 300 }), 'schlecht');
  assert.equal(qualityLevel({ rtt: 50, loss: 12 }), 'schlecht');
  assert.deepEqual(qualityText({ rtt: 47.6, relay: true, loss: 4.2 }), { ms: '48 ms', way: 'Umleitung', loss: '4 %' });
  assert.equal(qualityText({ rtt: null }).ms, '… ms');
});

test('Alle neuen Texte haben eine englische Fassung', () => {
  const all = { ...enAlt, ...en };
  const src = ['src/net/meldungen.js', 'src/net/Online.js'].map((f) => readFileSync(f, 'utf8')).join('\n');
  const texts = [...src.matchAll(/tr\('([^']+)'\)/g)].map((m) => m[1]);
  const fromMeldungen = [...readFileSync('src/net/meldungen.js', 'utf8').matchAll(/'([A-ZÄÖÜ][^']{15,})'/g)].map((m) => m[1]);
  for (const t of [...texts, ...fromMeldungen, 'Umleitung', 'direkt', 'Verlust']) assert.ok(all[t], `fehlt im EN-Wörterbuch: ${t}`);
});
