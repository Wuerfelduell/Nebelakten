// Nach npm run build und npx vite preview --port 4287:
// node tools/qa/pq/karten.mjs [--jobs 2] [--nur revier,altmarkt] [--weiter]
// --direkt: ohne Service Worker und ohne Warten auf Hintergrundbilder. CANVAS=1: kein WebGL.
import { chromium } from 'playwright';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { parseArgs } from 'node:util';
import { protokoll, url } from './log.mjs';

const { values } = parseArgs({ args: process.argv.slice(2), options: {
  jobs: { type: 'string', default: '2' }, nur: { type: 'string' }, direkt: { type: 'boolean' },
  ziel: { type: 'string', default: 'docs/qa/codex_PQ/karten.json' }, weiter: { type: 'boolean' },
} });
const jobs = Number(values.jobs);
if (!Number.isInteger(jobs) || jobs < 1) throw Error('--jobs muss eine positive ganze Zahl sein');
mkdirSync(dirname(values.ziel), { recursive: true });
const bericht = values.weiter ? JSON.parse(readFileSync(values.ziel, 'utf8'))
  : { lauf: {}, fehler: [], fehlendeTexte: {} };
const speichern = () => writeFileSync(values.ziel, JSON.stringify(bericht) + '\n');

async function start(profil) {
  const [sprache, geraet] = profil.split('/');
  const handy = geraet === 'Handy';
  const page = await browser.newPage({
    viewport: handy ? { width: 667, height: 375 } : { width: 1280, height: 720 },
    hasTouch: handy, isMobile: handy, locale: sprache === 'en' ? 'en-US' : 'de-DE',
  });
  console.log(profil, 'Start');
  const status = { ort: profil + '/Start', page };
  const fehler = await protokoll(page, () => status.ort);
  status.sichern = () => { bericht.fehler.push(...fehler.splice(0)); speichern(); };
  page.once('close', status.sichern);
  await page.addInitScript(lang => {
    localStorage.setItem('nebelakten-zugang', JSON.stringify({ tipps: 'aus', ruhe: 'voll' }));
    localStorage.setItem('nebelakten-lang', lang);
  }, sprache);
  page.setDefaultTimeout(600000);
  const ziel = new URL(url);
  if (values.direkt) ziel.searchParams.set('sw', 'aus');
  ziel.searchParams.set('training', 'aus');
  ziel.searchParams.set('einstieg', 'training');
  await page.goto(ziel.href, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.__nebel?.ui.modal === 'title' && !window.__nebel.ui.booting);
  console.log(profil, 'Titel');
  await page.keyboard.press('Shift');
  await page.locator('#ui [data-act="new"]').evaluate(k => k.click());
  await page.locator('#ui [data-act="grad_normal"]').evaluate(k => k.click());
  await page.waitForFunction(() => window.__nebel.scene()?.player && window.__nebel.state.flags.has('training_nach')
    && !document.querySelector('.ladebild'));
  if (!await page.evaluate(({ sprache, handy }) => document.documentElement.lang === sprache
    && (navigator.maxTouchPoints > 0) === handy, { sprache, handy })) throw Error('Profil stimmt nicht: ' + profil);
  if (!values.direkt) {
    // Wie tools/trailer/start.mjs vor den Neustarts erst alle Streunerbilder laden.
    await page.evaluate(() => {
      const n = window.__nebel;
      if (n.nachladen().fertigMs == null) n.scene().kampfbilderAbwarten(() => {});
    });
    await page.waitForFunction(() => window.__nebel.nachladen().fertigMs != null
      && !window.__nebel.scene().kampfWartet, null, { polling: 500 });
  }
  status.sichern();
  return status;
}

// Läuft in der Seite. Dieselbe Auswahl wie tools/look/sonde.mjs, dazu der K4-Einstieg.
function karten() {
  const { content } = window.__nebel;
  const ids = Object.keys(content.maps).filter(id => [null, 'kettlegate', 'wexmoor', 'dunscar']
    .includes(content.maps[id].city ?? null) && !/^(ns_|treffen_)/.test(id));
  return [...new Set([...ids, 'hs_himmelsstadt', 'cw_gleisfuss', 'cw_buchbinderei'])];
}

