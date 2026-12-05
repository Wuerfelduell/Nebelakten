import assert from 'node:assert/strict';
import { GameState } from '../../../src/core/GameState.js';
import { DAY_SECONDS, SEASON_SECONDS } from '../../../src/core/Clock.js';
import { uhrzeitAt } from '../../../src/core/Wetter.js';
import { loadContent, seeded } from '../../../tests/helpers.js';

const content = loadContent();
const s = new GameState(content);
const all = Object.keys(content.items);
for (const id of all) s.addItem(id, 1);
const full = JSON.stringify(s.serialize());
const loaded = new GameState(content);
assert.ok(loaded.load(JSON.parse(full)));
assert.deepEqual(loaded.inventory, s.inventory);
assert.equal(loaded.carryWeight(), s.carryWeight());
assert.ok(loaded.isOverloaded());
console.log(JSON.stringify({ verschiedeneGegenstaende: all.length, gewicht: loaded.carryWeight(), tragkraft: loaded.carryCapacity() }));

for (let day = 0; day < 48; day++) {
  for (const [offset, expected] of [[1349.999, { h: 23, m: 50 }], [1350, { h: 0, m: 0 }], [1350.001, { h: 0, m: 0 }]]) {
    s.playTime = day * DAY_SECONDS + offset;
    s.syncClock();
    assert.deepEqual(uhrzeitAt(s.playTime), expected);
    assert.ok(s.flags.has('wetter_' + s.wetter()));
  }
}
assert.equal(s.season(), 'sommer');
s.playTime = 8 * SEASON_SECONDS;
s.syncClock();
assert.equal(s.season(), 'herbst');
console.log(JSON.stringify({ mitternachtsproben: 144, jahre: 2 }));

// Der Kern der Echo-Prüfung ist vorbereitet. Vier Freigaben treffen in zufälliger
// Reihenfolge ein, der Spieler versucht dazwischen Ritual und Trank und lädt neu.
for (let seed = 1; seed <= 100; seed++) {
  const rand = seeded(seed);
  let state = new GameState(content);
  state.pathway = { id: 'echo', seq: 5, digestion: 100 };
  state.updateMaxHp();
  const r = state.ritualDef('echo', 4);
  state.addItem('trank_echo_4');
  const grants = [
    () => { for (const [id, n] of Object.entries(r.consumes ?? {})) state.addItem(id, n); },
    () => { state.money = r.tribute; },
    () => { state.wins = r.requires.min_wins; state.conclusions = content.deductions.slice(0, r.min_conclusions).map(d => d.id); },
    () => { state.flags.add(state.hgFlag('echo')); },
  ];
  let rituals = 0;
  let drinks = 0;
  for (let step = 0; step < 6; step++) {
    if (grants.length) grants.splice(Math.floor(rand() * grants.length), 1)[0]();
    state.rng = rand;
    for (let press = 0; press < 2; press++) {
      if (state.performRitual().ok) rituals++;
      if (state.drink('trank_echo_4', () => 0.99).ok) drinks++;
    }
    const next = new GameState(content);
    assert.ok(next.load(JSON.parse(JSON.stringify(state.serialize()))), 'Seed ' + seed);
    state = next;
  }
  assert.deepEqual([rituals, drinks, state.pathway.seq, state.itemCount('trank_echo_4')], [1, 1, 4, 0], 'Seed ' + seed);
}
console.log(JSON.stringify({ echoFolgen: 100, ladepunkte: 600 }));
