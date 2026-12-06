// Nach npm run build: npm run dauerlauf -- --minuten 60 [--koop] [--fps]
// DAUERLAUF_BERICHT wählt für einen Vergleichslauf ein eigenes Ausgabeverzeichnis.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { setTimeout as warte } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { vorbereiten, besuchen } from './rundgang.mjs';
import { messungStarten, messen, texturStand, gpuInfo } from './messung.mjs';
import { berichten, schreibenDaten } from './bericht.mjs';
import { snapshot } from './heap.mjs';

const { values } = parseArgs({ options: {
  minuten: { type: 'string', default: '60' }, koop: { type: 'boolean' }, fps: { type: 'boolean' },
} });
const minuten = Number(values.minuten);
if (!Number.isFinite(minuten) || minuten <= 0) throw new Error('--minuten muss eine positive Zahl sein.');
const koop = Boolean(values.koop);
const fps = Boolean(values.fps);
const wurzel = fileURLToPath(new URL('../../', import.meta.url));
const ordner = resolve(process.env.DAUERLAUF_BERICHT || join(wurzel, 'dauerlauf-bericht'));
if (!existsSync(join(wurzel, 'dist/index.html'))) throw new Error('Zuerst npm run build ausführen.');

const metadata = { modus: koop ? 'Koop' : 'Solo', minuten, fps, viewport: '1280 × 800',
  commit: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: wurzel, encoding: 'utf8' }).trim(),
  startzeit: new Date().toISOString(), karten: [], gpu: {} };
const daten = { metadata, messwerte: [], orte: [], ereignisse: [], snapshots: [], fehler: [] };
await mkdir(ordner, { recursive: true });

let server, browser, page, cdp;
let start, index = 0, ende = false, standVorReise, fortschritt = 'Spielstart';
const sekunden = () => start === undefined ? 0 : Math.round(performance.now() - start) / 1000;
const melden = (fehler) => {
  const text = `${fortschritt} (${sekunden()} s): ${fehler}`;
  daten.fehler.push(text);
  console.error(text);
};

async function ereignis(art, details = {}) {
  const zeit = sekunden();
  daten.ereignisse.push({ sekunden: zeit, art, ...details });
  if (art === 'ankunft') {
    const stand = await texturStand(page);
    daten.orte.push({ sekunden: zeit, mapId: details.mapId, texturBytesVorher: standVorReise.texturBytes,
      texturBytesAnkunft: stand.texturBytes, stateListenerBeiAnkunft: stand.stateListenerAmOrt, ...stand });
  }
}

async function messpunkt() {
  // Während der CDP-Aufrufe kann der Rundgang den nächsten Ort erreichen.
  const zeit = sekunden();
  const ortswechsel = daten.orte.length;
  const werte = await messen(page, cdp);
  daten.messwerte.push({ sekunden: zeit, ortswechsel, ...werte });
  await schreibenDaten(ordner, daten);
  console.log(`${zeit.toFixed(1)} s · ${ortswechsel} Orte · ${(werte.heapBytes / 2**20).toFixed(1)} MiB Heap · ${werte.domKnoten} DOM-Knoten · ${werte.stateListener} State-Listener`);
}

async function rundgang() {
  while (!ende && sekunden() < minuten * 60) {
    const mapId = metadata.karten[index % metadata.karten.length];
    fortschritt = `Besuch ${index + 1} auf ${mapId}`;
    standVorReise = await texturStand(page);
    await besuchen(page, { mapId, index, koop, ereignis });
    Object.assign(daten.orte.at(-1), await texturStand(page), { endeSekunden: sekunden() });
    index++;
  }
}

