// Zeit bis zur ersten Bedienung: bedienbares Titelmenü und erster steuerbarer Schritt (neues Spiel bzw. Fortsetzen),
// je Profil (Handy gedrosselt / Desktop), Sprache (DE / EN) und Besuch (kalt = leerer Speicher, warm = Service Worker hat alles).
//   npx vite build && node tools/ladezeit/interaktion.mjs [Name]
// Umgebung: DIST=pfad (sonst dist/)  ONLY=handy,desktop  SPRACHEN=de,en  RUNS=n  BESUCH=kalt,warm  OFFLINE=1 (zusätzlich: warmer Besuch ohne Netz, Fortsetzen)
// Liefert dist/ wie GitHub Pages aus (Text gzip). Ausgabe je Lauf eine JSON-Zeile, am Ende Mittelwerte als Tabelle.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { join, extname, normalize } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(process.cwd() + '/');
const { chromium } = require('playwright');

const LABEL = process.argv[2] ?? 'lauf';
const ROOT = process.env.DIST ?? join(process.cwd(), 'dist');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png',
  '.webp': 'image/webp', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };
const TEXT = new Set(['.html', '.js', '.css', '.json', '.webmanifest']);
const gz = new Map();
const server = createServer(async (req, res) => {
  const p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^[\\/]+/, '') || 'index.html';
  const f = join(ROOT, p);
  try { if (!(await stat(f)).isFile()) throw 0; } catch { res.writeHead(404); res.end(); return; }
  const ext = extname(f);
  let body = await readFile(f);
  const head = { 'Content-Type': TYPES[ext] ?? 'application/octet-stream', 'Cache-Control': 'max-age=600' };
  if (TEXT.has(ext) && /gzip/.test(req.headers['accept-encoding'] ?? '')) {
    if (!gz.has(f)) gz.set(f, gzipSync(body, { level: 6 }));
    body = gz.get(f); head['Content-Encoding'] = 'gzip';
  }
  head['Content-Length'] = body.length;
  res.writeHead(200, head); res.end(body);
}).listen(0);
const BASE = `http://localhost:${server.address().port}/`;

const PROFILE = {
  desktop: { ctx: { viewport: { width: 1280, height: 720 } }, cpu: 1, net: null },
  // Mittelklasse-Handy: CPU 4× langsamer, 20 Mbit/s, 40 ms
  handy: { ctx: { viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, cpu: 4,
    net: { offline: false, latency: 40, downloadThroughput: 20e6 / 8, uploadThroughput: 5e6 / 8 } },
};

// Lange Aufgaben (Hauptthread blockiert > 50 ms) mitschreiben, um Rechenzeit von Wartezeit zu trennen
const BEOBACHTER = () => {
  window.__lt = [];
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push([e.startTime, e.duration]); }).observe({ type: 'longtask', buffered: true }); } catch {}
};

const browser = await chromium.launch();
const sek = (ms) => +(ms / 1000).toFixed(2);

async function drossel(page, pr, offline = false) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  if (pr.net || offline) await cdp.send('Network.emulateNetworkConditions', offline ? { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 } : pr.net);
  if (pr.cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: pr.cpu });
  let bytes = 0, files = 0;
  const seen = new Map();
  cdp.on('Network.responseReceived', (e) => seen.set(e.requestId, e.response.url));
  cdp.on('Network.loadingFinished', (e) => { const u = seen.get(e.requestId) ?? ''; if (!/^https?:/.test(u)) return; bytes += e.encodedDataLength; files++; });
  return () => ({ bytes, files });
}

const menuBereit = () => window.__nebel?.ui && !window.__nebel.ui.booting && window.__nebel.ui.modal === 'title' && !!document.querySelector('#ui button[data-act="new"]');
const weltBereit = () => { const w = window.__nebel?.scene(); return !!(w?.sys.isActive() && w.player) && !document.querySelector('.ladebild:not(.out)'); };

/** Ein Besuch: lädt die Seite, misst bis Menü, dann bis Welt (neues Spiel oder Fortsetzen). */
async function besuch(page, pr, { modus, offline = false, sw = true }) {
  const netz = await drossel(page, pr, offline);
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message.slice(0, 160)));
  const t0 = Date.now();
  await page.goto(BASE + (sw ? '' : '?sw=aus'), { waitUntil: 'commit' });
  await page.waitForFunction(menuBereit, null, { timeout: 300000, polling: 50 });
  const menu = Date.now() - t0;
  const atMenu = netz();
  const info = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    const res = performance.getEntriesByType('resource');
    const mainJs = res.find((r) => /\/assets\/main-.*\.js$/.test(r.name));
    const wb = res.find((r) => /\/assets\/woerterbuch-.*\.js$/.test(r.name));
    const blockiert = window.__lt.reduce((s, [, d]) => s + d, 0);
    const groessteAufgabe = window.__lt.reduce((m, [, d]) => Math.max(m, d), 0);
    return { navStart: nav?.startTime ?? 0, mainJsFertig: mainJs?.responseEnd ?? null, wbFertig: wb?.responseEnd ?? null, blockiert, groessteAufgabe };
  });
  // erster Schritt: neues Spiel (Grad normal) oder Fortsetzen des vorhandenen Stands
  const t1 = Date.now();
  if (modus === 'neu') {
    await page.click('#ui button[data-act="new"]');
    await page.click('#ui button[data-act="grad_normal"]');
  } else {
    await page.click('#ui button[data-act="continue"]');
  }
  await page.waitForFunction(weltBereit, null, { timeout: 300000, polling: 50 });
  const schritt = Date.now() - t1;
  return { menuS: sek(menu), schrittS: sek(schritt), gesamtS: sek(menu + schritt), jsGeladenS: info.mainJsFertig && sek(info.mainJsFertig),
    wbGeladenS: info.wbFertig && sek(info.wbFertig), blockiertS: sek(info.blockiert), groessteS: sek(info.groessteAufgabe),
    netzMB: +(atMenu.bytes / 1e6).toFixed(1), anfragen: atMenu.files, fehler: errs.length ? errs : undefined };
}

