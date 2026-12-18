// Kapitel 7: die drei Tage vor dem Duell zeigen je eigene Stadtkarte und Kampfkulissen (Codex FN + NO, `npm test`)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { vmTag, vmTagKulisse, vmTagKarte, VM_TAG_KULISSEN, VM_TAG_KARTEN, VM_TAG_START, VM_TAG_FLAGS, VM_TAG_ENDE, VM_TAG_STADT } from '../src/data/vmTage.js';
import { ENTHUELLT, TAGE } from '../src/data/varrowmouthFinale.js';
import { VM_CITY } from '../src/data/varrowmouth.js';
import { loadContent } from './helpers.js';

const F = (...f) => new Set(f);

test('Tage-Flags stimmen mit dem Finale überein', () => {
  assert.equal(VM_TAG_START, ENTHUELLT);
  assert.deepEqual(VM_TAG_FLAGS, TAGE.slice(0, 2));
  assert.equal(VM_TAG_ENDE, 'k6_done');
  assert.equal(VM_TAG_STADT, VM_CITY);
});

test('Welcher Tag läuft', () => {
  assert.equal(vmTag(F()), 0);
  assert.equal(vmTag(F('k6_akt5_done')), 0);
  assert.equal(vmTag(F(ENTHUELLT)), 1);
  assert.equal(vmTag(F(ENTHUELLT, TAGE[0])), 2);
  assert.equal(vmTag(F(ENTHUELLT, TAGE[0], TAGE[1])), 3);
  assert.equal(vmTag(F(ENTHUELLT, ...TAGE)), 3, 'nach dem dritten Abend bis zum Duell Tag 3');
  assert.equal(vmTag(F(ENTHUELLT, ...TAGE, 'k6_done')), 0, 'nach dem Duell normales Bild');
});

test('Stadtkarte je Tag: Tag 2 = alte Tag-3-Karte, Tag 3 = NO', () => {
  assert.equal(vmTagKarte(F()), null);
  assert.equal(vmTagKarte(F(ENTHUELLT)), 'ui/vm_stadtkarte_tag1.png');
  assert.equal(vmTagKarte(F(ENTHUELLT, TAGE[0])), 'ui/vm_stadtkarte_tag3.png');
  assert.equal(vmTagKarte(F(ENTHUELLT, TAGE[0], TAGE[1])), 'ui/vm_stadtkarte_tag3_no.png');
  for (const k of VM_TAG_KARTEN) assert.ok(existsSync(`public/sprites/${k}`), k);
});

test('Kulissen: neuestes Bild bis zum Tag, sonst normale Kulisse', () => {
  const t1 = F(ENTHUELLT), t2 = F(ENTHUELLT, TAGE[0]), t3 = F(ENTHUELLT, TAGE[0], TAGE[1]);
  assert.equal(vmTagKulisse('vm_zollhafen', F()), null);
  assert.equal(vmTagKulisse('vm_zollhafen', t1), 'bg_vm_tag1_zollhafen');
  assert.equal(vmTagKulisse('vm_zollhafen', t3), 'bg_vm_tag2_zollhafen_no');
  assert.equal(vmTagKulisse('vm_stegviertel', t2), 'bg_vm_tag1_stege');
  assert.equal(vmTagKulisse('vm_stegviertel', t3), 'bg_vm_tag3_stege_no');
  assert.equal(vmTagKulisse('vm_wrackfeld', t1), null);
  assert.equal(vmTagKulisse('vm_wrackfeld', t3), 'bg_vm_tag2_wrackfeld_no');
  assert.equal(vmTagKulisse('vm_grenzzaun', t3), null);
  const maps = Object.keys(loadContent().maps);
  for (const [map, reihe] of Object.entries(VM_TAG_KULISSEN)) {
    assert.ok(maps.includes(map), map);
    for (const key of reihe.filter(Boolean)) assert.ok(existsSync(`public/sprites/battle/${key}.png`), key);
  }
});

test('Verdrahtung: Kampfbühne, Ladeliste und Stadtkarte nutzen die Tage', () => {
  assert.match(readFileSync('src/world/CombatSceneBuehne.js', 'utf8'), /vmTagKulisse\(map\.id, this\.state\.flags\)/);
  assert.match(readFileSync('src/world/assets.js', 'utf8'), /Object\.values\(VM_TAG_KULISSEN\)\.flat\(\)/);
  assert.equal(readFileSync('src/ui/UiReise.js', 'utf8').match(/tagesKarte\(s, /g).length, 3);
});
