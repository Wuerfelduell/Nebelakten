import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { KERNSZENEN, kernszeneFuer, kernszeneNachFlagge, kernszeneBauen, ksAlleTexte, KS_FLAG, thronShots } from '../src/data/kernszenen.js';
import { shotDauer } from '../src/ui/Zwischenszene.js';

const en = JSON.parse(fs.readFileSync(new URL('../src/i18n/en/kernszenen.json', import.meta.url)));
const st = (flags) => ({ flags: new Set(flags) });
const bildDa = (kern) => fs.existsSync(new URL(`../public/sprites/ui/scenes/kernszenen/${kern}.png`, import.meta.url));

test('Kernszenen laufen einmal, nur im richtigen Kapitel', () => {
  assert.equal(kernszeneFuer(st([]), { quest: 'k2_akt1' })?.id, 'k2_a1');
  assert.equal(kernszeneFuer(st([KS_FLAG('k2_a1')]), { quest: 'k2_akt1' }), null);
  assert.equal(kernszeneFuer(st(['kapitel2_done']), { quest: 'k2_akt1' }), null);
  assert.equal(kernszeneFuer(st([]), { quest: 'gibtsnicht' }), null);
  assert.equal(kernszeneNachFlagge(st(['k3r_spuren_meldung']))?.id, 'k3_bahnsteig');
  assert.equal(kernszeneNachFlagge(st(['k3r_spuren_meldung', 'auf_starling_gesehen'])), null);
  assert.equal(kernszeneFuer(null, { quest: 'k2_akt1' }), null);
  for (let i = 1; i <= 9; i++) assert.equal(kernszeneFuer(st([]), { quest: `case_0${i}` })?.id, `f${i}`);
  assert.equal(kernszeneFuer(st(['kapitel1_done']), { quest: 'case_09' }), null);
  assert.equal(kernszeneFuer(st(['kapitel1_done']), { quest: 'k1_abreise' })?.id, 'k1_flucht');
  assert.equal(kernszeneFuer(st(['kapitel1_done', 'k2_arrived']), { quest: 'k1_abreise' }), null);
});

test('Lange Folgen: zweistellige Namen und fester Takt aus der Lieferung', async () => {
  const { folge } = await import('../src/data/kernszenen.js');
  const f = folge('ov_x', 40, { takt: Array(40).fill(100) });
  assert.equal(f.bilder[0].kern, 'ov_x_01');
  assert.equal(f.bilder[39].kern, 'ov_x_40');
  assert.equal(f.takt.length, 39);
});

test('Jede Kernszene: Bilder vorhanden, Folgen mit Takt, lesbare Dauer', () => {
  const alle = [...KERNSZENEN.map((k) => kernszeneBauen(k.id).shots), thronShots(true), thronShots(false), thronShots(true, true)];
  for (const shots of alle) {
    assert.ok(shots.length >= 1);
    for (const s of shots) {
      if (s.folge) {
        assert.equal(s.folge.bilder.length, s.folge.takt.length + 1, 'Takt je Wechsel');
        for (const b of s.folge.bilder) assert.ok(bildDa(b.kern), `fehlt ${b.kern}`);
      } else if (typeof s.bild?.kern === 'string') assert.ok(bildDa(s.bild.kern), `fehlt ${s.bild.kern}`);
      else assert.ok(s.bild, 'Bild oder Folge');
      assert.ok((s.zeilen ?? []).length <= 3 && ((s.zeilen ?? []).length >= 1 || s.ort), "Zeile oder Ortstitel");
      assert.ok(shotDauer(s) < 16000);
    }
  }
});

test('Alle Kernszenen-Texte stehen im englischen Wörterbuch', () => {
  const fehlt = [...ksAlleTexte()].filter((s) => !(s in en));
  assert.deepEqual(fehlt, []);
});
