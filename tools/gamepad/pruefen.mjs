// Gamepad-Prüfung (Playwright): bedient die Fenster aus K1–K3 und dem K4-Einstieg nur mit einem simulierten Gamepad,
// allein und im lokalen Koop (zwei Gamepads). Sucht je Fenster:
//  - anklickbare Stellen, die das Steuerkreuz nie erreicht (Klick-Lauscher ohne Knopf/Link/Feld),
//  - Knöpfe, die beim Durchschalten mit ↓ nie ausgewählt werden,
//  - Fenster, die B nicht schließt,
//  - reine Tastatur-Hinweise außerhalb von Knöpfen ohne Gamepad-Gegenstück.
// Aufruf nach `npx vite build && npx vite preview --port 4173`:
//   node tools/gamepad/pruefen.mjs [http://localhost:4173/] [de|en]
// Umgebung: OUT (Ordner für Bericht/Fotos, Standard gamepad-ergebnis), FOTOS=1 macht Bildschirmfotos.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const require = createRequire(process.cwd() + '/');
const { chromium } = require('playwright');

const BASE = process.argv.find((a) => /^https?:\/\//.test(a)) ?? 'http://localhost:4173/';
const LANG = process.argv.find((a) => /^(de|en)$/.test(a)) ?? 'de';
const OUT = process.env.OUT ?? 'gamepad-ergebnis';
const FOTOS = process.env.FOTOS === '1';
mkdirSync(OUT, { recursive: true });

/** Simulierte Gamepads (Standard-Layout) und Klick-Lauscher-Markierung, vor dem Spiel geladen. */
function initSkript(lang) {
  try { localStorage.setItem('nebelakten-lang', lang); } catch { /* */ }
  const mk = (index) => ({
    index, id: `Xbox 360 Controller (XInput STANDARD GAMEPAD) #${index}`, connected: true, mapping: 'standard', timestamp: 0,
    buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })), axes: [0, 0, 0, 0], vibrationActuator: null,
  });
  window.__pads = [mk(0)];
  window.__padAdd = () => { if (window.__pads.length < 2) { const p = mk(1); window.__pads.push(p); window.dispatchEvent(Object.assign(new Event('gamepadconnected'), { gamepad: p })); } };
  window.__padDel = () => { window.__pads.length = 1; };
  Object.defineProperty(navigator, 'getGamepads', { value: () => { const a = [null, null, null, null]; for (const p of window.__pads) { p.timestamp = performance.now(); a[p.index] = p; } return a; } });
  addEventListener('load', () => setTimeout(() => window.dispatchEvent(Object.assign(new Event('gamepadconnected'), { gamepad: window.__pads[0] })), 50));
  const orig = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (type, fn, opt) {
    if ((type === 'click' || type === 'pointerdown' || type === 'mousedown' || type === 'pointerup') && this instanceof Element) this.__nbClick = true;
    return orig.call(this, type, fn, opt);
  };
}

