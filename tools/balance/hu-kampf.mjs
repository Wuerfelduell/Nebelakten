import assert from 'node:assert/strict';
import { Combat, TAKT, skillBars, isPrecise, judgeDefense, isPerfectDodge } from '../../src/core/Combat.js';
import { seeded, SKILLED_HIT } from '../../tests/helpers.js';
import { content, party } from './hu-szenarien.mjs';

const totalHp = c => c.foes.reduce((sum, f) => sum + f.enemy.hp, 0);
const actors = c => Object.keys(c.fighters).map(Number);
function playerTurn(c, n, timing, totals) {
  const s = c.state;
  c.actor = n;
  c.focusAim();
  c.on(n, () => {
    if (s.hp < s.maxHp * 0.5 && c.canUseItem()) c.useItemNow('tonikum');
    const w = s.weaponStats();
    const factor = c.occultFactor() * s.passive('dmg_mult') * c.wardMult();
    const pressure = c.enc.attacks.reduce((d,a) => Math.max(d, (a.damage ?? 0) * (a.hits?.length ?? 0)), 0) * c.enemyDmgFactor() * 0.4;
    const cast = sk => {
      const grades = Array.from({length: skillBars(sk)}, () => timing.perfect ? 'perfect' : SKILLED_HIT(timing.i++, isPrecise(sk)));
      const r = c.useSkill(sk.id, grades);
      assert.ok(r, sk.id);
      if (r.aoe) totals.area += r.total;
      if (totals.skills) {
        const entry = totals.skills[sk.id] ??= {uses:0,damage:0};
        entry.uses++;
        entry.damage += r.total;
      }
    };
    for (let action = 0; action < 8 && !c.outcome; action++) {
      const opts = c.skillsNow().filter(sk => sk.cost > 0 && sk.usable);
      const value = sk => {
        let dmg = (sk.flat || w.atk * (sk.mult ?? 0) * (c.enemy.occult && w.occult || 1)) * (sk.hits ?? 0);
        if (sk.flat && sk.holy && c.enemy.occult) dmg *= 2;
        dmg *= factor * (isPrecise(sk) ? 0.55 : 1);
        if (sk.aoe) dmg *= 0.8 * c.livingFoes().length;
        if (sk.burn && !c.burn) dmg += sk.burn[0] * Math.min(3,sk.burn[1]);
        if (sk.weak && !c.weak) dmg += w.atk * factor * 2;
        if ((sk.stun || sk.bury || sk.confuse) && !c.stunned && !c.confused && !c.unshakable() &&
            !(sk.bury && c.buryLock) && !(sk.confuse && c.confuseLock)) dmg += pressure * (sk.stun ? 0.35 : 1);
        if (sk.shield || sk.shield_all) dmg += Math.max(0, Math.min(pressure - c.shield, c.skillShield(sk.shield || sk.shield_all)));
        if (sk.heal || sk.heal_all || sk.drain) dmg += Math.min(s.maxHp - s.hp, sk.drain ? dmg * sk.drain : c.skillHeal(sk.heal || sk.heal_all)) * (s.hp < s.maxHp * 0.5 ? 2 : 0.5);
        if (sk.weaken && !c.weakened) dmg += pressure * (1-sk.weaken[0]) * sk.weaken[1];
        if (sk.evade && !c.evading) dmg += pressure * 0.5;
        return dmg / Math.sqrt(sk.cost);
      };
      const first = opts.map(sk=>[sk,value(sk)]).sort((a,b)=>b[1]-a[1])[0];
      if (!first || first[1] <= 0) break;
      cast(first[0]);
    }
    if (!c.outcome) cast({id:'attack',hits:1});
  });
}

function enemyTurn(c, rng, totals) {
  do {
    const control = c.foes.map(f => !!(f.stunned || f.confused));
    const a = c.nextEnemyAttack();
    if (!a && control[c.fi] && !c.stunned && !c.confused) totals.control++;
    if (a) {
      for (const n of a.targets) {
        let parried = 0;
        for (const _ of a.hits) {
          if (c.outcome || c.fighters[n].down) break;
          const kind = !a.unparryable && (c.rules?.noDodge || rng() < 0.50) ? 'parry' : 'dodge';
          const offset = (rng()+rng()+rng()-1.5) * 157;
          const result = c.on(n, () => judgeDefense(kind, offset, c.state.passive('dodge_window') * c.gradFaktor('dodge'), c.parryWindow()));
          const hit = c.resolveHit(a,result,n,isPerfectDodge(kind,offset));
          totals.shield += hit.absorbed ?? 0;
          totals.dodge += Number(hit.result === 'dodge');
          parried += Number(hit.result === 'parry');
        }
        if (!c.outcome && !c.fighters[n].down && parried === a.hits.length) c.riposte(n);
      }
      c.endEnemyTurn();
    }
  } while (!c.outcome && c.moreStrikes());
}

