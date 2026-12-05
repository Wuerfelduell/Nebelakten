// Ladezeit-Messung: liefert dist/ wie GitHub Pages aus (Text gzip, Bilder/Klänge roh) und misst den ersten Besuch
// bis zum spielbereiten Titelbild (ui.booting false) sowie alles, was bis dahin und bis zum Ende des Nachladens übers Netz ging.
//   npx vite build && node tools/ladezeit/messen.mjs [Name]
// Profile: Desktop (ungedrosselt) und Handy (CPU 4×, 20 Mbit/s, 40 ms). Umgebung: ONLY=desktop|handy, LANG=en, RUNS=n
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { join, extname, normalize } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(process.cwd() + '/');
const { chromium } = require('playwright');

const LABEL = process.argv[2] ?? 'run';
const ROOT = join(process.cwd(), 'dist');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png',
  '.webp': 'image/webp', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };
const TEXT = new Set(['.html', '.js', '.css', '.json', '.webmanifest']);
const gz = new Map();
const server = createServer(async (req, res) => {
  const p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^\/+/, '') || 'index.html';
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
  handy: { ctx: { viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, cpu: 4,
    net: { offline: false, latency: 40, downloadThroughput: 20e6 / 8, uploadThroughput: 5e6 / 8 } },
};
const browser = await chromium.launch();
const mb = (b) => (b / 1e6).toFixed(1);

async function lauf(name) {
  const pr = PROFILE[name];
  const ctx = await browser.newContext(pr.ctx);
  if (process.env.LANG_EN || process.env.LANG === 'en') await ctx.addInitScript(() => localStorage.setItem('nebelakten-lang', 'en'));
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  if (pr.net) await cdp.send('Network.emulateNetworkConditions', pr.net);
  if (pr.cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: pr.cpu });
  let bytes = 0, files = 0, js = 0;
  const seen = new Map();
  cdp.on('Network.responseReceived', (e) => seen.set(e.requestId, e.response.url));
  cdp.on('Network.loadingFinished', (e) => { const u = seen.get(e.requestId) ?? ''; if (!/^https?:/.test(u)) return; bytes += e.encodedDataLength; files++; if (/\.js$/.test(u)) js += e.encodedDataLength; }); // nur echte Anfragen (keine data:-Bilder aus den Sammelpaketen)
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message.slice(0, 160)));
  const t0 = Date.now();
  await page.goto(BASE + '?sw=aus', { waitUntil: 'commit' });
  await page.waitForFunction(() => window.__nebel?.ui && !window.__nebel.ui.booting, null, { timeout: 300000, polling: 100 });
  const bereit = Date.now() - t0;
  const atBoot = { bytes, files, js };
  await page.waitForFunction(() => window.__nebel.nachladen?.()?.fertigMs != null, null, { timeout: 600000, polling: 500 }).catch(() => {});
  const fertig = Date.now() - t0;
  await page.waitForTimeout(1500);
  const r = { profil: name, bereitS: +(bereit / 1000).toFixed(1), bootMB: +mb(atBoot.bytes), bootDateien: atBoot.files, jsMB: +mb(atBoot.js),
    nachgeladenS: +(fertig / 1000).toFixed(1), gesamtMB: +mb(bytes), gesamtDateien: files, fehler: errs.length ? errs : undefined };
  await ctx.close();
  return r;
}

const runs = Number(process.env.RUNS ?? 1);
for (const name of (process.env.ONLY?.split(',') ?? ['desktop', 'handy'])) {
  for (let i = 0; i < runs; i++) console.log(LABEL, JSON.stringify(await lauf(name)));
}
await browser.close();
server.close();
