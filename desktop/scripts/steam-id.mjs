// Ein Schritt für die echte Steam-App-ID:  npm --prefix desktop run steam-id -- <AppID> [DepotID]
// Ohne Argumente zeigt es den aktuellen Stand.
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { lesen, schreiben, steampipe } = require('../lib/steamid.cjs');
const desktop = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const config = join(desktop, 'steam.config.json');
const [appId, depotId] = process.argv.slice(2);

if (appId === undefined) {
  const ids = lesen(config);
  console.log(`App-ID ${ids.appId}${ids.test ? ' (Valve-Test-App, nicht hochladen)' : ''}, Depot-ID ${ids.depotId ?? 'fehlt'}`);
} else {
  const ids = schreiben(config, appId, depotId);
  const vdf = steampipe(join(desktop, 'steampipe'), ids);
  console.log(`Eingetragen: App-ID ${ids.appId}, Depot-ID ${ids.depotId}${depotId === undefined ? ' (App-ID + 1, bitte in Steamworks → SteamPipe → Depots prüfen)' : ''}.`);
  console.log(`SteamPipe-Skript: ${vdf}`);
  console.log('Jetzt neu bauen: npm --prefix desktop run dist');
}
