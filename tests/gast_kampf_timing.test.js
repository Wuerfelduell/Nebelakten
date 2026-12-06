import { test } from 'node:test';
import assert from 'node:assert/strict';
import { wireChannel } from '../src/net/Datenkanal.js';
import { leseTeil, spiegelNachricht } from '../src/net/UiTeile.js';
import { beendeGastTiming, beginneGastTiming, empfangBisAnzeige, GastLatenzmessung, gastKampfTiming, gastTastenAktion, gastTastenAusgleich, HostBildlaufzeit } from '../src/net/gastKampfTiming.js';

test('Aufnahme bis Anzeige plus schneller halber Ping, einzelne Ausreißer fallen heraus', () => {
  const m = new GastLatenzmessung();
  for (const ms of [74, 84, 84, 84, 84, 84, 84, 94, 104, 1700]) {
    m.bild({ expectedDisplayTime: 3000, captureTime: 3000 - ms });
  }
  m.ping(46, 2900);
  assert.deepEqual(m.stand(3001, 200, 300), { ausgleich: 107, zuschlag: 10 });
  assert.equal(m.stand(15000, 50, null), null);
});

test('Empfangszeit ohne Aufnahme und RTP-Rückfall zählen Hin- und Rückweg je einmal', () => {
  const m = new GastLatenzmessung();
  m.bild({ expectedDisplayTime: 100, receiveTime: 70, captureTime: 140 });
  assert.deepEqual(m.stand(101, 46, null), { ausgleich: 76, zuschlag: 0 });
  assert.deepEqual(m.stand(7000, 60, 35), { ausgleich: 95, zuschlag: 0 });
  assert.equal(m.stand(8000, null, 35), null);
});

test('Gasttaste nimmt das zuletzt sichtbare Bild und berücksichtigt die Zeit bis zur Taste', () => {
  const m = new GastLatenzmessung();
  m.bild({ expectedDisplayTime: 500, captureTime: 430 });
  m.bild({ expectedDisplayTime: 540, receiveTime: 511 });
  m.ping(46, 505);
  assert.equal(m.schnelleRtt(506), 46);
  assert.equal(m.tastenAlter(499, 180), null);
  assert.equal(m.tastenAlter(535, 180), 128); // späteres Bild ist erst angekündigt
  assert.equal(m.tastenAlter(555, 180), 90); // Zeit seit Empfang und zwei halbe Wege
  assert.equal(m.tastenAlter(850, 180), 350);
  assert.equal(m.tastenAlter(3000, 180), null); // Standbild liefert keine aktuelle Probe
  assert.equal(m.schnelleRtt(10000), null);
});

test('RTP-Kennung bleibt auch ohne Capture- und Empfangszeit dem sichtbaren Frame zugeordnet', () => {
  const m = new GastLatenzmessung();
  m.bild({ expectedDisplayTime: 50, rtpTimestamp: 0xffffffff });
  m.bild({ expectedDisplayTime: 80, rtpTimestamp: 90 });
  assert.equal(m.sichtbaresBild(60).rtpTimestamp, 0xffffffff);
  assert.equal(m.sichtbaresBild(80).rtpTimestamp, 90);
  assert.equal(m.tastenAlter(80, 46), null);
  assert.deepEqual(m.stand(80, 46, 30), { ausgleich: 76, zuschlag: 0 });
});

test('Tastenschnappschuss erkennt eine rVFC-Lücke und wartet auf bereits angekündigte Bilder', () => {
  const m = new GastLatenzmessung();
  m.bild({ expectedDisplayTime: 500, mediaTime: 2, rtpTimestamp: 10 });
  let geschlossen = 0;
  const original = globalThis.VideoFrame;
  globalThis.VideoFrame = class {
    constructor(video) { this.video = video; this.timestamp = video.pts * 1000000; }
    metadata() {
      if (this.video.fehler) throw Error();
      return { rtpTimestamp: this.video.rtp };
    }
    close() { geschlossen++; }
  };
  try {
    assert.equal(m.tastenBildRtp(545, { pts: 2.035, rtp: 11 }), 11);
    assert.equal(m.tastenBildRtp(545, { pts: 2.060, rtp: 12 }), 10);
    m.bild({ expectedDisplayTime: 580, mediaTime: 2.060, rtpTimestamp: 12 });
    assert.equal(m.tastenBildRtp(567, { pts: 2.060, rtp: 12 }), 10);
    assert.equal(m.tastenBildRtp(567, { pts: 2.035, rtp: 11 }), 11);
    assert.equal(m.tastenBildRtp(580, { pts: 2.035, rtp: 11 }), 12);
    assert.equal(m.tastenBildRtp(580, { fehler: true }), 12);
    assert.equal(geschlossen, 6);
  } finally {
    if (original) globalThis.VideoFrame = original;
    else delete globalThis.VideoFrame;
  }
  assert.equal(m.tastenBildRtp(580, null), 12);
});

