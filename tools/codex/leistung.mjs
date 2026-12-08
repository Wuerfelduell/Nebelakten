// npm run build && npm run preview; node tools/codex/leistung.mjs [Preview-URL]
// JSONL auf stdout, Fortschritt auf stderr. KJ_FILTER filtert IDs (RegExp).
// KJ_PROFIL=1 zeichnet stattdessen einen ergänzenden 4×-Lauf mit V8-Profil auf.
import { chromium } from 'playwright';
import os from 'node:os';
import { execFileSync } from 'node:child_process';

const url = new URL(process.argv[2] ?? 'http://localhost:4173/');
const filter = new RegExp(process.env.KJ_FILTER ?? '');
const timeout = 120_000;
const profile = process.env.KJ_PROFIL === '1';
const viewport = { width: 1280, height: 720 };
const fights = [
  ['sternwarte', 'starling_fight'], ['wx_leuchtturm', 'leuchtfeuer'],
  ['ds_endbahnhof', 'ds_starling'], ['hs_himmelsstadt', 'hs_starling'],
  ['bh_wurzelkammer', 'bha_aussaat_schwarm'], ['hs_himmelsstadt2', 'hs2_starling'],
  ['vm_leuchtbank', 'ismay_koenigin'],
];
const emit = row => console.log(JSON.stringify(row));

async function openWorld(browser, split) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
  page.on('pageerror', error => console.error('Browser:', error.message));
  try {
    const start = new URL(url);
    start.searchParams.set('aufstieg', 'calderwick');
    if (split) start.searchParams.set('koop', '1');
    await page.goto(start.href, { waitUntil: 'domcontentloaded', timeout });
    await page.waitForFunction(() => window.__nebel?.game?.isRunning && __nebel.ui.modal === 'title', null, { timeout });
    await page.evaluate(() => {
      __nebel.ui.close();
      __nebel.ui.onNewGame(1);
    });
    await page.waitForFunction(() => __nebel.scene()?.player?.active && __nebel.scene().mapDef.id === 'cw_gleisfuss', null, { timeout });
    await page.evaluate(() => {
      // Lokaler QA-Spielstand: Pfadviertel sind für die Testreise zugänglich.
      __nebel.state.testmodus = true;
      __nebel.state.flags.add('bs_k1_starling_auftritt');
      if (__nebel.ui.modal) __nebel.ui.close();
    });
    return page;
  } catch (error) {
    await page.close();
    throw error;
  }
}

