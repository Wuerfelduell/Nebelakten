import assert from 'node:assert/strict';
import { mkdir, rename, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { _electron as electron } from 'playwright';

// Dieser Test legt einen echten Spielstand an: ausschließlich auf dem wegwerfbaren GitHub-Runner ausführen.
if (process.env.GITHUB_ACTIONS !== 'true') throw new Error('Die automatisierte Spielabnahme ist nur für das isolierte CI-Profil vorgesehen.');
const desktop = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const original = join(desktop, 'release/win-unpacked');
const verschoben = join(desktop, 'release/abnahme-verschoben');
const out = join(desktop, 'pruefergebnis');
await mkdir(out, { recursive: true });
const protokoll = [], fehler = [];
const log = text => { protokoll.push(text); console.log(text); };
const env = { ...process.env, NEBEL_DEBUG: '1' };
delete env.ELECTRON_RUN_AS_NODE;
let app, page, umbenannt = false;
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
// Unter Windows-CI lösen Playwright-Locator und page.waitForFunction im gepackten Electron-Fenster nie aus, obwohl der Knopf
// laut Diagnose sichtbar ist (auch mit Zeitintervall statt rAF). Außerdem zählt jedes page.evaluate als Nutzergeste
// (Playwright setzt userGesture) und verfälscht die Autoplay-Prüfung. Deshalb prüfen die Helfer über den Hauptprozess mit
// executeJavaScript(code, false): Hauptwelt, keine Geste.
const imSpiel = (fn, arg) => app.evaluate(({ BrowserWindow }, code) =>
  BrowserWindow.getAllWindows()[0].webContents.executeJavaScript(code, false), `(${fn})(${JSON.stringify(arg ?? null)})`);
// page.screenshot hängt dort ebenso; Bildschirmfoto direkt vom Fenster im Hauptprozess.
async function foto(name) {
  const b64 = await app.evaluate(async ({ BrowserWindow }) => (await BrowserWindow.getAllWindows()[0].webContents.capturePage()).toPNG().toString('base64'));
  await writeFile(join(out, name), Buffer.from(b64, 'base64'));
}
async function warte(fn, arg, { timeout = 30000 } = {}) {
  const bis = Date.now() + timeout;
  for (;;) {
    if (await imSpiel(fn, arg).catch(() => false)) return;
    if (Date.now() > bis) throw new Error(`Zeitüberschreitung (${timeout} ms) bei: ${String(fn).slice(0, 120)}`);
    await pause(250);
  }
}
const istSichtbar = sel => imSpiel(sel => { const b = document.querySelector(sel); if (!b) return false;
  const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(b).visibility !== 'hidden'; }, sel);
const sichtbar = (sel, an = true) => warte(({ sel, an }) => { const b = document.querySelector(sel);
  const r = b?.getBoundingClientRect(); const ja = !!b && r.width > 0 && r.height > 0 && getComputedStyle(b).visibility !== 'hidden'; return ja === an; }, { sel, an });
async function klick(sel) { await sichtbar(sel); await page.evaluate(sel => document.querySelector(sel).click(), sel); }

async function starten(exe) {
  // Debug-Zugang per Umgebung: --debug kollidiert mit Playwrights Node-Inspector. Der Rauchtest läuft ohne Debug.
  app = await electron.launch({ executablePath: exe, cwd: dirname(exe), args: ['--kein-overlay'], env, timeout: 45000 });
  app.process().stderr.on('data', data => protokoll.push(data.toString()));
  // Mit NEBEL_DEBUG öffnet sich auch das DevTools-Fenster; firstWindow() kann dieses liefern. Gezielt das Spiel nehmen.
  const spiel = p => p.url().startsWith('app://nebelakten/');
  const bisFenster = Date.now() + 45000;
  page = null;
  while (!page && Date.now() < bisFenster) {
    page = app.windows().find(spiel) ?? null;
    if (!page) await pause(250);
  }
  if (!page) throw new Error(`Spielfenster nicht gefunden: ${app.windows().map(p => p.url()).join(', ')}`);
  await app.evaluate(({ BrowserWindow }) => { for (const w of BrowserWindow.getAllWindows()) w.webContents.closeDevTools(); });
  page.setDefaultTimeout(30000);
  page.on('pageerror', error => fehler.push(error.message));
  page.on('console', message => { if (message.type() === 'error') fehler.push(message.text()); });
  await sichtbar('#ui button[data-act="new"]');
  // main.js öffnet DevTools erst nach loadURL; jetzt schließen, bevor Fokus und Musik geprüft werden.
  await app.evaluate(({ BrowserWindow }) => { for (const w of BrowserWindow.getAllWindows()) w.webContents.closeDevTools(); });
}
const stand = () => page.evaluate(() => JSON.parse(localStorage.getItem('nebelakten-save')));
async function vollbild(an) {
  await warte(an => window.nebelDesktop.istVollbild() === an, an);
  assert.equal(await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].isFullScreen()), an);
}
async function gespeichert(bezug, anders = false) {
  await warte(({ bezug, anders }) => {
    const s = JSON.parse(localStorage.getItem('nebelakten-save'));
    if (!s?.position) return false;
    const gleich = s.position.x === bezug.x && s.position.y === bezug.y;
    return anders ? !gleich : gleich;
  }, { bezug, anders }, { timeout: 15000 });
  return stand();
}

