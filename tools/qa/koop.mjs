// npm run build && npm run preview; node tools/qa/koop.mjs http://127.0.0.1:4173/
// Echter Gast im Spiel mit eigenen Slots; ein nachgebildeter Host bietet einen Datenkanal über den lokalen Treffpunkt an.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { CHANNEL_PREFIX } from '../../src/net/config.js';

const url = new URL(process.argv[2] ?? 'http://127.0.0.1:4173/');
url.searchParams.set('netlocal', '1');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route('**/qa-turn.json', (route) => route.fulfill({ json: [] }));
  await page.addInitScript(() => {
    localStorage.setItem('nebelakten_turn_url', new URL('/qa-turn.json', location.href).href);
    window.RTCPeerConnection = class {
      async setRemoteDescription(offer) { this.remoteDescription = offer; }
      async createAnswer() { return { type: 'answer', sdp: 'QA' }; }
      async setLocalDescription() {
        let folge = 0;
        const channel = {
          label: 'koop', ordered: true,
          empfangen(m) { channel.onmessage({ data: JSON.stringify({ ...m, seq: ++folge }) }); },
          readyState: 'open',
          send(raw) {
            const m = JSON.parse(raw);
            if (m.t === 'ping') queueMicrotask(() => channel.empfangen({ t: 'pong', ts: m.ts }));
          },
          close() {
            if (this.readyState === 'closed') return;
            this.readyState = 'closed';
            queueMicrotask(() => this.onclose());
          },
        };
        this.ondatachannel({ channel });
        setTimeout(() => channel.onopen(), 0);
      }
      close() {}
    };
  });
  await page.goto(url.href, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForFunction(() => window.__nebel?.ui.net && window.__nebel.ui.modal === 'title' && !window.__nebel.ui.booting, null, { timeout: 120000 });
  await page.evaluate(() => {
    const { state, ui } = window.__nebel;
    const d = state.serialize(null);
    for (const [i, key] of ['nebelakten-save', 'nebelakten-save-2', 'nebelakten-save-3'].entries()) {
      localStorage.setItem(key, JSON.stringify({ ...d, money: 181 + i }));
    }
    window.slotTexte = () => Object.fromEntries(Object.keys(localStorage).filter((k) => /^nebelakten-(save|auto)/.test(k)).map((k) => [k, localStorage.getItem(k)]));
    // Mit tatsächlich laufender Welt prüfen: Vor dem Beitritt muss derselbe Speicherweg schreiben.
    ui.onContinue(1);
    state.emit('ritual', {});
  });
  await page.waitForFunction(() => Object.keys(localStorage).some((k) =>
    /^nebelakten-auto-/.test(k) && JSON.parse(localStorage.getItem(k)).grund === 'Ritual vollzogen'));
  await page.evaluate((prefix) => {
    const { ui } = window.__nebel;
    window.statusfolge = [];
    const kanal = new BroadcastChannel(prefix + 'K7QMR');
    kanal.onmessage = ({ data }) => {
      if (data.type === 'join') kanal.postMessage({ type: 'offer', to: data.from, request: data.request, peer: 'qa-' + data.request, sdp: 'QA' });
    };
    window.qaTreffpunkt = kanal;
    ui.netGuestConn = ui.net.makeGuest((s) => window.statusfolge.push(s));
    return ui.netGuestConn.join('K7QMR');
  }, CHANNEL_PREFIX);
  await page.waitForFunction(() => window.__nebel.ui.netGuest && window.__nebel.ui.netGuestConn.status === 'connected');
  await page.evaluate(() => {
    window.vorher = window.slotTexte();
    // Ein veränderter Gastzustand würde beim Schreiben sowohl den aktiven Platz als auch den Ring ändern.
    const { state, ui } = window.__nebel;
    state.money += 1000;
    state.emit('changed');
    state.emit('ritual', {});
    ui.netGuestConn.dc.close();
  });
  await page.waitForFunction(() => window.statusfolge.includes('rejoining') && window.statusfolge.filter((s) => s === 'connected').length === 2);
  // Einen vollständigen Autospeicher-Takt abwarten, zusätzlich die Tab-Hintergrundbehandlung auslösen.
  await page.waitForTimeout(5500);
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
    window.__nebel.ui.netGuestConn.dc.empfangen({ t: 'bye' });
  });
  await page.waitForFunction(() => window.__nebel.ui.netGuestConn.status === 'ended');
  const r = await page.evaluate(() => ({
    vorher: window.vorher, nachher: window.slotTexte(), grund: window.__nebel.ui.netGuestConn.endReason, status: window.statusfolge,
  }));
  assert.deepEqual(r.nachher, r.vorher);
  assert.equal(r.grund, 'host');
  assert.deepEqual(errors, []);
  console.log(r.status.join(' → ') + '. Schreibende Positivkontrolle vor dem Beitritt. Drei Gast-Slots samt bestehenden Sicherungen und Autospeicher danach bytegleich, keine Seitenfehler.');
} finally {
  await browser.close();
}