// Die Zeitstempel für Anforderung, ersten Phaser-Render und rAF stammen aus derselben Uhr.
async function measure(page, target) {
  return page.evaluate(async ({ target, timeout }) => {
    const { game, state, ui, content, scene } = window.__nebel;
    const world = scene();
    const combat = game.scene.getScene('combat');
    const other = game.scene.getScene('world2');
    const isFight = target.kind === 'Kampf';
    const split = target.kind === 'Koop';
    const active = s => s.sys.isActive() && s.sys.isVisible();
    const worldReady = (s, id) => active(s) && s.mapDef?.id === id && s.player?.active && !s.leaving;
    const splitReady = () => state.splitOn && worldReady(other, 'cw_gleisfuss') &&
      world.cameras.main.x + world.cameras.main.width <= other.cameras.main.x;
    const ready = () => isFight ? active(combat) && combat.encounterId === target.id && !!combat.combat
      : worldReady(world, target.map) && !game.scene.isActive('combat') && (!split || splitReady());
    const heap = () => performance.memory.usedJSHeapSize;
    const textures = () => Object.keys(game.textures.list).length;
    const from = world.mapDef.id;
    const previousPlayer = world.player;
    const warm = content.maps[target.map.replace(/__warm$/, '') + '__warm'];
    if (warm) {
      for (const flag of warm.warm_if?.requires_flags ?? []) {
        if (target.map.endsWith('__warm')) state.flags.add(flag);
        else state.flags.delete(flag);
      }
      if (state.variantOf(target.map) !== target.map) throw Error('Variante: ' + JSON.stringify(warm.warm_if));
    }

    return new Promise((resolve, reject) => {
      let raf, start, previous, loadMs, elapsed, heapBefore, texturesBefore;
      const intervals = [];
      const phases = new Set();
      let nextInput = 2000, selections = 0;
      const notices = new Set();
      const finish = err => {
        clearTimeout(deadline);
        cancelAnimationFrame(raf);
        game.events.off('postrender', rendered);
        if (err) reject(err);
      };
      const deadline = setTimeout(() => finish(Error('Zeitlimit: ' + JSON.stringify({
        map: world.mapDef?.id, modal: ui.modal, notices: [...notices], elapsed,
        active: active(world), leaving: world.leaving, split: state.splitOn, combat: combat.encounterId,
      }))), timeout);
      const frame = t => {
        if (!ready() || document.hidden) {
          finish(Error('Messszene verlassen: ' + world.mapDef?.id + ' / ' + ui.modal));
          return;
        }
        // Einmalige Hinweise nach dem Ortswechsel quittieren. Erst danach
        // zählen wieder 30 zusammenhängende Sekunden mit sichtbarem Spiel.
        if (!isFight && ui.modal) {
          notices.add(ui.modal + ': ' + (ui.layer?.innerText ?? '').slice(0, 100));
          ui.close();
          start = undefined;
          intervals.length = 0;
          raf = requestAnimationFrame(frame);
          return;
        }
        if (start === undefined) {
          start = t;
          heapBefore = heap();
          texturesBefore = textures();
        } else intervals.push(t - previous);
        previous = t;
        elapsed = t - start;
        if (isFight && elapsed < 30_000) {
          phases.add(combat.phase);
          if (elapsed >= nextInput) {
            nextInput = elapsed + 1500;
            if (combat.phase === 'intro' || combat.phase === 'qte') combat.onKey('confirm');
            else if (combat.phase === 'enemy') combat.onKey('dodge');
            else if (combat.phase === 'menu' && elapsed >= 12_000 && selections < 2) {
              ui.combatPadPick();
              selections++;
            }
          }
        }
        if (elapsed < 30_000) {
          raf = requestAnimationFrame(frame);
          return;
        }
        const heapAfter = heap();
        const texturesAfter = textures();
        const frames = intervals.length;
        intervals.sort((a, b) => a - b);
        const maps = split ? [world, other] : [world];
        finish();
        resolve({ from, frames, elapsed, phases: [...phases], fps: frames * 1000 / elapsed,
          p95: intervals[Math.ceil(frames * .95) - 1], loadMs, heapBefore, heapAfter,
          texturesBefore, texturesAfter, objects: (isFight ? [combat] : maps).map(s => {
            const visible = s.children.list.filter(obj => obj.visible && obj.active);
            return { total: s.children.length, visible: visible.length,
              animated: visible.filter(obj => obj.anims?.isPlaying).length,
              emitters: visible.filter(obj => obj.type === 'ParticleEmitter').length };
          }),
          evidence: maps.map(({ mapDef: m }) => ({ id: m.id, tiles: m.rows.join('').length,
            decor: m.decor?.length ?? 0, npcs: m.npcs?.length ?? 0, lights: m.lights?.length ?? 0 })) });
      };
      const requested = performance.now();
      function rendered() {
        if (!ready() || (!isFight && world.player === previousPlayer)) return;
        game.events.off('postrender', rendered);
        loadMs = performance.now() - requested;
        if (target.map === 'wx_wachhaus') {
          // Der Standard-Einstieg (13,9) liegt auf der Runde der Flurstreife.
          // Fester Beobachtungspunkt im westlichen Dienstraum, nach dem Laden.
          const tile = world.mapW / world.mapDef.rows[0].length;
          world.player.body.reset(4.5 * tile, 4 * tile - 1);
        }
        if (!isFight && ui.modal) ui.close();
        raf = requestAnimationFrame(frame);
      }
      game.events.on('postrender', rendered);
      try {
        if (isFight) world.startCombat(target.id);
        else world.travelTo(target.map, 'default', 1, 'kj_testreise');
      } catch (error) { finish(error); }
    });
  }, { target, timeout });
}

