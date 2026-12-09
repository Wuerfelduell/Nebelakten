// Erfolge (src/data/erfolge.js, core/Erfolge.js) und Codex DI Post.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { resetErfolgeProfile } from '../src/core/Erfolge.js';
import { loadContent } from './helpers.js';

const content = loadContent();
beforeEach(() => resetErfolgeProfile());

test('Erfolge: 67 in sechs Gruppen, Atlas-Index fortlaufend, Steam-API-Namen eindeutig und gültig, alle messbar', () => {
  const defs = content.erfolge.list;
  assert.equal(defs.length, 67);
  assert.deepEqual(defs.map((d) => d.index), [...Array(67).keys()]);
  const gruppen = new Set(content.erfolge.gruppen.map((g) => g.id));
  assert.equal(gruppen.size, 6);
  const s = new GameState(content);
  for (const d of defs) {
    assert.ok(gruppen.has(d.gruppe) && d.name && d.text, d.id);
    assert.match(d.steam, /^ACH_[A-Z0-9_]{1,60}$/, d.id);
    assert.ok(d.flags || d.zaehler, d.id);
    assert.ok(s.erfolgMessbar(d), `${d.id} hat keinen Zähler`);
  }
  assert.equal(new Set(defs.map((d) => d.steam)).size, defs.length);
  assert.equal(new Set(defs.map((d) => d.id)).size, defs.length);
  for (const g of gruppen) assert.ok(defs.some((d) => d.gruppe === g), g);
});

test('Erfolge: Flags gibt es im Spiel wirklich', () => {
  const txt = JSON.stringify(content);
  for (const d of content.erfolge.list) for (const f of d.flags ?? []) assert.ok(txt.includes(`"${f}"`), `${d.id}: ${f}`);
});

test('Erfolge: erster Lauf trägt still nach, danach meldet sich ein neuer Erfolg genau einmal', () => {
  const s = new GameState(content);
  s.flags.add('case_01_closed');
  const seen = [];
  s.on('erfolg', (d) => seen.push(d.id));
  assert.deepEqual(s.checkErfolge().map((d) => d.id), ['erf_fall_1']);
  assert.deepEqual(seen, []);
  s.flags.add('case_09_closed');
  s.checkErfolge();
  s.checkErfolge();
  assert.deepEqual(seen, ['erf_fall_9']);
  assert.ok(s.erfolgFrei('erf_fall_9') && s.erfolgImSlot('erf_fall_9'));
  assert.deepEqual(s.erfolgeStand(), { slot: 2, gesamt: 2, alle: 67 });
});

test('Erfolge: pro Spielstand und global getrennt; Spielstand speichert seine Erfolge', () => {
  const s = new GameState(content);
  s.checkErfolge();
  s.flags.add('treffen_waage'); s.flags.add('treffen_russ');
  for (let i = 0; i < 100; i++) s.erfolgKampf();
  s.pathway = { id: 'laterne', seq: 7, digestion: 0 };
  s.checkErfolge();
  for (const id of ['erf_zwei_zirkel', 'erf_hundert_kaempfe', 'erf_sequenz_8', 'erf_sequenz_7']) assert.ok(s.erfolgImSlot(id) && s.erfolgFrei(id), id);
  assert.ok(!s.erfolgFrei('erf_sequenz_6'));
  // Neuer Durchlauf: global bleibt, im Spielstand nichts
  const t = new GameState(content);
  assert.ok(t.erfolgFrei('erf_hundert_kaempfe'));
  assert.ok(!t.erfolgImSlot('erf_hundert_kaempfe'));
  t.checkErfolge();
  assert.equal(t.erfolgeStand().slot, 0);
  assert.equal(t.erfolgeStand().gesamt, 4);
  // Laden stellt Spielstand-Erfolge und Zähler wieder her
  const v = new GameState(content);
  v.load(s.serialize(null));
  assert.ok(v.erfolgImSlot('erf_hundert_kaempfe'));
  assert.equal(v.erfolgZaehler.kaempfe, 100);
});

test('Erfolge: in einem zweiten Spielstand erreicht = dort eingetragen, aber keine zweite Meldung', () => {
  const a = new GameState(content);
  a.checkErfolge();
  a.flags.add('case_01_closed');
  assert.equal(a.checkErfolge().length, 1);
  const b = new GameState(content);
  b.checkErfolge();
  const seen = [];
  b.on('erfolg', (d) => seen.push(d.id));
  b.flags.add('case_01_closed');
  assert.deepEqual(b.checkErfolge(), []);
  assert.deepEqual(seen, []);
  assert.ok(b.erfolgImSlot('erf_fall_1'));
});

