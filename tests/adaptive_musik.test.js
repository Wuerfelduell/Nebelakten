import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { compileStueck, parseNoten, midi } from '../src/core/MusicSynth.js';
import {
  noteName, schaetzeTonart, kampfLage, intensitaet, dichteStufe, lageArt, blendeFuer, STADT_SCHICHTEN, stadtSchicht, pulsSchicht,
  siegFigur, schichtPegel, pulsPegel, treiber,
} from '../src/core/AdaptiveMusik.js';
import { MusicDirector } from '../src/core/MusicDirector.js';

const bank = JSON.parse(readFileSync(new URL('../public/audio/musik/instrumente.json', import.meta.url), 'utf8'));
const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('Adaptive Musik: Notennamen sind die Umkehrung von midi()', () => {
  for (let m = 12; m < 120; m++) assert.equal(midi(noteName(m)), m);
});

test('Adaptive Musik: Tonart wird aus den Noten eines Stücks geschätzt', () => {
  const ev = (names) => names.map((n) => ({ pitches: [midi(n)], duration: 0.5 }));
  assert.deepEqual(schaetzeTonart(ev(['a3', 'c4', 'e4', 'a4', 'e3', 'a3', 'b3', 'c4', 'd4', 'e4', 'a2', 'a2'])), { grundton: 9, moll: true });
  assert.deepEqual(schaetzeTonart(ev(['g3', 'b3', 'd4', 'g4', 'd3', 'g3', 'a3', 'b3', 'c4', 'd4', 'g2', 'g2'])), { grundton: 7, moll: false });
  // echtes Stück: Kampfmusik aus dem Basispaket
  const kampf = JSON.parse(src('public/audio/musik/kampf.json'));
  const t = schaetzeTonart(compileStueck(kampf, bank).events);
  assert.ok(t.grundton >= 0 && t.grundton < 12);
  assert.deepEqual(schaetzeTonart([]), { grundton: 0, moll: true });
});

test('Adaptive Musik: Kampflage liest Boss, Phase, Gruppen und den schwächsten Spieler', () => {
  const combat = {
    foes: [{ enc: { boss: true }, enemy: { hp: 400, maxHp: 1000 }, phased: true }, { enc: {}, enemy: { hp: 0, maxHp: 100 } }, { enc: {}, enemy: { hp: 50, maxHp: 100 } }],
    fighters: { 1: { down: false }, 2: { down: false } }, outcome: null,
  };
  const lage = kampfLage(combat, { hp: 90, maxHp: 100, p2: { hp: 20, maxHp: 100 } });
  assert.deepEqual(lage, { boss: true, elite: false, phase: true, gegner: 2, bossLeben: 0.4, leben: 0.2, ausgang: null });
  // liegt Spieler 2 am Boden, zählt nur Spieler 1
  assert.equal(kampfLage({ ...combat, fighters: { 1: {}, 2: { down: true } } }, { hp: 90, maxHp: 100, p2: { hp: 0, maxHp: 100 } }).leben, 0.9);
  assert.equal(kampfLage(null, {}), null);
});

test('Adaptive Musik: Intensität steigt mit Boss, Phase und niedrigen Leben', () => {
  assert.equal(intensitaet(null), 0);
  assert.equal(intensitaet(null, { mode: 'streife' }), 0.2);
  const normal = intensitaet({ gegner: 1, leben: 1 });
  const boss = intensitaet({ boss: true, gegner: 1, leben: 1, bossLeben: 1 });
  const bossHalb = intensitaet({ boss: true, gegner: 1, leben: 1, bossLeben: 0.4 });
  const phase = intensitaet({ boss: true, phase: true, gegner: 1, leben: 1, bossLeben: 0.4 });
  const knapp = intensitaet({ gegner: 1, leben: 0.15 });
  assert.equal(normal, 0.4);
  assert.ok(normal < boss && boss < bossHalb && bossHalb < phase, `${normal} ${boss} ${bossHalb} ${phase}`);
  assert.ok(knapp >= 0.75, `knapp ${knapp}`);
  assert.equal(intensitaet({ boss: true, phase: true, gegner: 3, leben: 0.05 }), 1);
  assert.equal(intensitaet({ gegner: 1, leben: 1, ausgang: 'won' }), 0.3, 'entschiedener Kampf klingt ab');
  assert.deepEqual([0, 0.4, 0.69, 0.7, 1].map(dichteStufe), [0, 1, 1, 2, 2]);
  assert.equal(pulsPegel(0.5), 0);
  assert.equal(pulsPegel(1), 1);
  assert.ok(schichtPegel('kampf', 1) > schichtPegel('kampf', 0.4) && schichtPegel('kampf', 0.4) > schichtPegel('erkundung', 0));
  assert.equal(schichtPegel('ereignis', 1), 0);
  assert.equal(treiber('erkundung', 1), 1);
  assert.ok(treiber('kampf', 1) <= 1.18 + 1e-9);
});