const browser = await chromium.launch({ args: ['--enable-precise-memory-info'] });
try {
  const catalogPage = await openWorld(browser, false);
  const groups = await catalogPage.evaluate(() => __nebel.state.testKarten());
  const renderer = await catalogPage.evaluate(() => {
    const gl = __nebel.game.renderer.gl;
    const ext = gl?.getExtension('WEBGL_debug_renderer_info');
    return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : (gl ? 'WebGL' : 'Canvas');
  });
  await catalogPage.close();
  const maps = Object.entries(groups).flatMap(([city, list]) => list.map(({ id, name }) => ({ kind: 'Karte', city, map: id, id, name })));
  const scenarios = [...maps, ...fights.map(([map, id], i) => ({ kind: 'Kampf', map, id, chapter: i + 1 })),
    { kind: 'Koop', map: 'o3_eisen', id: 'split_calderwick' }];
  const selected = scenarios.filter(s => filter.test(s.id));
  if (!selected.length) throw Error('Kein Messfall passt zum Filter.');
  emit({ type: 'plan', started: new Date().toISOString(),
    revision: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
    cpu: os.cpus()[0].model.trim(), os: os.version(), ram: os.totalmem(),
    browser: browser.version(), renderer, viewport, scenarios });
  // Je Stadt dieselbe Route in einem neuen Kontext für jedes CPU-Profil.
  const routes = selected.filter(s => !s.city).map(s => [s]);
  const cities = Object.keys(groups).map(city => selected.filter(s => s.city === city));
  // Erst ein Rundgang durch alle Städte, danach die weiteren Orte je Stadt.
  routes.push(cities.flatMap(list => list.slice(0, 1)));
  routes.push(...cities.map(list => list.slice(1)));
  for (const route of routes.filter(list => list.length)) {
    for (const rate of (profile ? [4] : [1, 4])) {
      let page, cdp;
      try {
        for (const [index, target] of route.entries()) {
          console.error('Start', target.id, rate);
          try {
            // Der Einzel-Nachlauf fürs Wachhaus beginnt und endet mit einem frischen Stand.
            if (page && (target.id === 'wx_wachhaus' || route[index - 1]?.id === 'wx_wachhaus')) {
              await page.close();
              page = null;
            }
            if (!page) {
              page = await openWorld(browser, target.kind === 'Koop');
              cdp = await page.context().newCDPSession(page);
            }
            const from = await page.evaluate(() => __nebel.scene().mapDef.id);
            if (target.kind === 'Kampf' || target.map === from) {
              const origin = target.kind === 'Kampf' ? target.map : 'cw_setzergasse';
              await page.evaluate(id => __nebel.scene().travelTo(id, 'default', 1, 'kj_testreise'), origin);
              await page.waitForFunction(id => __nebel.scene().mapDef?.id === id && __nebel.scene().player.active &&
                !__nebel.scene().leaving, origin, { timeout });
            }
            await page.evaluate(() => { if (__nebel.ui.modal) __nebel.ui.close(); });
            await cdp.send('Emulation.setCPUThrottlingRate', { rate });
            if (profile) {
              await cdp.send('Profiler.enable');
              await cdp.send('Profiler.setSamplingInterval', { interval: 2000 });
              await cdp.send('Profiler.start');
            }
            const result = await measure(page, target);
            if (profile) {
              const trace = await cdp.send('Profiler.stop');
              await cdp.send('Profiler.disable');
              emit({ type: 'profile', ...target, rate, ...result, profile: trace.profile });
            } else emit({ type: 'sample', ...target, rate, ...result });
            console.error(target.id, rate, result.fps.toFixed(1), 'FPS');
          } catch (error) {
            emit({ type: 'error', ...target, rate, error: error.message });
            console.error(target.id, rate, error.message);
            process.exitCode = 1;
            await page?.close();
            page = null;
          }
        }
      } finally {
        await page?.close();
      }
    }
  }
} finally {
  await browser.close();
}
