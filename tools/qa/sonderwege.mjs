// node tools/qa/sonderwege.mjs – dynamische Einstiege ergänzend zur statischen Sackgassenanalyse.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { GameState, GESTRICHENE_AUFTRAEGE } from '../../src/core/GameState.js';
import { DAY_NIGHT_SECONDS, DAY_SECONDS, FEST_DAY, FESTE, SEASONS, SEASON_SECONDS } from '../../src/core/Clock.js';
import { loadContent, talk, use, seeded } from '../../tests/helpers.js';
import { analyse, codeFlags } from '../sackgassen.mjs';
import { K3_SIEG } from '../../src/data/starlingBogen.js';
import { NS_UEBERGAENGE_AKTIV } from '../../src/data/nebelseite.js';

const content = loadContent();
const fresh = () => new GameState(content);
const staticResult = analyse(content, { codeFlags: codeFlags(fileURLToPath(new URL('../../src', import.meta.url))) });
const erledigt = new Set();

function fertig(s, quest) {
  assert.equal(s.quests[quest], 'done', quest);
  assert.ok(!erledigt.has(quest), quest);
  erledigt.add(quest);
}
function at(s, target) {
  assert.ok(staticResult.R.map.has(target.map), target.map);
  s.map = target.map;
  const obj = content.maps[s.map].interactables.find(i => i.id === target.id);
  assert.ok(obj && s.meets(obj.visible_if) && s.meets(obj.lock), target.id);
  return obj;
}
function dialogueAt(s, target, ...nodes) {
  const obj = at(s, target);
  talk(s, obj.dialogue, nodes.map(next => ({ next })));
}

for (const [kult, opfer] of [['sk_asche', 'wenz'], ['sk_flut', 'lotte'], ['sk_chor', 'jost']]) {
  const s = fresh();
  s.flags.add('k3_arrived');
  s.sektenUnlock();
  const npc = kult + '_opfer_' + opfer;
  const spot = Object.values(content.maps).find(m => m.npcs?.some(n => n.id === npc && s.meets(n.visible_if)));
  assert.ok(spot && staticResult.R.map.has(spot.id), npc);
  s.map = spot.id;
  const placement = spot.npcs.find(n => n.id === npc && s.meets(n.visible_if));
  talk(s, placement.dialogue ?? content.npcs[npc].dialogue, [{ next: 'hub' }, { next: 'hilfe' }]);
  const quest = kult + '_kette';
  assert.equal(s.quests[quest], 'active', quest);
  for (const [i, step] of content.quests[quest].steps.entries()) {
    dialogueAt(s, step.target, i < 4 ? 'sichern' : 'auszahlen');
    assert.ok(s.meets(step.done), step.text);
  }
  fertig(s, quest);
}

for (const [kult, nr, seed, picks] of [
  ['sk_asche', '05', 3, ['frei']], ['sk_flut', '05', 24, ['frei']], ['sk_chor', '05', 5, ['frei']],
  ['sk_asche', '08', 3, ['ablenken', 'abbauen']], ['sk_flut', '03', 13, ['entfernen']],
  ['sk_chor', '08', 4, ['ablenken', 'abbauen']],
]) {
  const s = fresh();
  s.flags.add('k3_arrived');
  s.sektenUnlock();
  const ev = s.sektenEreignis(kult + '_ereignis_' + nr);
  s.setSektenStufe(kult, ev.min_stufe);
  s.playTime = ev.zeit === 'nacht' ? DAY_NIGHT_SECONDS + 1 : 1;
  s.syncClock();
  s.map = ev.karten[0];
  assert.ok(staticResult.R.map.has(s.map));
  assert.equal(s.sektenBesuch(s.map, seeded(seed))?.id, ev.id, ev.id + ' Seed ' + seed);
  const [quest] = ev.start.start_quests;
  assert.equal(s.quests[quest], 'active', quest);
  if (ev.naechster_besuch) {
    s.playTime += 5;
    const visit = Object.values(content.maps).find(m => m.npcs?.some(n => n.id === ev.figur && s.meets(n.visible_if)));
    assert.ok(visit && staticResult.R.map.has(visit.id), ev.figur);
    s.map = visit.id;
  }
  talk(s, (ev.dialog ?? ev.naechster_besuch.dialog).id, picks.map(next => ({ next })));
  s.tickSekten();
  fertig(s, quest);
}
console.log('Sekten: 3 Ketten und 6 auf Kartenbesuch gewürfelte Ereignisaufträge abgeschlossen (Seeds 3, 24, 5, 3, 13, 4).');

