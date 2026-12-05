// Gleiche Startlogik wie der Netztest. Alle Messhaken leben nur in diesen beiden lokalen Test-Tabs.
import { chromium } from 'playwright';
import { appendFile } from 'node:fs/promises';
import { hostname, cpus } from 'node:os';
import { setTimeout as sleep } from 'node:timers/promises';
import { startProxy } from './verlust_proxy.mjs';

const relay = process.argv.includes('--relay');
const base = new URL(process.env.NET_BASE ?? 'http://localhost:5199/?netlocal=1');
if (base.searchParams.get('netlocal') !== '1') throw Error('Die Messprobe braucht ?netlocal=1');
const proxy = relay && startProxy({ listen: 3479, target: 3478, delay: 25, jitter: 8, loss: 3 });
const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'] });
const quantil = (a, q) => [...a].sort((a, b) => a - b)[Math.ceil(a.length * q) - 1];
const fmt = n => Number.isFinite(n) ? n.toFixed(2) : '∞';

async function vorbereiten(host, kampf) {
  // Neue Partie in einem frischen Profil. Beide Versuche beginnen im selben Kapitel.
  await host.click('[data-act="new"]');
  await host.click('[data-act="grad_normal"]');
  await host.waitForFunction(() => window.__nebel.scene()?.player);
  for (let i = 0; i < 80; i++) {
    if (await host.evaluate(() => window.__nebel.state.flags.has('briefed_01'))) break;
    await host.locator('#ui button.next:visible, #ui .choices button:visible, #ui .dialogue button:not(.hudbtn):visible').first().click({ timeout: 350 }).catch(() => {});
  }
  await host.evaluate(() => {
    const { state, ui } = window.__nebel;
    ui.close();
    if (!state.hasP2()) ui.togglePlayer2();
  });
  if (kampf) {
    await host.evaluate(() => window.__nebel.scene().startCombat('archive_rats', () => {}));
    await host.waitForFunction(() => window.__nebel.ui.combatScene?.combat);
    await sleep(900);
    await host.evaluate(() => {
      const sc = window.__nebel.ui.combatScene;
      sc.combat.actor = 2;
      sc.toMenu();
    });
  }
  await sleep(450);
}

async function standbild(host) {
  // Das letzte fertig gezeichnete Spielbild als deckende Phaser-Szene halten. WebGL nur in postrender lesen.
  return host.evaluate(() => new Promise(resolve => {
    const { game } = window.__nebel;
    game.events.once('postrender', () => {
      const c = document.createElement('canvas');
      c.width = game.canvas.width; c.height = game.canvas.height;
      c.getContext('2d').drawImage(game.canvas, 0, 0);
      game.textures.addCanvas('messbild', c);
      game.scene.add('messbild', { create() {
        this.add.image(0, 0, 'messbild').setOrigin(0);
        resolve(c.toDataURL());
      } }, true);
    });
  }));
}

async function schaerfe(guest, bild) {
  return guest.evaluate(async bild => {
    const ref = new Image();
    ref.src = bild;
    await ref.decode();
    const c = document.createElement('canvas');
    c.width = ref.width; c.height = ref.height;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.imageSmoothingEnabled = false;
    const pixel = src => {
      ctx.drawImage(src, 0, 0, c.width, c.height);
      return ctx.getImageData(0, 0, c.width, c.height).data;
    };
    const a = pixel(ref), b = pixel(document.querySelector('.net-video'));
    let fehler = 0, sum = 0;
    for (let i = 0; i < a.length; i += 4) {
      let max = 0;
      for (let k = 0; k < 3; k++) {
        const d = a[i + k] - b[i + k];
        max = Math.max(max, Math.abs(d)); sum += d * d;
      }
      if (max > 24) fehler++;
    }
    const n = c.width * c.height;
    return [100 * fehler / n, 10 * Math.log10(255 ** 2 * 3 * n / sum)];
  }, bild);
}

