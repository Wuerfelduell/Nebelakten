import { test, beforeEach, afterEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { OnlineHost, OnlineGuest, wireChannel } from '../src/net/Online.js';
import { mountGuestPad } from '../src/net/GuestPad.js';
import { openSignal } from '../src/net/Signal.js';
import { resetIceCache } from '../src/net/config.js';
import { GameState } from '../src/core/GameState.js';
import { loadContent } from './helpers.js';

const flush = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); };
const deferred = () => { let resolve; const promise = new Promise((r) => { resolve = r; }); return { promise, resolve }; };
class Channel {
  label = 'koop';
  ordered = true;
  readyState = 'open';
  frames = [];
  send(data) { this.frames.push(data); }
  receive(data) { this.onmessage?.({ data: typeof data === 'string' ? data : JSON.stringify(data) }); }
  close() { this.readyState = 'closed'; this.onclose?.(); }
}
class Peer {
  static all = [];
  constructor() { Peer.all.push(this); this.connectionState = 'new'; this.ice = []; this.dc = new Channel(); }
  addTrack() { return { getParameters: () => ({}), setParameters: async () => {} }; }
  createDataChannel() { return this.dc; }
  async createOffer() { return { type: 'offer', sdp: 'offer' }; }
  async createAnswer() { return { type: 'answer', sdp: 'answer' }; }
  async setLocalDescription(d) { this.localDescription = d; }
  async setRemoteDescription(d) { this.remoteDescription = d; }
  async addIceCandidate(c) { assert.ok(this.remoteDescription, 'ICE erst nach SDP'); this.ice.push(c); }
  async getStats() { return new Map(); }
  close() { this.connectionState = 'closed'; this.onconnectionstatechange?.(); }
}
class Broadcast {
  static all = [];
  constructor(name) { this.name = name; this.closed = false; this.frames = []; Broadcast.all.push(this); }
  postMessage(data) { this.frames.push(data); }
  close() { this.closed = true; }
}
let globals;
beforeEach(() => {
  globals = Object.fromEntries(['window', 'document', 'location', 'KeyboardEvent', 'MouseEvent', 'RTCPeerConnection', 'BroadcastChannel', 'MutationObserver'].map((k) => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
  globalThis.window = new EventTarget();
  globalThis.document = Object.assign(new EventTarget(), { hidden: false });
  globalThis.location = { search: '?netlocal=1', reload() {} };
  globalThis.KeyboardEvent = class extends Event { constructor(type, opts) { super(type); Object.assign(this, { code: opts.code, key: opts.key }); } };
  globalThis.MouseEvent = class extends Event {};
  globalThis.RTCPeerConnection = Peer;
  globalThis.BroadcastChannel = Broadcast;
  globalThis.MutationObserver = class { observe() {} disconnect() {} };
  Peer.all = []; Broadcast.all = [];
  mock.method(globalThis, 'fetch', async () => ({ ok: false }));
  mock.timers.enable({ apis: ['setTimeout', 'setInterval', 'Date'] });
  resetIceCache();
});
afterEach(() => {
  mock.restoreAll(); mock.timers.reset();
  for (const [k, d] of Object.entries(globals)) { if (d) Object.defineProperty(globalThis, k, d); else delete globalThis[k]; }
});
function host(state = { hasP2: () => true }) {
  const track = { stopped: false, stop() { this.stopped = true; } };
  const statuses = [];
  const ui = { root: { innerHTML: '<button>Aktion</button>', className: '' }, onlineP2: false,
    togglePlayer2() { state.addP2(); }, close() { this.modal = null; } };
  const h = new OnlineHost({ ui, state, game: { canvas: { captureStream: () => ({ getVideoTracks: () => [track], getTracks: () => [track] }) } } }, (s, info) => statuses.push([s, info]));
  h.sig = { frames: [], send(m) { this.frames.push(m); }, close() {}, alive: () => true };
  h.statuses = statuses; h.track = track;
  return h;
}
function guest() {
  const g = new OnlineGuest({ ui: { root: {} } });
  g.request = 'request'; g.code = 'ABCDE';
  g.enterView = () => { g.inView = true; };
  g.showBox = (kind, reason) => { g.box = [kind, reason]; };
  g.showBanner = () => {};
  g.showQuality = () => {};
  g.unbindInput = () => {};
  return g;
}
async function connectHost(h, request = 'request') {
  await h.startPeer('guest', request);
  h.pc.connectionState = 'connected';
  await h.dc.onopen();
  return h.pc;
}
const offer = (g, peer = 'peer') => ({ type: 'offer', to: g.id, request: g.request, peer, sdp: 'offer' });

test('Datenkanal: doppelte/verspätete Pakete, null und ungültige Fragmente bleiben wirkungslos', () => {
  const dc = new Channel(); const got = [];
  wireChannel(dc, (m) => got.push(m), { source: 'gast' });
  for (const m of [null, [], '{', { t: 'part', id: 'x', n: 1e9, i: 0, s: 'x' }, { t: 'part', id: 'x', n: 2, i: -1, s: 'x' }]) dc.receive(m);
  dc.receive({ t: 'k', seq: 2, code: 'KeyE', d: 0 });
  dc.receive({ t: 'k', seq: 2, code: 'KeyE', d: 0 });
  dc.receive({ t: 'k', seq: 1, code: 'KeyE', d: 0 });
  assert.equal(got.length, 1);
});

test('Datenkanal: große Oberfläche wird trotz doppelter Fragmente genau einmal zugestellt; Sendefehler wirft nicht', () => {
  const dc = new Channel(); const received = [];
  const send = wireChannel(dc, (m) => received.push(m));
  const html = '…ä'.repeat(65000);
  assert.equal(send({ t: 'ui', html, cls: '', rev: 1, scope: 'welt' }), true);
  const frames = [...dc.frames];
  assert.ok(frames.every((f) => Buffer.byteLength(f, 'utf8') < 65536), 'Umlaute und Sonderzeichen passen in SCTP-Pakete');
  for (const f of [...frames, ...frames]) dc.receive(f);
  assert.equal(received.length, 1); assert.equal(received[0].html, html);
  dc.send = () => { throw new Error('Verbindung weg'); };
  assert.equal(send({ t: 'ping' }), false);
  dc.readyState = 'closed'; assert.equal(send({ t: 'bye' }), false);
});

test('Gastabbruch in Welt und Kampf: Tasten frei, Host übernimmt, Figur und laufender Kampf bleiben erhalten', async () => {
  for (const combat of [null, { phase: 'menu', combat: { duo: true, actor: 2, round: 1 } }]) {
    const h = host(); h.ctx.ui.combatScene = combat; h.ctx.ui.modal = combat ? 'combat' : null;
    await connectHost(h);
    h.fire({ type: 'keydown', code: 'ArrowRight', key: 'ArrowRight', keyCode: 39 });
    const pc = h.pc;
    assert.doesNotThrow(() => h.dropGuest()); // synchrones onclose darf nicht rekursiv abbrechen
    assert.equal(h.ctx.ui.onlineP2, false); assert.equal(h.held.size, 0);
    assert.equal(h.ctx.ui.combatScene, combat); assert.equal(h.ctx.state.hasP2(), true);
    assert.equal(h.status, 'left'); assert.equal(h.info, 'lost');
    assert.equal(pc.connectionState, 'closed'); assert.equal(h.track.stopped, true);
  }
});

test('Fehlende Lebenszeichen lösen Host auch ohne WebRTC-Fehler und ohne Signalkanal aus der Gastpause', async () => {
  const h = host(); await connectHost(h);
  h.sig = null; h.ctx.ui.modal = 'pause'; h.ctx.ui.pauseGast = true;
  h.lastSeen = performance.now() - 8000;
  await h.tick();
  assert.equal(h.status, 'left'); assert.equal(h.ctx.ui.modal, null); assert.equal(h.ctx.ui.onlineP2, false);
});

test('Doppelte und alte Anfragen, Antworten, ICE und Kanalereignisse ersetzen keine neue Verbindung', async () => {
  const h = host(); const old = await connectHost(h, 'old');
  const staleMessage = old.dc.onmessage; const staleOpen = old.dc.onopen;
  await h.onSignal({ type: 'join', from: 'guest', request: 'old' });
  assert.equal(h.pc, old);
  const current = await connectHost(h, 'new');
  await h.onSignal({ type: 'join', from: 'guest', request: 'old' });
  await h.onSignal({ type: 'answer', from: 'guest', request: 'old', peer: 'old', sdp: 'stale' });
  await h.onSignal({ type: 'ice', from: 'guest', request: 'new', peer: 'old', cands: [{}] });
  staleMessage({ data: JSON.stringify({ t: 'bye', seq: 1 }) }); await staleOpen();
  assert.equal(h.pc, current); assert.equal(h.status, 'connected'); assert.equal(current.ice.length, 0);
  h.close();
});

test('Host puffert ICE bis zur Antwort, ignoriert doppelte Antwort und reserviert den Platz beim Aufbau', async () => {
  const h = host(); await h.startPeer('guest', 'request');
  await h.onSignal({ type: 'join', from: 'other', request: 'other' });
  assert.equal(h.sig.frames.at(-1).type, 'full');
  const base = { from: 'guest', request: h.request, peer: h.token };
  await h.onSignal({ ...base, type: 'ice', cands: [{ candidate: 'early' }] });
  assert.equal(h.pc.ice.length, 0);
  await h.onSignal({ ...base, type: 'answer', sdp: 'first' });
  await h.onSignal({ ...base, type: 'answer', sdp: 'duplicate' });
  assert.deepEqual(h.pc.ice, [{ candidate: 'early' }]); assert.equal(h.pc.remoteDescription.sdp, 'first');
  h.close();
});

test('Host: spätes setParameters nach Abbruch aktiviert Spieler 2 nicht erneut', async () => {
  const h = host(); await h.startPeer('guest', 'request');
  const pending = deferred(); h.sender.setParameters = () => pending.promise;
  const connected = h.onConnected(h.pc);
  h.dropGuest(); pending.resolve(); await connected;
  assert.equal(h.ctx.ui.onlineP2, false); assert.notEqual(h.status, 'connected');
});

test('Host: fehlgeschlagener oder hängender Aufbau wird freigegeben', async () => {
  const h = host();
  const original = Peer.prototype.createOffer;
  Peer.prototype.createOffer = async () => { throw new Error('offline'); };
  try { await h.startPeer('guest', 'broken'); } finally { Peer.prototype.createOffer = original; }
  assert.equal(h.pc, null); assert.equal(h.status, 'error'); assert.equal(h.guest, null);
  await h.startPeer('guest', 'retry'); mock.timers.tick(25001);
  assert.equal(h.pc, null); assert.equal(h.guest, null); h.close();
});

test('Host repariert verlorenen Treffpunkt automatisch; Schließen verhindert spätes Wiederöffnen', async () => {
  const h = host(); await h.open();
  const first = Broadcast.all.at(-1); h.sig.close();
  mock.timers.tick(5000); await flush();
  assert.notEqual(Broadcast.all.at(-1), first); assert.equal(h.sig.alive(), true);
  h.sig.close(); const pending = h.reopenSignal(); h.close(); await pending;
  assert.equal(h.sig, null); assert.equal(h.status, 'closed'); assert.equal(Broadcast.all.at(-1).closed, true);
});

test('Gast: Absage während Signalisierung oder ICE-Aufbau verhindert spätes Wiederbeleben', async () => {
  const g = guest(); const joining = g.join('ABCDE'); g.leave(); await joining;
  assert.equal(g.sig, null); assert.equal(Broadcast.all.at(-1).closed, true);
  g.cancelled = false;
  const pending = deferred(); mock.method(globalThis, 'fetch', () => pending.promise);
  const building = g.onSignal(offer(g)); g.leave(); pending.resolve({ ok: false }); await building;
  assert.equal(g.pc, null); assert.equal(Peer.all.length, 0);
});

test('Gast: spätes SDP/ICE/bye einer alten Verbindung beeinflusst den neuen Versuch nicht', async () => {
  const g = guest(); const sig = { frames: [], send(m) { this.frames.push(m); }, close() {} }; g.sig = sig;
  await g.onSignal({ type: 'ice', to: g.id, request: g.request, peer: 'peer', cands: [{ candidate: 'early' }] });
  await g.onSignal(offer(g));
  const old = g.pc; assert.equal(old.ice.length, 1);
  old.ondatachannel({ channel: old.dc }); const staleMessage = old.dc.onmessage;
  g.closePeer(); g.request = 'new';
  await g.onSignal(offer(g, 'newPeer')); const current = g.pc;
  staleMessage({ data: JSON.stringify({ t: 'bye', seq: 1 }) });
  await g.onSignal({ type: 'full', to: g.id, request: 'request' });
  assert.equal(g.pc, current); assert.notEqual(g.status, 'ended');
  g.leave();
});

test('Gast: Abbruch während Antworterstellung schickt keine alte Antwort in neue Signalisierung', async () => {
  const g = guest(); const pending = deferred();
  const original = Peer.prototype.createAnswer; Peer.prototype.createAnswer = () => pending.promise;
  const sig = { frames: [], send(m) { this.frames.push(m); }, close() {} }; g.sig = sig;
  try {
    const building = g.onSignal(offer(g)); await flush(); g.leave();
    pending.resolve({ type: 'answer', sdp: 'late' }); await building;
    assert.equal(sig.frames.filter((m) => m.type === 'answer').length, 0);
  } finally { Peer.prototype.createAnswer = original; }
});

test('Gast reconnectet mit Hinweis, übernimmt neuen Kanal und verwirft dessen alte Eingaben', async () => {
  const g = guest(); await g.onSignal(offer(g));
  g.pc.ondatachannel({ channel: g.pc.dc }); g.dc.onopen();
  const old = g.pc; const send = g.send;
  old.connectionState = 'failed'; old.onconnectionstatechange();
  assert.equal(g.status, 'rejoining'); assert.equal(g.box[0], 'rejoin'); assert.equal(send({ t: 'k', code: 'KeyE', d: 1 }), false);
  mock.timers.tick(0); await flush();
  assert.equal(g.sig.alive(), true);
  await g.onSignal(offer(g, 'retry')); g.pc.ondatachannel({ channel: g.pc.dc }); g.dc.onopen();
  assert.equal(g.status, 'connected'); assert.equal(g.rejoinDeadline, null); assert.equal(g.sig, null);
  g.leave();
});

test('Gast: Host-Abbruch endet nach Frist auch nach einer Hintergrundmeldung; absichtliches Ende startet keinen Retry', async () => {
  const g = guest(); g.inView = true; g.status = 'connected'; g.pc = new Peer(); g.hostHidden = true;
  g.lastSeen = performance.now() - 61000;
  await g.tick(); assert.equal(g.status, 'rejoining');
  mock.timers.tick(60001); await flush();
  assert.equal(g.status, 'ended'); assert.equal(g.endReason, 'timeout'); assert.equal(g.pc, null);
  const other = guest(); other.inView = true; other.status = 'connected'; other.pc = new Peer();
  other.onHostMsg({ t: 'bye' });
  assert.equal(other.status, 'ended'); assert.equal(other.endReason, 'host');
  mock.timers.tick(5000); await flush(); assert.equal(other.pc, null);
});

test('Host-Ende während Rejoin und freiwilliger Gast-Austritt räumen beide Seiten auf', async () => {
  const g = guest(); g.inView = true; g.status = 'rejoining';
  await g.onSignal({ type: 'closed', to: '*' });
  assert.equal(g.endReason, 'host'); assert.equal(g.cancelled, true);
  const h = host(); await connectHost(h);
  h.onGuestMsg({ t: 'bye' }); assert.equal(h.info, 'leave'); assert.equal(h.ctx.ui.onlineP2, false);
  h.close();
});

test('Gast-Klick auf einen Knopf, der beim Host weiter unten liegt: Host scrollt hin, verdeckte Knöpfe bleiben gesperrt', () => {
  // Koop-Prüfung 22.12.: Der Gast scrollt seine Kopie selbst (Ritual im Pfad-Tab); beim Host lag der Knopf unter dem Rand.
  const h = host(); let clicks = 0, top = 1800, deckel = false;
  const button = {
    closest: selector => selector.includes('.prompt2') ? button : null,
    getBoundingClientRect: () => ({ left: 0, top, width: 10, height: 10 }),
    scrollIntoView: () => { top = 300; },
    ownerDocument: { elementFromPoint: (x, y) => (y < 720 && !deckel ? button : null) },
    contains: el => el === button, dispatchEvent: () => clicks++,
  };
  h.ctx.ui.root.children = [button]; h.lastUi = { html: h.ctx.ui.root.innerHTML, cls: '', rev: 1 };
  h.guestClick({ path: [0], rev: 1 });
  assert.equal(clicks, 1);
  assert.equal(top, 300);
  top = 1800; deckel = true;
  h.guestClick({ path: [0], rev: 1 });
  assert.equal(clicks, 1, 'verdeckt: kein Klick');
});

test('Veraltete Menüklicks und Kampftasten lösen keine andere Aktion aus; keyup funktioniert nach Kontextwechsel', () => {
  const h = host(); let clicks = 0;
  const button = {
    closest: selector => selector.includes('.prompt2') ? button : null,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 10, height: 10 }),
    ownerDocument: { elementFromPoint: () => button },
    contains: el => el === button, dispatchEvent: () => clicks++,
  };
  h.ctx.ui.root.children = [button]; h.lastUi = { html: h.ctx.ui.root.innerHTML, cls: '', rev: 1 };
  h.guestClick({ path: [0], rev: 1 }); assert.equal(clicks, 1);
  h.ctx.ui.root.innerHTML = '<button>Andere Aktion</button>';
  h.guestClick({ path: [0], rev: 1 }); assert.equal(clicks, 1);
  const world = h.inputScope(); h.guestKey('KeyD', true, 'd', world); assert.ok(h.held.has('ArrowRight'));
  h.ctx.ui.modal = 'combat'; h.ctx.ui.combatScene = { phase: 'menu', combat: { duo: true, actor: 2, round: 1 } };
  h.guestKey('KeyD', false, 'd', world); assert.equal(h.held.size, 0);
  let fires = 0; h.fire = () => fires++;
  const turn = h.inputScope(); h.ctx.ui.combatScene.combat.round++;
  h.guestKey('Digit1', true, '1', turn); assert.equal(fires, 0);
  h.guestKey('Digit1', true, '1', h.inputScope()); assert.equal(fires, 2);
});

