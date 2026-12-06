// Netztest für den Online-Koop: zwei Tabs (Host + Gast) über einen lokalen TURN-Server, davor ein Proxy mit Verzögerung und
// Paketverlust. Erzwingt den Umleitungsweg (nebelakten_relay=1), damit wirklich jedes Paket durch den Proxy läuft.
//
// Voraussetzungen (siehe docs/online-koop.md → „Netztest“):
//   turnserver -n --listening-ip=127.0.0.1 --relay-ip=127.0.0.1 --listening-port=3478 --lt-cred-mech --user=nebel:akten \
//     --realm=nebel --no-tls --no-dtls --allow-loopback-peers --no-cli --min-port=50000 --max-port=50100
//   npx vite --port 5199 --strictPort
//   node tools/net/koop_netztest.mjs [--shots <ordner>]
// Der Vite-Dev-Server liefert das Spiel unter der Wurzel (base './'). Unter /Nebelakten/ kämen die Bildlisten als HTML an,
// der Fehlerdialog ginge auf und finge alle Tasten des Gastes ab.
import { createRequire } from 'node:module';
import { startProxy } from './verlust_proxy.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const BASE = process.env.NET_BASE ?? 'http://localhost:5199/?netlocal=1';
const shots = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : null;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const check = (name, ok, info = '') => { results.push({ name, ok, info }); console.log(`${ok ? 'OK  ' : 'FEHL'} ${name}${info ? ` · ${info}` : ''}`); };

async function until(fn, ms, step = 250) {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (await fn()) return true; await sleep(step); }
  return false;
}

const proxy = startProxy({ listen: 3479, target: 3478, delay: 25, jitter: 8, loss: 3 });
const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', ...(process.env.NET_CANVAS === '1' ? ['--disable-webgl'] : [])] });
const ctx = await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: shots ? 2 : 1 });
await ctx.addInitScript(() => {
  // Jeder TURN-Kandidat muss durch den lokalen Verlustproxy laufen.
  localStorage.setItem('nebelakten_turn_url', 'data:application/json,[]');
  localStorage.setItem('nebelakten_turn', JSON.stringify({ urls: 'turn:127.0.0.1:3479?transport=udp', username: 'nebel', credential: 'akten' }));
  localStorage.setItem('nebelakten_relay', '1');
});

const host = await ctx.newPage();
const guest = await ctx.newPage();
// Nacheinander im Vordergrund laden: Ein Hintergrund-Tab zeichnet nicht und bliebe im Ladebildschirm stehen
const ready = () => window.__nebel?.ui?.net && window.__nebel.ui.modal === 'title' && !window.__nebel.ui.booting;
await host.bringToFront();
await host.goto(BASE);
await host.waitForFunction(ready, null, { timeout: 60000 });
await guest.bringToFront();
await guest.goto(BASE);
await guest.waitForFunction(ready, null, { timeout: 60000 });

const hidden = (page, v) => page.evaluate((v) => {
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => v });
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (v ? 'hidden' : 'visible') });
  document.dispatchEvent(new Event('visibilitychange'));
}, v);

async function connect() {
  const code = await host.evaluate(async () => {
    const ui = window.__nebel.ui;
    window.__guestKeys = 0;
    if (!window.__counting) { window.__counting = true; window.addEventListener('keydown', (e) => { if (e.fromGuest) window.__guestKeys++; }, true); }
    const h = ui.net.makeHost((s, i) => { if (s !== 'quality') (window.__hostLog ??= []).push(s + (i ? `:${i}` : '')); });
    ui.netHost = h;
    await h.open();
    return h.code;
  });
  await guest.evaluate((code) => {
    const ui = window.__nebel.ui;
    const g = ui.net.makeGuest((s, i) => (window.__guestLog ??= []).push(s + (i ? `:${i}` : '')));
    ui.netGuestConn = g;
    g.join(code);
  }, code);
  return code;
}
const gStatus = () => guest.evaluate(() => window.__nebel.ui.netGuestConn?.status);
const hStatus = () => host.evaluate(() => window.__nebel.ui.netHost?.status);

