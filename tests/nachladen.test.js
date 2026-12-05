import test from 'node:test';
import assert from 'node:assert/strict';

// Kampfbilder nach dem Start nachladen (src/world/Nachladen.js): mit nachgebautem <img> und Texturverwaltung
test('Nachladen: vormerken, im Hintergrund holen, Kampf wartet auf alles, Szenen-Loader hat Vorrang', async () => {
  const added = new Map();
  globalThis.window = {};
  globalThis.Image = class { set src(u) { this._src = u; setTimeout(() => (u.includes('kaputt') ? this.onerror() : this.onload()), 1); } get src() { return this._src; } };
  const { vormerken, startHintergrund, alles, komplett, inLoader, nachladeInfo, nachladenAn } = await import('../src/world/Nachladen.js');
  assert.equal(nachladenAn(), true);
  const textures = {
    exists: (k) => added.has(k),
    addImage: (k, img) => added.set(k, ['image', img.src]),
    addSpriteSheet: (k, img, cfg) => added.set(k, ['sheet', img.src, cfg]),
  };
  const game = { textures };
  for (let i = 0; i < 20; i++) vormerken(`enemy_${i}`, `./sprites/battle/enemy_${i}.png`, { frameWidth: 48, frameHeight: 48 });
  vormerken('bg_x', './sprites/battle/bg_x.png');
  vormerken('bg_kaputt', './sprites/battle/bg_kaputt.png');
  // die Welt lädt die Streuner ihrer Karte selbst über den Phaser-Loader
  const queued = [];
  const handlers = {};
  const scene = { textures, load: { spritesheet: (k, u, f) => queued.push([k, u, f]), image: (k, u) => queued.push([k, u]), once: (ev, fn) => { handlers[ev] = fn; } } };
  inLoader(scene, ['enemy_3', 'enemy_3', 'gibts_nicht']);
  assert.deepEqual(queued, [['enemy_3', './sprites/battle/enemy_3.png', { frameWidth: 48, frameHeight: 48 }]]);
  startHintergrund(game);
  let stand = null;
  const warten = alles(game, (da, gesamt) => { stand = [da, gesamt]; });
  added.set('enemy_3', ['phaser']); // Phaser trägt es selbst ein
  handlers.complete();
  await warten;
  assert.equal(komplett(), true);
  assert.equal(added.get('enemy_3')[0], 'phaser', 'was der Szenen-Loader holt, trägt das Nachladen nicht doppelt ein');
  assert.deepEqual(added.get('enemy_7'), ['sheet', './sprites/battle/enemy_7.png', { frameWidth: 48, frameHeight: 48 }]);
  assert.deepEqual(added.get('bg_x'), ['image', './sprites/battle/bg_x.png']);
  assert.equal(added.has('bg_kaputt'), false, 'kaputtes Bild: der Kampf wartet nicht ewig darauf');
  assert.equal(nachladeInfo().da, nachladeInfo().gesamt);
  assert.ok(stand === null || stand[1] >= 21);
  delete globalThis.window;
  delete globalThis.Image;
});
