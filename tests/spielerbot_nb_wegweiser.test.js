// Spielerbot NB 14.12. (Kettlegate): Wegweiser nach dem Bericht bei Marlowe und verborgene Ziele im HUD.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { questTarget } from '../src/core/Guide.js';
import { UiHud } from '../src/ui/UiHud.js';
import { loadContent, talk, use, fight, EXPERT } from './helpers.js';

const content = loadContent();
const BOSS = { defend: EXPERT, skill: 'wuchtschlag', chain: true, healBelow: 15 };

function base(flags, done, seq, weapon) {
  const s = new GameState(content);
  s.honor = 60;
  flags.forEach((f) => s.flags.add(f));
  done.forEach((q) => { s.quests[q] = 'done'; });
  s.addItem(weapon); s.equip(weapon); s.addItem('verband', 6);
  s.pathway = { id: 'eisen', seq, digestion: 0 };
  s.updateMaxHp(); s.hp = s.maxHp;
  return s;
}

test('Fall 4: nach dem Bericht zeigt der Wegweiser in den Uhrturm, nicht auf Marlowe', () => {
  const s = base(['briefed_01', 'travel_ashgrove', 'travel_ebba', 'travel_docks', 'case_01_closed', 'elias_rescued', 'reported_01', 'case_02_closed',
    'hester_saved', 'briefed_03', 'case_03_raid', 'case_03_closed', 'rook_arrested'], ['case_01', 'case_02', 'case_03'], 9, 'stockdegen');
  talk(s, 'marlowe', []); talk(s, 'marlowe', ['Nordtor']);
  use(s, 'theater', 'mirror_table'); talk(s, 'diva', ['jener Nacht']); use(s, 'theater', 'prompter'); talk(s, 'agnes', ['Felix']);
  s.combine('voice_stolen', 'felix_choir'); use(s, 'theater', 'trapdoor'); talk(s, 'mott', ['Theater']); talk(s, 'ezra', ['Turmuhr']); talk(s, 'hettie', ['Schlagwerk']);
  s.combine('tunnel_route', 'tower_tones');
  use(s, 'uhrturm', 'vial'); talk(s, 'starling', ['Was kann Sternglas']); s.combine('glass_vials', 'tower_tones');
  assert.equal(questTarget(s, 'case_04').id, 'marlowe', 'vor dem Bericht: zu Marlowe');
  talk(s, 'marlowe', ['Stimmen stiehlt', 'Gaskanal']);
  assert.ok(s.flags.has('case_04_showdown'));
  let t = questTarget(s, 'case_04');
  assert.equal(t.step, 'Stell den Täter im Uhrturm');
  assert.deepEqual([t.map, t.id], ['uhrturm', 'felix'], 'erst Felix stellen (die Phiolen erscheinen danach)');
  fight(s, 'felix_fight', BOSS);
  t = questTarget(s, 'case_04');
  assert.deepEqual([t.map, t.id], ['uhrturm', 'vials']);
});

test('Fall 5: nach dem Bericht führt der Wegweiser durch die Resonanzkammer, nicht zu Marlowe', () => {
  const s = base(['briefed_01', 'travel_ashgrove', 'travel_ebba', 'travel_docks', 'travel_nordtor', 'case_01_closed', 'elias_rescued', 'reported_01', 'case_02_closed',
    'hester_saved', 'briefed_03', 'case_03_raid', 'case_03_closed', 'rook_arrested', 'epilogue3_seen', 'briefed_04', 'case_04_closed', 'felix_arrested', 'epilogue4_seen'],
  ['case_01', 'case_02', 'case_03', 'case_04'], 8, 'ossuarklinge');
  talk(s, 'marlowe', ['Gießerei']);
  use(s, 'giesserei', 'mould'); talk(s, 'nachtwaechter', ['Gießerei']); use(s, 'haus_vey', 'list'); talk(s, 'waescherin', ['Kundinnen']);
  s.combine('bell_cast', 'seven_voices'); talk(s, 'brannock', ['gemietet']); use(s, 'giesserei', 'ledger'); talk(s, 'brannock', ['M. V.']);
  talk(s, 'oda_vey', ['Schwester']); s.money = Math.max(s.money, 1); talk(s, 'kind_streuner', ['Schleierfrau']); s.combine('foundry_buyer', 'vey_face');
  talk(s, 'brannock', ['Glocke jetzt']);
  talk(s, 'ezra', ['Glocke, die es nicht gibt']); talk(s, 'hettie', ['bricht man']); talk(s, 'starling', ['Glocke zerstören']); s.combine('bell_hour', 'bell_flaw');
  assert.equal(questTarget(s, 'case_05').id, 'marlowe');
  talk(s, 'marlowe', ['Glocke hängt', 'Neumond']);
  const ziel = () => { const t = questTarget(s, 'case_05'); return [t.map, t.id]; };
  assert.deepEqual(ziel(), ['resonanzkammer', 'angel']);
  fight(s, 'bronzeengel', BOSS);
  assert.deepEqual(ziel(), ['resonanzkammer', 'vey']);
  fight(s, 'miriam', BOSS);
  assert.deepEqual(ziel(), ['resonanzkammer', 'bell']);
});

test('HUD: Hinweis auf die Geistsicht steht vorn und geht bei langen Zielen nicht verloren', () => {
  const s = new GameState(content);
  s.map = 'ballsaal';
  const t = { map: 'ballsaal', id: 'lamp', name: 'Die Gäste unter dem Kronleuchter betrachten', mapName: 'Ballsaal', district: 'ashgrove' };
  const text = UiHud.prototype.goalText.call({ state: s }, t);
  assert.match(text, /^Geistsicht \(Q\): Die Gäste unter dem Kronleuchter betrachten · hier$/);
  s.spiritVision = true;
  assert.ok(s.seesHidden());
  assert.doesNotMatch(UiHud.prototype.goalText.call({ state: s }, t), /Geistsicht/);
});

test('HUD-Zeile bricht zwischen Wörtern um statt mitten im Wort abzuschneiden', async () => {
  const css = (await import('node:fs')).readFileSync('src/style.css', 'utf8');
  const rule = css.match(/\.goal \.gmain \{[^}]*\}/)[0];
  assert.doesNotMatch(rule, /nowrap/);
  assert.match(rule, /line-clamp: 2/);
});
