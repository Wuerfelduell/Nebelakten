// Rauchtest im echten Browser (Playwright, headless): spielt die wichtigsten Wege einmal an.
// Läuft in GitHub Actions bei jedem PR und Push auf main (.github/workflows/rauchtest.yml).
//
// Aufruf:  npm run build && node tools/rauchtest/rauchtest.mjs            (startet selbst `vite preview`)
//          node tools/rauchtest/rauchtest.mjs http://localhost:4173/      (gegen einen laufenden Server)
//          node tools/rauchtest/rauchtest.mjs --kurz                       (Kurzfassung vor dem Pages-Deploy, deploy.yml:
//                                                                            Titel, neues Spiel, ein Kampf, Speichern+Laden)
//
// Schritte: Titel lädt ohne Konsolenfehler/404 → neues Spiel mit Story-Einstieg (Marlowe sofort, kein Kampf) →
// Gefahr im Fall ruft Holt, Training (ein Bot kämpft im Takt) → ein normaler Kampf → Notizbuch (alle Reiter) + Lexikon →
// Speichern, Seite neu laden, Fortsetzen → lokaler Koop-Start mit dem alten Einstieg (?einstieg=training) zu zweit.
// Bei einem Fehler: Bildschirmfoto + Protokoll nach rauchtest-ergebnis/ (in CI als Artefakt hochgeladen), Exit-Code 1.
// Spielcode wird nicht verändert; der Test nutzt nur window.__nebel (src/main.js) und die normale Oberfläche.
import { pruefeKnopfsymbole } from './knopfsymbole.mjs';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const HIER = dirname(fileURLToPath(import.meta.url));
const OUT = join(process.cwd(), 'rauchtest-ergebnis');
const BOT = readFileSync(join(HIER, 'kampfbot.js'), 'utf8');

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

