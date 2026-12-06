import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GameState } from '../src/core/GameState.js';
import { loadContent, talk, use } from './helpers.js';

const content = loadContent();
const frisch = () => new GameState(content);
const json = (s) => JSON.parse(JSON.stringify(s.serialize(s.position)));

test('Nerven beider Spieler bleiben beim Laden erhalten, alte Stände starten wie bisher', () => {
  const s = frisch();
  s.addP2();
  s.setComposure(17);
  s.withPlayer(2, () => s.setComposure(31));
  const stand = json(s);
  const neu = frisch();
  assert.ok(neu.load(stand));
  assert.deepEqual([neu.composure, neu.p2.composure], [17, 31]);
  delete stand.composure;
  assert.ok(neu.load(stand));
  assert.equal(neu.composure, neu.maxComposure());
});

test('Defekte Zahlen in einem Koop-Stand vergiften den nächsten Welt-Tick und Belohnungen nicht', () => {
  const s = frisch();
  s.addP2();
  const stand = json(s);
  for (const k of ['hp', 'money', 'honorCarry', 'unruhe', 'playTime']) stand[k] = 'kaputt';
  delete stand.honor;
  Object.assign(stand.p2, { hp: {}, composure: {}, unruhe: {} });
  assert.ok(s.load(stand));
  s.addMoney(2);
  s.addHonor(4, 'Test');
  s.tick(1);
  for (const k of ['hp', 'money', 'honor', 'honorCarry', 'unruhe', 'playTime']) assert.ok(Number.isFinite(s[k]), k);
  for (const k of ['hp', 'composure', 'unruhe']) assert.ok(Number.isFinite(s.p2[k]), 'p2.' + k);
});

test('Unlesbare Talentlisten und einzelne defekte Buffs lassen gültige Nachbarn beider Spieler stehen', () => {
  const s = frisch();
  s.addP2();
  const stand = json(s);
  const buff = { key: 'atk', value: 2, until: 12, source: 'test' };
  const defekt = { ...buff, value: 'kaputt' };
  stand.buffs = [null, defekt, buff];
  stand.p2.skillHidden = {};
  stand.p2.buffs = [null, defekt, buff];
  assert.ok(s.load(stand));
  s.tick(1);
  assert.deepEqual(s.buffs, [buff]);
  assert.deepEqual(s.p2.buffs, [buff]);
  assert.deepEqual(s.p2.skillHidden, []);
  stand.p2.buffs = {};
  assert.ok(s.load(stand));
  assert.deepEqual(s.p2.buffs, []);
});

test('Stückzahlen aus beschädigtem JSON addieren sich für beide Spieler und Lager numerisch', () => {
  const s = frisch();
  s.addP2();
  const stand = json(s);
  for (const ziel of [stand.inventory, stand.p2.inventory, stand.storage]) Object.assign(ziel, { verband: '2', tonikum: -3, lampenoel: true });
  stand.stashes = { revier: { verband: '2', tonikum: -3, lampenoel: true } };
  stand.p2.hp = 900;
  stand.p2.maxHp = 'kaputt';
  assert.ok(s.load(stand));
  for (const ziel of [s.inventory, s.p2.inventory, s.storage, s.stashes.revier]) {
    assert.equal(ziel.verband, 2);
    assert.ok(!ziel.tonikum && !ziel.lampenoel);
  }
  s.addItem('verband');
  s.withPlayer(2, () => s.addItem('verband'));
  assert.equal(s.itemCount('verband'), 3);
  assert.equal(s.p2.inventory.verband, 3);
  assert.ok(Number.isFinite(s.p2.maxHp));
  assert.equal(s.p2.hp, s.p2.maxHp);
});

test('Postzustellung nach Laden verträgt beschädigte Briefe, Fristen und einzelne Gesprächsmarker', () => {
  const s = frisch();
  const stand = json(s);
  const brief = { id: s.content.post.briefe[0].id, gelesen: true, beilage: true, antwort: null, tag: 1 };
  stand.flags.push('k2_arrived');
  stand.seenNodes = [null, 'pimm.start'];
  stand.post = { fach: [brief, null], anker: null, faellig: 'kaputt', tag: 0, heute: 'kaputt' };
  assert.ok(s.load(stand));
  s.checkPost();
  assert.ok(s.postFach().some((b) => b.id === brief.id && b.beilage));
  assert.ok(Number.isFinite(s.post.anker.post_ankunft_2));
  assert.ok(Number.isInteger(s.post.heute));
  stand.post.fach = {};
  assert.ok(s.load(stand));
  s.checkPost();
});

test('Ein beschädigtes Endregister lässt sich nach dem Laden durch einen regulären Fallabschluss fortschreiben', () => {
  const s = frisch();
  for (const endings of ['kaputt', 12, []]) {
    const stand = { ...json(s), endings };
    assert.ok(s.load(stand));
    s.setEnding('c1_good');
    const neu = frisch();
    assert.ok(neu.load(json(s)));
    assert.equal(neu.endings.case_01, 'c1_good');
  }
});

test('Dunscar: das Journal eines aufgenommenen Mitglieds wird beim Laden ohne zweiten persönlichen Questlohn berichtigt', () => {
  const s = frisch();
  s.map = 'ds_endbahnhof';
  s.flags.add('kapitel2_done');
  s.pathway = { id: 'eisen', seq: 5, digestion: 36.5 };
  s.unruhe = 40.125;
  s.addP2();
  s.p2.pathway = { id: 'eisen', seq: 5, digestion: 20 };
  s.p2.unruhe = 30;
  use(s, s.map, 'k3a_ankunft');
  assert.ok(s.flags.has('k3h_aufnahme_done'));
  // Seit 06.12. bietet Dora die Frage nach der Aufnahme nicht mehr an; Stände von vorher können den Auftrag aber offen haben.
  assert.throws(() => talk(s, 'tm_ds_kerbholz', ['Was ist der Schichtbund?']), /keine verfügbare Option/);
  s.startQuest('k3h_aufnahme');
  s.flags.add('k3h_aufnahme_begonnen');
  s.track('k3h_aufnahme');
  assert.equal(s.tracked, 'k3h_aufnahme');
  const stand = json(s);
  const werte = t => [t.money, t.unruhe, t.pathway.digestion, t.p2.unruhe, t.p2.pathway.digestion];
  const neu = frisch();
  assert.ok(neu.load(stand));
  assert.equal(neu.quests.k3h_aufnahme, 'done');
  assert.notEqual(neu.tracked, 'k3h_aufnahme');
  assert.deepEqual(werte(neu), werte(s));
  assert.ok(neu.load(json(neu)));
  assert.deepEqual(werte(neu), werte(s));

  // Historische Stände ohne Aufnahmeflag erhalten wie bisher den erstmaligen Abschluss.
  stand.flags = stand.flags.filter(f => f !== 'k3h_aufnahme_done');
  assert.ok(neu.load(stand));
  s.finishQuest('k3h_aufnahme', 'done');
  assert.deepEqual(werte(neu), werte(s));
  assert.equal(neu.quests.k3h_aufnahme, 'done');
  assert.notEqual(neu.tracked, 'k3h_aufnahme');
});
