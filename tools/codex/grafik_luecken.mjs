// KF: Gegner ohne eigene Grafik (Kampfblatt, Bestiar-Karte, Kartenfigur), je Stadt.
// Neu geschrieben von Claude (10.12.): nutzt dieselbe Auflösung wie das Spiel (CombatSceneBuehne.buildFoe / BestiarTitel.kampfBlatt)
// und die Fundorte aus Bestiar.beastPlaces. Die erste Codex-Fassung (PR #200) riet Pfade und Kapitel und zählte 616 „fehlende“ Kampfblätter.
// Aufruf: node tools/codex/grafik_luecken.mjs [--write]   (--write schreibt docs/qa/codex_KF.md)
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadContent } from '../../tests/helpers.js';
import { BATTLE_SHEETS, ENCOUNTER_SHEETS, ENEMY_BATTLE_SHEETS, GEGNER_VARIANTEN, OVERWORLD_SHEETS, bestiaryUrl, SPRITE_BASE } from '../../src/world/assets.js';
import { EIGENE_FIGUREN, EIGENE_BLAETTER } from '../../src/data/skriptSheets.js';
import { beastBase, beastPlaces } from '../../src/core/Bestiar.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const datei = (rel) => existsSync(root + 'public/sprites/' + rel);
const content = loadContent();
const encs = content.encounters;

const kampfBlatt = (id, enc) => [enc?.sheet, ENCOUNTER_SHEETS[id], ENEMY_BATTLE_SHEETS[enc?.sprite]].find((k) => k && BATTLE_SHEETS[k]) ?? null;
const umgefaerbt = (id, key) => !!GEGNER_VARIANTEN[key] && !EIGENE_BLAETTER.has(key) && !EIGENE_FIGUREN.has(id);
const bestiarDatei = (id) => String(bestiaryUrl(id) ?? '').replace(SPRITE_BASE, '').replace(/^\/?(Nebelakten\/)?sprites\//, '');

// Nur Grundgegner (Elite/Phasen gehören zum Grundgegner)
const basen = [...new Set(Object.keys(encs).map(beastBase))].filter((id) => encs[id]);
const zeilen = basen.map((id) => {
  const enc = encs[id];
  const key = kampfBlatt(id, enc);
  const pfad = key ? BATTLE_SHEETS[key][0] : null;
  const orte = beastPlaces(content, id);
  const stadt = orte.find((o) => o.city)?.city ?? (orte[0]?.name ? `(${orte[0].name})` : '(ohne Fundort)');
  const best = bestiarDatei(id);
  const ow = OVERWORLD_SHEETS[id] ?? OVERWORLD_SHEETS[enc?.sprite];
  return { id, name: enc.name ?? id, boss: !!(enc.boss || enc.chapter_boss || enc.is_boss), stadt, key, pfad,
    kampfDa: !!pfad && datei(pfad), umgefaerbt: key ? umgefaerbt(id, key) : false, quelle: key ? GEGNER_VARIANTEN[key] : null,
    bestiar: best, bestiarDa: !!best && datei(best), kartenfigur: ow ? ow[0] : null };
});
// Gleiches Kampfblatt bei verschiedenen Grundgegnern
const nutzer = new Map();
for (const z of zeilen) if (z.pfad) nutzer.set(z.pfad, [...(nutzer.get(z.pfad) ?? []), z.id]);
for (const z of zeilen) z.geteiltMit = z.pfad ? nutzer.get(z.pfad).filter((o) => o !== z.id) : [];
const bnutzer = new Map();
for (const z of zeilen) if (z.bestiarDa) bnutzer.set(z.bestiar, [...(bnutzer.get(z.bestiar) ?? []), z.id]);
for (const z of zeilen) z.bestiarGeteilt = z.bestiarDa ? bnutzer.get(z.bestiar).filter((o) => o !== z.id) : [];

const STAEDTE = ['kettlegate', 'wexmoor', 'dunscar', 'calderwick', 'briarholt', 'himmelsstadt', 'varrowmouth'];
const gruppen = [...STAEDTE, ...[...new Set(zeilen.map((z) => z.stadt))].filter((s) => !STAEDTE.includes(s)).sort()];
const L = [];
L.push('# KF – Gegner ohne eigene Grafik', '',
  'Erzeugt mit `node tools/codex/grafik_luecken.mjs --write` (Auflösung wie im Kampf: `enc.sheet` → `ENCOUNTER_SHEETS` → `ENEMY_BATTLE_SHEETS[enc.sprite]`, nur mit Eintrag in `BATTLE_SHEETS`; Fundorte aus `beastPlaces`). Je Grundgegner eine Zeile, Elite und Phasen zählen zum Grundgegner.', '',
  '## Übersicht', '', '| Stadt / Gruppe | Gegner | Kampfblatt fehlt | Kampfblatt geteilt | umgefärbt | Bestiar-Karte fehlt | Bestiar geteilt |', '|---|---:|---:|---:|---:|---:|---:|');
const n = (a, f) => a.filter(f).length;
for (const g of gruppen) {
  const a = zeilen.filter((z) => z.stadt === g); if (!a.length) continue;
  L.push(`| ${g} | ${a.length} | ${n(a, (z) => !z.kampfDa)} | ${n(a, (z) => z.geteiltMit.length)} | ${n(a, (z) => z.umgefaerbt)} | ${n(a, (z) => !z.bestiarDa)} | ${n(a, (z) => z.bestiarGeteilt.length)} |`);
}
L.push(`| **Gesamt** | ${zeilen.length} | ${n(zeilen, (z) => !z.kampfDa)} | ${n(zeilen, (z) => z.geteiltMit.length)} | ${n(zeilen, (z) => z.umgefaerbt)} | ${n(zeilen, (z) => !z.bestiarDa)} | ${n(zeilen, (z) => z.bestiarGeteilt.length)} |`, '');
L.push('„Umgefärbt“ = Kampfblatt ist eine Farbvariante eines anderen Gegners (`GEGNER_VARIANTEN`) und nicht neu gezeichnet. „Geteilt“ = dieselbe PNG-Datei bei mehreren Grundgegnern.', '');
L.push('## Befunde je Stadt (nur Gegner mit Lücke)', '');
for (const g of gruppen) {
  const a = zeilen.filter((z) => z.stadt === g && (!z.kampfDa || z.geteiltMit.length || z.umgefaerbt || !z.bestiarDa || z.bestiarGeteilt.length));
  if (!a.length) continue;
  L.push(`### ${g}`, '', '| ID | Name | Boss | Kampfblatt | Befund Kampf | Bestiar |', '|---|---|---|---|---|---|');
  for (const z of a) {
    const kampf = !z.pfad ? 'kein Blatt' : !z.kampfDa ? `Datei fehlt (${z.pfad})` : z.geteiltMit.length ? `geteilt mit ${z.geteiltMit.join(', ')}` : z.umgefaerbt ? `umgefärbt aus ${z.quelle}` : 'eigen';
    const best = !z.bestiarDa ? `fehlt (${z.bestiar})` : z.bestiarGeteilt.length ? `geteilt mit ${z.bestiarGeteilt.join(', ')}` : 'eigen';
    L.push(`| ${z.id} | ${z.name} | ${z.boss ? 'ja' : ''} | ${z.pfad ?? '—'} | ${kampf} | ${best} |`);
  }
  L.push('');
}
const text = L.join('\n') + '\n';
if (process.argv.includes('--write')) { writeFileSync(root + 'docs/qa/codex_KF.md', text); console.log('docs/qa/codex_KF.md geschrieben,', zeilen.length, 'Grundgegner'); }
else process.stdout.write(text);
