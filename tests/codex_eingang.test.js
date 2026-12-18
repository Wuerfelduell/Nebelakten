// Codex-Eingang (Seb 08.12.): jede Datei in src/data/codex/ muss gültig sein, darf nichts Vorhandenes still überschreiben
// und nur Bilder nennen, die es gibt. Format: docs/codex/EINGANG.md
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, existsSync, readFileSync } from 'node:fs';
import { SHEETS, BATTLE_SHEETS, PORTRAITS, ENCOUNTER_SHEETS, CODEX_ANIM, CODEX_RASTER, codexEintragen, GEGNER_KAMPF_FX, gegnerFxReihe } from '../src/world/assets.js';

const ORDNER = new URL('../src/data/codex/', import.meta.url);
const SPRITES = new URL('../public/sprites/', import.meta.url);
const dateien = readdirSync(ORDNER).filter((f) => f.endsWith('.js')).sort();
const SCHLUESSEL = new Set(['id', 'auftrag', 'ersetzt', 'sheets', 'figuren', 'kampf', 'begegnungen', 'kartenfiguren', 'portraets', 'hintergruende', 'orte', 'extras', 'nachts', 'kampfEffekte']);

/** PNG-Größe ohne Bildbibliothek (IHDR). */
function pngGroesse(url) {
  const b = readFileSync(url);
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}

test('Codex-Eingang: Eintragen funktioniert (Beispiel)', () => {
  const vorher = { ...BATTLE_SHEETS };
  const neu = codexEintragen([{ kampf: { enemy_codex_test: { datei: 'battle/enemy_laternendieb.png', zelle: 48, raster: 'standard' } } }]);
  assert.deepEqual(neu, ['enemy_codex_test']);
  assert.equal(CODEX_ANIM.enemy_codex_test.animations.attack1.frames[0], 6);
  assert.equal(CODEX_ANIM.enemy_codex_test.animations.defeated.frames.at(-1), 29);
  delete BATTLE_SHEETS.enemy_codex_test; delete CODEX_ANIM.enemy_codex_test;
  assert.deepEqual(BATTLE_SHEETS, vorher);
});

test('Codex-Eingang: boss12 + Effekt-Ebene über die Zelle hinaus (Seb 15.12.)', () => {
  codexEintragen([{
    kampf: { enemy_fx_test: { datei: 'x.png', zelle: 128, raster: 'boss12', aliase: { attack: 'attack1', cast: 'special', phase2: 'idle_p2' } } },
    kampfEffekte: { enemy_fx_test: { datei: 'y.png', zelle: 256 } },
  }]);
  const a = CODEX_ANIM.enemy_fx_test.animations;
  assert.deepEqual(a.idle.frames, [0, 1, 2, 3]);
  assert.deepEqual(a.idle_p3.frames, [8, 9, 10, 11]);
  assert.equal(a.special.frames.length, 12);
  assert.equal(a.defeated.frames.at(-1), 71);
  assert.deepEqual(GEGNER_KAMPF_FX.enemy_fx_test, { key: 'enemy_fx_test__fx', versatz: [64, 96] });
  assert.equal(gegnerFxReihe('enemy_fx_test', 'cast'), 'special');
  assert.equal(gegnerFxReihe('enemy_fx_test', 'attack'), 'attack1');
  assert.equal(gegnerFxReihe('enemy_fx_test', 'hurt'), null);
  for (const k of ['enemy_fx_test', 'enemy_fx_test__fx']) { delete BATTLE_SHEETS[k]; delete CODEX_ANIM[k]; }
  delete GEGNER_KAMPF_FX.enemy_fx_test;
});

