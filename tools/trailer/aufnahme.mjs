import { chromium } from 'playwright';
import { preview } from 'vite';
import { mkdir, mkdtemp, rename, rm, writeFile, access } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { parseArgs, promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { setTimeout as pause } from 'node:timers/promises';
import { tonVorbereiten } from './ton.mjs';
import { szenen } from './szenen.mjs';

const befehl = promisify(execFile);
const { values } = parseArgs({ options: { nur: { type: 'string' }, fps: { type: 'string', default: '60' }, sprache: { type: 'string', default: 'de' } } });
const fps = Number(values.fps);
if (!Number.isInteger(fps) || fps < 1 || fps > 60) throw new Error('--fps erwartet eine ganze Zahl von 1 bis 60');
const sprache = values.sprache;
if (!['de', 'en'].includes(sprache)) throw new Error('--sprache erwartet de oder en');
const auswahl = szenen.filter(s => values.nur === undefined || s.id === values.nur);
if (!auswahl.length) throw new Error('Unbekannte Szene. Verfügbar: ' + szenen.map(s => s.id).join(', '));
// Englische Takes liegen getrennt, damit sie die deutschen nicht überschreiben.
const ziel = resolve('trailer-aufnahmen', sprache === 'en' ? 'en' : '');
const viewport = { width: 960, height: 540 };

function beobachte(page, origin, fehler) {
  page.on('pageerror', e => fehler('Seitenfehler: ' + e.message));
  page.on('console', m => {
    if (m.type() !== 'error') return;
    const url = m.location().url;
    if (url && !url.startsWith(origin + '/')) return;
    if (!/ERR_CACHE_MISS|ERR_ABORTED|net::ERR_FAILED.*sw\.js/.test(m.text())) fehler([m.text(), url].filter(Boolean).join(' · '));
  });
  page.on('response', r => {
    if (r.status() >= 400 && r.url().startsWith(origin + '/')) fehler('HTTP ' + r.status() + ' ' + r.url());
  });
}

async function spielStarten(page, origin) {
  await page.addInitScript(tonVorbereiten);
  await page.addInitScript(() => localStorage.setItem('nebelakten-zugang', JSON.stringify({ tipps: 'aus', ruhe: 'voll' })));
  // Ohne gespeicherte Wahl startet ein gesteuerter Browser deutsch (core/I18n.js startSprache).
  await page.addInitScript(l => localStorage.setItem('nebelakten-lang', l), sprache);
  await page.goto(origin + '/?training=aus&einstieg=training', { waitUntil: 'commit', timeout: 120000 });
  await page.waitForFunction(() => window.__nebel?.ui.modal === 'title' && !window.__nebel.ui.booting, null, { timeout: 240000 });
  // Eine echte Eingabe schaltet Musik und Geräusche schon vor der ersten Einstellung frei.
  await page.keyboard.press('Shift');
  // Eine echte Eingabe startet den Musikleiter, auch bei einer einzeln gewählten Kampfszene.
  await page.keyboard.press('Shift');
  await page.locator('#ui [data-act="new"]').evaluate(knopf => knopf.click());
  // Der Titel zeigt bereits eine Welt mit Spieler. Erst ihr Neustart gehört zum neuen Spielstand.
  const weltBereit = await page.evaluateHandle(() => {
    const start = { fertig: false };
    window.__nebel.scene().events.once('create', () => { start.fertig = true; });
    return start;
  });
  await page.locator('#ui [data-act="grad_normal"]').evaluate(knopf => knopf.click());
  await page.waitForFunction(() => !document.querySelector('.ladebild'), null, { timeout: 120000 });
  await page.waitForFunction(w => w.fertig, weltBereit, { timeout: 120000 });
  await weltBereit.dispose();
  await page.waitForFunction(() => window.__nebel.scene()?.player && window.__nebel.state.flags.has('training_nach'));
  // Das Spiel lädt seine Kampfgrafik nach dem Titel im Hintergrund. Erst danach
  // ist auch für den ersten Schwenk die volle Renderzeit verfügbar.
  await page.evaluate(() => {
    const n = window.__nebel;
    if (n.nachladen().fertigMs == null) n.scene().kampfbilderAbwarten(() => {});
  });
  await page.waitForFunction(() => window.__nebel.nachladen().fertigMs != null && !window.__nebel.scene().kampfWartet,
    null, { polling: 500, timeout: 300000 });
  return page.evaluateHandle(() => window.__nebel);
}

// Für die beiden Oberflächenszenen speist die Screenshotfolge ein getrenntes Aufnahme-Canvas.
async function seitenbild(page, leinwand) {
  const png = await page.screenshot({ type: 'png', timeout: 30000 });
  await leinwand.evaluate(async (canvas, base64) => {
    const bild = new Image();
    bild.src = 'data:image/png;base64,' + base64;
    await bild.decode();
    canvas.getContext('2d').drawImage(bild, 0, 0);
  }, png.toString('base64'));
}

async function aufnehmen(page, nebel, szene) {
  const quelle = await page.evaluateHandle(dom => {
    if (!dom) {
      const canvas = window.__nebel.game.canvas;
      if (canvas.width !== 480 || canvas.height !== 270) throw new Error('Unerwartetes Spielformat');
      return canvas;
    }
    const canvas = document.createElement('canvas');
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    return canvas;
  }, !!szene.dom);
  if (szene.dom) await seitenbild(page, quelle);
  const ms = szene.dauer * 1000;
  const aufnahme = await quelle.evaluateHandle(async (canvas, { fps, ms, dom, standzeit }) => {
    const stream = canvas.captureStream(fps);
    const rec = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp9', videoBitsPerSecond: 10000000 });
    const teile = [];
    let standbild;
    const bild = () => {
      const png = document.createElement('canvas');
      png.width = 1920;
      png.height = 1080;
      const ctx = png.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(canvas, 0, 0, png.width, png.height);
      standbild = png.toDataURL('image/png').split(',')[1];
    };
    setTimeout(() => {
      if (dom) bild();
      else window.__nebel.game.events.once('postrender', bild);
    }, standzeit);
    const fertig = new Promise((resolve, reject) => {
      rec.ondataavailable = e => teile.push(e.data);
      rec.onerror = e => reject(new Error(e.error?.message ?? 'MediaRecorder fehlgeschlagen'));
      rec.onstop = async () => {
        stream.getTracks().forEach(t => t.stop());
        try {
          const blob = new Blob(teile, { type: rec.mimeType });
          if (!blob.size || !standbild) throw new Error('Leere Aufnahme oder fehlendes Standbild');
          const video = await new Promise((ok, nein) => {
            const reader = new FileReader();
            reader.onload = () => ok(reader.result.split(',')[1]);
            reader.onerror = () => nein(reader.error);
            reader.readAsDataURL(blob);
          });
          resolve({ video, standbild });
        } catch (e) { reject(e); }
      };
    });
    const tonStoppen = await window.trailerTonStarten(ms);
    let tondaten;
    rec.start();
    setTimeout(() => { tondaten = tonStoppen(); rec.stop(); }, ms);
    return { fertig: fertig.then(async bild => ({ ...bild, ...await tondaten })) };
  }, { fps, ms, dom: !!szene.dom, standzeit: szene.standzeit ?? Math.round(ms * 0.53) });
  const folge = async () => {
    if (!szene.dom) return;
    const ende = performance.now() + ms;
    while (performance.now() < ende) {
      const start = performance.now();
      await seitenbild(page, quelle);
      await pause(Math.max(0, 1000 / fps - (performance.now() - start)));
    }
  };
  const [daten] = await Promise.all([aufnahme.evaluate(a => a.fertig), szene.ablauf(nebel, page), folge()]);
  if (!szene.encounter && !await nebel.evaluate(({ scene, state }, map) =>
    state.map === map && scene().sys.isActive() && !scene().scene.isActive('combat'), szene.map)) {
    throw new Error('Ort oder Spielszene hat während der Aufnahme gewechselt.');
  }
  if (szene.pruefen) await szene.pruefen(nebel);
  return daten;
}

async function spielOeffnen(browser, origin, fehler) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: 'no-preference', serviceWorkers: 'block' });
  try {
    const page = await ctx.newPage();
    page.setDefaultTimeout(30000);
    beobachte(page, origin, fehler);
    const nebel = await spielStarten(page, origin);
    const startstand = await nebel.evaluate(({ state }) => state.serialize());
    return { ctx, page, nebel, startstand };
  } catch (e) {
    await ctx.close();
    throw e;
  }
}

