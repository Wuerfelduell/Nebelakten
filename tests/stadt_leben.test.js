import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadContent } from './helpers.js';
import {
  SL_KARTEN, SL_SCHENKEN, SL_DICHTE, SL_STADT, SL_EREIGNISSE, GAESTE, WETTER_DICHTE, slWoerterbuch, applyStadtLeben, slGemurmelFuer, slSchenkeFuer, slTratsch, slEreignisse,
} from '../src/data/stadtLeben.js';
import { CHARACTER_SHEETS } from '../src/world/assets.js';

const content = await loadContent();
const FEST = /[I#WDRf~]/;

test('Tagesabläufe: jede Straße hat Passanten mit Rändern, Türen oder Plätzen auf Bodenfeldern', () => {
  for (const [id, [stadt, art]] of Object.entries(SL_KARTEN)) {
    for (const mid of [id, `${id}__warm`]) {
      const m = content.maps[mid];
      if (!m) continue;
      const sl = m.stadtleben;
      assert.ok(sl?.sl && sl.frei, mid);
      assert.equal(sl.stadt, stadt, mid);
      assert.ok(SL_DICHTE[art], mid);
      assert.ok(!m.passanten, `${mid}: kein passanten-Feld (Rivalen-Begegnungen hängen daran)`);
      const ends = [...sl.raender, ...sl.tueren, ...sl.plaetze];
      assert.ok(ends.length >= 3, `${mid}: zu wenige Wegpunkte`);
      for (const e of ends) assert.ok(!FEST.test(m.rows[e.tile[1]][e.tile[0]]), `${mid} ${e.tile}`);
    }
  }
});

test('Tagesabläufe: Plätze liegen nicht neben ansprechbaren Figuren, Personen mit Dialog bleiben unverändert', () => {
  const kopie = { maps: structuredClone(content.maps) };
  for (const m of Object.values(kopie.maps)) delete m.stadtleben;
  applyStadtLeben(kopie);
  for (const [id, m] of Object.entries(content.maps)) {
    for (const p of m.stadtleben?.plaetze ?? []) for (const n of m.npcs ?? []) assert.ok(Math.abs(n.tile[0] - p.tile[0]) + Math.abs(n.tile[1] - p.tile[1]) >= 3, `${id} ${p.tile} neben ${n.id}`);
    assert.deepEqual(kopie.maps[id].npcs, m.npcs, `${id}: Figuren verändert`);
    assert.deepEqual(kopie.maps[id].interactables, m.interactables, `${id}: Objekte verändert`);
  }
});

test('Tagesabläufe: Schenken haben Gäste, mehr am Abend als am Morgen', () => {
  for (const [id, stadt] of Object.entries(SL_SCHENKEN)) {
    assert.equal(content.maps[id]?.stadtleben?.schenke, true, id);
    assert.equal(content.maps[id].stadtleben.stadt, stadt, id);
    assert.ok(slSchenkeFuer(stadt, 'nacht').normal.length >= 4, id);
  }
  assert.ok(GAESTE.abend > GAESTE.morgen && GAESTE.nacht >= GAESTE.abend);
  assert.ok(WETTER_DICHTE.regen < 1 && WETTER_DICHTE.sturm < WETTER_DICHTE.regen);
  // Kettlegate: die Schenkentür an der Ashgrove Lane ist ein Ziel am Abend
  assert.ok(content.maps.ashgrove.stadtleben.schenkeTuer);
});

test('Tagesabläufe: Sätze je Stadt und Tageszeit, Wetter, Tratsch und Ereignisse vollständig', () => {
  for (const stadt of ['kettlegate', 'wexmoor', 'briarholt', 'varrowmouth']) {
    for (const ab of ['morgen', 'mittag', 'abend', 'nacht']) assert.ok(slGemurmelFuer(stadt, 'markt', ab).normal.length >= 7, `${stadt} ${ab}`);
    assert.ok(slGemurmelFuer(stadt, 'markt', 'mittag', 'regen').wetter.length >= 3);
    assert.ok(slTratsch(stadt).length >= 3);
    const ev = slEreignisse(stadt);
    assert.ok(Object.values(ev).some((e) => e.wann.includes('nacht')), stadt);
    for (const e of Object.values(ev)) assert.ok(['ausruf', 'zeitung', 'streit', 'nachtwache'].includes(e.typ), stadt);
  }
  const sfx = ['manifest-sfx.json', 'manifest-sfx2.json'].map((f) => JSON.parse(readFileSync(`public/audio/${f}`, 'utf8')).sounds);
  for (const s of Object.values(SL_EREIGNISSE)) for (const e of Object.values(s)) if (e.ton) assert.ok(sfx.some((m) => m[e.ton]), e.ton);
});

test('Tagesabläufe: Figuren haben Laufblätter, keine Person mit Dialog derselben Stadt läuft als Passant herum', () => {
  for (const [stadt, st] of Object.entries(SL_STADT)) for (const f of st.figuren) assert.ok(CHARACTER_SHEETS[f.sheet], `${stadt}: ${f.sheet}`);
  const npcIds = (pred) => new Set(Object.entries(content.maps).filter(pred).flatMap(([, m]) => (m.npcs ?? []).map((n) => `npc_${n.id}`)));
  const kg = npcIds(([id, m]) => !m.city && !SL_SCHENKEN[id]);
  for (const f of content.maps.ashgrove.stadtleben.figuren) assert.ok(!kg.has(f.sheet), f.sheet);
});

test('Tagesabläufe: englisches Wörterbuch ist aktuell', () => {
  const en = JSON.parse(readFileSync(new URL('../src/i18n/en/stadt_leben.json', import.meta.url), 'utf8'));
  assert.deepEqual(en, slWoerterbuch());
});

test('Tagesabläufe: K1–K3-Straßen leihen keine GY-Passanten aus K4+ (Stil bleibt einheitlich)', () => {
  for (const [id, [stadt]] of Object.entries(SL_KARTEN)) {
    if (!['kettlegate', 'wexmoor', 'dunscar'].includes(stadt)) continue;
    const figuren = content.maps[id]?.stadtleben?.figuren ?? [];
    assert.ok(figuren.length >= 8, `${id}: zu wenige Passanten`);
    for (const f of figuren) assert.ok(!/^npc_(cwp|bhp|vmp|pvp)_/.test(f.sheet), `${id}: ${f.sheet}`);
  }
});
