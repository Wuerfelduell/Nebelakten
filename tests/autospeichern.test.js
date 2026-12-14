// Autospeichern (29.11.): geprüftes Schreiben, rotierender Autospeicher, Rückfall bei beschädigtem Stand, Speicher voll.
import { combatSceneSource } from './quelltext.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createSaves, speichereWeltstand, AUTO_RING } from '../src/core/Spielstaende.js';
import { SAVE_REV } from '../src/core/GameState.js';

const mem = (limit = Infinity) => {
  const m = new Map();
  const size = () => [...m.values()].reduce((a, v) => a + v.length, 0);
  return {
    m,
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { const old = m.get(k) ?? ''; if (size() - old.length + String(v).length > limit) throw new Error('QuotaExceededError'); m.set(k, String(v)); },
    removeItem: (k) => m.delete(k),
  };
};
const stand = (tag, extra = {}) => ({ v: 4, rev: SAVE_REV, map: 'kg_kanal', flags: [tag], playTime: 60, ...extra });

for (const kaempfe of [['combat'], ['combat2'], ['combat', 'combat2'], ['combat2', 'combat']]) {
  test(`Autospeichern hält den Stand bis zum letzten Kampfende (${kaempfe.join(', ')})`, () => {
    const saves = createSaves(mem());
    const aktiv = new Set();
    const szenen = { isActive: (key) => aktiv.has(key), isPaused: () => false, getScene: () => null };
    const state = { hp: 40, traenke: 2, serialize() { return stand('welt', { hp: this.hp, traenke: this.traenke }); } };
    const schreiben = () => speichereWeltstand(saves, 1, state, szenen);
    assert.equal(schreiben(), true);
    const vorher = saves.raw(1);
    saves.writeAuto(1, saves.valid(1), 'Vor dem Kampf');
    for (const key of kaempfe) aktiv.add(key);
    state.hp = 10;
    state.traenke--;
    for (const key of kaempfe) {
      assert.equal(schreiben(), null);
      assert.equal(saves.raw(1), vorher);
      aktiv.delete(key);
    }
    assert.equal(schreiben(), true);
    assert.equal(saves.valid(1).hp, 10);
    assert.equal(saves.valid(1).traenke, 1);
    assert.equal(saves.autos()[0].stand.traenke, 2);
  });
}

test('Autospeichern: write prüft und meldet Erfolg, fremde Daten werden nicht geschrieben', () => {
  const st = mem();
  const s = createSaves(st, { rev: SAVE_REV });
  assert.equal(s.write(1, stand('a')), true);
  assert.equal(s.write(1, { kaputt: true }), false);
  assert.equal(s.write(1, null), false);
  assert.deepEqual(s.valid(1).flags, ['a']); // alter Stand bleibt
});

test('Autospeichern: Ring rotiert über AUTO_RING Plätze, der älteste wird überschrieben', () => {
  const s = createSaves(mem(), { rev: SAVE_REV });
  for (let k = 1; k <= AUTO_RING + 2; k++) assert.equal(s.writeAuto(k % 2 ? 1 : 2, stand(`s${k}`), `Grund ${k}`, k * 1000), true);
  const list = s.autos();
  assert.equal(list.length, AUTO_RING);
  assert.deepEqual(list.map((a) => a.stand.flags[0]), ['s5', 's4', 's3']); // neueste zuerst
  assert.equal(list[0].grund, 'Grund 5');
  assert.equal(s.writeAuto(1, { kaputt: 1 }, 'x'), false);
});

test('Autospeichern: Autospeicher überleben Löschen eines Platzes und lassen sich zurückholen', () => {
  const s = createSaves(mem(), { rev: SAVE_REV });
  s.write(2, stand('alt'));
  s.writeAuto(2, stand('auto'), 'Vor dem Kampf');
  s.clear(2);
  assert.equal(s.valid(2), null);
  assert.equal(s.autos().length, 1);
  s.write(2, stand('neu'));
  assert.equal(s.restoreAuto(s.autos()[0].i), 2);
  assert.deepEqual(s.valid(2).flags, ['auto']);
  assert.deepEqual(s.backup(2).flags, ['neu']); // der bisherige Stand wird zur Sicherung
  assert.equal(s.restoreAuto(3), false);
});

test('Autospeichern: beschädigter Hauptstand fällt auf den neuesten Autospeicher desselben Platzes zurück, sonst Sicherung', () => {
  const st = mem();
  const s = createSaves(st, { rev: SAVE_REV });
  s.writeAuto(1, stand('auto1-alt'), '', 1000);
  s.writeAuto(1, stand('auto1-neu'), '', 2000);
  s.writeAuto(3, stand('auto3'), '', 3000);
  st.m.set(s.key(1), '{"v":4,"map":"kg_kan'); // abgeschnitten
  assert.equal(s.damaged(1), true);
  assert.equal(s.read(1), null);
  assert.deepEqual(s.readSafe(1), { stand: stand('auto1-neu'), from: 'auto', at: 2000 });
  // ohne Autospeicher: Sicherung
  st.m.set(s.key(2), 'Müll');
  s.saveBackup(2, JSON.stringify(stand('sich')), { force: true });
  assert.equal(s.readSafe(2).from, 'backup');
  assert.equal(s.damaged(3), false); // fehlt ganz: nicht beschädigt
});

