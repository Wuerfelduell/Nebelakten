// 29.11.: Klänge für Erfolge, Lexikon, Kapitelrückblick, Fotomodus, Nebenaufgaben, Freunde-Einladungen und Cloud-Abgleich (manifest-sfx5.json).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { eventSound } from '../src/core/sounds.js';
import { UI_FILES } from './helpers.js';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const sfx5 = JSON.parse(read('public/audio/manifest-sfx5.json'));
const sfx3 = JSON.parse(read('public/audio/manifest-sfx3.json'));
const src = [...UI_FILES.map((f) => `src/ui/${f}`), 'src/ui/Fotomodus.js', 'src/ui/KontoUi.js', 'src/main.js', 'src/core/sounds.js'].map(read).join('\n');

test('sfx5: jeder Klang liegt als ogg und mp3 vor, ist dezent und wird im Spiel benutzt', () => {
  const ids = Object.keys(sfx5.sounds);
  assert.equal(ids.length, 8);
  for (const id of ids) {
    for (const f of sfx5.formats) assert.ok(existsSync(new URL(`../public/${sfx5.base}${id}.${f}`, import.meta.url)), `${id}.${f}`);
    assert.ok(sfx5.sounds[id].volume <= 0.36, id);
    assert.ok(src.includes(`'${id}'`), `${id} wird nicht abgespielt`);
  }
});

test('das Spiel lädt sfx5 und den Erfolgsklang aus sfx3', () => {
  const main = read('src/main.js');
  assert.match(main, /'sfx5'/);
  assert.match(main, /'sfx3:hg_\|ui_erfolg[|']/);
  assert.ok(sfx3.sounds.ui_erfolg);
  assert.match(read('src/ui/ErfolgeUi.js'), /'ui_erfolg'/);
});

test('Nebenaufgaben klingen eigen, der Hauptfall wie bisher', () => {
  assert.equal(eventSound('quest', { status: 'active', side: true }), 'ui_neben_an');
  assert.equal(eventSound('quest', { status: 'done', side: true }), 'ui_neben_fertig');
  assert.equal(eventSound('quest', { status: 'active' }), 'ui_quest_neu');
  assert.equal(eventSound('quest', { status: 'done' }), 'ui_quest_fertig');
});
