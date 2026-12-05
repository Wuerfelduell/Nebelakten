import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { galerieProfil } from '../src/core/Galerie.js';
import { traumBilder, traumTafelHtml } from '../src/ui/TraumTafel.js';
import { loadProfile } from '../src/core/Erfolge.js';
import { createSaves, IMPORT_MAX, IMPORT_ZU_GROSS } from '../src/core/Spielstaende.js';
import { loadContent } from './helpers.js';

const content = loadContent();

test('Beschädigte Solo- und Koop-Felder laden, Post und laufende Effekte bleiben bedienbar', () => {
  const s = new GameState(content);
  s.addP2();
  const data = s.serialize(null);
  const buff = { key: 'carry', value: 2, until: 30, source: 'probe' };
  const path = { id: 'sq_waage', seq: 9, digestion: 120, seq5: { armed: true, bought: {} }, hoch: { maps: true } };
  Object.assign(data, {
    map: 'constructor', position: { 0: 20, 1: 20 }, honor: 120, hp: 'unbekannt', unruhe: -1,
    inventory: { verband: 2, spazierstock: 'vier' }, buffs: [null, buff],
    seenNodes: [null, 'beispiel.ort'], post: { fach: [null], anker: null, faellig: null },
    pathway: path, signal: { reserveUsed: {} }, sekten: { erledigt: {} }, revierPotions: {},
    conclusions: [null], playTime: 1e30, pfadHandel: { echo4: { set: {} }, pending: { step: {} } },
  });
  Object.assign(data.p2, { buffs: {}, skillHidden: {}, hp: [], pathway: { ...path, digestion: -2 } });
  assert.equal(s.load(data), true);
  assert.equal(s.map, content.start.map);
  assert.equal(s.position, null);
  assert.equal(s.hp, s.maxHp);
  assert.equal(s.honor, 100);
  assert.equal(s.unruhe, 0);
  assert.equal(s.pathway.digestion, 100);
  assert.equal(s.p2.pathway.digestion, 0);
  assert.deepEqual(s.pathway.seq5.sold, []);
  assert.deepEqual(s.p2.pathway.seq5.bought, []);
  assert.deepEqual(s.pathway.hoch.maps, []);
  assert.deepEqual(s.pfadHandel, { echo4: { set: [] } });
  assert.doesNotThrow(() => s.phRecord('echo4', 1));
  assert.ok(Number.isFinite(s.p2.hp) && s.p2.hp >= 1);
  assert.deepEqual(s.inventory, { verband: 2 });
  assert.deepEqual(s.buffs, [buff]);
  assert.deepEqual(s.p2.buffs, []);
  assert.deepEqual(s.p2.skillHidden, []);
  assert.deepEqual(s.signal.reserveUsed, []);
  assert.deepEqual(s.sekten.erledigt, []);
  assert.deepEqual(s.revierPotions, []);
  assert.deepEqual([...s.seenNodes], ['beispiel.ort']);
  assert.ok(s.playTime <= Number.MAX_SAFE_INTEGER);
  assert.doesNotThrow(() => { s.checkPost(); s.activeBuffs(); s.serialize(null); });
});

test('Kartenmarkierungen bleiben auch am Ende des sicheren Zahlenbereichs eindeutig', () => {
  const s = new GameState(content);
  for (const n of [Number.MAX_SAFE_INTEGER, 1e30]) {
    const data = { kartenNotizNr: n, kartennotizen: { kettlegate: [{ id: 'm1' }] } };
    s.loadKartennotizen(data);
    assert.ok(Number.isSafeInteger(s.kartenNotizNr));
    const r = s.setzeKartenNotiz('kettlegate');
    assert.equal(r.notiz.id, 'm2');
  }
  assert.equal(s.setzeKartenNotiz('constructor').ok, false);
});

test('Beschädigtes Erfolgsprofil behält gültige Freischaltungen', () => {
  const alt = globalThis.localStorage;
  try {
    globalThis.localStorage = { getItem: () => JSON.stringify({ ids: ['probe', null], neu: {}, pfade: 3, endings: { fall: ['ende'], alt: null }, seqMin: -7 }) };
    const profil = loadProfile();
    // Leere Endungslisten bleiben als [] erhalten (wie im bisherigen Erfolge-Test für alte Profile).
    assert.deepEqual(profil, { ids: ['probe'], neu: [], pfade: [], endings: { fall: ['ende'], alt: [] }, seqMin: 10 });
  } finally {
    if (alt === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = alt;
  }
});

test('Fehlerhafte Kopfzeile oder verschachtelte Importdaten lassen Hauptplatz und Sicherung lesbar', () => {
  const local = new Map();
  const slots = createSaves({
    getItem: (k) => local.get(k) ?? null, setItem: (k, v) => local.set(k, v), removeItem: (k) => local.delete(k),
  });
  const stand = { v: 4, map: content.start.map, flags: [], clues: [], conclusions: [], quests: {} };
  assert.ok(slots.write(1, stand));
  assert.ok(slots.saveBackup(1, JSON.stringify(stand)));
  const vorher = slots.raw(1);
  let tief = 0;
  for (let n = 0; n < 80; n++) tief = [tief];
  for (const falsch of [{ v: {} }, { rev: {} }, { rev: -1 }, { playTime: [] }, { pathway: { id: 'laterne', seq: [] } }, { zusatz: tief }]) {
    const raw = JSON.stringify({ ...stand, ...falsch });
    assert.ok(slots.importText(1, raw).error);
    assert.equal(slots.raw(1), vorher);
    local.set(slots.key(1), raw);
    assert.equal(slots.read(1), null);
    assert.equal(slots.damaged(1), true);
    assert.equal(slots.readSafe(1)?.from, 'backup');
    local.set(slots.key(1), vorher);
  }
  assert.equal(slots.parseImport(' '.repeat(IMPORT_MAX + 1)).error, IMPORT_ZU_GROSS);
  assert.deepEqual(slots.parseImport(JSON.stringify(stand)).stand, stand, 'alter Stand ohne rev');
});


test('Galerie zeigt gültige Träume aus dem Profil und benutzt bekannte Pfadbilder', () => {
  const alt = globalThis.localStorage;
  try {
    const traum = { id: 'm', titel: 'Moor', text: 'Am Steg.', tafel: { art: 'vision', pid: 'sq_moor' } };
    globalThis.localStorage = { getItem: () => JSON.stringify({ traeume: [null, traum], musik: {}, figuren: { alt: null } }) };
    const p = galerieProfil();
    assert.deepEqual(p.traeume, [traum]);
    assert.deepEqual(p.figuren, {});
    assert.deepEqual(p.musik, []);
    assert.match(traumBilder(traum.tafel).figur, /card_sq_moor[.]png$/);
    for (const pid of ['unbekannter "Pfad"', 'constructor', {}]) {
      assert.equal(traumBilder({ art: 'vision', pid }).figur, null);
      assert.doesNotMatch(traumTafelHtml({ art: 'vision', pid }), /tt-figur/);
    }
  } finally {
    if (alt === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = alt;
  }
});
