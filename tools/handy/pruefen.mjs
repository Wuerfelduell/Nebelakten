// Handy-Layoutprüfung (Playwright): öffnet die wichtigsten Fenster in mehreren Handy-/Tablet-Größen mit Touch,
// sucht abgeschnittene Texte, Elemente außerhalb ihres Rahmens und zu kleine Tippflächen, macht Bildschirmfotos.
// Aufruf nach `npx vite build && npx vite preview --port 4173`:
//   node tools/handy/pruefen.mjs [http://localhost:4173/] [de|en|beide]
// Umgebung: OUT (Ordner für Fotos/Bericht, Standard handy-ergebnis), NUR=667x375,844x390 (nur diese Größen), FOTOS=0 (ohne Fotos).
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const require = createRequire(process.cwd() + '/');
const { chromium } = require('playwright');

const BASE = process.argv.find((a) => /^https?:\/\//.test(a)) ?? 'http://localhost:4173/';
const LANGS = (process.argv.find((a) => /^(de|en|beide)$/.test(a)) ?? 'beide') === 'beide' ? ['de', 'en'] : [process.argv.find((a) => /^(de|en)$/.test(a))];
const OUT = process.env.OUT ?? 'handy-ergebnis';
const FOTOS = process.env.FOTOS !== '0';
mkdirSync(OUT, { recursive: true });

// Querformat (Hochformat zeigt den Dreh-Hinweis). Kleinste gängige Größe: 640×360 (ältere Android-Geräte), iPhone SE 667×375.
const GROESSEN = [
  { name: '640x360', w: 640, h: 360, dpr: 2 },
  { name: '667x375', w: 667, h: 375, dpr: 2 },
  { name: '844x390', w: 844, h: 390, dpr: 3 },
  { name: '932x430', w: 932, h: 430, dpr: 3 },
  { name: '1180x820', w: 1180, h: 820, dpr: 2 },
].filter((g) => !process.env.NUR || process.env.NUR.split(',').includes(g.name));

/** Läuft im Browser: sucht Layout-Probleme in #ui. Mindestgröße für Tippflächen in CSS-Pixeln. */
function befunde(minTap) {
  const ui = document.getElementById('ui');
  const frame = document.getElementById('frame').getBoundingClientRect();
  const out = [];
  const sichtbar = (el) => {
    if (!el.getClientRects().length) return false;
    const cs = getComputedStyle(el);
    return cs.visibility !== 'hidden' && Number(cs.opacity) > 0.05;
  };
  const name = (el) => {
    const c = [...el.classList].slice(0, 2).join('.');
    const t = (el.innerText ?? el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 50);
    return `${el.tagName.toLowerCase()}${c ? '.' + c : ''}${el.dataset?.act ? `[act=${el.dataset.act}]` : ''} „${t}“`;
  };
  // Nächster Vorfahr, der beschneidet (overflow ≠ visible)
  const clipper = (el) => {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const cs = getComputedStyle(p);
      if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') return { p, cs };
    }
    return null;
  };
  const all = ui.querySelectorAll('*');
  for (const el of all) {
    if (!sichtbar(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    const cs = getComputedStyle(el);
    const ownText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    // 1) Text in sich abgeschnitten (overflow hidden + Inhalt breiter/höher)
    if (ownText && (cs.overflowX === 'hidden' || cs.overflowX === 'clip' || cs.textOverflow === 'ellipsis') && el.scrollWidth > el.clientWidth + 2) {
      out.push({ art: 'text-abgeschnitten', el: name(el), um: el.scrollWidth - el.clientWidth });
    }
    if (ownText && (cs.overflowY === 'hidden' || cs.overflowY === 'clip') && el.scrollHeight > el.clientHeight + 3 && cs.webkitLineClamp === 'none') {
      out.push({ art: 'text-unten-abgeschnitten', el: name(el), um: el.scrollHeight - el.clientHeight });
    }
    // 2) Ragt aus dem beschneidenden Vorfahr heraus, der nicht scrollt → unsichtbar/abgeschnitten
    const c = clipper(el);
    if (c && (ownText || el.matches('button, input, img, canvas'))) {
      const pr = c.p.getBoundingClientRect();
      const scrollX = /auto|scroll/.test(c.cs.overflowX);
      const scrollY = /auto|scroll/.test(c.cs.overflowY);
      const dx = Math.max(pr.left - r.left, r.right - pr.right);
      const dy = Math.max(pr.top - r.top, r.bottom - pr.bottom);
      if (!scrollX && dx > 3 && r.width < pr.width * 3) out.push({ art: 'ragt-seitlich-raus', el: name(el), um: Math.round(dx), in: name(c.p).slice(0, 40) });
      if (!scrollY && dy > 3 && !(c.p === ui)) out.push({ art: 'ragt-unten-raus', el: name(el), um: Math.round(dy), in: name(c.p).slice(0, 40) });
      if (scrollX && c.p.scrollWidth > c.p.clientWidth + 4 && !/tabs|strip|reihe|leiste/.test(c.p.className)) out.push({ art: 'quer-scrollen', el: name(c.p), um: c.p.scrollWidth - c.p.clientWidth });
    }
    // 3) Außerhalb des Spielrahmens (Inhalt in Scroll-Listen ist erreichbar und zählt nicht)
    const inScroll = (() => { for (let p = el.parentElement; p && p !== ui; p = p.parentElement) { const s = getComputedStyle(p); if (/auto|scroll/.test(s.overflowY + s.overflowX)) return true; } return false; })();
    if (!inScroll && (ownText || el.matches('button')) && (r.right > frame.right + 2 || r.bottom > frame.bottom + 2 || r.left < frame.left - 2 || r.top < frame.top - 2)) {
      out.push({ art: 'ausserhalb-rahmen', el: name(el), um: Math.round(Math.max(r.right - frame.right, r.bottom - frame.bottom, frame.left - r.left, frame.top - r.top)) });
    }
    // 4) Tippflächen
    if (el.matches('button, [data-act], [data-key], [data-tab], [data-hud], a, input, select, .tslot, [role=button]') && !el.disabled) {
      if (r.height < minTap || r.width < minTap) out.push({ art: 'tippflaeche-klein', el: name(el), um: `${Math.round(r.width)}×${Math.round(r.height)}` });
    }
  }
  // Doppelte Meldungen zusammenfassen
  const seen = new Map();
  for (const f of out) { const k = f.art + f.el; if (!seen.has(k)) seen.set(k, { ...f, n: 1 }); else seen.get(k).n++; }
  return [...seen.values()];
}

const bericht = [];
const browser = await chromium.launch();

async function seite(g, lang, zugang = null) {
  const ctx = await browser.newContext({ viewport: { width: g.w, height: g.h }, deviceScaleFactor: g.dpr, isMobile: true, hasTouch: true, locale: lang === 'en' ? 'en-US' : 'de-DE' });
  await ctx.addInitScript(([l, z]) => { try { localStorage.setItem('nebelakten-lang', l); if (z) localStorage.setItem('nebelakten-zugang', JSON.stringify(z)); } catch { /* */ } }, [lang, zugang]);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => bericht.push({ g: g.name, lang, wo: 'seitenfehler', art: 'js', el: e.message.slice(0, 200) }));
  await page.goto(BASE + '?sw=aus', { waitUntil: 'commit' });
  await page.waitForFunction(() => window.__nebel?.ui && !window.__nebel.ui.booting && window.__nebel.ui.modal === 'title', null, { timeout: 180000, polling: 500 });
  await page.evaluate(() => document.documentElement.classList.add('touch'));
  return { ctx, page };
}

async function pruefe(page, g, lang, wo) {
  await page.waitForTimeout(350);
  const k = await page.evaluate(() => Number(getComputedStyle(document.getElementById('frame')).getPropertyValue('--k')));
  const f = await page.evaluate(befunde, 30);
  for (const x of f) bericht.push({ g: g.name, lang, wo, ...x });
  if (FOTOS) await page.screenshot({ path: join(OUT, `${g.name}_${lang}_${wo}.png`) });
  console.log(`[${g.name} ${lang} k=${k}] ${wo}: ${f.length} Befunde`);
}

const ev = (page, fn, arg) => page.evaluate(fn, arg).catch((e) => console.log('  !', e.message.split('\n')[0]));

// Sehr große Schrift (Barrierefreiheit) nur in der kleinsten Größe zusätzlich
const LAEUFE = GROESSEN.flatMap((g) => LANGS.map((lang) => ({ g, lang, zugang: null })));
if (process.env.GROSS !== '0') for (const lang of LANGS) LAEUFE.push({ g: { ...GROESSEN[0], name: `${GROESSEN[0].name}-sehrgross` }, lang, zugang: { text: 'sehrgross' } });
for (const { g, lang, zugang } of LAEUFE) {
  {
    const { ctx, page } = await seite(g, lang, zugang);
    await pruefe(page, g, lang, '01-titel');
    for (const view of ['options', 'slots', 'extras', 'koop', 'grad', 'zugang', 'keys', 'erfolge', 'credits']) {
      const ok = await ev(page, (v) => { try { window.__nebel.ui.showTitle(v); return true; } catch { return false; } }, view);
      if (ok) await pruefe(page, g, lang, `02-titel-${view}`);
    }
    await ev(page, () => window.__nebel.ui.showTitle('main'));
    // Neues Spiel im Testmodus (alles offen)
    await ev(page, () => { const n = window.__nebel; n.ui.close(); n.ui.onNewGame(1, {}); });
    await page.waitForFunction(() => { const s = window.__nebel.scene(); return s?.sys.isActive() && s.player && !s.leaving; }, null, { timeout: 120000, polling: 500 }).catch(() => {});
    await page.waitForTimeout(1500);
    await pruefe(page, g, lang, '03-intro');
    await ev(page, () => { const n = window.__nebel; n.ui.close(); n.state.startTestmodus?.(); n.ui.close(); });
    await page.waitForTimeout(800);
    await ev(page, () => window.__nebel.ui.close());
    await pruefe(page, g, lang, '04-welt');
    await ev(page, () => window.__nebel.ui.openPause());
    await pruefe(page, g, lang, '05-pause');
    await ev(page, () => window.__nebel.ui.close());
    await ev(page, () => window.__nebel.ui.openNotebook?.('items'));
    const tabs = await page.$$eval('#ui .tabs [data-tab]', (bs) => bs.map((b) => b.dataset.tab)).catch(() => []);
    for (const t of tabs) {
      await ev(page, (id) => { const u = window.__nebel.ui; u.tab = id; u.selected = []; u.renderNotebook(''); }, t);
      await pruefe(page, g, lang, `06-notizbuch-${t}`);
    }
    await ev(page, () => window.__nebel.ui.close());
    // Händler: erster Händler mit Ware
    const shopId = await ev(page, () => { const n = window.__nebel; const ids = Object.keys(n.content.market?.merchants ?? {}); const id = ids[0]; if (id) n.ui.openShop(id, 'buy'); return id; });
    if (shopId) {
      await pruefe(page, g, lang, '07-haendler-kauf');
      await ev(page, (id) => window.__nebel.ui.openShop(id, 'sell'), shopId);
      await pruefe(page, g, lang, '08-haendler-verkauf');
      await ev(page, () => window.__nebel.ui.close());
    }
    await ev(page, () => window.__nebel.ui.openTravel(window.__nebel.state.map));
    await pruefe(page, g, lang, '09-karte');
    await ev(page, () => window.__nebel.ui.close());
    await ev(page, () => { const u = window.__nebel.ui; u.openTravel(window.__nebel.state.map); u.toggleMarkMode?.(true); });
    await pruefe(page, g, lang, '09b-karte-markieren');
    await ev(page, () => window.__nebel.ui.close());
    for (const v of ['options', 'zugang', 'statistik', 'erfolge', 'controls', 'fortschritt', 'hilfe']) {
      await ev(page, (x) => window.__nebel.ui.openPause('', { view: x }), v);
      await pruefe(page, g, lang, `05b-pause-${v}`);
    }
    await ev(page, () => window.__nebel.ui.close());
    await ev(page, () => window.__nebel.ui.openBrew());
    await pruefe(page, g, lang, '13-braukessel');
    await ev(page, () => window.__nebel.ui.close());
    await ev(page, () => window.__nebel.ui.openStorage());
    await pruefe(page, g, lang, '14-lager');
    await ev(page, () => window.__nebel.ui.close());
    await ev(page, () => { const n = window.__nebel; const d = n.state.content.npcs.marlowe?.dialogue ? n.state.content.npcs.marlowe : Object.values(n.state.content.npcs).find((x) => x.dialogue); if (d) n.ui.openDialogue(d, () => {}); });
    await pruefe(page, g, lang, '15-dialog');
    await ev(page, () => window.__nebel.ui.close());
    await ev(page, () => window.__nebel.ui.showLoading('wexmoor'));
    await page.waitForTimeout(300);
    await pruefe(page, g, lang, '16-ladebild');
    await ev(page, () => document.querySelectorAll('.ladebild').forEach((e) => e.remove()));
    await page.keyboard.press('KeyK');
    await page.waitForTimeout(600);
    await pruefe(page, g, lang, '17-fotomodus');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    await ev(page, () => { if (window.__nebel.ui.modal) window.__nebel.ui.close(); });
    await page.keyboard.press('KeyN');
    await page.waitForTimeout(600);
    await pruefe(page, g, lang, '18-playtest-notiz');
    await ev(page, () => { if (window.__nebel.ui.modal) window.__nebel.ui.close(); });
    // Kampf
    await page.waitForFunction(() => window.__nebel.nachladen?.()?.fertigMs != null, null, { timeout: 180000, polling: 1000 }).catch(() => {});
    await ev(page, () => window.__nebel.scene().startCombat('archive_rats', () => {}));
    await page.waitForFunction(() => window.__nebel.ui.modal === 'combat' && window.__nebel.ui.combatScene?.combat, null, { timeout: 60000 }).catch(() => {});
    await page.waitForTimeout(2500);
    await pruefe(page, g, lang, '10-kampf');
    for (let i = 0; i < 40 && !(await page.$('#ui .cb-menu button')); i++) {
      await ev(page, () => window.__nebel.ui.combatScene?.onKey('confirm', 1));
      await page.waitForTimeout(400);
    }
    await pruefe(page, g, lang, '11-kampfmenue');
    for (const sub of ['skills', 'items']) {
      await ev(page, (x) => window.__nebel.ui.combatMenu(x), sub);
      await pruefe(page, g, lang, `12-kampfmenue-${sub}`);
    }
    await ctx.close();
  }
}
await browser.close();
writeFileSync(join(OUT, 'bericht.json'), JSON.stringify(bericht, null, 1));
const zusammen = {};
for (const b of bericht) { const k = `${b.art} | ${b.wo} | ${b.el}`; (zusammen[k] ??= []).push(`${b.g}/${b.lang}${b.um != null ? ' ' + b.um : ''}`); }
const zeilen = Object.entries(zusammen).sort().map(([k, v]) => `${k}\n    ${v.join(', ')}`);
writeFileSync(join(OUT, 'bericht.txt'), zeilen.join('\n'));
console.log(`\n${zeilen.length} verschiedene Befunde → ${OUT}/bericht.txt`);
