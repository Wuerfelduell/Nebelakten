// Kampf-Sweep: jede Begegnung einmal im echten Browser starten, ein paar Sekunden vom Rauchtest-Bot kämpfen lassen,
// dann abbrechen. Sammelt Seiten-/Konsolenfehler, 404 und Kämpfe, die nicht starten oder nicht schließen.
// Aufruf (nach `npm run build`):
//   node tools/kampfsweep/kampfsweep.mjs ergebnis.json [von] [bis] [port] [solo|koop]
// Alle ~917 Begegnungen dauern auf 4 Kernen gut eine Stunde; in mehreren Teilen parallel (von/bis, eigener Port) schneller.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [, , outFile = 'kampfsweep-ergebnis.json', startArg = '0', endArg = '99999', portArg = '4330', modus = 'solo'] = process.argv;
const port = +portArg, url = `http://localhost:${port}/`;
const server = spawn('npx', ['vite', 'preview', '--port', String(port), '--strictPort'], { stdio: 'ignore', detached: true });
for (let i = 0; i < 100; i++) { try { if ((await fetch(url)).ok) break; } catch {} await new Promise(r => setTimeout(r, 300)); }
const BOT = readFileSync(new URL('../rauchtest/kampfbot.js', import.meta.url), 'utf8');
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
await ctx.addInitScript(BOT);
await ctx.addInitScript(() => { window.__alleBilderSofort = true; });
const page = await ctx.newPage();
page.setDefaultTimeout(60000);
let cur = 'boot';
const errs = [];
page.on('pageerror', e => errs.push({ enc: cur, t: 'PAGE ' + e.message + ' ' + (e.stack ?? '').split('\n').slice(1, 4).join(' | ') }));
page.on('console', m => { const x = m.text(); if ((m.type() === 'error' || m.type() === 'warning') && !/GL Driver|willRead|supabase|ERR_|Failed to load resource/i.test(x)) errs.push({ enc: cur, t: m.type() + ' ' + x }); });
page.on('response', r => { if (r.status() >= 400 && r.url().startsWith(`http://localhost:${port}`)) errs.push({ enc: cur, t: 'HTTP ' + r.status() + ' ' + r.url() }); });
await page.goto(url);
await page.waitForFunction(() => window.__nebel?.ui && !window.__nebel.ui.booting && window.__nebel.ui.modal === 'title', null, { timeout: 300000 });
if (modus === 'koop') { await page.click('#ui button[data-act="koop"]'); await page.click('#ui button[data-act="new2"]'); }
else await page.click('#ui button[data-act="new"]');
await page.click('#ui button[data-act="grad_normal"]');
for (let i = 0; i < 80; i++) {
  if (await page.evaluate(() => window.__nebel.scene()?.player && window.__nebel.ui.modal !== 'title')) break;
  const btn = await page.$('#ui button.next:visible, #ui .choices button:visible');
  if (btn) await btn.click({ timeout: 2000 }).catch(() => {});
  await page.waitForTimeout(300);
}
await page.evaluate(() => { const s = window.__nebel.state; s.flags.add('training_done'); s.flags.add('training_nach'); window.__nebel.ui.close(); });
const ids = await page.evaluate(() => Object.keys(window.__nebel.content.encounters));
const liste = ids.slice(+startArg, +endArg);
console.log('Begegnungen', ids.length, 'prüfe', liste.length);
const haenger = [];
let n = 0;
for (const id of liste) {
  cur = id; n++;
  if (n % 50 === 0) console.log(n, id, errs.length);
  try {
    await page.evaluate(() => { const ui = window.__nebel.ui; if (ui.modal && ui.modal !== 'combat') ui.close(); });
    await page.evaluate((id) => { const s = window.__nebel.state; s.hp = s.maxHp ?? s.hp; window.__nebel.scene().kampfStartet = false; window.__nebel.scene().leaving = false; window.__nebel.scene().startCombat(id); }, id);
    const ok = await page.waitForFunction(() => window.__nebel.ui.modal === 'combat' && window.__nebel.ui.combatScene?.combat, null, { timeout: 8000 }).then(() => true).catch(() => false);
    if (!ok) { haenger.push(id + ' (kein Kampf, Fenster ' + await page.evaluate(() => window.__nebel.ui.modal) + ')'); await page.evaluate(() => window.__nebel.ui.close?.()); continue; }
    await page.evaluate(() => { window.__bot?.stop(); window.__bot = window.__smokeBot(); });
    await page.waitForTimeout(3500);
    await page.evaluate(() => {
      window.__bot.stop();
      const cs = window.__nebel.ui.combatScene; if (!cs?.combat) return;
      if (!cs.combat.outcome) cs.combat.outcome = 'fled';
      if (cs.phase !== 'over') cs.over();
      cs.leave();
    });
    const zu = await page.waitForFunction(() => window.__nebel.ui.modal !== 'combat' && !window.__nebel.scene()?.scene.isActive('combat'), null, { timeout: 8000 }).then(() => true).catch(() => false);
    if (!zu) { haenger.push(id + ' (Kampf schließt nicht)'); await page.evaluate(() => { const g = window.__nebel.game; g.scene.getScenes(true).filter(s => s.sys.settings.key !== 'world' && /combat/i.test(s.sys.settings.key)).forEach(s => s.scene.stop()); window.__nebel.ui.close?.(); }); }
    await page.waitForTimeout(200);
  } catch (e) { haenger.push(id + ' EXC ' + e.message.split('\n')[0]); }
}
writeFileSync(outFile, JSON.stringify({ errs, haenger }, null, 1));
console.log('fertig', 'Fehler', errs.length, 'Hänger', haenger.length);
await browser.close(); process.kill(-server.pid);
