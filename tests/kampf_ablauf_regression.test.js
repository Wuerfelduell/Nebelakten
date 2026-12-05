import test from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { Combat } from '../src/core/Combat.js';
import { beastSchwaechen } from '../src/core/Bestiar.js';
import { loadContent, seeded } from './helpers.js';

const content = loadContent();
function kampf(id) {
  const state = new GameState(content);
  state.rng = seeded(17);
  state.pathway = { id: 'laterne', seq: 1, digestion: 60 };
  state.updateMaxHp();
  state.hp = state.maxHp;
  return new Combat(state, id);
}

test('Wrackmutter: die ausdrücklich unparierbare Attacke der zweiten Phase wird angekündigt und trifft durch die Parade', () => {
  const c = kampf('wrackmutter');
  c.enemy.hp = Math.floor(c.enemy.maxHp / 2) + 1;
  c.hurtEnemy(1);
  assert.ok(c.phased);
  for (const def of c.enc.attacks) {
    const intent = c.intentOf();
    const atk = c.nextEnemyAttack();
    if (def.unparryable) {
      assert.equal(intent.unparryable, true, def.name);
      assert.equal(atk.unparryable, true, def.name);
      assert.equal(c.resolveHit(atk, 'parry').result, 'miss');
      return;
    }
    // Nur die Attacken des Anführers, je eine pro Runde.
    c.endRound();
  }
  assert.fail('Zweite Phase enthält keinen ausdrücklich unparierbaren Angriff');
});

test('Glutschwellenhund: neue Phase ohne eigene Vorgabe führt keine zusätzliche Pariersperre ein', () => {
  const c = kampf('sg_glutschwellenhund');
  const vorher = new Set(c.unparryable);
  c.enemy.hp = Math.floor(c.enemy.maxHp / 2) + 1;
  c.hurtEnemy(1);
  assert.ok(c.phased);
  const sprung = c.enc.attacks.find(a => a.name.startsWith('Glutsprung'));
  assert.ok(sprung);
  assert.equal(vorher.has(sprung.name), false);
  assert.equal(c.prepareAttack(sprung).unparryable, false);
});

test('Das Bestiarium nennt die tatsächliche Pariersperre des Chorwächters auch in einer Folge mit Kniff', () => {
  const c = kampf('chorwaechter');
  const atk = c.prepareAttack(c.enc.attacks.find(a => a.name === 'Fortissimo'));
  assert.ok(atk.unparryable);
  assert.ok(beastSchwaechen(content, 'chorwaechter').some(text => text.includes('Fortissimo')));
});

test('Fluchtverbot der Wrackmutter gilt auch beim Anvisieren ihres Tauwerks', () => {
  const c = kampf('wrackmutter');
  assert.equal(c.canFlee(), false);
  assert.ok(c.setAim(1));
  assert.equal(c.id, 'vme_tauwerk');
  assert.equal(c.flee(), false);
  assert.equal(c.fleeing, null);
});

test('Spieler 2 kann mit seinem eigenen Schattenmedaillon den Rückzug aus dem Bosskampf einleiten', () => {
  const s = new GameState(content);
  s.rng = seeded(17);
  s.addP2();
  s.withPlayer(2, () => {
    s.addItem('amulett_schatten');
    s.equip('amulett_schatten');
    assert.ok(s.passive('always_flee'));
  });
  const c = new Combat(s, 'wrackmutter');
  assert.equal(c.canFlee(), false);
  assert.ok(c.passTurn());
  assert.equal(c.actor, 2);
  assert.equal(c.flee(), true);
  assert.equal(c.fleeing.by, 2);
});

test('Register-Pegelherrin bricht bei Flut auch nach dem Zug des Zollgeists ab', () => {
  const c = kampf('pegelherrin_register');
  for (let i = 0; i < c.foes.length && c.moreStrikes(); i++) {
    c.nextEnemyAttack();
    c.endEnemyTurn();
  }
  assert.equal(c.moreStrikes(), false);
  assert.equal(c.id, 'vme_zollgeist');
  c.state.flags.add('gezeit_flut');
  c.endRound();
  assert.equal(c.outcome, 'fled');
  assert.equal(c.finish().loot, null);
});

test('Der entkommene Schienenläufer beendet die Kampfszene ohne weitere Menüaktion', async () => {
  // Vorhandener Phaser-Ersatz: die originale Szenenmethode läuft ohne Renderer.
  await import('../tools/art/bh_kulissen/stub/register.mjs');
  const { CombatSceneAblauf } = await import('../src/world/CombatSceneAblauf.js');
  const c = kampf('k3k_schienenlaeufer');
  while (c.round < c.enc.flees_after) c.endRound();
  const scene = {
    combat: c, ui: { combatRefresh() {} },
    over() { this.phase = 'over'; }, toMenu() { this.phase = 'menu'; },
  };
  CombatSceneAblauf.prototype.endRound.call(scene);
  assert.equal(c.outcome, 'escaped');
  assert.equal(scene.phase, 'over');
});
