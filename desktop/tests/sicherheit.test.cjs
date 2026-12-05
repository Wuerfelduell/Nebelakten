const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const { pathToFileURL } = require('node:url');
const { dateipfad, intern, extern, handler } = require('../lib/protokoll.cjs');
const { verbinden } = require('../lib/steam.cjs');

test('Steam Input liefert nur einen eindeutig zuordenbaren Symbolsatz', () => {
  let typen = [];
  let starts = 0;
  const input = {
    init: () => { starts++; },
    getControllers: () => typen.map(typ => ({ getType: () => typ })),
  };
  const steam = verbinden(() => ({ init: () => ({ achievement: {}, input }) }), 480, []);
  for (const [geraete, satz] of [
    [[], null], [['GenericGamepad'], null], [['SteamDeckController'], 'deck'],
    [['PS4Controller', 'PS5Controller'], 'playstation'], [['SwitchProController'], 'switch'],
    [['XBoxOneController'], 'xbox'], [['PS5Controller', 'XBox360Controller'], null],
  ]) {
    typen = geraete;
    assert.equal(steam.controllerSatz(), satz);
  }
  assert.equal(starts, 1);
});
const fenster = require('../lib/fenster.cjs');

test('Protokoll sperrt fremde Herkunft, Traversal und Windows-Sonderpfade', () => {
  const root = path.resolve('spiel');
  assert.equal(dateipfad(root, 'app://nebelakten/pakete/start.json'), path.join(root, 'pakete/start.json'));
  for (const url of [
    'file:///etc/passwd', 'https://nebelakten/index.html', 'app://fremd/index.html',
    'app://nebelakten:123/index.html', 'app://user@nebelakten/index.html',
    'app://nebelakten/%2e%2e%2fgeheim', 'app://nebelakten/%2e%2e%5cgeheim',
    'app://nebelakten/C:%5cgeheim', 'app://nebelakten/index.html:geheim',
    'app://nebelakten/%00', 'app://nebelakten/%ff',
  ]) assert.equal(dateipfad(root, url), null, url);
  assert.equal(intern('app://nebelakten.evil/index.html'), false);
  assert.equal(extern('https://example.com/umfrage'), true);
  for (const url of ['javascript:alert(1)', 'file:///C:/Windows', 'http://example.com', 'https://user:pass@example.com']) assert.equal(extern(url), false);
});

test('Dateien werden mit MIME, Range und HEAD ausgeliefert; fehlende Dateien und Symlinks bleiben begrenzt', async t => {
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'nebel-protokoll-'));
  t.after(() => fs.rm(temp, { recursive: true, force: true }));
  const root = path.join(temp, 'app');
  await fs.mkdir(root);
  let angefragt;
  const serve = handler(root, async (url, options) => {
    angefragt = { url, options };
    return new Response(options.method === 'HEAD' ? null : 'inhalt');
  });
  for (const [ext, mime] of Object.entries({ json: 'application/json', ogg: 'audio/ogg', mp3: 'audio/mpeg', wav: 'audio/wav', webmanifest: 'application/manifest+json' })) {
    await fs.writeFile(path.join(root, `datei.${ext}`), 'inhalt');
    const r = await serve(new Request(`app://nebelakten/datei.${ext}`, { headers: { Range: 'bytes=0-4' } }));
    assert.ok(r.headers.get('content-type').startsWith(mime));
    assert.equal(r.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(angefragt.options.headers.Range, 'bytes=0-4');
    assert.equal(angefragt.url, pathToFileURL(await fs.realpath(path.join(root, `datei.${ext}`))).href);
  }
  const head = await serve(new Request('app://nebelakten/datei.json', { method: 'HEAD' }));
  assert.equal(await head.text(), '');
  assert.equal((await serve(new Request('app://nebelakten/fehlt'))).status, 404);
  assert.equal((await serve(new Request('app://nebelakten/datei.json', { method: 'POST' }))).status, 405);
  const aussen = path.join(temp, 'aussen');
  await fs.mkdir(aussen);
  await fs.writeFile(path.join(aussen, 'geheim.json'), '{}');
  // Junctions lassen sich unter Windows auch ohne Administratorrechte anlegen.
  await fs.symlink(aussen, path.join(root, 'ausbruch'), process.platform === 'win32' ? 'junction' : 'dir');
  assert.equal((await serve(new Request('app://nebelakten/ausbruch/geheim.json'))).status, 403);
});

