import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OnlineHost, OnlineGuest } from '../src/net/Online.js';
import { readSignal } from '../src/net/Signal.js';
import { validRoomCode } from '../src/net/keys.js';

const PROOF = 'ab'.repeat(16);

function boundHost() {
  const h = new OnlineHost({ ui: {} });
  const sent = [], starts = [];
  Object.assign(h, { code: 'ABCDE', status: 'left', guest: null, bound: { id: 'gast1', secret: PROOF } });
  h.sig = { send: (f) => sent.push(f), close() {} };
  h.startPeer = async (id) => { starts.push(id); h.guest = id; };
  h.reopenSignal = () => {};
  return { h, sent, starts };
}

test('Gebundener Raum: Fremde und Gast ohne Nachweis hören „voll“, der Gast mit Nachweis kommt zurück', async () => {
  const { h, sent, starts } = boundHost();
  await h.onSignal({ type: 'join', to: 'host', from: 'fremd', request: 'r1' });
  await h.onSignal({ type: 'join', to: 'host', from: 'gast1', request: 'r2' }); // Kennung allein reicht nicht
  await h.onSignal({ type: 'join', to: 'host', from: 'fremd', request: 'r3', proof: PROOF }); // Nachweis allein auch nicht
  await h.onSignal({ type: 'join', to: 'host', from: 'bestand' }); // alter Gast ohne Kennungen
  assert.deepEqual(starts, []);
  assert.deepEqual(sent.map((f) => f.to), ['fremd', 'gast1', 'fremd', 'bestand']);
  assert.ok(sent.every((f) => f.type === 'full'));
  await h.onSignal({ type: 'join', to: 'host', from: 'gast1', request: 'r4', proof: PROOF });
  assert.deepEqual(starts, ['gast1']);
});

test('Regulär gegangen: neuer Raumcode, alter Treffpunkt meldet „geschlossen“', () => {
  const { h, sent } = boundHost();
  Object.assign(h, { status: 'connected', guest: 'gast1' });
  h.dropPeer = () => {};
  h.dropGuest('leave');
  assert.equal(h.bound, null);
  assert.notEqual(h.code, 'ABCDE');
  assert.ok(validRoomCode(h.code));
  assert.deepEqual(sent.at(-1), { type: 'closed', to: '*' });
  assert.equal(h.status, 'left');
});

test('Abriss: Bindung bleibt für die Wiederverbindung, danach neuer Code', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { h } = boundHost();
  Object.assign(h, { status: 'connected', guest: 'gast1' });
  h.dropPeer = () => {};
  h.dropGuest('lost');
  assert.equal(h.code, 'ABCDE');
  assert.ok(h.bound);
  t.mock.timers.tick(60000 + 15000);
  assert.notEqual(h.code, 'ABCDE');
  assert.equal(h.bound, null);
  h.close();
});

test('Nachweis: Signalprüfung und Gast', () => {
  assert.equal(readSignal({ type: 'join', from: 'g', to: 'host', request: 'r', proof: PROOF }).proof, PROOF);
  assert.equal(readSignal({ type: 'join', from: 'g', to: 'host', request: 'r', proof: 'x<y' }), null);
  assert.equal(readSignal({ type: 'join', from: 'g', to: 'host', request: 'r' }).proof, undefined);
  const g = new OnlineGuest({});
  g.status = 'connected';
  g.onHostMsg({ t: 'rj', s: PROOF });
  assert.equal(g.rejoinProof, PROOF);
});
