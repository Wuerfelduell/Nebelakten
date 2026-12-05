import test from 'node:test';
import assert from 'node:assert/strict';
import { berichtDateiname, fehlerbericht } from '../src/core/Fehlerbericht.js';
import { createSaves } from '../src/core/Spielstaende.js';
import { ptmPaket } from '../src/core/PlaytestModus.js';
import { readFileSync } from 'node:fs';

function speicher() {
  const werte = {
    'nebelakten-slot': '2', 'nebelakten-save-2': JSON.stringify({
      v: 4, map: 'kanal', flags: [], clues: [], conclusions: [], quests: {},
      playerNames: ['Privatperson'], kartennotizen: { kanal: [{ text: 'Meine Adresse' }] },
    }),
    'nebelakten-spielfehler': JSON.stringify(Array.from({ length: 22 }, (_, i) => ({
      meldung: 'Fehler ' + i + '\nbei probe@example.org', quelle: 'https://test.invalid/app.js?access_token=geheim',
      stack: 'Bearer geheim', email: 'privat', roomCode: 'ABCDE',
    }))),
    'sb-test-auth-token': 'geheim', 'nebelakten-freunde': 'privat', 'nebelakten-save': 'falscher Platz',
  };
  const gelesen = [];
  return { werte, gelesen, store: { getItem(k) { gelesen.push(k); return werte[k] ?? null; } } };
}

test('Bericht liest nur erlaubte Schlüssel und den aktiven Platz, hält die jüngsten 20 Fehler und 10 Kämpfe', () => {
  const { store, gelesen } = speicher();
  const r = fehlerbericht({ store, build: 'abc', desktop: true, deck: false, sprache: 'en',
    system: { phaserRenderer: 'WebGL' }, einstellungen: { gamepad: true }, kontext: { ort: 'Kanal' },
    kaempfe: Array.from({ length: 15 }, (_, i) => ({ runden: i, token: 'geheim' })) });
  assert.deepEqual(new Set(gelesen), new Set(['nebelakten-slot', 'nebelakten-save-2', 'nebelakten-spielfehler']));
  assert.equal(r.art, 'nebelakten-fehlerbericht');
  assert.equal(r.version, 1);
  assert.equal(r.fassung, 'desktop');
  assert.equal(r.deck, false);
  assert.equal(r.sprache, 'en');
  assert.equal(r.system.phaserRenderer, 'WebGL');
  assert.equal(r.einstellungen.gamepad, true);
  assert.ok(Number.isFinite(Date.parse(r.zeit)));
  assert.equal(r.fehler.length, 20);
  assert.match(r.fehler.at(-1).meldung, /Fehler 19/);
  assert.equal(r.fehler[0].quelle, 'app.js');
  assert.match(r.zusammenfassung, /abc · desktop · 20 Fehler · Fehler 0 bei .* · Kanal/);
  assert.deepEqual(r.kampfprotokoll.map(k => k.runden), [5,6,7,8,9,10,11,12,13,14]);
  assert.equal(r.spielstand.platz, 2);
  assert.equal(createSaves(store).parseImport(JSON.stringify(r.spielstand)).stand.map, 'kanal');
  assert.doesNotMatch(JSON.stringify(r), /privat|Privatperson|Adresse|geheim|example.org|ABCDE|roomCode|"token"|"email"/);
  const paket = ptmPaket({ store, build: 'abc' });
  assert.deepEqual(paket.fehler, r.fehler);
  assert.equal(paket.build, r.build);
});

test('Defekte Fehlerliste und abgewählter Spielstand: kein Zugriff auf einen Spielstand', () => {
  const { werte, store, gelesen } = speicher();
  werte['nebelakten-spielfehler'] = '{';
  const r = fehlerbericht({ store, mitSpielstand: false });
  assert.deepEqual(gelesen, ['nebelakten-spielfehler']);
  assert.deepEqual(r.fehler, []);
  assert.ok(!('spielstand' in r));
  assert.equal(r.fassung, 'browser');
  assert.equal(r.deck, null);
  assert.equal(berichtDateiname(new Date(2026, 0, 3, 5, 6)), 'nebelakten-fehlerbericht-20260103-0506.json');
});

test('Ein in UTF-8 zu großer Spielstand wird weggelassen und vermerkt', () => {
  const { werte, store } = speicher();
  werte['nebelakten-save-2'] = JSON.stringify({ v: 4, map: 'ä'.repeat(1024 * 1024) });
  const r = fehlerbericht({ store });
  assert.ok(!('spielstand' in r));
  assert.match(r.spielstandHinweis, /2 MiB/);
});

test('Englisches Wörterbuch enthält die sichtbaren Texte des Berichts', () => {
  const en = JSON.parse(readFileSync(new URL('../src/i18n/en/fehlerbericht.json', import.meta.url)));
  for (const k of ['Fehlerbericht speichern', 'Fehlerbericht erstellen', 'Spielstand mitschicken (hilft beim Nachstellen)',
    'Datei für Fehlermeldungen (Steam-Diskussionen oder an den Entwickler)',
    'Häng die Datei an deine Meldung an und beschreib kurz, was du gerade gemacht hast.',
    'Die Datei konnte nicht gespeichert werden. Versuch es noch einmal.']) assert.ok(en[k]);
});
