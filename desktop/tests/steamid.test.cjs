const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { lesen, schreiben, pruefeRelease, steampipe } = require('../lib/steamid.cjs');

const VORLAGEN = path.join(__dirname, '..', 'steampipe');

test('App-ID an einer Stelle: eintragen, prüfen, SteamPipe-Skripte daraus ableiten', t => {
  const ordner = fs.mkdtempSync(path.join(os.tmpdir(), 'steamid-'));
  t.after(() => fs.rmSync(ordner, { recursive: true, force: true }));
  for (const f of ['app_build_APPID.vdf', 'depot_build_DEPOTID.vdf']) fs.copyFileSync(path.join(VORLAGEN, f), path.join(ordner, f));
  const config = path.join(ordner, 'steam.config.json');
  fs.writeFileSync(config, '{ "appId": 480 }\n');
  assert.deepEqual(lesen(config), { appId: 480, depotId: null, test: true });
  assert.throws(() => steampipe(ordner, lesen(config)), /depotId/);

  assert.throws(() => schreiben(config, '480'), /Test-App/);
  assert.throws(() => schreiben(config, 'abc'), /positive ganze Zahl/);
  assert.throws(() => schreiben(config, '3123450', '3123450'), /unterscheiden/);
  assert.deepEqual(schreiben(config, '3123450'), { appId: 3123450, depotId: 3123451 });
  assert.deepEqual(lesen(config), { appId: 3123450, depotId: 3123451, test: false });

  const app = fs.readFileSync(steampipe(ordner, lesen(config)), 'utf8');
  const depot = fs.readFileSync(path.join(ordner, 'depot_build.vdf'), 'utf8');
  assert.match(app, /"AppID" "3123450"/);
  assert.match(app, /"3123451" "depot_build.vdf"/);
  assert.match(depot, /"DepotID" "3123451"/);
  assert.match(depot, /"FileExclusion" "steam_appid.txt"/);
  assert.doesNotMatch(app + depot, /APPID|DEPOTID/);
  // Exe liest dieselbe Datei: main.js nimmt appId aus steam.config.json.
  assert.equal(JSON.parse(fs.readFileSync(config, 'utf8')).appId, 3123450);
});

test('Ausgelieferte steam.config.json ist gültig', () => {
  const ids = lesen(path.join(__dirname, '..', 'steam.config.json'));
  assert.ok(ids.appId > 0);
});

test('Release-Modus verweigert Test-App 480 und fehlendes Depot', () => {
  assert.throws(() => pruefeRelease({ appId: 480, depotId: null, test: true }), /480/);
  assert.throws(() => pruefeRelease({ appId: 480, depotId: 481, test: true }), /480/);
  assert.throws(() => pruefeRelease({ appId: 3123450, depotId: null, test: false }), /depotId/);
  assert.throws(() => pruefeRelease({ appId: 3123450, depotId: 481, test: false }), /Test-App/);
  assert.throws(() => pruefeRelease({ appId: 3123450, depotId: 3123450, test: false }), /gleich/);
  assert.deepEqual(pruefeRelease({ appId: 3123450, depotId: 3123451, test: false }), { appId: 3123450, depotId: 3123451, test: false });
});

test('Build-Skript: Release prüft vor dem Packen, Testpfad bleibt, SteamPipe nur im Release', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'scripts', 'bauen.mjs'), 'utf8');
  const pruefung = src.indexOf('steamId.pruefeRelease(ids)');
  assert.ok(pruefung > 0 && pruefung < src.indexOf('electron-builder/cli.js'), 'Prüfung muss vor dem Packen laufen');
  assert.match(src, /--release und --steam-test schließen sich aus/);
  assert.match(src, /optionen\.has\('--steam-test'\)\) \{\n\s+await writeFile\(appIdFile/);
  const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));
  assert.equal(pkg.scripts.release, 'node scripts/bauen.mjs --release');
});

test('Build-Skript bricht mit 480 im Release ab, bevor gebaut wird', () => {
  const { spawnSync } = require('node:child_process');
  const ids = lesen(path.join(__dirname, '..', 'steam.config.json'));
  if (!ids.test) return; // nur solange die Test-ID ausgeliefert wird
  const r = spawnSync(process.execPath, [path.join(__dirname, '..', 'scripts', 'bauen.mjs'), '--release', '--ohne-web-build'], { encoding: 'utf8' });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /Release verweigert/);
  const r2 = spawnSync(process.execPath, [path.join(__dirname, '..', 'scripts', 'bauen.mjs'), '--release', '--steam-test'], { encoding: 'utf8' });
  assert.notEqual(r2.status, 0);
  assert.match(r2.stderr, /schließen sich aus/);
});
