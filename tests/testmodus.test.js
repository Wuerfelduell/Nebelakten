// Verborgener Testmodus: Geschichte erledigt, Bosse leben, Zirkel immer offen, alle Städte erreichbar.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { testCodeOk } from '../src/core/Testmodus.js';
import { lockedCities } from '../src/core/Travel.js';
import { Combat } from '../src/core/Combat.js';
import { loadContent } from './helpers.js';

const content = loadContent();

test('Falsches Kennwort wird abgelehnt', async () => {
  assert.equal(await testCodeOk(''), false);
  assert.equal(await testCodeOk('test'), false);
});

test('Testmodus: Aufträge erledigt, keine Siege, Bosse sichtbar, Zirkel offen, nichts gesperrt', () => {
  const s = new GameState(content);
  s.flags.add('k2_arrived');
  assert.ok(lockedCities(s).length);
  s.startTestmodus();
  assert.ok(Object.keys(content.quests).every((q) => s.quests[q] === 'done'));
  assert.ok(![...s.flags].some((f) => f.startsWith('won_')));
  assert.deepEqual(lockedCities(s), []);
  for (const id of Object.keys(content.gatherings.circles)) {
    assert.ok(s.gatheringOpen(id) && s.isMember(id) && !s.sessionHeld(id), id);
  }
  for (const m of Object.values(content.maps)) {
    for (const o of [...(m.interactables ?? []), ...(m.roamers ?? [])]) {
      if (o.encounter && content.encounters[o.encounter]?.boss) assert.ok(s.sichtbar(o), `${m.id}:${o.encounter}`);
    }
  }
  const data = s.serialize();
  const t = new GameState(content);
  assert.ok(t.load(data) && t.testmodus);
});

test('Ohne Testmodus bleibt alles wie es war', () => {
  const s = new GameState(content);
  assert.equal(s.testmodus, false);
  assert.equal(s.serialize().testmodus, undefined);
});

test('Testmodus: alle Zutaten und Formeln im Inventar, keine Tragkraftgrenze, keine Unruhe', () => {
  const s = new GameState(content);
  const zutaten = Object.keys(content.items).filter((id) => content.items[id].kind === 'ingredient');
  const formeln = Object.keys(content.items).filter((id) => content.items[id].kind === 'formula');
  s.pathway = { id: 'laterne', seq: 9, digestion: 0 };
  s.setUnruhe(50);
  assert.ok(s.unruhe > 0);
  s.startTestmodus();
  assert.ok(zutaten.every((id) => s.itemCount(id) >= 10));
  assert.ok(formeln.every((id) => s.itemCount(id) >= 1));
  assert.equal(s.unruhe, 0);
  assert.equal(s.pathway.digestion, 100);
  s.pathway.digestion = 0;
  s.tick(5);
  assert.equal(s.pathway.digestion, 100);
  assert.ok(s.carryWeight() > s.carryCapacity());
  assert.equal(s.isOverloaded(), false);
  s.setUnruhe(90);
  s.tickPathway(5);
  assert.equal(s.unruhe, 0);
  s.inventory[zutaten[0]] = 0;
  s.tick(5);
  assert.equal(s.itemCount(zutaten[0]), 10);
  const t = new GameState(content);
  assert.ok(t.load(JSON.parse(JSON.stringify(s.serialize()))));
  assert.ok(formeln.every((id) => t.itemCount(id) >= 1));
});

test('Testmodus: Rituale vollzogen, Wächter mit 1 Leben', () => {
  const s = new GameState(content);
  s.pathway = { id: 'eisen', seq: 5, digestion: 100 };
  assert.equal(s.ritualDone('eisen', 4), false);
  const normal = new Combat(s, 'hg_schwellenwaechter_eisen');
  assert.ok(normal.enemy.hp > 1);
  s.startTestmodus();
  assert.equal(s.ritualDone('eisen', 4), true);
  assert.equal(s.drinkCheck('trank_eisen_4').ok, true);
  assert.equal(new Combat(s, 'hg_schwellenwaechter_eisen').enemy.hp, 1);
  assert.equal(new Combat(s, 'hg_grenzwaechter_eisen').enemy.hp, 1);
});

