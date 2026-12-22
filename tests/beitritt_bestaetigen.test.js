import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OnlineHost, OnlineGuest } from '../src/net/Online.js';
import { readSignal } from '../src/net/Signal.js';

function host(confirmJoin = true) {
  const status = [];
  const h = new OnlineHost({ ui: {}, confirmJoin }, (s) => status.push(s));
  const sent = [], starts = [];
  Object.assign(h, { code: 'ABCDE', status: 'open', guest: null });
  h.sig = { send: (f) => sent.push(f), close() {} };
  h.startPeer = async (id) => { starts.push(id); h.guest = id; };
  h.reopenSignal = () => {};
  return { h, sent, starts, status };
}

test('Fremder Beitritt wartet auf das Ja des Hosts', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { h, sent, starts, status } = host();
  await h.onSignal({ type: 'join', to: 'host', from: 'g1', request: 'r1' });
  await h.onSignal({ type: 'join', to: 'host', from: 'g1', request: 'r1' }); // erneutes Anklopfen
  assert.deepEqual(starts, []);
  assert.equal(h.status, 'ask');
  assert.equal(status.filter((s) => s === 'ask').length, 1);
  assert.ok(sent.every((f) => f.type === 'wait' && f.to === 'g1'));
  await h.onSignal({ type: 'join', to: 'host', from: 'g2', request: 'r2' }); // zweiter Fremder während der Frage
  assert.deepEqual(sent.at(-1), { type: 'full', to: 'g2', request: 'r2' });
  assert.equal(h.acceptJoin(), true);
  assert.deepEqual(starts, ['g1']);
  h.close();
});

test('Nein: Gast hört „voll“, Raum bekommt neuen Code, abgelehnter Gast bleibt draußen', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { h, sent, starts } = host();
  await h.onSignal({ type: 'join', to: 'host', from: 'g1', request: 'r1' });
  assert.equal(h.rejectJoin(), true);
  assert.notEqual(h.code, 'ABCDE');
  assert.equal(h.status, 'open');
  assert.ok(sent.some((f) => f.type === 'full' && f.to === 'g1'));
  await h.onSignal({ type: 'join', to: 'host', from: 'g1', request: 'r9' });
  assert.deepEqual(sent.at(-1), { type: 'full', to: 'g1', request: 'r9' });
  assert.deepEqual(starts, []);
  h.close();
});

test('Frage läuft ab: Anfrage verfällt, Code bleibt', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { h, starts } = host();
  await h.onSignal({ type: 'join', to: 'host', from: 'g1', request: 'r1' });
  t.mock.timers.tick(90000);
  assert.equal(h.status, 'open');
  assert.equal(h.code, 'ABCDE');
  assert.equal(h.asking, null);
  assert.deepEqual(starts, []);
  h.close();
});

test('Angenommener Gast kommt nach Abriss ohne neue Frage zurück; Testtreffpunkt fragt nie', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { h, starts } = host();
  await h.onSignal({ type: 'join', to: 'host', from: 'g1', request: 'r1' });
  h.acceptJoin();
  h.guest = null; h.status = 'left';
  await h.onSignal({ type: 'join', to: 'host', from: 'g1', request: 'r2' });
  assert.deepEqual(starts, ['g1', 'g1']);
  h.close();
  const lokal = host(false);
  await lokal.h.onSignal({ type: 'join', to: 'host', from: 'x', request: 'r' });
  assert.deepEqual(lokal.starts, ['x']);
});

test('Gast: „warten“ und Ablehnung', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
  assert.equal(readSignal({ type: 'wait', to: 'g', request: 'r' }).type, 'wait');
  const status = [];
  const g = new OnlineGuest({ ui: {} }, (s, i) => status.push(i ? `${s}:${i}` : s));
  Object.assign(g, { id: 'g', request: 'r', status: 'joining' });
  g.leave = () => {};
  await g.onSignal({ type: 'wait', to: 'g', request: 'r' });
  assert.equal(g.status, 'waiting');
  t.mock.timers.tick(20000); // die normale 15-s-Frist greift nicht mehr
  assert.equal(g.status, 'waiting');
  await g.onSignal({ type: 'full', to: 'g', request: 'r' });
  assert.equal(status.at(-1), 'full:denied');
});
