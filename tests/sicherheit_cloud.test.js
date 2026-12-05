import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeRoomCode } from '../src/net/keys.js';
import { ptNeu, ptOffen, ptJson, ptZeile } from '../src/core/Playtest.js';
import { ptmPaket } from '../src/core/PlaytestModus.js';

test('Raumcode stammt aus Web Crypto und behält Länge und Alphabet der alten Gäste', (t) => {
  t.mock.method(globalThis.crypto, 'getRandomValues', (bytes) => {
    assert.equal(bytes.length, 5);
    bytes.set([0, 31, 32, 63, 1]);
    return bytes;
  });
  assert.equal(makeRoomCode(), 'A9A9B');
});

test('Übermittlung von Playtest-Notizen berücksichtigt Kontowechsel und frühere lokale Notizen', () => {
  const alt = ptNeu({ text: 'lokal' });
  const a = ptNeu({ text: 'eigen', konto: 'konto-a' });
  const b = ptNeu({ text: 'anderes Konto', konto: 'konto-b' });
  const liste = [alt, a, b, { ...a, hochgeladen: true }];
  assert.deepEqual(ptOffen(liste, 'konto-a'), [a]);
  assert.deepEqual(ptOffen(liste, 'konto-b', true), [alt, b]);
  assert.deepEqual(ptOffen(liste, null, true), []);
  assert.equal(ptZeile(a, 'konto-a').user_id, 'konto-a');
  assert.ok(!('konto' in JSON.parse(ptJson([a])).notizen[0]));
  assert.ok(!('konto' in ptmPaket({ notizen: [a] }).notizen[0]));
});

test('SQL-Vorschlag begrenzt das Lesen alter Einladungen und gewährt Schreibrechte nur auf Upload-Spalten', () => {
  const sql = readFileSync(new URL('../docs/supabase/sicherheit_vorschlag.sql', import.meta.url), 'utf8');
  assert.match(sql, /from_user = \(select auth.uid\(\)\)\s+or \(to_user = \(select auth.uid\(\)\)\s+and expires_at > now\(\)\s+and public.nebelakten_is_friend\(from_user\)/);
  assert.match(sql, /revoke all privileges on table public.nebelakten_saves from public, anon, authenticated/);
  const fields = ['user_id', 'slot', 'payload', 'save_rev', 'client_saved_at', 'device_id'];
  const grants = sql.match(/grant insert \(([^)]+)\),\s+update \(([^)]+)\)\s+on table public.nebelakten_saves to authenticated/);
  assert.ok(grants);
  for (const columns of grants.slice(1)) assert.deepEqual(columns.split(', '), fields);
});

test('Späte Freundesantworten eines früheren Kontos bleiben außerhalb der sichtbaren Sitzung', async () => {
  const { bindFriendAccount } = await import('../src/net/Freunde.js');
  const ui = {};
  const wechseln = bindFriendAccount(ui, () => ({
    liste: [], start() {}, stop() {}, rerender() {},
    async laden(p) { this.liste = await p; },
  }));
  wechseln('konto-a');
  const a = ui.friends;
  ui.frNameDraft = 'Name A';
  let antwort;
  const alt = a.laden(new Promise((resolve) => { antwort = resolve; }));
  wechseln('konto-b');
  const b = ui.friends;
  await b.laden(Promise.resolve(['Freund B']));
  antwort(['Freund A']);
  await alt;
  assert.equal(ui.frNameDraft, null);
  assert.deepEqual(ui.friends.liste, ['Freund B']);
  wechseln('konto-b');
  assert.equal(ui.friends, b);
  wechseln(null);
  assert.deepEqual(ui.friends.liste, []);
});
