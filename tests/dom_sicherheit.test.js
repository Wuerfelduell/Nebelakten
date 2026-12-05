import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { ptLaden } from '../src/core/Playtest.js';
import { slotZeilen } from '../src/ui/TitleMenu.js';

test('Platzvorschau zeigt fremde Namen und Sequenzen als Text für beide Spieler', () => {
  const pw = { id: 'laterne', seq: '<b>7</b>' };
  const lines = slotZeilen({ maps: {}, pathways: {} }, {
    map: 'altmarkt', pathway: pw, p2: { active: true, pathway: pw }, playerNames: ['A & B', '<b>Gast</b>'],
  }).join(' ');
  assert.doesNotMatch(lines, /<b>/);
  assert.match(lines, /A &amp; B/);
  assert.match(lines, /&lt;b&gt;Gast&lt;\/b&gt;/);
  assert.equal(lines.split('Seq &lt;b&gt;7&lt;\/b&gt;').length - 1, 2);
});

test('Playtest-Archiv begrenzt gespeicherte Kategorien und Bildquellen, behält den Notiztext', () => {
  const notes = [
    { id: 'a', text: 'A < B', kategorie: '<i>Text</i>', foto: 'bilder/bericht.jpg' },
    { id: 'b', text: 'B', kategorie: 'idee', foto: 'data:image/jpeg;base64,QQ=="' },
    { id: 'c', text: 'C', kategorie: 'text', foto: 'data:image/jpeg;base64,QQ==' },
  ];
  const cleaned = ptLaden({ getItem: () => JSON.stringify(notes) });
  assert.equal(cleaned[0].text, 'A < B');
  assert.equal(cleaned[0].kategorie, 'fehler');
  assert.equal(cleaned[0].foto, null);
  assert.equal(cleaned[1].foto, null);
  assert.equal(cleaned[2].foto, notes[2].foto);
});

test('Gäste spiegeln nur passive UI, behalten Symbole, Suchfeld, Klickpfade und Knoten bei Änderungen', async (t) => {
  const file = readFileSync(new URL('../src/net/morph.js', import.meta.url), 'utf8');
  let browser;
  try { browser = await chromium.launch(); }
  catch (err) {
    if (!String(err).includes("Executable doesn't exist")) throw err;
    return t.skip('Chromium für den DOM-Test fehlt (npx playwright install chromium)');
  }
  try {
    const page = await browser.newPage();
    const requests = [];
    await page.route('**/*', (route) => {
      const url = new URL(route.request().url());
      requests.push(url.href);
      if (url.pathname === '/spiel/morph.js') return route.fulfill({ contentType: 'text/javascript', body: file });
      if (url.pathname === '/spiel/') return route.fulfill({ contentType: 'text/html', body: '<main></main>' });
      return route.abort();
    });
    await page.goto('https://spiel.invalid/spiel/');
    const result = await page.evaluate(async () => {
      const { morphChildren, elementPath } = await import('./morph.js');
      const root = document.querySelector('main');
      const html = '<article><template>ausgeblendet</template><button type="button" class="key" onclick="">Greifen</button>'
        + '<input type="search" value="Licht"><svg viewBox="0 0 4 4"><path d="M1 1h2" fill="#aaa"/></svg>'
        + '<img src="https://bilder.invalid/fern.png"><span style="width:25%;background-image:url(./sprites/a.png)"></span>'
        + '<span style="background-image:url(https://bilder.invalid/fern.png)"></span></article>';
      morphChildren(root, html);
      const button = root.querySelector('button');
      morphChildren(root, html.replace('Greifen', 'Suchen'));
      return {
        stable: button === root.querySelector('button'), text: button.textContent, path: elementPath(root, button),
        handler: button.hasAttribute('onclick'), template: !!root.querySelector('template'), field: root.querySelector('input').type,
        svg: root.querySelector('path').getAttribute('fill'), foreignImg: root.querySelector('img').hasAttribute('src'),
        style: root.querySelector('article').children[5].style.cssText, foreignStyle: root.querySelector('article').lastChild.style.backgroundImage,
      };
    });
    assert.deepEqual(result, {
      stable: true, text: 'Suchen', path: [0, 1], handler: false, template: false, field: 'search', svg: '#aaa',
      foreignImg: false, style: 'width: 25%; background-image: url("./sprites/a.png");', foreignStyle: '',
    });
    assert.ok(requests.every((url) => new URL(url).hostname === 'spiel.invalid'));
  } finally { await browser.close(); }
});
