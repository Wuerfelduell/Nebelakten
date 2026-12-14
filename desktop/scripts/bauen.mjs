import { cp, mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { ERFOLGE } from '../../src/data/erfolge.js';

const desktop = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const root = dirname(desktop);
const require = createRequire(import.meta.url);
const steamId = require('../lib/steamid.cjs');
const optionen = new Set(process.argv.slice(2));
for (const option of optionen) if (!['--ohne-web-build', '--steam-test', '--release'].includes(option)) throw new Error(`Unbekannte Option: ${option}`);
const release = optionen.has('--release');
if (release && optionen.has('--steam-test')) throw new Error('--release und --steam-test schließen sich aus: ein Release-Build trägt nie steam_appid.txt.');
// Früh prüfen: eine kaputte steam.config.json (oder ein Release mit Test-ID) soll nicht erst nach dem Packen auffallen.
const ids = steamId.lesen(join(desktop, 'steam.config.json'));
if (release) steamId.pruefeRelease(ids);

function ausfuehren(datei, args, cwd) {
  return new Promise((ok, nein) => {
    const child = spawn(datei, args, { cwd, stdio: 'inherit', windowsHide: true });
    child.on('error', nein);
    child.on('exit', code => code === 0 ? ok() : nein(new Error(`Build abgebrochen (Code ${code})`)));
  });
}

if (!optionen.has('--ohne-web-build')) {
  if (!process.env.npm_execpath) throw new Error('Bitte mit npm --prefix desktop run dist starten.');
  await ausfuehren(process.execPath, [process.env.npm_execpath, 'run', 'build'], root);
}
await stat(join(root, 'dist/index.html'));
const ziel = join(desktop, 'app');
// Nur unser festes, generiertes Unterverzeichnis ersetzen; niemals dist oder Spielstände löschen.
await rm(ziel, { recursive: true, force: true });
await cp(join(root, 'dist'), ziel, { recursive: true });
await writeFile(join(desktop, 'steam-erfolge.json'), JSON.stringify(ERFOLGE.map(e => e.steam), null, 2) + '\n');
await mkdir(join(desktop, 'release'), { recursive: true });
// Vor dem Packen prüfen: eine fehlgeschlagene optionale npm-Installation darf kein unvollständiges Depot erzeugen.
await stat(join(desktop, 'node_modules/steamworks.js/dist/win64/steam_api64.dll'));
await ausfuehren(process.execPath, [require.resolve('electron-builder/cli.js'), '--win', '--x64', '--dir'], desktop);
const out = join(desktop, 'release/win-unpacked');
await stat(join(out, 'Nebelakten.exe'));
await stat(join(out, 'steam_api64.dll'));
await stat(join(out, 'resources/app.asar.unpacked/node_modules/steamworks.js/dist/win64/steamworksjs.win32-x64-msvc.node'));
// Die Test-ID wird nur ausdrücklich angefordert und beim nächsten normalen Build sicher entfernt.
const appIdFile = join(out, 'steam_appid.txt');
if (optionen.has('--steam-test')) {
  await writeFile(appIdFile, `${ids.appId}\n`);
} else await rm(appIdFile, { force: true });
// SteamPipe-Skripte nur beim Release-Build schreiben. Jeder andere Build löscht alte Skripte, damit
// SteamCMD nie einen Test-Build (oder einen mit 480) hochlädt, nur weil noch ein Skript vom letzten Release herumliegt.
const pipe = join(desktop, 'steampipe');
if (release) {
  console.log(`SteamPipe-Skript: ${steamId.steampipe(pipe, ids)}`);
  // Gegenprobe auf das fertige Ergebnis: keine Testdatei im Depot, Skripte tragen die geprüften IDs.
  if (await stat(appIdFile).then(() => true, () => false)) throw new Error('Release verweigert: steam_appid.txt liegt im Depot.');
  const vdf = await readFile(join(pipe, 'app_build.vdf'), 'utf8') + await readFile(join(pipe, 'depot_build.vdf'), 'utf8');
  if (!vdf.includes(`"AppID" "${ids.appId}"`) || !vdf.includes(`"DepotID" "${ids.depotId}"`) || /"(AppID|DepotID)" "48[01]"/.test(vdf)) throw new Error('Release verweigert: SteamPipe-Skripte passen nicht zu steam.config.json.');
} else {
  await rm(join(pipe, 'app_build.vdf'), { force: true });
  await rm(join(pipe, 'depot_build.vdf'), { force: true });
}
console.log(`Fertig: ${join(out, 'Nebelakten.exe')} (Steam-App-ID ${ids.appId}${release ? ', Release für SteamPipe' : ', Test-Build, nicht hochladen'})`);
if (!release) console.warn('Hinweis: Test-Build ohne SteamPipe-Skript. Für den Upload: npm --prefix desktop run release');
if (ids.test) console.warn('Hinweis: App-ID ist noch 480 (Valve-Test-App). Vor dem Upload: npm --prefix desktop run steam-id -- <AppID> <DepotID>');