/** Läuft im Browser: Befunde zum offenen Fenster (oder Kampf) des Spielers. */
function befunde(owner) {
  const ui = window.__nebel.ui;
  const h = ui.modal ? ui : ui.halves?.[owner]?.modal ? ui.halves[owner] : null;
  if (!h) return { modal: null, controls: 0, out: [] };
  const CTRL = 'button, input:not([type=hidden]):not([type=file]), textarea, select, [role=button], a[href], summary';
  const scope = h.layer.querySelector('.pad-scope') ?? h.layer;
  const sicht = (el) => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden' && el.offsetParent !== null;
  const name = (el) => {
    const c = [...el.classList].slice(0, 2).join('.');
    const t = (el.innerText ?? el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 50);
    const d = Object.entries(el.dataset ?? {}).filter(([k]) => !/^k|kv|symbol/.test(k)).slice(0, 2).map(([k, v]) => `${k}=${v}`).join(',');
    return `${el.tagName.toLowerCase()}${c ? '.' + c : ''}${d ? `[${d}]` : ''} „${t}“`;
  };
  const out = [];
  const controls = [...scope.querySelectorAll(CTRL)].filter((el) => !el.disabled && el.getAttribute('aria-disabled') !== 'true' && el.offsetParent !== null && !el.closest('[hidden], [inert]'));
  // 1) Klickbares ohne Knopf
  for (const el of scope.querySelectorAll('*')) {
    if (!(el.__nbClick || el.onclick || el.onpointerdown || el.onmousedown)) continue;
    if (!sicht(el) || el.matches(CTRL) || el.closest(CTRL) || el.querySelector(CTRL)) continue;
    if (el === h.layer || el.matches('.layer, .panel, .backdrop, .half, #ui')) continue;
    out.push({ art: 'klickbar-ohne-pad', el: name(el) });
  }
  // 2) Tastatur-Hinweise ohne Gamepad-Gegenstück (außerhalb von Knöpfen)
  for (const k of h.layer.querySelectorAll('.key')) {
    if (!sicht(k) || k.dataset.pad || k.classList.contains('pad-only') || k.closest('.pad-only, .kb-only, button, .tm-hint, .no-touch')) continue;
    const box = k.closest('p, li, div, span.hint') ?? k.parentElement;
    if (box && [...box.querySelectorAll('.key[data-pad], .pad-only')].some(sicht)) continue;
    out.push({ art: 'nur-tastatur-hinweis', el: `${name(box ?? k).slice(0, 110)} [${k.textContent.trim()}]` });
  }
  return { modal: h.modal, controls: controls.length, out, names: controls.map(name) };
}

const browser = await chromium.launch();
const bericht = [];
const log = (...a) => console.log(...a);

const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, locale: LANG === 'en' ? 'en-US' : 'de-DE' });
await ctx.addInitScript(initSkript, LANG);
const page = await ctx.newPage();
page.on('pageerror', (e) => bericht.push({ wo: 'seitenfehler', art: 'js', el: e.message.slice(0, 200) }));
await page.goto(BASE + '?sw=aus', { waitUntil: 'commit' });
await page.waitForFunction(() => window.__nebel?.ui && !window.__nebel.ui.booting && window.__nebel.ui.modal === 'title', null, { timeout: 180000, polling: 500 });

const BTN = { a: 0, b: 1, x: 2, y: 3, lb: 4, rb: 5, lt: 6, rt: 7, select: 8, start: 9, up: 12, down: 13, left: 14, right: 15 };
/** Knopf auf Gamepad `pad` kurz drücken. */
async function druck(name, pad = 0, halten = 90) {
  await page.evaluate(([i, p]) => { const g = window.__pads[p]; g.buttons[i].pressed = true; g.buttons[i].value = 1; }, [BTN[name], pad]);
  await page.waitForTimeout(halten);
  await page.evaluate(([i, p]) => { const g = window.__pads[p]; g.buttons[i].pressed = false; g.buttons[i].value = 0; }, [BTN[name], pad]);
  await page.waitForTimeout(110);
}
const ev = (fn, arg) => page.evaluate(fn, arg).catch((e) => { log('  !', e.message.split('\n')[0]); return null; });
const modal = (owner = 1) => ev((o) => { const u = window.__nebel.ui; return u.modal ?? u.halves?.[o]?.modal ?? null; }, owner);

/**
 * Prüft das offene Fenster: Befunde, Durchschalten mit ↓ (welche Knöpfe erreicht), B schließt?
 * opts.pad: Gamepad-Nummer, opts.owner: Spieler, opts.keinB: B nicht prüfen, opts.schritte: max. ↓-Drücke.
 */
