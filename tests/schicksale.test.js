// Seb 2026-11-27: Story-Widersprüche nach anderen Enden finden (tools/schicksale.mjs)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { pruefeSchicksale, endenUebersicht } from '../tools/schicksale.mjs';
import { RIVALEN } from '../src/data/rivale.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const stand = (...flags) => { const s = new GameState(content); for (const f of flags) s.flags.add(f); return s; };
const npc = (map, id) => content.maps[map].npcs.find((n) => n.id === id);

test('niemand taucht nach seinem Ende wieder auf (verhaftet, suspendiert, verschwunden, tot)', () => {
  const fehler = pruefeSchicksale(content);
  assert.deepEqual(fehler, [], fehler.map((f) => `${f.wo}: ${f.warum}`).join('\n'));
});

test('Übersicht der Enden: jeder Fall mit mehreren Enden hat Flags, die nur manche Enden setzen', () => {
  const u = endenUebersicht(content);
  const c1 = u.find((f) => f.fall === 'case_01');
  assert.deepEqual(c1.flags.map((x) => x.flag).sort(), ['c1_wrong', 'elias_dead', 'elias_rescued']);
});

test('Kettlegate: Hester, Moll, Holt und Anselm passen zum gewählten Ende', () => {
  assert.equal(stand('briefed_03', 'hester_lost').meets(npc('revier', 'hester').visible_if), false, 'verschwundene Hester liegt nicht im Revier');
  assert.ok(stand('briefed_03', 'hester_saved').meets(npc('revier', 'hester').visible_if));
  assert.equal(stand('hester_saved').meets(npc('ebba', 'moll').visible_if), false, 'Moll sitzt in der Zelle');
  assert.ok(stand('hester_lost').meets(npc('ebba', 'moll').visible_if), 'falsches Ende: Moll bleibt frei');
  const holt = npc('altmarkt', 'holt');
  assert.equal(stand('fs_fest_laternennacht_aktiv', 'holt_suspended').meets(holt.visible_if), false, 'suspendierter Holt nicht beim Fest');
  const s = stand('c2_wrong');
  assert.match(s.nodeText(content.dialogues.anselm.nodes.start), /drei Nächten in der Zelle/);
  assert.match(stand().nodeText(content.dialogues.anselm.nodes.start), /^Gott zum Gruße/);
});

test('Fall 9: Miriam Vey kann man nicht anklagen, wenn sie schon in Haft sitzt', () => {
  const vey = content.dialogues.marlowe.nodes.accuse9.choices.find((c) => c.next === 'vey9');
  assert.equal(stand('vey_arrested').meets(vey), false);
  assert.ok(stand('vey_fled').meets(vey));
});

test('Post: Briefe von Verhafteten und Suspendierten kommen nicht', () => {
  for (const [id, flag] of [['post_holt_1', 'holt_suspended'], ['post_gouvernante_1', 'wren_arrested'], ['post_ivy_1', 'c2_wrong']]) {
    const b = content.post.briefe.find((x) => x.id === id);
    const s = stand('k2_arrived', ...b.ausloeser.requires_flags);
    s.post.anker[b.ausloeser.zeitanker] = 0;
    assert.ok(s.postFaellig(b), `${id} ohne ${flag}`);
    s.flags.add(flag);
    assert.equal(s.postFaellig(b), false, `${id} mit ${flag}`);
  }
  for (const b of content.post.briefe.filter((x) => x.absender === 'molly')) assert.doesNotMatch(b.text, /Miss Wren/, `${b.id}: Wren sitzt meist in Haft`);
  assert.equal(content.npcs.pip.name, 'Pip', 'der Zeitungsjunge heißt nicht wie das verschwundene Waisenkind Benji');
});

test('Wexmoor: Kit erinnert sich, wenn du ihn in Kettlegate hast festnehmen lassen', () => {
  const start = content.dialogues.kit_wexmoor.nodes.start;
  assert.match(stand('kit_arrested').nodeText(start), /Zelle/);
  assert.doesNotMatch(stand().nodeText(start), /Zelle/);
});

