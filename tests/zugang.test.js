import { worldSource, combatSceneSource } from './quelltext.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { zugang, setZugang, stepZugang, kampfJetzt, kameraDaempfen, anwenden, _resetZugang, ZUGANG } from '../src/core/Zugang.js';
import { WINDOW, QTE } from '../src/core/Combat.js';

// Barrierefreiheit (Optionen → Barrierefreiheit): nur Darstellung und Zeitgefühl, keine Werte
const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)) };

test('Standard: alles aus/normal, Einstellungen bleiben gespeichert', () => {
  store.clear(); _resetZugang();
  assert.deepEqual(zugang(), { text: 'normal', bild: 'auto', pad: 'auto', farbe: 'aus', ruhe: 'voll', tempo: 'normal', kontrast: 'aus', lesen: 'normal', klang: 'aus', tipps: 'an' });
  setZugang('text', 'gross');
  setZugang('tempo', 'langsam');
  setZugang('farbe', 'quatsch'); // ungültig: bleibt
  _resetZugang();
  assert.equal(zugang().text, 'gross');
  assert.equal(zugang().tempo, 'langsam');
  assert.equal(zugang().farbe, 'aus');
  assert.equal(stepZugang('farbe'), 'an');
  assert.equal(stepZugang('ruhe', -1), 'aus');
});

test('Klassen am <html>', () => {
  store.clear(); _resetZugang();
  const cls = new Set();
  const root = { classList: { toggle: (c, on) => (on ? cls.add(c) : cls.delete(c)) } };
  setZugang('text', 'sehrgross'); setZugang('farbe', 'an'); setZugang('ruhe', 'sanft');
  anwenden(root);
  assert.deepEqual([...cls].sort(), ['cvd', 'fx-sanft', 'ts-sehrgross']);
  setZugang('kontrast', 'an');
  anwenden(root);
  assert.ok(cls.has('hk'));
});

test('Kampftempo: Kampfuhr läuft langsamer, stetig beim Umschalten', () => {
  store.clear(); _resetZugang();
  const a = kampfJetzt(1000);
  assert.equal(kampfJetzt(2000) - a, 1000);
  setZugang('tempo', 'langsam');
  const b = kampfJetzt(2000);
  assert.equal(b - a, 1000, 'kein Sprung beim Umschalten');
  assert.equal(kampfJetzt(3000) - b, 750);
  setZugang('tempo', 'sehrlangsam');
  const c = kampfJetzt(3000);
  const d = kampfJetzt(4000);
  assert.ok(Math.abs(d - c - 550) < 1e-6);
  assert.equal(kampfJetzt(3900), d, 'läuft nie rückwärts');
});

test('Werte bleiben: Abwehrfenster und Taktleiste unverändert', () => {
  assert.deepEqual(WINDOW, { parry: 80, dodge: 140 });
  assert.deepEqual(QTE.dur, [950, 750]);
});

test('Kamera: Wackeln und Blitze gedämpft, Callbacks bleiben', () => {
  store.clear(); _resetZugang();
  const calls = [];
  class Cam {
    constructor() { this.flashEffect = { alpha: 1, isRunning: false }; }
    shake(d, i) { calls.push(['shake', d, i]); return this; }
    flash(d) { calls.push(['flash', d, this.flashEffect.alpha]); return this; }
  }
  kameraDaempfen(Cam);
  kameraDaempfen(Cam); // doppelt: nur einmal gepatcht
  const c = new Cam();
  c.shake(100, 0.01); c.flash(200);
  setZugang('ruhe', 'sanft'); c.shake(100, 0.01); c.flash(200);
  setZugang('ruhe', 'aus'); c.shake(100, { x: 0.02, y: 0.01 }); c.flash(200);
  assert.deepEqual(calls[0], ['shake', 100, 0.01]);
  assert.deepEqual(calls[1], ['flash', 200, 1]);
  assert.ok(Math.abs(calls[2][2] - 0.003) < 1e-9);
  assert.equal(calls[3][2], 0.35);
  assert.deepEqual(calls[4][2], { x: 0, y: 0 });
  assert.equal(calls[5][2], 0);
});

test('Menütexte haben englische Übersetzung', () => {
  const en = JSON.parse(readFileSync(new URL('../src/i18n/en/titelmenue.json', import.meta.url), 'utf8'));
  for (const k of Object.keys(ZUGANG)) for (const n of Object.values(ZUGANG[k].namen)) assert.ok(en[n], `EN fehlt: ${n}`);
  for (const t of ['Barrierefreiheit', 'Textgröße:', 'Farbhilfe:', 'Wackeln und Blitze:', 'Kampftempo:']) assert.ok(en[t], `EN fehlt: ${t}`);
});