async function pruefe(wo, { pad = 0, owner = 1, keinB = false, schritte = 40 } = {}) {
  await page.waitForTimeout(300);
  const b = await ev(befunde, owner);
  if (!b?.modal) { bericht.push({ wo, art: 'fenster-fehlt', el: '' }); log(`${wo}: kein Fenster offen`); return; }
  for (const x of b.out) bericht.push({ wo, modal: b.modal, ...x });
  // Durchschalten
  const erreicht = new Set();
  const n = Math.min(schritte, b.controls + 2);
  for (let i = 0; i < n; i++) {
    await druck('down', pad);
    const sel = await ev((o) => { const u = window.__nebel.ui; const h = u.modal ? u : u.halves?.[o]; const el = (h?.padSelEl && h.layer.contains(h.padSelEl) ? h.padSelEl : null) ?? h?.layer.querySelector('.pad-sel, .tm-item.sel'); return el ? (el.innerText || el.value || el.className).replace(/\s+/g, ' ').trim().slice(0, 50) + '|' + [...(h.layer.querySelectorAll('button, input, select, textarea, [role=button], a[href], summary'))].indexOf(el) : null; }, owner);
    if (sel) erreicht.add(sel);
    if ((await modal(owner)) !== b.modal) break;
  }
  if (b.controls > 0 && erreicht.size === 0) bericht.push({ wo, modal: b.modal, art: 'steuerkreuz-waehlt-nichts', el: `${b.controls} Knöpfe` });
  else if (b.controls > 1 && erreicht.size < Math.min(b.controls, n - 1)) bericht.push({ wo, modal: b.modal, art: 'nicht-alle-erreicht', el: `${erreicht.size}/${b.controls}: ${b.names.join(' · ').slice(0, 400)}` });
  if (FOTOS) await page.screenshot({ path: join(OUT, `${wo}.png`) });
  if (!keinB) {
    await druck('b', pad);
    await page.waitForTimeout(250);
    const m = await modal(owner);
    if (m === b.modal) bericht.push({ wo, modal: b.modal, art: 'b-schliesst-nicht', el: '' });
  }
  log(`${wo} [${b.modal}]: ${b.controls} Knöpfe, ${erreicht.size} erreicht, ${b.out.length} Befunde`);
}
const zu = () => ev(() => { const u = window.__nebel.ui; if (u.modal) u.close(); for (const h of Object.values(u.halves ?? {})) if (h?.modal) h.close(); });

// --- Titel: nur mit Gamepad ins Spiel ---------------------------------------------------------------------------------
await pruefe('01-titel', { keinB: true });
for (const view of ['options', 'slots', 'extras', 'koop', 'grad', 'zugang', 'keys']) {
  const ok = await ev((v) => { try { window.__nebel.ui.showTitle(v); return true; } catch { return false; } }, view);
  if (ok) await pruefe(`02-titel-${view}`, { keinB: true });
  await druck('b');
  const v = await ev(() => window.__nebel.ui.titleView);
  if (v === view) bericht.push({ wo: `02-titel-${view}`, art: 'b-zurueck-geht-nicht', el: '' });
}
await ev(() => window.__nebel.ui.showTitle('main'));

// Neues Spiel nur per Gamepad: A auf „Neues Spiel“ usw. bis die Welt läuft (höchstens 25 Drücke)
for (let i = 0; i < 25; i++) {
  const st = await ev(() => { const n = window.__nebel; const s = n.scene(); return { m: n.ui.modal, v: n.ui.titleView, welt: !!(s?.sys.isActive() && s.player), sel: document.querySelector('#ui .pad-sel, #ui .tm-item.sel, #ui .tm-item.active')?.innerText?.slice(0, 40) }; });
  if (st?.welt && st.m !== 'title') break;
  log('  start', JSON.stringify(st));
  await druck('a');
  await page.waitForTimeout(700);
}
await page.waitForFunction(() => { const s = window.__nebel.scene(); return s?.sys.isActive() && s.player && !s.leaving; }, null, { timeout: 120000, polling: 500 }).catch(() => bericht.push({ wo: '03-neues-spiel', art: 'welt-nicht-erreicht', el: '' }));
await page.waitForTimeout(1500);
// Einführung / Zwischenszene am Spielstart nur mit A durchklicken
for (let i = 0; i < 60; i++) {
  const m = await modal();
  if (!m || m === 'combat') break;
  if (i === 0) await pruefe(`03-start-${m}`, { keinB: true, schritte: 4 });
  await druck('a');
  await page.waitForTimeout(250);
}
for (let i = 0; i < 40; i++) { const m = await modal(); if (!m) break; if (m === 'dialogue') await zu(); else await druck('a'); await page.waitForTimeout(400); }
log('  nach Einführung:', await modal());
await zu();

