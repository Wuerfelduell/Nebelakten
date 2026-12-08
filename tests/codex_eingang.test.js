// Codex-Eingang (Seb 08.12.): jede Datei in src/data/codex/ muss gültig sein, darf nichts Vorhandenes still überschreiben
// und nur Bilder nennen, die es gibt. Format: docs/codex/EINGANG.md
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, existsSync, readFileSync } from 'node:fs';
import { SHEETS, BATTLE_SHEETS, PORTRAITS, ENCOUNTER_SHEETS, CODEX_ANIM, CODEX_RASTER, codexEintragen } from '../src/world/assets.js';

const ORDNER = new URL('../src/data/codex/', import.meta.url);
const SPRITES = new URL('../public/sprites/', import.meta.url);
const dateien = readdirSync(ORDNER).filter((f) => f.endsWith('.js')).sort();
const SCHLUESSEL = new Set(['id', 'auftrag', 'ersetzt', 'sheets', 'figuren', 'kampf', 'begegnungen', 'kartenfiguren', 'portraets', 'hintergruende', 'orte', 'extras', 'nachts']);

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
      assert.ok([32, 48, 64, 96, 128].includes(k.zelle), `${key}: zelle`);
      assert.ok(!BATTLE_SHEETS[key] || ersetzt.has(key), `${key} gibt es schon (in ersetzt eintragen, wenn gewollt)`);
      if (k.raster) {
        const r = CODEX_RASTER[k.raster];
        assert.ok(r, `${key}: raster ${k.raster} unbekannt`);
        assert.deepEqual(pngGroesse(new URL(k.datei, SPRITES)), [r.columns * k.zelle, r.rows * k.zelle], `${key}: Bildgröße passt nicht zum Raster`);
      }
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