for (const [fest, definition] of Object.entries(FESTE)) {
  const s = fresh();
  const quest = 'fs_' + fest + '_auftrag';
  const [start, ...steps] = content.quests[quest].steps;
  const festtag = SEASONS.indexOf(definition.season) * SEASON_SECONDS + (FEST_DAY - 1) * DAY_SECONDS + 1;
  s.playTime = festtag - DAY_SECONDS;
  s.tick(0);
  assert.throws(() => dialogueAt(s, start.target, 'fs_annehmen'), /keine verfügbare Option/);
  s.playTime = festtag;
  s.tick(0);
  dialogueAt(s, start.target, 'fs_annehmen');
  assert.equal(s.quests[quest], 'active', quest);
  s.playTime += DAY_SECONDS;
  s.tick(0);
  for (const step of steps.slice(0, 2)) {
    const obj = at(s, step.target);
    assert.equal(use(s, s.map, obj.id), 'ok');
    assert.ok(s.meets(step.done), step.text);
  }
  dialogueAt(s, start.target, 'fs_wahrheit', 'fs_offen');
  dialogueAt(s, start.target, 'fs_lohn');
  fertig(s, quest);
}
console.log('Feste: alle 3 am vierten Saisontag angenommen und nach Festende abgeschlossen.');

const s = fresh();
s.flags.add('k4_arrived');
s.pathway = { id: 'eisen', seq: 5, digestion: 0 };
for (const seq of [5, 4, 3, 2]) {
  s.pathway.seq = seq;
  s.tick(0);
  for (const g of content.heimkehr.gebete) {
    assert.equal(s.quests[g.quest], g.hoer < seq ? undefined : 'active', g.quest + ' Seq ' + seq);
  }
}
for (const g of content.heimkehr.gebete) {
  const target = content.quests[g.quest].steps.at(-1).target;
  const obj = at(s, target);
  assert.equal(use(s, s.map, obj.id), 'ok');
  assert.ok(s.flags.has('glaeubiger_' + g.id), g.id);
  fertig(s, g.quest);
}
console.log('Heimkehr: 6 Gebete ab Seq 4/3/2 durch die Spieluhr gestartet und vor Ort abgeschlossen.');

const gestrichen = ['k3n_drehscheibe', 'koop_ds_horchen', 'koop_ds_schleuse'];
for (const quest of gestrichen) {
  assert.ok(GESTRICHENE_AUFTRAEGE.includes(quest));
  const alt = fresh();
  alt.flags.add('k3_arrived');
  alt.quests[quest] = 'active';
  alt.tracked = quest;
  alt.dunscarOffen();
  assert.equal(alt.quests[quest], undefined);
  assert.notEqual(alt.tracked, quest);
}
assert.deepEqual(new Set(staticResult.neverStarted), new Set([...erledigt, ...gestrichen]));
console.log('Auftragsabgleich: 18 abgeschlossen, 3 ausdrücklich gestrichen und aus laufendem Journal entfernt.');

const wx = fresh();
wx.map = 'wx_bahnhof';
const zelle = wx.arrest();
assert.equal(zelle.map, 'wx_zelle');
assert.ok(content.maps[zelle.map].spawns[zelle.spawn]);
wx.map = zelle.map;
talk(wx, 'wx_zelle', ['Die Strafe absitzen.']);
assert.equal(wx.pendingTravel?.map, 'wx_bahnhof');

const zug = fresh();
zug.flags.add('auf_starling_gesehen');
zug.flags.add('auf_schaffner_p1');
zug.flags.add(K3_SIEG); // seit dem K3-Bogen fährt nur der Sieger Starling nach (starlingBogen.js)
assert.equal(use(zug, 'ds_endbahnhof', 'auf_zug_nach_oben'), 'ok');
assert.equal(zug.pendingTravel?.map, 'cw_gleisfuss');
zug.flags.add('k6_schaffner2_p1');
assert.equal(use(zug, 'cw_kronenarchiv', 'k6_zug_hoch'), 'ok');
assert.equal(zug.pendingTravel?.map, 'hs_himmelsstadt2');
// Nebelseite seit 07.12. abgeschaltet (NS_UEBERGAENGE_AKTIV): ihre Karten bleiben nur für alte Spielstände gebaut
const nsKarten = NS_UEBERGAENGE_AKTIV ? [] : Object.keys(content.maps).filter(id => content.maps[id].nebelseite);
assert.deepEqual(Object.keys(content.maps).filter(id => !staticResult.R.map.has(id)).sort(), ['hs_himmelsstadt', ...nsKarten, 'wx_zelle'].sort());
console.log('Ortsabgleich: Zelle über Festnahme betreten und verlassen. Erster Zug stürzt nach Calderwick, zweiter erreicht hs_himmelsstadt2. hs_himmelsstadt bleibt die Karte des Teststarts ?aufstieg=himmel.');