test('Lokale Signalisierung ignoriert zugestellte Nachrichten nach close', async () => {
  let calls = 0; const sig = await openSignal('ABCDE', () => calls++);
  const bc = Broadcast.all.at(-1); const delayed = bc.onmessage;
  delayed({ data: {} }); sig.close(); await flush(); delayed({ data: {} }); await flush();
  assert.equal(calls, 0); assert.equal(sig.alive(), false); sig.send({}); assert.equal(bc.frames.length, 0);
});

test('Speichern beim Host erhält beide Inventare, Pfade und Fortschritt über Abbruch, Laden und Wiederbeitritt', async () => {
  const content = loadContent(); const state = new GameState(content); state.addP2();
  const item = Object.keys(content.items)[0];
  state.inventory[item] = 3; state.p2.inventory[item] = 7;
  state.p2.pathway = { id: 'laterne', seq: 9, digestion: 23 };
  state.flags.add('koop_speichertest');
  const h = host(state); await connectHost(h);
  const before = JSON.parse(JSON.stringify(state.serialize(null)));
  h.dropGuest(); const after = JSON.parse(JSON.stringify(state.serialize(null)));
  assert.deepEqual(after, before);
  const loaded = new GameState(content); assert.equal(loaded.load(after), true);
  assert.equal(loaded.inventory[item], 3); assert.equal(loaded.p2.inventory[item], 7);
  assert.equal(loaded.p2.pathway.digestion, 23); assert.ok(loaded.flags.has('koop_speichertest'));
  h.ctx.state = loaded; await connectHost(h, 'retry');
  assert.equal(loaded.p2.inventory[item], 7); h.close();
});

