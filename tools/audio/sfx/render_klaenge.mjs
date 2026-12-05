// Rendert Notendaten-Klänge (nebel-musik-1, z. B. public/audio/musik/ds_klaenge_welt.json) offline zu Rohdaten,
// damit sie als normale Effekte (manifest-sfx6.json, Regler „Effekte“) laufen. Nutzt den Spiel-Synthesizer
// src/core/MusicSynth.js in Chromium (OfflineAudioContext); generate_sfx6.py ruft das auf und kodiert danach.
// Aufruf: node tools/audio/sfx/render_klaenge.mjs <ausgabeordner> <datei.json>:<id>[:<sekunden>] ...
//   Schleifen (loop: true) werden nahtlos gerendert: ein Durchlauf nach dem Einschwingen, auf <sekunden> gekachelt.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); // vorinstalliert, kein Paket im Projekt

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const [out, ...jobs] = process.argv.slice(2);
if (!out || !jobs.length) { console.error('Aufruf: render_klaenge.mjs <out> <datei>:<id>[:<sek>] …'); process.exit(2); }
fs.mkdirSync(out, { recursive: true });
const types = { '.js': 'text/javascript', '.json': 'application/json', '.html': 'text/html' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': types[path.extname(p)] ?? 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(`${base}/package.json`); // gleicher Ursprung für import()/fetch
try {
  for (const job of jobs) {
    const [file, id, sek] = job.split(':');
    const result = await page.evaluate(async ({ base, file, id, sek }) => {
      const { MusicSynth } = await import(`${base}/src/core/MusicSynth.js`);
      const bank = await (await fetch(`${base}/public/audio/musik/instrumente.json`)).json();
      const sammlung = await (await fetch(`${base}/public/audio/musik/${file}`)).json();
      const score = sammlung.stuecke?.[id] ?? sammlung;
      const SR = 44100;
      const probe = new MusicSynth({ instrumente: bank });
      const data = await probe.lade(score);
      const loop = !!score.loop;
      const tail = 3;
      const total = loop ? data.duration + data.loopDuration * 3 : data.duration + tail;
      const ctx = new OfflineAudioContext(1, Math.ceil(total * SR), SR);
      const synth = new MusicSynth({ context: ctx, destination: ctx.destination, instrumente: bank });
      synth.lautstaerke = 1;
      const d = await synth.lade(score);
      synth._ensure();
      const layer = synth._layer(d);
      layer.origin = 0; layer.gain.gain.value = score.lautstaerke ?? 0.7;
      synth._scheduleRange(layer, 0, total);
      const buf = await ctx.startRendering();
      let x = buf.getChannelData(0);
      if (loop) { // zweiter Wiederholungsdurchlauf: Hall des vorigen Durchlaufs klingt schon hinein, Naht passt
        const a = Math.round((d.duration + d.loopDuration) * SR), n = Math.round(d.loopDuration * SR);
        const one = x.slice(a, a + n);
        const want = Math.max(n, Math.round((Number(sek) || 0) * SR / n) * n);
        x = new Float32Array(want); for (let i = 0; i < want; i += n) x.set(one.subarray(0, Math.min(n, want - i)), i);
      } else { // Stille am Ende abschneiden (unter −60 dB), kurze Ausblendung
        let end = x.length; while (end > SR * 0.2 && Math.abs(x[end - 1]) < 1e-3) end--;
        x = x.slice(0, Math.min(x.length, end + Math.round(0.05 * SR)));
      }
      let s = ''; const bytes = new Uint8Array(x.buffer);
      for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      return { b64: btoa(s), loop, seconds: x.length / SR };
    }, { base, file, id, sek });
    fs.writeFileSync(path.join(out, `${id}.f32`), Buffer.from(result.b64, 'base64'));
    console.log(JSON.stringify({ id, loop: result.loop, seconds: +result.seconds.toFixed(3) }));
  }
} finally { await browser.close(); server.close(); }
