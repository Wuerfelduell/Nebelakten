// Erzeugt Spielstand-Fixtures mit dem Code eines (älteren) Commits für tests/fixtures/alte_spielstaende.
//
//   git worktree add /tmp/alt <commit> && ln -s "$PWD/node_modules" /tmp/alt/node_modules
//   node tools/spielstaende/fixture.mjs /tmp/alt <datum> > tests/fixtures/alte_spielstaende/<datum>_<commit>.json
//
// Grundlage sind die Stände der ältesten vorhandenen Fixture-Version (12.11. bis 29.11. früh): Sie werden mit dem Code des
// Commits geladen (dessen Lade-Umbauten laufen also), dann werden die Funktionen benutzt, die es dort schon gibt
// (Schwierigkeit, Kartenmarkierungen, Spielernamen, Erfolge, Statistik …), und gespeichert. Dazu kommen Bot-Durchläufe
// (Kapitel 4–6 allein und zu zweit, Varrowmouth bis zu einem Ende). Jede neue Funktion fehlt so in den älteren Ständen.
import { readFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { execSync } from 'node:child_process';

const root = resolve(process.argv[2] ?? '.');
const datum = process.argv[3] ?? new Date().toISOString().slice(0, 10);
const imp = (p) => import(pathToFileURL(resolve(root, p)).href);

const { GameState } = await imp('src/core/GameState.js');
const { loadContent } = await imp('tests/helpers.js');
const content = loadContent();
const BASIS = new URL('../../tests/fixtures/alte_spielstaende/', import.meta.url);
const basisDatei = readdirSync(BASIS).filter((f) => f.endsWith('.json')).sort().find((f) => f.startsWith('2026-11-29_226d007d'));
const basis = JSON.parse(readFileSync(new URL(basisDatei, BASIS), 'utf8')).staende;

const GRADE = ['normal', 'schwer', 'leicht', 'albtraum'];
/** Funktionen benutzen, die es in diesem Commit gibt (alles optional). */
function benutzen(s, i) {
  s.setGrad?.(GRADE[i % GRADE.length]);
  s.setPlayerName?.(1, 'Seb');
  if (s.hasP2?.()) { s.setPlayerName?.(2, 'Kollege'); s.setP2Look?.('p2b'); }
  const city = s.content.maps[s.map]?.city;
  if (city && s.setzeKartenNotiz) {
    s.setzeKartenNotiz(city, { x: 120 + i * 7, y: 80, sym: 'stern', text: 'Treffpunkt' });
    s.setzeKartenNotiz(city, { x: 40, y: 200 + i, sym: 'gefahr', text: '' });
  }
  if (Number.isFinite(s.playTime)) s.playTime += 300 + i * 60;
  s.checkErfolge?.({ silent: true });
  s.checkStatistik?.();
  if (s.statKampf) { s.statKampf(1, 'won'); s.statKampf(1, 'won'); s.statKampf(1, 'fled'); }
  if (s.addItem && content.items.verband) s.addItem('verband', 2);
  if (s.hasP2?.()) s.withPlayer(2, () => s.addItem?.('verband', 1), { quiet: true });
}

const staende = {};
let i = 0;
for (const [name, data] of Object.entries(basis)) {
  const s = new GameState(content);
  if (!s.load(structuredClone(data))) throw new Error(`lädt nicht: ${name}`);
  benutzen(s, i++);
  staende[name] = JSON.parse(JSON.stringify(s.serialize(data.position ?? { x: 200, y: 200 })));
}

// Bot-Durchläufe mit dem Code des Commits
const bot = async (name, file, opts, pick = (r) => r.state ?? r.s) => {
  try {
    const m = await imp(file);
    const r = m.durchspiel(opts);
    const s = pick(r) ?? opts.start;
    if (!s?.serialize) return;
    benutzen(s, i++);
    staende[name] = JSON.parse(JSON.stringify(s.serialize({ x: 320, y: 240 })));
  } catch (e) { console.error(`Bot ${name}:`, e.message); }
};
/** Wie in tests/alte_spielstaende.test.js: Waffe, Heilmittel und (optional) Sequenz, damit die Bots durchkommen. */
function ruesten(s, waffe, seq) {
  const arm = () => {
    if (!s.itemCount(waffe)) s.addItem(waffe);
    s.equip(waffe); s.addItem('verband', 8); s.addItem('tonikum', 8);
    if (seq && s.pathway) s.pathway.seq = seq;
    s.updateMaxHp(); s.hp = s.maxHp; s.composure = s.maxComposure();
  };
  arm();
  if (s.hasP2()) s.withPlayer(2, arm, { quiet: true });
  return s;
}
const geladen = (name, waffe, seq) => { const s = new GameState(content); s.load(structuredClone(basis[name])); return ruesten(s, waffe, seq); };
await bot('k4_bot_koop_bis_k4', 'tools/k456/durchspiel.mjs', { start: geladen('k4_calderwick_koop', 'vi_waffe_bleihammer'), koop: true, bis: 'kapitel4_done' }, () => null);
await bot('k6_bot_solo', 'tools/k456/durchspiel.mjs', { start: geladen('k5_briarholt_bot', 'vi_waffe_bleihammer') }, () => null);
await bot('k7_bot_ende', 'tools/vm/durchspiel.mjs', { start: geladen('k7_varrowmouth', 'cwz_gleishammer', 2) }, () => null);

let commit = '';
try { commit = execSync('git rev-parse --short=8 HEAD', { cwd: root }).toString().trim(); } catch { /* egal */ }
process.stdout.write(`${JSON.stringify({ commit, datum, staende })}\n`);
