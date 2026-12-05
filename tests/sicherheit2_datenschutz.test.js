import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as Cloud from '../src/net/Cloud.js';
import { ensureProfile } from '../src/net/Freunde.js';
import { notizStart, notizListe } from '../src/ui/PlaytestUi.js';
import { ptSpeichern, ptNeu } from '../src/core/Playtest.js';

// Alle Auth-/Tabellenaufrufe enden an lokalen Doubles. Auch ein unerwarteter Fetch geht nie ins Netz.
let sb;
const originalFetch = globalThis.fetch;
const storage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
const data = new Map();
before(async () => {
  globalThis.fetch = () => { throw new Error('Netzwerkzugriff im lokalen Test'); };
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, value), removeItem: (key) => data.delete(key),
  } });
  sb = await Cloud.client();
});
after(() => {
  globalThis.fetch = originalFetch;
  if (storage) Object.defineProperty(globalThis, 'localStorage', storage); else delete globalThis.localStorage;
});
function anmeldung(t) {
  t.mock.method(sb.auth, 'signInWithPassword', async ({ email }) => ({ data: { user: { id: email.split('@')[0], email } } }));
  return (email) => Cloud.signIn(email, 'test-passwort');
}

test('Registrierung übergibt die E-Mail nur als Anmeldeadresse', async (t) => {
  let input;
  t.mock.method(sb.auth, 'signUp', async (request) => { input = request; return { data: { user: { id: 'a' } } }; });
  const email = 'vorname.nachname@example.invalid';
  await Cloud.signUp(email, 'test-passwort');
  assert.equal(input.email, email);
  assert.equal(input.options.data?.display_name, undefined);
});

test('Automatische Freundesprofil-Anlage übernimmt weder Mailpräfix noch alte daraus erzeugte Metadaten', async (t) => {
  const email = 'lange.konto.bezeichnung1234567890@example.invalid';
  let metadata = {};
  t.mock.method(sb.auth, 'signInWithPassword', async () => ({ data: { user: { id: 'konto', email, user_metadata: metadata } } }));
  const namen = [];
  t.mock.method(sb, 'rpc', async (rpc, { p_name }) => { assert.equal(rpc, 'nebelakten_ensure_profile'); namen.push(p_name); return { data: [] }; });
  for (const meta of [{}, { display_name: email.split('@')[0].slice(0, 24) }, { display_name: 'Nebelblick' }]) {
    metadata = meta;
    await Cloud.signIn(email, 'test-passwort');
    await ensureProfile();
  }
  assert.deepEqual(namen, ['', '', 'Nebelblick']); // leer → neutraler serverseitiger Ermittlername
});

test('Zwei Konten im selben Browser teilen beim Speichern keine Gerätekennung', async (t) => {
  const anmelden = anmeldung(t);
  const zeilen = [];
  const felder = [];
  t.mock.method(sb, 'from', (table) => {
    assert.equal(table, 'nebelakten_saves');
    return {
      upsert: async (row) => { zeilen.push(row); return {}; },
      select: (cols) => { felder.push(cols); return { eq: () => ({ order: async () => ({ data: [] }) }) }; },
    };
  });
  data.set('nebelakten-geraet', 'kennung-aus-alter-version');
  for (const konto of ['anna', 'berta']) {
    await anmelden(`${konto}@example.invalid`);
    await Cloud.uploadSave(1, { rev: 1, savedAt: 12345 });
    await Cloud.listSaves();
  }
  assert.deepEqual(zeilen.map((row) => row.user_id), ['anna', 'berta']);
  assert.ok(zeilen.every((row) => !Object.hasOwn(row, 'device_id')));
  assert.ok(felder.every((cols) => !cols.split(',').includes('device_id')));
});

function notizFenster() {
  const textfeld = { addEventListener() {}, blur() {} };
  const layer = { addEventListener(type, cb) { this[type] = cb; }, querySelector: (s) => s === '.pt-text' ? textfeld : null };
  return {
    layer, state: {}, touch: true,
    open(modal, html) { this.modal = modal; this.html = html; return layer; },
    close() { this.modal = null; },
    klick(aktion) { return layer.click({ target: { closest: () => ({ dataset: { pt: aktion, armed: '1' } }) } }); },
  };
}

test('Im angemeldeten Notizfenster kann der Spieler lokal speichern oder ausdrücklich mit dem Team teilen', async (t) => {
  await anmeldung(t)('tester@example.invalid');
  const rows = [];
  t.mock.method(sb, 'from', (table) => {
    assert.equal(table, 'nebelakten_playtest_notes');
    return { upsert: async (batch) => { rows.push(...batch); return {}; } };
  });
  const ui = notizFenster();
  assert.equal(notizStart(ui), true);
  assert.match(ui.html, /Spielteam/);
  assert.match(ui.html, /Nur auf diesem Gerät speichern/);
  ui.layer.querySelector('.pt-text').value = 'Eigene lokale Notiz';
  ui.klick('lokal');
  assert.equal(ui.modal, null);
  assert.equal(notizStart(ui), true);
  ui.layer.querySelector('.pt-text').value = 'Geteilte Notiz';
  ui.notiz.foto = 'data:image/jpeg;base64,Zm90bw==';
  ui.klick('foto');
  ui.klick('speichern');
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(rows.map((r) => [r.user_id, r.text]), [['tester', 'Geteilte Notiz']]);
  assert.equal(rows[0].kontext.geraet, 'touch');
  assert.equal(rows[0].screenshot, null);
});

