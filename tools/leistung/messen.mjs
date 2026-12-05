// Leistungsmessung im Handy-Profil (844×390, Touch, CPU gedrosselt): Calderwick Quittungsmarkt bei Regen, Koop-Kampf gegen 3 Gegner,
// Varrowmouth Zollhafen bei Flut und Sturm. Aufruf aus dem Repo nach `npx vite build && npx vite preview`:
//   node tools/leistung/messen.mjs http://localhost:4173/ <Name> [Drosselung, Standard 4]
// Umgebung: SECS (Messdauer), ONLY=calderwick,kampf,varrowmouth, PROF=1 (CPU-Profil), TRACE=1 (Chrome-Trace), FLAGS (Chromium-Schalter).
// Hinweis: Headless-Chromium hat keine GPU-Komposition und liest jedes WebGL-Bild zurück (GLES2::ReadPixels, am Handy nicht);
// darum zählen scriptMsS (JS-Zeit je Sekunde), stepAvg, DOM-Knoten und Heap mehr als die absolute Bildrate.
import { createRequire } from 'node:module';
const require = createRequire(process.cwd() + '/');
const { chromium } = require('playwright');

const BASE = process.argv[2] ?? 'http://localhost:4173/';
const LABEL = process.argv[3] ?? 'run';
const RATE = Number(process.argv[4] ?? 4);
const SECS = Number(process.env.SECS ?? 12);
const ONLY = process.env.ONLY?.split(',');

const FLAGS = (process.env.FLAGS ?? '').split(' ').filter(Boolean);
const browser = await chromium.launch({ args: [...FLAGS, '--enable-precise-memory-info', '--js-flags=--expose-gc'] });

async function open(query) {
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.text().startsWith('kampf')) console.log('  ', m.text()); });
  page.on('pageerror', (e) => console.log('  pageerror', e.message.slice(0, 160)));
  await page.goto(BASE + '?sw=aus&training=aus&' + query, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.__nebel?.ui && !window.__nebel.ui.booting && window.__nebel.game?.scene, null, { timeout: 180000, polling: 500 });
  await page.waitForFunction(() => window.__nebel.nachladen?.()?.fertigMs != null, null, { timeout: 180000, polling: 1000 }).catch(() => {});
  await page.evaluate(() => window.__nebel.ui.onNewGame(1, { koop: true }));
  await page.waitForFunction(() => { const s = window.__nebel.scene(); return s?.sys.isActive() && s.player && !s.leaving; }, null, { timeout: 120000, polling: 500 });
  await page.waitForTimeout(2500);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Performance.enable');
  return { ctx, page, cdp };
}

