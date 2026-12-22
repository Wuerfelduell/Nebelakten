// Grafik-Sonde: lädt jede Karte K1–K3, listet alle gezeichneten Texturen und macht eine Übersichtsaufnahme.
// node tools/look/sonde.mjs [--nur map1,map2] [--aus ordner] [--alle] [--ohne-bilder]
// --alle: alle Städte statt nur K1–K3; --ohne-bilder: nur objekte.json, keine Kachelaufnahmen
import { preview } from 'vite';
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const aus = resolve(arg('--aus', 'look-sonde')); mkdirSync(aus, { recursive: true });
const nur = arg('--nur', '')?.split(',').filter(Boolean);
const alle = process.argv.includes('--alle'); const ohneBilder = process.argv.includes('--ohne-bilder');
const server = await preview({ preview: { port: 0 } });
const origin = server.resolvedUrls.local[0].replace(/\/$/, '');
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 960, height: 540 } })).newPage();
page.on('pageerror', e => console.log('Seitenfehler', e.message));
await page.addInitScript(() => localStorage.setItem('nebelakten-zugang', JSON.stringify({ tipps: 'aus', ruhe: 'voll' })));
await page.addInitScript(() => localStorage.setItem('nebelakten-lang', 'de'));
await page.goto(origin + '/?training=aus&einstieg=training', { waitUntil: 'commit', timeout: 120000 });
await page.waitForFunction(() => window.__nebel?.ui.modal === 'title' && !window.__nebel.ui.booting, null, { timeout: 240000 });
await page.locator('#ui [data-act="new"]').evaluate(k => k.click());
await page.locator('#ui [data-act="grad_normal"]').evaluate(k => k.click());
await page.waitForFunction(() => !document.querySelector('.ladebild'), null, { timeout: 120000 });
await page.waitForFunction(() => window.__nebel.scene()?.player && window.__nebel.state.flags.has('training_nach'), null, { timeout: 120000 });
const karten = await page.evaluate(() => {
  const { state } = window.__nebel; const maps = state.content?.maps ?? window.__nebel.content?.maps;
  return Object.entries(maps ?? {}).map(([id, m]) => ({ id, city: m.city ?? null, w: m.width, h: m.height }));
});
writeFileSync(resolve(aus, 'karten.json'), JSON.stringify(karten, null, 1));
const liste = nur?.length ? karten.filter(k => nur.includes(k.id)) : karten.filter(k => (alle || [null, 'kettlegate', 'wexmoor', 'dunscar'].includes(k.city)) && !/^(ns_|treffen_)/.test(k.id));
const ergebnis = {};
for (const k of liste) {
  try {
    const daten = await page.evaluate(async (id) => {
      const { state, scene, ui } = window.__nebel; ui.close();
      state.flags.add('tour_trank'); state.flags.add('k2_arrived'); state.flags.add('k3_arrived');
      state.map = id; const welt0 = scene();
      await new Promise((res, rej) => { const t = setTimeout(() => rej(new Error('hängt')), 90000); welt0.events.once('create', () => { clearTimeout(t); res(); }); welt0.scene.restart(); });
      const w = scene(); w.roamers.graceUntil = Infinity; w.patrols.graceUntil = Infinity;
      await new Promise(r => setTimeout(r, 2500));
      const objs = [];
      const walk = (o, cx = 0, cy = 0) => {
        if (o.list) o.list.forEach(c => walk(c, cx + o.x, cy + o.y));
        if (!o.texture || !o.visible || o.alpha === 0) return;
        const key = o.texture.key; if (key === '__DEFAULT' || key === '__MISSING' || key === '__WHITE') return;
        objs.push([key, String(o.frame?.name ?? ''), Math.round(cx + o.x), Math.round(cy + o.y), +(o.scaleX ?? 1).toFixed(2), Math.round(o.displayWidth), Math.round(o.displayHeight), o.type]);
      };
      w.children.list.forEach(c => walk(c));
      const cam = w.cameras.main; const b = w.physics?.world?.bounds ?? cam.getBounds();
      return { objs, bw: b.width, bh: b.height };
    }, k.id);
    ergebnis[k.id] = daten;
    if (ohneBilder) { console.log('ok', k.id, daten.objs.length); continue; }
    // Übersicht: ganze Karte in Kacheln von 480x270 aufnehmen
    const kacheln = await page.evaluate(({ bw, bh }) => {
      const w = window.__nebel.scene(); const cam = w.cameras.main; cam.stopFollow();
      const out = []; for (let y = 0; y < bh; y += 270) for (let x = 0; x < bw; x += 480) out.push([x, y]); return out;
    }, daten);
    const teile = [];
    for (const [x, y] of kacheln.slice(0, 40)) {
      const [sx, sy] = await page.evaluate(([x, y]) => { const cam = window.__nebel.scene().cameras.main; cam.setScroll(x, y); cam.preRender(); return [Math.round(cam.scrollX), Math.round(cam.scrollY)]; }, [x, y]);
      await page.waitForTimeout(150);
      const url = await page.evaluate(() => new Promise(r => window.__nebel.game.renderer.snapshot(img => r(img.src))));
      teile.push([sx, sy, url]);
    }
    writeFileSync(resolve(aus, k.id + '.teile.json'), JSON.stringify({ bw: daten.bw, bh: daten.bh, teile }));
    console.log('ok', k.id, daten.objs.length);
  } catch (e) { console.log('FEHLER', k.id, e.message); }
}
writeFileSync(resolve(aus, 'objekte.json'), JSON.stringify(ergebnis));
await browser.close(); await server.close();
