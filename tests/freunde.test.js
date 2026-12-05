import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import {
  nameProblem, cleanName, suggestName, looksLikeFriendCode, isOnline, friendStatus, splitFriends,
  addFriendText, activityOf, liveInvites, ONLINE_MS,
} from '../src/core/Freunde.js';

const NOW = Date.parse('2026-11-29T15:00:00Z');
const ago = (ms) => new Date(NOW - ms).toISOString();

test('Anzeigename: Länge und Zeichen wie in der Datenbank', () => {
  assert.equal(nameProblem('Seb'), '');
  assert.equal(nameProblem('  Jörg  der  Große '), '');
  assert.equal(cleanName('  Jörg  der  Große '), 'Jörg der Große');
  assert.match(nameProblem('ab'), /mindestens 3/);
  assert.match(nameProblem('x'.repeat(21)), /höchstens 20/);
  assert.match(nameProblem('Seb!'), /Erlaubt/);
  assert.match(nameProblem('.Seb'), /Erlaubt/);
  // dieselbe Regel steht als CHECK in der Migration
  const sql = readFileSync(new URL('../docs/supabase/nebelakten_freunde.sql', import.meta.url), 'utf8');
  assert.ok(sql.includes("'^[A-Za-z0-9ÄÖÜäöüß][A-Za-z0-9ÄÖÜäöüß _.-]*[A-Za-z0-9ÄÖÜäöüß]$'"));
});

test('Namensvorschlag aus Würfelduell-Namen, sonst neutraler Servervorschlag', () => {
  assert.equal(suggestName({ email: 'max.mustermann@example.org', user_metadata: {} }), '');
  assert.equal(suggestName({ email: 'a@b.de', user_metadata: { display_name: 'Würfel König!' } }), 'WürfelKönig');
});

test('Freundescode erkennen', () => {
  assert.ok(looksLikeFriendCode('K7QX2M'));
  assert.ok(looksLikeFriendCode('k7q x2m'));
  assert.ok(!looksLikeFriendCode('K7QX2'));
  assert.ok(!looksLikeFriendCode('K7QXO1')); // O und 1 kommen nicht vor
});

test('Online-Status und Texte', () => {
  const on = { status: 'accepted', last_seen: ago(20000), activity: 'raum' };
  const off = { status: 'accepted', last_seen: ago(ONLINE_MS + 1000) };
  assert.ok(isOnline(on, NOW));
  assert.ok(!isOnline(off, NOW));
  assert.ok(!isOnline({ status: 'accepted', last_seen: null }, NOW));
  assert.equal(friendStatus(on, NOW), 'online · hat einen Raum offen');
  assert.equal(friendStatus({ status: 'accepted', last_seen: ago(10 * 60000) }, NOW), 'zuletzt vor 10 Min.');
  assert.equal(friendStatus({ status: 'accepted', last_seen: ago(3 * 3600000) }, NOW), 'zuletzt vor 3 Std.');
  assert.equal(friendStatus({ status: 'accepted', last_seen: ago(30 * 3600000) }, NOW), 'zuletzt gestern');
  assert.equal(friendStatus({ status: 'pending', incoming: true }, NOW), 'möchte dein Freund sein');
  assert.equal(friendStatus({ status: 'pending', incoming: false }, NOW), 'Anfrage gesendet');
});

test('Liste: Anfragen, Freunde (online zuerst), gesendete', () => {
  const rows = [
    { user_id: '1', display_name: 'Zora', status: 'accepted', last_seen: ago(5000) },
    { user_id: '2', display_name: 'anna', status: 'accepted', last_seen: ago(ONLINE_MS * 3) },
    { user_id: '3', display_name: 'Bert', status: 'accepted', last_seen: ago(1000) },
    { user_id: '4', display_name: 'Cleo', status: 'pending', incoming: true },
    { user_id: '5', display_name: 'Dora', status: 'pending', incoming: false },
  ];
  const s = splitFriends(rows, NOW);
  assert.deepEqual(s.friends.map((f) => f.display_name), ['Bert', 'Zora', 'anna']);
  assert.deepEqual(s.incoming.map((f) => f.user_id), ['4']);
  assert.deepEqual(s.outgoing.map((f) => f.user_id), ['5']);
  assert.deepEqual(splitFriends(null, NOW), { incoming: [], friends: [], outgoing: [] });
});

test('Antworten beim Hinzufügen haben alle einen Text', () => {
  for (const r of ['sent', 'accepted', 'pending', 'already', 'self', 'notfound', 'limit', 'noprofile']) {
    assert.ok(!addFriendText(r).startsWith('Das hat nicht geklappt'), r);
  }
  assert.match(addFriendText('quatsch'), /nicht geklappt/);
});

test('Tätigkeit fürs Lebenszeichen', () => {
  assert.equal(activityOf({}), 'menu');
  assert.equal(activityOf({ started: true }), 'spiel');
  assert.equal(activityOf({ started: true, hosting: true }), 'raum');
  assert.equal(activityOf({ started: true, hosting: true, hostConnected: true }), 'koop');
  assert.equal(activityOf({ guest: true }), 'koop');
});

test('Einladungen: abgelaufene weg, je Absender die neueste, abgelehnte ausgeblendet', () => {
  const inv = (from, code, createdAgo, expiresIn) => ({ from_user: from, room_code: code, display_name: from, created_at: ago(createdAgo), expires_at: new Date(NOW + expiresIn).toISOString() });
  const list = [inv('a', 'AAAAA', 60000, 540000), inv('a', 'BBBBB', 1000, 599000), inv('b', 'CCCCC', 700000, -100000), inv('c', 'DDDDD', 1000, 599000)];
  assert.deepEqual(liveInvites(list, new Set(), NOW).map((i) => i.room_code), ['BBBBB', 'DDDDD']);
  assert.deepEqual(liveInvites(list, new Set(['c:DDDDD']), NOW).map((i) => i.room_code), ['BBBBB']);
});

test('Neue Texte stehen im EN-Wörterbuch', () => {
  const dir = new URL('../src/i18n/en/', import.meta.url);
  const en = Object.assign({}, ...readdirSync(dir).map((f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8'))));
  const src = ['../src/core/Freunde.js', '../src/ui/FreundeUi.js'].map((f) => readFileSync(new URL(f, import.meta.url), 'utf8')).join('\n');
  const strings = [...src.matchAll(/'([A-ZÄÖÜ][^'\n$]{3,})'/g)].map((m) => m[1]).filter((t) => /[a-zäöü]{2,}/.test(t) && !/^[A-Z][a-z]+[A-Z]/.test(t));
  const missing = strings.filter((t) => !(t in en) && !/^(Enter|Escape)$/.test(t) && !t.startsWith('A-Z'));
  assert.deepEqual(missing, []);
});