export function fight(ids, seq, chapter, id, seed, options = {}) {
  const s = party(ids,seq,chapter,seed,options);
  const measure = id === 'hu_probe';
  if (measure) {
    // Separate encounter dictionary per fixture. No shared or on-disk enemy data is changed.
    const damage = [0,110,100,75,47,30,22,14,10,7][seq];
    const hp = [0,22000,14000,8000,5000,1800,1000,900,600,300][seq];
    const probe = {name:'Messziel', hp, occult:true, armor:0, attacks:[{name:'Doppelschlag',damage,hits:[800,1400]}], on_win:{}};
    s.content = {...s.content,encounters:{...s.content.encounters,[id]:probe}};
  }
  if (id === 'ph_ds_prellbock') s.pfadEffect({fight:id});
  s.pendingCombat = null;
  const rng = seeded(seed * 67);
  const timing = {i:seed % 6, perfect:options.perfect};
  const totals = {shield:0,heal:0,dodge:0,control:0,area:0};
  if (options.trace) totals.skills = {};
  const heal = s.heal.bind(s);
  s.heal = (...args) => {const actual = heal(...args); totals.heal += actual; return actual;};
  let rounds = 0;
  const marks = {};
  const phases = [];
  for (let phase=0; phase<8; phase++) {
    TAKT.seed = seed * 31 + phase;
    const tide = s.content.encounters[id].gezeit;
    if (tide) {
      s.flags.delete('gezeit_' + (tide === 'ebbe' ? 'flut' : 'ebbe'));
      s.flags.add('gezeit_' + tide);
    }
    const c = new Combat(s,id,{pack:measure && options.group ? [id,id] : []});
    if (id === 'ph_ds_prellbock') assert.ok(c.rules?.pfad);
    const start = totalHp(c);
    let meteredDamage = 0;
    if (measure) {
      const hurt = c.hurtEnemy.bind(c);
      c.hurtEnemy = (...args) => {
        // For this one debit only, allow the full hit including overkill. All
        // percentage-based effects see the stage-sized maxHp and a full target.
        c.enemy.hp = Number.MAX_SAFE_INTEGER;
        const dealt = hurt(...args);
        meteredDamage += dealt;
        c.enemy.hp = c.enemy.maxHp;
        return dealt;
      };
    }
    let elapsed = 0;
    const ambush = c.ambush();
    while (!c.outcome && elapsed < (measure ? 10 : (options.limit ?? 80))) {
      elapsed++;
      if (!(ambush && elapsed === 1)) for (const n of actors(c)) {
        if (!c.outcome && !c.fighters[n].down) playerTurn(c,n,timing,totals);
      }
      if (!c.outcome) enemyTurn(c,rng,totals);
      if (!c.outcome) c.endRound();
      if (measure && (elapsed === 5 || elapsed === 10 || c.outcome)) {
        marks[elapsed] = {alive:Number(!c.outcome),...totals, damage:meteredDamage, hp:s.hp, max:s.maxHp, ap:c.fighters[1].ap, nerves:s.composure};
      }
    }
    rounds += elapsed;
    phases.push({id,hp:start,left:totalHp(c),rounds:elapsed});
    if (measure) {
      for (const n of [5,10]) if (!marks[n]) marks[n] = marks[elapsed];
      return marks;
    }
    if (c.outcome !== 'won') return {outcome:c.outcome ?? 'timeout',rounds,phases,...(options.trace ? {totals} : {})};
    c.finish({noLoot:true});
    id = s.pendingCombat;
    if (!id) return {outcome:'won',rounds,phases,...(options.trace ? {totals} : {})};
    s.pendingCombat = null;
  }
  throw Error('Zu lange Folgekette');
}
