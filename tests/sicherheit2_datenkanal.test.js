import { test } from 'node:test';
import assert from 'node:assert/strict';
import { wireChannel, OnlineGuest, OnlineHost } from '../src/net/Online.js';

function channel(label = 'koop') {
  return { label, ordered: true, readyState: 'open', frames: [],
    send(data) { this.frames.push(data); },
    close() { this.readyState = 'closed'; },
    receive(m) { this.onmessage({ data: JSON.stringify(m) }); } };
}

test('Beide Kanalseiten prüfen Rolle und Felder vor der Sequenzfortschreibung', () => {
  for (const [source, other] of [['gast', { t: 'gast', a: 'optionen' }], ['host', { t: 'k', code: 'KeyW', d: 0 }]]) {
    const dc = channel();
    const seen = [];
    wireChannel(dc, m => seen.push(m), { source });
    dc.receive({ ...other, seq: 10 });
    dc.receive({ t: 'hidden', seq: 9, v: 'ja' });
    dc.receive({ t: 'ping', seq: 8, ts: {} });
    dc.receive({ t: 'unbekannt', seq: 7 });
    dc.receive({ t: 'ping', ts: 3, seq: 1 });
    dc.receive({ t: 'ping', ts: 3, seq: 1 });
    assert.deepEqual(seen, [{ t: 'ping', ts: 3, seq: 1 }], source);
  }
});

test('Texttyp und Größe werden vor JSON.parse geprüft; der nächste einzelne gültige Rahmen kommt an', t => {
  const dc = channel();
  const seen = [];
  wireChannel(dc, m => seen.push(m), { source: 'gast' });
  const parse = t.mock.method(JSON, 'parse');
  dc.onmessage({ data: new ArrayBuffer(16) });
  dc.onmessage({ data: ' '.repeat(4097) });
  assert.equal(parse.mock.callCount(), 0);
  dc.onmessage({ data: '{' });
  dc.receive({ t: 'hidden', v: false, seq: 1 });
  assert.deepEqual(seen, [{ t: 'hidden', v: false, seq: 1 }]);
});

test('Reservierte Feldnamen, sachfremde Listenindizes und ungültige Klickfelder erreichen den Host nicht', () => {
  const dc = channel();
  const seen = [];
  wireChannel(dc, m => seen.push(m), { source: 'gast' });
  for (const key of ['__proto__', 'constructor', 'prototype']) {
    dc.receive({ t: 'ping', ts: 1, seq: 4, [key]: 'unbenutzt' });
    dc.receive({ t: 'c', path: [key], rev: 1, seq: 4 });
  }
  dc.receive({ t: 'c', path: [0], rev: 1, fx: -1, seq: 4 });
  dc.receive({ t: 'v', path: [0], rev: 1, value: 'Text', submit: 2, seq: 4 });
  dc.receive({ t: 'c', path: [0], rev: 1, seq: 1 });
  assert.deepEqual(seen, [{ t: 'c', path: [0], rev: 1, seq: 1 }]);
});

test('Nummerierte Gäste können nicht zu unnummerierten Eingaben wechseln; alter Gast behält sein Format', () => {
  for (const [source, expected] of [['gast', [1]], ['altgast', [undefined]]]) {
    const dc = channel(); const seen = [];
    wireChannel(dc, m => seen.push(m.seq), { source });
    dc.receive({ t: 'k', code: 'PadUp', d: 0 });
    dc.receive({ t: 'k', code: 'KeyW', d: false, seq: 1 });
    assert.deepEqual(seen, expected);
  }
});