test('RTP-Intervall enthält Puffer und Decoder genau einmal sowie ein Bildintervall', () => {
  const vorher = { id: 'a', timestamp: 1000, framesDecoded: 25, totalProcessingDelay: 1.5,
    totalDecodeTime: 0.5, jitterBufferEmittedCount: 20, jitterBufferDelay: 0.5 };
  const nachher = { id: 'a', timestamp: 2000, framesDecoded: 50, totalProcessingDelay: 2,
    totalDecodeTime: 0.625, jitterBufferEmittedCount: 40, jitterBufferDelay: 0.75 };
  assert.equal(empfangBisAnzeige(nachher, vorher), 60);
  assert.equal(empfangBisAnzeige({ ...nachher, totalProcessingDelay: undefined }, vorher), 57.5);
  assert.equal(empfangBisAnzeige(nachher, nachher), null);
  assert.equal(empfangBisAnzeige({ ...nachher, id: 'b', framesPerSecond: 50 }, vorher), 60);
});

test('Ausgleich und Fensterzuschlag sind auch bei großen Schwankungen begrenzt', () => {
  const m = new GastLatenzmessung();
  for (const ms of [350, 360, 370, 380, 550, 590]) m.bild({ expectedDisplayTime: 1500, captureTime: 1500 - ms });
  assert.deepEqual(m.stand(1510, 250, null), { ausgleich: 350, zuschlag: 30 });
});

test('Ohne aktiven Online-Gast mit gültiger Messung bleiben Solo und lokaler Koop bei null', () => {
  const nullzeit = { ausgleich: 0, zuschlag: 0 };
  const host = { ctx: { ui: { onlineP2: true } }, status: 'connected', quality: {} };
  assert.deepEqual(gastKampfTiming(), nullzeit);
  beginneGastTiming(host);
  try {
    assert.deepEqual(gastKampfTiming(), nullzeit); // älterer Gast
    host.quality.timing = { ausgleich: 110, zuschlag: 10 };
    assert.deepEqual(gastKampfTiming(), host.quality.timing);
    host.tastenAusgleich = 123;
    assert.equal(gastTastenAusgleich(), 123);
    host.ctx.ui.onlineP2 = false;
    assert.deepEqual(gastKampfTiming(), nullzeit);
    assert.equal(gastTastenAusgleich(), null);
  } finally { beendeGastTiming(host); }
  assert.deepEqual(gastKampfTiming(), nullzeit);
});

test('Datenkanal akzeptiert Messungen nur vom aktuellen Gast und im vereinbarten Wertebereich', () => {
  for (const source of ['host', 'ping', 'altgast', 'gast']) {
    const dc = {}, erhalten = [];
    wireChannel(dc, m => erhalten.push(m), { source });
    const probe = (ausgleich, zuschlag) => dc.onmessage({ data: JSON.stringify({ t: 'timing', ausgleich, zuschlag,
      ...(source !== 'altgast' ? { seq: 1 } : {}) }) });
    probe(351, 12); probe(350, -1); probe(99, 31); probe('1', 0);
    assert.equal(erhalten.length, 0);
    probe(350, 30);
    assert.equal(erhalten.length, source === 'gast' ? 1 : 0);
  }
});

test('Einzelalter ist freiwillig, begrenzt und nur für Gasttasten und Klicks bestimmt', () => {
  const dc = {}, erhalten = [];
  wireChannel(dc, m => erhalten.push(m), { source: 'gast' });
  const taste = { t: 'k', code: 'KeyF', d: 1, scope: 'kampf', seq: 1 };
  for (const wert of [-1, 351, 2.5, '50']) dc.onmessage({ data: JSON.stringify({ ...taste, bildalter: wert }) });
  assert.equal(erhalten.length, 0);
  dc.onmessage({ data: JSON.stringify(taste) });
  dc.onmessage({ data: JSON.stringify({ ...taste, seq: 2, bildalter: 0 }) });
  dc.onmessage({ data: JSON.stringify({ t: 'c', path: [1], rev: 9, seq: 3, bildalter: 350 }) });
  assert.deepEqual(erhalten.map(m => m.bildalter), [undefined, 0, 350]);
});