test('Adaptive Musik: Übergänge – in den Kampf schnell, heraus lang, nach Niederlage am längsten', () => {
  assert.equal(lageArt({ title: true }), 'titel');
  assert.equal(lageArt({ combat: {} }, true), 'ereignis');
  assert.equal(lageArt({ combat: {} }), 'kampf');
  assert.equal(lageArt({ ritual: 'traum' }), 'ritual');
  assert.equal(lageArt({}), 'erkundung');
  const rein = blendeFuer('erkundung', 'kampf');
  const raus = blendeFuer('kampf', 'erkundung', { ausgang: 'won' });
  assert.ok(rein < 1 && raus >= 3, `${rein} ${raus}`);
  assert.ok(blendeFuer('kampf', 'erkundung', { ausgang: 'lost' }) > raus);
  assert.ok(blendeFuer('kampf', 'ereignis') < 1, 'Siegstück setzt sofort ein');
});

test('Adaptive Musik: jede Stadtschicht übersetzt in allen Taktarten, Tonarten und Dichten', () => {
  for (const city of Object.keys(STADT_SCHICHTEN)) {
    for (const takt of [[4, 4], [3, 4], [6, 8], [2, 4], [5, 4], [7, 8]]) {
      for (const dichte of [0, 1, 2]) {
        for (const grundton of [0, 5, 11]) {
          const s = stadtSchicht(city, { bpm: 110, takt, tonart: { grundton }, dichte });
          const c = compileStueck(s, bank); // wirft bei falscher Länge, unbekanntem Instrument oder Ton
          assert.ok(c.duration > 0, `${city} ${takt} ${dichte}`);
          for (const e of c.events) for (const p of e.pitches) assert.ok(p >= 24 && p <= 96, `${city}: Ton ${p} außerhalb des Bereichs`);
        }
      }
    }
    // im Kampf dichter als beim Erkunden
    const n = (d) => compileStueck(stadtSchicht(city, { bpm: 100, takt: [4, 4], dichte: d }), bank).events.length;
    assert.ok(n(2) > n(0), `${city}: Bedrängnis dichter als Ruhe`);
  }
  assert.equal(stadtSchicht('reise_irgendwo'), null);
  // Stadtschichten nutzen nur Grundton, Quinte und Oktave: konsonant zu jedem Stück
  const s = stadtSchicht('briarholt', { tonart: { grundton: 2 }, dichte: 2 });
  for (const e of compileStueck(s, bank).events) for (const p of e.pitches) assert.ok([2, 9].includes(p % 12), `Ton ${noteName(p)}`);
});

test('Adaptive Musik: Herzschlag und Siegesfigur übersetzen', () => {
  for (const takt of [[4, 4], [3, 4], [6, 8]]) for (const bpm of [70, 150]) assert.ok(compileStueck(pulsSchicht({ bpm, takt }), bank).events.length >= 1);
  for (const city of [...Object.keys(STADT_SCHICHTEN), null]) {
    const c = compileStueck(siegFigur(city, { tonart: { grundton: 4 } }), bank);
    assert.equal(c.score.loop, false);
    assert.ok(c.duration < 5, 'kurz');
  }
  assert.doesNotThrow(() => parseNoten(stadtSchicht('dunscar', { dichte: 2 }).muster.m_c.noten, 16));
});

/** Attrappe des MusicSynth: zeichnet Stücke, Schichten und Färbung auf. */
function fakeSynth() {
  const calls = { spiele: [], schicht: [], einmal: [], faerbe: [] };
  const synth = {
    zuordnung: { kampf: { standard: 'kampf', boss_kapitel1: 'boss' }, ereignisse: { sieg: 'sieg', traum: 'traum' } },
    tracks: new Map(['kettlegate_tag', 'kampf', 'boss', 'sieg', 'traum'].map((id) => [id, { score: { loop: true } }])),
    current: null,
    lautstaerke: 0,
    async spiele(id, opts) {
      calls.spiele.push([id, opts.blende]);
      synth.current = { retired: false, data: { score: { id, bpm: 120, takt: [4, 4] }, events: [{ pitches: [57], duration: 1 }, { pitches: [64], duration: 1 }, { pitches: [60], duration: 1 }] } };
    },
    schicht(name, score, opts) { calls.schicht.push([name, score?.id ?? null, opts?.pegel ?? 0]); },
    einmal(score) { calls.einmal.push(score.id); },
    faerbe(f) { calls.faerbe.push(f); },
  };
  return { synth, calls };
}

