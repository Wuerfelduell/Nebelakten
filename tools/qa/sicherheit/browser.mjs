// Nach npm run build. Die Vorschau bindet nur Loopback. Zwei Tabs spielen ohne externe Signalisierung oder ICE-Dienste.
import assert from 'node:assert/strict';
import { createSocket } from 'node:dgram';
import { once } from 'node:events';
import { chromium } from 'playwright';
import { preview } from 'vite';

// In isolierten Testumgebungen liefert Chromium ohne STUN oft keinen lokalen ICE-Kandidaten.
// RFC 8489: Ein Binding-Request erhält nur seine beobachtete Loopback-Adresse und den UDP-Port.
const stun = createSocket('udp4');
const cookie = 0x2112a442;
stun.on('message', (message, peer) => {
  if (peer.address !== '127.0.0.1' || message.length < 20 ||
      message.readUInt16BE(0) !== 1 || message.readUInt32BE(4) !== cookie) return;
  const reply = Buffer.alloc(32);
  reply.writeUInt16BE(0x0101, 0); // Binding Success Response
  reply.writeUInt16BE(12, 2);
  message.copy(reply, 4, 4, 20); // Cookie und Transaktions-ID
  reply.writeUInt16BE(0x0020, 20); // XOR-MAPPED-ADDRESS
  reply.writeUInt16BE(8, 22);
  reply[25] = 1; // IPv4
  reply.writeUInt16BE(peer.port ^ (cookie >>> 16), 26);
  reply.writeUInt32BE(0x7f000001 ^ cookie, 28);
  stun.send(reply, peer.port, peer.address);
});

const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
let browser;
try {
  stun.bind(0, '127.0.0.1');
  await once(stun, 'listening');
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--allow-loopback-in-peer-connection', '--disable-webgl', '--autoplay-policy=no-user-gesture-required'] });
  const context = await browser.newContext({ viewport: { width: 960, height: 540 }, serviceWorkers: 'block' });
  const errors = [];
  const external = new Set();
  await context.route(/^https?:/, route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) { external.add(url.origin); return route.abort(); }
    if (url.pathname === '/qa-ice.json') return route.fulfill({ json: [] });
    return route.continue();
  });
  await context.routeWebSocket(/^wss?:/, socket => {
    external.add(new URL(socket.url()).origin);
    socket.close();
  });
  await context.addInitScript(stunPort => {
    localStorage.setItem('nebelakten_turn_url', location.origin + '/qa-ice.json');
    window.RTCPeerConnection = class extends window.RTCPeerConnection {
      constructor(config) { super({ ...config, iceServers: [{ urls: 'stun:127.0.0.1:' + stunPort }] }); }
    };
  }, stun.address().port);
  const load = async lang => {
    const page = await context.newPage();
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(language => localStorage.setItem('nebelakten-lang', language), lang);
    await page.goto(origin + '/?netlocal=1', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.__nebel?.ui?.net && window.__nebel.ui.modal === 'title' && !window.__nebel.ui.booting, null, { timeout: 90000 });
    const newGame = page.locator('#ui [data-act=new]');
    assert.match(await newGame.innerText(), lang === 'de' ? /Neues Spiel/i : /New game/i);
    assert.equal(await page.locator('#game canvas').count(), 1);
    return page;
  };
  const host = await load('de');
  const guest = await load('en');
  await host.locator('#ui [data-act=new]').click();
  await host.locator('#ui [data-act=grad_normal]').click();
  await host.waitForFunction(() => window.__nebel.ui.modal === 'message' && window.__nebel.scene()?.sys.isActive());
  await host.evaluate(() => { window.__nebel.ui.close(); window.__nebel.ui.openPause(); });
  await host.locator('#ui [data-act=online]').click();
  await host.locator('#ui [data-act=netopen]').click();
  await host.waitForFunction(() => window.__nebel.ui.netHost?.status === 'open');
  const code = await host.evaluate(() => window.__nebel.ui.netHost.code);
  await guest.locator('#ui [data-act=koop]').click();
  await guest.locator('#ui [data-act=join]').click();
  await guest.locator('.net-code-input').fill(code);
  await guest.locator('#ui [data-act=netjoin]').click();
  await host.waitForFunction(() => window.__nebel.ui.netHost.status === 'connected');
  await guest.waitForFunction(() => window.__nebel.ui.netGuestConn?.status === 'connected' && document.querySelector('.net-video')?.videoWidth > 0);
  // Der Gast tippt im Vordergrund. Warten, bis er genau den nach der Hostpause
  // freigegebenen Zustand gespiegelt hat (ein älteres Weltbild genügt nicht).
  await guest.bringToFront();
  const previous = await host.evaluate(() => {
    const { ui } = window.__nebel;
    const rev = ui.netHost.uiRev;
    ui.close();
    return rev;
  });
  const scope = await host.evaluate(() => window.__nebel.ui.netHost.inputScope());
  await guest.waitForFunction(({ previous, scope }) => {
    const g = window.__nebel.ui.netGuestConn;
    return document.hasFocus() && !document.activeElement?.matches('input, textarea') &&
      g.uiRev > previous && g.inputScope === scope && JSON.parse(scope)[0] === 'world';
  }, { previous, scope }, { polling: 50 });
  // Der Host setzt und löst seine gehaltene Spieler-2-Taste im echten Eingabepfad.
  // Auf dem Hintergrund-Tab mit Timer prüfen; sein Animationsframe kann ruhen.
  await guest.keyboard.down('d');
  await host.waitForFunction(() => window.__nebel.ui.netHost.held.has('ArrowRight'), null, { polling: 50 });
  await guest.keyboard.up('d');
  await host.waitForFunction(() => !window.__nebel.ui.netHost.held.has('ArrowRight'), null, { polling: 50 });
  await host.evaluate(() => window.__nebel.ui.netHost.close());
  await guest.waitForFunction(() => window.__nebel.ui.netGuestConn.status === 'ended');
  assert.deepEqual([...external], [], 'Externe Dienste beim lokalen Test');
  assert.deepEqual(errors, [], 'Browserfehler');
  console.log('DE/EN-Titel, zwei lokale WebRTC-Peers, Videobild, Spieler-2-Eingabe und Raumende bestanden.');
} finally {
  await browser?.close();
  stun.close();
  await server.close();
}
