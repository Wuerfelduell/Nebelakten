// Nach npm run build gegen vite preview. Je Kombination ein frischer Browserkontext.
// PQ_BILDER setzt einen eigenen Ordner für die Sichtprüfung der Überlauf-Kandidaten.
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { protokoll, url } from './log.mjs';

const aus = 'docs/qa/codex_PQ';
const bilder = process.env.PQ_BILDER ?? 'pq-fenster';
const canvas = process.env.CANVAS === '1';
mkdirSync(aus, { recursive: true });
mkdirSync(bilder, { recursive: true });

// Textrechtecke gegen den nächsten beschneidenden Vorfahren pro Achse prüfen.
// Scrollbare Inhalte sind erreichbar. Gewollte Auslassungspunkte separat behandeln.
function pruefeLayout({ modal, detail, touch }) {
  const ui = window.__nebel.ui;
  if (ui.modal !== modal || !!ui.touch !== touch) throw Error('Fenster oder Eingabemodus abweichend: ' + ui.modal + ', Touch ' + ui.touch);
  if (['title', 'pause'].includes(modal) && ui.titleView !== detail) throw Error('Falsche Ansicht: ' + ui.titleView);
  if (modal === 'notebook' && ui.tab !== detail) throw Error('Falscher Reiter: ' + ui.tab);
  if (detail === 'mark' && !ui.markMode) throw Error('Kein Fadenkreuz');
  if (detail === 'editor' && !ui.notizEdit) throw Error('Kein Markierungsdialog');
  if (detail === 'reise' && !ui.travelPick) throw Error('Keine Auswahl der Reiseart');
  const panel = document.querySelector(modal === 'foto' ? '.foto' : '#ui .layer .panel');
  if (!panel?.innerText.trim()) throw Error('Fenster fehlt oder ist leer');
  const rahmen = document.querySelector('#frame').getBoundingClientRect();
  const funde = new Map();
  const range = document.createRange();
  const name = el => el.tagName.toLowerCase() + [...el.classList].map(c => '.' + c).join('');
  for (const el of panel.querySelectorAll('*')) {
    if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
    const rects = [];
    for (const n of el.childNodes) {
      if (n.nodeType !== Node.TEXT_NODE || !n.textContent.trim()) continue;
      range.selectNodeContents(n);
      rects.push(...range.getClientRects());
    }
    const knopf = el.matches('button,input,select');
    if (!knopf && !rects.length) continue;
    if (knopf) rects.push(el.getBoundingClientRect());
    for (const r of rects) {
      let x = true, y = true;
      for (let p = el; p && (x || y); p = p.parentElement) {
        const s = getComputedStyle(p);
        const ende = p.id === 'frame';
        const k = ende ? rahmen : p.getBoundingClientRect();
        if (x && s.textOverflow === 'ellipsis' && s.overflowX === 'hidden') x = false;
        if (/auto|scroll/.test(s.overflowX)) x = false;
        if (/auto|scroll/.test(s.overflowY)) y = false;
        const dx = x && (ende || s.overflowX !== 'visible') ? Math.max(r.right - k.right, k.left - r.left) : 0;
        const dy = y && (ende || s.overflowY !== 'visible') ? Math.max(r.bottom - k.bottom, k.top - r.top) : 0;
        if (Math.max(dx, dy) > 3) {
          const key = name(el) + ' in ' + name(p);
          const px = Math.round(Math.max(dx, dy));
          if (px > (funde.get(key)?.px ?? 0)) funde.set(key, {
            px, achse: dx > dy ? 'x' : 'y', text: el.innerText?.trim().slice(0, 60),
          });
        }
        if (ende) break;
      }
    }
  }
  return Object.fromEntries(funde);
}

