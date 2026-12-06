// Spielmusik für den Trailerschnitt: einzelne Stücke über die Galerie-Wahl im Hauptmenü abspielen und mitschneiden.
// npm run trailer:musik            → Standardauswahl
// npm run trailer:musik -- --nur titel --sekunden 90
import { chromium } from 'playwright';
import { preview } from 'vite';
import { mkdir, writeFile, access, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { parseArgs, promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { tonVorbereiten } from './ton.mjs';

const befehl = promisify(execFile);
// Stücke aus K1–K3, die zur Szenenfolge des Trailers passen (Manifeste in public/audio/manifest-musik-*.json).
const STANDARD = { titel: 90, ermittlung: 45, geistsicht: 30, kampf_okkult: 40, boss: 45, wexmoor_nacht: 30, ds_ankunft: 30, fall_geloest: 30 };
const { values } = parseArgs({ options: { nur: { type: 'string' }, sekunden: { type: 'string' } } });
const auswahl = values.nur ? { [values.nur]: Number(values.sekunden ?? 60) } : STANDARD;
const ziel = resolve('trailer-aufnahmen', 'musik');
const VORLAUF = 2500; // Überblendung vom Titelstück abwarten

await access('dist/index.html').catch(() => { throw new Error('Die Spielvorschau fehlt. Zuerst npm run build ausführen.'); });
await mkdir(ziel, { recursive: true });
const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--audio-buffer-size=1024'] });
const bericht = [];
try {
  const origin = 'http://127.0.0.1:' + server.httpServer.address().port;
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  await page.addInitScript(tonVorbereiten);
  await page.goto(origin + '/', { waitUntil: 'commit', timeout: 120000 });
  await page.waitForFunction(() => window.__nebel?.ui.modal === 'title' && !window.__nebel.ui.booting, null, { timeout: 240000 });
  await page.keyboard.press('Shift');
  for (const [id, sek] of Object.entries(auswahl)) {
    const zeile = { id, sek, datei: '–', fehler: '' };
    bericht.push(zeile);
    console.log('Musik:', id, sek + ' s');
    try {
      await page.evaluate(t => { window.__nebel.ui.galerieTrack = t; }, id);
      await page.waitForTimeout(VORLAUF);
      const laeuft = await page.evaluate(() => window.__nebel.music.current);
      if (laeuft !== id) throw new Error('Es läuft ' + laeuft + ' statt ' + id + ' (Stück unbekannt?)');
      const daten = await page.evaluate(async ms => {
        const stopp = await window.trailerTonStarten(ms);
        await new Promise(r => setTimeout(r, ms));
        return stopp();
      }, sek * 1000);
      if (!daten.ton) throw new Error(daten.tonFehler ?? 'kein Ton');
      const webm = join(ziel, id + '.webm');
      await writeFile(webm, Buffer.from(daten.ton, 'base64'));
      await befehl('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', webm, '-ar', '48000', '-c:a', 'pcm_s16le', join(ziel, id + '.wav')]);
      await rm(webm);
      zeile.datei = id + '.wav';
    } catch (e) { zeile.fehler = e.message; }
  }
} finally {
  await browser.close();
  await server.close();
}
console.log('\nStück | Länge | Datei | Fehler');
for (const z of bericht) console.log([z.id, z.sek + ' s', z.datei, z.fehler || '–'].join(' | '));
if (bericht.some(z => z.fehler)) process.exitCode = 1;