try {
  await starten(join(original, 'Nebelakten.exe'));
  const info = await app.evaluate(({ app, BrowserWindow }) => {
    const w = BrowserWindow.getAllWindows()[0];
    const p = w.webContents.getLastWebPreferences();
    return { userData: app.getPath('userData'), sandbox: p.sandbox, contextIsolation: p.contextIsolation,
      // getLastWebPreferences() meldet devTools/backgroundThrottling in Electron 45 nicht; Drosselung direkt abfragen.
      nodeIntegration: p.nodeIntegration, backgroundThrottling: w.webContents.getBackgroundThrottling() };
  });
  assert.deepEqual({ ...info, userData: '' }, { userData: '', sandbox: true, contextIsolation: true, nodeIntegration: false, backgroundThrottling: false });
  assert.equal(await page.evaluate(() => localStorage.getItem('nebelakten-save')), null, 'CI-Profil muss leer sein');
  assert.deepEqual(await page.evaluate(() => [location.href, typeof window.require, typeof window.process, window.nebelDesktop.steam.aktiv]),
    ['app://nebelakten/index.html', 'undefined', 'undefined', false]);
  assert.equal(await page.evaluate(() => !!navigator.serviceWorker?.controller), false);
  assert.equal(await page.evaluate(async () => navigator.serviceWorker ? (await navigator.serviceWorker.getRegistrations().catch(() => [])).length : 0), 0);
  log('Sandbox, feste Herkunft, Steam-aus-Fallback und kein Service Worker bestätigt.');

  // Nur messen: echte AudioContexts/Oszillatoren bleiben unverändert nutzbar; kein Spiel-Debugzugriff.
  await page.addInitScript(() => {
    window.__qaAudio = [];
    window.__qaToene = 0;
    const Native = window.AudioContext;
    window.AudioContext = class extends Native {
      constructor(...args) { super(...args); window.__qaAudio.push(this); }
      createOscillator() {
        const o = super.createOscillator(), start = o.start.bind(o);
        o.start = (...args) => { window.__qaToene++; return start(...args); };
        return o;
      }
    };
  });
  await page.reload();
  await sichtbar('#ui button[data-act="new"]');
  await warte(() => window.__qaAudio.some(c => c.state === 'running') && window.__qaToene > 5);
  assert.equal(await imSpiel(() => navigator.userActivation.hasBeenActive), false);
  log('Titelmusik: laufender AudioContext und geplante Töne vor der ersten Nutzereingabe.');
  await foto('titel.png');

  await vollbild(true);
  await page.keyboard.press('F11'); await vollbild(false);
  await page.keyboard.press('Alt+Enter'); await vollbild(true);
  await klick('#ui button[data-act="options"]');
  await klick('#ui button[data-act="fullscreen"]'); await vollbild(false);
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].webContents.executeJavaScript('document.documentElement.requestFullscreen()', true));
  await vollbild(true);
  await page.keyboard.press('F11'); await vollbild(false);
  assert.equal(await page.evaluate(() => !!document.fullscreenElement), false);
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].setSize(1100, 650));
  log('F11, Alt+Enter, Menüknopf und DOM-Vollbild wechseln gemeinsam; DOM-Vollbild bleibt nicht hängen.');

  await klick('#ui button[data-act="back"]');
  await klick('#ui button[data-act="new"]');
  await klick('#ui button[data-act="grad_normal"]');
  // „Ich mache mich auf den Weg“ per Text suchen und markieren, damit klick() ihn über einen festen Selektor findet.
  const losMarkieren = () => page.evaluate(() => { const b = [...document.querySelectorAll('#ui button')].find(b => /Ich mache mich auf den Weg/.test(b.textContent));
    if (b) b.setAttribute('data-qa', 'los'); return !!b; });
  const LOS = '#ui button[data-qa="los"]';
  const bis = Date.now() + 45000;
  while (!((await losMarkieren()) && (await istSichtbar(LOS))) && Date.now() < bis) {
    await page.evaluate(() => {
      const ok = b => { const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(b).visibility !== 'hidden'; };
      const weiter = [...document.querySelectorAll('#ui button[data-act="it-skip"], #ui button.next, #ui .choices button')].find(ok);
      weiter?.click();
    });
    await pause(300);
  }
  await klick(LOS);
  await warte(() => {
    const s = JSON.parse(localStorage.getItem('nebelakten-save'));
    return s?.flags?.includes('briefed_01') && s.position && !document.querySelector('#ui .dialogue');
  });
  const anfang = await stand();
  assert.equal(anfang.map, 'revier');
  await pause(300);
  await page.keyboard.down('KeyS'); await pause(600); await page.keyboard.up('KeyS');
  const tastatur = await gespeichert(anfang.position, true);
  log(`Kapitel 1 startet; Tastatur bewegt die Figur: ${JSON.stringify(anfang.position)} → ${JSON.stringify(tastatur.position)}.`);

  // Chromium-Gamepad-Eingabe simulieren; die tatsächliche Hardware-Abnahme bleibt separat erforderlich.
  await page.evaluate(() => {
    window.__qaPad = { id: 'QA Standard Gamepad', index: 0, connected: true, mapping: 'standard',
      axes: [0, -1, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })), timestamp: performance.now() };
    Object.defineProperty(navigator, 'getGamepads', { value: () => [window.__qaPad] });
    const event = new Event('gamepadconnected');
    Object.defineProperty(event, 'gamepad', { value: window.__qaPad });
    window.dispatchEvent(event);
  });
  await pause(500);
  await page.evaluate(() => { window.__qaPad.axes[1] = 0; });
  const pad = await gespeichert(tastatur.position, true);
  log(`Simulierter Gamepad-Stick bewegt die Figur: ${JSON.stringify(tastatur.position)} → ${JSON.stringify(pad.position)}.`);
  await foto('kapitel1.png');
  const raw = await page.evaluate(() => localStorage.getItem('nebelakten-save'));
  await app.close(); app = null;

  // Nur das selbst gebaute CI-Artefakt innerhalb von desktop/release verschieben und anschließend zurücklegen.
  await rename(original, verschoben); umbenannt = true;
  await rename(join(verschoben, 'Nebelakten.exe'), join(verschoben, 'Nebelakten-umbenannt.exe'));
  await starten(join(verschoben, 'Nebelakten-umbenannt.exe'));
  assert.equal(await app.evaluate(({ app }) => app.getPath('userData')), info.userData);
  assert.equal(await page.evaluate(() => localStorage.getItem('nebelakten-save')), raw);
  await vollbild(false);
  const bounds = await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].getNormalBounds());
  assert.equal(bounds.width, 1100); assert.equal(bounds.height, 650);
  await klick('#ui button[data-act="continue"]');
  await sichtbar('#ui button[data-act="continue"]', false);
  await pause(6000);
  const geladen = await gespeichert(pad.position);
  assert.equal(geladen.map, pad.map);
  assert.equal(geladen.money, pad.money);
  assert.ok(geladen.flags.includes('briefed_01'));
  log('Speichern, Schließen, umbenannte Exe im verschobenen Ordner, Neustart und Fortsetzen: Stand und Fenstergröße erhalten.');
  assert.deepEqual(fehler, []);
  log('Desktop-Abnahme bestanden; keine Rendererfehler. Echtes Gamepad, Steam/Overlay und Remote Play Together bleiben manuelle Hardwaretests.');
} catch (error) {
  log(`FEHLER: ${error.stack}`);
  if (app) log(`Fenster: ${app.windows().map(p => p.url()).join(', ')}`);
  if (page && !page.isClosed()) {
    const diag = await page.evaluate(() => ({
      desktop: typeof window.nebelDesktop, boot: document.querySelector('#boot')?.className ?? null,
      knoepfe: [...document.querySelectorAll('#ui button')].slice(0, 12).map(b => `${b.dataset.act}:${b.getBoundingClientRect().width}x${b.getBoundingClientRect().height}`),
      ui: (document.querySelector('#ui')?.outerHTML ?? '').slice(0, 600), groesse: [innerWidth, innerHeight], sichtbar: document.visibilityState,
      neu: (() => { const b = document.querySelector('#ui button[data-act="new"]'); if (!b) return null; const r = b.getBoundingClientRect();
        const kette = []; for (let e = b; e; e = e.parentElement) { const c = getComputedStyle(e); kette.push(`${e.tagName}.${e.className}:${c.visibility}/${c.display}/${c.opacity}/${c.contentVisibility}`); }
        return { anzahl: document.querySelectorAll('#ui button[data-act="new"]').length, check: b.checkVisibility?.(), rect: [r.x, r.y, r.width, r.height], oben: document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.outerHTML.slice(0, 120), kette }; })(),
    })).catch(e => `evaluate: ${e.message}`);
    log(`Diagnose: ${JSON.stringify(diag)}`);
    const raf = await page.evaluate(() => new Promise(ok => { let n = 0; const f = () => { n++; requestAnimationFrame(f); }; requestAnimationFrame(f); setTimeout(() => ok(n), 1000); })).catch(e => e.message);
    const fs = await app.evaluate(({ BrowserWindow }) => { const w = BrowserWindow.getAllWindows()[0]; return { voll: w.isFullScreen(), sichtbar: w.isVisible(), fokus: w.isFocused(), min: w.isMinimized(), bounds: w.getBounds() }; }).catch(e => e.message);
    log(`rAF pro Sekunde: ${raf}; Fenster: ${JSON.stringify(fs)}`);
  }
  log(`Fehler: ${JSON.stringify(fehler)}`);
  log(`stderr: ${protokoll.join('').slice(-1500)}`);
  if (app) await foto('fehler.png').catch(() => {});
  process.exitCode = 1;
} finally {
  await app?.close().catch(() => {});
  if (umbenannt) {
    await rename(join(verschoben, 'Nebelakten-umbenannt.exe'), join(verschoben, 'Nebelakten.exe')).catch(() => {});
    await rename(verschoben, original);
  }
  await writeFile(join(out, 'protokoll.txt'), [...protokoll, ...fehler].join('\n') + '\n');
}
