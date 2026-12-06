import test from 'node:test';
import assert from 'node:assert/strict';
import { spielbild, videoBudget, RELAY_BITRATE } from '../src/net/Spielbild.js';
import { teileNachricht, leseTeil } from '../src/net/UiTeile.js';
import { wireChannel } from '../src/net/Datenkanal.js';
import { neueTastenflanke } from '../src/net/SchnelleTasten.js';

test('Ein Wegwechsel während der direkten Freigabe setzt das TURN-Limit zuletzt', async () => {
  const ice = new EventTarget();
  let typ = 'host';
  ice.getSelectedCandidatePair = () => ({ local: { type: 'host' }, remote: { type: typ } });
  let freigeben;
  const raten = [];
  const sender = {
    transport: { iceTransport: ice },
    getParameters: () => ({ encodings: [{}] }),
    async setParameters(p) {
      raten.push(p.encodings[0].maxBitrate);
      if (raten.length === 1) await new Promise(resolve => { freigeben = resolve; });
    },
  };
  const budget = videoBudget(sender);
  typ = 'relay';
  ice.dispatchEvent(new Event('selectedcandidatepairchange'));
  freigeben();
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(raten, [4000000, RELAY_BITRATE]);
  budget.stop();
  typ = 'host';
  ice.dispatchEvent(new Event('selectedcandidatepairchange'));
  assert.equal(raten.length, 2);
});

test('Über den ungeordneten Kanal kommen nur gültige Ping- und Pong-Nachrichten an', () => {
  const kanal = {}, empfangen = [];
  wireChannel(kanal, m => empfangen.push(m.t), { source: 'ping' });
  const nachricht = m => kanal.onmessage({ data: JSON.stringify(m) });
  nachricht({ t: 'bye', seq: 1 });
  nachricht({ t: 'ping', ts: 12, seq: 2 });
  nachricht({ t: 'pong', ts: 13, seq: 3 });
  nachricht({ t: 'ping', ts: '13', seq: 4 });
  nachricht({ t: 'pong', ts: 12, seq: 1 });
  assert.deepEqual(empfangen, ['ping', 'pong']);
});

test('Eine schnelle Tastenkopie überholt kein Loslassen und löst jede Flanke nur einmal aus', () => {
  const stand = new Map(), ergebnis = [];
  for (const [nr, schnell] of [[2, true], [1, true], [1, false], [3, true], [2, false], [3, false], [2, true], [4, true], [4, false]]) {
    if (neueTastenflanke(stand, 'KeyD', nr, schnell)) ergebnis.push(nr);
  }
  assert.deepEqual(ergebnis, [1, 2, 3, 4]);
  assert.equal(neueTastenflanke(stand, 'KeyA', 1, true), true);
});

test('Die schnelle Tastenspur lässt ausschließlich nummerierte Tasten mit gültigem Eingabekontext durch', () => {
  const kanal = {}, empfangen = [];
  wireChannel(kanal, m => empfangen.push(m.nr), { source: 'taste' });
  const sende = m => kanal.onmessage({ data: JSON.stringify(m) });
  sende({ t: 'bye', seq: 1 });
  sende({ t: 'k', code: 'KeyD', d: 1, seq: 2, scope: 'welt' });
  sende({ t: 'k', code: 'KeyD', d: 1, seq: 3, nr: -1, scope: 'welt' });
  sende({ t: 'k', code: 'KeyD', d: 1, seq: 4, nr: 1 });
  sende({ t: 'k', code: 'KeyD', d: 1, seq: 5, nr: 1, scope: 'welt' });
  assert.deepEqual(empfangen, [1]);
});