test('Heimkehr: Kahn, Leuchtturm und Rache in Wexmoor passen zum Ende von Kapitel 2', () => {
  const sichtbar = (s, map, id) => content.maps[map].interactables.filter((x) => (x.id === `hk_${id}` || x.id.startsWith(`hk_${id}__`)) && s.meets(x.visible_if));
  const held = (...flags) => { const s = stand('k2_arrived', 'k3_arrived', 'k4_arrived', 'kapitel2_done', ...flags); s.pathway = { id: 'eisen', seq: 3, digestion: 0 }; return s; };
  for (const ende of ['k2_end_rein', 'k2_end_moor', 'k2_end_lichtmeister', 'k2_end_meer']) {
    for (const [map, id] of [['wx_kahn', 'wx_kahn'], ['wx_leuchtturm', 'wx_leuchtturm']]) {
      const s = held(ende);
      const v = sichtbar(s, map, id);
      assert.equal(v.length, 1, `${ende} ${id}: genau ein Nachhall`);
      if (ende === 'k2_end_meer') assert.match(v[0].text, id === 'wx_kahn' ? /draußen im Moor/ : /brennt noch/);
      s.applyEffects(v[0].effects);
      assert.equal(sichtbar(s, map, id).length, 0, `${ende} ${id}: nach dem Lesen weg`);
    }
  }
  const boss = content.encounters.hkr_wexmoor_boss;
  const intro = (s) => boss.intro_varianten.find((v) => s.meets(v))?.text ?? boss.intro;
  assert.match(intro(held('k2_end_meer')), /übers Moor entkommen/);
  assert.match(intro(held('k2_end_lichtmeister')), /Lichtmeister/);
  assert.equal(intro(held('k2_end_moor')), boss.intro);
  const rost = content.encounters.hkr_kettlegate_trupp;
  const rostIntro = (s) => rost.intro_varianten.find((v) => s.meets(v))?.text ?? rost.intro;
  assert.match(rostIntro(held('rost_broken')), /zerschlagen/);
  assert.match(rostIntro(held('c5_wrong')), /verraten/);
  assert.doesNotMatch(rostIntro(held()), /zerschlagen|verraten/, 'wer die Rostbrüder nie bekämpft hat, hat sie auch nicht zerschlagen');
});

test('Rivale: nach dem Bogen-Finale wartet er nicht mehr im Pfadviertel', () => {
  for (const pid of Object.keys(RIVALEN)) {
    const s = new GameState(content);
    s.pathway = { id: pid, seq: 4, digestion: 0 };
    assert.ok(s.rivaleText('viertel_fort', 1)?.length > 20, pid);
  }
});

test('Varrowmouth: Verzicht auf Sequenz 1 ist ein harter Riegel (Seb 2026-11-27)', () => {
  const held = (...flags) => { const s = stand(...flags); s.pathway = { id: 'eisen', seq: 2, digestion: 100 }; s.inventory.trank_eisen_1 = 1; return s; };
  const frei = held();
  assert.ok(frei.startHoch().ok, 'ohne Verzicht beginnt die Prüfung der ersten Sequenz');
  const zu = held('k6_seq1_verzicht');
  assert.equal(zu.seq1Verschlossen(), true);
  assert.match(zu.startHoch().text, /für immer verschlossen/);
  assert.match(zu.performRitual().text, /für immer verschlossen/);
  zu.testmodus = true; // selbst wenn das Ritual als vollzogen gilt: kein Trank
  assert.match(zu.drinkCheck('trank_eisen_1').reason, /für immer verschlossen/);
  // Das Verzicht-Ende gibt es seit dem Varrowmouth-Umbau nicht mehr; alte Stände mit dem Flag bleiben verschlossen
});

