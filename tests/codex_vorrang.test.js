// Codex-Begegnungen schlagen enc.sheet (13.12.): KS/KT u. a. lagen sonst hinter Umfärbungen/Leihblättern aus content.
import test from 'node:test';
import assert from 'node:assert/strict';
import { codexEintragen, kampfBlattKandidaten, CODEX_BEGEGNUNGEN } from '../src/world/assets.js';

test('Codex-Begegnung steht vor enc.sheet', () => {
  codexEintragen([{ id: 'TEST', kampf: { enemy_test_vorrang: { datei: 'enemies/x.png', zelle: 64, raster: 'boss' } }, begegnungen: { test_vorrang: 'enemy_test_vorrang' } }]);
  const k = kampfBlattKandidaten('test_vorrang', { sheet: 'enemy_vorhauer__alt', sprite: 'x' });
  assert.equal(k.find(Boolean), 'enemy_test_vorrang');
  delete CODEX_BEGEGNUNGEN.test_vorrang;
  assert.equal(kampfBlattKandidaten('test_vorrang', { sheet: 'enemy_vorhauer__alt' }).find(Boolean), 'enemy_vorhauer__alt');
});
