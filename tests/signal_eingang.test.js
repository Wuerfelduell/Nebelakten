import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readSignal, openSignal } from '../src/net/Signal.js';
import { createPeer } from '../src/net/config.js';
import { OnlineGuest } from '../src/net/Online.js';

const cand = { candidate: 'candidate:1', sdpMid: '0', sdpMLineIndex: 0, usernameFragment: 'abc' };

test('Ungültige optionale ICE-Einstellungen fallen beim Erstellen auf die eingebauten Server zurück', (t) => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'RTCPeerConnection');
  t.after(() => original ? Object.defineProperty(globalThis, 'RTCPeerConnection', original) : delete globalThis.RTCPeerConnection);
  globalThis.RTCPeerConnection = class {
    constructor(config) {
      if (config.iceServers.some(s => s.urls === '')) throw new DOMException('ICE URL', 'SyntaxError');
      this.config = config;
    }
  };
  const valid = [{ urls: 'stun:localhost' }];
  assert.equal(createPeer(valid).config.iceServers, valid);
  const fallback = createPeer([{ urls: '' }]).config;
  assert.ok(fallback.iceServers.length && fallback.iceServers.every(s => s.urls.startsWith('stun:')));
});

test('Signalisierung übernimmt bekannte Felder alter und neuer Gegenstellen', () => {
  for (const fields of [{ cand }, { cands: [cand] }]) {
    const m = readSignal({ type: 'ice', from: 'gast', to: 'host', ...fields, extra: 7 });
    assert.deepEqual(m, { type: 'ice', from: 'gast', to: 'host', request: undefined, peer: undefined, cands: [cand] });
  }
  for (const m of [
    { type: 'join', from: 'gast' }, { type: 'bye', from: 'gast' }, { type: 'closed', to: '*' },
    { type: 'offer', to: 'gast', sdp: 'v=0' }, { type: 'answer', from: 'gast', sdp: 'v=0' }, { type: 'full', to: 'gast' },
  ]) assert.equal(readSignal(m)?.type, m.type);
});

test('Signalisierung verwirft ungültige Typen und übergroße Felder vor der Verarbeitung', () => {
  for (const m of [
    null, [], {}, { type: 'join', from: {} }, { type: 'anderes', to: 'host' },
    { type: 'offer', to: 'gast', sdp: 'a'.repeat(131073) },
    { type: 'ice', to: 'gast', cands: Array(65).fill(cand) },
    { type: 'ice', to: 'gast', cand: { ...cand, sdpMid: [] } },
    { type: 'ice', to: 'gast', cand: { ...cand, sdpMLineIndex: -1 } },
  ]) assert.equal(readSignal(m), null);
});

test('Der lokale Signaleingang beschränkt Nachrichtenschübe und erholt sich mit der Zeit', async (t) => {
  let endpoint;
  const originalChannel = globalThis.BroadcastChannel;
  globalThis.BroadcastChannel = class {
    constructor() { endpoint = this; }
    close() {}
  };
  t.after(() => { globalThis.BroadcastChannel = originalChannel; });
  const old = Object.getOwnPropertyDescriptor(globalThis, 'location');
  Object.defineProperty(globalThis, 'location', { configurable: true, value: { search: '?netlocal=1' } });
  t.after(() => old ? Object.defineProperty(globalThis, 'location', old) : delete globalThis.location);
  let now = 0;
  t.mock.method(Date, 'now', () => now); // Signal.js misst mit Date.now
  let received = 0;
  const channel = await openSignal('ABCDE', () => received++);
  t.after(() => channel.close());
  const input = { data: { type: 'join', from: 'gast' } };
  const tick = () => new Promise((r) => setImmediate(r)); // der lokale Kanal stellt Nachrichten asynchron zu
  for (let i = 0; i < 50; i++) endpoint.onmessage(input);
  await tick();
  assert.equal(received, 32);
  now += 50;
  endpoint.onmessage(input);
  await tick();
  assert.equal(received, 33);
});

test('Frühe ICE-Kandidaten bleiben begrenzt und werden beim Verbindungswechsel freigegeben', async () => {
  const guest = new OnlineGuest({});
  // Neuer Handshake: Kandidaten tragen die Kennung der Verbindung (peer); die Obergrenze liegt bei 256.
  const m = readSignal({ type: 'ice', to: guest.id, peer: 'p1', cands: Array(64).fill(cand) });
  for (let i = 0; i < 5; i++) await guest.onSignal(m);
  assert.equal(guest.pendingIce.length, 256);
  guest.closePeer();
  assert.equal(guest.pendingIce.length, 0);
});
