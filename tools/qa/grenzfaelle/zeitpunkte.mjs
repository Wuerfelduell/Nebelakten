import assert from 'node:assert/strict';

export async function kapitel(page) {
  const during = await page.evaluate(() => {
    const { state, scene } = window.__nebel;
    state.flags.add('kapitel1_done');
    const before = scene().playerPosition();
    scene().travelTo('wx_kahn', 'default');
    window.dispatchEvent(new Event('beforeunload', { cancelable: true }));
    const saved = JSON.parse(localStorage.getItem('nebelakten-save'));
    return { before, map: saved.map, seen: saved.flags.includes('zw_k1k2'), pos: saved.position };
  });
  assert.equal(await page.evaluate(() => window.__nebel.ui.modal), 'zwischenszene');
  await page.locator('[data-act=skip]').click();
  await page.waitForFunction(() => window.__nebel.scene().mapDef.id === 'wx_kahn' && !window.__nebel.scene().leaving);
  const after = await page.evaluate(() => {
    window.dispatchEvent(new Event('beforeunload', { cancelable: true }));
    const saved = JSON.parse(localStorage.getItem('nebelakten-save'));
    return { map: saved.map, seen: saved.flags.includes('zw_k1k2') };
  });
  console.log(JSON.stringify({ during, after }));
  assert.deepEqual(after, { map: 'wx_kahn', seen: true });
  assert.equal(during.map, 'revier');
  assert.equal(during.seen, false);
  assert.deepEqual(during.pos, during.before);
}

export async function kaempfe(page) {
  await page.waitForFunction(() => { const n = window.__nebel.nachladen(); return n.aktiv && n.da === n.gesamt; });
  const result = await page.evaluate(async () => {
    const { game, state, ui, scene } = window.__nebel;
    const battle = game.scene.getScene('combat');
    const samples = [];
    let ends = 0;
    const ended = () => ends++;
    game.events.on('kampf-ende', ended);
    const save = () => {
      const allowed = window.dispatchEvent(new Event('beforeunload', { cancelable: true }));
      return { allowed, raw: localStorage.getItem('nebelakten-save') };
    };
    state.addItem('trank_laterne_9');
    const drink = state.drink('trank_laterne_9', () => 0.99);
    const asc = JSON.parse(save().raw);
    if (!drink.ok || asc.pathway.seq !== 9 || asc.inventory.trank_laterne_9) throw new Error('Aufstieg nicht vollständig gespeichert');
    for (let i = 1; i <= 30; i++) {
      if (ui.modal) ui.close();
      const last = save().raw;
      const created = new Promise(resolve => battle.events.once('create', () => resolve()));
      scene().startCombat('archive_rats');
      await created;
      ui.onKey({ key: 'j', code: 'KeyJ', preventDefault() {}, stopPropagation() {} });
      if (ui.modal !== 'combat') throw new Error('Notizbuch im Kampf');
      state.addMoney(1); // unterscheidbare Zwischenstände, auch beim Rückzug
      const during = save();
      if (during.allowed || during.raw !== last) throw new Error('Unfertiger Kampf gespeichert');
      const stopped = new Promise(resolve => battle.events.once('shutdown', () => resolve()));
      battle.combat.outcome = i % 2 ? 'fled' : 'won';
      battle.leave();
      battle.leave();
      await stopped;
      const saved = JSON.parse(localStorage.getItem('nebelakten-save'));
      if (saved.money !== state.money || saved.hp !== state.hp || saved.wins !== state.wins) throw new Error('Falscher Stand beim Kampfende');
      if (i === 1 || i % 5 === 0) samples.push({
        i, sprites: battle.children.list.length, timers: battle.time._active.length,
        update: battle.events.listenerCount('update'), state: [...state.listeners.values()].reduce((n, set) => n + set.size, 0),
      });
    }
    game.events.off('kampf-ende', ended);
    return { ends, asc: asc.pathway.id, samples };
  });
  console.log(JSON.stringify(result));
  assert.equal(result.ends, 30);
  for (const { i, ...sample } of result.samples.slice(1)) {
    const { i: first, ...before } = result.samples[0];
    assert.deepEqual(sample, before, 'Ressourcen nach Kampf ' + i);
  }
}
