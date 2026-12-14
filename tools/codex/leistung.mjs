import { readFile } from 'node:fs/promises';
import { SourceMap } from 'node:module';
import { basename, join } from 'node:path';
import { chromium } from 'playwright';

const url = new URL(process.env.NEBEL_URL ?? 'http://localhost:3000/');
url.searchParams.set('testmodus', '1');
const viewport = { width: 1280, height: 720 };
const duration = 30_000;

async function heap(cdp) {
  const { usedSize } = await cdp.send('Runtime.getHeapUsage');
  return usedSize;
}

async function sample(page) {
  return page.evaluate(async (duration) => {
    const { game } = window.__nebel;
    const start = performance.now();
    const gaps = [];
    let last = start;
    await new Promise((resolve) => {
      function frame(now) {
        gaps.push(now - last);
        last = now;
        if (now - start >= duration) resolve();
        else requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
    const elapsed = last - start;
    gaps.sort((a, b) => a - b);
    return {
      elapsed,
      frames: gaps.length,
      fps: gaps.length * 1000 / elapsed,
      p95: gaps[Math.ceil(gaps.length * 0.95) - 1],
      textures: game.textures.getTextureKeys().length,
    };
  }, duration);
}

const sourceMaps = new Map();

async function originalPosition(frame) {
  const file = basename(new URL(frame.url).pathname);
  if (!sourceMaps.has(file)) {
    const json = await readFile(join('dist', 'assets', file + '.map'), 'utf8');
    sourceMaps.set(file, new SourceMap(JSON.parse(json)));
  }
  const entry = sourceMaps.get(file).findEntry(frame.lineNumber, frame.columnNumber);
  if (!entry.originalSource?.includes('src/')) return null;
  return entry.originalSource.slice(entry.originalSource.indexOf('src/')) + ':' + (entry.originalLine + 1);
}

async function profile(cdp, page) {
  await cdp.send('Profiler.start');
  await page.waitForTimeout(1500);
  const { profile } = await cdp.send('Profiler.stop');
  const times = new Map();
  for (const [index, nodeId] of (profile.samples ?? []).entries()) {
    times.set(nodeId, (times.get(nodeId) ?? 0) + profile.timeDeltas[index]);
  }
  const nodes = profile.nodes
    .filter(({ id, callFrame }) => times.has(id) && callFrame.url.includes('/assets/main-'))
    .sort((a, b) => times.get(b.id) - times.get(a.id));
  const result = [];
  for (const { id, callFrame } of nodes.slice(0, 5)) {
    const location = await originalPosition(callFrame);
    if (location) result.push({ location, cpuMs: times.get(id) / 1000, function: callFrame.functionName });
  }
  return result;
}

const cities = ['kettlegate', 'wexmoor', 'dunscar', 'calderwick', 'briarholt', 'himmel', 'varrowmouth'];
const anchor = ['ashgrove', 'wx_salzmarkt', 'ds_runddepot', 'cw_quittungsmarkt', 'bh_kutschenhof', 'hs_himmelsstadt2', 'vm_zollhafen'];
const fights = [
  ['sternwarte', 'starling_fight'],
  ['wx_leuchtturm', 'leuchtfeuer'],
  ['ds_endbahnhof', 'ds_starling'],
  ['hs_himmelsstadt', 'hs_starling'],
  ['bh_verteilanlage', 'k5s_sammler'],
  ['hs_himmelsstadt2', 'hs2_starling'],
  ['vm_registerkeller', 'ismay_koenigin'],
];

async function ready(page) {
  await page.goto(url.href, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__nebel?.scene()?.player && window.__nebel.ui.modal === 'title',
    null, { timeout: 120_000 });
  await page.evaluate(() => {
    const { state, ui } = window.__nebel;
    ui.close();
    // A neutral test save avoids the queued chapter recaps from completing the story.
    state.testmodus = true;
    state.testAuffuellen();
  });
}

async function go(page, map) {
  return page.evaluate(async (map) => {
    const { scene, state, game } = window.__nebel;
    if (map.endsWith('__warm')) {
      for (const flag of state.content.maps[map].warm_if?.requires_flags ?? []) {
        state.flags.add(flag);
      }
    }
    const variant = state.variantOf(map);
    if (variant !== map) throw new Error(`Kartenvariante ${map} hat ${variant} ergeben`);
    if (scene().mapDef?.id === map && !scene().leaving) return null;
    const start = performance.now();
    // The test fixture bypasses story interludes, while travelTo still loads and builds the map.
    scene().travelTo(map, 'default', 1, 'codex-kj');
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        game.events.off('postrender', check);
        reject(new Error(`Kartenwechsel ${state.map} → ${map}: Zeitlimit`));
      }, 90_000);
      function check() {
        const world = scene();
        if (world.mapDef?.id !== map || !world.player || world.leaving || world.cameras.main.fadeEffect.isRunning) return;
        clearTimeout(timeout);
        game.events.off('postrender', check);
        resolve();
      }
      game.events.on('postrender', check);
    });
    return performance.now() - start;
  }, map);
}