test('Lichtmeister-Ende: Zunder steht nicht mehr am Kahn, ihr Zettel liegt lesbar auf der Kiste (PH A5)', () => {
  const kahn = content.maps.wx_kahn;
  const zettel = kahn.interactables.find((o) => o.id === 'zunder_zettel');
  const kiste = kahn.decor.filter((d) => d.visible_if?.requires_flags?.includes('k2_end_lichtmeister'));
  for (const fl of [['k2_zunder_free'], []]) { // vorher befreit oder nie gefangen
    const s = stand('k2_met_zunder', 'kapitel2_done', 'k2_end_lichtmeister', ...fl);
    assert.equal(s.meets(npc('wx_kahn', 'zunder').visible_if), false, 'Zunder ausgeblendet');
    assert.ok(s.meets(zettel.visible_if), 'Zettel lesbar');
    assert.ok(kiste.length === 1 && kiste.every((d) => s.meets(d.visible_if)), 'Kiste sichtbar');
  }
  for (const ende of ['k2_end_rein', 'k2_end_moor', 'k2_end_meer']) {
    const s = stand('k2_met_zunder', 'kapitel2_done', ende, 'k2_zunder_free');
    assert.ok(s.meets(npc('wx_kahn', 'zunder').visible_if), `${ende}: Zunder bleibt am Kahn`);
    assert.equal(s.meets(zettel.visible_if), false, `${ende}: kein Zettel`);
  }
});

test('Bestes K1-Ende: Marlowe gibt die Abschriften nur einmal (an der Kuppel), am Bahnsteig nur ein Verweis (doppelte Briefübergabe)', () => {
  const kuppel = readFileSync(new URL('../src/data/case_09.json', import.meta.url), 'utf8');
  assert.match(kuppel, /Abschriften von Starlings vier Briefen in ihrer eigenen Handschrift/);
  const src = readFileSync(new URL('../src/data/uebergaenge.js', import.meta.url), 'utf8');
  const bahnsteig = src.split('abschied_marlowe: {')[1].split('abschied_vey')[0];
  assert.doesNotMatch(bahnsteig, /Umschlag: Abschriften/);
  assert.match(bahnsteig, /den Umschlag, den sie dir an der Kuppel gegeben hat/);
});

test('Zunders Mutter: im Lichtmeister-Ende ehrlich abgeschlossen, egal in welcher Reihenfolge (Seb 22.12.)', async () => {
  const { questZusammenfassung } = await import('../src/core/QuestBuch.js');
  // Name gefunden, dann Lichtmeister
  const a = new GameState(content);
  a.applyEffects({ start_quests: ['k2_s_fenn'], sets_flags: ['k2_met_zunder', 'k2_fenn_found'] });
  assert.equal(a.quests.k2_s_fenn, 'active', 'ohne Ende bleibt die Abgabe bei Zunder offen');
  a.applyEffects({ sets_flags: ['kapitel2_done', 'k2_end_lichtmeister'] });
  assert.equal(a.quests.k2_s_fenn, 'done');
  assert.equal(a.flags.has('k2_s_fenn_done'), false, 'Zunder hat es nicht erfahren');
  assert.match(questZusammenfassung(a, 'k2_s_fenn').ende?.text ?? '', /Zunder erfährt es nicht von dir/);
  // Erst Lichtmeister, dann Name an der Wand
  const b = new GameState(content);
  b.applyEffects({ start_quests: ['k2_s_fenn'], sets_flags: ['k2_met_zunder', 'kapitel2_done', 'k2_end_lichtmeister'] });
  assert.equal(b.quests.k2_s_fenn, 'active', 'vor dem Fund bleibt die Suche offen');
  b.applyEffects({ sets_flags: ['k2_fenn_found'] });
  assert.equal(b.quests.k2_s_fenn, 'done');
  // Anderes Ende: weiter zu Zunder, normaler Abschluss ohne die Notiz
  const c = new GameState(content);
  c.applyEffects({ start_quests: ['k2_s_fenn'], sets_flags: ['k2_met_zunder', 'k2_fenn_found', 'kapitel2_done', 'k2_end_moor'] });
  assert.equal(c.quests.k2_s_fenn, 'active');
  c.applyEffects({ sets_flags: ['k2_s_fenn_done'], complete_quests: ['k2_s_fenn'] });
  assert.equal(questZusammenfassung(c, 'k2_s_fenn').ende, null);
});