test('Adaptive Musik: der MusicDirector legt Schichten an, blendet sie bei Ereignissen ab und spielt die Siegesfigur', async () => {
  const levels = { master: 1, musik: 1, schichten: 1 };
  const d = new MusicDirector({ audio: { levels }, base: '/' });
  const { synth, calls } = fakeSynth();
  d.synth = synth;
  const base = { map: 'altmarkt', city: 'kettlegate', playTime: 0, outdoor: true };
  d.update(base);
  await Promise.resolve();
  assert.deepEqual(calls.spiele.at(-1), ['kettlegate_tag', 1.5]);
  d.update(base);
  const stadt = calls.schicht.filter(([n]) => n === 'stadt').at(-1);
  assert.match(stadt[1], /^schicht_kettlegate_120_4_4_\d+_0$/, 'Erkundung: ruhige Stadtschicht');
  assert.ok(stadt[2] > 0);
  // Kampf: kurze Blende, dichtere Schicht, Herzschlag bei niedrigen Leben
  const lage = { boss: false, elite: false, phase: false, gegner: 1, bossLeben: 1, leben: 0.1, ausgang: null };
  d.update({ ...base, combat: { id: 'taschendieb', enc: {}, lage } });
  await Promise.resolve();
  assert.deepEqual(calls.spiele.at(-1), ['kampf', 0.6]);
  d.update({ ...base, combat: { id: 'taschendieb', enc: {}, lage } });
  assert.ok(d.intensitaet >= 0.7);
  assert.match(calls.schicht.filter(([n]) => n === 'stadt').at(-1)[1], /_2$/, 'Bedrängnis: Dichte 2');
  assert.ok(calls.schicht.filter(([n]) => n === 'puls').at(-1)[2] > 0.5, 'Herzschlag hörbar');
  assert.ok(calls.faerbe.at(-1).treiber > 1 && calls.faerbe.at(-1).ton < 20000, 'angehoben und gedämpft');
  // Sieg: Figur, lange Blende zurück
  d.update({ ...base, combat: { id: 'taschendieb', enc: {}, lage: { ...lage, leben: 0.5, ausgang: 'won' } } });
  d.update(base);
  assert.equal(calls.einmal.length, 1);
  assert.match(calls.einmal[0], /^schicht_sieg_kettlegate_/);
  assert.deepEqual(calls.spiele.at(-1), ['kettlegate_tag', 3.5]);
  // Traum (Ereignisstück): alle Schichten aus, Färbung neutral
  d.cue('traum', 30);
  d.update(base);
  await Promise.resolve();
  d.update(base);
  assert.equal(calls.spiele.at(-1)[0], 'traum');
  assert.deepEqual(calls.schicht.slice(-2).map(([n, id]) => [n, id]), [['stadt', null], ['puls', null]]);
  assert.deepEqual(calls.faerbe.at(-1), { treiber: 1, ton: 20000 });
});

test('Adaptive Musik: Schichtregler 0 schaltet Schichten und Siegesfigur ab, die Lautstärke bleibt beim Bus', async () => {
  const d = new MusicDirector({ audio: { levels: { master: 1, musik: 1, schichten: 0 } }, base: '/' });
  const { synth, calls } = fakeSynth();
  d.synth = synth;
  const base = { map: 'altmarkt', city: 'kettlegate', playTime: 0, outdoor: true };
  d.update(base); await Promise.resolve(); d.update(base);
  d.update({ ...base, combat: { id: 'x', enc: {}, lage: { gegner: 1, leben: 1, ausgang: 'won' } } }); await Promise.resolve();
  d.update(base);
  assert.ok(calls.schicht.every(([, id]) => id === null), 'keine Schicht');
  assert.equal(calls.einmal.length, 0);
  // Ohne Angabe (alte Einstellungen) sind Schichten voll an
  assert.equal(new MusicDirector({ audio: { levels: { master: 1, musik: 1 } }, base: '/' }).regler, 1);
});

test('Adaptive Musik: verdrahtet in main.js, Optionen und Englisch', () => {
  assert.match(src('src/main.js'), /lage: kampfLage\(combat\.combat, state\)/);
  assert.match(src('src/core/Audio.js'), /schichten: 1/);
  assert.equal((src('src/ui/TitleMenu.js').match(/slider\('schichten', 'Dynamische Musik'/g) ?? []).length, 2, 'Hauptmenü und Pausenmenü');
  assert.equal(JSON.parse(src('src/i18n/en/titelmenue.json'))['Dynamische Musik'], 'Dynamic music');
});
