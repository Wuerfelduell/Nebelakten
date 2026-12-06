import { setTimeout as warte } from 'node:timers/promises';
import { DAY_NIGHT_SECONDS } from '../../src/core/Clock.js';

// Reguläre Gegner der ersten Fälle aus src/data/encounters.json, ohne Story-Zwischenszene.
const GEGNER = ['archive_rats', 'fog_hound', 'ash_warden', 'kanalkroete', 'gasgeist',
  'maskenspieler', 'schlachtergehilfe', 'gesangbuchgeist', 'stimmenfresser', 'glockenecho'];

async function wartenAuf(page, bedingung, arg, timeout = 45_000) {
  const treffer = await page.waitForFunction(bedingung, arg, { timeout, polling: 120 });
  await treffer.dispose();
}

// Beim Laden kann sich dieselbe Karte neu aufbauen. Das kurze CREATE-Abo hält keine alte Welt fest.
async function naechstenAufbauMerken(page) {
  await page.evaluate(() => {
    window.__dauerlaufAufgebaut = false;
    window.__nebel.scene().events.once('create', () => { window.__dauerlaufAufgebaut = true; });
  });
}

async function weltAbwarten(page, mapId) {
  await wartenAuf(page, (ziel) => {
    const { state, scene } = window.__nebel;
    const welt = scene();
    return window.__dauerlaufAufgebaut && welt.sys.isActive() && !welt.leaving && !!welt.player?.active
      && welt.mapDef === state.content.maps[state.map] && (!ziel || state.map === ziel);
  }, mapId);
  // CREATE liegt vor dem Zeichnen. Erst nach dem ersten Bild zählen die GL-Texturen der Karte.
  await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok()))));
}

export async function vorbereiten(page, koop) {
  await wartenAuf(page, () => window.__nebel?.ui.modal === 'title' && !window.__nebel.ui.booting, null, 180_000);
  await naechstenAufbauMerken(page);
  const karten = await page.evaluate((zuZweit) => {
    const { state, ui, content } = window.__nebel;
    ui.close();
    ui.onNewGame(ui.activeSlot());
    // Teststand ohne Einweisungsdialoge und einmalige Kapitel-Reiseszenen.
    for (const f of ['training_done', 'training_nach', 'briefed_01', 'zw_k1k2', 'zw_k2k3']) state.flags.add(f);
    if (zuZweit) state.addP2();
    // Reguläre Waffe aus dem Dunscar-Handel. Der Rauchbot kann damit auch innerhalb
    // des 20-s-Fensters siegen und die Beute-/Abschlussoberfläche erreicht den Rundgang.
    for (const n of zuZweit ? [1, 2] : [1]) state.withPlayer(n, () => {
      state.addItem('k3h_faeustel');
      if (!state.equip('k3h_faeustel')) throw new Error('Der Steinmetzfäustel ließ sich nicht ausrüsten.');
    }, { quiet: true });
    const staedte = ['kettlegate', 'wexmoor', 'dunscar', 'nachtzug'];
    const gruppen = staedte.map((stadt) => Object.entries(content.maps)
      .filter(([id, m]) => (m.city ?? 'kettlegate') === stadt && !/^(?:cw_|bh_|vm_|hs|o3_)/.test(id))
      .map(([id]) => id));
    // Auch ein kurzer Rauchtest erreicht alle drei Kapitel.
    const route = [];
    for (let i = 0; i < Math.max(...gruppen.map((gruppe) => gruppe.length)); i++) {
      for (const gruppe of gruppen) if (gruppe[i]) route.push(gruppe[i]);
    }
    if (!route.length) throw new Error('Keine K1–K3-Karten im Spielinhalt.');
    // Einmalige Hinterhalte und Ankunftstafeln gelten im Teststand als gesehen. Sonst
    // würde z. B. der Aschewächter bereits beim Vorbeilaufen die Welt pausieren.
    for (const id of route) {
      for (const punkt of content.maps[id].interactables ?? []) {
        if (punkt.auto) for (const f of punkt.visible_if?.hide_if_flags ?? []) {
          if (f !== 'k2_arrived' && f !== 'k3_arrived') state.flags.add(f);
        }
      }
    }
    return route;
  }, koop);
  await weltAbwarten(page);
  return karten;
}