test('Codex-Eingang: Effekt-Ebene fx6 (384er-Zellen, 6 Spalten, Versatz nach vorn) bleibt unter 4096 px', () => {
  codexEintragen([{
    kampf: { enemy_fx6_test: { datei: 'x.png', zelle: 128, raster: 'boss12' } },
    kampfEffekte: { enemy_fx6_test: { datei: 'y.png', zelle: 384, raster: 'fx6', versatz: [192, 224] } },
  }]);
  const fx = CODEX_ANIM.enemy_fx6_test__fx;
  assert.equal(fx.columns * 384, 2304);
  assert.deepEqual(fx.animations.attack1.frames, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  assert.equal(fx.animations.attack2.frames[0], 12);
  assert.equal(fx.animations.special.frames.at(-1), 35);
  assert.deepEqual(GEGNER_KAMPF_FX.enemy_fx6_test, { key: 'enemy_fx6_test__fx', versatz: [192, 224] });
  for (const k of ['enemy_fx6_test', 'enemy_fx6_test__fx']) { delete BATTLE_SHEETS[k]; delete CODEX_ANIM[k]; }
  delete GEGNER_KAMPF_FX.enemy_fx6_test;
});

for (const f of dateien) {
  test(`Codex-Eingang ${f}`, async () => {
    const e = (await import(new URL(f, ORDNER))).default;
    assert.ok(e && typeof e === 'object', 'export default { … } fehlt');
    assert.equal(e.id, f.replace(/\.js$/, ''), 'id muss dem Dateinamen entsprechen');
    for (const k of Object.keys(e)) assert.ok(SCHLUESSEL.has(k), `unbekannter Schlüssel ${k}`);
    const ersetzt = new Set(e.ersetzt ?? []);
    const pruefeBild = (pfad) => assert.ok(existsSync(new URL(pfad, SPRITES)), `Bild fehlt: public/sprites/${pfad}`);
    for (const [key, pfad] of Object.entries(e.sheets ?? {})) {
      pruefeBild(pfad);
      assert.ok(!SHEETS[key] || ersetzt.has(key), `${key} gibt es schon (in ersetzt eintragen, wenn gewollt)`);
    }
    for (const [key, k] of Object.entries(e.kampf ?? {})) {
      pruefeBild(k.datei);
      assert.ok([32, 48, 64, 96, 128, 192].includes(k.zelle), `${key}: zelle`);
      assert.ok(!BATTLE_SHEETS[key] || ersetzt.has(key), `${key} gibt es schon (in ersetzt eintragen, wenn gewollt)`);
      if (k.raster) {
        const r = CODEX_RASTER[k.raster];
        assert.ok(r, `${key}: raster ${k.raster} unbekannt`);
        assert.deepEqual(pngGroesse(new URL(k.datei, SPRITES)), [r.columns * k.zelle, r.rows * k.zelle], `${key}: Bildgröße passt nicht zum Raster`);
      }
    }
    for (const [key, k] of Object.entries(e.kampfEffekte ?? {})) { // Effekt-Ebene über einem Kampfblatt (Seb 15.12.)
      pruefeBild(k.datei);
      assert.ok(e.kampf?.[key] || BATTLE_SHEETS[key], `${key}: Effekt-Ebene ohne Kampfblatt`);
      assert.ok([128, 192, 256, 384].includes(k.zelle), `${key}: Effekt-zelle`);
      const r = CODEX_RASTER[k.raster ?? 'fx12'];
      assert.ok(r, `${key}: raster ${k.raster} unbekannt`);
      assert.deepEqual(pngGroesse(new URL(k.datei, SPRITES)), [r.columns * k.zelle, r.rows * k.zelle], `${key}: Effekt-Bildgröße passt nicht zum Raster`);
    }
    for (const [enc, key] of Object.entries(e.begegnungen ?? {})) {
      assert.ok(e.kampf?.[key] || BATTLE_SHEETS[key], `${enc}: Kampfblatt ${key} unbekannt`);
      assert.ok(!ENCOUNTER_SHEETS[enc] || ersetzt.has(`enc:${enc}`), `${enc} hat schon ein Blatt (enc:${enc} in ersetzt eintragen)`);
    }
    for (const def of Object.values(e.kartenfiguren ?? {})) pruefeBild(typeof def === 'string' ? def : def[0]);
    for (const id of e.extras ?? []) pruefeBild(`characters/${id}_extra.png`);
    for (const [id, datei] of Object.entries(e.portraets ?? {})) {
      pruefeBild(`portraits/${datei}`);
      assert.ok(!PORTRAITS[id] || ersetzt.has(`portrait:${id}`), `${id} hat schon ein Porträt`);
    }
    for (const bg of [...Object.values(e.hintergruende ?? {}), ...Object.values(e.orte ?? {}), ...Object.values(e.nachts ?? {})]) pruefeBild(`battle/${bg}.png`);
  });
}
