// npm run build && node tools/qa/zwischenszenen.mjs [k1k2|k2k3|sturz|k4k5|thron|k6k7]
// DOM-Integration mit echtem Szenenrenderer, Weltszene.travelTo und GameState. Der Prüfstand
// ersetzt Fensterrahmen, Kamera-Blende und Karten-Neuaufbau. Die Bilder kommen aus dist/.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { loadContent } from '../../tests/helpers.js';

const cases = [
  ['k1k2', 'revier', 'wx_bahnhof', ['kapitel1_done']],
  ['k2k3', 'wx_bahnhof', 'ds_endbahnhof', ['kapitel2_done']],
  ['sturz', 'hs_himmelsstadt', 'cw_gleisfuss', ['auf_verbrannt']],
  ['k4k5', 'cw_gleisfuss', 'bh_kutschenhof', ['kapitel4_done']],
  ['thron', 'hs_himmelsstadt', 'cw_gleisfuss', ['kapitel4_done', 'k6_thron', 'kapitel6_done']],
  ['k6k7', 'bh_buegelraum', 'vm_zollhafen', ['kapitel6_done']],
];

const selected = process.argv[2] ? cases.filter(([id]) => id === process.argv[2]) : cases;
assert.ok(selected.length, 'Unbekannte Zwischenszene');

async function runCase({ id, from, to, flags, coop, skip }) {
  const { GameState, zeigeZwischenszene, WorldSceneAktion } = window.Szenentest;
  const content = window.spieldaten;
  const state = new GameState(content);
  const root = document.querySelector('main');
  const ui = {
    zwischenszene(data, done) { zeigeZwischenszene(this, data, done); },
    open(kind, html) { this.modal = kind; root.innerHTML = html; return root; },
    close() { this.modal = null; root.replaceChildren(); },
    sfx() {},
  };
  state.map = from;
  flags.forEach(f => state.flags.add(f));
  state.inventory.verband = 7;
  if (id === 'k1k2') state.inventory.fahrkarte_wexmoor = 1; // Kapitel-1-Belohnung vor der Zugfahrt
  state.pathway = { id: 'laterne', seq: 5, digestion: 42 };
  if (coop) {
    state.addP2();
    state.p2.inventory.tonikum = 3;
    state.p2.pathway = { id: 'eisen', seq: 4, digestion: 17 };
  }
  const personal = s => JSON.stringify([s.inventory, s.pathway?.id, s.pathway?.seq, s.pathway?.digestion,
    s.money, s.p2?.inventory, s.p2?.pathway?.id, s.p2?.pathway?.seq, s.p2?.pathway?.digestion]);
  const before = personal(state);
  const flag = 'zw_' + id;
  const originalFlags = [...state.flags, flag].sort();
  const travels = [];
  let restarts = 0;
  let frames = 0;
  let lines = 0;
  let p2Lines = 0;
  state.on('travel', map => travels.push(map));
  const require = (ok, reason) => { if (!ok) throw Error(reason); };
  const scene = {
    state, realState: state, ui, sys: { isActive: () => true },
    cameras: { main: { fadeOut() {}, once(_event, cb) { cb(); } } },
    scene: { restart() { restarts++; } },
    travelTo: WorldSceneAktion.prototype.travelTo,
  };
  scene.travelTo(to, 'default');
  const zw = ui.zw;
  require(zw?.szene.id === id && ui.modal === 'zwischenszene', 'Falsche Szene / Fenster: ' + ui.modal);
  // Der Szenenmerker kommt erst mit der Reise danach (WorldSceneAktion.travelTo, reiseszene): bricht die Szene ab, läuft sie beim nächsten Mal wieder
  require(scene.leaving && !travels.length && !state.flags.has(flag), 'Reise oder Szenenmerker vor Szenenende');
  const skipButton = zw.el.querySelector('[data-act=skip]');
  const frame = () => new Promise(requestAnimationFrame);
  for (let shot = 0; shot < zw.szene.shots.length; shot++) {
    require(zw.i === shot, 'Einstellung fehlt: ' + shot);
    const img = zw.el.querySelector('.zw-bild');
    if (img.getAttribute('src')) await img.decode();
    await frame();
    await frame();
    require(zw.canvas.width > 0 && !!zw.g, 'Canvas fehlt');
    if (zw.shot.welt) {
      const pixels = zw.g.getImageData(0, 0, zw.canvas.width, zw.canvas.height).data;
      require(pixels.some((v, n) => n % 4 === 3 && v > 0), 'Gezeichnete Fahrt ist leer');
    }
    frames++;
    // Kernszenen: Überspringen erst nach KS_SKIP_SPERRE, Bildfolgen nehmen „Weiter“ erst nach ihrem Ende an
    const bis = async (ok, act, grund) => { for (let t = 0; !ok(); t++) { require(t < 400, grund); act(); if (!ok()) await new Promise(r => setTimeout(r, 25)); } };
    if (skip) { await bis(() => zw.fertig, () => skipButton.click(), 'Überspringen greift nicht'); break; }
    for (let i = 0; i < zw.shot.zeilen.length; i++) {
      if (zw.zeile < i) await bis(() => zw.zeile >= i, () => zw.el.querySelector('[data-act=weiter]').click(), 'Weiter greift nicht: ' + shot + '/' + i);
      const line = zw.shot.zeilen[i];
      require(zw.zeile === i && zw.el.querySelector('.zw-text').textContent === line.text, 'Text fehlt: ' + shot + '/' + i);
      lines++;
      if (line.p === 2) p2Lines++;
    }
    await bis(() => zw.fertig || zw.i > shot, () => zw.el.querySelector('[data-act=weiter]').click(), 'Nächste Einstellung fehlt: ' + shot);
  }
  require(zw.fertig && !ui.zw && ui.modal !== 'zwischenszene', 'Szene blieb offen');
  skipButton.click(); // bereits entfernter Knopf, kein zweiter Abschluss
  await frame();
  require(travels.length === 1 && travels[0] === state.map && state.map === state.variantOf(to) && restarts === 1,
    'Falsche Folgereise: ' + JSON.stringify({ travels, restarts, map: state.map }));
  require(personal(state) === before, 'Inventar, Geld oder Pfad verändert');
  require(JSON.stringify([...state.flags].sort()) === JSON.stringify(originalFlags), 'Unerwartete Merkeränderung');
  const loaded = new GameState(content);
  loaded.load(JSON.parse(JSON.stringify(state.serialize(null))));
  require(loaded.flags.has(flag), 'Szenenmerker nach Laden verloren');
  require(personal(loaded) === before, 'Inventar, Geld oder Pfad nach Laden verändert');
  // Noch einmal denselben Übergang nach Laden nehmen: direkt zum Ziel, ohne zweites Fenster.
  loaded.map = from;
  scene.state = scene.realState = loaded;
  scene.leaving = false;
  scene.travelTo(to, 'default');
  require(restarts === 2 && !ui.zw && loaded.map === loaded.variantOf(to), 'Szene nach Laden wiederholt');
  if (!skip) require(coop ? p2Lines > 0 : p2Lines === 0, 'Falsche Partnerzeilen');
  return { frames, lines, p2Lines };
}

