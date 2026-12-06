const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { lesen, schreiben, steampipe } = require('../lib/steamid.cjs');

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