async function drehen({ page, nebel, startstand }, szene, zeile) {
  const tmp = await mkdtemp(join(ziel, '.' + szene.id + '-'));
  try {
    await nebel.evaluate(({ state, ui }, stand) => {
      ui.close();
      if (!state.load(stand)) throw new Error('Startstand konnte nicht geladen werden');
    }, startstand);
    await szene.aufbau(nebel, page);
    await page.waitForTimeout(600);
    const { video, standbild, ton, tonFehler } = await aufnehmen(page, nebel, szene);
    const roh = szene.id + '_roh.webm';
    const png = szene.id + '.png';
    const mp4 = szene.id + '.mp4';
    await writeFile(join(tmp, roh), Buffer.from(video, 'base64'));
    await writeFile(join(tmp, png), Buffer.from(standbild, 'base64'));
    for (const datei of [roh, png]) {
      await rename(join(tmp, datei), join(ziel, datei));
      zeile.dateien.push(datei);
    }
    const tonDatei = szene.id + '_ton.webm';
    const mitTon = szene.id + '_mit_ton.mp4';
    // Bei Wiederholung sollen optionale Dateien immer zum aktuellen Take gehören.
    for (const datei of [tonDatei, mitTon, mp4]) await rm(join(ziel, datei), { force: true });
    if (ton) {
      await writeFile(join(tmp, tonDatei), Buffer.from(ton, 'base64'));
      await rename(join(tmp, tonDatei), join(ziel, tonDatei));
      zeile.dateien.push(tonDatei);
    } else zeile.hinweis = 'Nur Bild: ' + tonFehler;

  } finally {
    await rm(tmp, { recursive: true, force: true });
  }
}

