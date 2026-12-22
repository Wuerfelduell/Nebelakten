// K1–K3 als Ergänzung zu tools/leistung/messen.mjs (dessen Karten liegen ab K4).
// Für aufgelöste Funktionsnamen mit --sourcemap hidden bauen.
import { readFileSync } from 'node:fs';
import { SourceMap } from 'node:module';
import { basename, join } from 'node:path';
import { chromium } from 'playwright';
import { protokoll, url } from './log.mjs';

const maps = new Map();
function anteile(profile) {
  const sums = new Map();
  const frames = new Map(profile.nodes.map(n => [n.id, n.callFrame]));
  const total = profile.timeDeltas.reduce((a, b) => a + b, 0);
  for (const [i, id] of profile.samples.entries()) {
    const f = frames.get(id);
    if (!f.url?.includes('/assets/')) continue;
    const bundle = basename(new URL(f.url).pathname);
    if (!maps.has(bundle)) {
      const file = join(process.env.DIST || 'dist', 'assets', bundle + '.map');
      try { maps.set(bundle, new SourceMap(JSON.parse(readFileSync(file, 'utf8')))); }
      catch (e) { if (e.code !== 'ENOENT') throw e; maps.set(bundle, null); }
    }
    const p = maps.get(bundle)?.findEntry(f.lineNumber, f.columnNumber);
    const quelle = p?.originalSource?.replace(/^(\.\.\/)+/, '') || bundle;
    const key = quelle + ':' + ((p?.originalLine ?? f.lineNumber) + 1) + ' ' + (p?.name || f.functionName);
    sums.set(key, (sums.get(key) || 0) + profile.timeDeltas[i]);
  }
  return [...sums].sort((a, b) => b[1] - a[1]).slice(0, 25)
    .map(([ort, dauer]) => ({ ort, prozent: +(100 * dauer / total).toFixed(3) }));
}

const browser = await chromium.launch({ args: ['--disable-gpu', '--disable-webgl', '--js-flags=--expose-gc'] });
try {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
  page.setDefaultTimeout(180000);
  let ort = 'Titel';
  const fehler = await protokoll(page, () => ort);
  await page.goto(url + '?sw=aus&training=aus', { waitUntil: 'commit' });
  await page.waitForFunction(() => window.__nebel?.ui && !window.__nebel.ui.booting);
  await page.evaluate(() => {
    const { state, ui } = window.__nebel;
    ui.onNewGame(1, {});
    state.flags.add('briefed_01');
    ui.close();
  });
  await page.waitForFunction(() => window.__nebel.scene()?.player?.body && window.__nebel.nachladen?.()?.fertigMs != null);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Performance.enable');
  if (process.env.PROF) await cdp.send('Profiler.enable');
  const metrik = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
  for (const map of ['nachtmarkt', 'wx_vergessmoor', 'ds_kalkmarkt']) {
    ort = map;
    await page.evaluate(map => {
      const { state, ui, scene } = window.__nebel;
      ui.close();
      state.playTime = map === 'nachtmarkt' ? 1000 : 300;
      state.wetter = () => map === 'nachtmarkt' ? 'regen' : map === 'wx_vergessmoor' ? 'nebel' : 'klar';
      state.map = map;
      state.spawn = 'default';
      state.position = null;
      scene().scene.restart();
    }, map);
    await page.waitForFunction(map => {
      const s = window.__nebel.scene();
      return s?.sys.isActive() && s.player?.body && s.mapDef.id === map;
    }, map);
    await page.waitForTimeout(2000);
    await page.evaluate(() => window.gc());
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    if (process.env.PROF) await cdp.send('Profiler.start');
    const a = await metrik();
    const r = await page.evaluate(async () => {
      const { game, scene, ui } = window.__nebel;
      let start, summe = 0, schritte = 0;
      const vor = () => { start = performance.now(); };
      const nach = () => { if (start) { summe += performance.now() - start; schritte++; start = null; } };
      game.events.on('prestep', vor);
      game.events.on('postrender', nach);
      await new Promise(resolve => setTimeout(resolve, 12000));
      game.events.off('prestep', vor);
      game.events.off('postrender', nach);
      if (!schritte || ui.isBlocking()) throw Error('Keine freie Bewegung in ' + scene().mapDef.id);
      return { map: scene().mapDef.id, schritte, stepAvg: +(summe / schritte).toFixed(2),
        dom: document.getElementsByTagName('*').length, texturen: Object.keys(game.textures.list).length };
    });
    const b = await metrik();
    if (r.map !== map) throw Error('Karte verlassen');
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    const top = process.env.PROF ? anteile((await cdp.send('Profiler.stop')).profile) : [];
    console.log(JSON.stringify({ ...r, scriptMsS: +((b.ScriptDuration - a.ScriptDuration) * 1000 / (b.Timestamp - a.Timestamp)).toFixed(2),
      heapMiB: +(b.JSHeapUsedSize / 2**20).toFixed(2), top, fehler: fehler.splice(0) }));
  }
} finally { await browser.close(); }