async function reisen(page, mapId) {
  await naechstenAufbauMerken(page);
  await page.evaluate((ziel) => {
    const { state, scene, ui } = window.__nebel;
    if (ui.modal) ui.close();
    const karte = state.content.maps[ziel], stadt = karte.city ?? 'kettlegate';
    // Die Route wechselt zwischen Kapiteln. Ein Kettlegate-Stand stammt aus der Zeit vor
    // Wexmoor; sonst repariert GameState.load ihn absichtlich nach wx_kahn.
    if (stadt === 'kettlegate') state.flags.delete('k2_arrived'); else state.flags.add('k2_arrived');
    if (stadt === 'dunscar' || stadt === 'nachtzug') state.flags.add('k3_arrived'); else state.flags.delete('k3_arrived');
    const spawn = karte.spawns;
    scene().travelTo(ziel, spawn.default ? 'default' : Object.keys(spawn)[0]);
  }, mapId);
  await weltAbwarten(page, mapId);
}

async function laufen(page, koop, index) {
  // Die Startschonfrist hält zufällige Berührungskämpfe und Streifenkontrollen aus der Messroute.
  // Ihre Figuren und Animationen bleiben während des Rundgangs aktiv.
  const wetter = await page.evaluate(({ halberTag, index }) => {
    const { state, scene } = window.__nebel;
    const welt = scene();
    welt.roamers.graceUntil = welt.patrols.graceUntil = Infinity;
    state.composure = state.maxComposure();
    if (!state.setSpiritVision(true)) throw new Error('Geistsicht ließ sich nicht einschalten.');
    const vor = state.wetter(), zeit = state.playTime;
    for (let n = 0; n < 36 && state.wetter() === vor; n++) state.playTime = ((index + n) % 36) * halberTag + 20;
    const nach = state.wetter(), sprung = state.playTime - zeit;
    if (vor === nach) throw new Error('Kein Wetterwechsel für ' + state.map);
    state.syncClock();
    welt.updateWetterFx();
    return { vor, nach, sprung, position: welt.playerPosition() };
  }, { halberTag: DAY_NIGHT_SECONDS, index });
  const wege = [['KeyD', 'ArrowRight'], ['KeyA', 'ArrowLeft'], ['KeyS', 'ArrowDown'], ['KeyW', 'ArrowUp']];
  let position = wetter.position, strecke = 0;
  for (let n = 0; n < wege.length; n++) {
    const tasten = koop ? wege[n] : wege[n].slice(0, 1);
    try {
      for (const taste of tasten) await page.keyboard.down(taste);
      await warte(1350);
    } finally {
      for (const taste of tasten) await page.keyboard.up(taste);
    }
    const ende = await page.evaluate(() => window.__nebel.scene().playerPosition());
    strecke += Math.hypot(ende[0] - position[0], ende[1] - position[1]);
    position = ende;
    if (n === 1) await page.evaluate((sprung) => {
      const { state, scene } = window.__nebel;
      state.setSpiritVision(false);
      // Echte verstrichene Spielzeit behalten. Temporäres Wetter altert den Stand nicht um Monate.
      state.playTime -= sprung;
      state.syncClock();
      scene().updateWetterFx();
    }, wetter.sprung);
  }
  return { wetter: { vorher: wetter.vor, waehrend: wetter.nach }, streckePx: Math.round(strecke) };
}

async function fenster(page, split, mapId) {
  const reiter = await page.evaluate(() => {
    const { ui } = window.__nebel;
    if (ui.modal) ui.close();
    ui.openNotebook('quests');
    return ui.notebookTabs.map((t) => t.id);
  });
  for (const tab of reiter) await page.evaluate((id) => {
    const { ui } = window.__nebel;
    ui.layer.querySelector(`[data-tab="${id}"]`).click();
    if (ui.tab !== id) throw new Error('Notizbuch-Reiter fehlt: ' + id);
  }, tab);
  if (split) {
    // Die natürliche Eintrittstür liegt erst in K4. Für den Szenentest stehen beide auf einer
    // K1–K3-Karte. Das offene Notizbuch hält splitTick bis zum sichtbaren zweiten Bild an.
    await page.evaluate(() => {
      const { state } = window.__nebel;
      Object.assign(state.p2, { map: state.map, spawn: state.spawn, position: null });
      state.splitOn = true;
      state.emit('split', true);
    });
    await wartenAuf(page, () => {
      const { scene, game } = window.__nebel;
      const rechts = game.scene.getScene('world2');
      return scene().split && rechts.sys.isActive() && rechts.player?.active && rechts.cameras.main.x > 0;
    });
  }
  await page.evaluate(() => window.__nebel.ui.close());
  if (split) await wartenAuf(page, () => {
    const { state, game, scene } = window.__nebel;
    return !state.splitOn && !scene().split && !game.scene.isActive('world2') && !!scene().p2?.active;
  });
  await page.evaluate((ziel) => {
    const { ui } = window.__nebel;
    ui.openNotebook('items');
    if (ui.tab !== 'items') throw new Error('Inventar fehlt.');
    ui.close();
    ui.openTravel(ziel);
    if (ui.modal !== 'travel') throw new Error('Stadtkarte fehlt.');
    ui.close();
  }, mapId);
  return reiter;
}

