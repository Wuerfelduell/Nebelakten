import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BATTLE_SHEET_SCALE } from '../src/world/assets.js';
import { KAMPF_SKALA } from '../src/world/kampfSzeneWerte.js';

test('Kampf: eine Pixelgröße für alle Figuren (Seb 08.12.)', () => {
  assert.equal(KAMPF_SKALA, 1.5);
  // Sonderskalen nur für Blätter, die bei 1,5 über die Bühne ragen
  for (const k of Object.keys(BATTLE_SHEET_SCALE)) assert.match(k, /^enemy_(starling_s[123]|pegelherrin_register_(neu|p2)|ismay_koenigin)/, k);
  const buehne = readFileSync(new URL('../src/world/CombatSceneBuehne.js', import.meta.url), 'utf8');
  assert.ok(!/enc\.boss \? 1\.35 : 1\.18/.test(buehne), 'Elite/Boss nicht mehr aufblähen');
  assert.ok(!/sheets\.form \? 1 : 1\.5/.test(buehne), 'Gestalt in derselben Pixelgröße');
});