// Welt-Knöpfe allein: Y Notizbuch, Start Pause, B Geistsicht
await druck('y'); await page.waitForTimeout(400);
if ((await modal()) !== 'notebook') bericht.push({ wo: '04-welt-y', art: 'y-oeffnet-kein-notizbuch', el: String(await modal()) });
else {
  const tabs = await page.$$eval('#ui .tabs [data-tab]', (bs) => bs.map((b) => b.dataset.tab)).catch(() => []);
  for (let i = 0; i < tabs.length; i++) {
    const tab = await ev(() => window.__nebel.ui.tab);
    await pruefe(`05-notizbuch-${tab}`, { keinB: true, schritte: 30 });
    await druck('rb');
    await page.waitForTimeout(200);
  }
  await druck('b');
}
await zu();
await druck('start'); await page.waitForTimeout(400);
if ((await modal()) !== 'pause') bericht.push({ wo: '06-welt-start', art: 'start-oeffnet-keine-pause', el: String(await modal()) });
else await pruefe('06-pause');
await zu();

// Testmodus (alles offen), dann die übrigen Fenster einzeln
await ev(() => { const n = window.__nebel; n.ui.close(); n.state.startTestmodus?.(); n.ui.close(); });
await page.waitForTimeout(800);
await zu();
const FENSTER = [
  ['07-pause-optionen', () => window.__nebel.ui.openPause('', { view: 'options' })],
  ['07-pause-zugang', () => window.__nebel.ui.openPause('', { view: 'zugang' })],
  ['07-pause-controls', () => window.__nebel.ui.openPause('', { view: 'controls' })],
  ['07-pause-fortschritt', () => window.__nebel.ui.openPause('', { view: 'fortschritt' })],
  ['08-haendler-kauf', () => { const n = window.__nebel; const id = Object.keys(n.content.market?.merchants ?? {})[0]; n.ui.openShop(id, 'buy'); }],
  ['08-haendler-verkauf', () => { const n = window.__nebel; const id = Object.keys(n.content.market?.merchants ?? {})[0]; n.ui.openShop(id, 'sell'); }],
  ['09-karte', () => window.__nebel.ui.openTravel(window.__nebel.state.map)],
  ['10-braukessel', () => window.__nebel.ui.openBrew()],
  ['11-lager', () => window.__nebel.ui.openStorage()],
  ['12-dialog', () => { const n = window.__nebel; const d = n.state.content.npcs.marlowe; n.ui.openDialogue(d, () => {}); }],
  ['13-chronik', () => window.__nebel.ui.openChronik?.()],
  ['14-lexikon', () => window.__nebel.ui.openNotebook?.('lexikon')],
];
for (const [wo, fn] of FENSTER) {
  await zu();
  const ok = await ev(fn);
  if (ok === null && !(await modal())) { log(`${wo}: nicht geöffnet`); continue; }
  await pruefe(wo, { keinB: wo === '12-dialog' || wo.startsWith('07-') });
  if (wo.startsWith('07-')) { const v0 = await ev(() => window.__nebel.ui.pauseView ?? window.__nebel.ui.titleView); await druck('b'); const v1 = await ev(() => window.__nebel.ui.pauseView ?? window.__nebel.ui.titleView); if (v0 === v1 && (await modal()) === 'pause') bericht.push({ wo, art: 'b-zurueck-geht-nicht', el: String(v0) }); }
}
await zu();

