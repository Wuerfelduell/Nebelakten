import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planOverlays, FUNKEN_RE } from '../src/world/OverlayFx.js';
import { OVERLAY_SHEETS } from '../src/data/overlayEinsatz.js';
import { isOutdoorMap } from '../src/world/assets.js';
import { cityOf } from '../src/core/Travel.js';
import { fxStufe, setFxStufe, stepFxStufe, onFxStufe, _resetFxStufe } from '../src/core/Grafik.js';
import { loadContent } from './helpers.js';

// Überlagerungen (PR #665) an Wetter, Tag/Nacht und Nebelnacht gekoppelt (world/OverlayFx.js), abschaltbar (core/Grafik.js)
const content = loadContent();
const state = { content };
const maps = Object.values(content.maps).filter((m) => m.rows);
const lage = (m, o) => planOverlays({ map: m, city: cityOf(state, m.id), outdoor: isOutdoorMap(m), ...o });
const keys = (p) => [...p.lagen, ...p.orte].map((x) => x.key);

test('Alle geplanten Überlagerungen gibt es als Blatt', () => {
  for (const m of maps) {
    for (const w of ['klar', 'regen', 'sturm', 'frost', 'nebel']) {
      for (const night of [false, true]) {
        for (const k of keys(lage(m, { wetter: w, night }))) assert.ok(OVERLAY_SHEETS[k], `${m.id}: ${k}`);
      }
    }
  }
});

test('Aus heißt: nichts; sparsam ist nie mehr als voll', () => {
  for (const m of maps) {
    for (const w of ['regen', 'nebel', 'frost']) {
      assert.equal(keys(lage(m, { wetter: w, night: true, stufe: 'aus' })).length, 0);
      const voll = lage(m, { wetter: w, night: true, nebelnacht: w === 'nebel' });
      const spar = lage(m, { wetter: w, night: true, nebelnacht: w === 'nebel', stufe: 'sparsam' });
      assert.ok(spar.orte.length <= voll.orte.length && spar.lagen.length <= voll.lagen.length, m.id);
    }
  }
});

test('Obergrenzen je Karte halten (Handy-Leistung)', () => {
  for (const m of maps) {
    const p = lage(m, { wetter: 'sturm', night: true });
    assert.ok(p.orte.length <= 28 + 8 + 4 + 10, m.id);
    assert.ok(p.lagen.length <= 2, m.id);
  }
});

test('Wetter wählt die passende Bildschirmlage, nur draußen', () => {
  const docks = content.maps.docks;
  const draussen = maps.find((m) => isOutdoorMap(m) && !m.leben?.weather && !m.weather && cityOf(state, m.id) !== 'himmel');
  assert.ok(draussen);
  assert.deepEqual(lage(draussen, { wetter: 'regen' }).lagen.map((l) => l.key), ['ov_regenschleier']);
  assert.deepEqual(lage(draussen, { wetter: 'frost' }).lagen.map((l) => l.key), ['ov_schneefall']);
  assert.deepEqual(lage(draussen, { wetter: 'nebel' }).lagen.map((l) => l.key), ['ov_nebelbank', 'ov_nebelbank']);
  assert.deepEqual(lage(draussen, { wetter: 'nebel', stufe: 'sparsam' }).lagen.map((l) => l.key), ['ov_nebelbank']);
  assert.deepEqual(lage(draussen, { wetter: 'klar', night: true }).lagen.map((l) => l.key), ['ov_mondlicht']);
  assert.equal(lage(draussen, { wetter: 'klar' }).lagen.length, 0);
  // Docks haben eigenen Regen: kein doppelter Schleier, aber Gischt an der Kaimauer
  const d = planOverlays({ map: docks, wetter: 'sturm', outdoor: true, ownPool: ['rain_light'] });
  assert.equal(d.lagen.length, 0);
  assert.ok(d.orte.some((o) => o.key === 'ov_gischt'), 'Gischt am Kai');
  const innen = maps.find((m) => !isOutdoorMap(m));
  assert.equal(lage(innen, { wetter: 'regen' }).lagen.length, 0);
  assert.deepEqual(lage(innen, { wetter: 'nebel', night: true, nebelnacht: true }).lagen.map((l) => l.key), ['ov_nebelbank']);
});

test('Lichtkegel nur nachts, an Laternen; Gullydampf in den Großstädten', () => {
  const docks = content.maps.docks;
  assert.equal(lage(docks, { wetter: 'klar' }).orte.filter((o) => o.key === 'ov_lichtkegel').length, 0);
  assert.ok(lage(docks, { wetter: 'klar', night: true }).orte.some((o) => o.key === 'ov_lichtkegel'));
  const n = maps.filter((m) => lage(m, { wetter: 'frost', night: true }).orte.some((o) => o.key === 'ov_gullydampf'));
  assert.ok(n.length >= 3, `Gullydampf auf ${n.length} Karten`);
  for (const m of n) assert.ok(['kettlegate', 'calderwick', 'varrowmouth'].includes(cityOf(state, m.id)), m.id);
});

test('Funken über Feuern und Staub in Innenräumen kommen irgendwo vor', () => {
  assert.ok(FUNKEN_RE.test('g_pestgassen_props_brazier') && !FUNKEN_RE.test('cwp_setzergasse_druckerpresse'));
  assert.ok(maps.some((m) => lage(m, { wetter: 'klar' }).orte.some((o) => o.key === 'ov_funkenflug')));
  assert.ok(maps.some((m) => lage(m, { wetter: 'klar' }).orte.some((o) => o.key === 'ov_staubtanz')));
});

test('Stufe der Wettereffekte: reihum, gespeichert, meldet Änderungen', () => {
  _resetFxStufe();
  assert.equal(fxStufe(), 'sparsam'); // Standard überall sparsam (10.12.)
  const seen = [];
  const off = onFxStufe((s) => seen.push(s));
  assert.equal(stepFxStufe(), 'aus');
  assert.equal(stepFxStufe(), 'voll');
  assert.equal(stepFxStufe(), 'sparsam');
  assert.equal(stepFxStufe(-1), 'voll');
  setFxStufe('quatsch');
  assert.equal(fxStufe(), 'voll');
  off();
  setFxStufe('voll');
  assert.deepEqual(seen, ['aus', 'voll', 'sparsam', 'voll']);
});
