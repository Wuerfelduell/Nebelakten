// Gleiche Startlogik wie der Netztest. Alle Messhaken leben nur in diesen beiden lokalen Test-Tabs.
import { chromium } from 'playwright';
import { appendFile, readFile, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { hostname, cpus } from 'node:os';
import { setTimeout as sleep } from 'node:timers/promises';
import { startProxy } from './verlust_proxy.mjs';
import { kampfbot } from './kampfbot.mjs';
import { CHANNEL_PREFIX } from '../../src/net/config.js';

// --kampfbot prüft Sebs direkte Verbindung mit 45 ms RTT; --kampfbot --relay die drei Verlustprofile.
// --kalibrieren vergleicht pro Taste den letzten Schätzwert mit dem ersten sichtbaren Antwortbild.
const bot = process.argv.includes('--kampfbot');
const getrennt = process.argv.includes('--zwei-browser');
const kalibrieren = process.argv.includes('--kalibrieren');
const kurz = process.argv.includes('--kurz');
const proben = kurz ? 12 : 40;
const dauer = kurz ? 8000 : 60000;
const profil = JSON.parse(process.env.NET_BILDPROFIL ?? '{}');
const relay = process.argv.includes('--relay');
const base = new URL(process.env.NET_BASE ?? 'http://localhost:5199/?netlocal=1');
if (base.searchParams.get('netlocal') !== '1') throw Error('Die Messprobe braucht ?netlocal=1');
const proxyPort = Number(process.env.NET_PROXY_PORT) || (bot || kalibrieren ? 3489 : 3479);
const proxy = relay && startProxy({ listen: proxyPort, target: 3478, delay: 25, jitter: 8, loss: 3 });
const browserOptionen = { args: ['--autoplay-policy=no-user-gesture-required', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', ...(process.env.NET_CANVAS === '1' ? ['--disable-webgl'] : [])] };
const browser = await chromium.launch(browserOptionen);
let gastBrowser;
const quantil = (a, q) => [...a].sort((a, b) => a - b)[Math.ceil(a.length * q) - 1];
const fmt = n => Number.isFinite(n) ? n.toFixed(2) : n === Infinity ? '∞' : '–';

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

async function standbild(host, kampf) {
  // Derselbe Bildinhalt für mehrere Encoder oder Revisionen im selben Messlauf.
  const ordner = process.env.NET_BILDORDNER;
  const datei = ordner && join(ordner, kampf ? 'kampf.png' : 'welt.png');
  let referenz;
  if (datei) {
    await mkdir(ordner, { recursive: true });
    try { referenz = 'data:image/png;base64,' + (await readFile(datei)).toString('base64'); }
    catch (e) { if (e.code !== 'ENOENT') throw e; }
  }
  const bild = await host.evaluate(async referenz => {
    const { game } = window.__nebel;
    const vorlage = new Image();
    if (referenz) { vorlage.src = referenz; await vorlage.decode(); }
    return new Promise(resolve => game.events.once('postrender', () => {
      const c = document.createElement('canvas');
      c.width = game.canvas.width; c.height = game.canvas.height;
      c.getContext('2d').drawImage(referenz ? vorlage : game.canvas, 0, 0);
      window.__pausiert = game.scene.getScenes(true).map(szene => szene.sys.settings.key);
      for (const key of window.__pausiert) game.scene.pause(key);
      game.textures.addCanvas('messbild', c);
      game.scene.add('messbild', { create() {
        this.add.image(0, 0, 'messbild').setOrigin(0);
        resolve(c.toDataURL());
      } }, true);
    }));
  }, referenz);
  if (datei && !referenz) await writeFile(datei, Buffer.from(bild.split(',')[1], 'base64'));
  return bild;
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
  await guest.evaluate(({ kampf, i, kalibrieren }) => {
    window.__startTaste = null;
    window.__antwort = new Promise((resolve, reject) => {
      const v = document.querySelector('.net-video'), root = document.querySelector('#ui');
      const sel = () => root.querySelector('.cb-menu .pad-sel')?.dataset.i;
      const vorher = sel();
      let callback, observer;
      const timer = setTimeout(() => { ende(); reject(Error('Keine Antwort auf Gasttaste ' + i)); }, 5000);
      function ende() { clearTimeout(timer); observer?.disconnect(); v.cancelVideoFrameCallback(callback ?? 0); }
      const c = document.createElement('canvas');
      c.width = c.height = 1;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      const gesehen = zeit => {
        const ms = zeit - window.__startTaste;
        ende();
        if (!kalibrieren) { resolve(ms); return; }
        const g = window.__nebel.ui.netGuestConn;
        resolve({ ms, beiTaste: window.__beiTaste, gleitend: window.__gleitend,
          amAntwortbild: g.messung.tastenAlter(zeit, g.quality.netRtt) });
      };
      const frame = (_, { expectedDisplayTime }) => {
        ctx.drawImage(v, 12 * v.videoWidth / 480, 12 * v.videoHeight / 270, 1, 1, 0, 0, 1, 1);
        const r = ctx.getImageData(0, 0, 1, 1).data[0];
        if (window.__startTaste != null && (i % 2 === 0 ? r > 210 : r < 40)) gesehen(kalibrieren ? expectedDisplayTime : performance.now());
        else callback = v.requestVideoFrameCallback(frame);
      };
      if (kampf) {
        observer = new MutationObserver(() => { if (window.__startTaste != null && sel() != null && sel() !== vorher) gesehen(performance.now()); });
        observer.observe(root, { subtree: true, childList: true, attributes: true });
      } else callback = v.requestVideoFrameCallback(frame);
    });
    // Playwright sendet die physische Taste erst, wenn der Beobachter eingerichtet ist.
    window.__antwort.catch(() => {});
  }, { kampf, i, kalibrieren });
  if (kampf) {
    await guest.evaluate(() => {
      for (const type of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(type, { bubbles: true, cancelable: true, code: 'PadDown', key: 'PadDown' }));
    });
  } else await guest.keyboard.press('d');
  return guest.evaluate(() => window.__antwort);
}

async function zaehler(page, host) {
  return page.evaluate(async host => {
    const { ui } = window.__nebel;
    const net = host ? ui.netHost : ui.netGuestConn;
    const stats = await net.pc.getStats();
    const r = [...stats.values()].find(s => s.kind === 'video' && s.type === (host ? 'outbound-rtp' : 'inbound-rtp'));
    if (!r) throw Error('Video-RTP fehlt');
    const video = !host && document.querySelector('.net-video');
    return { ...r, breite: r.frameWidth || video?.videoWidth, hoehe: r.frameHeight || video?.videoHeight, codec: stats.get(r.codecId)?.mimeType, hostFrames: window.__frames, rtt: net.quality.rtt, relay: net.quality.relay };
  }, host);
}

// Zusatzprobe nach der Lastphase: beide Lebenszeichen hinter derselben UI-Fracht abschicken.
async function pingprobe(host) {
  const laufzeiten = await host.evaluate(async () => {
    const h = window.__nebel.ui.netHost;
    const original = h.onGuestMsg;
    const offen = new Map(), werte = [[], []];
    h.onGuestMsg = function(m, schnell) {
      if (m.t === 'pong' && offen.has(m.ts)) {
        const [weg, start] = offen.get(m.ts);
        werte[weg].push(performance.now() - start);
        offen.delete(m.ts);
      }
      original.call(this, m, schnell);
    };
    try {
      for (let i = 0; i < 16; i++) {
        const { html, cls, rev, scope } = h.lastUi;
        const ui = { t: 'ui', html, cls, rev, scope };
        for (let n = 0; n < 8; n++) h.send(ui);
        for (const weg of i % 2 ? [0, 1] : [1, 0]) {
          const start = performance.now(), ts = start + (weg + 1) / 100;
          offen.set(ts, [weg, start]);
          const senden = weg ? h.pingSend : h.send;
          senden?.({ t: 'ping', ts });
        }
        await new Promise(resolve => setTimeout(resolve, 400));
      }
      await new Promise(resolve => setTimeout(resolve, 1000));
      return werte;
    } finally { h.onGuestMsg = original; }
  });
  for (const [weg, werte] of laufzeiten.entries()) {
    console.log('Ping hinter acht Kampfständen', weg ? 'separat' : 'geordnet', werte.length + '/16', 'Median/p90', quantil(werte, .5), quantil(werte, .9));
  }
}

function abweichung(wahrheit, schaetzung) {
  const fehler = wahrheit.map((ms, i) => ms - schaetzung[i]).filter((_, i) => Number.isFinite(schaetzung[i]));
  const differenz = quantil(fehler, .5);
  return { proben: fehler.length, schaetzung: quantil(schaetzung.filter(Number.isFinite), .5), differenz,
    medianAbsolut: quantil(fehler.map(Math.abs), .5), mad: quantil(fehler.map(ms => Math.abs(ms - differenz)), .5) };
}

// In der Richtung einer echten Parade: Der Host zeichnet, der Gast sieht das Bild
// und drückt. Nur der Host führt seine Zeichenuhr und die Empfangsuhr zusammen.
async function sichtbareTaste(host, guest) {
  await guest.evaluate(() => {
    const video = document.querySelector('.net-video'), canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const hell = () => {
      ctx.drawImage(video, 12 * video.videoWidth / 480, 12 * video.videoHeight / 270, 1, 1, 0, 0, 1, 1);
      return ctx.getImageData(0, 0, 1, 1).data[0] > 128;
    };
    const vorher = hell();
    window.__sichtTaste = new Promise((resolve, reject) => {
      let callback;
      const ende = setTimeout(() => {
        video.cancelVideoFrameCallback(callback);
        reject(Error('Kein Bildwechsel für die Gasttaste'));
      }, 5000);
      function bild(_zeit, meta) {
        if (hell() === vorher) { callback = video.requestVideoFrameCallback(bild); return; }
        clearTimeout(ende);
        setTimeout(() => {
          for (const type of ['keydown', 'keyup']) {
            window.dispatchEvent(new KeyboardEvent(type, { code: 'KeyF', key: 'f', bubbles: true, cancelable: true }));
          }
          resolve();
        }, Math.max(0, Math.ceil(meta.expectedDisplayTime - performance.now())));
      }
      callback = video.requestVideoFrameCallback(bild);
    });
    window.__sichtTaste.catch(() => {});
  });
  await host.evaluate(() => {
    const p = window.__marker;
    p.antwort = null;
    p.start = null;
    p.zeichneWechsel = true;
  });
  await guest.evaluate(() => window.__sichtTaste);
  await host.waitForFunction(() => window.__marker.antwort, null, { polling: 20, timeout: 5000 });
  return host.evaluate(() => window.__marker.antwort);
}

// Zwei unabhängige Browser teilen den lokalen BroadcastChannel nicht. Nur die
// Raum-Signalisierung wird überbrückt. Video, Tasten und Ping laufen über WebRTC.
async function treffpunktVerbinden(host, gast) {
  for (const [seite, gegenueber] of [[host, gast], [gast, host]]) {
    await seite.exposeFunction('__netSignalWeiter', (kanal, nachricht) =>
      gegenueber.evaluate(([kanal, nachricht]) => window.__netSignalLokal?.(kanal, nachricht), [kanal, nachricht]));
    await seite.addInitScript(praefix => {
      const senden = BroadcastChannel.prototype.postMessage;
      window.__netSignalLokal = (name, nachricht) => {
        const kanal = new BroadcastChannel(name);
        senden.call(kanal, nachricht);
        kanal.close();
      };
      BroadcastChannel.prototype.postMessage = function(nachricht) {
        if (this.name.startsWith(praefix) && ['join', 'ice', 'offer', 'answer', 'full', 'closed', 'bye'].includes(nachricht?.type)) {
          window.__netSignalWeiter(this.name, nachricht).catch(() => {});
        }
        return senden.call(this, nachricht);
      };
    }, CHANNEL_PREFIX);
  }
}

async function versuch(kampf, vorher = false) {
  if (bot && relay) proxy.set({ delay: 0, jitter: 0, loss: 0 }); // Jede Messgruppe startet eine frische Verbindung.
  const optionen = { serviceWorkers: 'block', viewport: { width: 960, height: 540 } };
  const ctx = await browser.newContext(optionen);
  const gastCtx = gastBrowser ? await gastBrowser.newContext(optionen) : ctx;
  try {
    for (const kontext of new Set([ctx, gastCtx])) await kontext.addInitScript(({ relay, proxyPort, kalibrieren }) => {
      window.addEventListener('keydown', e => {
        if (e.code !== 'KeyD' && e.code !== 'PadDown') return;
        window.__startTaste = performance.now();
        if (kalibrieren) {
          const g = window.__nebel.ui.netGuestConn;
          window.__gleitend = g.quality.timing?.ausgleich;
          window.__beiTaste = g.messung.tastenAlter(window.__startTaste, g.quality.netRtt) ?? window.__gleitend;
        }
      }, true);
      localStorage.nebelakten_turn_url = 'data:application/json,[]';
      if (relay) {
        localStorage.nebelakten_turn = JSON.stringify({ urls: 'turn:127.0.0.1:' + proxyPort + '?transport=udp', username: 'nebel', credential: 'akten' });
        localStorage.nebelakten_relay = '1';
      }
    }, { relay, proxyPort, kalibrieren });
    const host = await ctx.newPage(), guest = await gastCtx.newPage();
    if (getrennt) await treffpunktVerbinden(host, guest);
    if (bot && relay) {
      // Nur der Gast läuft durch den Proxy. So passiert jedes Medien-/Datenpaket ihn genau einmal.
      await host.addInitScript(() => {
        const lesen = Storage.prototype.getItem;
        Storage.prototype.getItem = function(key) {
          if (key === 'nebelakten_turn') return JSON.stringify({ urls: 'turn:127.0.0.1:3478?transport=udp', username: 'nebel', credential: 'akten' });
          return lesen.call(this, key);
        };
      });
    }
    for (const page of [host, guest]) {
      await page.bringToFront();
      page.on('pageerror', e => console.error(e.message));
      const url = page === guest && process.env.NET_GAST_BASE ? new URL(process.env.NET_GAST_BASE) : base;
      if (url.origin !== base.origin || url.searchParams.get('netlocal') !== '1') throw Error('Gast braucht denselben lokalen Treffpunkt');
      await page.goto(url.href, { waitUntil: 'domcontentloaded', timeout: 120000 });
      console.log('Spielseite geladen', await page.title());
      await page.waitForFunction(() => window.__nebel?.ui?.net && window.__nebel.ui.modal === 'title' && !window.__nebel.ui.booting, null, { timeout: 180000, polling: 250 }).catch(async error => {
        console.error(await page.evaluate(() => ({ text: document.body.innerText.slice(0, 500), modal: window.__nebel?.ui?.modal, boot: window.__nebel?.ui?.booting, net: !!window.__nebel?.ui?.net, fps: window.__nebel?.game?.loop?.actualFps }))); throw error;
      });
    }
    console.log('Titel geladen', kampf ? 'Kampf' : 'Welt');
    await host.bringToFront();
    await vorbereiten(host, kampf);
    const bild = !bot && await standbild(host, kampf);
    if (bot && !relay) {
      // Vor dem Anlegen der ICE-Sockets aktivieren. Chromium verzögert beide Richtungen.
      const cdp = await gastCtx.newCDPSession(guest);
      await cdp.send('Network.emulateNetworkConditionsByRule', { offline: false, matchedNetworkConditions: [
        { urlPattern: '', latency: 22.5, downloadThroughput: -1, uploadThroughput: -1 },
      ] });
    }
    const code = await host.evaluate(async ({ profil, vorher }) => {
      const { ui, game } = window.__nebel;
      window.__frames = 0;
      game.events.on('postrender', () => window.__frames++);
      const h = ui.netHost = ui.net.makeHost(() => {});
      // Vor dem Capture-Haken registrieren: Der Marker muss ins gerade fertig gezeichnete Bild.
      const probe = window.__marker = { aktiv: false, hell: false, tasten: 0 };
      const empfange = h.onGuestMsg.bind(h);
      h.onGuestMsg = (m, schnell) => {
        if (vorher && m.t === 'timing') return; // Altes Gastprotokoll, ganzer Durchlauf ohne Ausgleich.
        if (vorher && m.t === 'k') {
          delete m.bildalter;
          delete m.bildRtp;
        }
        if (m.t === 'k') probe.letzteTaste = [m.code, m.d, m.scope, h.inputScope()];
        empfange(m, schnell);
      };
      const fire = h.fire.bind(h);
      const taste = h.guestKey.bind(h);
      h.guestKey = (code, down, ...rest) => {
        if (down && code === 'KeyD') probe.beiTasteneingang = h.tastenAusgleich ?? h.quality.timing?.ausgleich;
        if (down && code === 'KeyF' && probe.start != null) {
          probe.antwort = { wirklich: performance.now() - probe.start, schaetzung: h.tastenAusgleich ?? h.quality.timing?.ausgleich,
            einzelbild: h.tastenAusgleich != null };
          probe.start = null;
        }
        taste(code, down, ...rest);
      };
      h.fire = step => {
        if (probe.aktiv && step.type === 'keydown' && step.code === 'ArrowRight') {
          probe.hell = !probe.hell;
          probe.tasten++;
        }
        fire(step);
      };
      game.events.on('postrender', () => {
        if (!probe.aktiv) return;
        if (probe.zeichneWechsel) {
          probe.hell = !probe.hell;
          probe.start = performance.now();
          probe.zeichneWechsel = false;
        }
        const gl = game.renderer.gl;
        if (gl) {
          const scissor = gl.isEnabled(gl.SCISSOR_TEST);
          const box = gl.getParameter(gl.SCISSOR_BOX), farbe = gl.getParameter(gl.COLOR_CLEAR_VALUE);
          const v = Number(probe.hell);
          gl.enable(gl.SCISSOR_TEST); gl.scissor(0, game.canvas.height - 24, 24, 24);
          gl.clearColor(v, v, v, 1); gl.clear(gl.COLOR_BUFFER_BIT);
          gl.clearColor(...farbe); gl.scissor(...box);
          if (!scissor) gl.disable(gl.SCISSOR_TEST);
        } else {
          const ctx = game.canvas.getContext('2d');
          ctx.save(); ctx.resetTransform(); ctx.globalAlpha = 1;
          ctx.fillStyle = probe.hell ? '#fff' : '#000'; ctx.fillRect(0, 0, 24, 24); ctx.restore();
        }
      });
      h.bildprofil = profil;
      await h.open(); return h.code;
    }, { profil, vorher });
    await guest.evaluate(({ code, profil }) => {
      const { ui } = window.__nebel;
      const g = ui.netGuestConn = ui.net.makeGuest(() => {});
      g.standardPuffer = profil.standardPuffer;
      g.join(code);
    }, { code, profil });
    await guest.waitForFunction(() => document.querySelector('.net-video')?.readyState >= 2, null, { polling: 100, timeout: 60000 }).catch(async error => {
      for (const page of [host, guest]) console.error(await page.evaluate(async () => {
        const { ui } = window.__nebel;
        const net = ui.netHost ?? ui.netGuestConn;
        return [net.status, net.pc?.iceConnectionState, net.pc?.connectionState, net.pc && [...(await net.pc.getStats()).values()].filter(r => ['candidate-pair','local-candidate','remote-candidate'].includes(r.type)).map(r => [r.type, r.state, r.candidateType])];
      }));
      throw error;
    });
    if (bot) return await kampfbot({ host, guest, relay, proxy, proxyPort, vorher, kurz, zaehler });
    const t0 = Date.now(), qual = [];
    for (const s of [2, 10]) {
      await sleep(Math.max(0, t0 + s * 1000 - Date.now()));
      qual.push(await schaerfe(guest, bild));
    }
    await host.evaluate(kampf => {
      const { game, ui } = window.__nebel;
      game.scene.remove('messbild');
      for (const key of window.__pausiert) game.scene.resume(key);
      if (kampf) {
        window.__bytes = [];
        const h = ui.netHost, send = h.send;
        h.send = msg => {
          const ok = send(msg);
          if (ok && (msg.t === 'ui' || msg.t === 'ut')) window.__bytes.push(new TextEncoder().encode(ui.root.innerHTML).length);
          return ok;
        };
      } else {
        window.__marker.aktiv = true;
      }
    }, kampf);
    await guest.bringToFront();
    await host.evaluate(() => { const ui = window.__nebel.ui; if (ui.modal === 'pause') ui.close(); });
    const scope = await host.evaluate(() => window.__nebel.ui.netHost.inputScope());
    await guest.waitForFunction(scope => window.__nebel.ui.netGuestConn.inputScope === scope, scope, { polling: 50 });
    await sleep(600);
    const lat = [], beiTaste = [], amHost = [], gleitend = [], amAntwortbild = [];
    if (kalibrieren) await guest.waitForFunction(() => window.__nebel.ui.netGuestConn.quality.timing?.ausgleich > 0);

    for (let i = 0; i < proben; i++) {
      try {
        const probe = await eingabe(guest, kampf, i);
        if (kalibrieren) {
          // Der Host hat diesen Wert bei Tasteneingang festgehalten, vor dem Antwortbild.
          amHost.push(await host.evaluate(() => window.__marker.beiTasteneingang));
          beiTaste.push(probe.beiTaste); gleitend.push(probe.gleitend); amAntwortbild.push(probe.amAntwortbild);
          lat.push(probe.ms);
        } else lat.push(probe);
      } catch (error) {
        console.error('Host', await host.evaluate(() => { const h = window.__nebel.ui.netHost; return [h.status, h.context(), h.inputScope(), h.lastUi?.scope, window.__frames, h.rawDown.size, window.__marker, document.hidden]; }));
        console.error('Gast', await guest.evaluate(() => { const g = window.__nebel.ui.netGuestConn; return [g.status, g.inputScope, g.video?.currentTime, document.hidden]; })); throw error;
      }
      await sleep(67 + i * 7 % 53);
    }
    console.log(kampf ? 'Kampf' : 'Welt', 'Median/p90', quantil(lat, .5), quantil(lat, .9));
    if (kalibrieren) {
      const produkt = abweichung(lat, amHost);
      const quelle = process.env.NET_DIAG === '1' ? await guest.evaluate(() => {
        const g = window.__nebel.ui.netGuestConn;
        return { bild: g.messung.bilder.at(-1), ping: g.messung.pings.at(-1), empfangBisAnzeige: g.statsPrev?.empfangBisAnzeige };
      }) : undefined;
      console.log('Kalibrierung Taste → Bild', JSON.stringify({ tasteBild: quantil(lat, .5), produkt, gastBeiTaste: abweichung(lat, beiTaste),
        gleitend: abweichung(lat, gleitend), rueckblickAntwortbild: abweichung(lat, amAntwortbild), quelle }));
      if (produkt.proben !== lat.length || produkt.medianAbsolut > 20) process.exitCode = 1;
      const sichtbar = [];
      for (let i = 0; i < proben; i++) {
        sichtbar.push(await sichtbareTaste(host, guest));
        await sleep(67 + i * 7 % 53);
      }
      const wirklich = sichtbar.map(s => s.wirklich);
      const amTastendruck = abweichung(wirklich, sichtbar.map(s => s.schaetzung));
      console.log('Kalibrierung Hostbild → Gasttaste → Host', JSON.stringify({
        hostzeit: quantil(wirklich, .5), einzelbilder: sichtbar.filter(s => s.einzelbild).length, amTastendruck }));
      if (amTastendruck.proben !== proben || amTastendruck.medianAbsolut > 20) process.exitCode = 1;
    }
    await host.evaluate(() => { window.__marker.aktiv = false; });
    const [a, b] = await Promise.all([zaehler(host, true), zaehler(guest, false)]);
    if (a.relay !== relay || b.relay !== relay) throw Error('Unerwarteter ICE-Weg');
    if (kampf) await host.evaluate(() => { window.__bytes = []; });
    const ende = Date.now() + dauer;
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
    if (kampf && process.env.NET_PINGPROBE === '1') await pingprobe(host);
    if (process.env.NET_DIAG === '1') {
      await guest.evaluate(() => { localStorage.nebelakten_netdiag = '1'; });
      await guest.waitForFunction(() => /fps.*Mbit\/s/.test(document.querySelector('.net-quality')?.textContent));
      console.log('Gastdiagnose', await guest.locator('.net-quality').textContent());
    }
    const breite = x.breite || y.breite, hoehe = x.hoehe || y.hoehe;
    return [kampf ? 'Kampf' : 'Welt', x.codec, breite && hoehe ? breite + '×' + hoehe : '–', ...[quantil(lat,.5), quantil(lat,.9), y.rtt, ...qual.flat(), rate, rate * .45, (x.hostFrames-a.hostFrames)/sec, (y.framesDecoded-b.framesDecoded)/gs, 1000*(y.jitterBufferDelay-b.jitterBufferDelay)/(y.jitterBufferEmittedCount-b.jitterBufferEmittedCount)].map(fmt), ...(kampf ? [quantil(bytes,.5),Math.max(...bytes),fmt(bytes.length/sec)] : ['–','–','–'])].join(' | ');
  } finally {
    if (gastCtx !== ctx) await gastCtx.close();
    await ctx.close();
  }
}

try {
  if (getrennt) gastBrowser = await chromium.launch(browserOptionen);
  if (bot) {
    for (const vorher of [true, false]) await versuch(true, vorher);
  } else {
    const rows = [];
    for (const kampf of [false, true]) {
      if (kalibrieren && kampf) continue; // Das Kampfmenü misst DOM-Updates; nur das Videobild ist eine Referenz.
      if (process.env.NET_SZENE && process.env.NET_SZENE !== (kampf ? 'Kampf' : 'Welt')) continue;
      rows.push(await versuch(kampf));
    }
    const table = '\n## ' + (process.env.NET_LABEL ?? 'Messprobe') + ' · ' + (relay ? 'TURN' : 'direkt') +
      '\n\n' + hostname() + ' · ' + cpus()[0].model + ' · Chromium ' + browser.version() + (process.env.NET_CANVAS === '1' ? ' · Phaser Canvas' : ' · Phaser AUTO') + ' · ' + proben + ' Eingaben, ' + dauer / 1000 + ' s Last' + '\n\n' +
      '| Szene | Codec | Video | Taste Median ms | p90 ms | RTT ms | >24 2 s % | PSNR dB | >24 10 s % | PSNR dB | Mbit/s | GB/h | Host fps | Gast fps | Puffer ms | UI Median B | Max B | Updates/s |\n' +
      '|' + '---|'.repeat(18) + '\n' + rows.map(row => '| ' + row + ' |').join('\n') + '\n';
    await appendFile(process.env.NET_REPORT ?? 'docs/online-koop-messung.md', table);
    console.log(table);
  }
} finally { await gastBrowser?.close(); await browser.close(); if (proxy) proxy.close(); }
