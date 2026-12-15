// Dialog-Überlaufprüfung (Seb 15.12.2026): rendert JEDEN Gesprächsknoten mit ALLEN Antworten (Bedingungen aus) und
// meldet Fenster, die aus dem Bild ragen. Aufruf nach `npx vite build && npx vite preview --port 4173`:
//   W=1280 H=720 L=de|en [GROSS=sehrgross] OUT=ergebnis.json node tools/dialog/ueberlauf.mjs
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const require = createRequire(process.cwd() + '/');
const { chromium } = require('playwright');
const [W, H, lang, out, gross] = [Number(process.env.W ?? 1280), Number(process.env.H ?? 720), process.env.L ?? 'de', process.env.OUT ?? '/tmp/scan.json', process.env.GROSS];
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: W, height: H }, locale: lang === 'en' ? 'en-US' : 'de-DE' });
await ctx.addInitScript(([l, g]) => { localStorage.setItem('nebelakten-lang', l); if (g) localStorage.setItem('nebelakten-zugang', JSON.stringify({ text: g })); }, [lang, gross]);
const page = await ctx.newPage();
page.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 150)));
await page.goto('http://localhost:4173/?sw=aus', { waitUntil: 'commit' });
await page.waitForFunction(() => window.__nebel?.ui && !window.__nebel.ui.booting && window.__nebel.ui.modal === 'title', null, { timeout: 180000, polling: 500 });
await page.evaluate(() => { const n = window.__nebel; n.ui.close(); n.ui.onNewGame(1, {}); });
await page.waitForFunction(() => { const s = window.__nebel.scene(); return s?.sys.isActive() && s.player && !s.leaving; }, null, { timeout: 120000, polling: 500 }).catch(() => {});
await page.waitForTimeout(1500);
await page.evaluate(() => { const n = window.__nebel; n.ui.close(); });
const res = await page.evaluate(async () => {
  const n = window.__nebel, s = n.state, ui = n.ui;
  // Seiteneffekte stilllegen
  s.applyEffects = () => {}; s.visitNode = () => {}; s.meets = () => true; ui.sfx = () => {}; s.greeting = () => '';
  if (ui.scene) { ui.scene.playRiskFx = () => {}; ui.scene.playInspect = () => {}; }
  s.hostileAfterFight = () => {};
  const frame = document.getElementById('frame').getBoundingClientRect();
  const npcsByDlg = {};
  for (const [id, np] of Object.entries(s.content.npcs ?? {})) if (np.dialogue) (npcsByDlg[np.dialogue] ??= []).push({ ...np, id });
  const out = [];
  for (const [dlg, tree] of Object.entries(s.content.dialogues)) {
    const npc = npcsByDlg[dlg]?.[0] ?? { name: dlg, dialogue: dlg };
    for (const nodeId of Object.keys(tree.nodes ?? {})) {
      try {
        ui.dialogue = { npc, tree, onClose: () => {}, greeted: true };
        ui.showNode(nodeId);
        await new Promise((r) => requestAnimationFrame(r));
        const p = document.querySelector('#ui .panel.dialogue');
        if (!p) continue;
        const r = p.getBoundingClientRect();
        const over = Math.round(Math.max(frame.top - r.top, r.bottom - frame.bottom));
        let wide = 0; p.querySelectorAll('button, .text').forEach((b) => { if (b.scrollWidth > b.clientWidth + 2) wide++; });
        const nch = p.querySelectorAll('.choices li').length;
        if (over > 0 || wide) out.push({ dlg, nodeId, over, wide, nch, h: Math.round(r.height), frameH: Math.round(frame.height) });
      } catch (e) { /* Knoten braucht Zustand */ }
    }
  }
  ui.close();
  return out;
});
writeFileSync(out, JSON.stringify(res, null, 1));
console.log(W, H, lang, gross ?? '', 'Überläufe:', res.length);
await browser.close();
