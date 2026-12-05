import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { formStageKeys, HG_FORMS } from '../src/core/Pathways.js';

test('Gestalt-Stufen: Seq 4 Grundform, Seq 3 _s3, Seq 2 _s2→_s3, Seq 1 _s1 vor still', () => {
  assert.deepEqual(formStageKeys('laterne', 4, 'map'), ['hg_form_laterne']);
  assert.deepEqual(formStageKeys('laterne', 3, 'map'), ['hg_form_laterne_s3', 'hg_form_laterne']);
  assert.deepEqual(formStageKeys('laterne', 2, 'battle'), ['hg_battle_laterne_s2', 'hg_battle_laterne_s3', 'hg_battle_laterne']);
  assert.deepEqual(formStageKeys('laterne', 1, 'battle').slice(0, 2), ['hg_battle_laterne_s1', 'hg_form_laterne_still_battle']);
  assert.deepEqual(formStageKeys('laterne', 1, 'face'), ['hgzug_laterne_s1', 'hgzug_laterne_s2', 'hgzug_laterne_s3', 'hgzug_laterne']);
  assert.deepEqual(formStageKeys(null, 3), []);
});

test('Seq-3- und Seq-2-Blätter (Codex DZ2/EA2) liegen für alle zehn Pfade vor', () => {
  for (const p of Object.keys(HG_FORMS)) {
    for (const f of ['s3', 's2'].flatMap((st) => [`characters/hg_form_${p}_${st}.png`, `battle/hg_battle_${p}_${st}.png`, `ui/hg_zug_${p}_${st}.png`])) {
      assert.ok(existsSync(new URL(`../public/sprites/${f}`, import.meta.url)), f);
    }
  }
});

test('Seq-3/2-Kampfblätter spielen Animationen (über das Raster von hg_battle_<pfad>) und alte Seq-2-Blätter haben Glüh-Anker (Seq 3 seit Codex EJ und neue EK-Blätter ohne)', async () => {
  const { GEGNER_VARIANTEN, BATTLE_SHEETS } = await import('../src/world/assets.js');
  const { GESTALT_ANKER } = await import('../src/data/gestaltAnker.js');
  const EK_NEU = ['laterne', 'eisen', 'kessel', 'sq_moor', 'sq_waage', 'maske', 'echo', 'faden', 'schluessel', 'sq_uhr']; // Codex EK: leuchten selbst
  for (const p of Object.keys(HG_FORMS)) {
    for (const st of ['s3', 's2']) {
      const key = `hg_battle_${p}_${st}`;
      assert.equal(GEGNER_VARIANTEN[key], `hg_battle_${p}`, key);
      assert.equal(BATTLE_SHEETS[key][0], `battle/${key}.png`, key);
      assert.equal(GESTALT_ANKER[key]?.length, st === 's2' && !EK_NEU.includes(p) ? 36 : undefined, key);
    }
  }
});

test('Seq-1-Blätter (Codex EL) sind registriert und spielen über hg_battle_<pfad>', async () => {
  const { GEGNER_VARIANTEN, BATTLE_SHEETS, GESTALT_S1 } = await import('../src/world/assets.js');
  for (const p of GESTALT_S1) {
    for (const f of [`characters/hg_form_${p}_s1.png`, `battle/hg_battle_${p}_s1.png`, `ui/hg_zug_${p}_s1.png`]) {
      assert.ok(existsSync(new URL(`../public/sprites/${f}`, import.meta.url)), f);
    }
    assert.equal(GEGNER_VARIANTEN[`hg_battle_${p}_s1`], `hg_battle_${p}`);
    assert.equal(BATTLE_SHEETS[`hg_battle_${p}_s1`][0], `battle/hg_battle_${p}_s1.png`);
  }
});