test('Autospeichern: Speicher voll räumt erst Autospeicher, der Hauptstand hat Vorrang', () => {
  const big = 'x'.repeat(3000);
  const st = mem(10000);
  const s = createSaves(st, { rev: SAVE_REV });
  assert.equal(s.write(1, stand('a', { pad: big })), true);
  s.writeAuto(2, stand('auto2', { pad: big }), '', 1000);
  s.writeAuto(1, stand('auto1', { pad: big }), '', 2000);
  assert.equal(s.autos().length, 2);
  // Ein doppelt so großer Stand passt nur, wenn Autospeicher weichen; der von Platz 2 (älter) geht zuerst
  assert.equal(s.write(1, stand('b', { pad: big + big })), true);
  assert.deepEqual(s.valid(1).flags, ['b']);
  assert.ok(s.autos().every((a) => a.platz === 1) || s.autos().length === 0);
  // Gar kein Platz mehr: false, alter Stand bleibt unberührt
  assert.equal(s.write(1, stand('c', { pad: 'y'.repeat(20000) })), false);
  assert.deepEqual(s.valid(1).flags, ['b']);
});

test('Autospeichern: main.js speichert an sinnvollen Stellen, zeigt das Symbol und warnt beim Schließen', () => {
  const src = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  for (const ev of ['travel', 'combat', 'quest', 'ending', 'ritual', 'ascend']) assert.match(src, new RegExp(`state\\.on\\('${ev}'`), ev);
  assert.match(src, /'kampf-ende'/);
  assert.match(src, /ui\.saveMark\?\.\('ok'/);
  assert.match(src, /beforeunload[\s\S]{0,200}e\.preventDefault\(\)/);
  assert.match(src, /saves\.damaged\(n\)/);
  const combat = combatSceneSource();
  assert.match(combat, /events\.emit\('kampf-ende'/);
});

test('Autospeichern: neue Texte haben eine englische Fassung', () => {
  const en = JSON.parse(readFileSync(new URL('../src/i18n/en/autospeichern.json', import.meta.url), 'utf8'));
  const de = ['Gespeichert', 'Nicht gespeichert: Browser-Speicher voll oder gesperrt', 'Vor dem Kampf', 'Nach dem Kampf', 'Ortswechsel', 'Zurückholen', 'Noch keine Autospeicherstände.', 'Autospeicher'];
  for (const t of de) assert.ok(en[t], t);
  const tm = readFileSync(new URL('../src/ui/TitleMenu.js', import.meta.url), 'utf8');
  for (const m of tm.matchAll(/'(Vor Bossen[^']+)'|>(Vor Bossen[^<]+)</g)) assert.ok(en[m[1] ?? m[2]]);
});

test('Autospeichern: gesperrter Speicher (kein Quota-Fehler) räumt keine Autospeicher', () => {
  const st = mem();
  const s = createSaves(st, { rev: SAVE_REV });
  s.write(1, stand('a'));
  s.writeAuto(1, stand('auto'), '', 1000);
  const orig = st.setItem;
  st.setItem = () => { throw new Error('SecurityError'); };
  assert.equal(s.write(1, stand('b')), false);
  st.setItem = orig;
  assert.equal(s.autos().length, 1);
  assert.deepEqual(s.valid(1).flags, ['a']);
});

test('Albtraum-Tod: clearAutos nimmt nur die Autospeicher des eigenen Platzes, clear den Rest', () => {
  const s = createSaves(mem(), { rev: SAVE_REV });
  s.write(1, stand('eins'));
  s.write(2, stand('zwei'));
  s.saveBackup(1, JSON.stringify(stand('sicher')), { force: true });
  s.writeAuto(1, stand('a1'), 'Vor dem Kampf', 1000);
  s.writeAuto(2, stand('a2'), 'Vor dem Kampf', 2000);
  s.writeAuto(1, stand('a3'), 'Vor dem Kampf', 3000);
  s.clear(1);
  assert.equal(s.clearAutos(1), 2);
  assert.equal(s.valid(1), null);
  assert.equal(s.backup(1), null);
  assert.equal(s.readSafe(1), null); // nichts mehr, woraus der Stand zurückkäme
  assert.deepEqual(s.autos().map((a) => a.stand.flags[0]), ['a2']);
  assert.deepEqual(s.valid(2).flags, ['zwei']);
});