// --- Server -------------------------------------------------------------------------
let url = process.argv.find((a) => /^https?:\/\//.test(a));
let server = null;
if (!url) {
  const port = 4317;
  url = `http://localhost:${port}/`;
  server = spawn('npx', ['vite', 'preview', '--port', String(port), '--strictPort'], { stdio: 'ignore', detached: true });
  const bis = Date.now() + 30000;
  for (;;) {
    try { if ((await fetch(url)).ok) break; } catch { /* noch nicht da */ }
    if (Date.now() > bis) { console.error('vite preview startet nicht (erst `npm run build`?)'); stopServer(); process.exit(1); }
    await new Promise((r) => setTimeout(r, 300));
  }
}
function stopServer() { if (server) try { process.kill(-server.pid); } catch { /* schon weg */ } }
const ORIGIN = new URL(url).origin;

// --- Fehler sammeln -------------------------------------------------------------------
const protokoll = [];
const fehler = [];
const log = (s) => { protokoll.push(s); console.log(s); };
// Bekannt harmlos: Proben des Service Workers (only-if-cached) und abgebrochene Ladevorgänge beim Neuladen
const HARMLOS = /ERR_CACHE_MISS|ERR_ABORTED|net::ERR_FAILED.*sw\.js/;

function beobachte(page, name) {
  page.on('pageerror', (e) => fehler.push(`[${name}] Seitenfehler: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const wo = m.location()?.url ?? '';
    // Fremde Dienste (Supabase-Konto, Online-Koop) sind in CI ggf. nicht erreichbar: nur protokollieren
    if (wo && !wo.startsWith(ORIGIN)) { protokoll.push(`[${name}] (extern, ignoriert) ${m.text()}`); return; }
    if (HARMLOS.test(m.text())) return;
    fehler.push(`[${name}] Konsole: ${m.text()}${wo ? ` (${wo})` : ''}`);
  });
  page.on('response', (r) => {
    if (r.status() >= 400 && r.url().startsWith(ORIGIN)) fehler.push(`[${name}] HTTP ${r.status()}: ${r.url()}`);
    else if (r.status() >= 400) protokoll.push(`[${name}] (extern, ignoriert) HTTP ${r.status()}: ${r.url()}`);
  });
  page.on('requestfailed', (r) => {
    const t = r.failure()?.errorText ?? '';
    if (!r.url().startsWith(ORIGIN) || HARMLOS.test(t)) return;
    fehler.push(`[${name}] Laden fehlgeschlagen: ${r.url()} (${t})`);
  });
}

// --- Hilfen im Spiel ------------------------------------------------------------------
async function neueSeite(browser, name) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript(BOT);
  const page = await ctx.newPage();
  page.setDefaultTimeout(30000);
  beobachte(page, name);
  return page;
}

async function bootAbwarten(page) {
  await page.waitForFunction(() => window.__nebel?.ui && !window.__nebel.ui.booting && window.__nebel.ui.modal === 'title', null, { timeout: 90000 });
}

const modal = (page) => page.evaluate(() => window.__nebel.ui.modal);

/** Klickt Meldungen („Weiter“) und Dialoge (erste Antwort) weiter, bis `fertig()` im Browser wahr ist. */
async function weiterklicken(page, fertig, { ms = 30000, was = 'Weiterklicken' } = {}) {
  const bis = Date.now() + ms;
  while (Date.now() < bis) {
    if (await page.evaluate(fertig)) return;
    const btn = await page.$('#ui button.next:visible, #ui .choices button:visible, #ui .dialogue button:not(.hudbtn):visible');
    if (btn) await btn.click({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(300);
  }
  throw new Error(`${was}: Zeitüberschreitung (Fenster: ${await modal(page)})`);
}

/** Lässt den Kampf-Bot laufen, bis kein Kampf mehr offen ist. Gibt Kampfinfos zurück. */
async function kampfDurchspielen(page, ms = 120000) {
  await page.waitForFunction(() => window.__nebel.ui.modal === 'combat' && window.__nebel.ui.combatScene?.combat, null, { timeout: 60000 });
  const info = await page.evaluate(() => {
    const c = window.__nebel.ui.combatScene.combat;
    window.__kampfEnde = null;
    window.__bot?.stop();
    window.__bot = window.__smokeBot();
    return { gegner: c.enemy?.name, duo: !!c.duo, training: !!c.lehre };
  });
  const t0 = Date.now();
  await page.waitForFunction(() => window.__nebel.ui.modal !== 'combat', null, { timeout: ms, polling: 250 });
  const r = await page.evaluate(() => { window.__bot.stop(); return { zuege: window.__bot.log.length, ausgang: window.__bot.ausgang }; });
  return { ...info, ...r, sek: Math.round((Date.now() - t0) / 1000) };
}

// --- Schritte -------------------------------------------------------------------------
const KURZ = process.argv.includes('--kurz');
const schritte = [];
// kurz: Schritt gehört zur Kurzfassung vor dem Deploy (lädt Titel, Weltszene, Kampfszene und Spielstand einmal).
const schritt = (name, fn, { kurz = false } = {}) => schritte.push({ name, fn, kurz });
let browser;
let page;
let stand = null;

schritt('Titel lädt ohne Fehler', async () => {
  page = await neueSeite(browser, 'solo');
  const t0 = Date.now();
  await page.goto(url);
  await bootAbwarten(page);
  await page.waitForTimeout(1500); // späte Fehler (Konto-Ping, Nachladen) noch mitnehmen
  const knöpfe = await page.$$eval('#ui button[data-act]', (bs) => bs.map((b) => b.dataset.act));
  for (const k of ['new', 'koop', 'options']) if (!knöpfe.includes(k)) throw new Error(`Titelmenü ohne Knopf „${k}“`);
  log(`  Titel nach ${((Date.now() - t0) / 1000).toFixed(1)} s bereit`);
}, { kurz: true });

schritt('Neues Spiel', async () => {
  await page.click('#ui button[data-act="new"]');
  await page.click('#ui button[data-act="grad_normal"]');
  // Story-Einstieg (core/Einstieg.js): Marlowe empfängt sofort, es gibt noch keinen Kampf
  await weiterklicken(page, () => window.__nebel.state.flags.has('briefed_01') || window.__nebel.ui.modal === 'combat', { was: 'Bis zu Marlowe' });
  const s = await page.evaluate(() => ({ map: window.__nebel.state.map, kampf: window.__nebel.ui.modal === 'combat', fall: window.__nebel.state.flags.has('einstieg_fall'), welt: !!(window.__nebel.scene()?.sys.isActive() || window.__nebel.scene()?.sys.isPaused()) }));
  if (!s.welt) throw new Error('Weltszene läuft nicht');
  if (s.kampf || !s.fall) throw new Error('Neues Spiel beginnt nicht mit dem Fall');
  await page.evaluate(() => window.__nebel.ui.close());
  log(`  Start in ${s.map}, Marlowe hat den Fall übergeben`);
}, { kurz: true });

schritt('Gefahr ruft Holt', async () => {
  await page.evaluate(() => window.__nebel.state.startQuest('fog_hound')); // Greta warnt vor dem Ding im Nebel
  await weiterklicken(page, () => window.__nebel.ui.modal === 'combat', { was: 'Bis zum Training' });
  log('  Holt ist da, Training beginnt');
});

schritt('Holt-Training', async () => {
  const k = await kampfDurchspielen(page);
  if (!k.training) throw new Error('Erster Kampf ist nicht das Training');
  await weiterklicken(page, () => window.__nebel.ui.modal == null && window.__nebel.state.flags.has('training_nach'), { was: 'Nachbesprechung' });
  if (!(await page.evaluate(() => window.__nebel.state.flags.has('training_done')))) throw new Error('training_done fehlt');
  log(`  ${k.gegner} besiegt: ${k.zuege} Züge, ${k.sek} s`);
});

schritt('Normaler Kampf', async () => {
  await page.evaluate(() => {
    window.__kampfErgebnis = null;
    window.__nebel.scene().startCombat('archive_rats', (r) => { window.__kampfErgebnis = r?.outcome ?? r ?? 'fertig'; });
  });
  const k = await kampfDurchspielen(page);
  await weiterklicken(page, () => window.__nebel.ui.modal == null && window.__kampfErgebnis != null, { was: 'Nach dem Kampf' });
  const erg = await page.evaluate(() => window.__kampfErgebnis);
  if (k.ausgang !== 'won') throw new Error(`Kampf gegen ${k.gegner} nicht gewonnen (${k.ausgang})`);
  log(`  ${k.gegner}: ${k.ausgang} nach ${k.zuege} Zügen, ${k.sek} s (Rückgabe: ${JSON.stringify(erg).slice(0, 40)})`);
}, { kurz: true });

schritt('Notizbuch und Lexikon', async () => {
  await page.keyboard.press('KeyJ');
  await page.waitForFunction(() => window.__nebel.ui.modal === 'notebook');
  const reiter = await page.$$eval('#ui .tabs [data-tab]', (bs) => bs.map((b) => b.dataset.tab));
  if (reiter.length < 5) throw new Error(`Notizbuch hat nur ${reiter.length} Reiter`);
  for (const t of reiter) {
    await page.click(`#ui .tabs [data-tab="${t}"]`);
    await page.waitForFunction((id) => window.__nebel.ui.tab === id && document.querySelector('#ui .nb-body'), t);
  }
  await page.click('#ui .tabs [data-tab="lexikon"]');
  const n = await page.$$eval('#ui .lex-eintrag', (l) => l.length);
  if (!n) throw new Error('Lexikon ohne Einträge');
  await page.keyboard.press('KeyJ');
  await page.waitForFunction(() => window.__nebel.ui.modal == null);
  log(`  ${reiter.length} Reiter geöffnet, Lexikon mit ${n} Einträgen`);
});

schritt('Speichern und Laden', async () => {
  stand = await page.evaluate(() => {
    const s = window.__nebel.state;
    s.money += 7; s.emit('money', { delta: 7, value: s.money, reason: 'Rauchtest' }); // eindeutiger Wert, damit wir sehen, dass wirklich dieser Stand zurückkommt
    return { map: s.map, money: s.money, flags: [...s.flags].filter((f) => !/^(wetter|gezeit)_/.test(f)).sort().join(','), training: s.flags.has('training_done') };
  });
  await page.waitForTimeout(6000); // Spiel speichert alle 5 s und kurz nach Änderungen
  await page.reload();
  await bootAbwarten(page);
  await page.click('#ui button[data-act="continue"]');
  await page.waitForFunction(() => window.__nebel.ui.modal !== 'title' && window.__nebel.scene()?.player, null, { timeout: 60000 });
  const neu = await page.evaluate(() => { const s = window.__nebel.state; return { map: s.map, money: s.money, flags: [...s.flags].filter((f) => !/^(wetter|gezeit)_/.test(f)).sort().join(','), training: s.flags.has('training_done') }; });
  for (const k of Object.keys(stand)) if (neu[k] !== stand[k]) throw new Error(`Nach dem Laden ${k} = ${neu[k]}, erwartet ${stand[k]}`);
  log(`  Stand zurück: ${JSON.stringify(neu)}`);
}, { kurz: true });

schritt('Lokaler Koop-Start', async () => {
  await page.context().close();
  page = await neueSeite(browser, 'koop');
  const alt = new URL(url);
  alt.searchParams.set('einstieg', 'training'); // alter Einstieg: Training vor Marlowe, bleibt für den Vergleich im Playtest
  await page.goto(alt.href);
  await bootAbwarten(page);
  await page.click('#ui button[data-act="koop"]');
  await page.click('#ui button[data-act="new2"]');
  await page.click('#ui button[data-act="grad_normal"]');
  await weiterklicken(page, () => window.__nebel.ui.modal === 'combat', { was: 'Bis zum Koop-Training' });
  if (!(await page.evaluate(() => window.__nebel.state.hasP2()))) throw new Error('Kein Spieler 2');
  const k = await kampfDurchspielen(page);
  if (!k.duo) throw new Error('Training läuft nicht zu zweit');
  await weiterklicken(page, () => window.__nebel.ui.modal == null && window.__nebel.state.flags.has('training_nach'), { was: 'Koop-Nachbesprechung' });
  const p2 = await page.evaluate(() => !!window.__nebel.scene()?.p2);
  log(`  Training zu zweit: ${k.zuege} Züge, ${k.sek} s, Figur Spieler 2 ${p2 ? 'da' : 'nicht gefunden'}`);
  if (!p2) throw new Error('Spieler 2 hat keine Figur auf der Karte');
});

schritt('Knopfsymbole mit simuliertem DualSense', async () => {
  page = await neueSeite(browser, 'dualsense');
  await pruefeKnopfsymbole(page, url, OUT, weiterklicken);
});

// --- Ablauf ---------------------------------------------------------------------------
const start = Date.now();
let ok = true;
try {
  browser = await chromium.launch();
  const auswahl = KURZ ? schritte.filter((s) => s.kurz) : schritte;
  if (KURZ) log(`Kurzfassung: ${auswahl.map((s) => s.name).join(' → ')}`);
  for (const [i, s] of auswahl.entries()) {
    const vorher = fehler.length;
    const t0 = Date.now();
    try {
      await s.fn();
      if (fehler.length > vorher) throw new Error(`${fehler.length - vorher} Fehler im Browser`);
      log(`✓ ${s.name} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
    } catch (e) {
      ok = false;
      log(`✗ ${s.name}: ${e.message}`);
      for (const f of fehler.slice(vorher)) log(`    ${f}`);
      const datei = join(OUT, `${String(i + 1).padStart(2, '0')}_${s.name.replace(/[^\wäöüÄÖÜß]+/g, '_')}.png`);
      await page?.screenshot({ path: datei }).catch(() => {});
      break; // folgende Schritte bauen aufeinander auf
    }
  }
} catch (e) {
  ok = false;
  log(`✗ Abbruch: ${e.stack ?? e}`);
} finally {
  await browser?.close().catch(() => {});
  stopServer();
}
log(`\nRauchtest${KURZ ? ' (kurz)' : ''} ${ok ? 'bestanden' : 'FEHLGESCHLAGEN'} in ${((Date.now() - start) / 1000).toFixed(0)} s`);
writeFileSync(join(OUT, 'protokoll.txt'), protokoll.join('\n') + '\n');
process.exit(ok ? 0 : 1);
