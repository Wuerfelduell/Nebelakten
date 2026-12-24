// Reine Verwaltungskosten des Nachladens, ohne Netzwerk und Bilddekodierung.
// node tools/qa/pq/nachladen.mjs <Basis-Commit> [Anzahl Bilder]
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const pfad = 'src/world/Nachladen.js';
const n = Number(process.argv[3] || 600);
const basis = process.argv[2] || 'main';
const quellen = [execFileSync('git', ['show', basis + ':' + pfad]), readFileSync(pfad)];
globalThis.window = {};
globalThis.Image = class {
  set src(wert) { queueMicrotask(() => this.onload()); }
};
const ergebnis = [[], []];
for (let r = 0; r < 11; r++) {
  for (const i of r % 2 ? [1, 0] : [0, 1]) {
    const mod = await import('data:text/javascript;base64,' + quellen[i].toString('base64') + '#' + r + '-' + i);
    const da = new Set();
    let abfragen = 0;
    const game = { textures: {
      exists(key) { abfragen++; return da.has(key); },
      addImage(key) { da.add(key); },
    } };
    for (let k = 0; k < n; k++) mod.vormerken('bild' + k, k + '.png');
    const t = performance.now();
    mod.startHintergrund(game);
    await new Promise(resolve => setImmediate(resolve));
    const ms = +(performance.now() - t).toFixed(3);
    assert.equal(da.size, n);
    ergebnis[i].push({ ms, abfragen });
    assert.ok(mod.komplett());
  }
}
console.log(JSON.stringify({ basis, n, reihen: ergebnis.map(werte => ({
  werte, median: werte.map(w => w.ms).sort((a, b) => a - b)[5],
})) }));
