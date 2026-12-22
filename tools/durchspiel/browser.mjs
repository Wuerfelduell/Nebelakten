// Durchspiel-Test im echten Browser (Playwright, headless): die ganze Hauptgeschichte im gebauten Spiel.
//
// Aufruf:  npm run build && node tools/durchspiel/browser.mjs [--seed 1] [--pfad eisen] [--koop] [--bis kapitel7_done] [--en] [url]
//
// Ablauf: Titel → Neues Spiel über das Menü → Holt-Training mit dem Kampf-Bot des Rauchtests (echte Kampfszene) →
// danach übernimmt der Durchspiel-Bot (tools/durchspiel/bot.mjs, mit esbuild für die Seite gebündelt) den echten Spielstand
// window.__nebel.state: Gespräche, Funde, Schlüsse, Kämpfe (Kampflogik), Reisen bis zum Ende von Kapitel 7.
// Jede neu betretene Karte wird zusätzlich in der echten Weltszene aufgebaut, und einmal je Kapitel läuft ein Kampf in der
// echten Kampfszene. So fallen Abstürze in Oberfläche, Weltszene und Kampfszene auf, nicht nur in der Spiellogik.
//
// Meldet (Exit-Code 1): Seitenfehler und Konsolenfehler, Ausnahmen im Spielcode, Sackgassen (Kapitel nicht geschafft),
// fehlende Inhalte (Dialog/Knoten/Kampf/Hinweis/Ort) und kaputte Texte („undefined“, leere Knoten, offene Platzhalter).
// Nur berichtet: fehlende englische Übersetzungen der gelesenen Texte (mit --en), verlorene Kämpfe.
// Ergebnis: durchspiel-ergebnis/bericht.md, bericht.json, Bildschirmfotos (in CI als Artefakt).
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const esbuild = require('esbuild');
const HIER = dirname(fileURLToPath(import.meta.url));
const OUT = join(process.cwd(), 'durchspiel-ergebnis');
const arg = (k, d = null) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const SEED = Number(arg('--seed', '1'));
const PFAD = arg('--pfad', 'eisen');
const KOOP = process.argv.includes('--koop');
const BIS = arg('--bis', 'kapitel7_done');
const EN = process.argv.includes('--en');
const KARTEN_ZEIGEN = !process.argv.includes('--ohne-karten');

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

// Bot für die Seite bündeln: window.__durchspiel = { neuerBot, schritt, bericht, … }
const BOT = (await esbuild.build({ entryPoints: [join(HIER, 'bot.mjs')], bundle: true, format: 'iife', globalName: '__durchspiel', write: false, platform: 'browser', logLevel: 'silent', footer: { js: 'window.__durchspiel = __durchspiel;' } })).outputFiles[0].text;
const KAMPFBOT = readFileSync(join(HIER, '../rauchtest/kampfbot.js'), 'utf8');

// --- Server -------------------------------------------------------------------------
let url = process.argv.find((a) => /^https?:\/\//.test(a));
let server = null;
if (!url) {
  const port = 4318;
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
const browserFehler = [];
let wo = 'Start';
const log = (s) => { protokoll.push(s); console.log(s); };
const HARMLOS = /ERR_CACHE_MISS|ERR_ABORTED|net::ERR_FAILED.*sw\.js/;

function beobachte(page) {
  page.on('pageerror', (e) => {
    browserFehler.push(`[${wo}] Seitenfehler: ${e.message}`);
    protokoll.push(`Seitenfehler bei ${wo}: ${e.stack ?? e.message}`);
  });
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const quelle = m.location()?.url ?? '';
    if (quelle && !quelle.startsWith(ORIGIN)) return; // fremde Dienste (Supabase usw.) sind in CI nicht erreichbar
    if (HARMLOS.test(m.text())) return;
    browserFehler.push(`[${wo}] Konsole: ${m.text()}`);
  });
  page.on('response', (r) => { if (r.status() >= 400 && r.url().startsWith(ORIGIN)) browserFehler.push(`[${wo}] HTTP ${r.status()}: ${r.url()}`); });
}

