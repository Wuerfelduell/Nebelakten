import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';
import { transformWithEsbuild } from 'vite';

const scope = 'https://spiele.test/Nebelakten/';
const html = readFileSync('index.html', 'utf8');
const summe = text => createHash('sha256').update(text).digest('hex').slice(0, 12);
const liste = JSON.stringify({ 'bild.png': summe('Licht') });

// Der Worker bekommt nur diese Speicher, eine feste Dateiliste und simulierte Fetch-Ereignisse.
function worker({ dateiliste = liste } = {}) {
  const handler = {};
  const speicher = new Map();
  const cache = name => {
    if (!speicher.has(name)) speicher.set(name, new Map());
    const daten = speicher.get(name);
    const url = key => new URL(key.url ?? key, scope).href;
    return {
      keys: async () => [...daten.keys()].map(url => new Request(url)),
      match: async key => daten.get(url(key))?.clone(),
      put: async (key, response) => daten.set(url(key), response.clone()),
      delete: async key => daten.delete(url(key)),
    };
  };
  const self = { location: new URL(scope), registration: { scope }, clients: { claim() {} }, skipWaiting() {},
    addEventListener: (typ, fn) => { handler[typ] = fn; } };
  vm.runInNewContext(readFileSync('tools/sw/sw-vorlage.js', 'utf8').replace('__VERSION__', summe(liste)), {
    self, URL, Response, Uint8Array, crypto: webcrypto, setTimeout() {},
    fetch: async url => new Response(String(url).includes('sw-dateien.json') ? dateiliste : 'Licht'),
    caches: { open: async name => cache(name), match: (key, opt) => cache(opt.cacheName).match(key) },
  });
  const ausfuehren = async typ => {
    let fertig;
    handler[typ]({ waitUntil: p => { fertig = p; } });
    await fertig;
  };
  const abfangen = request => {
    let antwort;
    handler.fetch({ request, waitUntil() {}, respondWith: p => { antwort = p; } });
    return antwort;
  };
  return { ausfuehren, abfangen, speicher, cache };
}

test('Nur ein zur Worker-Version passender Dateiindex darf die Installation abschließen', async () => {
  await worker().ausfuehren('install');
  const unpassend = worker({ dateiliste: '{}' });
  await assert.rejects(unpassend.ausfuehren('install'));
  for (const daten of unpassend.speicher.values()) assert.equal(daten.size, 0);
});

test('Der Worker beachtet Scope, Methode, Navigation, Range und Query bei jeder Anfrage', async () => {
  const w = worker();
  const bild = new URL('bild.png', scope).href;
  for (const req of [new Request('https://spiele.test/bild.png'), new Request('https://extern.test/bild.png'),
    new Request(bild + '?session=lokal'), new Request(bild, { method: 'POST' }),
    new Request(bild, { headers: { Range: 'bytes=0-9' } }), { method: 'GET', mode: 'navigate' }]) {
    assert.equal(w.abfangen(req), undefined);
  }
  assert.equal(await (await w.abfangen(new Request(bild))).text(), 'Licht');
});

test('Aktivierung lässt Einträge anderer Installationen intakt, auch beim Wechsel vom alten Cache', async () => {
  const w = worker();
  const fremd = 'https://spiele.test/anderes/bild.png?v=123';
  const alt = w.cache('nebel-dateien');
  await alt.put(fremd, new Response('fremd'));
  const key = new URL(`bild.png?v=${summe('Licht')}`, scope).href;
  await alt.put(key, new Response('Licht', { headers: { 'X-Test': 'offline' } }));
  await w.ausfuehren('activate');
  assert.equal(await (await alt.match(fremd))?.text(), 'fremd');
  assert.equal((await w.abfangen(new Request(new URL('bild.png', scope)))).headers.get('X-Test'), 'offline');
});

async function registrieren(suche) {
  const quelle = readFileSync('src/core/ServiceWorker.js', 'utf8');
  const { code } = await transformWithEsbuild(quelle, 'ServiceWorker.js', {
    format: 'cjs', define: { 'import.meta.env': '{"PROD":true}' },
  });
  const ab = [], geloescht = [], angemeldet = [];
  const reg = s => ({ scope: s, unregister: async () => ab.push(s), update() {} });
  const lokal = reg(scope), fremd = reg('https://spiele.test/andere/');
  const tags = [`nebel-dateien:${scope}`, `nebel-meta:${scope}`, 'nebel-fremd', 'nebel-dateien'];
  const sw = { getRegistrations: async () => [lokal, fremd], getRegistration: async () => lokal,
    register: async url => { angemeldet.push(url); return lokal; } };
  const caches = { keys: async () => tags, delete: async k => geloescht.push(k) };
  const ctx = { URLSearchParams, URL, navigator: { serviceWorker: sw }, location: new URL(suche, scope), module: { exports: {} }, caches };
  vm.runInNewContext(code, ctx);
  await ctx.module.exports.registerServiceWorker();
  await new Promise(resolve => setImmediate(resolve));
  return { ab, geloescht: geloescht.sort(), angemeldet };
}

