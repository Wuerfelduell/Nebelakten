// Aufladeschlag (Seb 2026-11-27): Eliten und Bosse holen sichtbar aus; die Aufladung ist nicht unterbrechbar.
// Dazu mehr Timing-Muster für alle Gegner (Ringkurven und Takt der Kombos).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { Combat, CHARGE_MULT, CHARGE_HP_CAP, CHARGE_COOLDOWN, CHARGE_LEAD, RING_CURVES, RING_CURVES_SANFT, RHYTHMS, RING_LEAD_MIN } from '../src/core/Combat.js';
import { loadContent, seeded } from './helpers.js';

const content = loadContent();

function hero(p2 = false) {
  const s = new GameState(content);
  s.addItem('schlagstock');
  s.equip('schlagstock');
  if (p2) { s.addP2(); s.withPlayer(2, () => { s.addItem('schlagstock'); s.equip('schlagstock'); }); }
  return s;
}

const bossId = 'starling_fight';

test('Aufladeschlag: Ankündigung, dann voller Schlag in der nächsten Runde, Betäubung unterbricht nicht', () => {
  const c = new Combat(hero(), bossId);
  assert.ok(c.enc.boss);
  c.enc = { ...c.enc, attacks: c.enc.attacks.filter((a) => !a.action) };
  c.rng = () => 0.01; c.taktRng = () => 0.01;
  // Runde 1: noch keine Aufladung
  c.nextEnemyAttack(); c.endEnemyTurn(); c.endRound();
  // Runde 2: er greift an und holt dabei sichtbar aus
  const first = c.nextEnemyAttack();
  assert.ok(first?.chargeStart);
  assert.ok(c.charging);
  c.endEnemyTurn();
  c.stunned = true; // Blendung zwischendurch: unterbricht die Aufladung nicht
  c.endRound();
  const atk = c.nextEnemyAttack();
  assert.ok(atk?.charged, 'der angekündigte Schlag kommt trotz Betäubung');
  assert.equal(c.stunned, true, 'die Betäubung wartet bis danach');
  assert.equal(atk.rings[0].lead, CHARGE_LEAD);
  assert.ok(atk.hits[0] > CHARGE_LEAD, 'der erste Ring kommt langsam');
  const normal = c.prepareAttack(c.enc.attacks.find((a) => a.name === atk.name.replace('Aufladeschlag: ', '')));
  assert.ok(atk.damage >= Math.round(normal.damage * CHARGE_MULT) - 1, 'jeder Schlag mit voller Wucht');
  assert.equal(c.charging, null);
  assert.equal(c.chargeCool, CHARGE_COOLDOWN);
  // Verpasst: harter Treffer, aber höchstens CHARGE_HP_CAP der Leben
  c.state.hp = c.state.maxHp;
  const r = c.resolveHit(atk, 'miss');
  assert.ok(r.damage > 0 && r.damage <= Math.round(c.state.maxHp * CHARGE_HP_CAP));
  // Ausgewichen: nichts
  c.state.hp = c.state.maxHp;
  assert.equal(c.resolveHit(atk, 'dodge').damage, 0);
});

test('Aufladeschlag: nur Bosse (keine Eliten mehr), nicht in Runde 1, nicht in Übung, Abklingzeit danach', () => {
  const normal = new Combat(hero(), 'fog_hound');
  normal.rng = () => 0.01; normal.taktRng = () => 0.01;
  normal.round = 3;
  assert.equal(normal.startsCharge(), false);
  const sparring = new Combat(hero(), 'sparring');
  sparring.rng = () => 0.01; sparring.taktRng = () => 0.01;
  sparring.round = 3;
  assert.equal(sparring.startsCharge(), false);
  const street = new Combat(hero(), 'glockenhund_elite'); // Kettlegate-Straße: noch keine Aufladeschläge
  street.taktRng = () => 0.01;
  street.round = 3;
  assert.equal(street.startsCharge(), false);
  const boss = new Combat(hero(), bossId);
  boss.enc = { ...boss.enc, attacks: boss.enc.attacks.filter((a) => !a.action) };
  boss.rng = () => 0.01; boss.taktRng = () => 0.01;
  assert.equal(boss.startsCharge(), false, 'Runde 1');
  boss.round = 2;
  assert.equal(boss.startsCharge(), true);
  boss.chargeCool = 1;
  assert.equal(boss.startsCharge(), false, 'Abklingzeit');
  boss.chargeCool = 0;
  boss.taktRng = () => 0.99;
  assert.equal(boss.startsCharge(), false, 'Zufall');
});

