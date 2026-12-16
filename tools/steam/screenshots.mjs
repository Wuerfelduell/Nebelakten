// Steam-Screenshots K1–K3 (16.12.2026): echte Spielbilder MIT Oberfläche (HUD, Kampfmenü, Notizbuch, Gespräch),
// 1920 × 1080 PNG. Steam verlangt Bilder aus dem Spiel; Schrift und Bedienelemente gehören dazu.
// Aufruf nach `npm run build`:
//   node tools/steam/screenshots.mjs [--nur k1_kampf] [--sprache de|en]
// Ausgabe: steam-screenshots/<sprache>/<nr>_<id>.png (nicht im Repo, Ordner steht in .gitignore).
// Aufbau der Orte und Kämpfe wie die Trailer-Takes (tools/trailer/szenen.mjs): frischer Spielstand je Bild,
// Wetter und Tageszeit echt eingestellt, Holts Training übersprungen. Spielwerte werden nicht verändert.
import { chromium } from 'playwright';
import { preview } from 'vite';
import { mkdir, writeFile, access } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { karte, laufen } from '../trailer/szenen.mjs';

const { values } = parseArgs({ options: { nur: { type: 'string' }, sprache: { type: 'string', default: 'de' } } });
const sprache = values.sprache;
if (!['de', 'en'].includes(sprache)) throw new Error('--sprache erwartet de oder en');

