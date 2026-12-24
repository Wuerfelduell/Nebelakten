// Gemeinsame Bühne für PQ A3 und A4. Eigener, flüchtiger Kontext je Lauf.
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { protokoll, url } from './log.mjs';

export async function pruefen(art, sprache, lauf) {
  const ordner = 'docs/qa/codex_PQ';
  mkdirSync(ordner, { recursive: true });
  const browser = await chromium.launch({ args: ['--disable-gpu', '--disable-webgl'] });
  const daten = { sprache, pc: '1280×720', faelle: [] };
  const schreiben = () => writeFileSync(ordner + '/' + art + '-' + sprache + '.json', JSON.stringify(daten, null, 2) + '\n');
  try {
    let ort = art + ' ' + sprache + ' Start';
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 },
      locale: sprache === 'en' ? 'en-US' : 'de-DE' });
    page.setDefaultTimeout(180000);
    daten.fehler = await protokoll(page, () => ort);
    await page.addInitScript(lang => {
      localStorage.setItem('nebelakten-lang', lang);
      localStorage.setItem('nebelakten-zugang', JSON.stringify({ tipps: 'aus', ruhe: 'voll' }));
    }, sprache);
    const ziel = new URL(url);
    ziel.searchParams.set('sw', 'aus');
    ziel.searchParams.set('training', 'aus');
    ziel.searchParams.set('einstieg', 'training');
    await page.goto(ziel.href, { waitUntil: 'commit', timeout: 120000 });
    const zeit = { timeout: 240000 };
    await page.waitForFunction(() => window.__nebel?.ui.modal === 'title' && !window.__nebel.ui.booting, null, zeit);
    daten.titelknopf = await page.locator('#ui [data-act="new"]').innerText();
    await page.keyboard.press('Shift');
    await page.locator('#ui [data-act="new"]').evaluate(knopf => knopf.click());
    await page.locator('#ui [data-act="grad_normal"]').evaluate(knopf => knopf.click());
    await page.waitForFunction(() => window.__nebel.scene()?.player && window.__nebel.state.flags.has('training_nach')
      && !document.querySelector('.ladebild'), null, zeit);
    if (!await page.evaluate(l => document.documentElement.lang === l, sprache)) throw new Error('Sprache stimmt nicht');
    if (art === 'kampf' || art === 'kampf-zwei') {
      await page.evaluate(() => {
        const n = window.__nebel;
        if (n.nachladen().fertigMs == null) n.scene().kampfbilderAbwarten(() => {});
      });
      await page.waitForFunction(() => window.__nebel.nachladen().fertigMs != null && !window.__nebel.scene().kampfWartet,
        null, { polling: 500, timeout: 600000 });
    }
    await page.evaluate(() => {
      const n = window.__nebel;
      for (let i = 0; i < 5 && n.ui.modal; i++) n.ui.close();
      n.scene().scene.pause();
    });
    const fall = async (id, schritt) => {
      ort = [art, sprache, id].join(' ');
      const start = Date.now();
      const messung = { id };
      try {
        Object.assign(messung, await schritt());
      } catch (e) {
        messung.abbruch = e.message;
        process.exitCode = 1;
      }
      messung.ms = Date.now() - start;
      daten.faelle.push(messung);
      schreiben();
      console.log(ort, messung.abbruch ?? messung.ms);
    };
    await lauf(page, fall, daten);
    daten.enFehlt = await page.evaluate(() => Object.keys(JSON.parse(window.__i18nMissing())));
  } finally {
    schreiben();
    await browser.close();
  }
}
