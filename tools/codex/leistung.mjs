import { readFile } from 'node:fs/promises';
import { createRequire, SourceMap } from 'node:module';
import { basename, join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { parseArgs } from 'node:util';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const { values } = parseArgs({
  options: {
    url: { type: 'string', default: 'http://127.0.0.1:3000/' },
    chromium: { type: 'string' },
    scene: { type: 'string', multiple: true },
    rate: { type: 'string', multiple: true },
    kind: { type: 'string', multiple: true },
    'source-maps': { type: 'string' },
    canvas: { type: 'boolean' },
  },
});

const durationMs = 30_000;

async function heapUsed(cdp) {
  return (await cdp.send('Runtime.getHeapUsage')).usedSize;
}

async function sampleFrames(page) {
  return page.evaluate(duration => new Promise(resolve => {
    let first;
    let previous;
    const intervals = [];

    function countFrame(timestamp) {
      if (first === undefined) {
        first = timestamp;
      } else {
        intervals.push(timestamp - previous);
      }
      previous = timestamp;
      const elapsedMs = timestamp - first;
      if (elapsedMs < duration) {
        requestAnimationFrame(countFrame);
        return;
      }

      const frames = intervals.length;
      intervals.sort((a, b) => a - b);
      resolve({
        elapsedMs,
        frames,
        fps: frames * 1000 / elapsedMs,
        p95FrameMs: intervals[Math.ceil(frames * 0.95) - 1],
      });
    }

    requestAnimationFrame(countFrame);
  }), durationMs);
}

const sourceMaps = new Map();

async function profileScene(cdp, sourceMapDirectory) {
  await cdp.send('Profiler.enable');
  await cdp.send('Profiler.start');
  await delay(2500);
  const { profile } = await cdp.send('Profiler.stop');
  await cdp.send('Profiler.disable');

  const sites = new Map();
  for (const { hitCount, callFrame } of profile.nodes) {
    if (!hitCount || !callFrame.url.startsWith('http')) continue;
    const bundle = basename(new URL(callFrame.url).pathname);
    if (!sourceMaps.has(bundle)) {
      const file = join(sourceMapDirectory, `${bundle}.map`);
      const json = await readFile(file, 'utf8').catch(error => {
        if (error.code !== 'ENOENT') throw error;
      });
      sourceMaps.set(bundle, json && new SourceMap(JSON.parse(json)));
    }
    const entry = sourceMaps.get(bundle)?.findEntry(callFrame.lineNumber, callFrame.columnNumber);
    if (!entry?.originalSource) continue;
    const source = entry.originalSource.match(/(?:^|\/)(src\/.*)$/)?.[1];
    if (!source) continue;

    const location = `${source}:${entry.originalLine + 1}`;
    const name = entry.name || callFrame.functionName;
    const site = sites.get(location) ?? { location, name, samples: 0 };
    site.samples += hitCount;
    sites.set(location, site);
  }
  return [...sites.values()].sort((a, b) => b.samples - a.samples).slice(0, 5);
}

const chapters = [
  { chapter: 1, city: 'Kettlegate', maps: ['ashgrove', 'ebba', 'docks', 'altmarkt', 'nachtmarkt', 'nordtor', 'ankerhof', 'pestgassen'] },
  { chapter: 2, city: 'Wexmoor', maps: ['wx_bahnhof', 'wx_torfstich', 'wx_salzmarkt', 'wx_bojenhafen', 'wx_oberstadt', 'wx_pfahldorf', 'wx_altstadt'] },
  { chapter: 3, city: 'Dunscar', maps: ['ds_endbahnhof', 'ds_schwellenring', 'ds_arbeiterbogen', 'ds_kalkmarkt', 'ds_bruchstufen', 'ds_signalhang', 'ds_letzter_bahnsteig'] },
  { chapter: 4, city: 'Calderwick', maps: ['cw_gleisfuss', 'cw_setzergasse', 'cw_quittungsmarkt', 'cw_roehrenhof', 'cw_witwenterrasse', 'cw_kronenarchiv'] },
  { chapter: 5, city: 'Briarholt', maps: ['bh_kutschenhof', 'bh_kesselgrund', 'bh_winterpromenade', 'bh_glasgaerten', 'bh_stillenhaeuser', 'bh_wurzelkranz'] },
  { chapter: 6, city: 'Varrowmouth', maps: ['vm_zollhafen', 'vm_stegviertel', 'vm_schlickgassen', 'vm_oberstrasse', 'vm_grenzzaun'] },
];

const cityScenarios = chapters.flatMap(({ chapter, city, maps }) => maps.flatMap(map => {
  const versions = chapter === 5 ? [map, `${map}__warm`] : [map];
  return versions.map(id => ({ id, map: id, chapter, city, kind: 'map' }));
}));

cityScenarios.push(
  { id: 'hs_himmelsstadt', map: 'hs_himmelsstadt', chapter: 4, city: 'Himmelsstadt', kind: 'map', tile: [8, 9] },
  { id: 'hs_himmelsstadt2', map: 'hs_himmelsstadt2', chapter: 6, city: 'Himmelsstadt', kind: 'map', tile: [8, 9] },
  { id: 'vm_leuchtbank', map: 'vm_leuchtbank', chapter: 7, city: 'Varrowmouth', kind: 'map' },
);

const calderwickDistricts = [
  'o3_laterne', 'o3_faden', 'o3_maske', 'o3_echo', 'o3_kessel',
  'o3_eisen', 'o3_schluessel', 'o3_sq_waage', 'o3_sq_moor', 'o3_sq_uhr',
];

cityScenarios.push(...calderwickDistricts.map(id => ({
  id, map: id, chapter: 4, city: 'Calderwick', kind: 'map',
})));

const combatScenarios = [
  { id: 'starling_fight', map: 'sternwarte' },
  { id: 'leuchtfeuer', map: 'wx_leuchtturm' },
  { id: 'ds_starling', map: 'ds_endbahnhof' },
  { id: 'vg_cw_letternlaeufer', map: 'cw_alte_setzerei' },
  { id: 'vg_bh_glasmotte', map: 'bh_kaltes_palmhaus' },
  { id: 'vme_gezeitenlaeufer', map: 'vm_stegviertel' },
  { id: 'ismay_koenigin', map: 'vm_leuchtbank' },
].map((scenario, index) => ({ ...scenario, chapter: index + 1, kind: 'combat' }));

const splitScenario = {
  id: 'calderwick-splitscreen', map: 'cw_setzergasse', partnerMap: 'o3_laterne', chapter: 4, kind: 'split',
};

const scenarios = [...cityScenarios, ...combatScenarios, splitScenario];

const sceneTimeoutMs = 60_000;

async function startGame(page, url, coop) {
  await page.goto(url.href, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__nebel?.ui.booting === false, null, { timeout: 240_000 });
  if (coop) await page.locator('button[data-act="koop"]').click({ timeout: sceneTimeoutMs });
  await page.locator(coop ? 'button[data-act="new2"]' : 'button[data-act="new"]').click({ timeout: sceneTimeoutMs });
  await page.locator('button[data-act="grad_normal"]').click({ timeout: sceneTimeoutMs });
  await page.locator('button[data-act="it-skip"]').click({ timeout: sceneTimeoutMs });
  await settleWorld(page);
  await page.waitForFunction(() => {
    const { ui, scene } = window.__nebel;
    return ui.modal === null && scene().mapDef?.id === 'revier' && scene().player;
  }, null, { timeout: sceneTimeoutMs });
}

async function enterScene(page, scenario) {
  return page.evaluate(({ scenario, timeout }) => {
    const { game, content, scene, state, ui } = window.__nebel;
    const { id, kind, map, partnerMap, tile } = scenario;
    if (!content.maps[map]) throw new Error(`Unbekannte Karte ${map}`);
    const world = scene();
    const combat = game.scene.getScene('combat');
    const partner = game.scene.getScene('world2');
    const from = world.mapDef?.id;
    if (kind === 'map') {
      const warmId = map.endsWith('__warm') ? map : `${map}__warm`;
      const warm = content.maps[warmId];
      if (warm) {
        for (const flag of warm.warm_if?.requires_flags ?? []) {
          if (map === warmId) state.flags.add(flag);
          else state.flags.delete(flag);
        }
        if (state.variantOf(map) !== map) {
          throw new Error(`Briarholt-Variante ${map} ist nicht aktiv: ${JSON.stringify(warm.warm_if)}`);
        }
      }
    }
    const target = content.maps[partnerMap ?? map];
    const defaultSpawn = target.spawns.default ? 'default' : Object.keys(target.spawns)[0];
    const spawn = tile ? 'kj_messpunkt' : defaultSpawn;

    function visibleMap(candidate, mapId) {
      return candidate.mapDef?.id === mapId && candidate.player && candidate.sys.isActive() && candidate.sys.isVisible();
    }

    function ready() {
      if (kind === 'combat') {
        return combat.encounterId === id && combat.sys.isActive() && combat.sys.isVisible() && ui.modal === 'combat';
      }
      if (!visibleMap(world, map)) return false;
      if (kind === 'split') {
        const width = game.scale.gameSize.width;
        const left = world.cameras.main;
        const right = partner.cameras.main;
        return visibleMap(partner, partnerMap) && left.width === width / 2 && right.x === left.width && right.width === left.width;
      }
      return true;
    }

    const testMode = state.testmodus;
    const start = performance.now();
    return new Promise((resolve, reject) => {
      const cleanup = () => {
        clearTimeout(timer);
        game.events.off('postrender', rendered);
        if (kind === 'map' && map.startsWith('o3_')) state.testmodus = testMode;
        if (tile) delete target.spawns[spawn];
      };
      const rendered = () => {
        if (!ready()) return;
        cleanup();
        resolve({ from, spawn: kind === 'combat' ? null : spawn, loadMs: performance.now() - start });
      };
      const timer = setTimeout(() => {
        cleanup();
        reject(new Error(`Szenenwechsel ${from} → ${id} unvollständig (aktiv: ${world.mapDef?.id}, Dialog: ${ui.modal})`));
      }, timeout);
      game.events.on('postrender', rendered);
      try {
        if (kind === 'combat') {
          if (!content.encounters[id]) throw new Error(`Unbekannte Begegnung ${id}`);
          // Nutzt das Nachladen und die echte Kampfszene, ohne einen Story- oder Trainingsdialog vorauszusetzen.
          world.kampfbilderAbwarten(() => {
            world.scene.pause();
            world.scene.launch('combat', { id, noLoot: true, onDone: () => world.scene.resume() });
          });
        } else if (kind === 'split') {
          if (!state.splitBetreten(2, partnerMap, spawn)) throw new Error('Das Spiel hat den Eintritt von Spieler 2 abgelehnt.');
          state.splitTick();
        } else {
          if (from === map) throw new Error(`Kartenwechsel ohne Zielwechsel: ${map}`);
          if (map.startsWith('o3_')) state.testmodus = true;
          if (tile) target.spawns[spawn] = tile;
          world.travelTo(map, spawn);
        }
      } catch (error) {
        cleanup();
        reject(error);
      }
    });
  }, { scenario, timeout: scenario.kind === 'combat' ? 240_000 : sceneTimeoutMs });
}

async function settleWorld(page) {
  await page.waitForFunction(() => {
    const { ui } = window.__nebel;
    if (['dialogue', 'message', 'introtour'].includes(ui.modal)) ui.close();
    return ui.modal === null;
  }, null, { timeout: sceneTimeoutMs });
}

async function snapshot(page) {
  return page.evaluate(() => {
    const { game, content, scene, ui } = window.__nebel;
    const world = scene();
    const combat = game.scene.getScene('combat');
    const partner = game.scene.getScene('world2');
    const encounter = combat.sys.isActive() ? combat.encounterId : null;
    const partnerMap = partner.sys.isActive() && partner.sys.isVisible() ? partner.mapDef?.id : null;
    return {
      map: world.mapDef?.id,
      title: encounter ? content.encounters[encounter].name : world.mapDef?.name,
      modal: ui.modal,
      worldActive: world.sys.isActive(),
      worldVisible: world.sys.isVisible(),
      encounter,
      partnerMap,
      cameras: partnerMap ? [world.cameras.main.width, partner.cameras.main.width] : null,
      textures: game.textures.getTextureKeys().length,
      displayObjects: encounter ? combat.children.list.length : world.children.list.length + (partnerMap ? partner.children.list.length : 0),
      renderer: game.renderer.type === window.Phaser.WEBGL ? 'WebGL' : 'Canvas',
    };
  });
}

function assertScene(scenario, state) {
  const valid = scenario.kind === 'combat'
    ? state.encounter === scenario.id && state.modal === 'combat'
    : state.worldActive && state.worldVisible && state.modal === null && state.partnerMap === (scenario.partnerMap ?? null);
  if (state.map !== scenario.map || !valid) {
    throw new Error(`Messszene ${scenario.id} fehlt: ${JSON.stringify(state)}`);
  }
}

async function measure(page, cdp, scenario, rate) {
  if (scenario.kind !== 'map') {
    const { map } = await snapshot(page);
    if (map !== scenario.map) await enterScene(page, { id: scenario.map, map: scenario.map, kind: 'map' });
    await settleWorld(page);
  }
  const heapBeforeBytes = await heapUsed(cdp);
  const transition = await enterScene(page, scenario);
  if (scenario.kind !== 'combat') await settleWorld(page);
  const before = await snapshot(page);
  assertScene(scenario, before);
  const heapReadyBytes = await heapUsed(cdp);
  const frames = await sampleFrames(page);
  const heapAfterBytes = await heapUsed(cdp);
  const after = await snapshot(page);
  assertScene(scenario, after);
  const sites = values['source-maps'] ? await profileScene(cdp, values['source-maps']) : [];
  return {
    ...scenario, rate, ...transition, ...frames,
    heapBeforeBytes, heapReadyBytes, heapAfterBytes,
    title: after.title, renderer: after.renderer, displayObjects: after.displayObjects,
    texturesReady: before.textures, texturesAfter: after.textures, cameras: after.cameras, sites,
  };
}

async function runScenarios(browser, url, rate, selected, coop = false) {
  if (!selected.length) return 0;
  let failures = 0;
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  try {
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    page.on('pageerror', error => console.error(`Browserfehler: ${error.message}`));
    console.error(`Spielstart für CPU ${rate}× mit Chromium ${browser.version()}${coop ? ' im lokalen Koop' : ''}`);
    await startGame(page, url, coop);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate });
    if (coop) {
      // Der Kartenwechsel von Spieler 2 wird ab der vorbereiteten Stadtposition gemessen.
      await page.evaluate(({ map }) => {
        const { state, scene } = window.__nebel;
        state.flags.add('k4_arrived');
        state.map = map;
        state.spawn = 'default';
        state.position = null;
        scene().scene.restart();
      }, splitScenario);
      await page.waitForFunction(map => {
        const world = window.__nebel.scene();
        return world.mapDef?.id === map && world.sys.isActive() && world.player;
      }, splitScenario.map, { timeout: sceneTimeoutMs });
      await settleWorld(page);
    }
    for (const scenario of selected) {
      console.error(`${rate}× ${scenario.id}: Messung läuft`);
      try {
        console.log(JSON.stringify(await measure(page, cdp, scenario, rate)));
      } catch (error) {
        failures++;
        console.log(JSON.stringify({ ...scenario, rate, error: error.message }));
      } finally {
        await page.evaluate(({ kind }) => {
          const { game, ui } = window.__nebel;
          if (kind === 'combat' || game.scene.isActive('combat')) {
            game.scene.stop('combat');
            game.scene.run('world');
            ui.close();
          }
        }, scenario);
      }
    }
  } finally {
    await context.close();
  }
  return failures;
}

