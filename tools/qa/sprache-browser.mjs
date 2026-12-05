// Nach npm run build gegen eine lokale Vite-Vorschau. Keine Sitzung oder Anmeldung nötig.
import { chromium } from 'playwright';

const url = process.argv[2] ?? 'http://127.0.0.1:4173/';
const browser = await chromium.launch();
const errors = [];
let views = 0;
try {
  const page = await browser.newPage({ serviceWorkers: 'block' });
  await page.addInitScript(() => localStorage.setItem('nebelakten-lang', 'en'));
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => window.__nebel?.ui?.modal === 'title' && !window.__nebel.ui.booting &&
    window.__i18nLookup?.('Neues Spiel'), null, { timeout: 120000 });
  const seen = new Set();
  for (const view of ['main', 'slots', 'extras', 'options', 'controls', 'keys', 'credits', 'grad', 'zugang']) {
    await page.evaluate(view => window.__nebel.ui.showTitle(view), view);
    // Auf Übersetzung der Textknoten durch den MutationObserver warten.
    const result = await page.evaluate(async () => {
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const panel = document.querySelector('#ui .titlemenu');
      if (!panel?.innerText.trim()) throw new Error('Titelmenü leer');
      return { text: panel.innerText, missing: Object.keys(JSON.parse(window.__i18nMissing())) };
    });
    views++;
    if (/\{(?:\d+|[a-z_]+)\}/.test(result.text)) errors.push(view + ': Platzhalter in der Anzeige');
    for (const key of result.missing) {
      if (seen.has(key)) continue;
      seen.add(key);
      console.log(view, JSON.stringify(key));
    }
  }
  console.log(`${views} Titelansichten, ${seen.size} vom Spiel gemeldete Wörterbuch-Kandidaten, ${errors.length} Fehler`);
  if (seen.size || errors.length) process.exitCode = 1;
  for (const e of errors) console.error(e);
} finally {
  await browser.close();
}
