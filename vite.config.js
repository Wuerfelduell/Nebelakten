import { defineConfig } from 'vite';
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { bauePakete, leseListe } from './tools/ladezeit/pakete.mjs';

// Service Worker (tools/sw/sw-vorlage.js): nach dem Bauen jede Datei in dist/ mit ihrem Inhalts-Hash auflisten
// (dist/sw-dateien.json) und dist/sw.js mit der Version dieser Liste schreiben. Ändert sich nichts, bleibt sw.js gleich.
function serviceWorker() {
  let outDir = 'dist';
  return {
    name: 'nebel-service-worker',
    apply: 'build',
    configResolved(c) { outDir = c.build.outDir; },
    closeBundle() {
      const ohne = new Set(['sw.js', 'sw-dateien.json', 'index.html']);
      const dateien = {};
      const walk = (dir) => {
        for (const name of readdirSync(dir).sort()) {
          const f = join(dir, name);
          if (statSync(f).isDirectory()) { walk(f); continue; }
          const rel = relative(outDir, f).split(sep).join('/');
          if (ohne.has(rel)) continue;
          dateien[rel] = createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, 12);
        }
      };
      walk(outDir);
      const json = JSON.stringify(dateien);
      const version = createHash('sha256').update(json).digest('hex').slice(0, 12);
      writeFileSync(join(outDir, 'sw-dateien.json'), json);
      writeFileSync(join(outDir, 'sw.js'), readFileSync('tools/sw/sw-vorlage.js', 'utf8').replace('__VERSION__', version));
      // die Seite kennt ihren Stand: passt der laufende Service Worker nicht dazu, holt sie erst den neuen (swBereit)
      const html = join(outDir, 'index.html');
      writeFileSync(html, readFileSync(html, 'utf8').replace('</head>', `  <meta name="sw-version" content="${version}">\n</head>`));
    },
  };
}

// Sammelpakete (tools/ladezeit/pakete.mjs): die Startbilder byte-genau in wenige Dateien, das Spiel holt sie in
// core/Sammelpakete.js und gibt sie Phaser als data:-Adresse. Die Seite fordert pakete.json und die Pakete schon vor dem
// Spielskript an (window.__paketeFrueh), damit Netz und Rechnen sich überlappen. Notbremse: ?pakete=aus
function sammelpakete() {
  let outDir = 'dist';
  return {
    name: 'nebel-sammelpakete',
    apply: 'build',
    configResolved(c) { outDir = c.build.outDir; },
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const js = `try{if(new URLSearchParams(location.search).get('pakete')!=='aus'&&window.fetch){var B='./pakete/';window.__paketeFrueh=fetch(B+'pakete.json').then(function(r){return r.ok?r.json():null}).then(function(j){if(j&&j.pakete)j.daten=j.pakete.map(function(p){var daten=fetch(B+p.datei,{priority:'low'}).then(function(r){if(!r.ok)throw new Error(p.datei+': '+r.status);return r.json()});daten.catch(function(){});return daten});return j}).catch(function(){return null})}}catch(e){}`;
        return html.replace('</head>', `  <script>${js}</script>\n</head>`);
      },
    },
    // vor serviceWorker(): die Pakete sollen in dessen Dateiliste stehen
    closeBundle() {
      const { pakete } = bauePakete(outDir, join(outDir, 'pakete'), leseListe('tools/ladezeit/startbilder.json'));
      const bilder = pakete.reduce((n, p) => n + p.bilder.length, 0);
      const mb = (pakete.reduce((n, p) => n + p.bytes, 0) / 1e6).toFixed(1);
      console.log(`Sammelpakete: ${bilder} Bilder in ${pakete.length} Paketen (${mb} MB)`);
    },
  };
}

// Englisch Spielende: das Wörterbuch (eigener Baustein, core/I18n.js) gleich mit der Seite anfordern statt erst nach dem Spielskript
function woerterbuchVorab() {
  return {
    name: 'nebel-woerterbuch-vorab',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const datei = Object.keys(ctx.bundle ?? {}).find((n) => /(^|\/)woerterbuch-[^/]*\.js$/.test(n));
        if (!datei) return html;
        const js = `try{if(localStorage.getItem('nebelakten-lang')==='en'){var l=document.createElement('link');l.rel='modulepreload';l.href='./${datei}';document.head.appendChild(l)}}catch(e){}`;
        return html.replace('</head>', `  <script>${js}</script>\n</head>`);
      },
    },
  };
}

// Nach beiden Vorab-Plugins: nur die tatsächlichen Inline-Skripte der gebauten HTML-Datei freigeben.
function skriptHashes() {
  return {
    name: 'nebel-csp',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const hashes = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(([, js]) =>
          "'sha256-" + createHash('sha256').update(js.replace(/\r\n?/g, '\n')).digest('base64') + "'");
        return html.replace("script-src 'self';", `script-src 'self' ${hashes.join(' ')};`);
      },
    },
  };
}

// Spielinhalt vorab bauen (src/core/InhaltVorab.js): buildContent() läuft einmal hier in Node statt bei jedem Start im
// Browser (Handy 4×: ~3,5 s Hauptthread). src/data/index.js wird im Bau durch JSON.parse des fertigen Inhalts ersetzt.
// INHALT_VORAB=aus baut wie früher (zum Vergleichen).
function inhaltVorab() {
  let packung = null;
  const ziel = join(process.cwd(), 'src', 'data', 'index.js');
  return {
    name: 'inhalt-vorab',
    apply: (_config, { command }) => command === 'build' && process.env.INHALT_VORAB !== 'aus',
    async buildStart() {
      const { createServer } = await import('vite');
      const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'error', appType: 'custom',
        server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] } });
      try {
        const { content } = await server.ssrLoadModule('/src/data/index.js');
        const { inhaltPacken } = await server.ssrLoadModule('/src/core/InhaltVorab.js');
        packung = inhaltPacken(content);
      } finally { await server.close(); }
      console.log(`Inhalt vorab: ${(packung.json.length / 1e6).toFixed(1)} MB JSON, ${packung.korrekturen.length} Korrekturen`);
    },
    load(id) {
      if (!packung || id.split('?')[0] !== ziel) return null;
      return `import { inhaltEntpacken } from '../core/InhaltVorab.js';\n`
        + `export const content = inhaltEntpacken(JSON.parse(${JSON.stringify(packung.json)}), ${JSON.stringify(packung.korrekturen)});\n`;
    },
  };
}

// Stand im Titelbild: Commit und Bauzeit, damit man sieht, ob die Seite aktuell ist
const sha = (() => { try { return execSync('git rev-parse --short HEAD').toString().trim(); } catch { return 'dev'; } })();
const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ');

// base './' sorgt dafür, dass der Build auch unter einem Unterpfad
// (z. B. GitHub Pages: https://<user>.github.io/<repo>/) funktioniert.
export default defineConfig({
  base: './',
  plugins: [inhaltVorab(), woerterbuchVorab(), sammelpakete(), skriptHashes(), serviceWorker()],
  define: { __BUILD__: JSON.stringify(`${sha} · ${stamp} UTC`) },
  server: { host: true, port: 5173 },
  // Phaser als eigener Baustein: ändert sich das Spiel, bleibt er im Speicher des Browsers (Service Worker) gültig
  build: { outDir: 'dist', assetsInlineLimit: 0, chunkSizeWarningLimit: 2000, rollupOptions: { output: { manualChunks: { phaser: ['phaser'] } } } },
});