test('Eine schnelle Abwehrtaste überträgt Bildkennung und Bildalter auf beiden Eingabekanälen', () => {
  const taste = { t: 'k', code: 'KeyF', d: true, scope: 'kampf', seq: 1, nr: 1, bildalter: 260, bildRtp: 0xffffffff };
  for (const source of ['taste', 'gast', 'ping', 'altgast']) {
    const dc = {}, erhalten = [];
    wireChannel(dc, m => erhalten.push(m), { source });
    for (const paket of [{ ...taste, bildRtp: -1 }, { ...taste, bildalter: 351 }, taste]) {
      dc.onmessage({ data: JSON.stringify(paket) });
    }
    assert.deepEqual(erhalten, source === 'taste' || source === 'gast' ? [taste] : []);
  }
});

test('Auf dem Rückweg der schnellen Tasten darf nur der Host das Raumende ankündigen', () => {
  for (const source of ['raumende', 'taste', 'ping']) {
    const dc = {}, erhalten = [];
    wireChannel(dc, m => erhalten.push(m.t), { source });
    for (const m of [{ t: 'ping', ts: 1 }, { t: 'hostzeit', ms: 10 }, { t: 'bye', unexpected: true }, { t: 'bye' }]) {
      dc.onmessage({ data: JSON.stringify({ ...m, seq: 1 }) });
    }
    assert.deepEqual(erhalten, source === 'raumende' ? ['bye'] : source === 'ping' ? ['ping'] : []);
  }
});

test('Ein Kampfphasenwechsel rekonstruiert mehrere Ebenen und den Eingabekontext aus demselben Stand', () => {
  const inventar = Array.from({ length: 240 }, (_, n) => '<li>Gegenstand ' + n + '</li>').join('');
  const basis = { rev: 7, html: '<b>Auswahl</b>' + inventar + '<p>Warte</p>' };
  const html = '<b>Abwehr</b>' + inventar + '<p>Ring</p>';
  const msg = spiegelNachricht(basis, html, 'kampf', 'enemy', 11);
  assert.equal(leseTeil(basis.html, msg.teile), html);
  assert.ok(JSON.stringify(msg).length < html.length / 4);
  const dc = {}, erhalten = [];
  wireChannel(dc, m => erhalten.push(m.scope));
  for (const paket of [{ ...msg, base: 11 }, { ...msg, scope: 4 }, msg]) {
    dc.onmessage({ data: JSON.stringify({ ...paket, seq: 1 }) });
  }
  assert.deepEqual(erhalten, ['enemy']);
  assert.equal(spiegelNachricht(null, html, '', 'qte', 1), null);
});

test('Ohne bestätigte Kampfaktion bleiben auch erkannte Bildalter auf 350 ms begrenzt', async () => {
  const { OnlineHost } = await import('../src/net/Online.js');
  const host = new OnlineHost({ ui: { onlineP2: true } });
  host.status = 'connected';
  host.sendezeiten = { alter: id => new Map([[42, 170], [43, 510], [45, 870]]).get(id) ?? null };
  host.bildlaufzeit = new HostBildlaufzeit();
  host.quality.timing = { ausgleich: 105, zuschlag: 10 };
  const empfangen = [];
  host.guestKey = () => empfangen.push(gastTastenAusgleich());
  beginneGastTiming(host);
  try {
    for (const bildRtp of [42, 43, 44, 45]) {
      host.onGuestMsg({ t: 'k', code: 'KeyF', d: 1, scope: 'kampf', bildalter: 95, bildRtp });
      assert.equal(gastTastenAusgleich(), null);
    }
    assert.deepEqual(empfangen, [170, 350, 95, 350]);
    assert.deepEqual(gastKampfTiming(), { ausgleich: 105, zuschlag: 10 });
  } finally { beendeGastTiming(host); }
});

