// Fall 7 „Ertrunken im Trockenen“ und Fall 8 „Die Schlafwandler von St. Brigid“: zwei parallele Fälle mit derselben Täterin.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { loadContent, talk, use, fight, SKILLED, EXPERT } from './helpers.js';
import { nextDeduction } from '../src/core/hints.js';
import { leadTarget, questTarget } from '../src/core/Guide.js';

const content = loadContent();
// Mit Sequenz 7 schlägt man mit dem Klingenwirbel zu; Bosse verlangen sauberes Timing
const BOSS = { defend: EXPERT, skill: 'klingenwirbel', chain: true, healBelow: 15 };

/** Zustand nach Fall 6 (Epilog gesehen). */
function afterCase6() {
  const s = new GameState(content);
  s.honor = 80;
  ['briefed_01', 'travel_ashgrove', 'travel_ebba', 'travel_docks', 'travel_nordtor', 'case_01_closed', 'elias_rescued', 'reported_01', 'case_02_closed',
    'hester_saved', 'briefed_03', 'case_03_raid', 'case_03_closed', 'rook_arrested', 'epilogue3_seen', 'briefed_04', 'case_04_closed', 'felix_arrested',
    'epilogue4_seen', 'briefed_05', 'case_05_closed', 'vey_arrested', 'epilogue5_seen', 'briefed_06', 'case_06_closed', 'mews_arrested', 'epilogue6_seen']
    .forEach((f) => s.flags.add(f));
  ['case_01', 'case_02', 'case_03', 'case_04', 'case_05', 'case_06'].forEach((q) => { s.quests[q] = 'done'; });
  s.addItem('ossuarklinge');
  s.equip('ossuarklinge');
  s.addItem('verband', 4);
  // Bis Fall 7/8 hat man über das Revier längst Sequenz 7 erreicht (Miss Wren ist ohne Durchbruch kaum zu schaffen).
  s.pathway = { id: 'eisen', seq: 7, digestion: 0 };
  s.updateMaxHp();
  s.hp = s.maxHp;
  return s;
}

function briefBoth(s) {
  talk(s, 'marlowe', ['Kontor']);
  assert.equal(s.quests.case_07, 'active');
  talk(s, 'kind_streuner', ['Erzähl', 'sehe mir']);
  assert.equal(s.quests.case_08, 'active');
}

function case7(s) {
  talk(s, 'finch', ['gefunden']);
  talk(s, 'finch', ['herein']);
  use(s, 'kontor_thorne', 'chute');
  assert.equal(s.combine('coal_prints', 'drowned_dry').result, 'new');
  use(s, 'kontor_thorne', 'desk');
  talk(s, 'matrose', ['Wasser']);
  assert.equal(s.combine('canal_water', 'drowned_dry').result, 'new');
  use(s, 'kontor_thorne', 'letter');
  talk(s, 'sufragette', ['protestiert']);
  talk(s, 'erbe', ['erbst']);
  talk(s, 'matrose', ['Edmund']);
  assert.equal(s.factStatus('heir_motive'), 'refuted');
}

function case8(s) {
  talk(s, 'molly', ['träumst']);
  talk(s, 'molly', ['Abendtee']);
  use(s, 'waisenhaus', 'tea');
  assert.equal(s.combine('sleep_tea', 'sleepwalk').result, 'new');
  talk(s, 'gouvernante', ['wandeln']);
  talk(s, 'rattenfaenger', [{ next: 'home' }]); // Wren-Vorwurf oder Flöten-Frage (QA-K1-03)
  assert.equal(s.factStatus('piper_lure'), 'refuted');
  talk(s, 'rattenfaenger', ['Kanal']);
  use(s, 'waisenhaus', 'gowns');
  talk(s, 'rattenfaenger', ['Wohin']);
  use(s, 'waisenhaus', 'threads');
  assert.equal(s.combine('dream_thread', 'sleepwalk').result, 'new');
  talk(s, 'molly', ['Benji']);
  use(s, 'waisenhaus', 'benjibed');
}