async function weiterklicken(page, fertig, { ms = 30000, was = 'Weiterklicken' } = {}) {
  const bis = Date.now() + ms;
  while (Date.now() < bis) {
    if (await page.evaluate(fertig)) return;
    const btn = await page.$('#ui button.next:visible, #ui .choices button:visible, #ui .dialogue button:not(.hudbtn):visible');
    if (btn) await btn.click({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(250);
  }
  throw new Error(`${was}: Zeitüberschreitung (Fenster: ${await page.evaluate(() => window.__nebel.ui.modal)})`);
}

async function echterKampf(page, ms = 180000) {
  await page.waitForFunction(() => window.__nebel.ui.modal === 'combat' && window.__nebel.ui.combatScene?.combat, null, { timeout: 60000 });
  await page.evaluate(() => { window.__bot?.stop(); window.__bot = window.__smokeBot(); });
  await page.waitForFunction(() => window.__nebel.ui.modal !== 'combat', null, { timeout: ms, polling: 250 });
  return page.evaluate(() => { window.__bot.stop(); return { zuege: window.__bot.log.length, ausgang: window.__bot.ausgang }; });
}

/**
 * Zeigt eine Karte in der echten Weltszene (Aufbau, Figuren, Licht, Klang) und wartet, bis sie steht.
 * Danach hält die Szene an (der Bot verändert state.map, während er spielt; eine laufende Szene würde sonst eine fremde Karte
 * mit dem Spielstand einer anderen rechnen). Mit `bleiben` läuft die Szene weiter (für den echten Kampf).
 */
async function karteZeigen(page, map, { bleiben = false } = {}) {
  const ok = await page.evaluate(async ({ m, bleiben }) => {
    const N = window.__nebel;
    const sc = N.scene();
    const zurueck = N.state.map;
    N.ui.close?.();
    N.state.map = m;
    N.state.position = null;
    let fertig = false;
    sc.sys.events.once('create', () => { fertig = true; });
    if (sc.sys.isPaused()) sc.scene.resume();
    sc.scene.restart();
    const t0 = performance.now();
    while (performance.now() - t0 < 15000) {
      await new Promise((r) => setTimeout(r, 50));
      if (fertig && N.scene()?.player) break;
    }
    await new Promise((r) => setTimeout(r, 250)); // ein paar Bilder laufen lassen (update, Licht, Streifgegner)
    const steht = fertig && !!N.scene()?.player;
    if (!bleiben) { N.scene()?.scene.pause(); N.state.map = zurueck; }
    return steht;
  }, { m: map, bleiben });
  if (!ok) browserFehler.push(`[${wo}] Karte ${map} baut sich nicht auf`);
  return ok;
}

// --- Ablauf ---------------------------------------------------------------------------
const t0 = Date.now();
let bericht = null;
let ok = true;
const kartenGezeigt = [];
const echteKaempfe = [];
const enLuecken = new Set();
let browser;
let page;
try {
  browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript(KAMPFBOT);
  await ctx.addInitScript(BOT);
  // Der Bot spielt den alten Einstieg (Training vor Marlowe); der Story-Einstieg steht im Rauchtest
  await ctx.addInitScript(() => { try { localStorage.setItem('nebelakten-einstieg', 'training'); } catch { /* egal */ } });
  if (EN) await ctx.addInitScript(() => { try { localStorage.setItem('nebelakten-lang', 'en'); } catch { /* egal */ } });
  page = await ctx.newPage();
  page.setDefaultTimeout(30000);
  beobachte(page);

  wo = 'Titel';
  await page.goto(url);
  await page.waitForFunction(() => window.__nebel?.ui && !window.__nebel.ui.booting && window.__nebel.ui.modal === 'title', null, { timeout: 90000 });
  wo = 'Neues Spiel';
  if (KOOP) { await page.click('#ui button[data-act="koop"]'); await page.click('#ui button[data-act="new2"]'); } else await page.click('#ui button[data-act="new"]');
  await page.click('#ui button[data-act="grad_normal"]');
  await weiterklicken(page, () => window.__nebel.ui.modal === 'combat', { was: 'Bis zum Training' });
  wo = 'Holt-Training';
  const tr = await echterKampf(page);
  await weiterklicken(page, () => window.__nebel.ui.modal == null && window.__nebel.state.flags.has('training_nach'), { was: 'Nachbesprechung' });
  log(`✓ Neues Spiel und Holt-Training (${tr.ausgang}, ${tr.zuege} Züge)`);
  // Bis die Kampfbilder nachgeladen sind (sonst zeigt die Kampfszene Platzhalter)
  await page.waitForFunction(() => window.__nebel.nachladen?.()?.fertigMs != null, null, { timeout: 120000 }).catch(() => log('  (Nachladen nicht fertig gemeldet)'));

  // Bot im Spiel anlegen
  await page.evaluate(({ seed, pfad, bis }) => {
    const N = window.__nebel;
    window.__karten = [];
    window.__texteGesehen = new Set();
    window.__dsCtx = window.__durchspiel.neuerBot(N.state, {
      seed, pfad, bis,
      onKarte: (m) => window.__karten.push(m),
      log: (m) => (window.__dsLog ??= []).push(m),
    });
    // Gespräche laufen durch die echte Oberfläche: Ui.openDialogue zeigt den Knoten und wendet die Effekte an, Ui.choose wählt
    window.__dsCtx.ui = {
      start(dlg, start, wer) { N.ui.openDialogue({ name: wer?.name ?? '', role: wer?.role ?? '', ...(wer?.id ? { id: wer.id } : {}), dialogue: dlg, start }); return N.ui.modal === 'dialogue'; },
      gehe(knoten) {
        const d = N.ui.dialogue;
        if (!d) return false;
        // Antwort, die zu diesem Knoten führen kann (bei Zufallszielen [{node, chance}] eine der Möglichkeiten)
        const fuehrt = (n) => (typeof n === 'string' ? n === knoten : Array.isArray(n) && n.some((v) => v.node === knoten));
        const passt = (c) => !c.locked && !c.gift && !c.moor && !c.maske && !c.pfad && fuehrt(c.next);
        // Mehr als 9 Antworten (16.12.): wie ein Spieler mit „Weitere Fragen …“ zur richtigen Seite blättern
        const ziel = (d.alle ?? d.choices).find(passt);
        if (!ziel) return false;
        for (let n = 0; n < 20 && !d.choices.includes(ziel); n++) {
          const b = d.choices.findIndex((c) => c.blaettern === 1);
          if (b < 0) break;
          N.ui.choose(b);
        }
        const i = d.choices.indexOf(ziel);
        if (i < 0) return false;
        // Zufallsziel: der Bot hat sich für einen Ausgang entschieden, die Oberfläche soll denselben zeigen
        const spec = d.choices[i].next;
        const pick = N.state.pick;
        if (typeof spec !== 'string') N.state.pick = function (x) { if (x === spec) { N.state.pick = pick; return knoten; } return pick.call(this, x); };
        try { N.ui.choose(i); } finally { N.state.pick = pick; }
        return true;
      },
      text() { return N.ui.dialogue ? N.ui.layer.querySelector('.panel.dialogue .text')?.textContent ?? null : null; },
      ende() { N.ui.dialogue = null; N.ui.close(); },
    };
    window.__durchspiel.vorbereiten(window.__dsCtx);
    N.scene()?.scene.pause();
  }, { seed: SEED, pfad: PFAD, bis: BIS });

  let kapitel = null;
  const kampfJeKapitel = new Set();
  for (let chunk = 0; ; chunk++) {
    wo = 'Durchspiel';
    const r = await page.evaluate(() => {
      const N = window.__nebel;
      const ctx = window.__dsCtx;
      const t = performance.now();
      let weiter = true;
      while (weiter && performance.now() - t < 1500) weiter = window.__durchspiel.schritt(ctx);
      N.ui.close?.(); // Meldungen, die Ereignisse aufgemacht haben (Auftrag erledigt, Kapitelende …)
      const logs = window.__dsLog ?? [];
      window.__dsLog = [];
      return { weiter, stand: ctx.stand(), runde: ctx.runde, karte: N.state.map, karten: window.__karten.splice(0), logs };
    });
    for (const l of r.logs) if (/Aufstieg|===|Reise|Ende gesetzt/.test(l)) log(`  ${l}`);
    wo = `${r.stand}, ${r.karte}`;
    if (r.stand !== kapitel) {
      kapitel = r.stand;
      await page.screenshot({ path: join(OUT, `kapitel_${kapitel.replace(/[^\wäöüÄÖÜ]+/g, '_')}.png`) }).catch(() => {});
    }
    if (KARTEN_ZEIGEN) for (const m of r.karten) { wo = `${r.stand}, Karte ${m}`; await karteZeigen(page, m); kartenGezeigt.push(m); }
    // Einmal je Kapitel ein Kampf in der echten Kampfszene (Gegner der Stadt, wie ein Streifgegner)
    if (!kampfJeKapitel.has(r.stand)) {
      kampfJeKapitel.add(r.stand);
      wo = `${r.stand}, echte Kampfszene`;
      await karteZeigen(page, r.karte, { bleiben: true }); // die Karte, auf der der Bot steht, läuft wirklich
      const id = await page.evaluate(() => {
        const N = window.__nebel;
        const sc = N.scene();
        // Ein gewöhnlicher Streifgegner dieser Karte, sonst einer aus derselben Stadt
        const c = N.state.content;
        const stadt = c.maps[N.state.map]?.city;
        // Benannte Gegner (bn, einmalig, selten, mehrfach Leben) zählen nicht als gewöhnlich: ein Bot ohne Fertigkeiten braucht dort oft länger als die Frist.
        const normal = (M) => (M?.roamers ?? []).filter((x) => !x.boss && !x.visible_if && !x.kgj && !x.bn).map((x) => x.encounter).filter((e) => c.encounters[e] && !c.encounters[e].benannt);
        const enc = normal(c.maps[N.state.map])[0] ?? Object.values(c.maps).filter((M) => M.city === stadt).flatMap(normal)[0] ?? 'archive_rats';
        window.__kampfEnde = null;
        sc.startCombat(enc, (x) => { window.__kampfEnde = x?.outcome ?? x ?? 'fertig'; });
        return enc;
      });
      try {
        const k = await echterKampf(page);
        await weiterklicken(page, () => window.__nebel.ui.modal == null && window.__kampfEnde != null, { was: 'Nach dem Kampf', ms: 20000 }).catch(() => {});
        echteKaempfe.push({ kapitel: r.stand, id, ...k });
        log(`  Echte Kampfszene in ${r.stand}: ${id} → ${k.ausgang} (${k.zuege} Züge)`);
      } catch (e) {
        browserFehler.push(`[${wo}] Kampf ${id}: ${e.message}`);
        await page.screenshot({ path: join(OUT, `kampf_${id}.png`) }).catch(() => {});
      }
      await page.evaluate(() => { const N = window.__nebel; N.ui.close?.(); N.scene()?.scene.pause(); });
    }
    if (!r.weiter) break;
    if (chunk % 20 === 0) log(`  … Runde ${r.runde}, ${r.stand}, ${r.karte} (${Math.round((Date.now() - t0) / 1000)} s)`);
  }

  wo = 'Bericht';
  bericht = await page.evaluate((en) => {
    const b = window.__durchspiel.bericht(window.__dsCtx);
    if (en) {
      // Gelesene Texte ohne englischen Wörterbucheintrag (die Seite übersetzt sonst maschinell oder gar nicht)
      const c = window.__nebel.state.content;
      const fehlt = [];
      for (const key of window.__dsCtx.knoten) {
        const [d, n] = [key.slice(0, key.indexOf('.')), key.slice(key.indexOf('.') + 1)];
        const t = c.dialogues[d]?.nodes?.[n]?.text;
        if (typeof t === 'string' && t.trim()) for (const abs of t.split(/\n\n|\n/).map((x) => x.trim()).filter(Boolean)) if (window.__i18nLookup(abs) == null) { fehlt.push(`${key}: ${abs.slice(0, 80)}`); break; }
      }
      b.enLuecken = fehlt;
    }
    return b;
  }, EN);
} catch (e) {
  ok = false;
  log(`✗ Abbruch bei ${wo}: ${e.stack ?? e}`);
  await page?.screenshot({ path: join(OUT, 'abbruch.png') }).catch(() => {});
}
await browser?.close().catch(() => {});
stopServer();

// --- Bericht --------------------------------------------------------------------------
const zeilen = [`# Durchspiel-Test (Startwert ${SEED}, Pfad ${PFAD}${KOOP ? ', Koop' : ''})`, ''];
if (bericht) {
  zeilen.push(`- Erreicht: ${bericht.erreicht.join(' → ') || '–'}`, `- Ziel ${BIS}: ${bericht.fertig ? 'geschafft' : 'NICHT geschafft'}`,
    `- ${bericht.runden} Runden, ${bericht.knoten} Gesprächsknoten, ${bericht.karten} Karten (${kartenGezeigt.length} in der Weltszene gezeigt), ${bericht.entscheidungen} Entscheidungen, ${bericht.kaempfe} Kämpfe`,
    `- Enden: ${Object.entries(bericht.enden).map(([k, v]) => `${k}=${v}`).join(', ') || '–'}`,
    `- Aufstiege: ${bericht.aufstiege.map((a) => `Seq ${a.seq} (${a.bei})`).join(', ') || '–'}`,
    ...(bericht.notaufstiege.length ? [`- Notaufstiege (Balance-Hinweis, keine Sackgasse): ${bericht.notaufstiege.map((a) => `Seq ${a.seq} nach ${a.bei}, verloren: ${a.verloren.join(', ')}`).join('; ')}`] : []),
    `- Echte Kampfszene: ${echteKaempfe.map((k) => `${k.id} ${k.ausgang}`).join(', ') || '–'}`, '');
  if (bericht.sackgasse) {
    zeilen.push(`## Sackgasse vor ${bericht.sackgasse.bei}`, `Karte ${bericht.sackgasse.karte}, Seq ${bericht.sackgasse.seq}, Runde ${bericht.sackgasse.runde}`, '');
    if (bericht.sackgasse.kampfHuerde.length) zeilen.push(`Wahrscheinlich eine Kampfhürde (Balance), kein Inhaltsfehler: in diesem Kapitel verloren gegen ${bericht.sackgasse.kampfHuerde.join(', ')}. Der Bot kämpft ohne Gestalt und Artefakte.`, '');
    for (const h of bericht.sackgasse.haengend) zeilen.push(`- hängt: ${h}`);
    zeilen.push('');
  }
  const liste = (titel, l) => { if (l?.length) zeilen.push(`## ${titel} (${l.length})`, ...l.map((x) => `- ${x}`), ''); };
  liste('Abstürze im Spielcode', bericht.abstuerze.map((a) => `${a.msg}\n  \`\`\`\n  ${a.stack.replaceAll('\n', '\n  ')}\n  \`\`\``));
  liste('Fehler im Browser', browserFehler);
  liste('Fehlende Inhalte', bericht.fehler);
  liste('Kaputte oder fehlende Texte', bericht.texte);
  liste('Nie gewonnene Kämpfe (nur Hinweis, keine Balance-Änderung)', bericht.verloren);
  if (bericht.enLuecken) liste('Gelesene Texte ohne englische Übersetzung (nur Hinweis)', bericht.enLuecken);
}
writeFileSync(join(OUT, 'bericht.md'), zeilen.join('\n') + '\n');
writeFileSync(join(OUT, 'bericht.json'), JSON.stringify({ bericht, browserFehler, kartenGezeigt, echteKaempfe }, null, 1));
writeFileSync(join(OUT, 'protokoll.txt'), protokoll.join('\n') + '\n');

const schlecht = !bericht || !bericht.fertig || bericht.abstuerze.length || bericht.fehler.length || bericht.texte.length || browserFehler.length;
if (schlecht) ok = false;
log('');
log(zeilen.join('\n'));
log(`Durchspiel-Test ${ok ? 'bestanden' : 'FEHLGESCHLAGEN'} in ${Math.round((Date.now() - t0) / 1000)} s`);
process.exit(ok ? 0 : 1);