test('Erfolge: Zähler für Nebenaufgaben, Nachtzug, Rivale, Nebelnacht, Online, Pfadwechsel, Prüfstein, Koop', () => {
  const s = new GameState(content);
  s.checkErfolge();
  for (const id of ['hauer', 'lohntueten', 'prediger', 'glutnest']) s.quests[`nba_${id}`] = 'done';
  s.endings.k3_nachtzug = 'k3_feierabend';
  s.rivalen = { p1: { status: 'erledigt', bogen: 4 } };
  s.flags.add('nebelnacht');
  for (let i = 0; i < 5; i++) s.erfolgKampf();
  s.erfolgEreignis('online');
  s.pathway = { id: 'eisen', seq: 3, digestion: 0, wechsel: { von: 'waage', ab: 3 }, verdauSiege: 3 };
  s.flags.add('k2_zelle_ausgebrochen');
  s.checkErfolge();
  for (const id of ['erf_nba_dunscar', 'erf_nachtzug', 'erf_rivale_sieg', 'erf_nebelnacht', 'erf_online', 'erf_pfadwechsel', 'erf_pruefstein', 'erf_sequenz_3', 'erf_zelle']) assert.ok(s.erfolgImSlot(id), id);
  assert.ok(!s.erfolgImSlot('erf_nba_wexmoor') && !s.erfolgImSlot('erf_rivale_bund') && !s.erfolgImSlot('erf_sequenz_2'));
});

test('Erfolge: Steam-Backend bekommt neue und beim Anbinden die alten', async () => {
  const { setErfolgBackend } = await import('../src/core/Erfolge.js');
  const s = new GameState(content);
  s.flags.add('case_01_closed');
  s.checkErfolge();
  const got = [];
  setErfolgBackend({ unlock: (a) => got.push(a) }, content.erfolge.list);
  assert.deepEqual(got, ['ACH_FALL_1']);
  s.flags.add('case_09_closed');
  s.checkErfolge();
  assert.deepEqual(got, ['ACH_FALL_1', 'ACH_FALL_9']);
  setErfolgBackend(null);
});

test('Erfolge: Wörterbuch Englisch gleich der JSON-Datei', async () => {
  const { readFileSync } = await import('node:fs');
  const { erfolgeWoerterbuch } = await import('../src/data/erfolge.js');
  const en = JSON.parse(readFileSync(new URL('../src/i18n/en/erfolge.json', import.meta.url), 'utf8'));
  assert.deepEqual(en, erfolgeWoerterbuch());
});

test('Erfolge: Icon-Atlas passt zur Liste', async () => {
  const { readFileSync } = await import('node:fs');
  for (const f of ['erfolge2_icons.png', 'erfolge2_icons_offen.png']) {
    const b = readFileSync(new URL(`../public/sprites/ui/${f}`, import.meta.url));
    const w = b.readUInt32BE(16), h = b.readUInt32BE(20);
    assert.equal(w, 8 * 16, f);
    assert.ok(h >= Math.ceil(content.erfolge.list.length / 8) * 16, f);
  }
});

// Codex DI: Post
import { TAKT_SECONDS } from '../src/core/Clock.js';

test('DI: Kontakt aus Gespräch, Zustellung nach Ankunft, höchstens zwei pro Tag, Antwort öffnet Folgebrief', () => {
  const s = new GameState(content);
  const ivy = content.npcs.ivy;
  s.seenNodes = new Set([`${ivy.dialogue}.start`, `${content.npcs.holt.dialogue}.start`, `${content.npcs.molly.dialogue}.start`]);
  s.playTime = 0;
  assert.deepEqual(s.checkPost(), []);
  s.flags.add('k2_arrived');
  const first = s.checkPost();
  assert.equal(first.length, 2);
  assert.deepEqual(s.checkPost(), []);
  s.playTime = TAKT_SECONDS * 1.2;
  const more = s.checkPost();
  assert.ok(more.length >= 1);
  const id = 'post_ivy_1';
  assert.ok(s.post.fach.some((f) => f.id === id));
  s.postLesen(id);
  assert.ok(s.flags.has('post_ivy_1_gelesen'));
  assert.ok(s.postAntworten(id, 0).ok);
  assert.ok(!s.postAntworten(id, 1).ok);
  assert.ok(s.flags.has('post_antwort_ivy_1_1'));
  s.flags.add('k4_arrived');
  s.playTime = TAKT_SECONDS * 5;
  for (let d = 5; d < 10; d++) { s.playTime = TAKT_SECONDS * d; s.checkPost(); }
  assert.ok(s.post.fach.some((f) => f.id === 'post_ivy_2'));
  // Spielstand
  const t = new GameState(content);
  t.load(s.serialize(null));
  assert.equal(t.post.fach.length, s.post.fach.length);
});

test('DI: Beilage einmalig, Beilagen-Gegenstände sind registriert', () => {
  for (const b of content.post.beilagen) if (b.kind !== 'currency') assert.ok(content.items[b.id], b.id);
  const s = new GameState(content);
  const brief = content.post.briefe.find((b) => Object.keys(b.beilage).some((k) => k !== 'schilling'));
  s.post.fach.push({ id: brief.id, tag: 0, gelesen: true, antwort: null, beilage: false });
  const item = Object.keys(brief.beilage)[0];
  assert.ok(s.postBeilage(brief.id).ok);
  assert.equal(s.itemCount(item), 1);
  assert.ok(!s.postBeilage(brief.id).ok);
});
