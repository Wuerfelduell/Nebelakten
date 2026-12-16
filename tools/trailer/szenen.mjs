// aufbau läuft per JSHandle im Spiel, ablauf steuert die fertige Szene über Playwright.
import { DAY_NIGHT_SECONDS } from '../../src/core/Clock.js';

export async function karte(nebel, szene) {
  const { map, tile, wetter = 'klar', nacht = false, koop = false, pfad, kapitel = 1 } = szene;
  await nebel.evaluate(async ({ state, scene, ui }, d) => {
    ui.close();
    // Der Probespielstand kennt die Einführung. Sonst hält die Trank-Tour den Gang oder Kampf an.
    state.flags.add('tour_trank');
    if (d.pfad) state.pathway = { id: d.pfad, seq: 9, digestion: 100 };
    if (d.kapitel >= 2) state.flags.add('k2_arrived');
    if (d.kapitel >= 3) state.flags.add('k3_arrived');
    state.map = d.map;
    state.position = d.tile.map((n, i) => n * 16 + (i ? 15 : 8));
    // Eine echte Tageshälfte mit dem gewünschten Wetter wählen.
    for (let phase = 0; ; phase++) {
      if (phase > 200) throw new Error('Keine passende Wetterphase für ' + d.map);
      state.playTime = phase * d.halbtag + d.halbtag / 2;
      if (state.isNight() === d.nacht && state.wetter() === d.wetter) break;
    }
    state.syncClock();
    const welt = scene();
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Kartenaufbau hängt: ' + d.map)), 120000);
      welt.events.once('create', () => {
        // Schon vor dem ersten Welt-Update die Begegnungspause für diesen Take setzen.
        welt.roamers.graceUntil = Infinity;
        welt.patrols.graceUntil = Infinity;
        clearTimeout(timer);
        resolve();
      });
      welt.scene.restart();
    });
    if (d.koop) {
      state.addP2();
      if (!welt.p2) throw new Error('Zweiter Ermittler fehlt auf der Karte');
    }
    welt.cameras.main.centerOn(welt.player.x, welt.player.y);
    // Die Auftragsmarken werden innerhalb des Canvas gezeichnet.
    const ortsschilder = welt.interactables.flatMap(ort => ort.parts ?? []).filter(teil => teil.type === 'Text');
    welt.cameras.main.ignore([welt.goalArrow, welt.goalMark, ...ortsschilder].filter(Boolean));
    // Gegnernamen und Sprechblasen der Passanten sind Spieltext auf dem Canvas. Sie überlappen sich
    // und bleiben im englischen Schnitt deutsch, also kommen sie nicht ins Bild, auch wenn sie später entstehen.
    const mitText = o => o.type === 'Text' || (o.type === 'Container' && o.list.some(mitText));
    const ausblenden = o => { if (mitText(o)) welt.cameras.main.ignore(o); };
    welt.children.list.forEach(ausblenden);
    welt.sys.events.on('addedtoscene', ausblenden);
    welt.sys.events.once('shutdown', () => welt.sys.events.off('addedtoscene', ausblenden));
  }, { map, tile, wetter, nacht, koop, pfad, kapitel, halbtag: DAY_NIGHT_SECONDS });
}

export async function laufen(page, ms, tasten = ['d']) {
  const positionen = () => page.evaluate(() => {
    const welt = window.__nebel.scene();
    return [welt.player, welt.p2].filter(Boolean).map(p => p.x);
  });
  const vorher = await positionen();
  for (const taste of tasten) await page.keyboard.down(taste);
  try { await page.waitForTimeout(ms); }
  finally { for (const taste of tasten) await page.keyboard.up(taste); }
  const nachher = await positionen();
  if (vorher.some((x, i) => Math.abs(nachher[i] - x) < 8)) {
    const ort = await page.evaluate(() => {
      const { scene, ui } = window.__nebel;
      const w = scene();
      return [w.mapDef.id, w.player.x, w.player.y, ui.modal ?? 'Welt', ui.layer.innerText.slice(0, 100)].join(' · ');
    });
    throw new Error('Laufweg blockiert: ' + ort);
  }
}

function szene(id, titel, map, tile, dauer, extra = {}) {
  return { id, titel, map, tile, dauer, aufbau(nebel) { return karte(nebel, this); },
    ablauf: (_, page) => laufen(page, 2800), ...extra };
}

