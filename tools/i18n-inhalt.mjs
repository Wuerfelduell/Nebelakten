// Prüft den gebauten Spielinhalt (window.__nebel.content) im Browser gegen das englische Wörterbuch: jeder Text, den
// window.__i18nLookup nicht findet, wird mit seinem Pfad gemeldet. Benannte Platzhalter ohne Vorlagen-Lücke ({pct}, {n} …)
// werden vorher durch eine Zahl ersetzt. Codex-Notizen (_info, einbau, mechanics …) erscheinen auch, sind aber nie sichtbar.
// Aufruf: npx vite --port 5179 & node tools/i18n-inhalt.mjs [http://localhost:5179/] [ausgabe.json]
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const url = process.argv.find((a) => a.startsWith('http')) ?? 'http://localhost:5179/';
const b = await chromium.launch(); const p = await b.newPage();
await p.goto(url); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('nebelakten-lang', 'en'); });
await p.goto(url); await p.waitForFunction(() => window.__nebel?.ui && !window.__nebel.ui.booting && window.__i18nLookup?.("Ich mache mich auf den Weg.") != null, null, { timeout: 180000, polling: 500 }); // Wörterbuch geladen (fester Takt war auf kaltem Dev-Server zu kurz)
const r = await p.evaluate(() => {
  const { content } = window.__nebel; const L = window.__i18nLookup;
  const SKIP = /^(id|ids|icon|sprite|sheet|map|maps|flag|flags|scene|url|img|type|tile|texture|music|sound|portrait|next|item|items_req|requires_flags|sets_flags|requires_items|dialogue|npc|zone|key|palette|color|colour|tint|art|frame|anim|pose|kind|target|circle|host|stat|effect|rows|legend|bg|ambience|mood|weather|speaker|from|to|gate|clue|clues|deduction|quest|encounter|enemy|enemies|path|pathway|cond|requires|requires_clues|sets|spawns|exits|music_track|tags|sfx)$/;
  const miss = new Map(); const seen = new WeakSet();
  const chk = (s, path) => {
    for (let piece of s.split(/<[^>]*>/)) {
      piece = piece.trim();
      if (!/[A-Za-zÄÖÜäöüß]{3,}/.test(piece) || /^[\w./#:{}-]+$/.test(piece) && !/^[A-ZÄÖÜ][a-zäöüß]+$/.test(piece)) continue;
      if (!/\s/.test(piece) && /[_]/.test(piece)) continue;
      const probe = piece.replace(/\{(?!(?:name|item|wunsch|eigenschaften|ort|text|zirkel|artefakt|beutestueck|lohn|erstattung|auftraggeber|tage|zaehler|nenner)\})[a-z_]+\}/g, '17');
      if (L(piece) == null && L(probe) == null && !miss.has(piece)) miss.set(piece, path);
    }
  };
  const rec = (v, path, k, d) => {
    if (d > 14) return;
    if (typeof v === 'string') { if (!SKIP.test(k)) chk(v, path); }
    else if (Array.isArray(v)) { if (seen.has(v)) return; seen.add(v); v.forEach((x, i) => rec(x, path + '[' + i + ']', k, d + 1)); }
    else if (v && typeof v === 'object') { if (seen.has(v)) return; seen.add(v); for (const kk in v) rec(v[kk], path + '.' + kk, kk, d + 1); }
  };
  for (const k of Object.keys(content)) if (k !== 'maps') rec(content[k], k, k, 0);
  for (const [mid, m] of Object.entries(content.maps)) for (const k of ['name', 'title', 'npcs', 'interactables', 'zones', 'signs', 'desc', 'examine']) if (m[k]) rec(m[k], 'maps.' + mid + '.' + k, k, 0);
  return [...miss].map(([s, path]) => ({ s, path }));
});
fs.writeFileSync(process.argv.find((a) => a.endsWith('.json')) ?? '/dev/stdout', JSON.stringify(r, null, 1));
await b.close();
