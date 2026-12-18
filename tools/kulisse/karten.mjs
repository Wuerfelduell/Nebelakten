// Kulissen-Logik prüfen: jede Karte einmal komplett als Bild (ohne Licht, ohne Spieltext), Tag, klar.
// node tools/kulisse/karten.mjs [--nur id1,id2] [--ziel ordner]  (vorher npm run build)
import { chromium } from 'playwright';
import { preview } from 'vite';
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { spielStarten } from '../trailer/start.mjs';

const { values } = parseArgs({ options: { nur: { type: 'string' }, ziel: { type: 'string', default: 'kulisse-bilder' }, flags: { type: 'string' } } });
const ziel = resolve(values.ziel);
await mkdir(ziel, { recursive: true });
const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
const origin = 'http://127.0.0.1:' + server.httpServer.address().port;
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 960, height: 540 }, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  page.setDefaultTimeout(120000);
  const nebel = await spielStarten(page, origin, 'de');
  // Kein Kampf darf das Kartenbild verdecken (Streifen, Kartengegner, ausstehende Kämpfe).
  await nebel.evaluate(({ scene }) => { Object.getPrototypeOf(scene()).startCombat = () => {}; });
  const ids = values.nur ? values.nur.split(',') : await nebel.evaluate(({ content }) => Object.keys(content.maps));
  console.log(ids.length, 'Karten');
  for (const id of ids) {
    try {
      const info = await nebel.evaluate(async ({ state, scene, ui, content, game }, d) => {
        ui.close();
        state.pendingCombat = null;
        state.flags.add('tour_trank'); state.flags.add('k2_arrived'); state.flags.add('k3_arrived');
        for (const f of d.flags) state.flags.add(f);
        const m = content.maps[d.id];
        state.map = d.id;
        const sp = m.spawn ?? m.start ?? [Math.floor(m.rows[0].length / 2), Math.floor(m.rows.length / 2)];
        state.position = [sp[0] * 16 + 8, sp[1] * 16 + 15];
        state.playTime = 300; state.syncClock?.();
        const welt = scene();
        await new Promise((res, rej) => {
          const t = setTimeout(() => rej(new Error('hängt')), 60000);
          welt.events.once('create', () => { welt.roamers && (welt.roamers.graceUntil = Infinity); welt.patrols && (welt.patrols.graceUntil = Infinity); clearTimeout(t); res(); });
          welt.scene.restart();
        });
        const w = m.rows[0].length * 16, h = m.rows.length * 16;
        game.scale.resize(w, h);
        const cam = welt.cameras.main;
        cam.setSize(w, h); cam.setZoom(1); cam.stopFollow(); cam.setScroll(0, 0);
        welt.children.list.forEach(o => { if ((o.depth ?? 0) >= 2000) o.setVisible?.(false); });
        // Licht aus: die Dunkelheit verdeckt sonst halbe Räume, Lichtkegel färben Wände.
        if (welt.lighting) { welt.lighting.update = () => {}; welt.lighting.darkness.setVisible(false); welt.lighting.lights.forEach(l => l.glow?.setVisible(false)); }
        return { w, h, map: welt.mapDef?.id };
      }, { id, flags: values.flags ? values.flags.split(',') : [] });
      await page.waitForTimeout(400);
      const png = await nebel.evaluate(({ game }) => new Promise(r => game.renderer.snapshot(img => r(img.src))));
      await writeFile(join(ziel, id + '.png'), Buffer.from(png.split(',')[1], 'base64'));
      console.log('ok', id, info.w + 'x' + info.h, info.map);
    } catch (e) { console.log('FEHLER', id, e.message); }
  }
} finally { await browser.close(); await server.close(); }
