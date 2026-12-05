import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ptKapitel, ptKontext, ptNeu, ptAufraeumen, ptSpeichern, ptLaden, ptMarkdown, ptJson, ptZeile, ptDateiname, ptKurz, PT_MAX_FOTOS, PT_KEY, PT_STORE_KEY } from '../src/core/Playtest.js';
import { KEY_ACTIONS } from '../src/core/Keymap.js';

const en = JSON.parse(readFileSync(new URL('../src/i18n/en/playtest.json', import.meta.url), 'utf8'));

const memStore = (limit = Infinity) => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => { if (v.length > limit) throw new Error('voll'); m.set(k, v); }, removeItem: (k) => m.delete(k), m };
};

const fakeState = (over = {}) => ({
  map: 'kg_altmarkt',
  content: { maps: { kg_altmarkt: { name: 'Altmarkt' } } },
  flags: new Set(['kapitel1_done', 'kapitel2_done']),
  pathway: { id: 'laterne', seq: 6 },
  p2: { pathway: { id: 'eisen', seq: 7 }, hp: 40, maxHp: 60 },
  hp: 50, maxHp: 80, money: 120,
  hasP2: () => true,
  pathwayDef: (id) => ({ laterne: { name: 'Laterne', seqs: { 6: { name: 'Lichtträger' } } }, eisen: { name: 'Eisen', seqs: {} } }[id]),
  grad: () => 'schwer',
  uhrzeit: () => ({ h: 7, m: 5 }), season: () => 'herbst', seasonDay: () => 2, wetter: () => 'regen', nebelnacht: () => false, isNight: () => false,
  letzterKampf: { gegner: 'Aktenfresser', ausgang: 'won', runden: 4, zeit: Date.parse('2026-11-29T10:00:00Z') },
  ...over,
});

test('Kapitel: erstes ohne kapitel<n>_done', () => {
  assert.equal(ptKapitel(new Set()), 1);
  assert.equal(ptKapitel(new Set(['kapitel1_done', 'kapitel2_done'])), 3);
  assert.equal(ptKapitel(new Set([1, 2, 3, 4, 5, 6, 7].map((n) => `kapitel${n}_done`))), 7);
});

test('Kontext: Ort, Kapitel, beide Pfade, Schwierigkeit, Uhr, letzter Kampf', () => {
  const k = ptKontext(fakeState(), { scene: { player: { x: 100.4, y: 50.6 } }, now: new Date('2026-11-29T10:01:00Z') });
  assert.equal(k.ort, 'Altmarkt');
  assert.equal(k.kapitel, 3);
  assert.equal(k.kapitelName, 'Dunscar');
  assert.deepEqual(k.spieler1.pfad, { id: 'laterne', name: 'Laterne', seq: 6, seqName: 'Lichtträger' });
  assert.equal(k.spieler2.pfad.name, 'Eisen');
  assert.equal(k.spieler2.leben, 40);
  assert.equal(k.koop, 'lokal');
  assert.equal(k.schwierigkeit, 'schwer');
  assert.equal(k.spieluhr.zeit, '07:05');
  assert.equal(k.letzterKampf.vorSek, 60);
  assert.deepEqual(k.position, { x: 100, y: 51 });
  // Koop-Tausch: Spieler 2 steht gerade in state
  const t = ptKontext(fakeState({ acting: 2 }));
  assert.equal(t.spieler1.pfad.id, 'eisen');
  assert.equal(t.spieler2.pfad.id, 'laterne');
  // Allein, leerer Stand: scheitert nicht
  const a = ptKontext({ flags: new Set() });
  assert.equal(a.spieler2, null);
  assert.equal(a.koop, 'allein');
  assert.equal(a.spieler1.pfad, null);
});

test('Kontext: Story-Einstieg (A/B) steht in jeder Notiz', () => {
  const k = ptKontext(fakeState({ statistik: () => ({ einstieg: { variante: 'training', marken: { marlowe: 30, fall1: 1800, fall2: 2400 } } }) }));
  assert.deepEqual(k.einstieg, { variante: 'training', marken: { marlowe: 30, fall1: 1800, fall2: 2400 }, fall2Begonnen: true });
  const n = ptKontext(fakeState({ statistik: () => ({ einstieg: { variante: 'fall', marken: { fall1: 900 } } }) }));
  assert.equal(n.einstieg.fall2Begonnen, false);
  assert.equal(ptKontext(fakeState()).einstieg, null);
  assert.equal(ptKontext(fakeState({ statistik: () => { throw new Error('x'); } })).einstieg, null);
});