/** Kampf aufbauen: Ermittler auf die Mindest-Sequenz des Kampfs, Bossauftritt als gesehen markieren, zwei echte Züge. */
function kampfBild(encounter, { pfad = 'eisen', karteNr } = {}) {
  return {
    encounter, pfad, kapitel: karteNr ?? 1,
    async aufbau(nebel, page) {
      await karte(nebel, this);
      await nebel.evaluate(({ scene, state }, id) => {
        const enc = state.content.encounters[id];
        if (!enc) throw new Error('Kampf fehlt: ' + id);
        // Szenen vor dem Kampf überspringen (sie haben eigene Bilder in der Galerie).
        for (const k of ['k1_starling_auftritt', 'k3_starling_verwandlung', 'k2_brandt_neu_auftritt']) state.flags.add('bs_' + k);
        if (enc.min_seq) state.pathway.seq = enc.min_seq;
        state.updateMaxHp();
        state.hp = state.maxHp;
        scene().startCombat(id);
      }, this.encounter);
      await page.waitForFunction(() => window.__nebel.ui.combatScene?.phase === 'intro', null, { timeout: 120000 });
      await nebel.evaluate(({ ui }) => ui.combatScene.onKey('confirm', 1));
    },
    async ablauf(nebel, page) {
      await nebel.evaluate(({ ui }) => {
        const s = ui.combatScene;
        const c = s.combat;
        const aktionen = s.bildAktionen = [];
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
      // Bild im zweiten Zug, während der Taktleiste der Fertigkeit: Ermittler holt aus, Leiste und Zielzone im Bild.
      await page.waitForFunction(() => {
        const s = window.__nebel.ui.combatScene;
        const b = s?.qte?.bar;
        return s && s.bildAktionen?.length >= 2 && s.phase === 'qte' && b && !b.done && performance.now() >= b.start
          && Math.abs(s.qtePos(performance.now()) - b.zone.center) <= b.zone.perfect * 3;
      }, null, { timeout: 90000, polling: 'raf' });
    },
  };
}

const bild = (id, titel, map, tile, extra = {}) => ({ id, titel, map, tile, aufbau(nebel) { return karte(nebel, this); }, ...extra });

export const bilder = [
  bild('k1_altmarkt', 'Kettlegate: Markttag am Altmarkt', 'altmarkt', [12, 10], {
    pfad: 'laterne', async ablauf(_, page) { await laufen(page, 1600); },
  }),
  bild('k1_geistsicht', 'Kettlegate: Geistsicht zeigt das Siegel an der Brücke', 'ashgrove', [19, 6], {
    async ablauf(_, page) {
      await page.waitForTimeout(800);
      await page.keyboard.press('q');
      await page.waitForFunction(() => window.__nebel.state.spiritVision);
      await page.waitForTimeout(1600);
    },
  }),
  bild('k1_notizbuch', 'Kettlegate: Zwei Beobachtungen ergeben „Kein Unfall“', 'ashgrove', [20, 6], {
    async aufbau(nebel) {
      await karte(nebel, this);
      await nebel.evaluate(({ state, ui }) => {
        for (const id of ['frosted_lamp', 'greta_frost', 'testimony_humming', 'kit_heard']) state.addClue(id);
        ui.openNotebook('case_01');
      });
    },
    async ablauf(nebel, page) {
      for (const sel of ['[data-fact="lamp_frozen"]', '[data-fact="lullaby"]', '[data-act="combine"]']) {
        await page.waitForTimeout(500);
        await page.locator(sel).click();
      }
      if (!await nebel.evaluate(({ state }) => state.hasConclusion('unnatural_cold'))) throw new Error('Schluss fehlt');
      await page.waitForTimeout(1200);
    },
  }),
  bild('k1_gespraech', 'Kettlegate: Greta am Blumenstand', 'ashgrove', [10, 6], {
    async aufbau(nebel) {
      await karte(nebel, this);
      await nebel.evaluate(({ ui, content }) => ui.openDialogue({ ...content.npcs.greta, id: 'greta', dialogue: 'greta', start: 'start' }));
    },
    async ablauf(_, page) { await page.waitForTimeout(2400); },
  }),
  bild('k1_kampf', 'Kettlegate: Überfall im Lagerhaus', 'warehouse', [4, 6], kampfBild('choir_zealots')),
  bild('k2_wexmoor', 'Wexmoor: Regen am Salzmarkt', 'wx_salzmarkt', [10, 8], {
    wetter: 'regen', kapitel: 2, async ablauf(_, page) { await page.waitForTimeout(1500); },
  }),
  bild('k3_kalkmarkt', 'Dunscar: Der offene Kalkmarkt', 'ds_kalkmarkt', [13, 11], {
    kapitel: 3, async ablauf(_, page) { await laufen(page, 1400); },
  }),
  bild('k3_starling', 'Dunscar: Starling am Endbahnhof', 'ds_endbahnhof', [8, 10], kampfBild('ds_starling', { karteNr: 3 })),
];

async function spielStarten(page, origin) {
  await page.addInitScript(() => localStorage.setItem('nebelakten-zugang', JSON.stringify({ tipps: 'aus', ruhe: 'voll' })));
  await page.addInitScript(l => localStorage.setItem('nebelakten-lang', l), sprache);
  await page.goto(origin + '/?training=aus&einstieg=training&playtest=0', { waitUntil: 'commit', timeout: 120000 });
  await page.waitForFunction(() => window.__nebel?.ui.modal === 'title' && !window.__nebel.ui.booting, null, { timeout: 240000 });
  await page.locator('#ui [data-act="new"]').evaluate(k => k.click());
  const weltBereit = await page.evaluateHandle(() => {
    const start = { fertig: false };
    window.__nebel.scene().events.once('create', () => { start.fertig = true; });
    return start;
  });
  await page.locator('#ui [data-act="grad_normal"]').evaluate(k => k.click());
  await page.waitForFunction(() => !document.querySelector('.ladebild'), null, { timeout: 120000 });
  await page.waitForFunction(w => w.fertig, weltBereit, { timeout: 120000 });
  await weltBereit.dispose();
  await page.waitForFunction(() => window.__nebel.scene()?.player && window.__nebel.state.flags.has('training_nach'));
  await page.evaluate(() => {
    const n = window.__nebel;
    if (n.nachladen().fertigMs == null) n.scene().kampfbilderAbwarten(() => {});
  });
  await page.waitForFunction(() => window.__nebel.nachladen().fertigMs != null && !window.__nebel.scene().kampfWartet,
    null, { polling: 500, timeout: 300000 });
  return page.evaluateHandle(() => window.__nebel);
}

const auswahl = bilder.filter(b => values.nur === undefined || b.id === values.nur);
if (!auswahl.length) throw new Error('Unbekanntes Bild. Verfügbar: ' + bilder.map(b => b.id).join(', '));
await access('dist/index.html').catch(() => { throw new Error('Zuerst npm run build ausführen.'); });
const ziel = resolve('steam-screenshots', sprache);
await mkdir(ziel, { recursive: true });
const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
const browser = await chromium.launch();
const origin = 'http://127.0.0.1:' + server.httpServer.address().port;
const bericht = [];
try {
  for (const b of auswahl) {
    // Jeder Kampf und jedes Bild in einem frischen Browser: kein Rest aus der vorigen Szene im Bild.
    const ctx = await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 2, serviceWorkers: 'block' });
    const fehler = [];
    try {
      const page = await ctx.newPage();
      page.setDefaultTimeout(30000);
      page.on('pageerror', e => fehler.push('Seitenfehler: ' + e.message));
      const nebel = await spielStarten(page, origin);
      await b.aufbau(nebel, page);
      await page.waitForTimeout(900);
      await b.ablauf(nebel, page);
      const nr = String(bilder.indexOf(b) + 1).padStart(2, '0');
      const datei = join(ziel, `${nr}_${b.id}.png`);
      // Meldungen (Zeitung, Post) gehören nicht ins Store-Bild.
      await page.addStyleTag({ content: '.toasts{display:none!important}' });
      await page.waitForTimeout(100);
      await writeFile(datei, await page.screenshot({ type: 'png' }));
      bericht.push([b.id, 'ok', datei, fehler.join(' · ')]);
    } catch (e) {
      bericht.push([b.id, 'FEHLER', e.message.split('\n')[0], fehler.join(' · ')]);
    } finally { await ctx.close(); }
    console.log(bericht.at(-1).join(' | '));
  }
} finally {
  await browser.close();
  await server.close();
}
if (bericht.some(z => z[1] !== 'ok')) process.exitCode = 1;