test('Steam-Ausfälle, fremde APIs und wiederholte Synchronisierung sind unschädlich', () => {
  const aus = verbinden(() => { throw Error('DLL fehlt'); }, 480, ['ACH_A'], () => {});
  assert.equal(aus.aktiv, false);
  assert.equal(aus.istDeck, false);
  assert.equal(aus.unlock('ACH_A'), false);
  assert.equal(aus.sync(['ACH_A']), false);
  assert.equal(aus.presence({ steam_display: '#Hauptmenue' }), false);
  aus.overlay();
  const frei = new Set();
  const aktiviert = [];
  const steam = verbinden(() => ({
    init: () => ({ utils: { isSteamRunningOnSteamDeck: () => true }, achievement: {
      isActivated: api => frei.has(api),
      activate: api => { if (api === 'ACH_FEHLT') throw Error('Unbekannt in Steamworks'); aktiviert.push(api); frei.add(api); return true; },
    } }),
    electronEnableSteamOverlay: () => { throw Error('Overlay fehlt'); },
  }), 480, ['ACH_A', 'ACH_B', 'ACH_FEHLT'], () => {});
  assert.equal(steam.aktiv, true);
  assert.equal(steam.istDeck, true);
  steam.sync(['ACH_A', 'ACH_A']);
  steam.sync(['ACH_A', 'ACH_B']);
  assert.equal(steam.unlock('ACH_FREMD'), false);
  assert.equal(steam.unlock('ACH_FEHLT'), false);
  assert.equal(steam.sync('ACH_A'), false);
  assert.deepEqual(aktiviert, ['ACH_A', 'ACH_B']);
  steam.overlay();
});

test('Steam Presence begrenzt die Eingaben und räumt nicht mehr sichtbare Schlüssel auf', () => {
  const aktiv = new Map();
  const client = { achievement: {}, localplayer: { setRichPresence(k, v) {
    if (v === null) aktiv.delete(k);
    else aktiv.set(k, v);
  } } };
  const steam = verbinden(() => ({ init: () => client }), 480, []);
  const menue = { steam_display: '#Hauptmenue' };
  for (const falsch of [null, [], {}, { ...menue, raumcode: 'privat' }, { ...menue, fall: 'x'.repeat(61) },
    { ...menue, ort: 123 }, { ...menue, ort: 'A\0B' }]) assert.equal(steam.presence(falsch), false);
  assert.equal(aktiv.size, 0);
  assert.ok(steam.presence({ steam_display: '#KoopLokal', spieler: '2', steam_player_group: 'gruppe', steam_player_group_size: '2' }));
  assert.ok(steam.presence({ steam_display: '#Erkunden', ort: 'Wexmoor', kapitel: '2', fall: '4' }));
  assert.deepEqual(Object.fromEntries(aktiv), { steam_display: '#Erkunden', ort: 'Wexmoor', kapitel: '2', fall: '4' });
  assert.ok(steam.presence(menue));
  assert.deepEqual(Object.fromEntries(aktiv), menue);
  client.localplayer.setRichPresence = () => { throw Error('Steam beendet'); };
  assert.equal(steam.presence({ steam_display: '#Kampf' }), false);
});

test('Fensterzustand überlebt Neustart, beschädigte Einstellungen fallen sicher zurück', async t => {
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'nebel-fenster-'));
  t.after(() => fs.rm(temp, { recursive: true, force: true }));
  const file = path.join(temp, 'fenster.json');
  assert.deepEqual(fenster.lesen(file), { vollbild: true, width: 1280, height: 720 });
  const stand = { vollbild: false, width: 1100, height: 650 };
  fenster.schreiben(file, stand);
  assert.deepEqual(fenster.lesen(file), stand);
  await fs.writeFile(file, '{');
  assert.equal(fenster.lesen(file).vollbild, true);
  await fs.writeFile(file, JSON.stringify({ width: -1, height: 999999, vollbild: 'ja' }));
  assert.deepEqual(fenster.lesen(file), { vollbild: true, width: 1280, height: 720 });
});

test('Fehlerbericht schreibt ausschließlich lokale JSON-Berichte und überschreibt keine Datei', async t => {
  const { berichtSchreiben } = require('../lib/fehlerbericht.cjs');
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'nebel-bericht-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  const daten = JSON.stringify({ art: 'nebelakten-fehlerbericht', version: 1 });
  assert.equal(await berichtSchreiben(root, { pfad: 'fremd', text: daten }), false);
  assert.equal(await berichtSchreiben(root, '{}'), false);
  assert.equal(await berichtSchreiben(root, 'ö'.repeat(4 * 1024 * 1024 + 1)), false);
  const aussen = path.join(root, 'aussen');
  const ordner = path.join(root, 'fehlerberichte');
  await fs.mkdir(aussen);
  await fs.symlink(aussen, ordner, process.platform === 'win32' ? 'junction' : 'dir');
  assert.equal(await berichtSchreiben(root, daten), false);
  assert.deepEqual(await fs.readdir(aussen), []);
  await fs.unlink(ordner);
  const dateien = await Promise.all([berichtSchreiben(root, daten), berichtSchreiben(root, daten)]);
  assert.notEqual(dateien[0], dateien[1]);
  for (const datei of dateien) {
    assert.equal(path.dirname(datei), ordner);
    assert.match(path.basename(datei), /^nebelakten-fehlerbericht-\d{8}-\d{4}(?:-\d+)?\.json$/);
    assert.equal(await fs.readFile(datei, 'utf8'), daten);
  }
});
