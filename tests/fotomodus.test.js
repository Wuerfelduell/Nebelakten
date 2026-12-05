import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fotoAusschnitt, fotoFilter, fotoDateiname, fotoSpeicherFaktor, FOTO_KEY, WETTER_TEX, FOTO_ZOOMS } from '../src/ui/Fotomodus.js';
import { KEY_ACTIONS } from '../src/core/Keymap.js';

const en = JSON.parse(readFileSync(new URL('../src/i18n/en/fotomodus.json', import.meta.url), 'utf8'));

test('Ausschnitt: ganze Pixel, Zoom in Pixelstufen, nie über den Rand', () => {
  assert.deepEqual(FOTO_ZOOMS, [1, 2, 3, 4]);
  assert.deepEqual(fotoAusschnitt(480, 270, 1, 240, 135), { sx: 0, sy: 0, cw: 480, ch: 270 });
  assert.deepEqual(fotoAusschnitt(480, 270, 2, 240, 135), { sx: 120, sy: 68, cw: 240, ch: 135 });
  assert.deepEqual(fotoAusschnitt(480, 270, 2, 0, 0), { sx: 0, sy: 0, cw: 240, ch: 135 });
  assert.deepEqual(fotoAusschnitt(480, 270, 4, 9999, 9999), { sx: 360, sy: 202, cw: 120, ch: 68 });
});

const px = (r, g, b, n = 16) => { const d = new Uint8ClampedArray(n * n * 4); for (let i = 0; i < d.length; i += 4) { d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255; } return d; };

test('Filter: ohne lässt alles, Sepia wird warm, Nacht blau, Nebel heller, Vignette dunkelt den Rand', () => {
  const ohne = px(100, 120, 140);
  fotoFilter(ohne, 16, 16, {});
  assert.deepEqual([ohne[0], ohne[1], ohne[2]], [100, 120, 140]);
  const sep = fotoFilter(px(100, 120, 140), 16, 16, { filter: 'sepia' });
  const c = (8 * 16 + 8) * 4;
  assert.ok(sep[c] > sep[c + 2], 'Sepia: Rot über Blau');
  const nacht = fotoFilter(px(150, 140, 120), 16, 16, { filter: 'nacht' });
  assert.ok(nacht[c + 2] > nacht[c], 'Nacht: Blau über Rot');
  assert.ok(nacht[c] < 150);
  const nebel = fotoFilter(px(20, 20, 20), 16, 16, { filter: 'nebel' });
  assert.ok(nebel[c] > 20 && nebel[(15 * 16 + 8) * 4] >= nebel[(0 * 16 + 8) * 4], 'Nebel unten dichter');
  const vig = fotoFilter(px(200, 200, 200, 32), 32, 32, { vignette: true });
  assert.ok(vig[0] < 120, 'Ecke dunkel');
  assert.equal(vig[(16 * 32 + 16) * 4], 200, 'Mitte unverändert');
  // Alphakanal bleibt
  assert.equal(vig[3], 255);
});

test('Speichern: Dateiname mit Zeitstempel, mindestens 1920 breit', () => {
  assert.equal(fotoDateiname(new Date(2026, 10, 29, 9, 5, 7)), 'nebelakten-foto-20261129-090507.png');
  assert.equal(fotoSpeicherFaktor(480) * 480, 1920);
  assert.equal(fotoSpeicherFaktor(1920), 1);
});

test('Taste K ist in der Tastenbelegung (Spieler 1) und keine andere Aktion liegt darauf', () => {
  const a = KEY_ACTIONS.find((x) => x.id === 'p1_photo');
  assert.ok(a);
  assert.equal(a.code, FOTO_KEY);
  assert.equal(KEY_ACTIONS.filter((x) => x.code === FOTO_KEY).length, 1);
});

test('Wetter aus erfasst Überlagerungen und Stadtwetter, aber keine Lichtkegel oder Figuren', () => {
  for (const k of ['ov_regenschleier', 'ov_nebelbank', 'ov_schneefall', 'kgl_wetter', 'ae_wetter', 'wx2_wetter', 'ba_wetter', 'fog_a', 'fog_b']) assert.ok(WETTER_TEX.test(k), k);
  for (const k of ['ov_lichtkegel', 'ov_funkenflug', 'player', 'kgl_tiere', 'fog']) assert.ok(!WETTER_TEX.test(k), k);
});

test('Neue Texte stehen im EN-Wörterbuch', () => {
  const src = readFileSync(new URL('../src/ui/Fotomodus.js', import.meta.url), 'utf8');
  for (const s of ['Fotomodus', 'Standbild', 'Foto speichern', 'Beenden', 'Kamera schieben', 'Foto gespeichert', 'Ohne', 'Sepia', 'Vignette']) {
    assert.ok(src.includes(s), s);
    assert.ok(en[s], `EN fehlt: ${s}`);
  }
  for (const a of KEY_ACTIONS.filter((x) => x.id === 'p1_photo')) { assert.ok(en[a.label]); assert.ok(en[a.sub]); }
});

