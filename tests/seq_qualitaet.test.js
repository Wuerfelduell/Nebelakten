// Seb 07.12.2026: Ab Seq 4 bringt jede Sequenz eine qualitative Änderung (viel Leben, guter Nervenvorrat, viel stärkere
// Hauptfertigkeit, die viele Nerven kostet), ältere Fertigkeiten werden stärker und billiger, aber nie stärker als die neue.
// Die Gegner ab Seq 4 ziehen nach (GegnerSeqSkala.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { Combat } from '../src/core/Combat.js';
import { SEQ_HP_JUMP, SEQ_NERVES_JUMP, HOCH_NERVEN_ANTEIL, HOCH_SKILL_MULT, meisterFaktor } from '../src/core/Pathways.js';
import { gegnerSkala, GEGNER_SEQ_SKALA } from '../src/core/GegnerSeqSkala.js';
import { HG_WAFFENWERT } from '../src/data/halbgottFertigkeiten.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const held = (pid, seq, waffe) => {
  const s = new GameState(content);
  if (waffe) { s.addItem(waffe); s.equip(waffe); }
  s.pathway = { id: pid, seq, digestion: 60 }; s.updateMaxHp(); s.hp = s.maxHp;
  return s;
};

test('Jeder hohe Aufstieg: Leben und Nerven springen mindestens um ihren Faktor', () => {
  for (const pid of Object.keys(content.pathways)) for (const seq of [4, 3, 2, 1]) {
    const a = held(pid, seq + 1), b = held(pid, seq);
    assert.ok(b.maxHp >= Math.ceil(a.maxHp * SEQ_HP_JUMP[seq]) - 1, `${pid} Seq ${seq}: Leben ${a.maxHp} → ${b.maxHp}`);
    assert.ok(b.maxComposure() >= Math.ceil(a.maxComposure() * SEQ_NERVES_JUMP[seq]) - 1, `${pid} Seq ${seq}: Nerven ${a.maxComposure()} → ${b.maxComposure()}`);
  }
});

test('Hauptfertigkeit Seq 4–1: ×1,5 stärker, kostet einen Anteil des Nervenvorrats', () => {
  for (const pid of Object.keys(content.pathways)) for (const seq of [4, 3, 2, 1]) {
    const sk = content.pathways[pid].seqs[seq].skill;
    assert.equal(sk.vorrat, HOCH_NERVEN_ANTEIL[seq], sk.id);
    assert.match(sk.desc, new RegExp(`Kostet ${Math.round(HOCH_NERVEN_ANTEIL[seq] * 100)} % deines Nervenvorrats`));
    const s = held(pid, seq);
    assert.equal(s.skillComposureCost({ ...sk, seq }), Math.round(HOCH_NERVEN_ANTEIL[seq] * s.seqNervePool() * s.passive('skill_composure')), sk.id);
  }
  assert.equal(content.pathways.eisen.seqs[4].skill.mult, Math.round(3.3 * HOCH_SKILL_MULT * 1000) / 1000);
});

test('Ältere Fertigkeiten: stärker und billiger mit jeder Sequenz, aber nie stärker als die neue', () => {
  const at = (seq) => held('eisen', seq, 'ossuarklinge').pathwaySkills();
  assert.ok(at(5).wuchtschlag.mult > at(7).wuchtschlag.mult && at(7).wuchtschlag.mult > at(9).wuchtschlag.mult);
  assert.ok(at(1).hammerfall.mult > at(4).hammerfall.mult);
  assert.ok(meisterFaktor(5, 4) > meisterFaktor(5, 5) && meisterFaktor(9, 5) < 1.25);
  const cost = (seq) => { const s = held('eisen', seq); return s.skillComposureCost(s.pathwaySkills().hammerfall); };
  assert.ok(cost(4) < cost(5) && cost(1) <= cost(3), `${cost(5)} ${cost(4)} ${cost(3)} ${cost(1)}`);
  // Deckel: keine ältere Fertigkeit trifft stärker als die Hauptfertigkeit der aktuellen Sequenz
  for (const pid of Object.keys(content.pathways)) for (const seq of [9, 7, 5, 4, 3, 2, 1]) {
    const s = held(pid, seq, 'cwz_quittungsdegen');
    const atk = s.weaponStats().atk || HG_WAFFENWERT;
    const wucht = (k) => (k.hits || 0) * (k.flat || (k.mult ?? 0) * atk);
    const sk = s.pathwaySkills();
    const neu = wucht(sk[content.pathways[pid].seqs[seq].skill.id]);
    for (const k of Object.values(sk)) if (k.meister) assert.ok(wucht(k) <= neu + 1, `${pid} Seq ${seq}: ${k.id} ${wucht(k)} > ${neu}`);
  }
});

test('Gegner ab Seq 4 ziehen nach, darunter und in Wexmoor nicht', () => {
  assert.deepEqual(gegnerSkala(content, 'leuchtfeuer'), { hp: 1, dmg: 1 });
  assert.deepEqual(gegnerSkala(content, 'wx_grauspaeher_fight'), { hp: 1, dmg: 1 });
  assert.deepEqual(gegnerSkala(content, 'ds_starling'), GEGNER_SEQ_SKALA[4]);
  assert.deepEqual(gegnerSkala(content, 'hs2_starling'), GEGNER_SEQ_SKALA[2]);
  assert.deepEqual(gegnerSkala(content, 'ismay_koenigin'), GEGNER_SEQ_SKALA[1]);
  assert.deepEqual(gegnerSkala(content, 'wrackmutter'), GEGNER_SEQ_SKALA[2], 'eigene Stufe vor der Marathon-Stufe');
  const s = held('eisen', 2, 'cwz_gleishammer');
  const c = new Combat(s, 'hs2_starling');
  assert.ok(c.dmgMult >= GEGNER_SEQ_SKALA[2].dmg);
});
