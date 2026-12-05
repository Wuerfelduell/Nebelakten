// Leistung am Handy (29.11.): Culling außerhalb des Bildes, HUD schreibt nur Änderungen, Schnellleiste liest still,
// Overlays wechseln Bilder ohne Neu-Hochladen, Ortsnetz wird zwischengespeichert.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { imOff } from '../src/core/Culling.js';
import { setIf } from '../src/ui/uiShared.js';

const cam = { worldView: { x: 100, y: 50, width: 480, height: 270 } };
const obj = (x, y, w = 16, h = 32, extra = {}) => ({ x, y, displayWidth: w, displayHeight: h, scrollFactorX: 1, scrollFactorY: 1, parentContainer: null, ...extra });

test('Culling: im Bild und am Rand bleibt sichtbar, weit daneben nicht', () => {
  assert.equal(imOff(obj(300, 200), cam), false);
  assert.equal(imOff(obj(90, 40), cam), false); // knapp links oben außerhalb, Rand reicht
  assert.equal(imOff(obj(100 + 480 + 40, 200), cam), false); // Breite + Höhe Puffer
  assert.equal(imOff(obj(100 + 480 + 60, 200), cam), true);
  assert.equal(imOff(obj(300, -200), cam), true);
  assert.equal(imOff(obj(-500, 200, 1200, 40), cam), false); // breites Bild ragt hinein
});

test('Culling: Bildschirm-Objekte, Container-Kinder und Kameras ohne Ausschnitt bleiben unangetastet', () => {
  assert.equal(imOff(obj(-900, -900, 16, 16, { scrollFactorX: 0, scrollFactorY: 0 }), cam), false);
  assert.equal(imOff(obj(-900, -900, 16, 16, { parentContainer: {} }), cam), false);
  assert.equal(imOff(obj(-900, -900), { worldView: { x: 0, y: 0, width: 0, height: 0 } }), false);
  assert.equal(imOff(obj(-900, -900), null), false);
});

test('setIf schreibt nur bei Änderung', () => {
  let writes = 0;
  const el = { _v: '', get innerHTML() { return this._v; }, set innerHTML(v) { writes++; this._v = v; } };
  assert.equal(setIf(el, 'innerHTML', '<b>a</b>'), true);
  assert.equal(setIf(el, 'innerHTML', '<b>a</b>'), false);
  assert.equal(setIf(el, 'innerHTML', '<b>b</b>'), true);
  assert.equal(writes, 2);
  assert.equal(setIf(null, 'title', 'x'), false);
});

test('Schnellleiste und Gestalt-Platz lesen Spieler 2 still (keine Dauerschleife über hp/composure/party)', () => {
  const src = readFileSync(new URL('../src/ui/UiHud.js', import.meta.url), 'utf8');
  const slots = src.slice(src.indexOf('  talentSlots(n) {'), src.indexOf('  updateTalentBar() {'));
  assert.ok(!/this\.as\(/.test(slots), 'talentSlots/formSlot dürfen nicht über as() (mit Meldungen) lesen');
  assert.match(slots, /this\.asQuiet\(/);
  const ui = readFileSync(new URL('../src/ui/Ui.js', import.meta.url), 'utf8');
  assert.match(ui, /state\.on\(ev, \(\) => this\.updateP2Soon\(\)\)/);
});

test('Overlay-Lagen wechseln Bilder per Sichtbarkeit statt setFrame', () => {
  const src = readFileSync(new URL('../src/world/OverlayFx.js', import.meta.url), 'utf8');
  const upd = src.slice(src.indexOf('  update(delta) {'), src.indexOf('  clear() {'));
  assert.ok(!upd.includes('setFrame('));
});

test('Ortsnetz (nextHop) erkennt neue Türen trotz Zwischenspeicher', async () => {
  const { nextHop } = await import('../src/core/Guide.js');
  const content = { travel: [], maps: { a: { interactables: [{ kind: 'door', id: 'd_ab', to: 'b' }] }, b: { interactables: [] }, c: { interactables: [] } } };
  assert.equal(nextHop(content, 'a', 'b')?.via, 'd_ab');
  assert.equal(nextHop(content, 'a', 'c'), null);
  content.maps.b.interactables.push({ kind: 'door', id: 'd_bc', to: 'c' });
  assert.equal(nextHop(content, 'a', 'c')?.via, 'd_ab');
});