// Gleiche Bedingung wie beim Titelmenü, auch wenn bereits andere Plätze belegt sind.
function fortsetzenBereit() {
  const ui = window.__nebel.ui;
  return ui.slots().some(s => s.n === ui.activeSlot() && s.save);
}

// Spielstand für „Fortsetzen“: einmal neues Spiel starten, speichern, localStorage mitnehmen
async function standHolen() {
  const ctx = await browser.newContext(PROFILE.desktop.ctx);
  const page = await ctx.newPage();
  await page.goto(BASE + '?sw=aus', { waitUntil: 'commit' });
  await page.waitForFunction(menuBereit, null, { timeout: 120000 });
  await page.click('#ui button[data-act="new"]');
  await page.click('#ui button[data-act="grad_normal"]');
  await page.waitForFunction(weltBereit, null, { timeout: 120000 });
  await page.waitForFunction(fortsetzenBereit, null, { polling: 500, timeout: 120000 });
  const ls = await page.evaluate(() => Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)])));
  await ctx.close();
  return ls;
}

async function lauf(name, lang, stand) {
  const pr = PROFILE[name];
  const out = [];
  const ctx = await browser.newContext(pr.ctx);
  await ctx.addInitScript(BEOBACHTER);
  await ctx.addInitScript(({ stand, lang }) => {
    if (sessionStorage.getItem('__gesaet')) return; // nur beim ersten Besuch säen, sonst überschreibt es den echten Stand
    sessionStorage.setItem('__gesaet', '1');
    for (const [k, v] of Object.entries(stand)) localStorage.setItem(k, v);
    localStorage.setItem('nebelakten-lang', lang);
  }, { stand, lang });
  const besuche = (process.env.BESUCH ?? 'kalt,warm').split(',');
  // kalt: erster Besuch mit leerem Cache; neues Spiel und Fortsetzen getrennt (je eigene Seite, Cache bleibt beim zweiten nicht leer → nur Fortsetzen kalt)
  let page = await ctx.newPage();
  const kalt = await besuch(page, pr, { modus: 'weiter' });
  if (besuche.includes('kalt')) out.push({ besuch: 'kalt', modus: 'weiter', ...kalt });
  await page.waitForFunction(() => window.__nebel.nachladen?.()?.fertigMs != null, null, { timeout: 600000, polling: 500 }).catch(() => {});
  await page.waitForTimeout(2000);
  await page.close();
  if (besuche.includes('warm')) {
    page = await ctx.newPage();
    out.push({ besuch: 'warm', modus: 'weiter', ...(await besuch(page, pr, { modus: 'weiter' })) });
    await page.close();
    page = await ctx.newPage();
    out.push({ besuch: 'warm', modus: 'neu', ...(await besuch(page, pr, { modus: 'neu' })) });
    await page.close();
  }
  if (process.env.OFFLINE) {
    page = await ctx.newPage();
    const r = await besuch(page, pr, { modus: 'weiter', offline: true }).catch((e) => ({ fehler: [String(e.message).slice(0, 160)] }));
    out.push({ besuch: 'offline', modus: 'weiter', ...r });
    await page.close();
  }
  await ctx.close();
  return out.map((r) => ({ profil: name, sprache: lang, ...r }));
}

const stand = await standHolen();
const alle = [];
const runs = Number(process.env.RUNS ?? 1);
for (const name of (process.env.ONLY ?? 'handy,desktop').split(',')) {
  for (const lang of (process.env.SPRACHEN ?? 'de,en').split(',')) {
    for (let i = 0; i < runs; i++) {
      for (const r of await lauf(name, lang, stand)) { console.log(LABEL, JSON.stringify(r)); alle.push(r); }
    }
  }
}
// Mittelwerte
const gruppen = new Map();
for (const r of alle) { const k = `${r.profil} ${r.sprache} ${r.besuch} ${r.modus}`; if (!gruppen.has(k)) gruppen.set(k, []); gruppen.get(k).push(r); }
const mittel = (xs, f) => { const v = xs.map((x) => x[f]).filter((n) => typeof n === 'number'); return v.length ? +(v.reduce((a, b) => a + b, 0) / v.length).toFixed(2) : '–'; };
console.log(`\n${LABEL}: Profil Sprache Besuch Modus | Menü s | Schritt s | blockiert s | Netz MB | Anfragen`);
for (const [k, xs] of gruppen) console.log(`${k} | ${mittel(xs, 'menuS')} | ${mittel(xs, 'schrittS')} | ${mittel(xs, 'blockiertS')} | ${mittel(xs, 'netzMB')} | ${mittel(xs, 'anfragen')}`);
await browser.close();
server.close();
