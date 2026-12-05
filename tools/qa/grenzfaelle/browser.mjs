// Gegen einen lokalen Produktionsbuild mit „npm run preview“ starten.
import assert from 'node:assert/strict';
import { kapitel, kaempfe } from './zeitpunkte.mjs';
import { gamepads, umgebung } from './umgebung.mjs';
import { chromium } from 'playwright';

const url = new URL(process.argv[2] ?? 'http://localhost:4173/');
url.searchParams.set('training', 'aus');
url.searchParams.set('einstieg', 'training');
const mode = process.argv[3] ?? 'wechsel';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--disable-webgl'] });
const page = await browser.newPage({ viewport: { width: 960, height: 540 }, serviceWorkers: 'block' });
page.setDefaultTimeout(90000);
const errors = [];
page.on('pageerror', e => { errors.push(e.message); console.error(e.stack ?? e.message); });
async function run() {
  let releaseImage;
  if (mode === 'spaet') {
    const gate = new Promise(resolve => { releaseImage = resolve; });
    await page.route('**/battle/enemy_wrackmutter.png', async route => { await gate; await route.continue(); });
  }
  if (mode === 'paket') {
    // Ein Paket scheitert, bevor das große Spielmodul seinen Fehlerhandler anbringen kann.
    await page.route('**/pakete/bilder-0-*.json', route => route.abort());
    await page.route('**/assets/index-*.js', async route => {
      await new Promise(resolve => setTimeout(resolve, 1200));
      await route.continue();
    });
  }
  if (mode === 'gesperrt') await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('gesperrt', 'SecurityError'); } });
  });
  await page.goto(url.href);
  await page.waitForFunction(() => window.__nebel?.ui.modal === 'title' && !window.__nebel.ui.booting);
  await page.locator('[data-act=new]').click();
  await page.locator('[data-act=grad_normal]').click();
  await page.waitForFunction(() => window.__nebel.state.flags.has('training_done') && window.__nebel.scene()?.sys.isActive());
  await page.evaluate(() => window.__nebel.ui.close());
  if (mode === 'wechsel') {
    const cdp = await page.context().newCDPSession(page);
    async function sample() {
      const { result } = await cdp.send('Runtime.evaluate', { expression: 'window.__nebel.game.canvas' });
      const { listeners } = await cdp.send('DOMDebugger.getEventListeners', { objectId: result.objectId });
      await cdp.send('Runtime.releaseObject', { objectId: result.objectId });
      return { contextmenu: listeners.filter(l => l.type === 'contextmenu').length,
        ...await page.evaluate(() => {
          const { state, scene } = window.__nebel;
          const w = scene();
          return { stateListeners: [...state.listeners.values()].reduce((n, set) => n + set.size, 0),
            sprites: w.children.list.length, timers: w.time._active.length + w.time._pendingInsertion.length, tweens: w.tweens.getTweens().length };
        }) };
    }
    const before = await sample();
    const cycles = Number(process.argv[4] ?? 200);
    assert.ok(Number.isInteger(cycles) && cycles > 0 && cycles % 2 === 0);
    const samples = [];
    for (let i = 1; i <= cycles; i++) {
      const target = i % 2 ? 'ebba' : 'revier';
      await page.evaluate(map => new Promise(resolve => {
        const w = window.__nebel.scene();
        w.events.once('create', () => resolve());
        w.playPlayerAction('door');
        w.travelTo(map);
        w.travelTo('ashgrove'); // zweite Reise innerhalb derselben Blende
      }), target);
      assert.equal(await page.evaluate(() => window.__nebel.state.map), target);
      if (i % 20 === 0 || i === cycles) samples.push({ i, ...await sample() });
    }
    console.log(JSON.stringify({ before, samples }));
    for (const s of samples) {
      assert.equal(s.contextmenu, before.contextmenu, 'DOM-Listener am Spiel-Canvas');
      assert.equal(s.stateListeners, before.stateListeners, 'Abonnements des Spielzustands');
      // Ein wechselnder Passant oder laufender Effekt ist möglich, stetiges Anwachsen nicht.
      assert.ok(s.sprites <= before.sprites + 12 && s.timers <= before.timers + 5 && s.tweens <= before.tweens + 12, 'Objekte im Revier nach ' + s.i);
    }
    assert.ok(await page.evaluate(() => !window.__nebel.game.canvas.dispatchEvent(new MouseEvent('contextmenu', { cancelable: true, bubbles: true }))));
  } else if (mode === 'paket') {
    const info = await page.evaluate(() => window.__nebel.pakete());
    assert.equal(info.fehler, 1);
    assert.ok(info.einzeln > 0 && info.geliefert > 0);
    console.log(JSON.stringify(info));
  } else if (mode === 'gesperrt') {
    // Eine fehlgeschlagene Speicherung muss gewarnt werden; das Spiel bleibt bedienbar.
    assert.equal(await page.evaluate(() => window.dispatchEvent(new Event('beforeunload', { cancelable: true }))), false);
    await page.evaluate(() => window.__nebel.ui.openPause());
    assert.equal(await page.evaluate(() => window.__nebel.ui.modal), 'pause');
  } else if (mode === 'spaet') {
    await page.evaluate(() => window.__nebel.scene().startCombat('archive_rats'));
    await page.waitForFunction(() => window.__nebel.scene().kampfWartet && window.__nebel.scene().sys.isPaused());
    await page.evaluate(() => new Promise(resolve => {
      const w = window.__nebel.scene();
      w.events.once('create', () => resolve());
      w.state.map = 'ebba';
      w.scene.restart();
    }));
    releaseImage();
    await page.waitForFunction(() => { const n = window.__nebel.nachladen(); return n.da === n.gesamt; });
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    assert.equal(await page.evaluate(() => window.__nebel.game.scene.isActive('combat')), false, 'alter Kampf in neuer Welt');
  } else if (mode === 'kampf') {
    await page.waitForFunction(() => { const n = window.__nebel.nachladen(); return n.aktiv && n.da === n.gesamt; });
    const launches = await page.evaluate(async () => {
      const n = window.__nebel;
      const w = n.scene();
      const battle = n.game.scene.getScene('combat');
      const ids = [];
      const record = () => ids.push(battle.encounterId);
      battle.events.on('create', record);
      w.startCombat('archive_rats');
      w.startCombat('fog_hound');
      await new Promise(resolve => setTimeout(resolve, 900));
      battle.events.off('create', record);
      return ids;
    });
    console.log(JSON.stringify({ launches }));
    assert.deepEqual(launches, ['archive_rats']);
  } else if (mode === 'duo') {
    const menus = await page.evaluate(() => {
      const { state, ui, scene } = window.__nebel;
      state.addP2();
      const w = scene();
      const actors = [];
      const open = ui.openNotebook.bind(ui);
      ui.openNotebook = (tab, actor) => { actors.push(actor ?? 1); return open(tab, actor); };
      w.pending2 = 'inventory';
      w.pending = 'notebook';
      w.handleKeys(false);
      return actors;
    });
    console.log(JSON.stringify({ menus }));
    assert.deepEqual(menus, [2]);
  } else if (mode === 'gamepad') await gamepads(page);
  else if (mode === 'umgebung') await umgebung(page);
  else if (mode === 'kapitel') await kapitel(page);
  else if (mode === 'serie') await kaempfe(page);
  else throw new Error('Unbekannter Modus: ' + mode);
  assert.deepEqual(errors, []);
}
let timeout;
try {
  const deadline = new Promise((_, reject) => {
    timeout = setTimeout(() => reject(new Error('Zeitlimit im Browserlauf ' + mode)), 10 * 60000);
  });
  await Promise.race([run(), deadline]);
} catch (error) {
  console.error(await page.evaluate(() => ({ modal: window.__nebel?.ui.modal, map: window.__nebel?.state.map })).catch(() => null));
  throw error;
} finally {
  clearTimeout(timeout);
  await browser.close();
}
