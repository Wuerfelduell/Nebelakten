// Starlings Bogen (Seb 2026-11-30): Starling ist dir immer eine Stufe voraus. Keine harten Sperren, aber fast unmöglich.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { Combat } from '../src/core/Combat.js';
import { restId } from '../src/data/beyonderRest.js';
import { DS_STARLING, DS_GESTALT, K6_GESTALT, K1_SIEG, K3_SIEG, BRANDT_KAEMPFE } from '../src/data/starlingBogen.js';
import { lauf, PERFEKT } from '../tools/sim/starling_bogen.mjs';
import { PROFILE } from '../tools/sim/kettlegate.mjs';
import { loadContent } from './helpers.js';

const content = loadContent();
const E = content.encounters;
const angriffe = (e) => [...e.attacks, ...(e.phase2?.attacks ?? [])].filter((a) => !a.action);

test('Keine harten Sperren: Jeder Starling-Schlag ist parierbar, kein Schadensdeckel, keine Abwehr-Klausel', () => {
  for (const id of ['starling_stern', DS_STARLING, DS_GESTALT]) { // der Thron (K6) behält seine eigenen Regeln: dort ist Starling schlagbar
    const e = E[id];
    assert.ok(angriffe(e).every((a) => a.unparryable === false), `${id}: alles parierbar`);
    assert.equal(e.max_round_dmg, undefined, `${id}: kein Deckel`);
  }
  assert.equal(E.starling_stern.min_seq, 4);
  assert.equal(E.starling_stern.ward, false, 'er ist Seq 4, aber dein Schaden kommt voll an');
});

test('Kettlegate Phase 2: Geübte verlieren, wer immer perfekt pariert, gewinnt (tools/sim/starling_bogen.mjs)', () => {
  const seeds = [1, 2, 3];
  assert.equal(lauf('starling_stern', ['eisen'], PROFILE.geuebt, seeds).win, 0);
  assert.ok(lauf('starling_stern', ['eisen'], PERFEKT, seeds).win > 0);
});

test('Kettlegate Sieg: Erntelinse und Seq-4-Rest des eigenen Pfades, geheimer Erfolg; Niederlage: Geschichte geht weiter', () => {
  const s = new GameState(content);
  s.pathway = { id: 'laterne', seq: 7, digestion: 0 };
  const c = new Combat(s, 'starling_stern');
  c.outcome = 'won'; c.finish();
  assert.ok(s.flags.has(K1_SIEG) && s.flags.has('starling_beaten'));
  assert.equal(s.itemCount('starling_erntelinse'), 1);
  assert.equal(s.itemCount(restId('laterne', 4)), 1);
  assert.ok(content.items.starling_erntelinse.boons.some((b) => b.key === 'digest_mult' && b.value === 2));
  const l = new GameState(content);
  const d = new Combat(l, 'starling_stern');
  d.outcome = 'lost'; const r = d.finish();
  assert.ok(l.flags.has('starling_beaten') && l.flags.has('starling_k1_niederlage') && !l.flags.has(K1_SIEG));
  assert.deepEqual(r.travel, E.starling_stern.lose_to);
  assert.equal(l.itemCount('starling_erntelinse'), 0);
});

test('Koop: Starling ist erst besiegt, wenn er fällt; zu zweit bekommt jeder Beute', () => {
  const s = new GameState(content);
  s.pathway = { id: 'eisen', seq: 7, digestion: 0 };
  s.addP2();
  s.withPlayer(2, () => { s.pathway = { id: 'faden', seq: 7, digestion: 0 }; });
  const c = new Combat(s, 'starling_stern');
  assert.ok(c.duo);
  c.outcome = 'won'; c.finish();
  assert.equal(s.itemCount('starling_erntelinse'), 1);
  s.withPlayer(2, () => assert.equal(s.itemCount('starling_erntelinse'), 1));
});

test('Dunscar: Menschenform führt ohne Pause in die mythische Gestalt, Sieg gibt Fahrschein, Niederlage verbrennt dich', () => {
  assert.equal(E[DS_STARLING].on_win.combat, DS_GESTALT);
  const s = new GameState(content);
  s.pathway = { id: 'schluessel', seq: 4, digestion: 0 };
  const c = new Combat(s, DS_GESTALT);
  c.outcome = 'won'; c.finish();
  assert.ok(s.flags.has(K3_SIEG));
  assert.equal(s.itemCount('starling_fahrschein'), 1);
  assert.equal(s.itemCount(restId('schluessel', 3)), 1);
  const l = new GameState(content);
  const d = new Combat(l, DS_GESTALT);
  d.outcome = 'lost'; d.finish();
  assert.ok(l.flags.has('auf_verbrannt') && l.flags.has('kapitel3_done') && !l.flags.has(K3_SIEG));
});

