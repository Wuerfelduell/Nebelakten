// node --import ./tools/qa/pq/bot-log.mjs tools/durchspiel/browser.mjs --bis kapitel3_done [--en] http://127.0.0.1:4287/
// Optional mit PQ_VORLADEN=1 am Titel warten, bis der reguläre Hintergrundlader fertig ist.
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { protokoll } from './log.mjs';

const sprache = process.argv.includes('--en') ? 'en' : 'de';
const launch = chromium.launch.bind(chromium);
chromium.launch = async (...args) => {
  const browser = process.env.CANVAS
    ? await launch({ ...args[0], args: ['--disable-gpu', '--disable-webgl'] })
    : await launch(...args);
  const neu = browser.newContext.bind(browser);
  browser.newContext = async (...args) => {
    const context = await neu(...args);
    const seite = context.newPage.bind(context);
    context.newPage = async (...args) => {
      const page = await seite(...args);
      const start = Date.now();
      const fehler = await protokoll(page, () => sprache + ' PC +' + (Date.now() - start) + ' ms');
      // Bei Ablauf der Kartenfrist auch den tatsächlich erreichten Szenenzustand festhalten.
      const auswerten = page.evaluate.bind(page);
      page.evaluate = async (fn, arg) => {
        const ergebnis = await auswerten(fn, arg);
        if (arg?.m && ergebnis === false) {
          const stand = await auswerten(() => {
            const s = window.__nebel.scene();
            return { karte: s.mapDef?.id, physik: !!s.player?.body, status: s.sys.settings.status };
          });
          fehler.push({ art: 'Kartenfrist', ort: arg.m, stand });
        }
        return ergebnis;
      };
      process.once('exit', () => writeFileSync('durchspiel-ergebnis/diagnose.json', JSON.stringify(fehler)));
      if (process.env.PQ_VORLADEN) {
        const goto = page.goto.bind(page);
        page.goto = async (...args) => {
          const response = await goto(...args);
          await page.waitForFunction(() => window.__nebel?.nachladen?.()?.fertigMs != null,
            null, { polling: 500, timeout: 900000 });
          console.log('Kampfbilder am Titel geladen nach', Date.now() - start, 'ms');
          return response;
        };
      }
      return page;
    };
    return context;
  };
  return browser;
};
