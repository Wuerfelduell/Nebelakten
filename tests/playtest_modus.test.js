import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ptmAn, ptmSetzen, ptmAusUrl, ptmErinnern, ptmPaket, ptmPaketDateiname, PTM_KEY, PTM_ABSTAND_MS } from '../src/core/PlaytestModus.js';
import { kaempfeAus } from '../tools/sim/protokoll_vergleich.mjs';

const memStore = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k), m };
};

test('Schalter: aus als Standard, an/aus pro Gerät', () => {
  const s = memStore();
  assert.equal(ptmAn(s), false);
  ptmSetzen(true, s);
  assert.equal(ptmAn(s), true);
  assert.equal(s.m.get(PTM_KEY), '1');
  ptmSetzen(false, s);
  assert.equal(ptmAn(s), false);
  assert.equal(ptmAn(null), false);
});

test('Link ?playtest=1 schaltet ein, ?playtest=0 aus, sonst nichts', () => {
  const s = memStore();
  assert.equal(ptmAusUrl('', s), null);
  assert.equal(ptmAusUrl('?slot=2', s), null);
  assert.equal(ptmAusUrl('?playtest=1', s), true);
  assert.equal(ptmAn(s), true);
  assert.equal(ptmAusUrl('?x=1&playtest=aus', s), false);
  assert.equal(ptmAn(s), false);
  assert.equal(ptmAusUrl('?playtest', s), true);
  assert.equal(ptmAusUrl('?playtest=vielleicht', s), null);
  assert.equal(ptmAn(s), true);
});

test('Erinnerung: Niederlage/Rückzug immer, Boss/Elite mit Abstand, Übung und normale Siege nie', () => {
  const t = 1_000_000;
  assert.equal(ptmErinnern({ outcome: 'lost' }, t, t), true);
  assert.equal(ptmErinnern({ outcome: 'fled' }, t, t), true);
  assert.equal(ptmErinnern({ outcome: 'lost', uebung: true }, null, t), false);
  assert.equal(ptmErinnern({ outcome: 'won' }, null, t), false);
  assert.equal(ptmErinnern({ outcome: 'won', boss: true }, null, t), true);
  assert.equal(ptmErinnern({ outcome: 'won', elite: true }, t, t + 1000), false);
  assert.equal(ptmErinnern({ outcome: 'won', elite: true }, t, t + PTM_ABSTAND_MS), true);
  assert.equal(ptmErinnern(null), false);
});

test('Paket: Notizen, Kampfprotokoll, Statistik und Zusammenfassung in einer Datei', () => {
  const notizen = [
    { id: 'a', kategorie: 'fehler', text: 'Tür klemmt', erstellt: '2026-11-29T10:00:00Z', kontext: {} },
    { id: 'b', kategorie: 'balance', text: 'Boss zu hart', erstellt: '2026-11-29T11:00:00Z', kontext: {} },
    { id: 'c', kategorie: 'balance', text: '', erstellt: '2026-11-29T12:00:00Z' }, // leer: fällt weg
  ];
  const kp = JSON.stringify({ art: 'nebelakten-kampfprotokoll', v: 1, kaempfe: [{ gegner: 'x', ausgang: 'won', spieler: {} }, { gegner: 'y', ausgang: 'lost', spieler: {} }] });
  const p = ptmPaket({ notizen, kampfprotokoll: kp, statistik: { zeit: 3600 }, kontext: { ort: 'Altmarkt' }, tester: 'Anna', now: new Date('2026-11-29T13:00:00Z') });
  assert.equal(p.art, 'nebelakten-playtest-paket');
  assert.equal(p.tester, 'Anna');
  assert.deepEqual(p.zusammenfassung, { notizen: 2, jeKategorie: { balance: 1, fehler: 1 }, kaempfe: 2, niederlagen: 1, spielzeitMin: 60, einstieg: null });
  assert.equal(p.notizen[0].id, 'b'); // neueste zuerst
  assert.equal(p.kontext.ort, 'Altmarkt');
  // Der Vergleich (tools/sim/protokoll_vergleich.mjs) liest das Paket direkt
  assert.equal(kaempfeAus(JSON.stringify(p)).length, 2);
  // Ohne alles: gültige, leere Datei
  const leer = ptmPaket();
  assert.equal(leer.zusammenfassung.kaempfe, 0);
  assert.deepEqual(leer.kampfprotokoll.kaempfe, []);
  assert.equal(ptmPaket({ kampfprotokoll: 'kaputt' }).zusammenfassung.kaempfe, 0);
});

test('Dateiname mit Datum und Uhrzeit', () => {
  assert.equal(ptmPaketDateiname(new Date(2026, 11, 3, 9, 7)), 'nebelakten-playtest-20261203-0907.json');
});

test('Oberfläche: Schalter und Paket im Pausenmenü → Hilfe, Erinnerung im Kampfergebnis, Link-Schalter in main.js', () => {
  const tm = readFileSync(new URL('../src/ui/TitleMenu.js', import.meta.url), 'utf8');
  assert.match(tm, /item\('ptmodus'/);
  assert.match(tm, /item\('ptpaket'/);
  assert.match(readFileSync(new URL('../src/ui/UiKampf.js', import.meta.url), 'utf8'), /ptmKampfHinweis\(this, result, enc\)/);
  assert.match(readFileSync(new URL('../src/main.js', import.meta.url), 'utf8'), /ptmAusUrl\(location\.search/);
  assert.match(readFileSync(new URL('../src/style.css', import.meta.url), 'utf8'), /html\.pt-modus \.hudbtn\.hud-notiz/);
});

test('Englische Texte für alle neuen Zeilen', () => {
  const en = JSON.parse(readFileSync(new URL('../src/i18n/en/playtest.json', import.meta.url), 'utf8'));
  for (const de of ['Playtest-Modus: an', 'Playtest-Modus: aus', 'Playtest-Paket exportieren', 'Playtest-Paket', 'War der Kampf fair?', 'Zu schwer, Pech oder unklar?',
    'Playtest-Modus an: N = Notiz, Kampfprotokoll läuft mit.', 'Playtest-Paket gespeichert. Schick die Datei an Seb.', 'Noch keine Notizen und Kämpfe, die Datei ist fast leer.']) {
    assert.ok(en[de], de);
  }
});