test('Ein Ebenenwechsel rekonstruiert den vollständigen Stand und begrenzt Kopierverweise', () => {
  const alt = '<div>' + '<b>Eintrag</b>'.repeat(200) + '</div>';
  const neu = '<div>' + '<b class="sel">Neu</b>' + '<b>Eintrag</b>'.repeat(198) + '<i>Ende</i></div>';
  const m = teileNachricht(['<p/>', alt], ['<p/>', neu], 12, 11);
  assert.equal(m.i, 1);
  assert.equal(leseTeil(alt, m.teile), neu);
  assert.equal(teileNachricht(['a', alt], ['b', neu], 12, 11), null);
  assert.equal(leseTeil(alt, [[0, 100], [0, 100]]), null);
  assert.equal(leseTeil(alt, [[alt.length, 20]]), null);
});

test('Ein ruhendes Bild behält bei langsamen Renderdurchläufen bis zur nächsten Bewegung seine Auflösung', t => {
  let zeit = 0, pixel = 0, anforderungen = 0, zeichnen;
  t.mock.method(performance, 'now', () => zeit);
  const spur = { requestFrame() { anforderungen++; } };
  const ctx = { drawImage() {}, getImageData() { return { data: Uint32Array.of(pixel) }; } };
  const ziel = { getContext: () => ctx, captureStream: () => ({ getVideoTracks: () => [spur] }) };
  const stufe = { getContext: () => ctx };
  const canvastypen = [ziel, stufe];
  const doc = Object.getOwnPropertyDescriptor(globalThis, 'document');
  Object.defineProperty(globalThis, 'document', { configurable: true, value: { createElement: () => canvastypen.shift() } });
  t.after(() => { if (doc) Object.defineProperty(globalThis, 'document', doc); else delete globalThis.document; });
  const game = {
    canvas: { width: 480, height: 270 },
    events: { on(event, fn) { zeichnen = fn; }, off() {} },
  };
  const bild = spielbild(game);
  for (; zeit < 5000; zeit += 100) zeichnen();
  const imStand = anforderungen;
  zeit += 100;
  zeichnen();
  assert.equal(anforderungen, imStand);
  assert.equal(ziel.width, 960);
  pixel++;
  zeit += 100;
  zeichnen();
  assert.equal(ziel.width, 480);
  assert.equal(anforderungen, imStand + 1);
  bild.stop();
});

test('Übermäßige Video-RTP-Bytes senken Bitrate und Auflösung bei laufendem Kampfvideo', async t => {
  let abfragen;
  t.mock.method(globalThis, 'setInterval', fn => { abfragen = fn; return null; });
  let bytes = 100000, zeit = 1000;
  const zustaende = [];
  const sender = {
    getParameters: () => ({ encodings: [{}] }),
    async setParameters(p) {
      const e = p.encodings[0];
      assert.notEqual(e.active, false);
      assert.equal(e.maxFramerate, 30);
      assert.equal(p.degradationPreference, 'maintain-framerate');
      zustaende.push([e.maxBitrate, e.scaleResolutionDownBy]);
    },
    async getStats() { return [{ type: 'outbound-rtp', kind: 'video', bytesSent: bytes, timestamp: zeit }]; },
  };
  const budget = videoBudget(sender, true);
  await abfragen();
  bytes += 180000;
  zeit += 400;
  await abfragen();
  assert.deepEqual(zustaende, [[RELAY_BITRATE, 2]]);
  bytes += 180000;
  zeit += 400;
  await abfragen();
  assert.deepEqual(zustaende.at(-1), [260000, 2.5]);
  zeit += 400;
  await abfragen();
  assert.ok(zustaende.at(-1)[0] < RELAY_BITRATE);
  for (let i = 0; i < 4; i++) { zeit += 16000; await abfragen(); }
  await abfragen();
  assert.deepEqual(zustaende.at(-1), [RELAY_BITRATE, 2]);
  budget.stop();
});

