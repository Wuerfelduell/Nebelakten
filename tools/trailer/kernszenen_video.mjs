// Nimmt jede Kernszene im echten Abspieler auf (Playwright-Video), schneidet je Szene ein MP4.
// node tools/trailer/kernszenen_video.mjs <zielordner>
import { chromium } from 'playwright';
import { preview } from 'vite';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, renameSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spielStarten } from './start.mjs';

const ziel = resolve(process.argv[2] ?? 'kernszenen-video');
mkdirSync(ziel, { recursive: true });
const roh = join(ziel, '_roh'); mkdirSync(roh, { recursive: true });
const server = await preview({ preview: { port: 4179, strictPort: true } });
const origin = 'http://localhost:4179' + (server.config.base ?? '/').replace(/\/$/, '');
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 960, height: 540 }, recordVideo: { dir: roh, size: { width: 960, height: 540 } } });
const page = await ctx.newPage();
const t0 = Date.now();
await spielStarten(page, origin);
const liste = process.env.KS_IDS.split(',');
const marken = [];
for (const id of liste) {
  const a = (Date.now() - t0) / 1000;
  console.error('vorher offen:', await page.evaluate(() => window.__nebel.ui.modal + ' booting=' + window.__nebel.ui.booting));
  await page.evaluate((id) => {
    const n = window.__nebel;
    for (let i = 0; i < 5 && n.ui.modal; i++) n.ui.close();
    n.ui.zwischenszene(n.kernszene(id), () => {});
  }, id);
  await page.waitForFunction(() => window.__nebel.ui.modal === 'zwischenszene', null, { timeout: 20000 });
  // nichts drücken: Szene läuft von allein durch (Lesedauer)
  await page.waitForFunction(() => window.__nebel.ui.modal !== 'zwischenszene', null, { timeout: 180000, polling: 200 });
  marken.push({ id, a, b: (Date.now() - t0) / 1000 });
  await page.waitForTimeout(400);
}
await ctx.close(); await browser.close(); server.httpServer.close();
const datei = join(roh, readdirSync(roh).find((f) => f.endsWith('.webm')));
for (const m of marken) {
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(m.a - 0.3), '-to', String(m.b + 0.2), '-i', datei, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', join(ziel, `${m.id}.mp4`)]);
}
console.log(JSON.stringify(marken));