async function speichernUndLaden(page, mapId) {
  const ab = await page.evaluate(() => {
    const { state } = window.__nebel;
    const ab = Date.now();
    state.emit('changed'); // löst main.js/saveSoon aus, einschließlich der echten Positionsbestimmung
    return ab;
  });
  await wartenAuf(page, ({ ab, mapId }) => {
    const { ui } = window.__nebel;
    const stand = ui.slots().find((platz) => platz.n === ui.activeSlot())?.save;
    return stand?.map === mapId && stand.savedAt >= ab;
  }, { ab, mapId });
  await naechstenAufbauMerken(page);
  await page.evaluate(() => {
    const { ui, state } = window.__nebel;
    const n = ui.activeSlot(), stand = ui.slots().find((platz) => platz.n === n).save;
    state.money = stand.money + 1;
    ui.onContinue(n);
    if (state.money !== stand.money) throw new Error('Laden hat das gespeicherte Geld nicht wiederhergestellt.');
    if (state.map !== stand.map) throw new Error(`Laden hat den Ort von ${stand.map} nach ${state.map} verlegt.`);
  });
  await weltAbwarten(page, mapId);
}

async function kaempfen(page, id) {
  await page.evaluate((gegner) => {
    const { state, scene } = window.__nebel;
    if (!state.content.encounters[gegner]) throw new Error('Unbekannter Gegner: ' + gegner);
    state.hp = state.maxHp;
    if (state.hasP2()) state.withPlayer(2, () => { state.hp = state.maxHp; }, { quiet: true });
    scene().startCombat(gegner);
  }, id);
  await wartenAuf(page, (id) => window.__nebel.ui.modal === 'combat' && window.__nebel.ui.combatScene?.encounterId === id, id, 120_000);
  const kampf = await page.evaluate(async () => {
    const { ui } = window.__nebel;
    const bot = window.__smokeBot();
    let abgebrochen = false;
    try {
      const bis = performance.now() + 20_000;
      while (ui.combatScene && performance.now() < bis) await new Promise((r) => setTimeout(r, 100));
      const szene = ui.combatScene;
      if (szene && !szene.leaving) {
        // Den gewöhnlichen Abschluss verwenden, damit onDone, Shutdown, HUD und Welt wieder laufen.
        if (!szene.combat.outcome) { szene.combat.outcome = 'fled'; abgebrochen = true; }
        bot.ausgang = szene.combat.outcome;
        szene.leave();
      }
      return { ausgang: bot.ausgang, abgebrochen, aktionen: bot.log.length };
    } finally {
      bot.stop();
    }
  });
  await wartenAuf(page, () => !window.__nebel.game.scene.isActive('combat') && window.__nebel.scene().sys.isActive());
  await page.evaluate(() => { const { ui } = window.__nebel; if (ui.modal) ui.close(); });
  return { id, ...kampf };
}

export async function besuchen(page, { mapId, index, koop, ereignis }) {
  await reisen(page, mapId);
  await ereignis('ankunft', { mapId });
  const weg = await laufen(page, koop, index);
  await ereignis('rundgang', { mapId, ...weg });
  const nr = index + 1;
  if (nr % 3 === 0) {
    const reiter = await fenster(page, koop, mapId);
    if (koop) await ereignis('splitscreen', { mapId });
    await speichernUndLaden(page, mapId);
    await ereignis('fenster', { mapId, reiter });
    await ereignis('spielstand', { mapId });
  }
  if (nr % 5 === 0) {
    const kampf = await kaempfen(page, GEGNER[(nr / 5 - 1) % GEGNER.length]);
    await ereignis('kampf', { mapId, ...kampf });
  }
}
