// Unabhängiger Testlauf 21.12. (K1–K3 und Einstieg K4): Schlaf, Geldquelle an der Landstraße, verfallene Fährten, Postmeldung.
import test from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { journalQuestVisible } from '../src/core/journal.js';
import { TAKT_SECONDS } from '../src/core/Clock.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const halbgott = () => {
  const s = new GameState(content);
  s.pathway = { id: 'laterne', seq: 5, digestion: 0 };
  s.maxHp = s.calcMaxHp();
  return s;
};

test('Schlafen füllt die Nerven bis zum eigenen Höchstwert und senkt sie nie', () => {
  const s = halbgott();
  const max = s.maxComposure();
  assert.ok(max > 100, `Höchstwert wächst mit den Sequenzen (${max})`);
  s.composure = max;
  s.hp = 1;
  assert.equal(s.schlafErholung('nacht'), s.maxHp - 1);
  assert.equal(s.composure, max);
  s.composure = 5;
  s.schlafErholung('nacht');
  assert.equal(s.composure, max);
  // Nickerchen wie bisher: halbes Leben, mindestens 60 Nerven, nie weniger als vorher
  s.hp = 1; s.composure = 5;
  s.schlafErholung('nickerchen');
  assert.equal(s.hp, 1 + Math.round(s.maxHp * 0.5));
  assert.equal(s.composure, 60);
  s.composure = max;
  s.schlafErholung('nickerchen');
  assert.equal(s.composure, max);
});

test('Zu zweit erholen sich beide, denn die Nacht zählt für beide', () => {
  const s = halbgott();
  s.addP2();
  s.p2.pathway = { id: 'eisen', seq: 6, digestion: 0 };
  const max2 = s.withPlayer(2, () => s.maxComposure());
  s.composure = 10; s.p2.hp = 1; s.p2.composure = 3;
  s.schlafErholung('nacht');
  assert.equal(s.composure, s.maxComposure());
  assert.equal(s.p2.hp, s.p2.maxHp);
  assert.equal(s.p2.composure, max2);
  s.p2.hp = 1; s.p2.composure = 3;
  s.schlafErholung('nickerchen');
  assert.equal(s.p2.hp, 1 + Math.round(s.p2.maxHp * 0.5));
  assert.equal(s.p2.composure, 60);
});

test('Landstraße: Wegskizze und Wegzehrung gibt es nur einmal je Spieltag', () => {
  for (const id of ['bj_vn_kartenzeichnerin', 'bj_vn_hausiererin']) {
    const s = new GameState(content);
    s.money = 100;
    const angebot = () => s.meets(content.dialogues[id].nodes.hub.choices.find((c) => c.next === 'dienst'));
    assert.ok(angebot(), `${id}: Angebot da`);
    s.applyEffects(content.dialogues[id].nodes.dienst_geleistet);
    assert.ok(!angebot(), `${id}: verkauft`);
    s.playTime += TAKT_SECONDS;
    assert.ok(angebot(), `${id}: später wieder da`);
  }
});

test('Wexmoor-Fährten verfallen mit ihrem Akt, statt ohne Ziel offen zu bleiben', () => {
  const ids = Object.keys(content.quests).filter((q) => q.startsWith('k2v_'));
  assert.equal(ids.length, 11);
  for (const id of ids) {
    const s = new GameState(content);
    s.flags.add('k2_arrived');
    const melden = [];
    s.on('quest', (e) => melden.push(e));
    s.startQuest(id);
    s.applyEffects({ sets_flags: ['egal'] });
    assert.equal(s.quests[id], 'active', id);
    s.applyEffects({ sets_flags: [content.quests[id].verfaellt_mit] });
    assert.equal(s.quests[id], 'failed', id);
    assert.ok(melden.some((e) => e.id === id && e.status === 'failed'));
    assert.ok(journalQuestVisible(s, id), 'in Wexmoor wird das Verfallen gemeldet');
  }
  // Die Quellen einer Fährte hängen am selben Akt wie ihre Frist
  for (const m of Object.values(content.maps)) for (const i of m.interactables ?? []) {
    const id = /^(k2v_[a-z]+)_spur\d$/.exec(i.id)?.[1];
    const akt = i.visible_if?.requires_quests_active?.find((q) => /^k2_akt\d$/.test(q));
    if (!id || !akt || !content.quests[id]) continue;
    assert.equal(content.quests[id].verfaellt_mit, akt === 'k2_akt5' ? 'kapitel2_done' : `${akt}_done`, i.id);
  }
});

test('Gestohlenes Sternglas verfällt, sobald Starling die Sternwarte verlässt', () => {
  const s = new GameState(content);
  s.startQuest('starglass');
  s.applyEffects({ sets_flags: ['briefed_09'] });
  assert.equal(s.quests.starglass, 'failed');
});

test('Postmeldung nennt das Notizbuch, denn nur dort liest man Briefe', () => {
  const texte = new GameState(content).postDaten().post.buero;
  assert.equal(texte.length, 3);
  for (const { text } of texte) { assert.match(text, /Notizbuch/); assert.doesNotMatch(text, /Büro/); }
});
