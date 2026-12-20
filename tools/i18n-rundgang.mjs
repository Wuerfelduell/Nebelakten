// Ergänzt tools/i18n-sichtbar.mjs um die Menüs und Fenster außerhalb des Notizbuchs (Englisch):
// Titelmenü mit allen Unterseiten, Pausenmenü mit allen Unterseiten, Erfolge, alle Händler (Kauf/Verkauf) mit vollem
// Inventar, Lager, Brauen, Reisen, Pfad-Reiter mit Inventar aller Gegenstände und Kämpfe gegen eine Auswahl Gegner.
// Aufruf: npx vite --port 5179 & node tools/i18n-rundgang.mjs [http://localhost:5179/]
// Ausgabe: fehlende Texte (gruppiert nach Fenster), Exit-Code 1 wenn etwas fehlt.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const url = process.argv.find((a) => a.startsWith('http')) ?? 'http://localhost:5179/';

const b = await chromium.launch(); const p = await b.newPage();
p.on('pageerror', (e) => console.log('Seitenfehler:', e.message.slice(0, 200)));
await p.goto(url); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('nebelakten-lang', 'en'); });
await p.goto(url); await p.waitForFunction(() => window.__nebel?.ui && !window.__nebel.ui.booting && window.__i18nLookup?.("Ich mache mich auf den Weg.") != null, null, { timeout: 180000, polling: 500 }); // Wörterbuch geladen (fester Takt war auf kaltem Dev-Server zu kurz)
const r = await p.evaluate(async () => {
  const { ui, state, content } = window.__nebel; const wait = (ms) => new Promise((res) => setTimeout(res, ms));
  const tm = await import('/src/ui/TitleMenu.js');
  const errs = []; const groups = {};
  let seen = new Set(JSON.parse(window.__i18nMissing()) && Object.keys(JSON.parse(window.__i18nMissing())));
  const grab = (name) => { const now = Object.keys(JSON.parse(window.__i18nMissing())); const neu = now.filter((s) => !seen.has(s)); if (neu.length) groups[name] = (groups[name] ?? []).concat(neu); seen = new Set(now); };
  const tryIt = async (name, fn, ms = 60) => { try { await fn(); } catch (e) { errs.push(`${name}: ${e.message}`); } await wait(ms); grab(name); };
  const VIEWS = ['main', 'slots', 'extras', 'fortschritt', 'hilfe', 'options', 'controls', 'keys', 'credits', 'erfolge', 'statistik', 'backups', 'koop', 'online', 'konto', 'freunde', 'grad', 'zugang', 'join'];
  grab('Start');
  for (const v of VIEWS) await tryIt(`Titel/${v}`, () => tm.showTitleMenu(ui, v));
  await tryIt('Neues Spiel', () => ui.titleNew(), 2500);
  for (const v of VIEWS) await tryIt(`Pause/${v}`, () => ui.openPause('', { view: v }));
  ui.close();
  // alles ins Gepäck, damit Inventar, Verkauf und Lager jede Zeile zeigen
  for (const id of Object.keys(content.items)) { try { state.addItem(id); } catch { /* egal */ } }
  for (const t of ['items', 'pfad', 'erfolge', 'statistik']) await tryIt(`Notizbuch/${t}`, () => { ui.modal = 'notebook'; ui.tab = t; ui.renderNotebook(''); });
  for (const mid of Object.keys(content.market?.merchants ?? {})) for (const mode of ['buy', 'sell']) await tryIt(`Händler/${mid}/${mode}`, () => ui.openShop(mid, mode), 20);
  await tryIt('Lager', () => ui.openStorage(''));
  await tryIt('Brauen', () => ui.openBrew(''));
  await tryIt('Reisen', () => ui.openTravel(state.map));
  for (const pid of Object.keys(content.pathways)) for (const seq of [8, 5, 4, 2]) await tryIt(`Pfad/${pid}/${seq}`, () => { state.pathway = { id: pid, seq, digestion: 60 }; ui.modal = 'notebook'; ui.tab = 'pfad'; ui.renderNotebook(''); }, 20);
  ui.close();
  // Kämpfe: je Kapitel einige Gegner, kurz offen halten (Intro, Fertigkeiten, Gegnerzüge)
  const scene = window.__nebel.scene();
  const ids = Object.keys(content.encounters);
  const probe = ids.filter((_, i) => i % Math.max(1, Math.floor(ids.length / 40)) === 0).slice(0, 40);
  state.pathway = { id: 'laterne', seq: 5, digestion: 60 };
  for (const id of Object.keys(content.items)) { try { while (state.itemCount(id)) state.removeItem(id); } catch { /* egal */ } }
  state.unruhe = 0; // sonst trifft die Korruption alle Gegenstände auf einmal (überlanger Text)
  for (const id of probe) {
    await tryIt(`Kampf/${id}`, async () => {
      scene.startCombat(id, null, { noLoot: true });
      for (let i = 0; i < 30 && ui.modal !== 'combat'; i++) await wait(100);
      if (ui.modal !== 'combat') throw new Error('Kampf öffnet nicht');
      ui.combatRefresh?.(); await wait(300);
      // ohne Ausgang zurück in die Welt (nur zum Ansehen)
      window.__nebel.game.scene.stop(scene.combatKey); scene.scene.resume(); ui.close();
      for (let i = 0; i < 20 && scene.scene.isActive(scene.combatKey); i++) await wait(50);
    }, 100);
  }
  return { groups, errs };
})
const n = Object.values(r.groups).reduce((a, g) => a + g.length, 0);
for (const [g, list] of Object.entries(r.groups)) { console.log(`== ${g} (${list.length})`); for (const s of list.slice(0, 25)) console.log(`  ${s.slice(0, 200)}`); }
if (r.errs.length) console.log('Fehler:', r.errs.slice(0, 30).join('\n'));
console.log(`\n${n} fehlende Texte, ${r.errs.length} Fehler`);
await b.close();
process.exit(n ? 1 : 0);
