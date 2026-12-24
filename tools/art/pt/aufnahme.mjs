// node --import ./tools/art/pt/aufnahme.mjs tools/kulisse/karten.mjs --nur ... --ziel /tmp/pt/alt
// Liest die Szene unmittelbar nach der Wartezeit der Kulissenaufnahme aus.
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { spuren } from './spuren.mjs';
const sonde = process.argv[1].endsWith('/sonde.mjs');
const flag = sonde ? '--aus' : '--ziel';
const dir = process.argv.includes(flag) ? process.argv[process.argv.indexOf(flag) + 1] : 'look-sonde';
mkdirSync(dir, { recursive: true });
const launch = chromium.launch.bind(chromium);
chromium.launch = async (options) => {
  const b = await launch(options),
    context = b.newContext.bind(b);
  b.newContext = async (opts) => {
    const c = await context(opts);
    await c.addInitScript(spuren);
    c.on('page', (page) => {
      async function lesen() {
        const { id, rows } = await page.evaluate(async () => {
          const { scene, state } = window.__nebel;
          window.gc?.();
          if (!window.ptPfade) {
            const pk = await window.__paketeFrueh;
            window.ptPfade = new Map();
            if (pk?.daten)
              await Promise.all(
                pk.daten.map(async (d, i) => {
                  (await d).forEach((b, j) => window.ptPfade.set(b, '/' + pk.pakete[i].bilder[j]));
                }),
              );
          }
          const w = scene(),
            rows = [];
          function visit(o) {
            if (!o.visible || o.alpha === 0) return;
            o.list?.forEach(visit);
            if (!o.texture || !o.frame || o.texture.key.startsWith('__')) return;
            const f = o.frame,
              a = o.getBounds?.();
            rows.push({
              key: o.texture.key,
              frame: String(f.name),
              ...window.ptQuelle(f.source?.image, [f.cutX, f.cutY, f.cutWidth, f.cutHeight]),
              x: Math.round(a?.x ?? o.x),
              y: Math.round(a?.y ?? o.y),
              w: Math.round(a?.width ?? o.displayWidth),
              h: Math.round(a?.height ?? o.displayHeight),
              ox: o.originX,
              oy: o.originY,
              type: o.type,
            });
          }
          w.children.list.forEach(visit);
          const tiles = w.textures.get('tiles').getSourceImage();
          const seen = new Map();
          w.groundLayer.forEachTile((t) => {
            if (!seen.has(t.index))
              seen.set(
                t.index,
                window.ptQuelle(tiles, [(t.index % 64) * 16, Math.floor(t.index / 64) * 16, 16, 16]),
              );
            const r = seen.get(t.index);
            if (r.file.startsWith('/sprites/facades/'))
              rows.push({
                key: 'tiles',
                frame: String(t.index),
                ...r,
                x: t.pixelX,
                y: t.pixelY,
                w: 16,
                h: 16,
                ox: 0,
                oy: 0,
                type: 'Fassade',
              });
          });
          return { id: state.map, rows };
        });
        writeFileSync(join(dir, id + (sonde ? '.frames.json' : '.json')), JSON.stringify(rows));
      }

      // Nur lesen, nachdem das jeweilige Originalwerkzeug seine Szene aufgebaut hat.
      if (sonde) {
        const evaluate = page.evaluate.bind(page);
        page.evaluate = async (...args) => {
          const result = await evaluate(...args);
          if (result?.objs && result.bw && result.bh) await lesen();
          return result;
        };
      } else {
        const wait = page.waitForTimeout.bind(page);
        page.waitForTimeout = async (ms) => {
          await wait(ms);
          if (ms === 400) await lesen();
        };
      }
    });
    return c;
  };
  return b;
};