test('Direktes Speichern, auch bei visibilitychange: Gast schreibt keinen eigenen Weltstand', () => {
  const source = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  const fn = source.slice(source.indexOf('function writeSave()'), source.indexOf('/**', source.indexOf('function writeSave()')));
  let writes = 0;
  const context = { started: true, ui: { netGuest: true }, game: { scene: { getScene: () => null } }, state: { serialize: () => ({ p2: { inventory: { test: 7 } } }) }, slot: 1,
    saves: { write: () => { writes++; return true; } }, setSaveOk() {}, maybeThumb() {}, fensterOffen: () => false,
    speichereWeltstand: (saves, slot, state) => saves.write(slot, state.serialize(null)) };
  vm.createContext(context); vm.runInContext(fn, context);
  assert.equal(context.writeSave(), false); assert.equal(writes, 0);
  context.ui.netGuest = false; assert.equal(context.writeSave(), true); assert.equal(writes, 1);
});

test('Touch-Gast: blur, verlorener Finger und Wiederverbinden lassen Stick und Aktionsknöpfe los', () => {
  class Element extends EventTarget {
    style = {}; classList = { add() {}, remove() {} };
    remove() {}
    getBoundingClientRect() { return { left: 0, top: 0, width: 100 }; }
  }
  const root = new Element(); const stick = new Element(); const knob = new Element();
  const button = Object.assign(new Element(), { dataset: { code: 'KeyE' } });
  const menu = new Element(); const leave = new Element();
  root.querySelector = (s) => ({ '.np-stick': stick, '.np-knob': knob, '.np-menu': menu, '.np-leave': leave }[s] ?? null);
  root.querySelectorAll = () => [button]; document.createElement = () => root;
  const sent = []; const unmount = mountGuestPad({ appendChild() {} }, (c, d) => sent.push([c, d]), () => {});
  const pointer = (type) => Object.assign(new Event(type), { pointerId: 1, clientX: 100, clientY: 50 });
  stick.dispatchEvent(pointer('pointerdown')); button.dispatchEvent(pointer('pointerdown'));
  window.dispatchEvent(new Event('blur'));
  assert.deepEqual(sent, [['KeyD', true], ['KeyE', true], ['KeyD', false], ['KeyE', false]]);
  stick.dispatchEvent(pointer('pointerdown')); stick.dispatchEvent(pointer('lostpointercapture'));
  assert.deepEqual(sent.slice(-2), [['KeyD', true], ['KeyD', false]]);
  button.dispatchEvent(pointer('pointerdown')); unmount.reset();
  assert.deepEqual(sent.slice(-2), [['KeyE', true], ['KeyE', false]]);
  unmount(); const n = sent.length; window.dispatchEvent(new Event('blur')); assert.equal(sent.length, n);
});