async function startFight(page, id) {
  const started = await page.evaluate((id) => {
    const { ui, scene } = window.__nebel;
    ui.close();
    const start = performance.now();
    scene().startCombat(id);
    return start;
  }, id);
  const intro = await page.waitForFunction(() => {
    const { scene, ui } = window.__nebel;
    if (ui.modal === 'bossszene') return 'intro';
    if (scene().scene.isActive(scene().combatKey)) return 'combat';
    return false;
  }, null, { timeout: 180_000 });
  if (await intro.jsonValue() === 'intro') await page.keyboard.press('Escape');
  await page.waitForFunction(() => {
    const { scene, ui } = window.__nebel;
    return scene().scene.isActive(scene().combatKey) && ui.modal === 'combat';
  }, null, { timeout: 45_000 });
  return page.evaluate((start) => performance.now() - start, started);
}

async function startSplit(page) {
  const started = await page.evaluate(() => {
    const { state, ui } = window.__nebel;
    ui.close();
    state.addP2();
    state.flags.add('k4_arrived');
    if (!state.splitMoeglich()) throw new Error('Lokaler Koop-Split ist gesperrt');
    const start = performance.now();
    if (!state.splitBetreten(2, 'o3_laterne', 'default', null)) {
      throw new Error('Dunkelglasviertel konnte für Spieler 2 nicht geöffnet werden');
    }
    state.splitTick();
    return start;
  });
  await page.waitForFunction(() => {
    const { game } = window.__nebel;
    if (!game.scene.isActive('world') || !game.scene.isActive('world2')) return false;
    const first = game.scene.getScene('world');
    const second = game.scene.getScene('world2');
    return first.mapDef?.id === 'cw_quittungsmarkt' && second.mapDef?.id === 'o3_laterne'
      && first.cameras.main.width === second.cameras.main.width
      && second.cameras.main.x === first.cameras.main.width
      && !second.cameras.main.fadeEffect.isRunning;
  }, null, { timeout: 90_000 });
  return page.evaluate((start) => performance.now() - start, started);
}

async function scenarios(page) {
  const maps = await page.evaluate(() => {
    const { state, content } = window.__nebel;
    return { groups: state.testKarten(), encounters: Object.fromEntries(
      Object.entries(content.encounters).map(([id, encounter]) => [id, encounter.name])),
    };
  });
  const result = [];
  for (const [index, city] of cities.entries()) {
    const chapter = index + 1;
    const [map, fight] = fights[index];
    result.push({ chapter, map, fight, name: maps.encounters[fight] });
    result.push(...maps.groups[city].map(({ id, name }) => ({
      chapter: id === 'hs_himmelsstadt' ? 4 : chapter,
      map: id,
      name,
    })));
  }
  result.push({ chapter: 4, map: 'cw_quittungsmarkt', split: true, name: 'Quittungsmarkt + Dunkelglasviertel' });
  const priority = (row) => anchor.includes(row.map) && !row.fight && !row.split
    ? row.chapter : row.split ? 8 : row.fight ? row.chapter + 8 : 16;
  return result.sort((a, b) => priority(a) - priority(b));
}

async function measure(page, cdp, row, rate) {
  if (row.map === 'revier') await go(page, 'ashgrove');
  const heapBeforeLoad = await heap(cdp);
  const loadMs = await go(page, row.map);
  console.error(`  Kartenwechsel: ${Math.round(loadMs)} ms`);
  const fightMs = row.fight ? await startFight(page, row.fight) : null;
  const splitMs = row.split ? await startSplit(page) : null;
  if (!row.fight) await page.evaluate(() => window.__nebel.ui.close());
  const heapBefore = await heap(cdp);
  console.error('  Start der 30-Sekunden-Messung');
  const metrics = await sample(page);
  const heapAfter = await heap(cdp);
  if (row.fight && !await page.evaluate(() => {
    const { scene, ui } = window.__nebel;
    return scene().scene.isActive(scene().combatKey) && ui.modal === 'combat';
  })) throw new Error('Kampf endete während des Messfensters');
  const hotspots = await profile(cdp, page);
  return { ...row, rate, loadMs, fightMs, splitMs, heapBeforeLoad, heapBefore, heapAfter, ...metrics, hotspots };
}

const selected = new Set(process.argv.slice(2));
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM,
  args: ['--enable-unsafe-swiftshader'],
});
try {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Profiler.enable');
  await ready(page);
  const rows = (await scenarios(page)).filter((row) =>
    selected.size === 0 || selected.has(row.split ? 'split' : row.fight ?? row.map));
  if (rows.length === 0) throw new Error('Keine passenden Szenarien');
  let failed = false;
  for (const row of rows) {
    for (const rate of [1, 4]) {
      console.error(`K${row.chapter} ${row.fight ?? row.map} (${rate}×)`);
      try {
        await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
        await ready(page);
        await cdp.send('Emulation.setCPUThrottlingRate', { rate });
        console.log(JSON.stringify(await measure(page, cdp, row, rate)));
      } catch (error) {
        if (!browser.isConnected() || page.isClosed()) throw error;
        failed = true;
        console.error(error.message);
        console.log(JSON.stringify({ ...row, rate, error: error.message }));
      }
    }
  }
  if (failed) process.exitCode = 1;
} finally {
  await browser.close();
}