async function eingabe(guest, kampf, i) {
  // Start und Ende auf derselben Gast-Uhr, Playwright-Laufzeiten gehen nicht in die Messung ein.
  return guest.evaluate(({ kampf, i }) => new Promise((resolve, reject) => {
    const v = document.querySelector('.net-video'), root = document.querySelector('#ui');
    const sel = () => root.querySelector('.cb-menu .pad-sel')?.dataset.i;
    const vorher = sel();
    let callback, observer;
    const timer = setTimeout(() => { ende(); reject(Error('Keine Antwort auf Gasttaste ' + i)); }, 5000);
    function ende() { clearTimeout(timer); observer?.disconnect(); v.cancelVideoFrameCallback(callback ?? 0); }
    const c = document.createElement('canvas');
    c.width = c.height = 1;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    const gesehen = () => { const ms = performance.now() - start; ende(); resolve(ms); };
    const frame = () => {
      ctx.drawImage(v, 12 * v.videoWidth / 480, 12 * v.videoHeight / 270, 1, 1, 0, 0, 1, 1);
      const r = ctx.getImageData(0, 0, 1, 1).data[0];
      if (i % 2 === 0 ? r > 210 : r < 40) gesehen();
      else callback = v.requestVideoFrameCallback(frame);
    };
    if (kampf) {
      observer = new MutationObserver(() => { if (sel() != null && sel() !== vorher) gesehen(); });
      observer.observe(root, { subtree: true, childList: true, attributes: true });
    } else callback = v.requestVideoFrameCallback(frame);
    const code = kampf ? 'PadDown' : 'KeyD';
    const start = performance.now();
    for (const type of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(type, { bubbles: true, cancelable: true, code, key: kampf ? code : 'd' }));
  }), { kampf, i });
}

async function zaehler(page, host) {
  return page.evaluate(async host => {
    const { ui } = window.__nebel;
    const net = host ? ui.netHost : ui.netGuestConn;
    const stats = await net.pc.getStats();
    const r = [...stats.values()].find(s => s.kind === 'video' && s.type === (host ? 'outbound-rtp' : 'inbound-rtp'));
    if (!r) throw Error('Video-RTP fehlt');
    return { ...r, codec: stats.get(r.codecId)?.mimeType, hostFrames: window.__frames, rtt: net.quality.rtt, relay: net.quality.relay };
  }, host);
}