test('Fall 7 und 8: beide Briefings nach Fall 6, die Fälle wirken erst getrennt', () => {
  const s = afterCase6();
  briefBoth(s);
  case7(s);
  // Bevor man in St. Brigid war, steht nichts aus Fall 7 bei Fall 8 und umgekehrt
  assert.ok(!s.knownFacts('case_07').includes('benji_missing'));
  assert.ok(!s.knownFacts('case_08').includes('coal_prints'));
  const cross = [];
  s.on('cross', (x) => cross.push(`${x.fact}>${x.case}`));
  case8(s);
  assert.ok(cross.includes('coal_prints>case_08'), 'Querverbindung wird gemeldet');
  // Benjis Kohlenstaub schlägt die Brücke: die Spuren tauchen im jeweils anderen Fall auf
  assert.ok(s.knownFacts('case_08').includes('coal_prints'));
  assert.ok(s.knownFacts('case_07').includes('benji_missing'));
  assert.ok(s.knownFacts('case_07').includes('canal_walk'));
  assert.ok(s.knownFacts('case_08').includes('foreclosure'));
  // Die Tipps finden die verbindenden Schlussfolgerungen
  assert.ok(['link_benji', 'link_motive'].includes(nextDeduction(s, 'case_08').deduction.id));
});

test('Fall 7 und 8: bestes Ende, beide Fälle über die Verbindung gelöst und Benji gefunden', () => {
  const s = afterCase6();
  briefBoth(s);
  case7(s);
  case8(s);
  assert.equal(s.combine('coal_prints', 'benji_missing').result, 'new');
  assert.equal(s.combine('foreclosure', 'sleep_tea').result, 'new');
  assert.equal(s.combine('canal_water', 'canal_walk').result, 'new');
  assert.ok(s.isCertain('link_motive') && s.isCertain('d8_thread'));
  talk(s, 'marlowe', ['St. Brigid', 'Traumfäden']);
  assert.ok(s.flags.has('case_78_showdown'));
  assert.equal(use(s, 'waisenhaus', 'keller'), 'ok');
  assert.equal(fight(s, 'traumfaden', BOSS).result.outcome, 'won');
  // Seb 07.12.: Miss Wren steht nach ihrer Verwandlung mit vollem Leben da; wer zu ihr hinabsteigt, verschnauft vorher (volle Leben und Nerven)
  s.hp = s.maxHp; s.composure = s.maxComposure();
  const { combat, result } = fight(s, 'miss_wren', BOSS);
  assert.ok(combat.weak);
  assert.equal(result.outcome, 'won');
  talk(s, 'webstuhl8', ['Namen']);
  assert.equal(s.endings.case_08, 'c8_perfect');
  assert.equal(s.quests.case_07, 'done');
  assert.equal(s.quests.case_08, 'done');
  assert.ok(s.flags.has('benji_found'));
  talk(s, 'marlowe', ['Danke']);
  assert.ok(s.flags.has('epilogue78_seen'));
});

test('Fall 7 und 8: ohne Benji-Verbindung nur den Webstuhl verbrennen', () => {
  const s = afterCase6();
  briefBoth(s);
  case7(s);
  case8(s);
  s.combine('foreclosure', 'sleep_tea');
  talk(s, 'marlowe', ['St. Brigid', 'Traumfäden']);
  fight(s, 'traumfaden', BOSS);
  fight(s, 'miss_wren', BOSS);
  talk(s, 'webstuhl8', ['anzünden']);
  assert.equal(s.endings.case_08, 'c8_good');
  assert.equal(s.quests.case_07, 'done');
});

test('Fall 7 und 8: falsche Spuren Erbe und Rattenfänger', () => {
  const s = afterCase6();
  briefBoth(s);
  talk(s, 'marlowe', ['Thorne ertrunken', 'Neffe']);
  assert.equal(s.endings.case_07, 'c7_heir');
  assert.equal(s.quests.case_08, 'active', 'Fall 8 läuft weiter');
  talk(s, 'marlowe', ['leid']);
  talk(s, 'marlowe', ['St. Brigid', 'Rattenfänger']);
  assert.equal(s.endings.case_08, 'c8_piper');
  talk(s, 'marlowe', ['leid']);
  assert.ok(s.flags.has('epilogue7_seen') && s.flags.has('epilogue8_seen'));
});

