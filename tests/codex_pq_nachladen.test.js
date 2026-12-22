import test from 'node:test';
import assert from 'node:assert/strict';

test('Hintergrund prüft den geladenen Präfix nicht für jedes Bild erneut', async t => {
  globalThis.window = {};
  const starts = [], da = new Set();
  globalThis.Image = class {
    set src(url) { starts.push(url); queueMicrotask(() => this.onload()); }
  };
  t.after(() => { delete globalThis.window; delete globalThis.Image; });
  let abfragen = 0;
  const textures = {
    exists(k) { abfragen++; return da.has(k); },
    addImage(k) { da.add(k); },
  };
  const loader = await import('../src/world/Nachladen.js?pq');
  const keys = Array.from({ length: 240 }, (_, i) => 'bild' + i);
  for (const k of keys) loader.vormerken(k, k);
  let fertig;
  loader.inLoader({ textures, load: {
    image() {}, once(event, callback) { fertig = callback; },
  } }, ['bild0', 'bild1']);
  loader.startHintergrund({ textures });
  assert.deepEqual(starts, keys.slice(2, 8));
  da.add('bild1');
  fertig(); // bild0 blieb beim Szenen-Loader aus und muss nachgeholt werden
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(starts, [...keys.slice(2, 8), 'bild0', ...keys.slice(8)]);
  assert.equal(da.size, keys.length);
  assert.equal(loader.komplett(), true);
  assert.ok(abfragen < 20 * keys.length, abfragen + ' Texturabfragen');
  // Auch eine entladene Textur am Listenanfang muss wieder erreichbar sein.
  da.delete('bild2');
  await loader.alles({ textures });
  assert.equal(starts.at(-1), 'bild2');
  assert.equal(da.size, keys.length);
});
