// Nach npm run build: node tools/leistung/desktop_schwach.mjs [--kurz]
// Für Fundstellen im Original: npx vite build --sourcemap hidden. Daten im ausgegebenen Ordner.
import assert from 'node:assert/strict';
import { SourceMap } from 'node:module';
import { mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { preview } from 'vite';

const { values } = parseArgs({ options: {
  szene: { type: 'string' }, kurz: { type: 'boolean' }, profil: { type: 'string' }, stufe: { type: 'string' }, ausgabe: { type: 'string' },
} });
const dauer = values.kurz ? 1000 : 20000;
const ordner = values.ausgabe ?? await mkdtemp(join(tmpdir(), 'nebelakten-if-'));
const profile = {
  normal: { rate: 1, args: [] },
  cpu4: { rate: 4, args: [] },
  software: { rate: 4, args: ['--disable-gpu', '--disable-webgl'] },
};
const stufen = ['voll', 'sparsam', 'aus'];
if (values.profil) assert.ok(Object.hasOwn(profile, values.profil), 'Unbekanntes Profil');
if (values.stufe) assert.ok(stufen.includes(values.stufe), 'Unbekannte Effektstufe');
const szenen = [
  ['nachtmarkt', 'nachtmarkt'], ['revier', 'revier'], ['wexmoor', 'wx_vergessmoor'],
  ['dunscar', 'ds_kalkmarkt'], ['nachtzug', 'ds_nachtzug_wagen'], ['notizbuch', 'revier'],
  ['geistsicht', 'nachtmarkt'], ['boss', 'ds_nachtzug_lok'], ['koop', 'revier'],
];
if (values.szene) assert.ok(szenen.some(([id]) => id === values.szene), 'Unbekannte Szene');
await mkdir(ordner, { recursive: true });
console.log('Ausgabe', ordner);
const maps = new Map();

async function teuerste(profile) {
  const sums = new Map();
  const nodes = new Map(profile.nodes.map(n => [n.id, n.callFrame]));
  const total = profile.timeDeltas.reduce((sum, dt) => sum + dt, 0);
  for (const [i, id] of profile.samples.entries()) {
    const f = nodes.get(id);
    if (!f.url?.startsWith('http') || !f.url.includes('/assets/')) continue;
    const bundle = basename(new URL(f.url).pathname);
    if (!maps.has(bundle)) {
      let map;
      try { map = new SourceMap(JSON.parse(await readFile(join('dist/assets', bundle + '.map'), 'utf8'))); }
      catch (e) { if (e.code !== 'ENOENT') throw e; }
      maps.set(bundle, map);
    }
    const source = maps.get(bundle)?.findEntry(f.lineNumber, f.columnNumber);
    const file = source?.originalSource?.replace(/^(\.\.\/)+/, '').replace(/^.*\/node_modules\//, 'node_modules/');
    const name = source?.name || f.functionName || '(anonym)';
    const key = name + ' · ' + (file ? file + ':' + (source.originalLine + 1)
      : bundle + ':' + (f.lineNumber + 1) + ':' + (f.columnNumber + 1));
    sums.set(key, (sums.get(key) ?? 0) + profile.timeDeltas[i]);
  }
  return [...sums].sort((a, b) => b[1] - a[1]).slice(0, 5)
    .map(([funktion, us]) => ({ funktion, prozent: +(100 * us / total).toFixed(2) }));
}

async function start(page, koop) {
  await page.evaluate(koop => {
    const { state, ui } = window.__nebel;
    ui.onNewGame(1, { koop });
    state.flags.add('briefed_01');
    ui.close();
  }, koop);
  await page.waitForFunction(() => {
    const s = window.__nebel.scene();
    return s?.sys.isActive() && s.player?.body && !s.leaving && !s.ui.isBlocking();
  }, null, { polling: 100 });
}

async function aufbauen(page, id, map) {
  if (id === 'koop') await start(page, true);
  await page.evaluate(({ id, map }) => {
    const { state, ui, scene } = window.__nebel;
    ui.close();
    state.playTime = id === 'nachtmarkt' || id === 'geistsicht' ? 1000 : 300;
    state.wetter = () => id === 'nachtmarkt' ? 'regen' : id === 'wexmoor' ? 'nebel' : 'klar';
    if (id === 'koop' || id === 'geistsicht') state.pathway = state.readSavedPathway({ id: 'eisen', seq: id === 'koop' ? 4 : 9, digestion: 100, form: id === 'koop' });
    // Direkte Ankunft wie nach einer Reise, ohne Kapitel-Zwischenszene oder Eingriff in die Kartendaten.
    state.map = map;
    state.spawn = 'default';
    state.position = null;
    const s = scene();
    s.__ifBereit = false;
    s.events.once('create', () => { s.__ifBereit = true; });
    s.scene.restart();
  }, { id, map });
  await page.waitForFunction(map => {
    const s = window.__nebel.scene();
    return s?.__ifBereit && s.sys.isActive() && s.mapDef.id === map && s.player?.body;
  }, map);
  await page.evaluate(id => {
    const { state, ui, scene } = window.__nebel;
    ui.close();
    if (id === 'notizbuch') ui.openNotebook('quests');
    if (id === 'geistsicht') {
      // Nur im Messstand: genügend Nerven für durchgehend 20 s Geistsicht.
      state.composure = state.maxComposure();
      scene().time.addEvent({ delay: 2000, loop: true, callback: () => { state.composure = state.maxComposure(); } });
      state.setSpiritVision(true);
    }
    if (id === 'boss' || id === 'koop') {
      // Das Boss-Intro liegt vor dem zu messenden Kampf.
      scene().ui.bossSzene = undefined;
      // Eine aktive Gestalt kann schwache Gegner schon auf der Karte vertreiben.
      if (id === 'koop') state.awes = () => false;
      scene().startCombat(id === 'boss' ? 'ds_starling' : 'archive_rats', null,
        { pack: id === 'koop' ? [{ id: 'archive_rats' }, { id: 'archive_rats' }] : [] });
    }
  }, id);
  if (id === 'boss' || id === 'koop') {
    await page.waitForFunction(() => window.__nebel.ui.modal === 'combat' && window.__nebel.ui.combatScene?.combat);
    if (id === 'koop') {
      const zustand = await page.evaluate(() => {
        const c = window.__nebel.ui.combatScene.combat;
        return { aktiv: c.formInfo(1)?.active, gegner: c.foes.length, duo: c.duo };
      });
      assert.deepEqual(zustand, { aktiv: true, gegner: 3, duo: true }, 'Koop-Kampf mit aktiver Gestalt');
    }
  }
  await page.waitForTimeout(800);
}

// Im Browser: echte Spieleingabe über dieselben Phaser-Key-Zustände wie WASD.
async function bildzeiten({ id, map, dauer }) {
  const { scene, game, state, ui } = window.__nebel;
  const s = scene();
  const kampf = id === 'boss' || id === 'koop';
  const laufen = !kampf && id !== 'notizbuch';
  const frames = [];
  let weg = 0, x = s.player.x, y = s.player.y;
  let anfang, vorher;
  await new Promise(resolve => {
    function frame(t) {
      if (vorher !== undefined) frames.push(t - vorher);
      anfang ??= t;
      vorher = t;
      if (laufen) {
        const phase = Math.floor((t - anfang) / 370) % 4;
        for (const [i, k] of ['D', 'A', 'S', 'W'].entries()) s.keys[k].isDown = phase === i;
        weg += Math.hypot(s.player.x - x, s.player.y - y);
        x = s.player.x; y = s.player.y;
      }
      if (t - anfang < dauer) requestAnimationFrame(frame);
      else resolve();
    }
    requestAnimationFrame(frame);
  });
  if (laufen) for (const k of ['D', 'A', 'S', 'W']) s.keys[k].isDown = false;
  if (state.map !== map || s.mapDef.id !== map || (laufen && (!weg || ui.isBlocking()))
      || (id === 'geistsicht' && !s.visionNow) || (id === 'dunscar' && !s.passanten.list.length)
      || (id === 'nachtmarkt' && !state.isNight()) || (id === 'notizbuch' && !document.querySelector('.tab.sel'))
      || (kampf && (!game.scene.isActive('combat') || ui.modal !== 'combat'))
      || (id === 'koop' && (!state.hasP2() || ui.combatScene.combat.foes.length !== 3 || !ui.combatScene.combat.formInfo(1)?.active))) {
    throw Error('Szenenzustand verfehlt: ' + JSON.stringify({ id, map: state.map, modal: ui.modal, weg }));
  }
  let objekte = 0, partikel = 0, tweens = 0;
  function zaehlen(o) {
    objekte++;
    partikel += o.getAliveParticleCount?.() ?? 0;
    if (o.type === 'Container' || o.type === 'Layer') o.list.forEach(zaehlen);
  }
  for (const sz of game.scene.getScenes(true)) {
    sz.children.list.forEach(zaehlen);
    partikel += (sz.wetterFx?.parts?.length ?? 0) + (sz.wetterFx?.spritzer?.length ?? 0);
    tweens += sz.tweens.getTweens().length;
  }
  const ms = vorher - anfang;
  frames.sort((a, b) => a - b);
  return { mittel: +(ms / frames.length).toFixed(1), p95: +frames[Math.ceil(frames.length * .95) - 1].toFixed(1),
    objekte, partikel, tweens, dom: document.getElementsByTagName('*').length, weg: Math.round(weg),
    passanten: s.passanten.list.length, frames: frames.length, ms };
}

async function reihe(browser, url, profil, stufe) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1, hasTouch: false });
  try {
    await ctx.addInitScript(stufe => localStorage.setItem('nebelakten-wetterfx', stufe), stufe);
    const page = await ctx.newPage();
    page.setDefaultTimeout(180000);
    const fehler = [];
    page.on('pageerror', e => { fehler.push(e.message); console.error(e.message); });
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: profile[profil].rate });
    await cdp.send('Performance.enable');
    await page.goto(url + '?sw=aus&training=aus', { waitUntil: 'commit' });
    await page.waitForFunction(() => window.__nebel?.ui && !window.__nebel.ui.booting, null, { polling: 100 });
    await start(page, false);
    const meta = await page.evaluate(() => {
      const r = window.__nebel.game.renderer, gl = r.gl;
      const ext = gl?.getExtension('WEBGL_debug_renderer_info');
      return { kaltMs: Math.round(performance.now()), renderer: ({ 1: 'CANVAS', 2: 'WEBGL' })[r.type] ?? 'unbekannt',
        grafik: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : null };
    });
    console.log(profil, stufe, meta);
    const daten = { profil, stufe, dauer, chromium: browser.version(), ...meta, zeilen: [] };
    const metrik = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
    for (const [id, map] of szenen) {
      if (values.szene && values.szene !== id) continue;
      console.log('Szene', profil, stufe, id);
      await aufbauen(page, id, map);
      if (profil === 'cpu4') { await cdp.send('Profiler.enable'); await cdp.send('Profiler.start'); }
      const m0 = await metrik();
      const messung = await page.evaluate(bildzeiten, { id, map, dauer });
      const m1 = await metrik();
      const top = profil === 'cpu4' ? await teuerste((await cdp.send('Profiler.stop')).profile) : [];
      assert.deepEqual(fehler, [], 'JavaScript-Fehler im Spiel');
      const js = +((m1.ScriptDuration - m0.ScriptDuration) * 1000 / (m1.Timestamp - m0.Timestamp)).toFixed(1);
      daten.zeilen.push({ id, map, ...messung, js, heap: +(m1.JSHeapUsedSize / 2**20).toFixed(1), top });
      await writeFile(join(ordner, profil + '-' + stufe + '.json'), JSON.stringify(daten, null, 2));
      if (stufe === 'voll' && profil !== 'cpu4') {
        await page.screenshot({ path: join(ordner, profil + '-' + id + '.jpg'), quality: 62 });
      }
      if (id === 'boss') {
        await page.evaluate(() => {
          const { game, ui } = window.__nebel;
          game.scene.stop('combat'); game.scene.resume('world'); ui.close();
        });
      }
    }
  } finally { await ctx.close(); }
}

const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
try {
  for (const [name, { args }] of Object.entries(profile)) {
    if (values.profil && values.profil !== name) continue;
    const browser = await chromium.launch({ channel: 'chromium', args });
    try {
      for (const stufe of values.stufe ? [values.stufe] : values.kurz ? ['voll'] : stufen) {
        await reihe(browser, server.resolvedUrls.local[0], name, stufe);
      }
    } finally { await browser.close(); }
  }
} finally { await server.close(); }