test('Supabase-Signalisierung: fehlgeschlagenes Abonnieren räumt auf; Sendefehler und späte Nachrichten sind harmlos', async () => {
  let subscribe; let receive; let removed = 0; let disconnects = 0; let calls = 0;
  const channel = { state: 'joined', on(_, __, cb) { receive = cb; }, subscribe(cb) { subscribe = cb; }, send: async () => { throw new Error('offline'); } };
  const sb = { channel: () => channel, removeChannel: async () => { removed++; }, realtime: { disconnect() { disconnects++; } } };
  let source = readFileSync(new URL('../src/net/Signal.js', import.meta.url), 'utf8');
  source = source.replace(/^import .*;$/m, "const SUPABASE_URL = '', SUPABASE_KEY = '', CHANNEL_PREFIX = 'test';")
    .replace("await import('@supabase/supabase-js')", '({ createClient: () => fakeSb })').replaceAll('export ', '');
  const context = { fakeSb: sb, URLSearchParams, setTimeout, clearTimeout }; vm.createContext(context); vm.runInContext(source, context);
  const failed = context.openSignal('ABCDE', () => calls++); subscribe('CHANNEL_ERROR');
  await assert.rejects(failed, /CHANNEL_ERROR/); assert.equal(removed, 1); assert.equal(disconnects, 1);
  receive({ payload: {} }); await flush(); assert.equal(calls, 0);
  const opening = context.openSignal('ABCDE', () => calls++); subscribe('SUBSCRIBED'); const sig = await opening;
  await assert.doesNotReject(sig.send({})); sig.close(); sig.close();
  receive({ payload: {} }); await flush(); assert.equal(calls, 0); assert.equal(removed, 2);
});

