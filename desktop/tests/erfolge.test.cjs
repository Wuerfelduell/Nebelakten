const test = require('node:test');
const assert = require('node:assert/strict');

test('Echte Erfolge werden synchronisiert, Testmodus-Stände lösen keine Steam-Erfolge aus', async t => {
  const { GameState } = await import('../../src/core/GameState.js');
  const { loadContent } = await import('../../tests/helpers.js');
  const content = loadContent();
  const { ERFOLGE } = await import('../../src/data/erfolge.js');
  const { setErfolgBackend, resetErfolgeProfile } = await import('../../src/core/Erfolge.js');
  resetErfolgeProfile();
  t.after(() => { setErfolgBackend(null); resetErfolgeProfile(); });
  const echt = new GameState(content);
  echt.flags.add('case_01_closed');
  echt.checkErfolge();
  const sync = [], neu = [];
  setErfolgBackend({ unlock: api => neu.push(api), sync: apis => sync.push(...apis) }, ERFOLGE);
  assert.ok(sync.includes('ACH_FALL_1'));
  const probe = new GameState(content);
  probe.testmodus = true;
  probe.flags.add('case_09_closed');
  probe.checkErfolge();
  assert.deepEqual(neu, []);
  echt.flags.add('case_09_closed');
  echt.checkErfolge();
  assert.ok(neu.includes('ACH_FALL_9'));
});
