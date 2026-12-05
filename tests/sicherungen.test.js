// Spielstände im Browser: Sicherungskopie anlegen, wiederherstellen (tauschen), Export/Import als Datei.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createSaves, exportFileName } from '../src/core/Spielstaende.js';
import { SAVE_REV } from '../src/core/GameState.js';

const mem = () => { const m = new Map(); return { m, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
const GERUEST = { clues: [], conclusions: [], quests: {} }; // Grundgerüst, das der Import verlangt
const alt = { v: 4, map: 'kg_kanal', flags: ['alt'], playTime: 10, ...GERUEST };
const neu = { v: 4, rev: SAVE_REV, map: 'kg_kanal', flags: ['neu'], playTime: 99, ...GERUEST };

test('Sicherungen: Schlüssel bleiben wie bisher', () => {
  const s = createSaves(mem(), { rev: SAVE_REV });
  assert.equal(s.key(1), 'nebelakten-save');
  assert.equal(s.key(2), 'nebelakten-save-2');
  assert.equal(s.backupKey(3), 'nebelakten-save-3-sicherung');
});

test('Sicherungen: Wiederherstellen tauscht und lässt sich rückgängig machen', () => {
  const st = mem();
  const s = createSaves(st, { rev: SAVE_REV });
  s.write(2, alt);
  assert.equal(s.saveBackup(2, s.raw(2)), true); // vor dem ersten Laden
  s.write(2, neu); // danach gespielt
  assert.deepEqual(s.backup(2).flags, ['alt']);
  assert.equal(s.restore(2), true);
  assert.deepEqual(s.valid(2).flags, ['alt']);
  assert.deepEqual(s.backup(2).flags, ['neu']);
  // Das Laden des zurückgeholten alten Stands überschreibt die neuere Sicherung nicht
  assert.equal(s.saveBackup(2, s.raw(2)), false);
  assert.deepEqual(s.backup(2).flags, ['neu']);
  // Scheitert das Laden, wird trotzdem gesichert
  assert.equal(s.saveBackup(2, s.raw(2), { force: true }), true);
  // Zurücktauschen
  s.write(2, neu); s.saveBackup(2, JSON.stringify(alt), { force: true });
  assert.equal(s.restore(2), true);
  assert.deepEqual(s.valid(2).flags, ['alt']);
});

test('Sicherungen: ohne gültige Sicherung kein Wiederherstellen; Löschen entfernt beides', () => {
  const st = mem();
  const s = createSaves(st, { rev: SAVE_REV });
  assert.equal(s.restore(1), false);
  st.setItem(s.backupKey(1), '{kaputt');
  assert.equal(s.backup(1), null);
  assert.equal(s.restore(1), false);
  s.write(1, neu); s.saveBackup(1, JSON.stringify(alt));
  s.clear(1);
  assert.equal(st.m.size, 0);
});

test('Sicherungen: Wiederherstellen auf leeren Platz', () => {
  const s = createSaves(mem(), { rev: SAVE_REV });
  s.saveBackup(3, JSON.stringify(alt));
  assert.equal(s.restore(3), true);
  assert.deepEqual(s.valid(3).flags, ['alt']);
  assert.equal(s.backup(3), null);
});

test('Datei-Export und -Import', () => {
  const s = createSaves(mem(), { rev: SAVE_REV });
  assert.equal(s.exportText(1), null);
  s.write(1, neu);
  const text = s.exportText(1);
  assert.equal(JSON.parse(text).art, 'nebelakten-spielstand');
  // in leeren Platz: keine Sicherung
  assert.equal(s.importText(2, text).ok, true);
  const { savedAt, ...ohneStempel } = s.valid(2); // Import stempelt savedAt frisch (Cloud-Abgleich)
  assert.ok(savedAt > 0);
  assert.deepEqual(ohneStempel, neu);
  assert.equal(s.backup(2), null);
  // über belegten Platz: alter Stand wird Sicherung
  s.write(3, alt);
  assert.equal(s.importText(3, text).ok, true);
  assert.deepEqual(s.backup(3).flags, ['alt']);
  // roher localStorage-Inhalt geht auch
  assert.equal(s.importText(1, JSON.stringify(alt)).ok, true);
  // Fehler
  assert.ok(s.importText(1, 'kein json').error);
  assert.ok(s.importText(1, JSON.stringify({ v: 99 })).error);
  assert.ok(s.importText(1, JSON.stringify({ ...neu, rev: SAVE_REV + 1 })).error);
  assert.deepEqual(s.valid(1).flags, ['alt']);
  assert.equal(exportFileName(2, new Date('2026-11-29T12:00:00Z')), 'nebelakten-platz-2-2026-11-29.json');
});

test('Sicherungen: alle neuen Menütexte im EN-Wörterbuch', () => {
  const en = JSON.parse(readFileSync(new URL('../src/i18n/en/sicherungen.json', import.meta.url), 'utf8'));
  const src = readFileSync(new URL('../src/ui/TitleMenu.js', import.meta.url), 'utf8') + readFileSync(new URL('../src/core/Spielstaende.js', import.meta.url), 'utf8');
  for (const t of ['Sicherungen', 'Wiederherstellen', 'Export', 'Import', 'Die Datei ist kein Spielstand.', 'Keine Sicherungen vorhanden.']) {
    assert.ok(src.includes(t), t);
    assert.ok(en[t], t);
  }
});
