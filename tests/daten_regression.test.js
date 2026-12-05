import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { Audio } from '../src/core/Audio.js';
import { MusicDirector } from '../src/core/MusicDirector.js';

test('Titelmenü wartet auf das Basis-Manifest und spielt danach die Titelmusik', () => {
  const director = new MusicDirector();
  const played = [];
  director.synth = {
    tracks: new Map([['ds_stadt_tag', {}]]), zuordnung: {},
    spiele: async (id) => { played.push(id); },
  };
  const ctx = { title: true, titleTrack: 'titel_k6' };
  director.update(ctx);
  assert.deepEqual(played, []);
  director.synth.tracks.set('titel', {});
  director.update(ctx);
  assert.deepEqual(played, ['titel']);
  director.synth.tracks.set('titel_k6', {});
  director.update(ctx);
  assert.deepEqual(played, ['titel', 'titel_k6']);
});

test('Reserve200-Manifest verweist auf die mitgelieferten Icons', () => {
  const url = new URL('../public/sprites/manifest-reserve200.json', import.meta.url);
  const manifest = JSON.parse(readFileSync(url));
  const missing = manifest.assets.filter(({ file }) => !existsSync(new URL(file, url)));
  assert.equal(missing.length, 0, `${missing.length} Dateien fehlen, erste: ${missing[0]?.file}`);
});

test('Beim Auktionshammer gilt das zweite Effektpaket unabhängig von der Ladefolge', () => {
  const kinds = ['sfx', 'sfx2'];
  const manifests = Object.fromEntries(kinds.map(kind => [kind,
    JSON.parse(readFileSync(new URL(`../public/audio/manifest-${kind}.json`, import.meta.url))),
  ]));
  for (const order of [kinds, [...kinds].reverse()]) {
    const audio = new Audio({ kinds });
    const scene = { cache: { audio: { exists: () => true } } };
    for (const kind of order) audio.register(scene, kind, manifests[kind], 'auktion_hammer');
    assert.equal(audio.entries.sfx.get('auktion_hammer').variants, 2, order.join(' → '));
  }
});
