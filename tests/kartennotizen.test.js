// Seb 2026-11-29: eigene Markierungen auf der Stadtkarte (Symbol + kurze Notiz), im Spielstand, für beide Spieler gleich.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Ui } from '../src/ui/Ui.js';
import { GameState } from '../src/core/GameState.js';
import { KARTEN_SYMBOLE, KARTEN_NOTIZ_MAX, KARTEN_NOTIZ_LAENGE, symbolSvg } from '../src/core/Kartennotizen.js';
import { loadContent, uiSource } from './helpers.js';

const content = loadContent();

test('Setzen, bearbeiten, verschieben und löschen', () => {
  const s = new GameState(content);
  assert.deepEqual(s.kartenNotizen('kettlegate'), []);
  const r = s.setzeKartenNotiz('kettlegate', { x: 100.4, y: 50, sym: 'handel', text: '  Händler mit   Moorwurz ' });
  assert.ok(r.ok);
  assert.deepEqual(s.kartenNotizen('kettlegate'), [{ id: r.notiz.id, x: 100, y: 50, sym: 'handel', text: 'Händler mit Moorwurz' }]);
  assert.ok(s.aendereKartenNotiz('kettlegate', r.notiz.id, { sym: 'gefahr', text: 'Elite!' }).ok);
  assert.ok(s.aendereKartenNotiz('kettlegate', r.notiz.id, { x: 999, y: -5 }).ok);
  const [n] = s.kartenNotizen('kettlegate');
  assert.equal(n.sym, 'gefahr');
  assert.equal(n.text, 'Elite!');
  assert.deepEqual([n.x, n.y], [474, 6], 'am Kartenrand festgehalten');
  assert.deepEqual(s.kartenNotizen('wexmoor'), [], 'jede Stadt hat ihre eigenen');
  assert.ok(s.loescheKartenNotiz('kettlegate', r.notiz.id).ok);
  assert.deepEqual(s.kartenNotizen('kettlegate'), []);
  assert.equal(s.loescheKartenNotiz('kettlegate', r.notiz.id).ok, false);
});

test('Unbekanntes Symbol, zu lange Notiz, HTML und Obergrenze', () => {
  const s = new GameState(content);
  const r = s.setzeKartenNotiz('wexmoor', { x: 10, y: 10, sym: 'quatsch', text: `<b>${'x'.repeat(80)}` });
  assert.equal(r.notiz.sym, KARTEN_SYMBOLE[0].id);
  assert.equal(r.notiz.text.length, KARTEN_NOTIZ_LAENGE);
  assert.ok(!r.notiz.text.includes('<'));
  for (let i = 1; i < KARTEN_NOTIZ_MAX; i++) assert.ok(s.setzeKartenNotiz('wexmoor', { x: i, y: i }).ok);
  const voll = s.setzeKartenNotiz('wexmoor', { x: 1, y: 1 });
  assert.equal(voll.ok, false);
  assert.match(voll.text, /Höchstens 30/);
  assert.equal(new Set(s.kartenNotizen('wexmoor').map((n) => n.id)).size, KARTEN_NOTIZ_MAX, 'eindeutige Kennungen');
  assert.equal(s.setzeKartenNotiz('../böse', { x: 1, y: 1 }).ok, false);
});

test('Im Spielstand gespeichert; alte Stände ohne Markierungen laden leer, Müll fällt weg', () => {
  const s = new GameState(content);
  s.setzeKartenNotiz('kettlegate', { x: 40, y: 60, sym: 'stern', text: 'Versteck' });
  const b = s.setzeKartenNotiz('dunscar', { x: 200, y: 100, sym: 'auge' }).notiz;
  const data = JSON.parse(JSON.stringify(s.serialize(null)));
  const t = new GameState(content);
  assert.ok(t.load(data));
  assert.deepEqual(t.kartenNotizen('kettlegate').map((n) => [n.x, n.y, n.sym, n.text]), [[40, 60, 'stern', 'Versteck']]);
  assert.equal(t.kartenNotizen('dunscar')[0].id, b.id);
  // nach dem Laden bekommen neue Markierungen keine schon vergebene Kennung
  const c = t.setzeKartenNotiz('dunscar', { x: 1, y: 1 }).notiz;
  assert.notEqual(c.id, b.id);

  const leer = new GameState(content);
  assert.deepEqual(leer.serializeKartennotizen(), {}, 'ohne Markierungen bleibt der Spielstand wie bisher');
  const alt = { ...data };
  delete alt.kartennotizen;
  delete alt.kartenNotizNr;
  assert.ok(leer.load(alt));
  assert.deepEqual(leer.kartenNotizen('kettlegate'), []);
  assert.ok(leer.load({ ...data, kartennotizen: { kettlegate: [{ id: 'm1', x: 5, y: 5 }, { id: 'm1', x: 9, y: 9 }, null, { x: 3 }], 'bad city': [{ id: 'm2' }], wexmoor: 'kaputt' } }));
  assert.equal(leer.kartenNotizen('kettlegate').length, 1);
  assert.deepEqual(Object.keys(leer.kartennotizen), ['kettlegate']);
});

test('Neues Spiel startet ohne Markierungen', () => {
  const s = new GameState(content);
  s.setzeKartenNotiz('kettlegate', { x: 1, y: 1 });
  s.reset();
  assert.deepEqual(s.kartenNotizen('kettlegate'), []);
});

test('Symbole: acht Pixelbilder 8x8, als SVG gezeichnet', () => {
  assert.equal(KARTEN_SYMBOLE.length, 8);
  for (const sy of KARTEN_SYMBOLE) {
    assert.equal(sy.px.length, 8, sy.id);
    for (const row of sy.px) assert.match(row, /^[x.]{8}$/, sy.id);
    assert.match(symbolSvg(sy.id), /^<svg [^>]*crispEdges[^>]*>.*<\/svg>$/);
  }
});

test('Stadtkarte: Knopf, Taste M, Gamepad-Fadenkreuz, Touch-Klick und Bearbeiten-Fenster', () => {
  const ui = uiSource();
  assert.match(ui, /data-act="mark"/);
  assert.match(ui, /k === 'm' && !this\.personMap\) this\.toggleMarkMode\(true\)/);
  assert.match(ui, /class="kn-edit pad-scope"/);
  assert.match(ui, /type="search" class="kn-input"/, 'Suchfeld-Typ: Online-Gast darf hineintippen');
  let handled = false;
  const h = { modal: 'travel', notizEdit: {}, notizKey() { handled = true; } };
  Ui.prototype.onKey.call(h, { key: 'Enter', target: { tagName: 'INPUT', type: 'search' }, preventDefault() {}, stopPropagation() {} });
  assert.equal(handled, false, 'Tippen in die Notiz löst keine Fenstertasten aus');
  assert.match(ui, /notizPins\(city, false\)/, 'Personenkarte zeigt die Markierungen nur an');
  const pad = readFileSync(new URL('../src/ui/MenuPad.js', import.meta.url), 'utf8');
  assert.match(pad, /h\.markMode && !h\.notizEdit/);
  assert.match(pad, /navigateMenu\(h,/, 'Kartenfenster nutzen die gemeinsam getestete Fokussteuerung');
});

test('Englische Texte vorhanden', () => {
  const en = JSON.parse(readFileSync(new URL('../src/i18n/en/kartennotizen.json', import.meta.url), 'utf8'));
  for (const k of ['Markierung setzen', 'Neue Markierung', 'Kurze Notiz (freiwillig)', 'Stern', 'Höchstens {0} Markierungen je Stadt. Lösche zuerst eine alte.']) assert.ok(en[k], k);
});