async function main() {
  const rates = values.rate?.map(Number) ?? [1, 4];
  if (rates.some(rate => rate !== 1 && rate !== 4)) throw new Error('--rate erwartet 1 oder 4.');
  const kinds = new Set(values.kind ?? ['map', 'combat', 'split']);
  if ([...kinds].some(kind => !['map', 'combat', 'split'].includes(kind))) {
    throw new Error('--kind erwartet map, combat oder split.');
  }
  const selectedIds = new Set(values.scene);
  const eligible = scenarios.filter(scene => kinds.has(scene.kind));
  const selected = selectedIds.size ? eligible.filter(scene => selectedIds.delete(scene.id)) : eligible;
  if (selectedIds.size) throw new Error(`Unbekannte Messfälle: ${[...selectedIds].join(', ')}`);
  const url = new URL(values.url);
  url.searchParams.set('testmodus', '1');

  const browser = await chromium.launch({
    executablePath: values.chromium,
    args: values.canvas ? ['--disable-webgl', '--disable-gpu'] : [],
  });
  let failures = 0;
  try {
    for (const rate of rates) {
      failures += await runScenarios(browser, url, rate, selected.filter(scene => scene.kind !== 'split'));
      failures += await runScenarios(browser, url, rate, selected.filter(scene => scene.kind === 'split'), true);
    }
  } finally {
    await browser.close();
  }
  if (failures) process.exitCode = 1;
}

await main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