test('Fall 7 und 8: vorschnell über den Tee verhaften', () => {
  const s = afterCase6();
  briefBoth(s);
  talk(s, 'molly', ['träumst']);
  talk(s, 'molly', ['Abendtee']);
  use(s, 'waisenhaus', 'tea');
  s.combine('sleep_tea', 'sleepwalk');
  talk(s, 'marlowe', ['St. Brigid', 'Tee', 'Hol sie']);
  assert.equal(s.endings.case_08, 'c8_early');
  assert.equal(s.quests.case_07, 'done');
});

test('Fall 8 kommt von Nan Kettle: ohne Fall 8 zeigen Spur, Wegweiser und Marlowe zum Nachtmarkt', () => {
  const s = afterCase6();
  // Nach dem Epilog von Fall 6 wartet Fall 7 bei Marlowe
  assert.deepEqual(s.openLeads().map((l) => l.quest), ['case_07']);
  assert.equal(leadTarget(s, s.openLeads()[0]).id, 'marlowe');
  talk(s, 'marlowe', ['Kontor']);
  // Fall 7 läuft, Fall 8 ist noch nicht abgeholt: die Spur zeigt auf Nan am Nachtmarkt
  assert.deepEqual(s.openLeads().map((l) => l.quest), ['case_08']);
  const t = leadTarget(s, s.openLeads()[0]);
  assert.equal(t.map, 'nachtmarkt');
  assert.equal(t.id, 'kind_streuner');
  assert.equal(t.name, 'Nan Kettle');
  // Fall 7 falsch abgeschlossen, ohne je bei Nan gewesen zu sein
  talk(s, 'marlowe', ['Thorne ertrunken', 'Neffe']);
  assert.equal(s.endings.case_07, 'c7_heir');
  assert.equal(s.quests.case_08, undefined);
  const hint = s.nextHint();
  assert.ok(hint.lead && hint.quest.startsWith('Fall 8') && hint.text.includes('Nan Kettle'), 'Tipp nennt Nan');
  // Marlowe: erst der Epilog, dann die Erinnerung an Nan, dann der Hub
  talk(s, 'marlowe', ['leid']);
  assert.ok(s.flags.has('epilogue7_seen'));
  assert.equal(talk(s, 'marlowe', ['Was weiß', 'Nan'])[0], 'nan_reminder');
  assert.equal(talk(s, 'marlowe')[0], 'hub');
  // Bei Nan startet Fall 8, die Spur verschwindet
  talk(s, 'kind_streuner', ['Erzähl', 'sehe mir']);
  assert.equal(s.quests.case_08, 'active');
  assert.deepEqual(s.openLeads(), []);
  assert.equal(s.nextHint().lead, undefined);
});

test('Fall 7 und 8: Fall 7 vorschnell geschlossen, Fall 8 bleibt trotzdem lösbar (Brief im Kontor, Clara)', () => {
  const s = afterCase6();
  briefBoth(s);
  // Fall 7 falsch gelöst, bevor Brief, Schacht und Clara ausgewertet waren
  talk(s, 'marlowe', ['Thorne ertrunken', 'Neffe']);
  assert.equal(s.endings.case_07, 'c7_heir');
  talk(s, 'marlowe', ['leid']);
  case8(s);
  // Die zweite Quelle für die Räumung ist weiterhin erreichbar, solange Fall 8 läuft
  assert.equal(use(s, 'kontor_thorne', 'letter'), 'ok');
  talk(s, 'sufragette', ['protestiert']);
  assert.equal(s.factStatus('foreclosure'), 'likely');
  assert.equal(use(s, 'kontor_thorne', 'chute'), 'ok');
  assert.equal(s.combine('foreclosure', 'sleep_tea').result, 'new');
  assert.equal(s.combine('coal_prints', 'benji_missing').result, 'new');
  assert.ok(s.isCertain('link_motive') && s.isCertain('d8_thread'));
  talk(s, 'marlowe', ['St. Brigid', 'Traumfäden']);
  assert.ok(s.flags.has('case_78_showdown'));
  fight(s, 'traumfaden', BOSS);
  fight(s, 'miss_wren', BOSS);
  talk(s, 'webstuhl8', ['Namen']);
  assert.equal(s.endings.case_08, 'c8_perfect');
  // Ohne Fall 7 und 8 ist der Kontor-Brief nicht mehr zu sehen
  assert.throws(() => use(s, 'kontor_thorne', 'letter'), /unsichtbar/);
});

