import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { BOSS_SZENEN, BOSS_SZENEN_AKTIV, BOSS_SZENEN_KAEMPFE, BOSS_SZENEN_ZUORDNUNG, bossSzeneBilder } from '../src/data/bossSzenen.js';

// Seb 05./06.12.2026: Boss-Zwischenszenen je Kapitel-Ordner schaltbar; nur geprüfte Ordner laufen im Spiel.
test('nur eingeschaltete Ordner landen in BOSS_SZENEN_KAEMPFE', () => {
  for (const z of Object.values(BOSS_SZENEN_KAEMPFE)) for (const key of Object.values(z)) assert.equal(BOSS_SZENEN_AKTIV[key.split('/')[0]], true, key);
  assert.equal(BOSS_SZENEN_AKTIV.k1_starling, true);
  assert.ok(Object.keys(BOSS_SZENEN_ZUORDNUNG).length >= 8);
});

test('jede zugeordnete Szene hat ihre Bilder', () => {
  for (const z of Object.values(BOSS_SZENEN_ZUORDNUNG)) for (const key of Object.values(z)) {
    assert.ok(BOSS_SZENEN[key], key);
    const b = bossSzeneBilder(key);
    for (const f of [b.bg, ...b.figur, ...b.fx, ...(b.fxStufen ?? []).map((x) => x.pfad), b.nah].filter(Boolean)) assert.ok(existsSync(`public/sprites/${f}`), f);
  }
});

test('Zwischenbilder: 11 Frames, gleiche Gesamtdauer', async () => {
  const m = await import('../src/data/bossSzenen.js');
  const key = 'k2_brandt/auftritt';
  const ohne = m.bossSzeneAblauf(key);
  m.BOSS_SZENEN[key].zwischen = true;
  try {
    assert.deepEqual(m.bossSzeneFrames(key), ['01', '01b', '02', '02b', '03', '03b', '04', '04b', '05', '05b', '06']);
    const mit = m.bossSzeneAblauf(key);
    assert.equal(mit.frames.length, 11);
    assert.ok(Math.abs(mit.ende - ohne.ende) <= 5);
  } finally { delete m.BOSS_SZENEN[key].zwischen; }
});

// Astra KU/KV (12.12.): Miriam und Miss Wren haben Auftritt + Verwandlung; die Verwandlung hängt am Gestaltwechsel (`form`)
test('Miriam und Wren: Auftritt vor dem Kampf, Verwandlung beim Gestaltwechsel', async () => {
  const { BOSS_FORMS } = await import('../src/world/assets.js');
  for (const [enc, ordner] of [['miriam', 'k1_miriam'], ['miss_wren', 'k1_wren']]) {
    assert.deepEqual(BOSS_SZENEN_KAEMPFE[enc], { vor: `${ordner}/auftritt`, form: `${ordner}/verwandlung` });
    assert.ok(BOSS_FORMS[enc], `${enc} braucht eine zweite Gestalt`);
  }
  const ablauf = readFileSync('src/world/CombatSceneAblauf.js', 'utf8');
  assert.match(ablauf, /formSzeneSpielen\(anwenden\)/);
});

test('zwischen: dicht = 21 Bilder, gleiche Gesamtdauer, fx3 als Einschlag', async () => {
  const m = await import('../src/data/bossSzenen.js');
  const key = 'k2_brandt/auftritt';
  const vorher = { ...m.BOSS_SZENEN[key] };
  const ohne = m.bossSzeneAblauf(key);
  Object.assign(m.BOSS_SZENEN[key], { zwischen: 'dicht', fx3: true });
  try {
    const fr = m.bossSzeneFrames(key);
    assert.equal(fr.length, 21);
    assert.deepEqual(fr.slice(0, 5), ['01', '01a', '01b', '01c', '02']);
    const mit = m.bossSzeneAblauf(key);
    assert.ok(Math.abs(mit.ende - ohne.ende) <= 10);
    assert.equal(mit.fx.length, 3);
    assert.equal(m.bossSzeneBilder(key).fx.length, 3);
    assert.equal(mit.ueberblenden, 60);
  } finally { m.BOSS_SZENEN[key] = vorher; }
});

test('fxStufen: true = 2 Stufen, Zahl = so viele Auf-/Abbau-Bilder', async () => {
  const m = await import('../src/data/bossSzenen.js');
  m.BOSS_SZENEN['test/x2'] = { zwischen: true, bg: 'bg', art: 'auftritt', fxStufen: true };
  m.BOSS_SZENEN['test/x4'] = { zwischen: true, bg: 'bg', art: 'auftritt', fxStufen: 4, fx3: true };
  const b2 = m.bossSzeneBilder('test/x2'), b4 = m.bossSzeneBilder('test/x4');
  assert.equal(b2.fxStufen.length, 8);
  assert.equal(b4.fxStufen.length, 4 * 4 + 4); // fx1/fx2 je auf1–4 + ab1–4, fx3 nur ab1–4
  assert.ok(b4.fxStufen.some((x) => x.pfad.endsWith('_fx1_auf4.png')));
  const a4 = m.bossSzeneAblauf('test/x4');
  const s = a4.fx[0].schritte;
  assert.deepEqual(s.map((x) => x.st), ['auf1', 'auf2', 'auf3', 'auf4', '', 'ab1', 'ab2', 'ab3', 'ab4', null]);
  assert.ok(s.every((x, i) => i === 0 || x.t >= s[i - 1].t));
  delete m.BOSS_SZENEN['test/x2']; delete m.BOSS_SZENEN['test/x4'];
});

test('fxLauf: Effekte laufen als Schleife, solange sie stehen (Seb 13.12.: zu starr)', async () => {
  const m = await import('../src/data/bossSzenen.js');
  m.BOSS_SZENEN['test/lauf'] = { zwischen: 'dicht', bg: 'bg', art: 'auftritt', fxStufen: true, fx3: true, fxLauf: 4 };
  try {
    const b = m.bossSzeneBilder('test/lauf');
    assert.ok(b.fxStufen.some((x) => x.pfad.endsWith('_fx1_l4.png')));
    assert.ok(!b.fxStufen.some((x) => x.pfad.endsWith('_fx3_l2.png')), 'fx3 ist ein kurzer Einschlag ohne Schleife');
    const a = m.bossSzeneAblauf('test/lauf');
    const sts = a.fx[0].schritte.map((s) => s.st);
    assert.deepEqual(sts.slice(0, 7), ['auf1', 'auf2', '', 'l2', 'l3', 'l4', '']);
    assert.equal(sts.at(-1), null);
    assert.equal(sts.at(-3), 'ab1');
    assert.ok(a.lauf);
  } finally { delete m.BOSS_SZENEN['test/lauf']; }
});