// --- Szenen, Rituale, Geheimschrift, Meldung (Testmodus-Werkzeuge) ---------------------------------------------------
/** Öffnet die Testreise und klickt den n-ten Knopf mit diesem data-Attribut (Zwischen-/Kern-/Boss-Szene). */
const szene = (attr, n) => ev(([a, i]) => {
  const u = window.__nebel.ui; u.close(); u.openPause();
  u.layer.querySelector('[data-act=testreise]')?.click();
  const bs = [...u.layer.querySelectorAll(`[data-${a}]`)];
  const b = bs[Math.min(i, bs.length - 1)]; const id = b?.dataset[a]; b?.click(); return id ?? null;
}, [attr, n]);
async function szeneDurch(wo, taste) {
  await page.waitForFunction(() => window.__nebel.ui.modal && window.__nebel.ui.modal !== 'pause', null, { timeout: 8000 }).catch(() => {});
  const m0 = await modal();
  let i = 0;
  for (; i < 80 && (await modal()) === m0 && m0; i++) { await druck(taste); await page.waitForTimeout(taste === 'a' ? 350 : 200); }
  const m1 = await modal();
  log(`${wo} [${m0}] mit ${taste.toUpperCase()}: ${m1 === m0 ? 'NICHT beendet' : `beendet nach ${i}`}`);
  if (m0 && m1 === m0) bericht.push({ wo, modal: m0, art: `${taste}-beendet-szene-nicht`, el: '' });
  await zu();
}
for (const [attr, idx] of [['zw', 0], ['zw', 5], ['ks', 0], ['ks', 3], ['bs', 0]]) {
  const id = await szene(attr, idx);
  if (!id) { log(`szene ${attr}${idx}: kein Knopf`); continue; }
  await szeneDurch(`15-szene-${attr}-${id}-A`, 'a');
  await szene(attr, idx);
  await page.waitForTimeout(400);
  await pruefe(`15-szene-${attr}-${id}`, { keinB: true, schritte: 3 });
  await szeneDurch(`15-szene-${attr}-${id}-B`, 'b');
}
// Seq-6-Probe (Ritual)
const probePfad = await ev(() => {
  // Testmodus setzt alle Merker (auch „Ritual vollzogen“): die Probe des Fadens daher direkt vorgeben
  const n = window.__nebel; const st = n.state;
  st.pathway ??= { id: 'faden', seq: 7, digestion: 100 };
  st.pendingProbe = () => ({ kind: 'faden', pid: 'faden', seq: 6, name: 'Die Probe' });
  n.ui.close(); n.ui.openProbe(); return 'faden';
});
log('  Probe-Pfad:', probePfad);
if ((await modal()) === 'probe') {
  await pruefe('16-ritual-probe', { keinB: true, schritte: 6 });
  for (let i = 0; i < 30 && (await modal()) === 'probe'; i++) { await druck('a'); await page.waitForTimeout(250); }
  log('  Probe nach A-Folge:', await modal());
  await zu();
} else log('16-ritual-probe: nicht geöffnet', await ev(() => window.__nebel.ui.layer.innerText.slice(0, 120)));
await zu();
// Braukessel, Pfad-Reiter (Ritual-Knöpfe)
await ev(() => window.__nebel.ui.openNotebook?.('pfad'));
if ((await modal()) === 'notebook') await pruefe('17-notizbuch-pfad', { keinB: false, schritte: 30 });
await zu();
// Geheimschrift
await ev(() => { const n = window.__nebel; n.ui.close(); n.ui.openChiffre('kg_docks'); });
const mc = await modal();
if (mc === 'chiffre') {
  await druck('right'); await druck('down'); await druck('left');
  await pruefe('18-geheimschrift', { schritte: 0 });
} else log('18-geheimschrift:', mc);
await zu();
// Geschenk an eine Person
await ev(() => { const n = window.__nebel; n.ui.openDialogue(n.state.content.npcs.marlowe, () => {}); n.ui.dialogNpc ??= n.state.content.npcs.marlowe; n.ui.openGift?.(); });
if ((await modal()) === 'gift') await pruefe('19-geschenk', { schritte: 20 });
await zu();
await ev(() => window.__nebel.ui.showMessage('Test', 'Meldung'));
await pruefe('19-meldung', { schritte: 2 });

await zu();
writeFileSync(join(OUT, 'zwischenstand.json'), JSON.stringify(bericht, null, 1));

