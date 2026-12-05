import assert from 'node:assert/strict';

export async function gamepads(page) {
  // Native Achsen und Tasten nachbilden. Die Phaser-Instanzen und ihre Polling-Schleife laufen unverändert.
  await page.evaluate(() => {
    const { state } = window.__nebel;
    state.addP2();
    window.qaPad = (index, id) => ({
      index, id, connected: true, mapping: 'standard', get timestamp() { return performance.now(); },
      buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), axes: [0, 0, 0, 0],
    });
    window.qaPads = [window.qaPad(0, 'QA links'), window.qaPad(1, 'QA rechts')];
    Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => window.qaPads });
  });
  const owners = () => page.evaluate(() => [1, 2].map(n => window.__nebel.scene().padOf(n)?.index ?? null));
  await page.waitForFunction(() => window.__nebel.scene().pads().length === 2);
  assert.deepEqual(await owners(), [0, 1]);
  await page.evaluate(() => {
    window.qaPads[0].connected = false;
    window.qaPads[0] = null;
  });
  await page.waitForFunction(() => window.__nebel.scene().pads().length === 1);
  assert.deepEqual(await owners(), [null, 1]);
  await page.evaluate(() => {
    const p = window.qaPad(0, 'QA links');
    p.axes[0] = 0.8;
    window.qaPads[0] = p;
  });
  await page.waitForFunction(() => window.__nebel.scene().input.gamepad.getPad(0).leftStick.x > 0.7);
  const after = await owners();
  console.log(JSON.stringify({ after }));
  assert.deepEqual(after, [0, 1]);
  // Ein neuer Tastendruck nach dem Abziehen und Anstecken erreicht das Spiel.
  await page.waitForFunction(() => !window.__nebel.ui.isBlocking());
  await page.evaluate(() => { window.qaPads[0].buttons[3] = { pressed: true, value: 1 }; });
  await page.waitForFunction(() => window.__nebel.ui.modal === 'notebook');
  await page.evaluate(() => { window.qaPads[0].buttons[3] = { pressed: false, value: 0 }; });
  await page.waitForFunction(() => performance.now() >= (window.__nebel.ui.keysBlockedUntil ?? 0));
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !window.__nebel.ui.modal);
}

export async function umgebung(page) {
  for (const [width, height] of [[390, 844], [844, 390], [960, 540]]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => window.dispatchEvent(new Event('orientationchange')));
    await page.waitForFunction(() => {
      const r = document.querySelector('#frame').getBoundingClientRect();
      return r.width > 0 && r.width <= innerWidth && r.height <= innerHeight;
    });
  }
  await page.evaluate(() => window.__nebel.ui.openPause());
  await page.locator('[data-act=options]').click();
  for (const lang of ['en', 'de']) {
    await page.locator('[data-act=lang]').click();
    await page.waitForFunction(l => document.documentElement.lang === l && localStorage.getItem('nebelakten-lang') === l, lang);
    await page.waitForFunction(text => document.querySelector('[data-act=back] .tm-label')?.textContent === text, lang === 'en' ? 'Back' : 'Zurück');
  }
  await page.evaluate(() => {
    const { ui, state } = window.__nebel;
    ui.close();
    ui.openDialogue(state.content.npcs.holt);
  });
  for (let i = 0; i < 10; i++) await page.keyboard.press('j');
  assert.equal(await page.evaluate(() => window.__nebel.ui.modal), 'dialogue');
  const purchase = await page.evaluate(() => {
    const { ui, state } = window.__nebel;
    ui.close();
    const price = state.shopStock('nell').find(x => x.item === 'nebeltau').price;
    state.money = price;
    ui.openShop('nell');
    const before = state.itemCount('nebeltau');
    const index = ui.shop.entries.findIndex(e => e.id === 'nebeltau');
    for (let i = 0; i < 20; i++) document.querySelector('[data-buy="' + index + '"]').click();
    ui.close();
    return { gained: state.itemCount('nebeltau') - before, money: state.money };
  });
  assert.deepEqual(purchase, { gained: 1, money: 0 });

  const cdp = await page.context().newCDPSession(page);
  const before = await page.evaluate(() => window.__nebel.state.playTime);
  // Ereignis beim Verbergen und angehaltene Render-Schleife. Die sechs Stunden sind simulierte Wanduhrzeit.
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await cdp.send('Page.setWebLifecycleState', { state: 'frozen' });
  await cdp.send('Page.setWebLifecycleState', { state: 'active' });
  await page.evaluate(() => {
    const real = Date.now.bind(Date);
    Date.now = () => real() + 6 * 3600000;
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForFunction(t => window.__nebel.state.playTime > t, before);
  const elapsed = await page.evaluate(() => window.__nebel.state.playTime) - before;
  assert.ok(elapsed < 10, 'Weltuhr nach Rückkehr: ' + elapsed);
  // Phasers eingebaute FPS-Begrenzung nur für diese Probe aktivieren.
  const slow = await page.evaluate(async () => {
    const { game, state } = window.__nebel;
    const loop = game.loop;
    const start = state.playTime;
    const render = [];
    const sample = t => render.push(t);
    game.events.on('step', sample);
    loop.stop();
    loop.hasFpsLimit = true;
    loop._limitRate = 200;
    loop.start(game.step.bind(game));
    await new Promise(resolve => setTimeout(resolve, 2200));
    game.events.off('step', sample);
    return { frames: render.length, elapsed: state.playTime - start };
  });
  console.log(JSON.stringify({ purchase, elapsed, slow }));
  assert.ok(slow.frames >= 3 && slow.frames <= 15 && slow.elapsed > 0);
}