test('Fall 8 (Playtest Hoa): Kellertür steht ab den Fäden verriegelt da, und der Wegweiser nennt Miss Wrens Grund', () => {
  const s = afterCase6();
  briefBoth(s);
  case8(s);
  // Die Fäden führen in den Keller: die Tür ist sichtbar, aber zu, bis Marlowe das Haus absperren lässt
  const tuer = s.content.maps.waisenhaus.interactables.find((i) => i.id === 'keller');
  assert.ok(s.meets(tuer.visible_if), 'Kellertür sichtbar, sobald „Kinder an Fäden“ steht');
  assert.equal(use(s, 'waisenhaus', 'keller'), 'locked');
  assert.match(tuer.lock.footer, /Marlowe/);
  // Ohne Miss Wrens Grund zeigt der Wegweiser nicht stumm auf Marlowe, sondern auf den fehlenden Schritt
  const t = questTarget(s, 'case_08');
  // Seit 09.12. kommt der Kohlenschacht (optional, ebenfalls im Kontor) vor dem Grund, damit man nur einmal ins Kontor muss
  assert.match(t.step, /Miss Wrens Grund|Optional: Hängen/);
  assert.ok(t.notebook || ['kontor_thorne', 'altmarkt'].includes(t.map), `Ziel zeigt auf Grund-Quellen, nicht ${t.map}`);
  // Mit Grund (Pfändung zweifach belegt + Tee) geht es über Marlowe hinunter
  use(s, 'kontor_thorne', 'letter');
  talk(s, 'sufragette', ['protestiert']);
  assert.equal(s.combine('foreclosure', 'sleep_tea').result, 'new');
  assert.ok(s.isCertain('link_motive'));
  talk(s, 'marlowe', ['St. Brigid', 'Traumfäden']);
  assert.equal(use(s, 'waisenhaus', 'keller'), 'ok');
});

test('Fall 8: Optionaler Verbindungsschritt fällt weg, wenn Fall 7 schon geschlossen ist', () => {
  const s = afterCase6();
  briefBoth(s);
  s.quests.case_07 = 'done';
  const step = s.content.quests.case_08.steps.find((x) => /^Optional/.test(x.text));
  assert.ok(s.meets(step.skip_if));
});