// Nur im flüchtigen Testkontext. Die dynamischen Reiter brauchen Post,
// Begleiter, Sekten, offene und gelöste Fälle sowie eine Zeitungsausgabe.
function notizbuch() {
  const { ui, state: s } = window.__nebel;
  ui.close();
  s.startTestmodus();
  s.flags.add('sk_freigegeben');
  s.checkPapers(true);
  s.tierClaim(Object.keys(s.tierDaten().list)[0]);
  s.postSync();
  if (!s.post.fach.length) s.post.fach.push({ id: s.postDaten().briefe[0].id, tag: 0, gelesen: false, antwort: null, beilage: null });
  ui.close();
  ui.openNotebook('quests');
  return ui.notebookTabs.map(t => t.id);
}

async function lauf(browser, lang, touch) {
  const id = lang + (touch ? '-handy' : '-pc');
  const viewport = touch ? { width: 667, height: 375 } : { width: 1280, height: 720 };
  const page = await browser.newPage({ viewport, hasTouch: touch, isMobile: touch, serviceWorkers: 'block',
    locale: lang === 'en' ? 'en-US' : 'de-DE' });
  let ort = 'Start';
  const fehler = await protokoll(page, () => id + '/' + ort);
  const daten = { id, viewport, touch, canvas, ansichten: [], kandidaten: {}, fehler, testfehler: [] };
  async function ansicht(modal, detail, oeffnen, suffix = '') {
    ort = modal + (detail ? '-' + detail : '') + suffix;
    try {
      await oeffnen();
      await page.waitForTimeout(350);
      await page.evaluate(async () => {
        await document.fonts.ready;
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      });
      const funde = await page.evaluate(pruefeLayout, { modal, detail, touch });
      daten.ansichten.push(ort);
      if (Object.keys(funde).length) {
        daten.kandidaten[ort] = funde;
        await page.screenshot({ path: join(bilder, id + '-' + ort + '.jpg'), quality: 85 });
      }
    } catch (e) {
      daten.testfehler.push({ ort, stack: e.stack });
      console.error(id, ort, e.message);
    }
  }
  const titel = v => page.evaluate(view => window.__nebel.ui.showTitle(view), v);
  const klick = selector => page.locator('#ui ' + selector).evaluate(el => el.click(), undefined, { timeout: 5000 });
  const pause = view => page.evaluate(v => window.__nebel.ui.openPause('', { view: v }), view);
  try {
    await page.addInitScript(l => {
      localStorage.setItem('nebelakten-lang', l);
      localStorage.setItem('nebelakten-zugang', JSON.stringify({ tipps: 'aus' }));
    }, lang);
    await page.goto(url + '?sw=aus&testmodus=1&training=aus&einstieg=training', { waitUntil: 'commit', timeout: 120000 });
    await page.waitForFunction(en => window.__nebel?.ui.modal === 'title' && !window.__nebel.ui.booting &&
      (!en || window.__i18nLookup?.('Neues Spiel')), lang === 'en', { timeout: 240000 });
    await page.waitForTimeout(2700); // Titelanimation
    for (const v of ['main', 'slots', 'backups', 'koop', 'join', 'hilfe', 'options', 'anzeige', 'zugang', 'keys',
      'extras', 'credits', 'erfolge', 'bestiar', 'galerie']) await ansicht('title', v, () => titel(v));
    const galerie = await page.locator('#ui [data-act^="gal_"]').evaluateAll(bs => bs.map(b => b.dataset.act));
    for (const v of galerie) await ansicht('title', v, () => titel(v));
    await titel('main');
    await ansicht('title', 'grad', () => klick('[data-act=new]'));
    ort = 'Spielstart';
    await klick('[data-act=grad_normal]');
    await page.waitForFunction(() => window.__nebel.scene()?.player && window.__nebel.state.flags.has('training_nach') &&
      !document.querySelector('.ladebild'), null, { timeout: 120000 });
    await page.evaluate(() => window.__nebel.ui.close());
    for (const v of ['main', 'fortschritt', 'statistik', 'erfolge', 'hilfe', 'controls', 'options', 'zugang', 'keys', 'anzeige']) {
      await ansicht('pause', v, () => pause(v));
    }
    await ansicht('pause', 'keys', async () => {
      await klick('[data-zk=pad]');
      await page.waitForSelector('html.padhilfe-an', { timeout: 5000 });
      await pause('keys');
      await page.locator('.tk-pad').first().evaluate(el => el.scrollIntoView(), undefined, { timeout: 5000 });
    }, '-gamepad');
    await pause('anzeige');
    await klick('[data-zk=pad]');
    await klick('[data-zk=pad]');
    await ansicht('chronik', '', () => page.evaluate(() => window.__nebel.ui.showChronik()));
    await page.evaluate(() => window.__nebel.ui.close());
    await ansicht('foto', '', async () => {
      await page.waitForTimeout(500);
      if (touch) await page.locator('[data-hud=foto]').tap({ timeout: 5000 });
      else await page.keyboard.press('k');
    });
    await page.evaluate(() => window.__nebel.ui.foto?.close());
    await ansicht('travel', 'karte', () => page.evaluate(() => {
      const { ui, state } = window.__nebel;
      ui.openTravel(state.map);
    }));
    await ansicht('travel', 'mark', () => touch ? page.locator('[data-act=mark]').tap({ timeout: 5000 }) : page.keyboard.press('m'));
    await ansicht('travel', 'editor', () => touch ? page.locator('.citymap .map').tap({ timeout: 5000 }) : page.keyboard.press('Enter'));
    await page.evaluate(() => window.__nebel.ui.close());
    const reiter = tab => ansicht('notebook', tab, () => page.evaluate(t => window.__nebel.ui.openNotebook(t), tab));
    await reiter('quests');
    const fall = await page.evaluate(() => {
      const { state, ui } = window.__nebel;
      const fall = state.content.cases.find(c => state.content.quests[c.id]);
      if (!fall) throw Error('Keine Fallakte gefunden');
      state.quests[fall.id] = 'active';
      ui.openNotebook('quests');
      return fall.id;
    });
    await reiter(fall);
    ort = 'Testmodus';
    const tabs = await page.evaluate(notizbuch);
    for (const t of ['items', 'pfad', 'personen', 'kulte', 'bestiar', 'zeitung', 'archiv', 'post', 'tiere', 'erfolge', 'lexikon']) {
      if (!tabs.includes(t)) daten.testfehler.push({ ort, fehlt: t });
    }
    for (const t of tabs) await reiter(t);
    for (const stadt of ['kettlegate', 'wexmoor', 'dunscar']) {
      await ansicht('travel', 'karte', () => page.evaluate(city => {
        const { ui, content } = window.__nebel;
        const von = content.travel.find(t => (t.city ?? 'kettlegate') === city && !t.direct);
        ui.openTravel(von.map);
        if (ui.travelCity !== city) throw Error('Falsche Stadt');
      }, stadt), '-' + stadt);
      await ansicht('travel', 'reise', () => page.evaluate(() => {
        const { ui } = window.__nebel;
        ui.travel(ui.travelDests.findIndex(d => !d.direct));
      }), '-' + stadt);
    }
    if (lang === 'en') daten.fehlendeTexte = Object.keys(JSON.parse(await page.evaluate(() => window.__i18nMissing())));
  } catch (e) {
    daten.testfehler.push({ ort, stack: e.stack });
    console.error(id, ort, e.message);
  } finally {
    await page.close();
    writeFileSync(join(aus, 'fenster-' + id + '.json'), JSON.stringify(daten, null, 2) + '\n');
    console.log(id, daten.ansichten.length, 'Ansichten,', Object.keys(daten.kandidaten).length, 'Kandidaten,',
      fehler.length, 'Browsermeldungen,', daten.testfehler.length, 'Prüffehler');
    if (daten.testfehler.length) process.exitCode = 1;
  }
}

const browser = await chromium.launch({ args: canvas ? ['--disable-gpu', '--disable-webgl'] : [] });
try {
  for (const touch of [false, true]) for (const lang of ['de', 'en']) await lauf(browser, lang, touch);
} finally {
  await browser.close();
}
