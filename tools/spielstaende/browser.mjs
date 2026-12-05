// Alte Spielstände im echten Browser: je Stand localStorage füllen, Seite laden, Hauptmenü zeigt die Karte, Fortsetzen,
// Welt steht, nach dem Speichern liegt ein gültiger Stand mit aktueller Revision im Platz. Sammelt Konsolenfehler.
//
//   npm run build && npx vite preview --port 4318 &   node tools/spielstaende/browser.mjs http://localhost:4318/ [anzahl]
import { createRequire } from 'node:module';
import { readdirSync, readFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const url = process.argv[2] ?? 'http://localhost:4318/';
const DIR = new URL('../../tests/fixtures/alte_spielstaende/', import.meta.url);
const fx = readdirSync(DIR).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(new URL(f, DIR), 'utf8')));
// Aus jeder Fassung die Stände mit den meisten Systemen (Koop, spätes Spiel, frisch)
const WAHL = ['k1_frisch', 'k1_fall1_koop', 'k2_akt1', 'k3_seq5_probe_koop', 'k4_calderwick_koop', 'k5_briarholt_bot_koop', 'k7_varrowmouth', 'k4_bot_koop_bis_k4', 'k7_bot_ende'];
const faelle = fx.flatMap((f) => WAHL.filter((n) => f.staende[n]).map((n) => ({ tag: `${f.datum} ${n}`, data: f.staende[n] })));

const browser = await chromium.launch();
const fehler = [];
let ok = 0;
for (const { tag, data } of faelle) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' });
  await ctx.addInitScript(([d]) => { if (!sessionStorage.getItem('gefuellt')) { localStorage.clear(); localStorage.setItem('nebelakten-save', d); localStorage.setItem('nebelakten-slot', '1'); sessionStorage.setItem('gefuellt', '1'); } }, [JSON.stringify(data)]);
  const page = await ctx.newPage();
  const eigene = [];
  page.on('pageerror', (e) => eigene.push(`Seitenfehler: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' && (m.location()?.url ?? '').startsWith(new URL(url).origin) && !/ERR_CACHE_MISS|ERR_ABORTED/.test(m.text())) eigene.push(`Konsole: ${m.text()}`); });
  try {
    await page.goto(url);
    await page.waitForSelector('#ui button[data-act="continue"]', { timeout: 90000 });
    await page.click('#ui button[data-act="continue"]');
    await page.waitForFunction(() => window.__nebel.ui.modal !== 'title' && window.__nebel.scene()?.player, null, { timeout: 90000 });
    await page.waitForTimeout(6500); // Autospeichern alle 5 s
    const r = await page.evaluate(() => {
      const d = JSON.parse(localStorage.getItem('nebelakten-save'));
      const s = window.__nebel.state;
      return { rev: d?.rev, map: d?.map, flags: d?.flags?.length, p2: !!d?.p2?.active, live: s.map, hp: s.hp, sicherung: !!localStorage.getItem('nebelakten-save-sicherung') };
    });
    if (!r.rev || r.flags < (data.flags.length - 5) || r.p2 !== !!data.p2?.active) eigene.push(`Stand nach dem Speichern auffällig: ${JSON.stringify(r)}`);
    if (!data.rev && !r.sicherung) eigene.push('alte Fassung ohne Sicherungskopie');
    console.log(`${eigene.length ? '✗' : '✓'} ${tag}: ${r.live}, rev ${r.rev}, ${r.flags} Flags${r.p2 ? ', Koop' : ''}${r.sicherung ? ', Sicherung' : ''}`);
  } catch (e) {
    eigene.push(`Ablauf: ${e.message.split('\n')[0]}`);
    console.log(`✗ ${tag}`);
  }
  if (eigene.length) fehler.push(...eigene.map((x) => `[${tag}] ${x}`)); else ok++;
  await ctx.close();
}
await browser.close();
console.log(`\n${ok}/${faelle.length} Stände laden im Browser`);
if (fehler.length) { console.log(fehler.join('\n')); process.exit(1); }