// Vite-Entwicklungsserver statt esbuild-Bündel: Spielcode nutzt import.meta.glob (nur Vite kennt das)
const data = JSON.stringify(loadContent());
let browser;
const server = await createServer({
  logLevel: 'error', server: { host: '127.0.0.1', port: 0, hmr: false },
  plugins: [{
    name: 'szenenpruefstand',
    configureServer(server) {
      server.middlewares.use('/szenendaten.json', (_req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.end(data);
      });
    },
  }],
});
await server.listen();
try {
  browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const url = server.resolvedUrls.local[0];
  page.on('response', r => { if (r.url().startsWith(url) && r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
  await page.route(url + 'szenentest', route => route.fulfill({
    contentType: 'text/html', body: '<!doctype html><meta charset="utf-8"><main></main>',
  }));
  await page.goto(url + 'szenentest');
  await page.evaluate(async () => {
    const [{ GameState }, { zeigeZwischenszene }, { WorldSceneAktion }] = await Promise.all([
      import('/src/core/GameState.js'), import('/src/ui/Zwischenszene.js'), import('/src/world/WorldSceneAktion.js')]);
    window.Szenentest = { GameState, zeigeZwischenszene, WorldSceneAktion };
  });
  assert.ok(await page.evaluate(() => !!window.Szenentest), 'Prüfstand lädt nicht: ' + errors.join(' / '));
  await page.evaluate(async () => { window.spieldaten = await (await fetch('/szenendaten.json')).json(); });
  let runs = 0, frames = 0, lines = 0, p2Lines = 0;
  for (const [id, from, to, flags] of selected) for (const coop of [false, true]) for (const skip of [false, true]) {
    const label = [id, coop ? 'Koop' : 'Solo', skip ? 'Überspringen' : 'Weiter'].join(' ');
    const result = await page.evaluate(runCase, { id, from, to, flags, coop, skip }).catch(e => { throw Error(label + ': ' + e.message); });
    runs++; frames += result.frames; lines += result.lines; p2Lines += result.p2Lines;
    console.log(label, result);
    await page.requestGC();
  }
  assert.deepEqual(errors, []);
  console.log({ runs, frames, lines, p2Lines, seitenfehler: errors.length });
} finally {
  await browser?.close();
  await server.close();
}
