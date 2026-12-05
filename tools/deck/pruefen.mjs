// Nach npm run build: npm run deckpruefung. Der lokale Testzugang stellt echte Spielansichten her.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { preview } from 'vite';
import { chromium } from 'playwright';

const ausgabe = 'deck-pruefung';
const bericht = [];

// Ein Textknoten kann mehrere Zeilen haben und in einer abgeschnittenen Scrollliste liegen.
function messen() {
  const ui = document.querySelector('#ui');
  const bild = document.querySelector('#game canvas').getBoundingClientRect();
  const ausschnitt = (r, el) => {
    let { left, right, top, bottom } = r;
    for (let p = el; p; p = p.parentElement) {
      const stil = getComputedStyle(p);
      const box = p.getBoundingClientRect();
      if (stil.overflowX !== 'visible') { left = Math.max(left, box.left); right = Math.min(right, box.right); }
      if (stil.overflowY !== 'visible') { top = Math.max(top, box.top); bottom = Math.min(bottom, box.bottom); }
    }
    return Math.max(left, 0) < Math.min(right, innerWidth) && Math.max(top, 0) < Math.min(bottom, innerHeight);
  };
  const walker = document.createTreeWalker(ui, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let anzahl = 0, minimum = Infinity;
  const befunde = [];
  for (let knoten; (knoten = walker.nextNode());) {
    const el = knoten.parentElement;
    const text = knoten.textContent.trim();
    if (!text || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    range.selectNodeContents(knoten);
    if (![...range.getClientRects()].some(r => ausschnitt(r, el))) continue;
    const px = parseFloat(getComputedStyle(el).fontSize);
    anzahl++;
    minimum = Math.min(minimum, px);
    if (px < 9) {
      const pfad = [];
      for (let p = el; p !== ui; p = p.parentElement) {
        pfad.unshift(p.localName + [...p.classList].map(c => '.' + CSS.escape(c)).join(''));
      }
      befunde.push({ selektor: '#ui > ' + pfad.join(' > '), text, px });
    }
  }
  const breite = Math.max(0, Math.min(innerWidth, bild.right) - Math.max(0, bild.left));
  const hoehe = Math.max(0, Math.min(innerHeight, bild.bottom) - Math.max(0, bild.top));
  return { anzahl, minimum, flaeche: breite * hoehe / (innerWidth * innerHeight), befunde };
}

async function durchlauf(browser, url, sprache) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, locale: sprache });
  let page;
  try {
    await ctx.addInitScript(lang => {
      localStorage.setItem('nebelakten-lang', lang);
      // Normale Schrift als kleinere Variante prüfen, einschließlich der Gamepad-Beschriftungen.
      localStorage.setItem('nebelakten-zugang', JSON.stringify({ bild: 'auto', text: 'normal', pad: 'an' }));
    }, sprache);
    page = await ctx.newPage();
    page.setDefaultTimeout(60000);
    const fehler = [];
    page.on('pageerror', e => { fehler.push(e.message); console.error(e.message); });
    const knopf = akt => page.locator('#ui [data-act="' + akt + '"]').first();
    async function ansicht(name, selektor) {
      await page.locator(selektor).first().waitFor({ state: 'visible' });
      await page.evaluate(async () => {
        await document.fonts.ready;
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      });
      const werte = await page.evaluate(messen);
      assert.ok(werte.anzahl, name + ': keine sichtbaren Texte');
      bericht.push({ sprache, name, ...werte });
      await page.screenshot({ path: join(ausgabe, sprache + '-' + name + '.png') });
      console.log(sprache, name, (werte.flaeche * 100).toFixed(1) + ' %', werte.minimum.toFixed(2) + ' px', werte.befunde.length + ' unter 9 px');
      for (const b of werte.befunde) console.log(' ', b.px, b.selektor, b.text);
    }
    await page.goto(url + '?sw=aus&einstieg=fall', { waitUntil: 'commit' });
    await page.waitForFunction(() => window.__nebel?.game?.canvas && !window.__nebel.ui.booting && window.__nebel.ui.modal === 'title', null, { timeout: 300000 });
    await ansicht('titel', '[data-act="new"]');
    await knopf('options').click();
    await ansicht('optionen', '[data-act="anzeige"]');
    await knopf('anzeige').click();
    await ansicht('anzeige', '[data-zk="bild"]');
    const bildwahl = page.locator('[data-zk="bild"]');
    assert.equal(await bildwahl.locator('b').innerText(), sprache === 'en' ? 'Automatic' : 'Automatisch');
    // Die Wahl wirkt sofort, auch auf die Eingabekoordinaten. Für den Rundgang wieder Automatisch wählen.
    for (const [breite, modus] of [[960, 'scharf'], [1280, 'fuellend'], [1280, 'auto']]) {
      await bildwahl.click();
      assert.equal(await page.locator('#game canvas').evaluate(el => el.getBoundingClientRect().width), breite);
      assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('nebelakten-zugang')).bild), modus);
      if (modus === 'scharf') assert.ok(await page.locator('.tm-stamp').evaluate(el => parseFloat(getComputedStyle(el).fontSize) >= 9));
    }
    await knopf('back').click();
    await knopf('back').click();
    await knopf('new').click();
    await knopf('grad_normal').click();
    await page.waitForFunction(() => window.__nebel.ui.modal !== 'title');
    // Introtafeln, die dem ersten Gespräch vorausgehen, über ihren Weiter-Knopf schließen.
    await page.waitForFunction(() => {
      if (window.__nebel.ui.modal === 'dialogue') return true;
      document.querySelector('#ui .layer button.next, #ui .layer [data-act="ok"]')?.click();
      return false;
    }, null, { polling: 300 });
    await ansicht('gespraech', '#ui .dialogue');

    // Das Empfangsgespräch regulär zu Ende lesen.
    for (let i = 0; i < 40 && await page.evaluate(() => !window.__nebel.state.flags.has('briefed_01')); i++) {
      await page.locator('#ui .dialogue button.next:visible, #ui .choices button:visible:enabled, #ui .message button.next:visible').first().click();
    }
    await page.waitForFunction(() => window.__nebel.state.flags.has('briefed_01') && window.__nebel.scene()?.player);
    await page.evaluate(() => window.__nebel.ui.close());
    await page.waitForFunction(() => window.__nebel.ui.modal === null);
    await ansicht('welt', '#ui .hud-left');

    // Phaser rechnet CSS-Koordinaten beider Bildhälften auf das gleiche 480×270-Canvas zurück.
    await page.evaluate(() => {
      const { game, ui } = window.__nebel;
      const r = game.canvas.getBoundingClientRect();
      ui.setSplit(true);
      try {
        for (const n of [1, 2]) {
          const h = ui.half(n).box.getBoundingClientRect();
          if (Math.abs(h.width - r.width / 2) > 1 || Math.abs(h.left - (r.left + (n - 1) * r.width / 2)) > 1
              || Math.abs(game.scale.transformX(h.left + h.width / 2) - (n === 1 ? 120 : 360)) > 1
              || Math.abs(game.scale.transformY(h.top + h.height / 2) - 135) > 1) throw Error('Eingabe oder Bildhälfte verschoben');
        }
      } finally { ui.setSplit(false); }
    });
    await page.keyboard.press('KeyK');
    const foto = page.locator('.foto-bild');
    await foto.waitFor();
    assert.ok(await foto.evaluate(el => {
      const r = el.getBoundingClientRect(), spiel = document.querySelector('#game canvas').getBoundingClientRect();
      return el.width === 480 && el.height === 270 && ['width', 'height', 'top', 'left'].every(k => Math.abs(r[k] - spiel[k]) < 1);
    }), 'Fotovorschau deckt das Spielbild ab');
    await page.keyboard.press('Escape');
    await foto.waitFor({ state: 'detached' });

    await page.evaluate(() => window.__nebel.ui.openNotebook('quests'));
    await ansicht('notizbuch', '.tab.sel[data-tab="quests"]');
    await page.evaluate(() => window.__nebel.ui.close());

    // Spätere Reiter mit echten Funden, einem abgeschlossenen Fall und einem Brief freischalten.
    await page.evaluate(() => {
      const { state: s, ui, content } = window.__nebel;
      s.bestiarBegegnet('archive_rats');
      s.tierClaim('tier_kater');
      s.flags.add('k3_arrived');
      s.sektenUnlock();
      s.papers.push(content.newspapers[0].id);
      s.post.fach.push({ id: s.postDaten().briefe[0].id, gelesen: false });
      for (const [id, q] of Object.entries(content.quests)) if (q.case) s.quests[id] = 'active';
      s.endings.case_09 = 'c9_perfect';
      ui.openNotebook('quests');
    });
    const reiter = page.locator('#ui .tabs [data-tab]');
    const ids = await reiter.evaluateAll(bs => bs.map(b => b.dataset.tab));
    for (const id of ['quests', 'items', 'pfad', 'personen', 'kulte', 'bestiar', 'zeitung', 'archiv', 'post', 'tiere', 'erfolge', 'lexikon', 'case_01']) assert.ok(ids.includes(id), 'Reiter fehlt: ' + id);
    for (const id of ids) {
      await page.locator('[data-tab="' + id + '"]').click();
      await ansicht(id === 'items' ? 'inventar' : 'notizbuch-' + id, '.tab.sel[data-tab="' + id + '"]');
    }
    await page.evaluate(() => { const { ui, state } = window.__nebel; ui.close(); ui.openTravel(state.map); });
    await ansicht('karte', '#ui .citymap');
    await page.evaluate(() => {
      const { ui, scene } = window.__nebel;
      ui.close();
      scene().startCombat('archive_rats');
    });
    await page.waitForFunction(() => window.__nebel.ui.modal === 'combat' && window.__nebel.ui.combatScene?.combat);
    await ansicht('kampf', '#ui .cb-players');
    await page.evaluate(() => {
      const { game, ui } = window.__nebel;
      game.scene.stop('combat');
      ui.close();
      ui.showTitle('slots');
    });
    await ansicht('speichermenue', '#ui .tm-slots');
    await page.evaluate(() => {
      const { ui, content } = window.__nebel;
      ui.pendingChapter = content.endings.c9_perfect.chapter;
      ui.close();
    });
    // Tafel und Papier werden erst beim Öffnen geladen. Beide müssen auf dem Foto stehen.
    await page.locator('#ui .chapterbook').evaluate(async el => {
      const papier = new Image();
      const url = getComputedStyle(el).backgroundImage.match(/^url\("(.*)"\)$/);
      if (!url) throw Error('Hintergrund der Kapitelkarte fehlt');
      papier.src = url[1];
      await Promise.all([papier.decode(), el.querySelector('img.scene').decode()]);
    });
    await ansicht('kapitelende-k1', '#ui .chapterbook');
    assert.deepEqual(fehler, [], 'Seitenfehler');
  } catch (e) {
    if (page && !page.isClosed()) {
      console.error(sprache, await page.evaluate(() => ({
        fenster: window.__nebel?.ui.modal, text: document.body.innerText.slice(-600),
      })).catch(() => 'Seite geschlossen'));
      await page.screenshot({ path: join(ausgabe, sprache + '-abbruch.png'), timeout: 5000 }).catch(() => {});
    }
    throw e;
  } finally { await ctx.close(); }
}

await mkdir(ausgabe, { recursive: true });
const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
let browser;
try {
  const url = server.resolvedUrls.local[0];
  browser = await chromium.launch();
  for (const sprache of ['de', 'en']) await durchlauf(browser, url, sprache);
  const klein = bericht.reduce((n, r) => n + r.befunde.length, 0);
  const flaeche = Math.min(...bericht.map(r => r.flaeche));
  console.log(bericht.length + ' Ansichten, ' + klein + ' Texte unter 9 px, mindestens ' + (flaeche * 100).toFixed(1) + ' % Spielbild.');
  if (klein || flaeche < 0.85) process.exitCode = 1;
} finally {
  try { await browser?.close(); } finally { await server.close(); }
  await writeFile(join(ausgabe, 'bericht.json'), JSON.stringify(bericht, null, 2) + '\n');
}
