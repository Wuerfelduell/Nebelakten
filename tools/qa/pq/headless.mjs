// Fallback für Rechner ohne startfähigen vollständigen Chromium-Kanal.
// node --import ./tools/qa/pq/headless.mjs tools/leistung/desktop_schwach.mjs
import { chromium } from 'playwright';
const launch = chromium.launch.bind(chromium);
chromium.launch = async options => {
  if (options?.channel === 'chromium') options = { ...options, channel: undefined };
  if (process.env.PQ_CANVAS) {
    options = { ...options, args: [...(options?.args ?? []), '--disable-gpu', '--disable-webgl'] };
  }
  const browser = await launch(options);
  // Auf stark ausgelasteten Rechnern nur das Warten auf Bereitschaft verlängern.
  // Die Messfenster, Szenenprüfungen und alle Fehler bleiben unverändert.
  const timeout = Number(process.env.PQ_TIMEOUT);
  if (timeout > 0) {
    const neu = browser.newContext.bind(browser);
    browser.newContext = async (...args) => {
      const ctx = await neu(...args);
      ctx.setDefaultTimeout(timeout);
      ctx.on('page', page => {
        const warte = page.waitForFunction.bind(page);
        page.waitForFunction = (fn, arg, opt) =>
          warte(fn, arg, { ...opt, timeout: Math.max(timeout, opt?.timeout ?? 0) });
      });
      return ctx;
    };
  }
  return browser;
};