test('Fall 8 (Hoa 09.12.): Wer nur dem Wegweiser folgt, kommt ohne Sackgasse und ohne Hin-und-her zum besten Ende', () => {
  const s = afterCase6();
  briefBoth(s);
  const orte = [];
  const ziel = () => { const t = questTarget(s, 'case_08'); if (t?.map && orte.at(-1) !== t.map) orte.push(t.map); return t; };
  // 1. Waisenhaus: ein Besuch reicht für alles, was dort liegt
  assert.equal(ziel().map, 'waisenhaus');
  talk(s, 'molly', ['träumst']);
  talk(s, 'molly', ['Abendtee']);
  for (const id of ['tea', 'gowns', 'benjibed']) { assert.equal(ziel().map, 'waisenhaus'); use(s, 'waisenhaus', id); }
  assert.equal(ziel().id, 'threads', 'die verborgenen Fäden gehören zum selben Besuch');
  use(s, 'waisenhaus', 'threads');
  assert.ok(ziel().notebook);
  s.combine('sleep_tea', 'sleepwalk');
  // 2. Jasper Reed direkt vor der Tür, ohne verwirrendes „braucht erst“
  let t = ziel();
  assert.equal(t.id, 'rattenfaenger');
  assert.equal(t.because, undefined);
  talk(s, 'rattenfaenger', [{ next: 'home' }]); // Wren-Vorwurf oder Flöten-Frage (QA-K1-03)
  talk(s, 'rattenfaenger', ['Kanal']);
  talk(s, 'rattenfaenger', ['Wohin']);
  s.combine('dream_thread', 'sleepwalk');
  // 3. Kontor: Schacht und Pult in einem Besuch, dann Clara draußen am Altmarkt
  t = ziel();
  assert.equal(t.map, 'kontor_thorne');
  use(s, 'kontor_thorne', 'chute');
  s.combine('coal_prints', 'benji_missing');
  assert.equal(ziel().map, 'kontor_thorne');
  use(s, 'kontor_thorne', 'letter');
  assert.ok(ziel().notebook);
  s.combine('foreclosure', 'sleep_tea');
  assert.equal(ziel().id, 'sufragette', 'zweite Quelle für die Räumung: Clara gleich draußen');
  talk(s, 'sufragette', ['protestiert']);
  // 4. Marlowe erst, wenn sie wirklich hinunterschickt (früher zeigte der Pfeil schon vorher auf sie und ihr Tee-Ende)
  assert.ok(s.isCertain('d8_thread') && s.isCertain('link_motive'));
  assert.equal(ziel().id, 'marlowe');
  talk(s, 'marlowe', ['St. Brigid', 'Traumfäden']);
  // 5. Keller: Fäden, Miss Wren, Webstuhl
  assert.equal(ziel().id, 'threads');
  fight(s, 'traumfaden', BOSS);
  assert.equal(ziel().id, 'wren');
  fight(s, 'miss_wren', BOSS);
  assert.equal(ziel().id, 'loom');
  talk(s, 'webstuhl8', ['Namen']);
  assert.equal(s.endings.case_08, 'c8_perfect');
  assert.deepEqual(orte, ['waisenhaus', 'ashgrove', 'kontor_thorne', 'altmarkt', 'revier', 'traumkeller']);
});

test('Fall 8: Solange die Fäden nur eine Quelle haben, zeigt der Wegweiser nicht auf Marlowe', () => {
  const s = afterCase6();
  briefBoth(s);
  case7(s);
  talk(s, 'molly', ['träumst']);
  talk(s, 'molly', ['Abendtee']);
  for (const id of ['tea', 'gowns', 'benjibed', 'threads']) use(s, 'waisenhaus', id);
  s.combine('sleep_tea', 'sleepwalk');
  s.combine('dream_thread', 'sleepwalk');
  s.combine('foreclosure', 'sleep_tea');
  assert.ok(!s.isCertain('d8_thread'));
  assert.equal(questTarget(s, 'case_08').id, 'rattenfaenger');
});

test('Licht für einen Schuldner: Wegweiser folgt Edmund ins Revier und schickt fürs Verknüpfen ins Notizbuch', () => {
  for (const haft of [false, true]) {
    const s = new GameState(content);
    ['briefed_07', 'case_07_closed', 'case_08_closed', 'wren_arrested', 'case_78_showdown'].forEach((f) => s.flags.add(f));
    if (haft) s.flags.add('edmund_arrested');
    Object.assign(s.quests, { case_07: 'done', case_08: 'done', kg_kodizill: 'active' });
    s.flags.add('kg_kodizill_original_gelesen'); s.addClue('kg_kodizill_fonds');
    s.flags.add('kg_kodizill_kopie_gelesen'); s.addClue('kg_kodizill_zweck');
    assert.equal(questTarget(s, 'kg_kodizill').id, 'kg_wren_besuch');
    s.flags.add('kg_wren_befragt'); s.addClue('kg_wren_fonds');
    assert.ok(questTarget(s, 'kg_kodizill').notebook, 'Verknüpfen zeigt ins Notizbuch, nicht zurück ins Kontor');
    const d = content.deductions.find((x) => x.id === 'kg_kodizill_schluss');
    s.combine(...d.pairs[0]);
    const t = questTarget(s, 'kg_kodizill');
    assert.equal(t.map, haft ? 'revier' : 'kontor_thorne', `Edmund ${haft ? 'sitzt im Revier' : 'ist im Kontor'}`);
  }
});
