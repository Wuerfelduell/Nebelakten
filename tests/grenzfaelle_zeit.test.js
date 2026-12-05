import test from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { loadContent } from './helpers.js';
import { DAY_NIGHT_SECONDS, SEASON_SECONDS } from '../src/core/Clock.js';
const content = loadContent();

test('Speichern direkt vor dem Jahreswechsel zieht weder Saison noch einmalige Saisonwirkung vor', () => {
  const s = new GameState(content);
  s.playTime = 4 * SEASON_SECONDS - 0.125;
  s.syncClock();
  s.flags.add('fs_test_wirkung_1_genutzt');
  const next = new GameState(content);
  next.load(JSON.parse(JSON.stringify(s.serialize())));
  assert.equal(next.season(), 'sommer');
  assert.ok(next.flags.has('fs_test_wirkung_1_genutzt'));
  next.tick(0.125);
  assert.equal(next.season(), 'herbst');
  assert.ok(!next.flags.has('fs_test_wirkung_1_genutzt'));
});

for (const tick of ['tick', 'tickClock']) {
  test('Wetterflag folgt der Uhr auch im Grenzframe: ' + tick, () => {
    const s = new GameState(content);
    for (let half = 1; half <= 48; half++) {
      s.playTime = half * DAY_NIGHT_SECONDS - 0.125;
      s.syncClock();
      s.wetterTick();
      s[tick](0.25);
      assert.ok(s.flags.has('wetter_' + s.wetter()), 'Halbtag ' + half + ', erwartet ' + s.wetter());
      assert.equal(s.flags.has('nebelnacht'), s.nebelnacht());
    }
  });
}

test('Benannter Einstieg bleibt beim Speichern zwischen Reise und Spieleraufbau erhalten', () => {
  const s = new GameState(content);
  const door = Object.values(content.maps).flatMap(m => m.interactables ?? [])
    .find(d => d.to && d.spawn && d.spawn !== 'default' && content.maps[d.to]?.spawns?.[d.spawn]);
  assert.ok(door);
  s.map = door.to;
  s.spawn = door.spawn;
  const next = new GameState(content);
  next.load(JSON.parse(JSON.stringify(s.serialize(null))));
  assert.deepEqual(content.maps[next.map].spawns[next.spawn ?? 'default'], content.maps[s.map].spawns[door.spawn], door.to + '/' + door.spawn);
});