test('Dunscar Gestalt: Die Ernte heilt ihn, wenn sie trifft', () => {
  const s = new GameState(content);
  s.pathway = { id: 'eisen', seq: 4, digestion: 0 }; s.updateMaxHp(); s.hp = s.maxHp;
  const c = new Combat(s, DS_GESTALT);
  const ernte = E[DS_GESTALT].phase2.attacks.find((a) => a.ernte);
  assert.ok(ernte && ernte.unparryable === false);
  c.enemy.hp = Math.round(c.enemy.maxHp / 2);
  const vorher = c.enemy.hp;
  c.resolveHit({ ...ernte, hitIndex: 0 }, 'miss');
  assert.ok(c.enemy.hp > vorher, 'getroffen: er erntet Leben zurück');
});

test('Thron: Mit dem Fahrschein rufst du sofort die Gestalt, ihr Sieg zählt wie der Sieg über Starling', () => {
  const g = E[K6_GESTALT];
  assert.equal(g.phase2, undefined);
  assert.ok(g.on_win.sets_flags.includes('won_hs2_starling'));
  const map = Object.values(content.maps).find((m) => m.interactables?.some((i) => i.id === 'hs2_starling_fahrschein'));
  const ort = map.interactables.find((i) => i.id === 'hs2_starling_fahrschein');
  const s = new GameState(content);
  assert.equal(s.meets(ort.visible_if), false);
  s.addItem('starling_fahrschein');
  assert.ok(s.meets(ort.visible_if));
});

test('Thron (Seb 2026-12-02): Starling stirbt und lässt seinen Rest; als Sequenz 1 bist du an ihm vorbei', () => {
  for (const id of ['hs2_starling', K6_GESTALT]) assert.ok(content.loot[id].drops.some((d) => d.item === 'rest_koenig_starling' && d.chance === 1), id);
  assert.ok(content.items.rest_koenig_starling);
  const e = E.hs2_starling;
  const s = new GameState(content);
  s.pathway = { id: 'laterne', seq: 2 };
  assert.equal(e.win_texte.find((v) => s.meets(v)), undefined, 'Seq 2: eingeholt');
  s.pathway.seq = 1;
  assert.match(e.win_texte.find((v) => s.meets(v)).text, /Ich bin an dir vorbei/);
  assert.equal(E[K6_GESTALT].win_texte, e.win_texte);
});

test('Wexmoor: Brandt ist Laterne Seq 5 mit Feuer und Ring, ihre Schwäche kennt, wer genug in der Hand hat', () => {
  for (const [id, ende] of Object.entries(BRANDT_KAEMPFE)) {
    const e = E[id];
    assert.equal(e.on_win.ending, ende);
    assert.ok(e.min_seq === 5 && e.ramp > 0 && e.phase2 && e.attacks.some((a) => a.action === 'heal'));
    assert.ok(e.hp > E.leuchtfeuer.hp, 'stärker als das Leuchtfeuer');
    assert.ok(content.loot[id].drops.some((d) => d.item === 'brandt_siegelring' && d.chance === 1));
  }
  const s = new GameState(content);
  assert.equal(s.meets(E.wx_brandt_rein.weak_if), false);
  s.flags.add('k2_hale_ally'); s.flags.add('k2_ratsbuch');
  assert.ok(s.meets(E.wx_brandt_rein.weak_if));
});

// Seb 06.12.2026 (Balancebericht HU): In Dunscar schlugen Laterne, Maske, Moor und Uhr die Gestalt in 3 von 4 Proben. Gewollt ist „fast nie“.
// Fix: die Gestalt ist nicht okkult (heiliger Schaden nicht doppelt) und die Ernte lässt sich nur parieren. Gemessen mit derselben Kampfsim
// wie der Bericht (tools/balance/hu-kampf.mjs, Seq 4 mit Gestalt, Kapitel-Ausrüstung): kein Pfad und kein Paar gewinnt mehr.
test('Dunscar Gestalt: nicht okkult, Ernte nur parierbar, kein Pfad schlägt Starling im geübten Spiel, perfektes Parieren schon', async () => {
  const g = E[DS_GESTALT];
  assert.equal(g.occult, false);
  assert.ok(g.phase2.attacks.filter((a) => a.ernte).every((a) => a.nur_parade && a.unparryable === false));
  const s = new GameState(content);
  s.pathway = { id: 'sq_uhr', seq: 4, digestion: 0 }; s.updateMaxHp(); s.hp = s.maxHp;
  const c = new Combat(s, DS_GESTALT);
  const ernte = g.phase2.attacks.find((a) => a.ernte);
  c.evading = true;
  assert.equal(c.resolveHit({ ...ernte, hitIndex: 0 }, 'dodge').result, 'miss', 'Ausweichen hilft nicht');
  assert.equal(c.resolveHit({ ...ernte, hitIndex: 0 }, 'parry').result, 'parry', 'Parieren schon');
  const { fight } = await import('../tools/balance/hu-kampf.mjs');
  const { teams } = await import('../tools/balance/hu-szenarien.mjs');
  for (const team of teams) {
    const siege = [1, 2, 3, 4].filter((seed) => fight(team, 4, 3, DS_STARLING, seed).outcome === 'won').length;
    assert.equal(siege, 0, team.join('+'));
  }
  assert.ok(lauf(DS_GESTALT, ['eisen'], PERFEKT, [1, 2, 3]).win > 0);
});
