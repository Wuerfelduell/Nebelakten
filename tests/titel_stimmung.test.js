import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { titelStimmung, tageszeit, TITEL_LICHTER, cssFarbe } from '../src/core/TitelStimmung.js';
import { titelFxHtml } from '../src/ui/TitelFx.js';
import { DAY_NIGHT_SECONDS, SEASON_SECONDS } from '../src/core/Clock.js';
import { wetterAt } from '../src/core/Wetter.js';

const P = DAY_NIGHT_SECONDS;
const content = { maps: { revier: { city: 'kettlegate' }, moor: { city: 'wexmoor' }, ds: { city: 'dunscar' }, bh: { city: 'briarholt' }, vm: { city: 'varrowmouth' }, himmel: { city: 'himmel' } } };

/** Erste Spielzeit ab t0 (in Schritten je Tageshälfte), zu der in der Stadt das gewünschte Wetter herrscht. */
function zeitMit(city, wetter, { nacht = null, t0 = P } = {}) {
  for (let p = Math.floor(t0 / P); p < 4000; p++) {
    if (nacht !== null && (p % 2 === 1) !== nacht) continue;
    const t = p * P + P / 2;
    if (wetterAt(t, city) === wetter) return t;
  }
  throw new Error(`kein ${wetter} in ${city}`);
}

test('Ohne Spielstand keine Stimmung (Kanal-Kulisse bleibt wie sie ist)', () => {
  assert.equal(titelStimmung(null, content), null);
  assert.equal(titelStimmung({}, content), null);
  assert.equal(titelFxHtml(null), '');
});

test('Stadt und Kapitel kommen aus dem Spielstand, Himmelsstadt zählt zu Varrowmouth', () => {
  assert.equal(titelStimmung({ map: 'revier', playTime: 0 }, content).kapitel, 1);
  assert.equal(titelStimmung({ map: 'ds', playTime: 0 }, content).city, 'dunscar');
  const h = titelStimmung({ map: 'himmel', playTime: 5 * P }, content);
  assert.equal(h.city, 'varrowmouth');
  assert.equal(h.kapitel, 6);
  assert.equal(h.wetter, 'klar'); // Himmelsstadt kennt nur klares Wetter
  assert.equal(titelStimmung({ map: 'unbekannt', playTime: 0 }, content).city, 'kettlegate');
});

test('Tageszeit: Tag hell, Nacht dunkel mit hellen Laternen, Dämmerung dazwischen', () => {
  const tag = titelStimmung({ map: 'revier', playTime: P / 2 }, content);
  const nacht = titelStimmung({ map: 'revier', playTime: P * 1.5 }, content);
  assert.equal(tag.zeit, 'tag');
  assert.equal(nacht.zeit, 'nacht');
  assert.ok(nacht.tint.dunkel > tag.tint.dunkel + 0.3, `${nacht.tint.dunkel} vs ${tag.tint.dunkel}`);
  assert.ok(nacht.lichter > tag.lichter * 2);
  assert.equal(tageszeit(P - 20), 'abend');
  assert.equal(tageszeit(2 * P - 20), 'morgengrauen');
  for (let t = 0; t < 4 * P; t += 37) {
    const s = titelStimmung({ map: 'moor', playTime: t }, content);
    assert.ok(s.tint.dunkel >= 0 && s.tint.dunkel <= 0.62, 'Bild bleibt erkennbar');
  }
});

