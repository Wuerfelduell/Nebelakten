import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { createRequire, Module } from 'node:module';

test('Weltneustart und direkte Zerstörung geben das Ritual jeweils einmal frei', async (t) => {
  // Phaser setzt einen Browser voraus. Der Ritual-Konstruktor braucht nur die Dienste der Szene.
  const require = createRequire(import.meta.url);
  const pfad = require.resolve('phaser');
  const original = require.cache[pfad];
  require.cache[pfad] = new Module(pfad);
  require.cache[pfad].loaded = true;
  t.after(() => { if (original) require.cache[pfad] = original; else delete require.cache[pfad]; });
  const { HalbgottRitual } = await import('../src/world/HalbgottRitual.js');

  const events = new EventEmitter();
  const abmelden = t.mock.fn(), stopLoop = t.mock.fn();
  const szene = {
    events, state: { on: () => abmelden },
    add: { graphics: () => ({ setDepth() {} }) },
    input: { keyboard: { addKeys: () => ({}) } },
    registry: { get: () => ({ stopLoop }) },
  };
  for (let i = 0; i < 4; i++) {
    new HalbgottRitual(szene);
    events.emit('shutdown');
  }
  assert.equal(events.listenerCount('destroy'), 0);
  assert.equal(abmelden.mock.callCount(), 4);
  assert.equal(stopLoop.mock.callCount(), 4);

  new HalbgottRitual(szene);
  events.emit('destroy');
  assert.equal(events.listenerCount('shutdown'), 0);
  assert.equal(abmelden.mock.callCount(), 5);
  assert.equal(stopLoop.mock.callCount(), 4);
});
