import { worldSource } from './quelltext.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pegelAt, planBoden, windPlan, BODEN_MAX, PEGEL_ZEIT, TREIBGUT_FARBEN } from '../src/core/Bodenwetter.js';
import { wetterAt } from '../src/core/Wetter.js';
import { DAY_NIGHT_SECONDS, SEASONS } from '../src/core/Clock.js';
import { isOutdoorMap } from '../src/world/assets.js';
import { readFileSync } from 'node:fs';
import { loadContent } from './helpers.js';

// Bodenwetter (2026-11-29): Pfützen, liegender Schnee, Treibgut im Wind. Reine Optik.
const content = loadContent();
const maps = Object.values(content.maps).filter((m) => m.rows && isOutdoorMap(m));
const D = DAY_NIGHT_SECONDS;

/** Erste Tageshälfte ab p0, in der die Stadt das Wetter w hat und davor w0 (oder beliebig). */
function finde(city, w, w0 = null, p0 = 1) {
  for (let p = p0; p < 4000; p++) {
    if (wetterAt(p * D + 1, city) !== w) continue;
    if (w0 && wetterAt((p - 1) * D + 1, city) !== w0) continue;
    return p;
  }
  return null;
}

test('Pfützen füllen sich bei Regen und trocknen danach', () => {
  const p = finde('kettlegate', 'regen', 'klar');
  assert.ok(p, 'Regen nach klarem Wetter gefunden');
  assert.equal(pegelAt(p * D + 0.5, 'kettlegate').nass < 0.05, true, 'zu Beginn trocken');
  assert.equal(pegelAt(p * D + PEGEL_ZEIT.nassAuf / 2, 'kettlegate').nass > 0.4, true, 'halb voll');
  assert.equal(pegelAt(p * D + PEGEL_ZEIT.nassAuf + 5, 'kettlegate').nass, 1, 'voll');
  const q = finde('kettlegate', 'klar', 'regen');
  assert.ok(q);
  assert.equal(pegelAt(q * D + 1, 'kettlegate').nass > 0.95, true, 'nach Regen noch nass');
  assert.equal(pegelAt(q * D + PEGEL_ZEIT.nassAb + 1, 'kettlegate').nass, 0, 'wieder trocken');
});

test('Schnee bleibt bei Frost liegen und taut danach', () => {
  const p = finde('kettlegate', 'frost');
  assert.ok(p, 'Frost im Winter gefunden');
  const ende = pegelAt(p * D + PEGEL_ZEIT.schneeAuf + 1, 'kettlegate');
  assert.equal(ende.schnee, 1);
  assert.equal(ende.nass, 0, 'bei Frost keine Pfützen');
  const q = finde('kettlegate', 'klar', 'frost');
  if (q) {
    assert.equal(pegelAt(q * D + 1, 'kettlegate').schnee > 0.95, true);
    assert.equal(pegelAt(q * D + PEGEL_ZEIT.schneeAb + 1, 'kettlegate').schnee, 0);
  }
  for (const s of [0, 500, 5000, 50000]) assert.deepEqual(pegelAt(s, 'himmel'), { nass: 0, schnee: 0 });
});

test('Pegel bleiben zwischen 0 und 1 und hängen nur an Spielzeit und Stadt', () => {
  for (const city of ['kettlegate', 'wexmoor', 'dunscar', 'calderwick', 'briarholt', 'varrowmouth']) {
    for (let t = 0; t < 30 * D; t += 97) {
      const a = pegelAt(t, city);
      assert.ok(a.nass >= 0 && a.nass <= 1 && a.schnee >= 0 && a.schnee <= 1, `${city} ${t}`);
      assert.deepEqual(a, pegelAt(t, city));
    }
  }
});