test('Neue Filter: Tinte druckt in drei Tönen mit Raster, Gaslicht wird warm', async () => {
  const { FOTO_FILTER } = await import('../src/ui/Fotomodus.js');
  assert.ok(FOTO_FILTER.includes('tinte') && FOTO_FILTER.includes('gaslicht'));
  const ti = fotoFilter(px(90, 90, 90), 16, 16, { filter: 'tinte' });
  const toene = new Set();
  for (let i = 0; i < ti.length; i += 4) toene.add(`${ti[i]},${ti[i + 1]},${ti[i + 2]}`);
  assert.ok(toene.size >= 2 && toene.size <= 3, 'Grau wird gerastert');
  const schwarz = fotoFilter(px(0, 0, 0), 16, 16, { filter: 'tinte' });
  assert.deepEqual([schwarz[0], schwarz[1], schwarz[2]], [30, 26, 36]);
  const weiss = fotoFilter(px(255, 255, 255), 16, 16, { filter: 'tinte' });
  assert.deepEqual([weiss[0], weiss[1], weiss[2]], [222, 210, 182]);
  const gas = fotoFilter(px(100, 120, 140), 16, 16, { filter: 'gaslicht' });
  assert.ok(gas[0] > gas[1] && gas[1] > gas[2], 'Gaslicht: Rot > Grün > Blau');
});

test('Beweisfoto-Rahmen: Unterschrift aus Ort und Tag, Maße in ganzen Pixeln', async () => {
  const { fotoUnterschrift, fotoRahmenMasse } = await import('../src/ui/Fotomodus.js');
  assert.equal(fotoUnterschrift({ ort: 'Kettlegate', jahreszeit: 'Herbst', tag: 3 }), 'Kettlegate · Herbst, Tag 3');
  assert.equal(fotoUnterschrift({ ort: 'Kettlegate' }), 'Kettlegate');
  assert.equal(fotoUnterschrift({}), '');
  const enT = (s) => ({ Herbst: 'Autumn', Tag: 'Day' }[s] ?? s);
  assert.equal(fotoUnterschrift({ ort: 'Kettlegate', jahreszeit: 'Herbst', tag: 3 }, enT), 'Kettlegate · Autumn, Day 3');
  const m = fotoRahmenMasse(480, 270);
  for (const v of Object.values(m)) assert.ok(Number.isInteger(v) && v > 0);
  assert.ok(m.unten > m.rand && m.unten < 270 / 6);
});

test('Fotomodus ausgebaut: Tasten C/H/T/⇧F, Gamepad L3/R3, Zwei-Finger-Zoom, Texte auf Englisch', async () => {
  const src = readFileSync(new URL('../src/ui/Fotomodus.js', import.meta.url), 'utf8');
  for (const k of ["KeyC: 'rahmen'", "KeyH: 'figuren'", "KeyT: 'raster'", "'filterzurueck'", "ls: 'rahmen'", "rs: 'figuren'", 'FOTO_PINCH']) assert.ok(src.includes(k), k);
  const pad = readFileSync(new URL('../src/ui/PadInput.js', import.meta.url), 'utf8');
  assert.ok(pad.includes('ls: b(10)') && pad.includes('rs: b(11)'));
  for (const s of ['Tinte', 'Gaslicht', 'Rahmen', 'Figuren', 'Gitter', 'Beweisfoto', 'Zwei Finger: Zoom', 'Filter zurück']) {
    assert.ok(src.includes(s), s);
    assert.ok(en[s], `EN fehlt: ${s}`);
  }
  // Belegte Fotomodus-Tasten kollidieren nicht untereinander
  const m = src.match(/const KEY_ACT = \{([\s\S]*?)\};/)[1];
  const codes = [...m.matchAll(/(\w+|\[FOTO_KEY\]):/g)].map((x) => x[1]);
  assert.equal(new Set(codes).size, codes.length);
});

test('Posen: drei Ermittler-Posen im Umlauf, Bilder im Spielmaßstab, Texte auf Englisch', async () => {
  const { FOTO_POSEN, naechstePose, poseKey } = await import('../src/ui/Fotomodus.js');
  const { existsSync } = await import('node:fs');
  assert.deepEqual(FOTO_POSEN.map((p) => p.id), ['hoch', 'sitzen', 'hinten']);
  assert.equal(naechstePose(null), 'hoch');
  assert.equal(naechstePose('hinten'), null);
  assert.equal(naechstePose(null, -1), 'hinten');
  assert.equal(poseKey('sitzen'), 'pose_ermittler_sitzen');
  for (const p of FOTO_POSEN) {
    const f = new URL(`../public/sprites/${p.datei}`, import.meta.url);
    assert.ok(existsSync(f), p.datei);
    const b = readFileSync(f);
    const h = b.readUInt32BE(20);
    assert.ok(h >= 28 && h <= 40, `${p.id}: ${h} px hoch, Ermittler ist 32`);
    assert.ok(en[p.name], `EN fehlt: ${p.name}`);
  }
  for (const k of ['Pose', 'Keine', 'Spiegeln', 'Pose spiegeln', 'Pose zurück']) assert.ok(en[k], `EN fehlt: ${k}`);
});