async function measure(page, cdp, name) {
  await page.evaluate(() => window.gc?.());
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE });
  await page.waitForTimeout(1500);
  const met = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
  const m0 = await met();
  if (process.env.PROF) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 }); await cdp.send('Profiler.start'); }
  if (process.env.TRACE) await page.context().browser().startTracing(page, { path: `trace-${LABEL}-${name.split(' ')[0]}.json`, categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'v8.execute', 'blink', 'cc', 'gpu', 'disabled-by-default-devtools.timeline.frame'] });
  const r = await page.evaluate(async (secs) => {
    const g = window.__nebel.game;
    // Zeit je Spielschritt (Update + Zeichnen), gemessen im Spiel selbst
    const steps = [];
    let a0 = 0;
    const pre = () => { a0 = performance.now(); };
    const post = () => { if (a0) steps.push(performance.now() - a0); a0 = 0; };
    g.events.on('prestep', pre); g.events.on('postrender', post);
    const frames = [];
    let last = performance.now();
    const end = last + secs * 1000;
    await new Promise((res) => {
      const f = (t) => { frames.push(t - last); last = t; if (t < end) requestAnimationFrame(f); else res(); };
      requestAnimationFrame(f);
    });
    g.events.off('prestep', pre); g.events.off('postrender', post);
    const sort = (a) => [...a].sort((x, y) => x - y);
    const q = (a, p) => a[Math.min(a.length - 1, Math.floor(a.length * p))];
    const fs = sort(frames), ss = sort(steps);
    let objs = 0, tweens = 0, scenes = [];
    for (const s of g.scene.getScenes(true)) { objs += s.children.list.length; tweens += s.tweens?.getTweens?.().length ?? 0; scenes.push(s.sys.settings.key); }
    return {
      fps: +(frames.length / secs).toFixed(1),
      frameP50: +q(fs, 0.5).toFixed(1), frameP95: +q(fs, 0.95).toFixed(1),
      stepAvg: +(steps.reduce((a, b) => a + b, 0) / steps.length).toFixed(2), stepP95: +q(ss, 0.95).toFixed(2),
      heapMB: +(performance.memory.usedJSHeapSize / 1048576).toFixed(1),
      objs, tweens, scenes: scenes.join('+'),
    };
  }, SECS);
  if (process.env.TRACE) await page.context().browser().stopTracing();
  if (process.env.PROF) { const { profile } = await cdp.send('Profiler.stop'); (await import('node:fs')).writeFileSync(`prof-${LABEL}-${name.split(' ')[0]}.cpuprofile`, JSON.stringify(profile)); }
  const m = await met();
  const per = (k) => +(((m[k] - m0[k]) / SECS) * 1000).toFixed(0); // ms je Sekunde
  r.scriptMsS = per('ScriptDuration'); r.styleLayoutMsS = per('RecalcStyleDuration') + per('LayoutDuration'); r.taskMsS = per('TaskDuration');
  r.nodes = m.Nodes; r.listeners = m.JSEventListeners;
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  console.log(`[${LABEL}] ${name}: ${JSON.stringify(r)}`);
  return r;
}

const out = {};
const want = (n) => !ONLY || ONLY.includes(n);

if (want('calderwick') || want('kampf')) {
  const { ctx, page, cdp } = await open('aufstieg=calderwick&koop=1&pfad=eisen&pfad2=laterne');
  if (want('calderwick')) {
    // belebteste Stadtkarte: Quittungsmarkt
    await page.evaluate(() => window.__nebel.scene().travelTo('cw_quittungsmarkt'));
    await page.waitForFunction(() => { const s = window.__nebel.scene(); return s?.sys.isActive() && s.player && !s.leaving && window.__nebel.state.map === 'cw_quittungsmarkt'; }, null, { timeout: 60000, polling: 500 });
    await page.waitForTimeout(3000);
    await page.evaluate(() => { const st = window.__nebel.state; st.wetter = () => 'regen'; window.__nebel.scene().updateWetterFx(); });
    out.calderwick = await measure(page, cdp, 'Calderwick Quittungsmarkt, Regen, Koop');
  }
  if (want('kampf')) {
    await page.evaluate(() => {
      const s = window.__nebel.scene();
      const st = window.__nebel.state;
      st.awes = () => false;
      const encs = st.content.encounters;
      const ids = [...new Set(Object.entries(st.content.maps).filter(([k]) => k.startsWith('cw_')).flatMap(([, m]) => (m.roamers ?? []).map((d) => d.encounter)).filter((k) => encs[k] && !encs[k].boss))];
      console.log('kampf ids', ids.slice(0, 3).join(','));
      const id = ids[0];
      s.startCombat(id, null, { pack: [{ id: ids[1] ?? id }, { id: ids[2] ?? id }] });
    });
    await page.waitForFunction(() => window.__nebel.game.scene.isActive('combat') && window.__nebel.game.scene.getScene('combat').combat, null, { timeout: 120000, polling: 500 });
    await page.waitForTimeout(3000);
    out.kampf = await measure(page, cdp, 'Koop-Kampf 3 Gegner');
  }
  await ctx.close();
}

if (want('varrowmouth')) {
  const { ctx, page, cdp } = await open('varrowmouth=hafen&flut=1');
  await page.evaluate(() => { const st = window.__nebel.state; st.wetter = () => 'sturm'; window.__nebel.scene().updateWetterFx(); });
  await page.waitForTimeout(1500);
  out.varrowmouth = await measure(page, cdp, 'Varrowmouth Zollhafen, Flut, Sturm, Koop');
  await ctx.close();
}

await browser.close();
console.log('JSON ' + JSON.stringify(out));