test('Cloud-Speichern hält bei langsamen oder fehlgeschlagenen Uploads die Reihenfolge je Platz ein', async () => {
  const requests = []; const first = deferred();
  const sb = { from: () => ({ upsert(row) { requests.push(row); return requests.length === 1 ? first.promise : Promise.resolve({ error: null }); } }) };
  let source = readFileSync(new URL('../src/net/Cloud.js', import.meta.url), 'utf8');
  source = source.replace(/^import .*;$/gm, '').replaceAll('export ', '')
    .replace('let clientPromise = null;', 'let clientPromise = Promise.resolve(sb);').replace('let user = null;', "let user = { id: 'host' };");
  const context = { sb, localStorage: { getItem: () => 'device' } }; vm.createContext(context); vm.runInContext(source, context);
  const old = context.uploadSave(1, { savedAt: 1, p2: { inventory: { item: 2 } } });
  const failure = assert.rejects(old, /offline/);
  const newest = context.uploadSave(1, { savedAt: 2, p2: { inventory: { item: 3 } } });
  await flush(); assert.equal(requests.length, 1);
  first.resolve({ error: new Error('offline') }); await failure; await newest;
  assert.equal(requests.length, 2); assert.equal(requests[1].payload.p2.inventory.item, 3);
  assert.equal(requests[1].user_id, 'host');
  vm.runInContext('user = null', context);
  assert.equal(await context.downloadSave(1), null);
});