test('Eigene Bildproben zählen jede sichtbare Kennung einmal, alte Netzwege verfallen', () => {
  const laufzeit = new HostBildlaufzeit();
  for (let i = 0; i < 10; i++) laufzeit.bild(i, 460 + i * 10, i * 500);
  laufzeit.bild(9, 690, 4999);
  assert.deepEqual(laufzeit.stand(5000), { median: 500, p90: 540, zuschlag: 20 });
  assert.equal(laufzeit.stand(14000), null);
});

test('Nur eine bestätigte langsame Strecke erhält eine halbe Host-RTT als begrenzte Zustellreserve', () => {
  const h = { ctx: { ui: { onlineP2: true } }, status: 'connected', quality: { timing: { ausgleich: 110, zuschlag: 8 }, netRtt: 250 } };
  h.bildlaufzeit = new HostBildlaufzeit();
  beginneGastTiming(h);
  try {
    const zeit = performance.now();
    h.bildlaufzeit.bild(1, 350, zeit);
    assert.equal(gastKampfTiming().wartezeit, 350);
    h.bildlaufzeit.bild(2, 584, zeit);
    assert.deepEqual(gastKampfTiming(), { ausgleich: 110, zuschlag: 30, wartezeit: 709 });
    h.pingMessung = { schnelleRtt: () => 60 };
    assert.equal(gastKampfTiming().wartezeit, 614);
    h.bildlaufzeit.bild(3, 900, zeit);
    assert.equal(gastKampfTiming().wartezeit, 614); // Überaltertes Bild bleibt unberücksichtigt.
    h.pingMessung = { schnelleRtt: () => 400 };
    h.bildlaufzeit.bild(4, 810, zeit);
    assert.equal(gastKampfTiming().wartezeit, 850);
    h.ctx.ui.onlineP2 = false;
    assert.deepEqual(gastKampfTiming(), { ausgleich: 0, zuschlag: 0 });
  } finally { beendeGastTiming(h); }
});

test('Nur die zum offenen Gastbalken gehörende Videotaste überbrückt einen verspäteten HTML-Spiegel', async () => {
  const { OnlineHost } = await import('../src/net/Online.js');
  for (const source of ['gast', 'taste']) {
    const balken = {}, vorher = {};
    const sc = { phase: 'qte', combat: { duo: true, actor: 2, round: 1 }, gastZeitAktion: () => balken,
      gastZeitAktionOffen: b => b === balken };
    const h = new OnlineHost({ ui: { onlineP2: true, modal: 'combat', combatScene: sc } });
    h.status = 'connected';
    h.request = 'gast';
    h.quality.timing = { ausgleich: 120, zuschlag: 10 };
    h.sendezeiten = { alter: rtp => ({ 42: 140, 43: 810, 44: 851, 46: 810, 47: 820 })[rtp] ?? null,
      aktion: rtp => [42, 44, 46].includes(rtp) ? balken : rtp === 43 ? vorher : undefined };
    const gesehen = [], dc = {};
    h.fire = e => { if (e.type === 'keydown') gesehen.push([gastTastenAktion(), gastTastenAusgleich()]); };
    wireChannel(dc, m => h.onGuestMsg(m), { source });
    let seq = 0;
    const senden = (bildRtp, scope = 'veralteter Spiegel', code = 'KeyE', d = 1) => {
      seq++;
      dc.onmessage({ data: JSON.stringify({ t: 'k', seq, nr: seq, code, d, scope, bildRtp }) });
    };
    beginneGastTiming(h);
    try {
      senden(42);
      assert.deepEqual(gesehen, [[balken, 140]], source);
      senden(42, undefined, 'KeyE', 0);
      senden(46);
      senden(46, undefined, 'KeyE', 0);
      senden(43, h.inputScope()); // Voriger Balken, obwohl die Oberfläche den aktuellen kennt
      senden(44); // Der Host kennt das Bild, aber es ist zu alt
      senden(45); // Unbekannte Kennung
      senden(47, h.inputScope()); // Echtes Bild ohne Aktionszuordnung: nur Rückfallwert.
      senden(47, undefined, 'KeyE', 0);
      senden(42, undefined, 'Digit1'); // Menüwahl darf keine Bildzuordnung verwenden
      sc.phase = 'menu';
      senden(42, h.inputScope());
      assert.deepEqual(gesehen, [[balken, 140], [balken, 810], [null, 350]], source);
      assert.equal(gastTastenAktion(), null);
    } finally { beendeGastTiming(h); }
  }
});
