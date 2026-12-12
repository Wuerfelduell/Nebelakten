// Steam-App-ID an genau einer Stelle: desktop/steam.config.json ({ appId, depotId }).
// Alles andere (steamworks.init, steam_appid.txt beim Test-Build, SteamPipe-Skripte) wird daraus abgeleitet.
const fs = require('node:fs');
const path = require('node:path');

const TEST_APP = 480; // Valves Spacewar: nur zum Ausprobieren, nie hochladen.

function pruefeId(wert, name) {
  const n = typeof wert === 'string' && /^\d+$/.test(wert.trim()) ? Number(wert.trim()) : wert;
  if (!Number.isSafeInteger(n) || n <= 0 || n > 0xffffffff) throw new Error(`${name} muss eine positive ganze Zahl sein (bekommen: ${JSON.stringify(wert)})`);
  return n;
}

function lesen(datei) {
  const roh = JSON.parse(fs.readFileSync(datei, 'utf8'));
  const appId = pruefeId(roh.appId, 'appId');
  const depotId = roh.depotId == null ? null : pruefeId(roh.depotId, 'depotId');
  return { appId, depotId, test: appId === TEST_APP };
}

function schreiben(datei, appId, depotId) {
  const a = pruefeId(appId, 'App-ID');
  const d = pruefeId(depotId ?? a + 1, 'Depot-ID');
  if (a === TEST_APP) throw new Error('480 ist die Valve-Test-App, nicht die Nebelakten-App-ID.');
  if (d === a) throw new Error('Depot-ID und App-ID müssen sich unterscheiden (meist ist die Depot-ID App-ID + 1).');
  fs.writeFileSync(datei, JSON.stringify({ appId: a, depotId: d }, null, 2) + '\n');
  return { appId: a, depotId: d };
}

// Release-Build (Upload zu Steam): verweigert die Valve-Test-App und ein fehlendes Depot.
// Der Testpfad (`dist`, `dist -- --steam-test`) bleibt davon unberührt.
function pruefeRelease(ids) {
  if (ids.test) throw new Error(`Release verweigert: App-ID ist ${TEST_APP} (Valve-Test-App). Erst \`npm --prefix desktop run steam-id -- <AppID> <DepotID>\`.`);
  if (!ids.depotId) throw new Error('Release verweigert: keine depotId in steam.config.json. Erst `npm --prefix desktop run steam-id -- <AppID> <DepotID>`.');
  if (ids.depotId === TEST_APP || ids.depotId === TEST_APP + 1) throw new Error(`Release verweigert: Depot-ID ${ids.depotId} gehört zur Valve-Test-App.`);
  if (ids.depotId === ids.appId) throw new Error('Release verweigert: Depot-ID und App-ID sind gleich.');
  return ids;
}

// SteamPipe-Skripte aus den Vorlagen; Pfade gelten relativ zu desktop/steampipe/.
function steampipe(ordner, { appId, depotId }) {
  if (!depotId) throw new Error('Keine depotId in steam.config.json: erst `npm --prefix desktop run steam-id -- <AppID> <DepotID>`.');
  const ersetzen = text => text.replaceAll('APPID', String(appId)).replaceAll('DEPOTID', String(depotId));
  const app = ersetzen(fs.readFileSync(path.join(ordner, 'app_build_APPID.vdf'), 'utf8'))
    .replace(`"depot_build_${depotId}.vdf"`, '"depot_build.vdf"');
  const depot = ersetzen(fs.readFileSync(path.join(ordner, 'depot_build_DEPOTID.vdf'), 'utf8'));
  fs.writeFileSync(path.join(ordner, 'app_build.vdf'), app);
  fs.writeFileSync(path.join(ordner, 'depot_build.vdf'), depot);
  return path.join(ordner, 'app_build.vdf');
}

module.exports = { TEST_APP, pruefeId, lesen, schreiben, pruefeRelease, steampipe };