async function messreihe(signal) {
  const dauer = minuten * 60;
  // Zwei vorsorgliche Aufnahmen nach dem Aufwärmen. Sie müssen bereits existieren,
  // wenn die Auswertung am Ende über einen Verdacht entscheidet.
  const paarEnde = dauer >= 26 * 60 ? dauer - 60 : dauer;
  const paar = dauer >= 15 * 60 ? [paarEnde - 15 * 60, paarEnde] : [];
  const termine = new Set([dauer, ...paar]);
  for (let t = 60; t < dauer; t += 60) termine.add(t);
  for (const t of [...termine].sort((a, b) => a - b)) {
    await warte(Math.max(0, t * 1000 - (performance.now() - start)), undefined, { signal });
    if ((t > 0 && t % 60 === 0) || t === dauer) await messpunkt();
    if (paar.includes(t)) {
      const zeit = sekunden();
      const pfad = join(ordner, `heap-${metadata.startzeit.replace(/[:.]/g, '-')}-${Math.round(t)}.heapsnapshot`);
      await snapshot(cdp, pfad);
      daten.snapshots.push({ sekunden: zeit, pfad });
      console.log(`Heap-Snapshot bei ${zeit.toFixed(1)} s gesichert.`);
    }
  }
}

try {
  server = await preview({ root: wurzel, preview: { host: '127.0.0.1', port: 0, open: false } });
  const url = new URL(`http://127.0.0.1:${server.httpServer.address().port}/`);
  url.search = 'training=aus&einstieg=training';
  browser = await chromium.launch({ channel: 'chromium', args: ['--enable-gpu-rasterization'] });
  metadata.chromium = browser.version();
  const kontext = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  await kontext.addInitScript({ path: join(wurzel, 'tools/rauchtest/kampfbot.js') });
  page = await kontext.newPage();
  page.on('pageerror', e => melden(e.stack || e.message));
  page.on('crash', () => melden('Chromium-Tab abgestürzt'));
  page.on('console', m => {
    if (m.type() !== 'error') return;
    const quelle = m.location().url;
    if (quelle && !quelle.startsWith(url.origin + '/')) return;
    // Abgebrochene Anfragen beim Szenenwechsel sind auch im Durchspieltest zulässig.
    if (!/ERR_CACHE_MISS|ERR_ABORTED/.test(m.text())) melden(m.text());
  });
  page.on('response', r => {
    if (r.status() >= 400 && new URL(r.url()).origin === url.origin) melden(`HTTP ${r.status()} für ${r.url()}`);
  });
  await page.goto(url.href, { waitUntil: 'domcontentloaded', timeout: 120000 });
  metadata.karten = await vorbereiten(page, koop);
  if (!metadata.karten.length) throw new Error('Keine K1–K3-Karten gefunden.');
  cdp = await kontext.newCDPSession(page);
  metadata.gpu = await gpuInfo(page, cdp);
  console.log(`${metadata.modus} · ${metadata.karten.length} Karten · Chromium ${metadata.chromium} · ${metadata.gpu.renderer}`);
  await messungStarten(page, cdp, fps);
  start = performance.now();
  await messpunkt();
  const abbruch = new AbortController();
  // Nach dem letzten Messpunkt darf der gerade begonnene Besuch sauber abschließen.
  // Bei einem Fehler darf ein schlafender Messtimer den Prozess nicht offen halten.
  const tour = rundgang();
  const reihe = messreihe(abbruch.signal);
  try { await Promise.all([tour, reihe]); }
  finally {
    ende = true;
    abbruch.abort();
    await Promise.allSettled([tour, reihe]);
  }
} catch (e) {
  melden(e.stack || e.message);
  if (page && !page.isClosed()) {
    const zustand = await page.evaluate(() => {
      const spiel = window.__nebel;
      return spiel && { mapId: spiel.state.map, fenster: spiel.ui.modal,
        szenen: spiel.game?.scene.getScenes(true).map(s => s.sys.settings.key) };
    }).catch(() => null);
    if (zustand) daten.ereignisse.push({ sekunden: sekunden(), art: 'abbruch', ...zustand });
  }
} finally {
  await browser?.close();
  await server?.close();
}

await berichten(ordner, daten);
console.log(`Bericht: ${join(ordner, 'bericht.md')}`);
if (daten.fehler.length) process.exitCode = 1;
