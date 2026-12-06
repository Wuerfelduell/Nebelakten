import assert from 'node:assert/strict';
import { Combat, TAKT } from '../../src/core/Combat.js';
import { party } from './hu-szenarien.mjs';

export function standprobe(k, id, seed) {
  const s = party(['eisen'], 3, k, seed, { artifacts: false });
  for (const gear of ['cwz_aschemantel', 'cwz_fallhut']) {
    s.addItem(gear);
    assert.ok(s.wear(gear));
  }
  for (const art of ['dsz_sanduhr', 'kreidezirkel', 'atemperle']) {
    s.addItem(art);
    assert.ok(s.isArtifactActive(art));
  }
  s.updateMaxHp();
  s.hp = s.maxHp;
  s.composure = s.maxComposure();
  TAKT.seed = seed;
  const c = new Combat(s, id);
  const skill = c.skills().find(sk => sk.id === 'eisenhaut');
  assert.ok(c.canUse(skill.id));
  const result = {
    hp: s.maxHp, cost: skill.cost, nerves: skill.composure,
    apRegen: s.passive('ap_round'), nerveRegen: s.passive('round_nerves') - c.drain - Math.max(0, s.passive('combat_drain')),
    shield: c.skillShield(skill.shield), maxNormal: 0,
    rounds: 0, minHp: s.hp,
  };
  // Vorhersagbare Obergrenze für den Feldgegner ohne Aufladung, Rage oder Rampe.
  for (const a of c.enc.attacks) {
    if (a.action) continue;
    const rings = a.hits.length + Number(!!(c.enc.boss || c.enc.elite));
    result.maxNormal = Math.max(result.maxNormal, rings * Math.round(a.damage * c.enemyDmgFactor()));
  }
  const foeHp = c.enemy.hp;
  while (!c.outcome && c.round <= (id === 'cwx_cw_setzergasse_waechter' ? 100 : 1000)) {
    result.rounds++;
    if (c.canUse(skill.id)) c.useSkill(skill.id);
    // Im UI folgt „Zug beenden“. Kein Grundangriff, keine Parade, keine Heilmittel.
    do {
      const a = c.nextEnemyAttack();
      if (!a) continue;
      for (const _ of a.hits) {
        c.resolveHit(a, 'miss');
        if (c.outcome) break;
      }
      c.endEnemyTurn();
    } while (!c.outcome && c.moreStrikes());
    if (!c.outcome) c.endRound();
    result.minHp = Math.min(result.minHp, s.hp);
  }
  assert.equal(c.enemy.hp, foeHp);
  if (id === 'cwx_cw_setzergasse_waechter') {
    assert.equal(c.rampRate(), 0);
    assert.equal(c.stark, false);
    assert.ok(c.enc.attacks.every(a => !a.action));
    assert.ok(c.enc.elite && !c.enc.mittelboss && !c.enc.boss && typeof c.enc.charge !== 'number');
    assert.equal(c.foes.length, 1);
    assert.ok(result.shield >= result.maxNormal);
    assert.ok(result.apRegen >= skill.cost && result.nerveRegen >= skill.composure);
    assert.equal(result.minHp, s.maxHp);
    assert.equal(result.rounds, 100);
  }
  return result;
}
if (process.argv[1]?.endsWith('HX_gegner_stand.mjs')) {
  for (const [k,id] of [[4,'cwx_cw_setzergasse_waechter'],[4,'k4s_wetherby'],[5,'k5s_sammler']]) {
    console.log(id, JSON.stringify(standprobe(k, id, 1)));
  }
}