async function begehen({ id, nacht }) {
  const { state, scene, ui, content } = window.__nebel;
  ui.close();
  state.pendingCombat = null;
  for (const f of ['tour_trank', 'k2_arrived', 'k3_arrived']) state.flags.add(f);
  if (id.startsWith('cw_')) state.flags.add('k4_arrived');
  else state.flags.delete('k4_arrived');
  state.map = id;
  state.spawn = 'default';
  state.position = null;
  state.playTime = nacht ? 450 : 150;
  state.syncClock();
  const welt = scene();
  await new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(Error('Karte lädt nicht')), 300000);
    welt.events.once('create', () => { clearTimeout(t); resolve(); });
    welt.scene.restart();
  });
  const s = scene();
  if (s.mapDef !== content.maps[id]) throw Error('Falsche Karte');
  s.roamers.graceUntil = s.patrols.graceUntil = Infinity;

  // Die längste freie Querstrecke suchen. Automatische Begegnungen auslassen,
  // damit keine Kampfszene die Beobachtungszeit der Karte verkürzt.
  const { grid, w, h } = s.tap.blockedGrid();
  const auto = s.interactables.filter(o => o.active && o.def.auto);
  let strecke = 0, x, y;
  for (let j = 0; j < h; j++) {
    let anfang = 0;
    for (let i = 0; i < w; i++) {
      const px = i * 16 + 8, py = j * 16 + 8;
      if (grid[j * w + i] || auto.some(o => Math.hypot(o.x - px, o.y - py) < o.def.auto + 8)) {
        anfang = i + 1;
      } else if ((i - anfang) * 16 > strecke) {
        strecke = (i - anfang) * 16;
        x = anfang * 16 + 8;
        y = py;
      }
    }
  }
  if (!strecke) throw Error('Keine freie Querstrecke');
  // Einmal an den Anfang setzen, dann nur die normale Tap-Steuerung und Physik.
  s.player.body.reset(x, y + 3);
  const an = performance.now();
  let max = 0, rechts = true, frames = 0;
  do {
    if (ui.modal) ui.close();
    if (!s.tap.active) s.tap.goTo(rechts ? x + strecke : x, y);
    await new Promise(r => requestAnimationFrame(r));
    if (state.map !== id || !s.sys.isActive()) throw Error('Karte verlassen');
    max = Math.max(max, s.player.x - x);
    if (Math.abs(s.player.x - (rechts ? x + strecke : x)) < 3) rechts = !rechts;
    frames++;
  } while (performance.now() - an < 5000 || (max < strecke - 3 && performance.now() - an < 90000));
  if (state.flags.has('k3h_nacht') !== nacht) throw Error('Falsche Tageszeit');
  const texte = document.documentElement.lang === 'en' ? Object.keys(JSON.parse(window.__i18nMissing())) : [];
  return { ms: Math.round(performance.now() - an), frames, x, y, strecke, erreicht: Math.round(max), texte };
}

async function pruefen(profil, gruppe, status) {
  for (const id of gruppe) {
    for (const nacht of [false, true]) {
      const ort = profil + '/' + id + (nacht ? '/Nacht' : '/Tag');
      const vor = bericht.lauf[ort];
      if (vor?.erreicht >= vor?.strecke - 3) continue;
      if (vor) (bericht.wiederholt ??= []).push({ ort, ...vor });
      status ??= await start(profil);
      status.ort = ort;
      try {
        const { texte, ...daten } = await status.page.evaluate(begehen, { id, nacht });
        for (const text of texte) bericht.fehlendeTexte[text] ??= ort;
        bericht.lauf[ort] = daten;
        console.log(ort, daten.ms, 'ms', daten.erreicht + '/' + daten.strecke, 'px');
      } catch (e) {
        bericht.lauf[ort] = { abbruch: e.message };
        console.error(ort, e.message);
        await status.page.close().catch(() => {});
        status.sichern();
        status = null;
      }
      status?.sichern();
    }
  }
  if (status) { await status.page.close(); status.sichern(); }
}

const browser = await chromium.launch({ args: process.env.CANVAS ? ['--disable-gpu', '--disable-webgl'] : [] });
try {
  const profile = ['de/PC', 'en/PC', 'de/Handy', 'en/Handy'];
  const erste = await start(profile[0]);
  const alle = await erste.page.evaluate(karten);
  const ids = values.nur ? values.nur.split(',') : alle;
  if (!ids.length || ids.some(id => !alle.includes(id))) throw Error('Unbekannte oder leere Kartenliste');
  console.log(ids.length, 'Karten,', ids.length * 8, 'Fälle');
  await Promise.all(Array.from({ length: jobs }, async (_, nr) => {
    for (const [i, profil] of profile.entries()) {
      // Pro Profil ein Browserkontext. Die Restprofile gleichmäßig verteilen.
      const gruppe = i >= profile.length - profile.length % jobs
        ? ids.filter((id, j) => (j + i) % jobs === nr) : i % jobs === nr ? ids : [];
      if (gruppe.length) await pruefen(profil, gruppe, !nr && !i ? erste : null);
    }
  }));
  const offen = Object.entries(bericht.lauf).filter(([, d]) => !(d.erreicht >= d.strecke - 3));
  console.log('Offen:', offen.length, 'Diagnosen:', bericht.fehler.length);
  if (offen.length || bericht.fehler.length) process.exitCode = 1;
} finally {
  await browser.close();
  speichern();
}
