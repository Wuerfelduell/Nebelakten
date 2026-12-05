import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { OnlineGuest, OnlineHost } from '../src/net/Online.js';
import { isOnline, friendStatus, ONLINE_MS } from '../src/core/Freunde.js';
import { openSignal } from '../src/net/Signal.js';
import { makeRoomCode, validRoomCode } from '../src/net/keys.js';

const sql = name => readFileSync(new URL('../docs/supabase/' + name, import.meta.url), 'utf8');
const host = () => new OnlineHost({ ui: {} });

test('Ein etablierter Host verwaltet den aktiven Platz über die direkte Verbindung', async () => {
  const h = host();
  Object.assign(h, { status: 'connected', pc: {}, guest: 'gast', request: 'suche', token: 'sitzung' });
  const calls = [];
  h.dropGuest = () => calls.push('drop');
  h.startPeer = () => calls.push('start');
  const sent = [];
  h.sig = { send: frame => sent.push(frame) };
  await h.onSignal({ type: 'bye', to: 'host', from: 'gast', request: 'suche', peer: 'sitzung' });
  await h.onSignal({ type: 'join', to: 'host', from: 'gast', request: 'neue-suche' });
  await h.onSignal({ type: 'join', to: 'host', from: 'wartend', request: 'suche2' });
  assert.deepEqual(calls, []);
  assert.deepEqual(sent, [{ type: 'full', to: 'wartend', request: 'suche2' }]);
  h.onGuestMsg({ t: 'bye' });
  assert.deepEqual(calls, ['drop']);
});

test('Ältere Gäste können beitreten und einzelne Netzwege melden. Die neuere Sitzung behält ihre Zuordnung', async () => {
  const h = host();
  const answers = [], paths = [], starts = [];
  h.startPeer = async (id, request) => {
    starts.push(id);
    Object.assign(h, { guest: id, request, token: 'sitzung', status: 'connecting', pendingIce: [] });
    h.pc = {
      async setRemoteDescription(sdp) { this.remoteDescription = sdp; answers.push(sdp.sdp); },
      async addIceCandidate(path) { paths.push(path.candidate); },
    };
  };
  const old = { to: 'host', from: 'bestand' };
  const answer = { ...old, type: 'answer', sdp: 'lokale-beschreibung' };
  await h.onSignal({ ...old, type: 'join' });
  await h.onSignal({ ...old, type: 'ice', cand: { candidate: 'lokaler-weg' } });
  await h.onSignal(answer);
  assert.deepEqual(starts, ['bestand']);
  assert.deepEqual(answers, ['lokale-beschreibung']);
  assert.deepEqual(paths, ['lokaler-weg']);
  await h.startPeer('bestand', 'neue-suche');
  await h.onSignal(answer);
  await h.onSignal({ ...answer, request: 'neue-suche' });
  await h.onSignal({ ...answer, request: 'alte-suche', peer: 'sitzung' });
  assert.equal(answers.length, 1);
  await h.onSignal({ ...answer, request: 'neue-suche', peer: 'sitzung' });
  assert.equal(answers.length, 2);
});

test('Räume und interne Sitzungskennungen verwenden Web Crypto und bleiben gültige Protokollzeichenketten', t => {
  const lengths = [];
  t.mock.method(globalThis.crypto, 'getRandomValues', bytes => {
    lengths.push(bytes.byteLength);
    bytes.fill(0x5a);
    return bytes;
  });
  assert.ok(validRoomCode(makeRoomCode()));
  const calls = lengths.length;
  assert.ok(calls > 0);
  const guest = new OnlineGuest({});
  assert.equal(lengths.length, calls + 1);
  assert.ok(lengths.at(-1) >= 16);
  assert.match(guest.id, /^[A-Za-z0-9-]{16,64}$/);
});

test('Ein ferner oder ungültiger Präsenzzeitpunkt belegt keinen Online-Status', () => {
  const now = Date.parse('2026-12-01T10:00:00Z');
  const status = last_seen => ({ status: 'accepted', activity: 'spiel', last_seen });
  for (const value of ['2036-12-01', 'ungueltig']) {
    assert.equal(isOnline(status(value), now), false);
    assert.equal(friendStatus(status(value), now), 'offline');
  }
  assert.ok(isOnline(status(new Date(now - 1000)), now));
  assert.ok(isOnline(status(new Date(now + 1000)), now)); // leicht versetzte Uhren
  assert.equal(isOnline(status(new Date(now - ONLINE_MS)), now), false);
});

test('Migrationen binden Speicherplätze, Freundschaft und Einladungen an die Beteiligten', () => {
  const saves = sql('nebelakten_saves.sql');
  assert.match(saves, /slot between 1 and 3/);
  assert.match(saves, /primary key \(user_id, slot\)/);
  assert.equal((saves.match(/\(select auth.uid\(\)\) = user_id/g) ?? []).length, 5);
  const friends = sql('nebelakten_freunde.sql');
  assert.match(friends, /nebelakten_friends_select[^;]+auth.uid\(\)\) in \(user_a, user_b\)/s);
  assert.match(friends, /nebelakten_invites_insert[^;]+from_user = \(select auth.uid\(\)\)[^;]+nebelakten_is_friend\(to_user\)/s);
  assert.match(friends, /nebelakten_invites_update[^;]+from_user = \(select auth.uid\(\)\)[^;]+nebelakten_is_friend\(to_user\)/s);
  assert.match(friends, /status = 'pending' and requested_by <> me/);
  assert.match(friends, /primary key \(from_user, to_user\)/);
});

