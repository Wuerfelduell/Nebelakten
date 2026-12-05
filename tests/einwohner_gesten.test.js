import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  FARBEN, SYMBOLE, symbolMuster, REQUISITEN, ARBEIT, arbeitFuer, schirmChance, GESPRAECH_SYMBOLE, GESTEN_TAKT, stufenIndex,
} from '../src/data/einwohnerGesten.js';
import { SL_ROLLEN } from '../src/data/stadtLeben.js';
import { ROLLEN } from '../src/data/dunscarPassanten.js';
import { CW_ROLLEN } from '../src/data/calderwickLeben.js';

const farbeOk = (row) => [...row].every((c) => c === '.' || FARBEN[c.toLowerCase()]);

test('Gesten: Symbole sind 11×11 mit bekannten Farben', () => {
  assert.ok(SYMBOLE.length >= 8);
  for (const id of SYMBOLE) {
    const m = symbolMuster(id);
    assert.equal(m.length, 11, id);
    for (const row of m) { assert.equal(row.length, 11, `${id}: ${row}`); assert.ok(farbeOk(row), `${id}: ${row}`); }
  }
  assert.equal(symbolMuster('gibtsnicht'), null);
});

test('Gesten: Requisiten sind rechteckig und nutzen nur Spielfarben', () => {
  for (const [id, m] of Object.entries(REQUISITEN)) {
    const w = m[0].length;
    for (const row of m) { assert.equal(row.length, w, `${id}: ${row}`); assert.ok(farbeOk(row), `${id}: ${row}`); }
  }
  for (const a of Object.values(ARBEIT)) if (a.req) assert.ok(REQUISITEN[a.req], a.req);
});

test('Gesten: jede Rolle hat zu jeder Tageszeit eine Tätigkeit am Platz', () => {
  const rollen = new Set([...Object.values(SL_ROLLEN), ...Object.values(ROLLEN), ...Object.values(CW_ROLLEN)].flat());
  for (const rolle of rollen) {
    for (const ab of ['morgen', 'mittag', 'abend', 'nacht']) {
      for (const r of [0, 0.5, 0.999]) {
        const id = arbeitFuer(rolle, ab, r);
        assert.ok(ARBEIT[id], `${rolle}/${ab}`);
        const a = ARBEIT[id];
        assert.ok(id === 'umschauen' || (a.rollen.includes(rolle) && (!a.wann.length || a.wann.includes(ab))), `${rolle}/${ab}: ${id}`);
      }
    }
  }
  assert.equal(arbeitFuer('markt', 'nacht', 0), 'umschauen');
  assert.equal(arbeitFuer('arbeiter', 'morgen', 0), 'fegen');
  for (const a of Object.values(ARBEIT)) for (const s of a.symbole) assert.ok(SYMBOLE.includes(s), s);
  for (const paar of GESPRAECH_SYMBOLE) for (const s of paar) assert.ok(SYMBOLE.includes(s), s);
});

test('Gesten: Schirme nur bei Regen und Sturm, Wölkchen nach Grafikstufe', () => {
  assert.equal(schirmChance('wohnen', 'klar'), 0);
  assert.equal(schirmChance('wohnen', 'frost'), 0);
  assert.ok(schirmChance('wohnen', 'regen') > schirmChance('wohnen', 'sturm'));
  assert.ok(schirmChance('kind', 'regen') < schirmChance('markt', 'regen'));
  assert.equal(GESTEN_TAKT.wolkenMax[stufenIndex('aus')], 0);
  assert.ok(GESTEN_TAKT.wolkenMax[stufenIndex('sparsam')] < GESTEN_TAKT.wolkenMax[stufenIndex('voll')]);
  assert.ok(GESTEN_TAKT.symbolPause[stufenIndex('sparsam')] >= GESTEN_TAKT.symbolPause[stufenIndex('voll')]);
});

test('Gesten: Passanten und Dialog-Figuren sind angeschlossen, ohne neue Texte', () => {
  const pass = fs.readFileSync('src/world/DunscarPassanten.js', 'utf8');
  for (const s of ['new EinwohnerGesten(this)', 'this.gesten?.neu(p)', 'this.gesten?.gast(p)', 'this.gesten.arbeit(p)', 'this.gesten?.update(delta)', 'this.gesten?.weg(p)', 'this.gesten?.partner(a, b', '!p.g?.schirm']) assert.ok(pass.includes(s), s);
  const ws = fs.readFileSync('src/world/WorldScene.js', 'utf8');
  assert.ok(ws.includes('this.updateNpcBlick(blocked || frozen)'));
  const g = fs.readFileSync('src/world/EinwohnerGesten.js', 'utf8');
  assert.ok(!/add\.text\(/.test(g), 'Gesten zeigen nur Bilder, keine Texte (kein EN-Wörterbuch nötig)');
  assert.ok(!/physics/.test(g), 'keine Physik');
});
