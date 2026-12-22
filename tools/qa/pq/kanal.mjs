// Wie hud.mjs die unveränderte Methode isolieren, hier ohne DOM oder Phaser.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const pfad = 'src/world/WorldSceneAufbau.js';

export function kanal({ quelle = readFileSync(pfad, 'utf8'), breite = 2, hoehe = 2, stufe = 'voll', takte = 4 } = {}) {
  const start = quelle.indexOf('  animateKanal() {');
  assert.ok(start >= 0);
  const ende = quelle.indexOf('\n  }', start);
  assert.ok(ende > start);
  const werte = { wasser: 7, steg: 8 };
  for (let i = 0; i < 4; i++) werte['kganim_welle_' + i] = 20 + i;
  let abfragen = 0;
  const index = new Proxy(werte, { get(obj, name) { abfragen++; return obj[name]; } });
  const bauen = new Function('TILE_INDEX', 'KG_TILE_ANIMS', 'fxStufe',
    'return ({' + quelle.slice(start, ende + 4) + '}).animateKanal');
  const animieren = bauen(index, { wasser: 'welle', steg: 'fehlt' }, () => stufe);
  const bild = [];
  let timer;
  animieren.call({
    textures: { exists: () => true },
    groundLayer: {
      forEachTile(fn) {
        for (let y = 0; y < hoehe; y++) for (let x = 0; x < breite; x++) fn({ x, y, index: 7 });
        fn({ x: breite, y: 1, index: 8 });
      },
      putTileAt(id, x, y, kollision) { bild.push([id, x, y, kollision]); },
    },
    time: { addEvent(event) { timer = event; } },
  });
  const vorher = abfragen;
  for (let i = 0; i < takte; i++) timer?.callback();
  return { timer, bild, abfragen: abfragen - vorher };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const basis = process.argv[2] || 'main';
  const optionen = { breite: 32, hoehe: 16, takte: 40 };
  const quelle = execFileSync('git', ['show', basis + ':' + pfad], { encoding: 'utf8' });
  const alt = kanal({ ...optionen, quelle }), neu = kanal(optionen);
  assert.deepEqual(neu.bild, alt.bild);
  console.log(JSON.stringify({ basis, ...optionen, gleicheAufrufe: neu.bild.length,
    indexAbfragenImTakt: [alt.abfragen, neu.abfragen] }));
}