test('32 Hostbilder pro Sekunde ergeben im TURN-Kampf einen durchgehenden 30-Hz-Takt', t => {
  let jetzt = 0, zeichnen, bilder = 0;
  t.mock.method(performance, 'now', () => jetzt);
  const spur = { requestFrame() { bilder++; } };
  const canvas = {
    getContext: () => ({ drawImage() {} }),
    captureStream: () => ({ getVideoTracks: () => [spur] }),
  };
  const vorher = Object.getOwnPropertyDescriptor(globalThis, 'document');
  Object.defineProperty(globalThis, 'document', { configurable: true, value: { createElement: () => ({ ...canvas }) } });
  t.after(() => { if (vorher) Object.defineProperty(globalThis, 'document', vorher); else delete globalThis.document; });
  const aufnahme = spielbild({
    canvas: { width: 480, height: 270 },
    events: { on(event, fn) { zeichnen = fn; }, off() {} },
  }, {}, () => true);
  aufnahme.netztakt(true);
  for (let frame = 0; frame < 320; frame++) { jetzt = frame * 1000 / 32; zeichnen(); }
  assert.ok(bilder >= 299 && bilder <= 302, `${bilder} Bilder in zehn Sekunden`);
  aufnahme.stop();
});

test('Bewegte Direktwelt und erster Gast-Takt schalten nativ, zwischen Balken bleibt dieselbe Spur', async t => {
  let zeichnen, kampf = false, zeitaufgabe = false, gestoppt = false;
  const kopie = { requestFrame() {} }, nativ = { stop() { gestoppt = true; } };
  const ctx = { drawImage() {}, getImageData: () => ({ data: new Uint8ClampedArray(4) }) };
  const vorher = Object.getOwnPropertyDescriptor(globalThis, 'document');
  Object.defineProperty(globalThis, 'document', { configurable: true, value: {
    createElement: () => ({ getContext: () => ctx, captureStream: () => ({ getVideoTracks: () => [kopie] }) }),
  } });
  t.after(() => { if (vorher) Object.defineProperty(globalThis, 'document', vorher); else delete globalThis.document; });
  const wechsel = [];
  const sender = { track: kopie, async replaceTrack(spur) { this.track = spur; wechsel.push(spur); } };
  const aufnahme = spielbild({
    canvas: { width: 480, height: 270, captureStream: () => ({ getVideoTracks: () => [nativ] }) },
    events: { on(event, fn) { zeichnen = fn; }, off() {} },
  }, {}, () => kampf, () => zeitaufgabe);
  const faktoren = [];
  aufnahme.verbinden(sender, faktor => faktoren.push(faktor));
  aufnahme.netztakt(false);
  zeichnen();
  assert.equal(sender.track, kopie);
  aufnahme.eingabe();
  zeichnen();
  await Promise.resolve();
  assert.equal(sender.track, nativ);
  kampf = true;
  zeichnen();
  await Promise.resolve();
  assert.equal(sender.track, kopie);
  assert.equal(gestoppt, true);
  aufnahme.netztakt(true);
  zeitaufgabe = true;
  zeichnen();
  await Promise.resolve();
  assert.equal(sender.track, nativ);
  zeitaufgabe = false;
  zeichnen();
  await Promise.resolve();
  assert.deepEqual(wechsel, [nativ, kopie, nativ]);
  kampf = false;
  zeichnen();
  await Promise.resolve();
  assert.equal(sender.track, kopie);
  assert.deepEqual(faktoren, [2, 1, 2, 1]);
  aufnahme.stop();
});

test('TURN hält beim Wechsel der Quellgröße dasselbe Ausgabeformat und Bitbudget', async () => {
  const parameter = [];
  const sender = {
    getParameters: () => ({ encodings: [{}] }),
    async setParameters(p) { parameter.push(p.encodings[0]); },
  };
  const budget = videoBudget(sender, true);
  await Promise.resolve();
  await budget.quellfaktor(2); // 480×270 nativ statt zweifacher Kopie
  await budget.quellfaktor(1);
  assert.deepEqual(parameter.map(p => p.scaleResolutionDownBy), [2, 1, 2]);
  assert.ok(parameter.every(p => p.maxBitrate === RELAY_BITRATE && p.maxFramerate === 30));
  budget.stop();
});
