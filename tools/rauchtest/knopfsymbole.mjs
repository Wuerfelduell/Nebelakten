import assert from 'node:assert/strict';
import { join } from 'node:path';

export async function pruefeKnopfsymbole(page, url, ausgabe, weiterklicken) {
  await page.addInitScript(() => {
    localStorage.setItem('nebelakten-lang', 'de');
    window.pruefPad = {
      id: 'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)',
      index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], timestamp: 0,
      buttons: Array.from({ length: 17 }, () => ({ value: 0, pressed: false, touched: false })),
    };
    Object.defineProperty(navigator, 'getGamepads', { value: () => [window.pruefPad, null, null, null] });
  });

  async function foto(name, selektor, symbole) {
    await page.locator(selektor).first().waitFor();
    await page.waitForFunction(([sel, erwartet]) => {
      const tasten = [...document.querySelector(sel).querySelectorAll('[data-pad]')].filter(el => el.getClientRects().length);
      return erwartet.every(text => tasten.some(el => el.textContent === text));
    }, [selektor, symbole]);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ animations: 'disabled', path: join(ausgabe, 'dualsense-' + name + '.png') });
  }

  async function knopf(index) {
    await page.evaluate(async i => {
      const taste = window.pruefPad.buttons[i];
      for (const an of [true, false]) {
        taste.pressed = an;
        taste.value = Number(an);
        window.pruefPad.timestamp = performance.now();
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      }
    }, index);
  }

  await page.goto(url + '?sw=aus&einstieg=fall');
  await page.waitForFunction(() => window.__nebel?.ui.modal === 'title' && !window.__nebel.ui.booting, null, { timeout: 90000 });
  await foto('titel', '.tm-foot', ['✕', '○']);
  const klick = akt => page.locator('#ui [data-act="' + akt + '"]:visible').first().click();
  await klick('options');
  await klick('keys');
  await page.locator('[data-act="padsymbole"]').getByText('PlayStation').waitFor();
  await page.screenshot({ animations: 'disabled', path: join(ausgabe, 'dualsense-steuerung.png') });
  await klick('back');
  await klick('back');
  await klick('new');
  await klick('grad_normal');
  await foto('intro', '.it-knoepfe', ['✕', '○']);
  await weiterklicken(page, () => window.__nebel.state.flags.has('briefed_01'));
  await page.evaluate(() => { const ui = window.__nebel.ui; ui.close(); ui.openNotebook('quests'); });
  await foto('notizbuch', '.nb-padhint', ['□', 'L1', 'R1', '○']);
  await knopf(2);
  await foto('bildschirmtastatur', '.pk-hilfe', ['✕', '○', '□', '△', 'Options']);

  // Auch ohne passende Schrift müssen die vier farbigen Formen im Browser tatsächlich dekodieren.
  const formen = await page.locator('.pk-hilfe .ps-symbol').evaluateAll(async elemente =>
    Promise.all(elemente.map(async el => {
      const bild = new Image();
      const url = getComputedStyle(el).backgroundImage.match(/^url\("(.*)"\)$/)?.[1];
      if (!url?.startsWith('data:image/svg+xml')) throw Error('Fehlende Form für ' + el.textContent);
      bild.src = url;
      await bild.decode();
      return el.textContent;
    })));
  assert.deepEqual(formen.sort(), ['✕', '○', '□', '△'].sort());

  await page.evaluate(() => { window.pruefPad = { ...window.pruefPad, id: 'Pro Controller' }; });
  await page.waitForFunction(() => document.querySelector('.pk-hilfe [data-pad="A"]')?.textContent === 'B');
  await page.evaluate(() => { window.pruefPad = { ...window.pruefPad, id: 'DualSense Wireless Controller' }; });
  await page.waitForFunction(() => document.querySelector('.pk-hilfe [data-pad="A"]')?.textContent === '✕');
  await knopf(1);
  await page.evaluate(() => { window.__nebel.ui.close(); window.__nebel.scene().startCombat('archive_rats'); });
  await page.waitForFunction(() => window.__nebel.ui.combatScene?.phase === 'intro');
  await page.keyboard.press('e');
  await foto('kampf', '.cb-text .pad-only', ['✕', '○', 'Share/Create']);
}