export function kampf(encounter) {
  return {
    encounter, pfad: 'eisen',
    async aufbau(nebel, page) {
      await karte(nebel, this);
      await nebel.evaluate(({ scene, state }, id) => {
        if (id === 'starling_fight') {
          state.flags.add('bs_k1_starling_auftritt');
          state.pathway.seq = state.content.encounters[id].min_seq;
          state.updateMaxHp();
          state.hp = state.maxHp;
        }
        scene().startCombat(id);
      }, this.encounter);
      await page.waitForFunction(() => window.__nebel.ui.combatScene?.phase === 'intro', null, { timeout: 120000 });
      await nebel.evaluate(({ ui }) => ui.combatScene.onKey('confirm', 1));
    },
    async ablauf(nebel) {
      await nebel.evaluate(({ ui }) => {
        const s = ui.combatScene;
        const c = s.combat;
        s.time.timeScale = 1.4;
        // Gleiche Takteingänge wie im Rauchtest. Nach zwei Zügen bleibt das Menü offen.
        const aktionen = s.trailerAktionen = [];
        const timer = setInterval(() => {
          if (c.outcome || !s.sys.isActive()) { clearInterval(timer); return; }
          const t = performance.now();
          if (s.phase === 'menu' && aktionen.length < 2) {
            const skill = c.skills().find(k => k.id !== 'attack' && k.usable && k.cost > 0);
            const id = aktionen.length === 1 && skill ? skill.id : 'attack';
            s.choose({ type: 'skill', id });
            aktionen.push(id);
          } else if (s.phase === 'qte' && s.qte?.bar && !s.qte.bar.done) {
            const b = s.qte.bar;
            if (t >= b.start && Math.abs(s.qtePos(t) - b.zone.center) <= b.zone.perfect * 0.6) s.onKey('confirm', 1);
          } else if (s.phase === 'enemy') {
            for (const h of s.hits) if (h.by[1] && !h.by[1].result && t >= h.impact - 8) s.onKey('dodge', 1);
          }
        }, 4);
      });
    },
    async pruefen(nebel) {
      const stand = await nebel.evaluate(({ ui }) => {
        const s = ui.combatScene;
        return { runde: s?.combat.round, phase: s?.phase, ende: s?.combat.outcome, aktionen: s?.trailerAktionen ?? [] };
      });
      if (!(stand.runde >= 2) || stand.ende || !stand.aktionen.some(id => id !== 'attack')) {
        throw new Error('Kampfausschnitt unvollständig: ' + JSON.stringify(stand));
      }
    },
  };
}

export const szenen = [
  // Prüfung 06.12.: Nachts ging der Ermittler im Nebel unter, am Tag bleiben Nebel und Laternen und er ist zu sehen.
  szene('nebelgasse', 'Nebel über Ashgrove', 'ashgrove', [18, 5], 5, {
    wetter: 'nebel', pfad: 'laterne',
    async ablauf(nebel, page) {
      await nebel.evaluate(({ scene }) => {
        const { player, cameras } = scene();
        cameras.main.stopFollow();
        cameras.main.pan(player.x + 125, player.y, 4600, 'Sine.easeInOut');
      });
      await laufen(page, 3000);
    },
  }),
  szene('altmarkt', 'Markttag in Kettlegate', 'altmarkt', [12, 10], 5),
  szene('geistsicht', 'Das Siegel an der Brücke', 'ashgrove', [19, 6], 4, {
    async ablauf(nebel, page) {
      await page.waitForTimeout(800);
      await page.keyboard.press('q');
      await page.waitForFunction(() => window.__nebel.state.spiritVision);
    },
  }),
  szene('fallwand', 'Das Lied und der Frost', 'ashgrove', [20, 6], 6, {
    dom: true,
    async aufbau(nebel) {
      await karte(nebel, this);
      await nebel.evaluate(({ state, ui }) => {
        for (const id of ['frosted_lamp', 'greta_frost', 'testimony_humming', 'kit_heard']) state.addClue(id);
        ui.openNotebook('case_01');
      });
    },
    async ablauf(nebel, page) {
      for (const sel of ['[data-fact="lamp_frozen"]', '[data-fact="lullaby"]', '[data-act="combine"]']) {
        await page.waitForTimeout(900);
        await page.locator(sel).click();
      }
      if (!await nebel.evaluate(({ state }) => state.hasConclusion('unnatural_cold'))) throw new Error('Schluss fehlt');
    },
  }),
  szene('greta', 'Greta am Blumenstand', 'ashgrove', [10, 6], 6, {
    dom: true,
    async aufbau(nebel) {
      await karte(nebel, this);
      await nebel.evaluate(({ ui, content }) => ui.openDialogue({ ...content.npcs.greta, id: 'greta', dialogue: 'greta', start: 'start' }));
    },
    async ablauf(_, page) {
      await page.waitForTimeout(2100);
      await page.getByRole('button', { name: /letzte Nacht bemerkt|notice last night/ }).click();
    },
  }),
  // Die Altstadt ging im Regen in Bodenrauschen unter, die Oberstadt bleibt lesbar (Prüfung 06.12.).
  szene('wexmoor', 'Regen über der Oberstadt von Wexmoor', 'wx_oberstadt', [3, 7], 5, { wetter: 'regen', kapitel: 2 }),
  szene('chorfanatiker', 'Überfall im Lagerhaus', 'warehouse', [4, 6], 8, kampf('choir_zealots')),
  szene('koop', 'Zwei Ermittler am Kanal', 'ashgrove', [16, 15], 5, {
    koop: true, ablauf: (_, page) => laufen(page, 2600, ['d', 'ArrowRight']),
  }),
  // Der Speisewagen wirkte wie ein Zimmer. Am Bahnsteig von Wexmoor stehen Gleise, Lok mit Dampf und Güterwagen im Bild.
  szene('bahnhof', 'Abfahrt am Bahnhof von Wexmoor', 'wx_bahnhof', [12, 8], 4, {
    kapitel: 2, ablauf: (_, page) => laufen(page, 2800, ['a']),
  }),
  szene('kalkmarkt', 'Dunscars Kalkmarkt', 'ds_kalkmarkt', [13, 11], 5, { kapitel: 3 }),
  szene('aufstieg', 'Der erste Trank des Laternenpfads', 'revier', [10, 7], 4, {
    standzeit: 1400,
    async ablauf(nebel, page) {
      await page.waitForTimeout(650);
      await nebel.evaluate(({ state }) => {
        state.addItem('trank_laterne_9', 1);
        const ergebnis = state.drink('trank_laterne_9');
        if (!ergebnis.ok) throw new Error(ergebnis.text);
      });
    },
  }),
  szene('starling', 'Starling in der Sternwarte', 'sternwarte', [6, 8], 8, kampf('starling_fight')),
];
