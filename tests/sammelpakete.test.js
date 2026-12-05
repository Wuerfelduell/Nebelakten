// Sammelpakete der Startbilder (tools/ladezeit/pakete.mjs, core/Sammelpakete.js): byte-gleiche Bilder, nichts geht verloren
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { bauePakete, leseListe } from '../tools/ladezeit/pakete.mjs';
import { pfadVon, paketBild, paketeStart, paketeInfo } from '../src/core/Sammelpakete.js';

test('Pakete enthalten jedes Bild byte-genau, fehlende Dateien bleiben draußen', () => {
  const dir = mkdtempSync(join(tmpdir(), 'pakete-'));
  try {
    mkdirSync(join(dir, 'sprites/a'), { recursive: true });
    const liste = [];
    const inhalt = new Map();
    for (let i = 0; i < 23; i++) {
      const p = `sprites/a/bild_${i}.png`;
      const buf = Buffer.from(Array.from({ length: 50 + i * 37 }, (_, k) => (k * 31 + i) & 255));
      writeFileSync(join(dir, p), buf);
      liste.push(p);
      inhalt.set(p, buf);
    }
    liste.splice(5, 0, 'sprites/a/gibt_es_nicht.png');
    const json = bauePakete(dir, join(dir, 'pakete'), liste, { anzahl: 4 });
    assert.equal(json.pakete.length, 4);
    const gesehen = [];
    for (const paket of json.pakete) {
      const daten = JSON.parse(readFileSync(join(dir, 'pakete', paket.datei), 'utf8'));
      assert.equal(daten.length, paket.bilder.length);
      paket.bilder.forEach((p, i) => {
        assert.deepEqual(Buffer.from(daten[i], 'base64'), inhalt.get(p), p);
        gesehen.push(p);
      });
      assert.match(paket.datei, /^bilder-\d+-[0-9a-f]{10}\.json$/);
    }
    assert.deepEqual(gesehen, liste.filter((p) => inhalt.has(p)), 'alle vorhandenen Bilder in Listen-Reihenfolge, jedes genau einmal');
    assert.ok(existsSync(join(dir, 'pakete', 'pakete.json')));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('Startbilder-Liste: nur Bilder unter sprites/, keine Kampfbilder (die lädt world/Nachladen.js im Hintergrund)', () => {
  const liste = leseListe('tools/ladezeit/startbilder.json');
  assert.ok(liste.length > 500, 'Liste mit tools/ladezeit/startbilder.mjs neu schreiben');
  assert.ok(liste.every((p) => /^sprites\/.+\.png$/.test(p) && !p.startsWith('sprites/battle/')));
  const da = liste.filter((p) => existsSync(join('public', p))).length;
  assert.ok(da / liste.length > 0.8, `nur ${da} von ${liste.length} Startbildern gibt es noch: tools/ladezeit/startbilder.mjs neu laufen lassen`);
});

test('Pfade wie im Paket, ohne Browser bleibt alles beim Einzelladen', () => {
  assert.equal(pfadVon('./sprites/characters/x.png'), 'sprites/characters/x.png');
  assert.equal(pfadVon('sprites/ui/a b.png?r=1'), 'sprites/ui/a b.png');
  assert.equal(pfadVon('/sprites/fx/y.png'), 'sprites/fx/y.png');
  assert.equal(pfadVon('data:image/png;base64,AAAA'), null);
  paketeStart();
  assert.equal(paketeInfo().zustand, 'aus');
  assert.equal(paketBild('./sprites/characters/x.png'), null);
});
