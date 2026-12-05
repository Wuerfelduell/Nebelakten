import { worldSource } from './quelltext.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { nachtGrad, lichtLage, dekoLicht, DAEMMERUNG_S, LICHT_FARBEN } from '../src/world/lichtPlan.js';
import { DAY_NIGHT_SECONDS } from '../src/core/Clock.js';
import { lichtStufe, setLichtStufe, stepLichtStufe, _resetLichtStufe, LICHT_STUFEN } from '../src/core/Grafik.js';

const P = DAY_NIGHT_SECONDS;

test('Nachtgrad: Tag 0, Nacht 1, Dämmerung weich und stetig um den Wechsel', () => {
  assert.equal(nachtGrad(0), 0);
  assert.equal(nachtGrad(P / 2), 0);
  assert.equal(nachtGrad(P * 1.5), 1);
  assert.equal(nachtGrad(P), 0.5); // genau am Wechsel zur Nacht
  assert.equal(nachtGrad(2 * P), 0.5); // Morgengrauen
  let prev = nachtGrad(P - DAEMMERUNG_S);
  for (let t = P - DAEMMERUNG_S; t <= P + DAEMMERUNG_S; t += 1) {
    const g = nachtGrad(t);
    assert.ok(g >= prev - 1e-9, 'Abenddämmerung wird nur dunkler');
    assert.ok(Math.abs(g - prev) < 0.03, 'keine Sprünge');
    prev = g;
  }
  assert.ok(nachtGrad(2 * P + 10) < 0.5 && nachtGrad(2 * P - 10) > 0.5);
});

test('Lichtlage: draußen am Tag heller als nachts, Karten-Nachtwert bleibt nachts erhalten', () => {
  const tag = lichtLage({ nacht: 0.86, playTime: P / 2 });
  const nacht = lichtLage({ nacht: 0.86, playTime: P * 1.5, wetter: 'regen' });
  assert.ok(tag.alpha < 0.6, `Tag ${tag.alpha}`);
  assert.ok(Math.abs(nacht.alpha - 0.91) < 1e-9, `Nacht mit Regen ${nacht.alpha}`);
  assert.equal(lichtLage({ nacht: 0.86, playTime: P * 1.5, wetter: 'nebel', outdoor: true }).radius > 1, true); // Licht blüht im Nebel
  // Eigenes Tagesdunkel (Dunscar) wird übernommen
  assert.equal(lichtLage({ nacht: 0.8, tag: 0.32, playTime: P / 2 }).alpha, 0.32);
  // Unter Tage gibt es kein Tageslicht, drinnen kaum
  assert.equal(lichtLage({ nacht: 0.9, outdoor: false, unterTage: true, playTime: P / 2 }).alpha, 0.9);
  assert.ok(lichtLage({ nacht: 0.7, outdoor: false, playTime: P / 2 }).alpha > 0.6);
  // Drinnen kein Wetter
  assert.equal(lichtLage({ nacht: 0.7, outdoor: false, playTime: P * 1.5, wetter: 'sturm' }).alpha, 0.7);
});

test('Lichtlage: Farben, Geistsicht und Nebelnacht', () => {
  assert.equal(lichtLage({ playTime: P * 1.5 }).color, LICHT_FARBEN.nacht);
  assert.notEqual(lichtLage({ playTime: P }).color, LICHT_FARBEN.nacht); // Dämmerung färbt
  const v = lichtLage({ nacht: 0.88, playTime: P * 1.5, vision: true });
  assert.ok(Math.abs(v.alpha - 0.75) < 1e-9);
  assert.ok(lichtLage({ playTime: P / 2, vision: true }).alpha <= lichtLage({ playTime: P / 2 }).alpha, 'Geistsicht verdunkelt den Tag nicht');
  assert.ok(lichtLage({ playTime: P * 1.5, nebelnacht: true }).alpha > lichtLage({ playTime: P * 1.5 }).alpha);
  assert.ok(lichtLage({ playTime: 99 * P }).alpha <= 0.97);
});

test('Lichtstufen: sparsam ohne Flackern/Blitz, aus statisch und milder', () => {
  const voll = lichtLage({ playTime: P * 1.5, wetter: 'sturm', stufe: 'voll' });
  assert.equal(voll.flackern, true);
  assert.equal(voll.blitz, true);
  const spar = lichtLage({ playTime: P * 1.5, wetter: 'sturm', stufe: 'sparsam' });
  assert.equal(spar.flackern, false);
  assert.equal(spar.blitz, false);
  assert.equal(spar.alpha, voll.alpha);
  const aus = lichtLage({ nacht: 0.88, playTime: P * 1.5, stufe: 'aus' });
  assert.equal(aus.statisch, true);
  assert.ok(aus.alpha <= 0.55);
  // Stufe „aus“ ändert sich nur am Phasenwechsel (wird selten neu gezeichnet)
  assert.equal(lichtLage({ playTime: P + 5, stufe: 'aus' }).alpha, lichtLage({ playTime: P * 1.9, stufe: 'aus' }).alpha);
});

test('Deko-Licht: Feuer, Laternen und Kerzen leuchten, Abgedecktes und Erloschenes nicht', () => {
  assert.ok(dekoLicht('g_pestgassen_props_brazier').flicker > 0.2);
  assert.ok(dekoLicht('fireplace'));
  assert.ok(dekoLicht('bhp_promenade_gaslaterne'));
  assert.ok(dekoLicht('j_resonanzkammer_props_candle_flicker'));
  assert.ok(dekoLicht('w_altstadt_props_street_lamp'));
  assert.equal(dekoLicht('s_lichtlose_props_covered_lantern'), null);
  assert.equal(dekoLicht('bhp_kesselgrund_kohlenbunker_leer'), null);
  assert.equal(dekoLicht('vmf_leuchtfeuer_turm_tag'), null);
  assert.equal(dekoLicht('crate'), null);
  assert.equal(dekoLicht(undefined), null);
});

test('Grafik-Einstellung Licht: reihum, gespeichert je Gerät', () => {
  _resetLichtStufe();
  setLichtStufe('voll');
  assert.equal(lichtStufe(), 'voll');
  assert.equal(stepLichtStufe(), 'sparsam');
  assert.equal(stepLichtStufe(), 'aus');
  assert.equal(stepLichtStufe(), 'voll');
  assert.equal(stepLichtStufe(-1), 'aus');
  setLichtStufe('quatsch');
  assert.equal(lichtStufe(), 'aus');
  assert.deepEqual(LICHT_STUFEN, ['voll', 'sparsam', 'aus']);
});

test('Einbau: Welt rechnet Licht dynamisch, Optionen haben den Schalter, Zauber leuchten', () => {
  const world = worldSource();
  assert.match(world, /updateLicht\(\)/);
  assert.match(world, /dekoLicht\(def\.sprite\)/);
  assert.match(world, /nacht: 0\.85/); // Fenster erst in der Dämmerung
  assert.doesNotMatch(world, /lighting\.nightAlpha =/); // keine feste Dunkelheit mehr
  const menu = readFileSync(new URL('../src/ui/TitleMenu.js', import.meta.url), 'utf8');
  assert.equal((menu.match(/\$\{lichtItem\(\)\}/g) ?? []).length, 2); // Haupt- und Pausenmenü
  const hud = readFileSync(new URL('../src/ui/UiHud.js', import.meta.url), 'utf8');
  assert.match(hud, /zauberLicht/);
  const en = JSON.parse(readFileSync(new URL('../src/i18n/en/titelmenue.json', import.meta.url), 'utf8'));
  assert.equal(en['Licht:'], 'Lighting:');
});