test('Einzel- und Sammellöschung benennen beim Playtest den lokalen Geltungsbereich, auch auf Englisch', async () => {
  const ui = notizFenster();
  ptSpeichern([ptNeu({ text: 'Notiz', kontext: {} })]);
  notizListe(ui);
  assert.match(ui.html, /title="Notiz auf diesem Gerät löschen"/);
  assert.match(ui.html, /Alle auf diesem Gerät löschen/);
  await ui.klick('allesweg');
  assert.match(ui.html, /Die Notizen wurden auf diesem Gerät gelöscht\./);
  const en = JSON.parse(readFileSync(new URL('../src/i18n/en/playtest.json', import.meta.url)));
  for (const text of ['Notiz auf diesem Gerät löschen', 'Alle auf diesem Gerät löschen', 'Die Notizen wurden auf diesem Gerät gelöscht.', 'Nur auf diesem Gerät speichern']) assert.ok(en[text], text);
});

test('Blockierter Browserspeicher meldet beim Sammellöschen den Fehler', async (t) => {
  const ui = notizFenster();
  ptSpeichern([ptNeu({ text: 'Behalten', kontext: {} })]);
  t.mock.method(globalThis.localStorage, 'setItem', () => { throw new Error('Speicher gesperrt'); });
  notizListe(ui);
  await ui.klick('allesweg');
  assert.match(ui.html, /Löschen auf diesem Gerät fehlgeschlagen\./);
  assert.match(ui.html, /Behalten/);
});

test('Eine ohne Konto geöffnete Notiz bleibt auch bei Anmeldung vor dem Speichern lokal', async (t) => {
  t.mock.method(sb.auth, 'signOut', async () => ({ error: null }));
  await Cloud.signOut();
  const ui = notizFenster();
  assert.equal(notizStart(ui), true);
  assert.doesNotMatch(ui.html, /Speichern und hochladen/);
  await anmeldung(t)('anderes-konto@example.invalid');
  const writes = t.mock.method(sb, 'from', () => { throw new Error('Unerwarteter Tabellenzugriff'); });
  ui.layer.querySelector('.pt-text').value = 'Offline erfasst';
  ui.klick('speichern');
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(writes.mock.callCount(), 0);
});

test('Schon die Startseite lädt beide Schriftschnitte und erweiterte lateinische Zeichen von der Spielseite', () => {
  const startseite = new URL('https://spiel.example/Nebelakten/');
  const index = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const links = [...index.matchAll(/<link\b([^>]+)>/gi)].map(([, attrs]) => ({
    rel: attrs.match(/\brel="([^"]+)"/)?.[1], href: attrs.match(/\bhref="([^"]+)"/)?.[1],
  }));
  const ressourcen = links.filter(({ rel }) => ['preconnect', 'dns-prefetch', 'preload', 'stylesheet'].includes(rel));
  for (const { href } of ressourcen) assert.equal(new URL(href, startseite).origin, startseite.origin, href);
  const schrift = ressourcen.find(({ href }) => href?.endsWith('/pixelify-sans.css'));
  assert.ok(schrift, 'lokales Schrift-Stylesheet im Startdokument');
  const cssDatei = new URL(`../public/${schrift.href}`, import.meta.url);
  const css = readFileSync(cssDatei, 'utf8');
  const faces = [...css.matchAll(/@font-face\s*\{([^}]+)\}/g)].map(([, face]) => face);
  assert.equal(faces.length, 2);
  for (const teil of ['latin', 'latin-ext']) {
    const face = faces.find((regel) => regel.includes(`pixelify-sans-${teil}-wght-normal.woff2`));
    assert.match(face, /font-family:\s*'Pixelify Sans'/);
    assert.match(face, /font-weight:\s*400 700/); // inklusive der bisherigen Schnitte 400 und 600
    const url = face.match(/url\(([^)]+)\)/)[1];
    assert.equal(new URL(url, new URL(schrift.href, startseite)).origin, startseite.origin);
    assert.equal(readFileSync(new URL(url, cssDatei)).toString('ascii', 0, 4), 'wOF2');
  }
  const lizenz = readFileSync(new URL('./OFL.txt', cssDatei), 'utf8');
  assert.match(lizenz, /Copyright 2021 The Pixelify Sans Project Authors/);
  assert.match(lizenz, /SIL OPEN FONT LICENSE Version 1\.1/);
});