test('Wetter wie beim Speichern: Regen bringt Tropfen, Sturm Blitze nur bei vollem Licht und ohne Ruhe-Wunsch, Frost Schnee', () => {
  const tRegen = zeitMit('kettlegate', 'regen');
  const r = titelStimmung({ map: 'revier', playTime: tRegen }, content);
  assert.equal(r.wetter, 'regen');
  assert.equal(r.niederschlag.art, 'regen');
  assert.ok(r.label.includes('Regen'));
  const tSturm = zeitMit('wexmoor', 'sturm');
  assert.equal(titelStimmung({ map: 'moor', playTime: tSturm }, content).blitz, true);
  assert.equal(titelStimmung({ map: 'moor', playTime: tSturm }, content, { licht: 'sparsam' }).blitz, false);
  assert.equal(titelStimmung({ map: 'moor', playTime: tSturm }, content, { ruhe: 'sanft' }).blitz, false);
  const tFrost = zeitMit('kettlegate', 'frost');
  const f = titelStimmung({ map: 'revier', playTime: tFrost }, content);
  assert.equal(f.niederschlag.art, 'schnee');
  assert.equal(f.season, 'winter');
  // sparsam: weniger Teilchen, aus: keine
  assert.ok(titelStimmung({ map: 'revier', playTime: tRegen }, content, { stufe: 'sparsam' }).niederschlag.n < r.niederschlag.n);
  const aus = titelStimmung({ map: 'moor', playTime: tSturm }, content, { stufe: 'aus' });
  assert.equal(aus.niederschlag, null);
  assert.equal(aus.blitz, false);
  assert.equal(aus.glimmen, 0);
  assert.equal(aus.wind, null);
});

test('Jahreszeit und Wind: Dunscar treibt Asche, Sommernächte in Briarholt haben Glühwürmchen', () => {
  const tKlar = zeitMit('dunscar', 'klar', { t0: 2 * P });
  const d = titelStimmung({ map: 'ds', playTime: tKlar }, content);
  assert.ok(d.wind?.arten.some((a) => a.art === 'asche'));
  const sommer = 3 * SEASON_SECONDS;
  const t = zeitMit('briarholt', 'klar', { nacht: true, t0: sommer });
  const b = titelStimmung({ map: 'bh', playTime: t }, content);
  assert.equal(b.season, 'sommer');
  assert.equal(b.gluehwuermchen, true);
  assert.ok(b.glimmen > 0);
});

test('Ab Seq 4 mehr okkultes Glimmen', () => {
  const s9 = titelStimmung({ map: 'revier', playTime: 0 }, content);
  const s4 = titelStimmung({ map: 'revier', playTime: 0, pathway: { id: 'laterne', seq: 4 } }, content);
  assert.ok(s4.motes > s9.motes);
});

test('Laternen je Kapitelbild liegen im Bild, HTML enthält Leinwand und Lichthöfe', () => {
  for (const [city, list] of Object.entries(TITEL_LICHTER)) {
    for (const [x, y, d] of list) assert.ok(x >= 0 && x <= 480 && y >= 0 && y <= 270 && d > 0, city);
  }
  const st = titelStimmung({ map: 'ds', playTime: P * 1.5 }, content);
  const html = titelFxHtml(st);
  assert.match(html, /tf-canvas/);
  assert.equal((html.match(/tf-lampe/g) ?? []).length, TITEL_LICHTER.dunscar.length);
  assert.equal(cssFarbe(0x070914), '#070914');
});

test('Hauptmenü baut die Stimmung ein, Leinwand stoppt ohne Kulisse, Handy-Parallaxe ohne Maus', () => {
  const tm = readFileSync(new URL('../src/ui/TitleMenu.js', import.meta.url), 'utf8');
  assert.match(tm, /titelStimmung\(saved, c, fx\)/);
  assert.match(tm, /startTitelFx\(ui\.titleSceneOn, st, fx\)/);
  const fx = readFileSync(new URL('../src/ui/TitelFx.js', import.meta.url), 'utf8');
  assert.match(fx, /if \(!scene\.isConnected\) return;/);
  assert.match(fx, /document\?\.hidden/);
  const ui = readFileSync(new URL('../src/ui/Ui.js', import.meta.url), 'utf8');
  assert.match(ui, /scene\.titelFx\?\.start\(\)/);
  assert.match(ui, /pointerType !== 'mouse'/);
});