test('Aufladeschlag im Koop trifft beide Stehenden', () => {
  const c = new Combat(hero(true), bossId);
  assert.ok(c.duo);
  c.enc = { ...c.enc, attacks: c.enc.attacks.filter((a) => !a.action) };
  c.rng = () => 0.01; c.taktRng = () => 0.01;
  c.round = 2;
  while (c.moreStrikes()) { c.nextEnemyAttack(); c.endEnemyTurn(); }
  assert.ok(c.charging);
  c.endRound();
  const atk = c.nextEnemyAttack();
  assert.ok(atk.charged && atk.sweep);
  assert.deepEqual(atk.targets, [1, 2]);
  assert.equal(c.moreStrikes(), false);
});

test('Timing-Muster: jede Ringkurve endet geschlossen, Takte halten Mindestvorlauf', () => {
  for (const [name, f] of Object.entries(RING_CURVES)) {
    assert.ok(Math.abs(f(1) - 1) < 1e-9, `${name} schließt beim Einschlag`);
    assert.ok(Math.abs(f(0)) < 0.05, `${name} beginnt offen`);
    for (let u = 0; u <= 1; u += 0.01) assert.ok(f(u) <= 1.0001 && f(u) >= -0.5, `${name} bleibt im Rahmen bei ${u}`);
  }
  assert.ok(Object.keys(RING_CURVES).length >= 10);
  const c = new Combat(hero(), bossId);
  const multi = c.enc.attacks.find((a) => !a.action && a.hits.length > 1) ?? { name: 'Test', damage: 5, hits: [500, 900, 1300] };
  const seen = new Set();
  for (let seed = 1; seed < 60; seed++) {
    c.rng = seeded(seed); c.taktRng = seeded(seed + 100);
    const a = c.prepareAttack(multi);
    seen.add(a.rhythm);
    assert.ok(a.rings.every((r) => r.lead >= RING_LEAD_MIN));
    for (let i = 1; i < a.hits.length; i++) assert.ok(a.hits[i] - a.hits[i - 1] >= a.rings[i].lead, 'Ringe überlappen nicht');
  }
  assert.equal(seen.size, Object.keys(RHYTHMS).length, 'alle Takte kommen vor');
});

test('Seb 2026-11-30: gewöhnliche Gegner und Eliten wieder mit den alten Mustern, die harten nur bei Bossen', () => {
  const multi = { name: 'Test', damage: 5, hits: [500, 900, 1300] };
  for (const id of ['archive_rats', 'fog_hound']) {
    const c = new Combat(hero(), id);
    assert.equal(c.harteMuster(), false, id);
    for (let seed = 1; seed < 60; seed++) {
      c.rng = seeded(seed); c.taktRng = seeded(seed + 100);
      const a = c.prepareAttack(multi);
      assert.equal(a.rhythm, 'gleich', `${id}: gleichmäßiger Takt`);
      assert.ok(a.rings.every((r) => RING_CURVES_SANFT.includes(r.curve)), `${id}: nur alte Ringkurven`);
    }
    c.enc = { ...c.enc, elite: true };
    c.round = 3; c.taktRng = () => 0.01;
    assert.equal(c.harteMuster(), false, `${id} als Elite`);
    assert.equal(c.startsCharge(), false, `${id} als Elite: kein Aufladeschlag`);
  }
  const boss = new Combat(hero(), bossId);
  assert.equal(boss.harteMuster(), true);
  const curves = new Set();
  for (let seed = 1; seed < 200; seed++) {
    boss.rng = seeded(seed); boss.taktRng = seeded(seed + 100);
    for (const r of boss.prepareAttack(multi).rings) curves.add(r.curve);
  }
  assert.ok([...curves].some((k) => !RING_CURVES_SANFT.includes(k)), 'Bosse nutzen auch die neuen Kurven');
});
