// Steam-Screenshots aus K1–K3: dieselben Szenen wie der Trailer (tools/trailer/szenen.mjs),
// aber als Bild des ganzen Fensters mit HUD und Menüs in 1920 × 1080.
// Standard Englisch: Auf Steam nur Bilder mit englischer Oberfläche, kein Starling (Seb 16.12.: Spoiler).
// Pro Szene entstehen mehrere Kandidaten (<id>_<n>.png); die Auswahl für den Shop liegt in docs/steam/screenshots/.
import { chromium } from 'playwright';
import { preview } from 'vite';
import { access, mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { beobachte, spielStarten } from '../trailer/start.mjs';
import { szenen } from '../trailer/szenen.mjs';

const { values } = parseArgs({ options: {
  nur: { type: 'string' }, sprache: { type: 'string', default: 'en' }, bilder: { type: 'string', default: '6' },
} });
if (!['de', 'en'].includes(values.sprache)) throw new Error('--sprache erwartet de oder en');
const anzahl = Number(values.bilder);
if (!Number.isInteger(anzahl) || anzahl < 1 || anzahl > 20) throw new Error('--bilder erwartet 1 bis 20');
const ids = values.nur?.split(',');
const auswahl = szenen.filter(s => !ids || ids.includes(s.id));
if (!auswahl.length) throw new Error('Unbekannte Szene. Verfügbar: ' + szenen.map(s => s.id).join(', '));
const ziel = resolve('steam-screenshots', values.sprache);

await access('dist/index.html').catch(() => { throw new Error('Die Spielvorschau fehlt. Zuerst npm run build ausführen.'); });
await mkdir(ziel, { recursive: true });
const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
const origin = 'http://127.0.0.1:' + server.httpServer.address().port;
const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const bericht = [];
let spiel;
try {
  for (const szene of auswahl) {
    const zeile = { szene: szene.id, bilder: 0, fehler: [] };
    bericht.push(zeile);
    console.log('Screenshots:', szene.titel);
    try {
      if (!spiel) {
        // 960 × 540 mit doppelter Pixeldichte ergibt genau 1920 × 1080, das Spiel skaliert ganzzahlig.
        const ctx = await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 2, serviceWorkers: 'block' });
        const page = await ctx.newPage();
        page.setDefaultTimeout(30000);
        const sammel = { liste: zeile.fehler };
        beobachte(page, origin, m => sammel.liste.push(m));
        const nebel = await spielStarten(page, origin, values.sprache);
        spiel = { ctx, page, nebel, sammel, startstand: await nebel.evaluate(({ state }) => state.serialize()) };
      }
      spiel.sammel.liste = zeile.fehler;
      const { page, nebel, startstand } = spiel;
      await nebel.evaluate(({ state, ui }, stand) => { ui.close(); if (!state.load(stand)) throw new Error('Startstand fehlt'); }, startstand);
      await szene.aufbau(nebel, page);
      // Meldungen (Zeitung, Lexikon) und der E-Hinweis stapeln sich sonst über dem Bild; das HUD bleibt.
      await page.addStyleTag({ content: '.toasts, .prompt { visibility: hidden !important; }' });
      await page.waitForTimeout(600);
      const takt = szene.dauer * 1000 / anzahl;
      const bilder = (async () => {
        for (let n = 1; n <= anzahl; n++) {
          await page.waitForTimeout(takt);
          await writeFile(join(ziel, `${szene.id}_${n}.png`), await page.screenshot({ type: 'png' }));
          zeile.bilder++;
        }
      })();
      await Promise.all([szene.ablauf(nebel, page), bilder]);
    } catch (e) { zeile.fehler.push(e.message); }
    if (szene.encounter || zeile.fehler.length) { await spiel?.ctx.close(); spiel = null; }
  }
} finally {
  await browser.close();
  await server.close();
}
console.log('\nSzene | Bilder | Fehler');
for (const z of bericht) console.log([z.szene, z.bilder, [...new Set(z.fehler)].join(', ') || '–'].join(' | '));
if (bericht.some(z => z.fehler.length)) process.exitCode = 1;
