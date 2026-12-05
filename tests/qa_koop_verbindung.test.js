import assert from 'node:assert/strict';
import { test } from 'node:test';
import { OnlineGuest, OnlineHost } from '../src/net/Online.js';

class TestPeer {
  createDataChannel() { return { close() {} }; }
  createOffer() { return { sdp: 'angebot' }; }
  createAnswer() { return { sdp: 'antwort' }; }
  setLocalDescription() {}
  setRemoteDescription() {}
  close() {}
}

function mockRtc(t) {
  t.mock.method(globalThis, 'fetch', async () => ({ ok: false }));
  const old = globalThis.RTCPeerConnection;
  globalThis.RTCPeerConnection = TestPeer;
  t.after(() => { if (old) globalThis.RTCPeerConnection = old; else delete globalThis.RTCPeerConnection; });
}

test('Verspätetes Öffnen und Abschied eines alten Datenkanals erreichen die neue Gastverbindung nicht', async (t) => {
  mockRtc(t);
  const gast = new OnlineGuest({ ui: {} });
  t.after(() => gast.leave());
  async function angebot(id) {
    gast.request = id;
    await gast.onSignal({ type: 'offer', to: gast.id, request: id, peer: id, sdp: 'angebot' });
    const kanal = { label: 'koop', ordered: true, close() {} };
    gast.pc.ondatachannel({ channel: kanal });
    return kanal;
  }
  const alt = await angebot('erstes');
  gast.closePeer();
  const neu = await angebot('zweites');
  let geoeffnet = 0;
  gast.onConnected = () => { geoeffnet++; };
  alt.onopen();
  assert.equal(geoeffnet, 0);
  neu.onopen();
  assert.equal(geoeffnet, 1);
  gast.status = 'connected';
  alt.onmessage({ data: JSON.stringify({ t: 'bye', seq: 1 }) });
  assert.equal(gast.status, 'connected');
  assert.equal(gast.dc, neu);
});

test('Nach einem Ausfall darf der Gast neu anklopfen, bei laufender Verbindung bleibt sein Platz erhalten', async (t) => {
  mockRtc(t);
  const stream = { getVideoTracks: () => [], getTracks: () => [] };
  const host = new OnlineHost({ game: { canvas: { captureStream: () => stream } }, ui: {} });
  t.after(() => host.dropPeer());
  host.sig = { send() {} };
  const join = async (request) => {
    await host.onSignal({ type: 'join', from: 'p2', to: 'host', request });
    // Die ältere Fassung startet startPeer im Hintergrund.
    await new Promise(setImmediate);
  };
  await join('eins');
  const alt = host.pc;
  assert.ok(alt);
  host.status = 'connected';
  await join('eins');
  assert.equal(host.pc, alt);
  await join('zwei');
  assert.equal(host.pc, alt);
  host.lastSeen = performance.now() - 8000;
  await host.tick();
  assert.equal(host.pc, null);
  await join('zwei');
  const neu = host.pc;
  assert.ok(neu);
  assert.notEqual(neu, alt);
  host.status = 'connected';
  await join('eins');
  assert.equal(host.pc, neu);
});
