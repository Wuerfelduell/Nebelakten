// Kleine DOM-Messung am Original der Methode. Im leeren Chromium-Dokument,
// ohne Spieleinstieg, ohne Netzzugriffe. Aufruf: node tools/qa/pq/hud.mjs <Basis-Commit>
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const basis = process.argv[2] ?? 'main';
const pfad = 'src/ui/Ui.js';
const quellen = [execFileSync('git', ['show', basis + ':' + pfad], { encoding: 'utf8' }), readFileSync(pfad, 'utf8')];
const browser = await chromium.launch({ args: ['--disable-gpu', '--disable-webgl'] });
try {
  const page = await browser.newPage();
  for (const [i, src] of quellen.entries()) {
    const start = src.indexOf('  setPrompt(text');
    if (start < 0) throw Error('setPrompt nicht gefunden');
    const fn = src.slice(start, src.indexOf('\n  }', start) + 4);
    await page.addScriptTag({ content: 'window.ui' + i + ' = {' + fn + '};' });
  }
  const daten = await page.evaluate(() => {
    const root = document.body;
    root.innerHTML = '<div class="hud">' + '<span>Wert</span>'.repeat(35) + '</div>'
      + '<button class="prompt hidden"></button><button class="prompt prompt2 hidden"></button>';
    const uis = [window.ui0, window.ui1].map(ui => ({ ...ui, $: sel => root.querySelector(sel), root, modal: null }));
    const el = uis[0].$('.prompt');
    const m = new MutationObserver(() => {});
    const daten = uis.map(() => ({ ms: [], mutationen: 0 }));
    for (const ui of uis) for (let i = 0; i < 5000; i++) ui.setPrompt(null);
    m.observe(el, { attributes: true });
    for (let r = 0; r < 31; r++) for (const ix of r % 2 ? [1, 0] : [0, 1]) {
      const ui = uis[ix], t = performance.now();
      for (let i = 0; i < 5000; i++) ui.setPrompt(null);
      daten[ix].ms.push(Math.round(100 * (performance.now() - t)) / 100);
      daten[ix].mutationen += m.takeRecords().length;
    }
    return daten.map(d => ({ ...d, median: d.ms.toSorted((a, b) => a - b)[15] }));
  });
  console.log(JSON.stringify(daten));
} finally { await browser.close(); }