test('Lesezeit: Meldungen, Sprechblasen und Zwischenszenen länger, nie kürzer', async () => {
  store.clear(); _resetZugang();
  const { lesedauer } = await import('../src/core/Zugang.js');
  const { zeilenDauer } = await import('../src/ui/Zwischenszene.js');
  const kurz = zeilenDauer('Ein Satz.');
  assert.equal(lesedauer(3200), 3200);
  setZugang('lesen', 'lang');
  assert.ok(lesedauer(3200) > 5000);
  assert.ok(zeilenDauer('Ein Satz.') > kurz);
  setZugang('lesen', 'sehrlang');
  assert.ok(lesedauer(3200) > lesedauer(2000));
  const ui = readFileSync(new URL('../src/ui/Ui.js', import.meta.url), 'utf8');
  assert.match(ui, /lesedauer\(3200\)/, 'Meldungen nutzen die Lesezeit');
  for (const [f, text] of [['world/WorldScene.js', worldSource()], ['world/VarrowmouthLife.js'], ['world/CombatScene.js', combatSceneSource()], ['world/DunscarPassanten.js']]) {
    assert.match(text ?? readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8'), /delay: lesedauer\(/, `${f}: Sprechblase nutzt die Lesezeit`);
  }
});

test('Klang-Hinweise: nur wenn an, Klang spielt trotzdem, jeder Hinweis ist ein echter Klang und übersetzt', async () => {
  store.clear(); _resetZugang();
  const { KLANG_HINWEISE, klangHinweiseVerdrahten } = await import('../src/core/KlangHinweise.js');
  const { klangHinweiseAn } = await import('../src/core/Zugang.js');
  const gespielt = [];
  const gezeigt = [];
  const audio = { play: (id) => { gespielt.push(id); return id; } };
  klangHinweiseVerdrahten(audio, (t) => gezeigt.push(t), klangHinweiseAn);
  klangHinweiseVerdrahten(audio, (t) => gezeigt.push(t), klangHinweiseAn); // doppelt verdrahten: harmlos
  assert.equal(audio.play('polizei_pfeife'), 'polizei_pfeife');
  assert.deepEqual(gezeigt, []);
  setZugang('klang', 'an');
  audio.play('polizei_pfeife'); audio.play('ui_klick');
  assert.deepEqual(gezeigt, ['Polizeipfeife']);
  assert.deepEqual(gespielt, ['polizei_pfeife', 'polizei_pfeife', 'ui_klick']);
  const ids = new Set();
  const dir = new URL('../public/audio/', import.meta.url);
  const { readdirSync } = await import('node:fs');
  for (const f of readdirSync(dir).filter((n) => /^manifest-(sfx|klang).*\.json$/.test(n))) {
    const m = JSON.parse(readFileSync(new URL(f, dir), 'utf8'));
    const s = m.sounds ?? m.klaenge ?? {};
    for (const k of Array.isArray(s) ? s.map((x) => x.id) : Object.keys(s)) ids.add(k);
  }
  const en = JSON.parse(readFileSync(new URL('../src/i18n/en/klanghinweise.json', import.meta.url), 'utf8'));
  for (const [id, text] of Object.entries(KLANG_HINWEISE)) {
    assert.ok(ids.has(id), `${id}: Klang gibt es`);
    assert.ok(en[text], `${text}: englische Fassung`);
  }
});

test('Optionsmenü: jede Einstellung mit Text und englischer Fassung', () => {
  const menu = readFileSync(new URL('../src/ui/TitleMenu.js', import.meta.url), 'utf8');
  const en = JSON.parse(readFileSync(new URL('../src/i18n/en/titelmenue.json', import.meta.url), 'utf8'));
  for (const k of Object.keys(ZUGANG)) {
    const m = menu.match(new RegExp(`\\b${k}: \\['([^']+)', '([^']+)'\\]`));
    assert.ok(m, `${k}: Menütext`);
    assert.ok(en[m[1]] && en[`${m[1]}:`] && en[m[2]], `${k}: englisch`);
    for (const n of Object.values(ZUGANG[k].namen)) assert.ok(en[n], `${n}: englisch`);
  }
});
