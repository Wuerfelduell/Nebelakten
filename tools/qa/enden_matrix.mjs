// PP. --schnell prüft alle Pfade ohne Rohdaten, --lesen N [--en] zeigt die
// vollständige Lesefassung inkl. der im Repository nur einmal abgelegten Blöcke.
import { mkdirSync, writeFileSync } from 'node:fs';
import { loadContent } from '../../tests/helpers.js';
import { katalog, planen, abdeckung } from './enden_matrix/plan.mjs';
import { lauf, quellen } from './enden_matrix/lauf.mjs';
import { woerterbuch } from './enden_matrix/beobachtung.mjs';

const schnell = process.argv.includes('--schnell');
const lesen = process.argv.indexOf('--lesen');
const nr = lesen < 0 ? null : Number(process.argv[lesen + 1]);
const dir = new URL('../../docs/qa/codex_PP/', import.meta.url);
const c = loadContent(), f = katalog(c), index = quellen(c), sprache = woerterbuch();
const fehler = new Map(), runs = [], dateien = new Map(), bloecke = new Map();
function melde(m, id) {
  if (!fehler.has(m)) fehler.set(m, []);
  fehler.get(m).push(id);
}

// Identische, aufeinanderfolgende Stadtansichten teilen. Keine Sortierung,
// keine Vermischung von Varianten. Der Schlüssel ist der komplette Wortlaut.
function kompakt(zeilen) {
  const aus = [], stadt = [];
  function abschliessen() {
    if (!stadt.length) return;
    const block = stadt.join('\n\n');
    if (block.length < 300) aus.push(block);
    else {
      if (!bloecke.has(block)) bloecke.set(block, bloecke.size + 1);
      const n = bloecke.get(block);
      aus.push('[Figuren und Stimmen ' + n + '](stadt.md#s' + n + ')');
    }
    stadt.length = 0;
  }
  for (const z of zeilen) {
    if (/^(Gerede |Wirt |Gespräch |Karte (?!K3 ))/.test(z)) stadt.push(z);
    else { abschliessen(); aus.push(z); }
  }
  abschliessen();
  return aus;
}

for (const plan of planen(f)) {
  if (nr !== null && plan.nr !== nr) continue;
  const { notizen, ...r } = lauf(c, plan, index, sprache, process.argv.includes('--en'), schnell);
  for (const m of r.fehler) melde(m, plan.nr);
  runs.push(r);
  if (!schnell) {
    const kopf = '# ' + r.nr + ' · ' + (r.koop ? 'Koop' : 'Solo') + ' · ' + Object.values(r.enden).join(' → ');
    if (nr !== null) console.log([kopf, ...notizen].join('\n\n'));
    else dateien.set('pfad_' + r.nr + '.md', [kopf, ...kompakt(notizen)].join('\n\n') + '\n');
  }
}
if (!runs.length) throw new Error('Unbekannte Pfadnummer');
if (nr === null) {
  const deckung = abdeckung(f, runs, melde);
  if (!schnell) {
    dateien.set('matrix.json', JSON.stringify({ faelle: f, deckung, runs }, null, 2) + '\n');
    dateien.set('stadt.md', [...bloecke].map(([t, n]) => '## S' + n + '\n\n' + t).join('\n\n') + '\n');
    const bytes = [...dateien.values()].reduce((sum, t) => sum + Buffer.byteLength(t), 0);
    console.log(bytes + ' Byte, ' + sprache.texte.size + ' unterschiedliche Texte');
    if (bytes > 5_000_000) melde('Rohdaten über 5 MB', 'alle');
    else {
      mkdirSync(dir, { recursive: true });
      for (const [file, t] of dateien) writeFileSync(new URL(file, dir), t);
    }
  }
}
for (const [m, ids] of fehler) console.error(m, '· Pfad', ids.join(','));
if (nr === null) console.log(runs.length + ' Pfade · ' + fehler.size + ' harte Fehler');
if (fehler.size) process.exitCode = 1;