test('Gast bindet ausschließlich den ersten verlässlichen Koop-Kanal seines Peers', async t => {
  const prev = globalThis.RTCPeerConnection;
  globalThis.RTCPeerConnection = class {
    async setRemoteDescription() {}
    async setLocalDescription() {}
    async createAnswer() { return { sdp: 'antwort' }; }
    close() {}
  };
  t.after(() => { if (prev) globalThis.RTCPeerConnection = prev; else delete globalThis.RTCPeerConnection; });
  t.mock.method(globalThis, 'fetch', async () => ({ ok: false }));
  const guest = new OnlineGuest({ ui: {} });
  t.after(() => guest.leave());
  guest.request = 'anfrage';
  await guest.onSignal({ type: 'offer', to: guest.id, request: guest.request, peer: 'peer', sdp: 'angebot' });
  for (const other of [channel('anderer'), { ...channel(), ordered: false }, { ...channel(), maxRetransmits: 0 }]) {
    guest.pc.ondatachannel({ channel: other });
    assert.equal(other.readyState, 'closed');
    assert.ok(!guest.dc);
  }
  const first = channel(), second = channel();
  guest.pc.ondatachannel({ channel: first });
  guest.pc.ondatachannel({ channel: second });
  assert.equal(guest.dc, first);
  assert.equal(second.readyState, 'closed');
  assert.equal(second.onmessage, undefined);
});

test('Normale Spiegelung speichert die gesendete Revision; nur das unveränderte Bild gilt', t => {
  const prev = globalThis.MutationObserver;
  globalThis.MutationObserver = class { observe() {} disconnect() {} };
  t.after(() => { if (prev) globalThis.MutationObserver = prev; else delete globalThis.MutationObserver; });
  const root = { innerHTML: '<button>Weiter</button>', className: '' };
  const host = new OnlineHost({ ui: { root } });
  let frame;
  host.pc = {};
  host.status = 'connected';
  host.send = m => { frame = m; return true; };
  host.mirror();
  assert.ok(host.currentUi(frame.rev));
  root.innerHTML = '<button>Zurück</button>';
  assert.ok(!host.currentUi(frame.rev));
});

test('Altgast steuert Spieler 2, persönliche Hostfenster und der Kampfzug von Spieler 1 bleiben gesperrt', () => {
  const ui = { root: { innerHTML: '', className: '' }, modal: null };
  const host = new OnlineHost({ ui });
  host.request = null;
  host.status = 'connected';
  const actions = [];
  host.fire = step => actions.push(step.code);
  function keyIn(modal, code) {
    ui.modal = modal;
    host.lastUi = { rev: 1, scope: host.inputScope(), html: '', cls: '' };
    host.onGuestMsg({ t: 'k', code, d: 1 });
    host.onGuestMsg({ t: 'k', code, d: 0 });
  }
  keyIn(null, 'KeyW');
  assert.deepEqual(actions, ['ArrowUp']);
  for (const modal of ['notizen', 'title', 'testreise', 'pause']) keyIn(modal, 'KeyE');
  ui.combatScene = { phase: 'menu', combat: { duo: true, actor: 1 } };
  keyIn('combat', 'Enter');
  assert.deepEqual(actions, ['ArrowUp']);
  ui.combatScene.combat.actor = 2;
  keyIn('combat', 'Enter');
  assert.deepEqual(actions, ['ArrowUp', 'Enter', 'Enter']);
  ui.modal = null;
  const left = { closest: () => null };
  const right = { closest: () => null };
  ui.root.children = [left, right];
  ui.halves = { 2: { modal: 'notebook', layer: { contains: el => el === right } } };
  assert.equal(host.guestTarget([0]), null);
  assert.equal(host.guestTarget([1]), right);
});

test('Empfangsbudget zählt ungültiges JSON, gibt gehaltene Tasten frei und erholt sich mit der Uhr', () => {
  const dc = channel();
  let time = 0, releases = 0;
  const seen = [];
  wireChannel(dc, m => seen.push(m.seq), { source: 'gast', releaseKeys: () => { releases++; }, clock: () => time });
  for (let i = 0; i < 96; i++) dc.onmessage({ data: '{' });
  dc.receive({ t: 'hidden', v: false, seq: 1 });
  dc.receive({ t: 'hidden', v: false, seq: 2 });
  assert.equal(releases, 1);
  assert.deepEqual(seen, []);
  time += 20;
  dc.receive({ t: 'hidden', v: false, seq: 3 });
  assert.deepEqual(seen, [3]);
});
