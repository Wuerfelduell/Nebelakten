// Liste der Startbilder für die Sammelpakete neu schreiben (tools/ladezeit/startbilder.json, siehe pakete.mjs).
// Startet den gebauten Stand ohne Pakete im Browser und nimmt jedes Bild, das Phaser bis zum Titelbild geladen hat.
//   npx vite build && node tools/ladezeit/startbilder.mjs
// Nach neuen Grafikpaketen ab und zu laufen lassen: Bilder, die nicht in der Liste stehen, laden sonst einzeln (langsamer, aber richtig).
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { writeFileSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(process.cwd() + '/');
const { chromium } = require('playwright');

const ROOT = join(process.cwd(), 'dist');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };
const server = createServer(async (req, res) => {
  const p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^[\\/]+/, '') || 'index.html';
  const f = join(ROOT, p);
  try { if (!(await stat(f)).isFile()) throw 0; } catch { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[extname(f)] ?? 'application/octet-stream' });
  res.end(await readFile(f));
}).listen(0);
const BASE = `http://localhost:${server.address().port}/`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
await page.goto(`${BASE}?sw=aus&pakete=aus`, { waitUntil: 'commit' });
await page.waitForFunction(() => window.__nebel?.ui && !window.__nebel.ui.booting, null, { timeout: 300000, polling: 200 });
const pfade = await page.evaluate((basis) => {
  const out = [];
  for (const tex of Object.values(window.__nebel.game.textures.list)) {
    for (const s of tex.source ?? []) {
      const src = s.image instanceof HTMLImageElement ? s.image.src : null;
      if (src?.startsWith(basis)) out.push(decodeURIComponent(src.slice(basis.length).split(/[?#]/)[0]));
    }
  }
  return out;
}, BASE);
await browser.close();
server.close();
const liste = [...new Set(pfade.filter((p) => /^sprites\/.+\.png$/.test(p) && !p.startsWith('sprites/battle/')))].sort();
writeFileSync('tools/ladezeit/startbilder.json', `${JSON.stringify({ hinweis: 'Erzeugt von tools/ladezeit/startbilder.mjs: Bilder, die Phaser bis zum Titelbild lädt. Der Bau packt sie in Sammelpakete (pakete.mjs).', dateien: liste }, null, 0).replace(/","/g, '",\n"')}\n`);
console.log(`${liste.length} Startbilder → tools/ladezeit/startbilder.json`);
