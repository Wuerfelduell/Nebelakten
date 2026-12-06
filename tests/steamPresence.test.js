import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { presenceAus, presenceStart, onlineGruppenId } from '../src/core/SteamPresence.js';
import { gruppeAusFall } from '../src/core/QuestBuch.js';
import { loadContent } from './helpers.js';

const content = loadContent();
function stand() {
  return { content, flags: new Set(), map: 'revier', quests: {}, endings: {},
    quest: id => content.quests[id], knownFacts: () => [] };
}

test('Erkunden zeigt nur offene, im Notizbuch sichtbare Akten des laufenden Kapitels', () => {
  const s = stand();
  assert.deepEqual(presenceAus(null), { steam_display: '#Hauptmenue' });
  assert.deepEqual(presenceAus(s), { steam_display: '#Unterwegs', kapitel: '1', ort: 'Kettlegate' });
  s.quests = { case_01: 'active', case_02: 'active' };
  s.tracked = 'case_01';
  assert.equal(presenceAus(s).fall, '1');
  s.endings.case_01 = 'privates Ende';
  assert.equal(presenceAus(s).fall, '2');
  s.flags.add('kapitel1_done');
  s.map = Object.keys(content.maps).find(id => content.maps[id].city === 'wexmoor');
  s.knownFacts = id => id === 'k2a_tinte' ? ['spur'] : [];
  assert.deepEqual(presenceAus(s), { steam_display: '#Fallakte', kapitel: '2', ort: 'Wexmoor', fall: 'k2a_tinte' });
  s.flags.add('kapitel2_done');
  s.knownFacts = id => id === 'kapitel3' ? ['spur'] : [];
  assert.equal(presenceAus(s).fall, 'kapitel3');
  for (let k = 4; k <= 7; k++) {
    s.flags.add(`kapitel${k - 1}_done`);
    assert.deepEqual(presenceAus(s), { steam_display: '#Unterwegs', kapitel: String(k), ort: 'Wexmoor' });
  }
  s.map = 'unbekannt';
  assert.deepEqual(presenceAus(s), { steam_display: '#Kapitel', kapitel: '7' });
});

test('Kampf und Koop melden ausschließlich öffentliche Felder, Host und Gast dieselbe Gruppe', async () => {
  const peer = 'ab'.repeat(16);
  const koop = await onlineGruppenId(peer);
  assert.match(koop, /^[0-9a-f]{32}$/);
  assert.notEqual(koop, peer);
  assert.equal(await onlineGruppenId(peer), koop);
  assert.notEqual(await onlineGruppenId('cd'.repeat(16)), koop);
  assert.equal(await onlineGruppenId('RAUMCODE'), null);
  const gruppe = { steam_player_group: koop, steam_player_group_size: '2' };
  assert.deepEqual(presenceAus(stand(), { koop }), { steam_display: '#KoopLokal', spieler: '2', ...gruppe });
  assert.deepEqual(presenceAus(null, { koop, online: true }), { steam_display: '#KoopOnline', spieler: '2', ...gruppe });
  assert.deepEqual(presenceAus(stand(), { koop, kampf: true }), { steam_display: '#Kampf', ...gruppe });
  assert.deepEqual(presenceAus(stand(), { kampf: true }), { steam_display: '#Kampf' });
});

test('Gedrosselte Meldung bündelt Wechsel, überspringt Duplikate und wiederholt Fehler', async () => {
  let tick;
  let n = 0;
  let zustand = presenceAus(null);
  const log = [];
  presenceStart(() => zustand, werte => { log.push(werte); return ++n !== 2; },
    (fn, ms) => { tick = fn; assert.equal(ms, 5000); });
  await new Promise(resolve => setImmediate(resolve));
  zustand = presenceAus(stand());
  zustand = presenceAus(stand(), { kampf: true });
  assert.equal(log.length, 1);
  await tick();
  await tick();
  await tick();
  assert.deepEqual(log.map(w => w.steam_display), ['#Hauptmenue', '#Kampf', '#Kampf']);
});

test('Steamworks übersetzt jeden Anzeigetoken und jede benannte frühe Akte in beiden Sprachen', () => {
  const lesen = pfad => readFileSync(new URL(pfad, import.meta.url), 'utf8');
  const code = lesen('../src/core/SteamPresence.js');
  const token = [...code.matchAll(/'(#[A-Za-z]+)'/g)].map(m => m[1]);
  for (const akte of content.cases) {
    if (['k1', 'k2', 'k3'].includes(gruppeAusFall(akte.id)) && !/^Fall \d+:/.test(akte.title)) token.push(`#Akte_${akte.id}`);
  }
  const vdf = lesen('../docs/steam/rich_presence.vdf');
  assert.match(vdf, /^"lang"\s*\{/);
  const sprachen = new Map([...vdf.matchAll(/"(english|german)"\s*\{\s*"tokens"\s*\{((?:\s*"[^"]+"\s*"[^"]+")+)\s*\}\s*\}/g)]
    .map(([, sprache, block]) => [sprache, new Map([...block.matchAll(/"([^"]+)"\s*"([^"]+)"/g)].map(m => [m[1], m[2]]))]));
  for (const sprache of ['english', 'german']) {
    for (const t of token) assert.ok(sprachen.get(sprache)?.has(t), `${sprache} ${t}`);
  }
});