// --- Kampf allein nur mit Gamepad ------------------------------------------------------------------------------------
await page.waitForFunction(() => window.__nebel.nachladen?.()?.fertigMs != null, null, { timeout: 180000, polling: 1000 }).catch(() => {});
let koopBeide = false;
async function kampf(wo, pad = 0, owner = 1) {
  await ev(() => window.__nebel.scene().startCombat('archive_rats', () => {}));
  await page.waitForFunction(() => window.__nebel.ui.combatScene?.combat, null, { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(2000);
  let menue = false, gewaehlt = 0, runden = 0;
  for (let i = 0; i < 260; i++) {
    const st = await ev(() => { const u = window.__nebel.ui; const c = u.combatScene?.combat; const sel = u.layer.querySelector('.cb-menu button.pad-sel'); return { aktiv: !!c && !c.over, over: c?.over, menu: !!u.layer.querySelector('.cb-menu button'), sel: sel?.innerText?.slice(0, 30), n: u.layer.querySelectorAll('.cb-menu button').length, runde: c?.round, m: u.modal }; });
    if (!st?.aktiv) { log(`  ${wo}: Kampf vorbei (${JSON.stringify(st)})`); break; }
    runden = st.runde ?? runden;
    if (st.menu && !menue) {
      menue = true;
      await page.waitForTimeout(200);
      const b = await ev(befunde, owner);
      for (const x of b?.out ?? []) bericht.push({ wo, modal: 'combat', ...x });
      const seen = new Set();
      for (let k = 0; k < st.n + 1; k++) { await druck('down', pad); const s = await ev(() => window.__nebel.ui.layer.querySelector('.cb-menu button.pad-sel')?.innerText?.slice(0, 30)); if (s) seen.add(s); }
      gewaehlt = seen.size;
      if (!seen.size) bericht.push({ wo, modal: 'combat', art: 'kampfmenue-steuerkreuz-waehlt-nichts', el: `${st.n} Knöpfe` });
      if (FOTOS) await page.screenshot({ path: join(OUT, `${wo}-menue.png`) });
      // Fertigkeiten-Untermenü: hin und mit B zurück
      await druck('up', pad);
    }
    await druck('a', pad, 60);
    if (koopBeide) await druck('a', 1, 60);
  }
  const end = await ev(() => { const u = window.__nebel.ui; return { m: u.modal, c: !!u.combatScene }; });
  log(`${wo}: Menü ${menue ? 'ja' : 'nein'}, ${gewaehlt} Einträge gewählt, Runde ${runden}, danach ${JSON.stringify(end)}`);
  if (!menue) bericht.push({ wo, art: 'kampfmenue-nie-erreicht', el: '' });
  for (let i = 0; i < 12 && (await modal(owner)); i++) { await druck('a', pad); await page.waitForTimeout(300); }
  await zu();
}
await kampf('20-kampf-allein');

// --- Lokaler Koop: zweites Gamepad steuert Spieler 2 ---------------------------------------------------------------
const koop = await ev(() => { const n = window.__nebel; if (n.state.hasP2?.()) return true; try { n.ui.togglePlayer2(); n.ui.close(); } catch (e) { return String(e); } return !!n.state.hasP2?.(); });
log('  Koop:', koop);
await ev(() => window.__padAdd());
await page.waitForTimeout(600);
koopBeide = true;
await kampf('21-kampf-koop', 0, 1);
koopBeide = false;
// Spieler 1 öffnet nach Spieler 2 sein eigenes Inventar (Y)
await druck('y', 1); await page.waitForTimeout(500); await zu();
await druck('y', 0); await page.waitForTimeout(500);
const ip = await ev(() => window.__nebel.ui.invPlayer);
if (ip !== 1 && (await modal()) === 'notebook') bericht.push({ wo: '21b-koop-p1-inventar', art: 'p1-sieht-inventar-von-p2', el: String(ip) });
await zu();
// Spieler 2 öffnet sein Notizbuch mit Y (Pad 1)
await druck('y', 1); await page.waitForTimeout(500);
const m2 = await modal(2);
if (m2 !== 'notebook') bericht.push({ wo: '22-koop-p2-y', art: 'p2-y-oeffnet-kein-notizbuch', el: String(m2) });
else { await pruefe('22-koop-p2-notizbuch', { pad: 1, owner: 2, keinB: true, schritte: 12 }); await druck('b', 1); }
await zu();

await browser.close();
writeFileSync(join(OUT, 'bericht.json'), JSON.stringify(bericht, null, 1));
const zusammen = {};
for (const b of bericht) { const k = `${b.art} | ${b.el}`; (zusammen[k] ??= []).push(b.wo); }
const zeilen = Object.entries(zusammen).sort().map(([k, v]) => `${k}\n    ${[...new Set(v)].join(', ')}`);
writeFileSync(join(OUT, 'bericht.txt'), zeilen.join('\n'));
console.log(`\n${zeilen.length} verschiedene Befunde → ${OUT}/bericht.txt`);
