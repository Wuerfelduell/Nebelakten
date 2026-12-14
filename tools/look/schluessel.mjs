// Grafik-Sonde: lädt jede Karte K1–K3, listet alle gezeichneten Texturen und macht eine Übersichtsaufnahme.
// node tools/look/sonde.mjs [--nur map1,map2] [--aus ordner]
import { preview } from 'vite';
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const aus = resolve(arg('--aus', 'look-sonde')); mkdirSync(aus, { recursive: true });
const nur = arg('--nur', '')?.split(',').filter(Boolean);
const server = await preview({ preview: { port: 0 } });
const origin = server.resolvedUrls.local[0].replace(/\/$/, '');
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 960, height: 540 } })).newPage();
page.on('pageerror', e => console.log('Seitenfehler', e.message));
await page.addInitScript(() => localStorage.setItem('nebelakten-zugang', JSON.stringify({ tipps: 'aus', ruhe: 'voll' })));
await page.addInitScript(() => localStorage.setItem('nebelakten-lang', 'de'));
await page.goto(origin + '/?training=aus&einstieg=training', { waitUntil: 'commit', timeout: 120000 });
await page.waitForFunction(() => window.__nebel?.ui.modal === 'title' && !window.__nebel.ui.booting, null, { timeout: 240000 });
await page.locator('#ui [data-act="new"]').evaluate(k => k.click());
await page.locator('#ui [data-act="grad_normal"]').evaluate(k => k.click());
await page.waitForFunction(() => !document.querySelector('.ladebild'), null, { timeout: 120000 });
await page.waitForFunction(() => window.__nebel.scene()?.player && window.__nebel.state.flags.has('training_nach'), null, { timeout: 120000 });
const keys = JSON.parse(process.argv[process.argv.indexOf('--keys') + 1]);
const res = await page.evaluate(async (keys) => {
  const w = window.__nebel.scene(); const out = {};
  for (const k of keys) {
    const t = w.textures.get(k); const src = t?.source?.[0]?.image;
    out[k] = src ? (src.src ?? (src.tagName === 'CANVAS' ? 'canvas' : String(src.constructor?.name))) : null;
  }
  return out;
}, keys);
writeFileSync(resolve(aus, 'schluessel.json'), JSON.stringify(res, null, 1));
await browser.close(); await server.close();