test('Pfützen- und Schneestellen: nur auf freiem Boden, stabil, gedeckelt, sparsam weniger', () => {
  for (const m of maps) {
    const voll = planBoden({ rows: m.rows });
    const spar = planBoden({ rows: m.rows, stufe: 'sparsam' });
    assert.deepEqual(voll, planBoden({ rows: m.rows }), `${m.id}: stabil`);
    assert.ok(voll.pfuetzen.length <= BODEN_MAX.pfuetze[0] && voll.schnee.length <= BODEN_MAX.schnee[0] && voll.wehen.length <= BODEN_MAX.wehe[0], m.id);
    assert.ok(spar.pfuetzen.length <= voll.pfuetzen.length && spar.schnee.length <= voll.schnee.length, m.id);
    for (const p of [...voll.pfuetzen, ...voll.schnee, ...voll.wehen]) {
      const ch = m.rows[Math.floor(p.y / 16)][Math.floor(p.x / 16)];
      assert.ok(ch === '.' || ch === ',', `${m.id}: ${ch}`);
    }
    // höchstens eine Pfütze je 3×3-Block
    const bl = voll.pfuetzen.map((p) => `${Math.floor(Math.floor(p.x / 16) / 3)}|${Math.floor(Math.floor(p.y / 16) / 3)}`);
    assert.equal(new Set(bl).size, bl.length, m.id);
    const leer = planBoden({ rows: m.rows, stufe: 'aus' });
    assert.equal(leer.pfuetzen.length + leer.schnee.length + leer.wehen.length, 0);
  }
  // blockierte Kacheln bleiben frei
  const rows = ['.....', '.....', '.....'];
  const p = planBoden({ rows, blocked: (x) => x !== 2 });
  for (const s of [...p.pfuetzen, ...p.schnee]) assert.equal(Math.floor(s.x / 16), 2);
  assert.equal(p.pfuetzen.length, 0, 'Pfützen brauchen Platz links und rechts');
});

test('Wind treibt je Stadt eigenes Zeug und folgt Wettereffekten und Barrierefreiheit', () => {
  const arten = (c, o = {}) => new Set(windPlan({ city: c, wetter: 'sturm', ...o }).arten.map((a) => a.art));
  assert.ok(arten('calderwick').has('quittung'));
  assert.ok(arten('dunscar').has('asche'));
  assert.ok(arten('wexmoor').has('flaum'));
  assert.ok(arten('varrowmouth').has('salz'));
  assert.ok(arten('kettlegate').has('laub') && arten('kettlegate').has('papier'));
  for (const s of SEASONS) for (const a of windPlan({ city: 'briarholt', wetter: 'sturm', season: s }).arten) assert.ok(a.farben.length > 0);
  for (const k of Object.keys(TREIBGUT_FARBEN)) assert.ok(TREIBGUT_FARBEN[k].every((f) => f.length === 2));
  assert.equal(windPlan({ city: 'kettlegate', wetter: 'sturm', outdoor: false }), null, 'drinnen kein Wind');
  assert.equal(windPlan({ city: 'himmel', wetter: 'sturm' }), null);
  assert.equal(windPlan({ city: 'kettlegate', wetter: 'sturm', stufe: 'aus' }), null);
  assert.equal(windPlan({ city: 'kettlegate', wetter: 'sturm', ruhe: 'aus' }), null, 'weniger Bewegung: kein Treibgut');
  const voll = windPlan({ city: 'kettlegate', wetter: 'sturm' });
  const sanft = windPlan({ city: 'kettlegate', wetter: 'sturm', ruhe: 'sanft' });
  const spar = windPlan({ city: 'kettlegate', wetter: 'sturm', stufe: 'sparsam' });
  assert.ok(sanft.n < voll.n && sanft.staerke < voll.staerke && spar.n < voll.n);
  assert.ok(voll.n <= BODEN_MAX.treibgut[0]);
  assert.ok(windPlan({ city: 'kettlegate', wetter: 'nebel' }) === null, 'im Nebel steht die Luft');
  assert.ok(windPlan({ city: 'varrowmouth', wetter: 'klar' }).n < voll.n, 'leichte Brise am Hafen');
});

test('Wetterbild: Blitze folgen „Wackeln und Blitze“, keine Spielwirkung im Bodenwetter', () => {
  const fx = readFileSync(new URL('../src/world/WetterFx.js', import.meta.url), 'utf8');
  assert.match(fx, /this\.blitz > 0/);
  assert.match(fx, /RUHE_FAKTOR/);
  const boden = readFileSync(new URL('../src/core/Bodenwetter.js', import.meta.url), 'utf8');
  assert.doesNotMatch(boden, /dmg|damage|Combat|GameState/);
  const ws = worldSource();
  assert.match(ws, /wetterBoden\?\.update\(/);
  assert.match(ws, /k === 'ruhe'/);
});