async function versuch(kampf) {
  const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 960, height: 540 } });
  try {
    await ctx.addInitScript(relay => {
      localStorage.nebelakten_turn_url = 'data:application/json,[]';
      if (relay) {
        localStorage.nebelakten_turn = JSON.stringify({ urls: 'turn:127.0.0.1:3479?transport=udp', username: 'nebel', credential: 'akten' });
        localStorage.nebelakten_relay = '1';
      }
    }, relay);
    const host = await ctx.newPage(), guest = await ctx.newPage();
    for (const page of [host, guest]) {
      await page.bringToFront();
      page.on('pageerror', e => console.error(e.message));
      await page.goto(base.href, { waitUntil: 'domcontentloaded', timeout: 120000 });
      console.log('Spielseite geladen', await page.title());
      await page.waitForFunction(() => window.__nebel?.ui?.net && window.__nebel.ui.modal === 'title' && !window.__nebel.ui.booting, null, { timeout: 180000, polling: 250 }).catch(async error => {
        console.error(await page.evaluate(() => ({ text: document.body.innerText.slice(0, 500), modal: window.__nebel?.ui?.modal, boot: window.__nebel?.ui?.booting, net: !!window.__nebel?.ui?.net, fps: window.__nebel?.game?.loop?.actualFps }))); throw error;
      });
    }
    console.log('Titel geladen', kampf ? 'Kampf' : 'Welt');
    await host.bringToFront();
    await vorbereiten(host, kampf);
    const bild = await standbild(host);
    const code = await host.evaluate(async () => {
      const { ui, game } = window.__nebel;
      window.__frames = 0;
      game.events.on('postrender', () => window.__frames++);
      const h = ui.netHost = ui.net.makeHost(() => {});
      await h.open(); return h.code;
    });
    await guest.evaluate(code => {
      const { ui } = window.__nebel;
      (ui.netGuestConn = ui.net.makeGuest(() => {})).join(code);
    }, code);
    await guest.waitForFunction(() => document.querySelector('.net-video')?.readyState >= 2);
    const t0 = Date.now(), qual = [];
    for (const s of [2, 10]) {
      await sleep(Math.max(0, t0 + s * 1000 - Date.now()));
      qual.push(await schaerfe(guest, bild));
    }
    await host.evaluate(kampf => {
      const { game, ui } = window.__nebel;
      game.scene.remove('messbild');
      if (kampf) {
        window.__bytes = [];
        const h = ui.netHost, send = h.send;
        h.send = msg => {
          const ok = send(msg);
          if (ok && msg.t === 'ui') window.__bytes.push(new TextEncoder().encode(ui.root.innerHTML).length);
          return ok;
        };
      } else {
        game.scene.add('messmarker', { create() {
          const r = this.add.rectangle(0, 0, 24, 24, 0).setOrigin(0);
          let hell = false;
          window.addEventListener('keydown', e => {
            if (e.fromGuest && e.code === 'ArrowRight') { window.__marken = (window.__marken ?? 0) + 1; hell = !hell; r.setFillStyle(hell ? 0xffffff : 0); }
          }, true);
        } }, true);
      }
    }, kampf);
    await guest.bringToFront();
    await host.evaluate(() => { const ui = window.__nebel.ui; if (ui.modal === 'pause') ui.close(); });
    await sleep(600);
    const lat = [];
    for (let i = 0; i < 40; i++) {
      try { lat.push(await eingabe(guest, kampf, i)); } catch (error) {
        console.error('Host', await host.evaluate(() => { const h = window.__nebel.ui.netHost; return [h.status, h.context(), h.inputScope(), h.lastUi?.scope, window.__frames, h.rawDown.size, window.__marken, document.hidden]; }));
        console.error('Gast', await guest.evaluate(() => { const g = window.__nebel.ui.netGuestConn; return [g.status, g.inputScope, g.video?.currentTime, document.hidden]; })); throw error;
      }
      await sleep(67 + i * 7 % 53);
    }
    console.log(kampf ? 'Kampf' : 'Welt', 'Median/p90', quantil(lat, .5), quantil(lat, .9));
    const [a, b] = await Promise.all([zaehler(host, true), zaehler(guest, false)]);
    if (a.relay !== relay || b.relay !== relay) throw Error('Unerwarteter ICE-Weg');
    if (kampf) await host.evaluate(() => { window.__bytes = []; });
    const ende = Date.now() + 60000;
    let i = 0;
    while (Date.now() < ende) {
      if (kampf) await eingabe(guest, true, i);
      else await guest.keyboard.down(i % 2 ? 'a' : 'd');
      await sleep(Math.min(450, Math.max(0, ende - Date.now())));
      if (!kampf) await guest.keyboard.up(i % 2 ? 'a' : 'd');
      i++;
    }
    const [x, y] = await Promise.all([zaehler(host, true), zaehler(guest, false)]);
    const sec = (x.timestamp - a.timestamp) / 1000, gs = (y.timestamp - b.timestamp) / 1000;
    const rate = (x.bytesSent - a.bytesSent) * 8 / sec / 1e6;
    const bytes = kampf ? await host.evaluate(() => window.__bytes) : [];
    return [kampf ? 'Kampf' : 'Welt', x.codec, x.frameWidth + '×' + x.frameHeight, ...[quantil(lat,.5), quantil(lat,.9), y.rtt, ...qual.flat(), rate, rate * .45, (x.hostFrames-a.hostFrames)/sec, (y.framesDecoded-b.framesDecoded)/gs, 1000*(y.jitterBufferDelay-b.jitterBufferDelay)/(y.jitterBufferEmittedCount-b.jitterBufferEmittedCount)].map(fmt), ...(kampf ? [quantil(bytes,.5),Math.max(...bytes),fmt(bytes.length/sec)] : ['–','–','–'])].join(' | ');
  } finally { await ctx.close(); }
}

try {
  const rows = [];
  for (const kampf of [false, true]) rows.push(await versuch(kampf));
  const table = '\n## ' + (process.env.NET_LABEL ?? 'Messprobe') + ' · ' + (relay ? 'TURN' : 'direkt') +
    '\n\n' + hostname() + ' · ' + cpus()[0].model + ' · Chromium ' + browser.version() + '\n\n' +
    '| Szene | Codec | Video | Taste Median ms | p90 ms | RTT ms | >24 2 s % | PSNR dB | >24 10 s % | PSNR dB | Mbit/s | GB/h | Host fps | Gast fps | Puffer ms | UI Median B | Max B | Updates/s |\n' +
    '|' + '---|'.repeat(18) + '\n' + rows.map(row => '| ' + row + ' |').join('\n') + '\n';
  await appendFile(process.env.NET_REPORT ?? 'docs/online-koop-messung.md', table);
  console.log(table);
} finally { await browser.close(); if (proxy) proxy.close(); }