test('Abmelden betrifft ausschließlich diesen Scope und dessen zwei eigene Caches', async () => {
  const { ab, geloescht } = await registrieren('?sw=aus');
  assert.deepEqual(ab, [scope]);
  assert.deepEqual(geloescht, [`nebel-dateien:${scope}`, `nebel-meta:${scope}`]);
});

test('Ein ähnlicher Wert für sw aktiviert die normale Registrierung', async () => {
  const { ab, angemeldet } = await registrieren('?sw=aus-spaeter');
  assert.deepEqual(ab, []);
  assert.deepEqual(angemeldet, ['./sw.js']);
});

test('Nur eine durchgehend gleichherkunftige Fensterkette darf den Spieleinstieg laden', async () => {
  const modul = html.match(/<script\b([^>]*\btype="module"[^>]*)>([\s\S]*?)<\/script>/);
  assert.ok(modul);
  const src = modul[1].match(/\bsrc="([^"]+)"/);
  const { code } = await transformWithEsbuild(src ? `import('${src[1]}')` : modul[2], 'start.js', {
    format: 'cjs', supported: { 'dynamic-import': false },
  });
  const oben = { location: new URL(scope) };
  oben.top = oben.parent = oben;
  const kind = { location: oben.location, parent: oben, top: oben };
  const fremd = { get location() { throw new Error('anderer Origin'); }, parent: oben, top: oben };
  for (const [win, darf] of [[oben, true], [kind, true], [{ ...kind, parent: fremd }, false]]) {
    const geladen = [];
    vm.runInNewContext(code, { window: win, location: win.location, document: { body: { replaceChildren() {} } },
      require: name => { geladen.push(name); return {}; } });
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(geladen, darf ? ['/src/main.js'] : []);
  }
});

test('Webmanifest startet im Projekt und alle angegebenen Icons sind lokale Dateien', () => {
  const manifest = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8'));
  for (const pfad of [manifest.start_url, manifest.scope, ...manifest.icons.map(icon => icon.src)]) {
    assert.ok(new URL(pfad, scope).href.startsWith(scope));
  }
  for (const { src } of manifest.icons) assert.equal(readFileSync(resolve('public', src)).subarray(1, 4).toString(), 'PNG');
  for (const tag of html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)) {
    assert.equal(new URL(tag[1], scope).origin, new URL(scope).origin);
  }
});

test('Veröffentlichte Dateinamen und Textmanifeste enthalten keine lokalen Pfade oder Kontaktlisten', () => {
  function pruefe(ordner) {
    for (const eintrag of readdirSync(ordner, { withFileTypes: true })) {
      const pfad = resolve(ordner, eintrag.name);
      if (eintrag.isDirectory()) { pruefe(pfad); continue; }
      assert.doesNotMatch(eintrag.name, /(^\.env(?:\.|$)|\.(?:pem|key|bak|sqlite|log|sql)$)/i, pfad);
      if (!/\.(?:json|webmanifest|txt|md|csv|xml)$/i.test(pfad)) continue;
      assert.doesNotMatch(readFileSync(pfad, 'utf8'), /(?:\/[Uu]sers\/|\/home\/|\/workspace\/|[A-Za-z]:\\+Users\\+|[\w.%+-]+@[\w.-]+\.[A-Za-z]{2,}\b|-----BEGIN (?:[A-Z ]+ )?PRIVATE KEY-----)/, pfad);
    }
  }
  pruefe('public');
});

test('pakete=aus muss beim HTML-Vorladen und im Spiel exakt übereinstimmen', async () => {
  const { default: config } = await import('../vite.config.js');
  const vorladen = config.plugins.find(p => p.name === 'nebel-sammelpakete').transformIndexHtml.handler('</head>');
  const script = vorladen.match(/<script>([\s\S]*?)<\/script>/)[1];
  const { code } = await transformWithEsbuild(readFileSync('src/core/Sammelpakete.js', 'utf8'), 'Sammelpakete.js', { format: 'cjs' });
  for (const [search, anfragen] of [['?pakete=aus', 0], ['?pakete=aus-spaeter', 1], ['?normal=1', 1]]) {
    for (const entry of [script, code + '\nmodule.exports.paketeStart();']) {
      let anzahl = 0;
      const fetch = async () => { anzahl++; return new Response('{}'); };
      vm.runInNewContext(entry, { window: { fetch }, fetch, URLSearchParams, location: { search }, performance, module: { exports: {} } });
      assert.equal(anzahl, anfragen, search);
    }
  }
});
