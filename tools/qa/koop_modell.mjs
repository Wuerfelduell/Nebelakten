// Der Raumcode läuft über den echten lokalen Signal.js-Treffpunkt. Nur WebRTC-Transport, Bild und DOM sind nachgebildet.
import assert from 'node:assert/strict';
import { OnlineGuest, OnlineHost } from '../../src/net/Online.js';
import { GameState } from '../../src/core/GameState.js';
import { Combat } from '../../src/core/Combat.js';
import { loadContent, seeded } from '../../tests/helpers.js';
import { setTimeout as pause } from 'node:timers/promises';

let nummer = 0;
const angebote = new Map();
class Kanal {
  label = 'koop';
  ordered = true;
  readyState = 'connecting';
  send(raw) {
    if (this.readyState !== 'open') return;
    queueMicrotask(() => { if (this.partner.readyState === 'open') this.partner.onmessage({ data: raw }); });
  }
  close() {
    if (this.readyState === 'closed') return;
    for (const k of [this, this.partner].filter(Boolean)) {
      k.readyState = 'closed';
      queueMicrotask(() => k.onclose?.());
    }
  }
}
class Peer {
  createDataChannel() { return this.kanal = new Kanal(); }
  createOffer() {
    const sdp = String(++nummer);
    angebote.set(sdp, this);
    return { type: 'offer', sdp };
  }
  createAnswer() { return { type: 'answer', sdp: this.remoteDescription.sdp }; }
  setLocalDescription() {}
  async setRemoteDescription(angebot) {
    this.remoteDescription = angebot;
    if (angebot.type === 'offer') {
      this.partner = angebote.get(angebot.sdp);
      this.partner.partner = this;
      return;
    }
    const g = this.partner;
    g.kanal = new Kanal();
    g.kanal.partner = this.kanal;
    this.kanal.partner = g.kanal;
    g.ondatachannel({ channel: g.kanal });
    this.kanal.readyState = g.kanal.readyState = 'open';
    this.kanal.onopen();
    g.kanal.onopen();
  }
  close() { this.kanal?.close(); }
}
globalThis.location = { search: '?netlocal' };
globalThis.RTCPeerConnection = Peer;
globalThis.fetch = async () => ({ ok: false });
globalThis.window = new EventTarget();
globalThis.KeyboardEvent = class extends Event {
  constructor(type, opts) { super(type, opts); this.code = opts.code; this.key = opts.key; }
};

const s = new GameState(loadContent());
// Leere UI-Bäume reichen für den echten Spiegel: Er überträgt den Eingabekontext über den Datenkanal.
globalThis.document = Object.assign(new EventTarget(), {
  createElement: () => ({ content: { childNodes: [] } }),
});
globalThis.MutationObserver = class { observe() {} disconnect() {} };
const leererBaum = () => ({ innerHTML: '', className: '', childNodes: [], querySelector: () => null });
const ui = { root: leererBaum(), togglePlayer2: () => s.addP2() };
const meldungen = [];
const game = { canvas: { captureStream: () => ({ getVideoTracks: () => [], getTracks: () => [] }) } };
const host = new OnlineHost({ ui, state: s, game }, (status) => {
  meldungen.push('host/' + status);
  if (status !== 'left') return;
  if (ui.combatScene) {
    const c = ui.combatScene.combat;
    c.useSkill('attack', ['perfect']);
    assert.equal(c.passTurn(), true);
  } else s.tick(1);
});
const gast = new OnlineGuest({ ui: { root: leererBaum() } }, (s) => meldungen.push('gast/' + s));
gast.enterView = () => { gast.inView = true; gast.ctx.ui.netGuest = true; };
gast.showBox = gast.unbindInput = () => {};

async function warte(fn, beschreibung) {
  const bis = Date.now() + 5000;
  while (!fn()) {
    if (Date.now() >= bis) throw Error(beschreibung + ': ' + meldungen.join(', '));
    await pause(5);
  }
}
const verbunden = () => warte(() => host.status === 'connected' && gast.status === 'connected' && gast.inputScope === host.inputScope(), 'Verbindung samt Spielkontext');
try {
  assert.ok(await host.open());
  await gast.join(host.code);
  await verbunden();
  for (const platz of ['Welt', 'Kampf']) {
    ui.modal = platz === 'Kampf' ? 'combat' : null;
    if (ui.modal) {
      const combat = new Combat(s, 'fog_hound');
      combat.rng = seeded(3);
      ui.combatScene = { combat, phase: 'menu' };
      window.addEventListener('keydown', (e) => {
        if (e.fromGuest && e.code === 'Numpad1') combat.useSkill('attack', ['good']);
      });
    }
    const vorher = s.p2.inventory.verband;
    s.withPlayer(2, () => s.addItem('verband'));
    if (!ui.modal) {
      gast.send({ t: 'k', code: 'KeyD', d: 1 });
      await warte(() => host.held.has('ArrowRight'), 'Gehaltene Gasttaste');
    }
    meldungen.length = 0;
    (ui.modal ? host : gast).dc.close();
    await warte(() => meldungen.includes('gast/rejoining') && meldungen.includes('host/left'), 'Abbruch');
    assert.equal(host.held.size, 0);
    assert.ok(s.hasP2());
    await verbunden();
    if (ui.combatScene) {
      const c = ui.combatScene.combat;
      assert.equal(c.actor, 2);
      gast.send({ t: 'k', code: 'Digit1', d: 1 });
      await warte(() => c.fighters[2].ap === 2, 'Kampfeingabe nach Neuverbindung');
      assert.equal(c.passTurn(), false);
      c.endRound();
      assert.equal(c.actor, 1);
    }
    assert.equal(s.p2.inventory.verband, vorher + 1);
    // Stand aus dem echten Host-Spieltext erneut laden, nach beiden Abrissen weiterspielen.
    const d = JSON.parse(JSON.stringify(s.serialize(s.position)));
    const neu = new GameState(s.content);
    assert.ok(neu.load(d));
    assert.deepEqual(neu.p2.inventory, s.p2.inventory);
    assert.deepEqual(neu.inventory, s.inventory);
    neu.tick(1);
    console.log(platz + ': ' + meldungen.filter((m) => !m.endsWith('/quality')).join(' → '));
  }
  host.close();
  await warte(() => gast.status === 'ended', 'Raum geschlossen');
  assert.equal(gast.endReason, 'host');
  console.log('Host beendet – Gast erhielt den Grund.');
} finally {
  if (host.status !== 'closed') host.close();
  gast.leave();
  clearInterval(gast.boxTicker);
}