test('Notiz: Kategorie begrenzt, Text gekürzt, Foto nur als Daten-URL', () => {
  const n = ptNeu({ kategorie: 'quatsch', text: '  x'.padEnd(3000, 'y'), kontext: {}, foto: 'http://x' });
  assert.equal(n.kategorie, 'fehler');
  assert.equal(n.text.length, 2000);
  assert.equal(n.foto, null);
  assert.equal(n.hochgeladen, false);
});

test('Speichern: neueste zuerst, nur die jüngsten behalten Fotos, voller Speicher wirft alte Fotos weg', () => {
  const list = Array.from({ length: PT_MAX_FOTOS + 5 }, (_, i) => ({ ...ptNeu({ kategorie: 'idee', text: `n${i}`, foto: 'data:image/jpeg;base64,AAAA' }), erstellt: new Date(2026, 10, 1, 0, i).toISOString() }));
  const a = ptAufraeumen(list);
  assert.equal(a[0].text, `n${PT_MAX_FOTOS + 4}`);
  assert.equal(a.filter((n) => n.foto).length, PT_MAX_FOTOS);
  const st = memStore();
  assert.ok(ptSpeichern(list, st));
  assert.equal(ptLaden(st).length, list.length);
  const big = 'data:image/jpeg;base64,' + 'A'.repeat(5000);
  const st2 = memStore(8000);
  const two = [ptNeu({ kategorie: 'text', text: 'a', foto: big }), ptNeu({ kategorie: 'text', text: 'b', foto: big })];
  assert.ok(ptSpeichern(two, st2));
  assert.equal(ptLaden(st2).filter((n) => n.foto).length, 1);
  assert.ok(st2.m.has(PT_STORE_KEY));
});

test('Export: Markdown nach Kategorien, JSON mit allen Notizen, Supabase-Zeile', () => {
  const k = ptKontext(fakeState());
  const l = [ptNeu({ kategorie: 'balance', text: 'Boss zu hart', kontext: k }), ptNeu({ kategorie: 'fehler', text: 'Tür klemmt', kontext: k, foto: 'data:image/jpeg;base64,AA' })];
  const md = ptMarkdown(l);
  assert.match(md, /## Fehler \(1\)/);
  assert.match(md, /## Balance \(1\)/);
  assert.ok(md.indexOf('## Fehler') < md.indexOf('## Balance'));
  assert.match(md, /Letzter Kampf: Aktenfresser/);
  assert.match(md, /Laterne Seq 6/);
  const j = JSON.parse(ptJson(l));
  assert.equal(j.notizen.length, 2);
  const z = ptZeile(l[1], 'u1');
  assert.equal(z.user_id, 'u1');
  assert.equal(z.client_id, l[1].id);
  assert.equal(z.screenshot, 'data:image/jpeg;base64,AA');
  assert.equal(ptZeile(l[0], 'u1').screenshot, null);
  assert.equal(ptDateiname('md', new Date(2026, 10, 29, 9, 5)), 'nebelakten-notizen-20261129-0905.md');
  assert.match(ptKurz(k), /Altmarkt · Kapitel 3 · P1: Laterne Seq 6 · P2: Eisen Seq 7 · schwer/);
});

test('Taste N belegbar, eindeutig, Texte auf Englisch', () => {
  const a = KEY_ACTIONS.find((x) => x.id === 'p1_note');
  assert.equal(a.code, PT_KEY);
  assert.equal(KEY_ACTIONS.filter((x) => x.code === PT_KEY).length, 1);
  assert.ok(en[a.label] && en[a.sub]);
  for (const s of ['Fehler', 'Balance', 'Text', 'Idee', 'Neue Notiz', 'Export Markdown', 'Hochladen ({0})']) assert.ok(en[s], s);
});

test('Migration liegt bei, mit RLS und eindeutiger client_id je Konto', () => {
  const sql = readFileSync(new URL('../docs/supabase/nebelakten_playtest.sql', import.meta.url), 'utf8');
  assert.match(sql, /create table public\.nebelakten_playtest_notes/);
  assert.match(sql, /enable row level security/);
  assert.match(sql, /unique \(user_id, client_id\)/);
  const ui = readFileSync(new URL('../src/net/PlaytestCloud.js', import.meta.url), 'utf8');
  assert.match(ui, /onConflict: 'user_id,client_id'/);
});
