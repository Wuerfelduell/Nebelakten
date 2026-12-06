// Online-Koop: Gast lädt die Seite neu (F5/Absturz) und kommt mit demselben Code auf seinen Platz zurück; regulär Verlassen erneuert den Code.
// Voraussetzung: npx vite --port 5199 --strictPort, dann node tools/net/koop_rueckkehr.mjs
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const BASE = 'http://localhost:5199/?netlocal=1';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required','--disable-renderer-backgrounding','--disable-background-timer-throttling'] });
const ctx = await browser.newContext({ viewport: { width: 960, height: 540 } });
const ready = () => window.__nebel?.ui?.net && window.__nebel.ui.modal === 'title' && !window.__nebel.ui.booting;
const host = await ctx.newPage(); const guest = await ctx.newPage();
for (const p of [host, guest]) { await p.bringToFront(); await p.goto(BASE); await p.waitForFunction(ready, null, { timeout: 90000 }); }
const t = (p) => p.evaluate(() => [...document.querySelectorAll('.tm-notice,.net-notice,.net-ended')].map(e=>e.innerText).join(' | '));
// Gast: falscher Code über die Oberfläche
const join = async (c) => { await guest.evaluate(() => window.__nebel.ui.showTitle('join')); await guest.fill('.net-code-input', c); await guest.press('.net-code-input', 'Enter'); };
// Host öffnet Raum
const code = await host.evaluate(async () => { const ui = window.__nebel.ui; const h = ui.net.makeHost(()=>{}); ui.netHost = h; await h.open(); return h.code; });
await join(code);
const st = () => guest.evaluate(() => window.__nebel?.ui?.netGuestConn?.status);
for (let i=0;i<40 && (await st())!=='connected';i++) await sleep(500);
console.log('verbunden:', await st());
await sleep(3000);
// Gast lädt die Seite neu (Absturz/F5)
await guest.reload(); await guest.waitForFunction(ready, null, { timeout: 90000 });
await sleep(2000);
console.log('Host nach Reload:', await host.evaluate(() => { const h=window.__nebel.ui.netHost; return [h.status, h.info, h.code, !!h.bound, h.guest]; }), 'alter Code', code);
console.log('Ansicht nach Reload:', await guest.evaluate(() => [window.__nebel.ui.titleView, document.querySelector('.net-code-input')?.value]), await t(guest));
await guest.press('.net-code-input', 'Enter');
for (let i=0;i<40 && !['connected','full','notfound'].includes(await st());i++) await sleep(500);
console.log('Wiederbeitritt nach Reload:', await st(), '|', await t(guest));
console.log('Host danach:', await host.evaluate(() => { const h=window.__nebel.ui.netHost; return [h.status, h.code]; }));
// Regulär verlassen über das Gast-Menü: neuer Code, kein Rückkehrangebot
await guest.evaluate(() => window.__nebel.ui.netGuestConn.leaveToTitle());
await sleep(1500); await guest.waitForFunction(() => window.__nebel?.ui?.modal === 'title' && !window.__nebel.ui.booting, null, { timeout: 90000 });
console.log('Nach Verlassen:', await guest.evaluate(() => window.__nebel.ui.titleView), await host.evaluate(() => { const h=window.__nebel.ui.netHost; return [h.status, h.info, h.code]; }));
await browser.close();