try {
  // 1) Aufbau über die Umleitung mit 3 % Verlust und ~25 ms je Strecke
  // Zwei sichtbare Spielfenster. Die Hintergrundfälle setzt der Test anschließend gezielt.
  await hidden(host, false);
  await hidden(guest, false);
  const t0 = Date.now();
  await connect();
  const up = await until(async () => (await gStatus()) === 'connected' && (await hStatus()) === 'connected', 30000);
  check('Verbindung über TURN steht (3 % Verlust, 25±8 ms je Strecke)', up, `${((Date.now() - t0) / 1000).toFixed(1)} s`);
  if (!up) throw new Error('keine Verbindung');
  await sleep(6000);
  const q = await guest.evaluate(() => ({ ...window.__nebel.ui.netGuestConn.quality, badge: document.querySelector('.net-quality')?.textContent, cls: document.querySelector('.net-quality')?.className }));
  const hq = await host.evaluate(() => window.__nebel.ui.netHost.quality);
  check('Weg wird als Umleitung erkannt (Host und Gast)', q.relay && hq.relay, q.badge);
  check('Ping wird gemessen und angezeigt', q.rtt > 60 && q.rtt < 600 && /ms/.test(q.badge), `Gast ${Math.round(q.rtt)} ms, Host ${Math.round(hq.rtt)} ms · ${q.cls}`);
  const vid = await guest.evaluate(async () => { const v = document.querySelector('.net-video'); const a = v?.currentTime ?? 0; await new Promise((r) => setTimeout(r, 1500)); return { w: v?.videoWidth, adv: (v?.currentTime ?? 0) - a }; });
  check('Bild kommt an und läuft', vid.w > 0 && vid.adv > 0.5, `${vid.w} px breit, +${vid.adv.toFixed(1)} s`);
  if (shots) await guest.screenshot({ path: `${shots}/gast_ping_anzeige.png` });

  // 2) Tasten kommen trotz Verlust vollständig an (Datenkanal ist zuverlässig). Das Pausenmenü des Hosts (öffnet sich beim
  //    Tab-Wechsel von selbst) nimmt keine Gast-Tasten an, also vorher schließen.
  await guest.bringToFront();
  await host.evaluate(() => { const ui = window.__nebel.ui; if (ui.modal === 'pause') ui.close(); });
  // Der Netztest startet den Host direkt aus dem Titel. Hole den regulären Fallauftrag ab,
  // damit das automatische Einstiegsgespräch keinen der 20 Tastendrücke in ein anderes Fenster schickt.
  await host.evaluate(() => {
    const { ui, state } = window.__nebel;
    if (!state.flags.has('briefed_01')) {
      ui.openDialogue({ ...state.content.npcs.marlowe, id: 'marlowe', dialogue: 'marlowe', start: 'brief_01' });
      ui.choose(1); // „Ich mache mich auf den Weg.“
    }
    if (ui.modal === 'dialogue') ui.close();
  });
  await host.waitForFunction(() => window.__nebel.state.flags.has('briefed_01') && window.__nebel.ui.netHost.context().place === 'world');
  const scope = await host.evaluate(() => window.__nebel.ui.netHost.inputScope());
  await guest.waitForFunction(scope => window.__nebel.ui.netGuestConn.inputScope === scope, scope);
  for (let i = 0; i < 20; i++) { await guest.keyboard.down('d'); await sleep(40); await guest.keyboard.up('d'); await sleep(40); }
  await sleep(2500);
  const keys = await host.evaluate(() => window.__guestKeys);
  check('20 Tastendrücke des Gastes kommen beim Host an', keys >= 20, `${keys} keydown beim Host`);

  // 3) Schlechte Leitung: 12 % Verlust, 90±30 ms → Anzeige rot, Verbindung hält
  proxy.set({ loss: 12, delay: 90, jitter: 30 });
  await sleep(12000);
  const bad = await guest.evaluate(() => ({ s: window.__nebel.ui.netGuestConn.status, cls: document.querySelector('.net-quality')?.className, txt: document.querySelector('.net-quality')?.textContent }));
  check('Schlechte Leitung: Verbindung hält, Anzeige warnt', bad.s === 'connected' && /q-(schlecht|mittel)/.test(bad.cls), `${bad.txt} · ${bad.cls}`);
  proxy.set({ loss: 3, delay: 25, jitter: 8 });
  await sleep(4000);

  // 4) Abriss 15 s (alles verworfen) → Gast zeigt „unterbrochen“, verbindet danach von selbst neu
  proxy.set({ cut: true });
  const rej = await until(async () => (await gStatus()) === 'rejoining', 15000);
  const box = await guest.evaluate(() => document.querySelector('.net-ended')?.innerText.replace(/\s+/g, ' '));
  check('Abriss erkannt, Gast zeigt Hinweis mit Frist', rej && /unterbrochen/i.test(box ?? ''), box);
  if (shots) await guest.screenshot({ path: `${shots}/gast_unterbrochen.png` });
  await sleep(5000);
  proxy.set({ cut: false });
  const t1 = Date.now();
  const back = await until(async () => (await gStatus()) === 'connected' && (await hStatus()) === 'connected', 40000);
  check('Nach dem Abriss automatisch wieder verbunden', back, `${((Date.now() - t1) / 1000).toFixed(1)} s nach Netz-Rückkehr`);

  // 5) Gast wechselt den Tab / Handy gesperrt (mit 6 s Funkstille) und kommt zurück
  await hidden(guest, true);
  await sleep(1000);
  const gh = await host.evaluate(() => window.__nebel.ui.netHost.quality.guestHidden);
  check('Host erfährt: Spieler 2 hat das Spiel im Hintergrund', gh === true);
  proxy.set({ cut: true });
  await sleep(6000);
  proxy.set({ cut: false });
  await hidden(guest, false);
  const wake = await until(async () => (await gStatus()) === 'connected' && (await host.evaluate(() => window.__nebel.ui.netHost.quality.guestHidden)) === false, 30000);
  check('Gast zurück im Vordergrund: Verbindung steht wieder', wake, (await guest.evaluate(() => window.__guestLog.slice(-4).join(' → '))));

  // 6) Host im Hintergrund → Gast sieht Hinweisleiste
  await hidden(host, true);
  const ban = await until(() => guest.evaluate(() => !!document.querySelector('.net-banner')), 5000);
  check('Host im Hintergrund: Gast sieht Hinweisleiste', ban, await guest.evaluate(() => document.querySelector('.net-banner')?.textContent));
  if (shots) await guest.screenshot({ path: `${shots}/gast_host_hintergrund.png` });
  await hidden(host, false);
  const banGone = await until(() => guest.evaluate(() => !document.querySelector('.net-banner')), 5000);
  check('Host zurück: Hinweisleiste verschwindet', banGone);

  // 7) Host schließt den Raum → Gast sieht den Grund und landet von selbst im Hauptmenü
  await host.evaluate(() => { window.__nebel.ui.netHost.close(); });
  const end = await until(async () => (await gStatus()) === 'ended', 5000);
  const endTxt = await guest.evaluate(() => document.querySelector('.net-ended')?.innerText.replace(/\s+/g, ' '));
  check('Host schließt: Gast sieht „Verbindung beendet“ mit Grund', end && /Raum geschlossen/.test(endTxt ?? ''), endTxt);
  if (shots) await guest.screenshot({ path: `${shots}/gast_host_beendet.png` });
  const reloaded = await until(() => guest.evaluate(() => !document.documentElement.classList.contains('net-guest') && !!window.__nebel?.ui && window.__nebel.ui.modal === 'title').catch(() => false), 16000, 500);
  check('Gast ist nach dem Countdown wieder im eigenen Hauptmenü', reloaded);

  // 8) Host-Tab stürzt ab (ohne Abschied): Gast versucht es eine Minute, dann Hauptmenü mit Grund
  await guest.waitForFunction(ready, null, { timeout: 60000 });
  await connect();
  const up2 = await until(async () => (await gStatus()) === 'connected', 30000);
  check('Zweite Verbindung steht', up2);
  await host.close({ runBeforeUnload: false });
  const rej2 = await until(async () => (await gStatus()) === 'rejoining', 15000);
  check('Host weg ohne Abschied: Gast merkt es', rej2);
  const fin = await until(async () => (await gStatus()) === 'ended', 75000, 1000);
  const finTxt = await guest.evaluate(() => document.querySelector('.net-ended')?.innerText.replace(/\s+/g, ' '));
  check('Nach einer Minute: Gast sieht „nicht mehr erreichbar“', fin && /nicht mehr erreichbar/.test(finTxt ?? ''), finTxt);
} catch (e) {
  check('Testlauf', false, String(e?.stack ?? e));
} finally {
  console.log(`Proxy: ${proxy.stats.sent} Pakete durch, ${proxy.stats.dropped} verworfen`);
  await browser.close();
  proxy.close();
  const bad = results.filter((r) => !r.ok);
  console.log(`\n${results.length - bad.length}/${results.length} Prüfungen bestanden`);
  process.exit(bad.length ? 1 : 0);
}