test('SQL-Entwurf begrenzt tatsächlich eingefügte Zeilen je Konto und setzt die Präsenzzeit serverseitig', () => {
  const proposal = sql('sicherheit2_vorschlag.sql');
  assert.match(proposal, /after insert on public\.nebelakten_friends/i);
  assert.match(proposal, /after insert on public\.nebelakten_playtest_notes/i);
  assert.match(proposal, /on conflict \(user_id\) do update/i);
  assert.match(proposal, /requested_by = konto and status = 'pending'\s+offset 30/i);
  assert.match(proposal, /where user_id = konto\s+offset 500/i);
  assert.match(proposal, /before update of last_seen on public\.nebelakten_profiles/i);
  assert.match(proposal, /new\.last_seen := statement_timestamp\(\)/i);
});

test('Lokaler Treffpunkt reicht nur vorgesehene Felder samt Sitzungszuordnung weiter', async t => {
  const prior = Object.getOwnPropertyDescriptor(globalThis, 'location');
  Object.defineProperty(globalThis, 'location', { configurable: true, value: new URL('http://localhost/?netlocal=1') });
  t.after(() => prior ? Object.defineProperty(globalThis, 'location', prior) : delete globalThis.location);
  let deliver;
  const broadcast = globalThis.BroadcastChannel;
  globalThis.BroadcastChannel = class {
    set onmessage(fn) { deliver = fn; }
    close() {}
  };
  t.after(() => { globalThis.BroadcastChannel = broadcast; });
  const result = [];
  const connection = await openSignal('ABCDE', v => result.push(v));
  t.after(() => connection.close());
  const header = { type: 'ice', from: 'gast', to: 'host', request: 'suche', peer: 'sitzung' };
  const path = { candidate: 'lokaler-netzweg', sdpMid: '0' };
  deliver({ data: { ...header, cands: [{ ...path, kommentar: 'nur lokal' }], kommentar: 'nur lokal' } });
  deliver({ data: { ...header, cands: [null] } });
  deliver({ data: { ...header, type: 'answer', sdp: [] } });
  deliver({ data: { type: 'join', from: 'alt', to: 'host' } });
  await Promise.resolve();
  assert.equal(result.length, 2);
  assert.equal(result[0].request, 'suche');
  assert.equal(result[0].peer, 'sitzung');
  assert.equal(result[0].cands[0].sdpMid, '0');
  assert.ok(!Object.hasOwn(result[0].cands[0], 'kommentar'));
  assert.ok(!Object.hasOwn(result[0], 'kommentar'));
  assert.equal(result[1].request, undefined);
});

test('Ein Bestands-Gast erreicht über den ausgehandelten Kanal das Lebenszeichen des Hosts', async t => {
  t.mock.method(globalThis, 'fetch', async () => ({ ok: false }));
  const original = Object.getOwnPropertyDescriptor(globalThis, 'RTCPeerConnection');
  const sent = [];
  const dc = { readyState: 'open', send: data => sent.push(JSON.parse(data)), close() {} };
  globalThis.RTCPeerConnection = class {
    createDataChannel() { return dc; }
    createOffer() { return { type: 'offer', sdp: 'lokales-angebot' }; }
    setLocalDescription() {}
    async setRemoteDescription(offer) { this.remoteDescription = offer; }
    close() {}
  };
  t.after(() => original ? Object.defineProperty(globalThis, 'RTCPeerConnection', original) : delete globalThis.RTCPeerConnection);
  const h = new OnlineHost({ game: { canvas: { captureStream: () => ({ getVideoTracks: () => [], getTracks: () => [] }) } }, ui: {} });
  t.after(() => h.dropPeer());
  await h.onSignal({ type: 'join', to: 'host', from: 'altgast' });
  assert.equal(h.offer?.to, 'altgast');
  await h.onSignal({ type: 'answer', to: 'host', from: 'altgast', sdp: 'lokale-antwort' });
  assert.equal(h.pc.remoteDescription.sdp, 'lokale-antwort');
  h.status = 'connected';
  dc.onmessage({ data: JSON.stringify({ t: 'ping', ts: 12 }) });
  assert.equal(sent.at(-1)?.t, 'pong');
  assert.equal(sent.at(-1)?.ts, 12);
});

test('Der Gast wertet „Raum voll“ nur bei offener Platzsuche aus', async () => {
  const g = new OnlineGuest({ ui: {} });
  g.request = 'suche';
  const full = { type: 'full', to: g.id, request: g.request };
  let exits = 0;
  g.leave = () => { exits++; };
  for (const status of ['connecting', 'rejoining', 'connected']) {
    g.status = status;
    g.peerToken = 'angenommenes-angebot';
    await g.onSignal(full);
    assert.equal(g.status, status);
    assert.equal(exits, 0);
  }
  g.status = 'joining';
  g.peerToken = null;
  await g.onSignal(full);
  assert.equal(g.status, 'full');
  assert.equal(exits, 1);
});

test('Nachgereichte Netzwege gehören nur kurz nach dem Aufbau zur aktuellen Host-Verbindung', async () => {
  const h = host();
  const routes = [];
  h.pc = { remoteDescription: {}, async addIceCandidate(path) { routes.push(path.candidate); } };
  Object.assign(h, { status: 'connected', guest: 'gast', request: 'suche', token: 'sitzung', connectedAt: performance.now() });
  const ice = { type: 'ice', from: 'gast', to: 'host', request: 'suche', peer: 'sitzung', cand: { candidate: 'nachgereichter-weg' } };
  await h.onSignal({ ...ice, peer: 'alte-sitzung' });
  assert.equal(routes.length, 0);
  await h.onSignal(ice);
  assert.deepEqual(routes, ['nachgereichter-weg']);
  h.connectedAt = performance.now() - 60000;
  await h.onSignal(ice);
  assert.equal(routes.length, 1);
});