async function konvertieren(zeile) {
  const id = zeile.szene;
  const roh = id + '_roh.webm';
  const mp4 = id + '.mp4';
  const tonDatei = id + '_ton.webm';
  const mitTon = id + '_mit_ton.mp4';
  const tmp = await mkdtemp(join(ziel, '.' + id + '-'));
  try {
    await befehl('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-filter_threads', '2', '-i', join(ziel, roh), '-vf',
      'scale=1920:1080:flags=neighbor,fps=60,tpad=stop_mode=clone:stop_duration=' + zeile.dauer,
      '-t', String(zeile.dauer), '-an', '-c:v', 'libx264', '-threads', '2', '-preset', 'veryfast', '-pix_fmt', 'yuv420p',
      '-crf', '14', '-movflags', '+faststart', join(tmp, mp4)], { windowsHide: true });
    await rename(join(tmp, mp4), join(ziel, mp4));
    zeile.dateien.push(mp4);
    if (zeile.dateien.includes(tonDatei)) {
      await befehl('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-i', join(ziel, mp4), '-i', join(ziel, tonDatei),
        '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', join(tmp, mitTon)], { windowsHide: true });
      await rename(join(tmp, mitTon), join(ziel, mitTon));
      zeile.dateien.push(mitTon);
    }
  } finally {
    await rm(tmp, { recursive: true, force: true });
  }
}

await access('dist/index.html').catch(() => { throw new Error('Die Spielvorschau fehlt. Zuerst npm run build ausführen.'); });
await mkdir(ziel, { recursive: true });
const ffmpeg = await befehl('ffmpeg', ['-version'], { windowsHide: true }).then(() => true, e => {
  if (e.code !== 'ENOENT') throw e;
  console.log('ffmpeg fehlt im PATH. Es entstehen WebM und PNG.');
  return false;
});
const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
let browser;
const bericht = [];
let spiel;
let fehler;
try {
  browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--audio-buffer-size=1024'] });
  const origin = 'http://127.0.0.1:' + server.httpServer.address().port;
  for (const szene of auswahl) {
    const zeile = { szene: szene.id, dauer: szene.dauer, dateien: [], fehler: [] };
    bericht.push(zeile);
    console.log('Aufnahme:', szene.titel);
    fehler = zeile.fehler;
    try {
      spiel ??= await spielOeffnen(browser, origin, meldung => fehler.push(meldung));
      await drehen(spiel, szene, zeile);
    }
    catch (e) { zeile.fehler.push(e.message); }
    // Ein offener Kampf oder eine fehlgeschlagene Szene endet mit ihrem Browserkontext.
    if (szene.encounter || zeile.fehler.length) {
      await spiel?.ctx.close();
      spiel = null;
    }
    if (zeile.fehler.length) console.error([...new Set(zeile.fehler)].join('\n'));
  }
} finally {
  await browser?.close();
  await server.close();
}
// Erst nach dem Browserlauf kodieren, damit ffmpeg und das Spiel getrennt rechnen.
if (ffmpeg) {
  for (const zeile of bericht.filter(z => z.dateien.length)) {
    try { await konvertieren(zeile); }
    catch (e) { zeile.fehler.push(e.message); }
  }
}
console.log('\nSzene | Soll-Länge | Ausgabedateien | Fehler / Hinweise');
for (const z of bericht) console.log([z.szene, z.dauer + ' s', z.dateien.join(', ') || '–', [...new Set([...z.fehler, z.hinweis].filter(Boolean))].join(', ') || '–'].join(' | '));
if (bericht.some(z => z.fehler.length)) process.exitCode = 1;