test('Testmodus: jeder Trank jedes Pfads lässt sich trinken (auch Kessel 5 ohne Sud), für beide Spieler', () => {
  const s = new GameState(content);
  s.testmodus = true;
  s.addP2();
  for (const pl of [1, 2]) {
    s.withPlayer(pl, () => {
      for (const pid of Object.keys(content.pathways)) {
        for (const seq of [8, 7, 6, 5, 4, 3, 2, 1]) {
          if (!content.items[`trank_${pid}_${seq}`]) continue;
          s.pathway = { id: pid, seq: seq + 1, digestion: 100 };
          s.addItem(`trank_${pid}_${seq}`);
          const c = s.drinkCheck(`trank_${pid}_${seq}`);
          assert.ok(c.ok, `Spieler ${pl}, ${pid} ${seq}: ${c.reason}`);
        }
      }
      s.pathway = { id: 'kessel', seq: 6, digestion: 100 };
      assert.equal(s.drink('trank_kessel_5', () => 0.99).ok, true);
      assert.equal(s.pathway.seq, 5);
    });
  }
});

test('Testmodus: Ausrüstungs-Sets für ehrliche Kampftests, je Spieler, alte Ausrüstung weg', async () => {
  const { TEST_SETS } = await import('../src/core/Testmodus.js');
  for (const set of TEST_SETS) for (const id of [...set.waffen, ...set.kleidung, ...set.artefakte, ...Object.keys(set.dinge)]) assert.ok(content.items[id], `${set.id}: ${id}`);
  const s = new GameState(content);
  assert.match(s.testAusruesten('k1_typisch'), /Nur im Testmodus/);
  s.startTestmodus();
  s.pathway = { id: 'eisen', seq: 4, digestion: 100 };
  s.addItem('k3h_faeustel');
  s.testAusruesten('k3_ende');
  s.testAusruesten('k1_typisch');
  assert.equal(s.pathway.seq, 7);
  assert.equal(s.weapon, 'zirkel_ritualdolch');
  assert.equal(s.itemCount('k3h_faeustel'), 0, 'stärkere Waffe aus früherem Test weg');
  assert.equal(s.itemCount('k3h_kupplungsring'), 0);
  assert.ok(s.isWorn('mantel_leder') && s.isWorn('hut_helm'));
  assert.deepEqual(s.activeArtifacts().sort(), ['augenbinde_odile', 'rahmenloser_spiegel', 'richterhammer']);
  assert.equal(s.itemCount('tonikum'), 10);
  assert.equal(s.hp, s.maxHp);
  assert.ok(Object.keys(s.inventory).some((id) => content.items[id]?.kind === 'formula'), 'Formeln bleiben');
  // Spieler 2 bekommt sein eigenes Set, Spieler 1 bleibt unberührt
  assert.match(s.testAusruesten('k1_knapp', 2), /Spieler 2 spielt nicht mit/);
  s.addP2();
  s.p2.pathway = { id: 'laterne', seq: 9, digestion: 100 };
  s.testAusruesten('k1_knapp', 2);
  assert.equal(s.p2.pathway.seq, 7);
  assert.equal(s.p2.weapon, 'schlagstock');
  assert.equal(s.weapon, 'zirkel_ritualdolch');
  s.testSequenz(6, 2);
  assert.equal(s.p2.pathway.seq, 6);
  assert.equal(s.pathway.seq, 7);
  // ohne Pfad: Ausrüstung ja, Sequenz nicht
  const t = new GameState(content);
  t.startTestmodus();
  assert.match(t.testAusruesten('k1_typisch'), /Noch kein Pfad/);
  assert.equal(t.weapon, 'zirkel_ritualdolch');
});

test('Testmodus: Bosse zum Direktstart, Kapitelbosse oben, ohne Folgephasen und Ritualwächter, Orte gültig', () => {
  const s = new GameState(content);
  const gruppen = s.testBosse();
  assert.equal(gruppen[0].titel, 'Kapitelbosse');
  assert.equal(gruppen[0].bosse[0].id, 'starling_fight');
  assert.equal(gruppen[0].bosse[0].map, 'sternwarte');
  const alle = gruppen.flatMap((g) => g.bosse);
  assert.equal(new Set(alle.map((b) => b.id)).size, alle.length, 'jeder Boss nur einmal');
  for (const b of alle) {
    assert.ok(content.encounters[b.id]?.boss, b.id);
    assert.ok(b.map === null || content.maps[b.map], `${b.id}: ${b.map}`);
    assert.ok(!b.id.startsWith('hg_') && !/_phase\d/.test(b.id) && b.id !== 'starling_stern', b.id);
  }
  assert.ok(alle.some((b) => b.id === 'wx_brandt_rein' && b.map === 'wx_leuchtturm'));
  assert.ok(alle.some((b) => b.id === 'leuchtfeuer' && b.name === 'K2: Das Leuchtfeuer' && b.map === 'wx_leuchtturm'), 'Leuchtfeuer steht bei den Kapitelbossen vor Brandt');
  assert.ok(alle.some((b) => b.id === 'ds_starling' && b.map === 'ds_endbahnhof'));
});
