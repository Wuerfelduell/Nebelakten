// node tools/balance/HX_koop.mjs -- Mechanikproben mit GameState und Combat.
import assert from 'node:assert/strict';
import { GameState } from '../../src/core/GameState.js';
import { Combat, TAKT } from '../../src/core/Combat.js';
import { loadContent } from '../../tests/helpers.js';

const data = loadContent();
const rows = [];
const moor = (seq) => ({ id: 'sq_moor', seq });
const iron = (seq) => ({ id: 'eisen', seq });
const other = (n) => 3 - n;

function stateFor(profiles) {
  const s = new GameState(data);
  let seed = 193;
  s.rng = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
  TAKT.seed = 193;
  if (profiles.length === 2) s.addP2();
  profiles.forEach(({ id, seq, items = [], relic = false }, index) => s.withPlayer(index + 1, () => {
    s.pathway = { id, seq, digestion: 0 };
    if (relic) {
      // Eigentliche Herstellung: fünf verschiedene Dinge, bestimmter geerbter Effekt für diese Auswahl.
      s.pathway.seq = 5;
      for (const material of ['atemperle', 'blutsalz_phiole', 'zahnkette', 'knochenwuerfel', 'stille_glocke']) {
        s.addItem(material);
        assert.ok(s.decayItem(material).ok, material);
      }
      assert.ok(s.pathway.relikt && s.itemCount('s4mo_relikt'));
      s.pathway.seq = seq;
    }
    for (const item of items) s.addItem(item);
    if (seq <= 4) {
      s.pathway.digestion = 60;
      s.composure = s.maxComposure();
      s.unruhe = 0;
      const form = s.toggleForm();
      assert.ok(s.pathway.form, JSON.stringify({ form, nerves: s.composure, seq, max: s.maxComposure() }));
    }
    s.updateMaxHp();
    s.hp = s.maxHp;
    s.composure = s.maxComposure();
  }));
  return s;
}

const view = (s, n, field) => s.withPlayer(n, () => s[field], { quiet: true });
const shield = (c, n) => c.fighters[n].shield;
const dig = (s) => [1, 2].map(n => view(s, n, 'pathway').digestion);
const cast = (c, id, n, ...grades) => {
  c.healTarget = n;
  return c.useSkill(id, grades);
};

// Zwei identische Aufstellungen mit vertauschten Sitzen. Ressourcen für den Einzelnachweis
// jeweils innerhalb des natürlichen Kampfmaximums. Der Schildvorrat ist ein definierter Vorzustand.
for (const n of [1, 2]) {
  const t = other(n);
  const s = stateFor(n === 1 ? [moor(5), iron(8)] : [iron(8), moor(5)]);
  const c = new Combat(s, 'torfgaenger');
  if (n === 2) assert.ok(c.passTurn());
  c.gainAp(c.apMax);
  s.withPlayer(t, () => { s.hp = 5; });
  assert.ok(c.canChooseHealTarget('moor_torfschlag'));
  cast(c, 'moor_torfschlag', t, 'perfect');
  const targetHeal = view(s, t, 'hp') - 5;
  assert.equal(view(s, n, 'hp'), view(s, n, 'maxHp'));
  assert.equal(c.healTarget, null);
  c.fighters[t].shield = Math.round(view(s, t, 'maxHp') * 0.75) - 1;
  const before = shield(c, t);
  c.useSkill('moor_uferhalt');
  const after = shield(c, t);
  // Der tatsächlich von P1/P2 gewirkte Gruppenschild wird vom Ziel vollständig absorbiert.
  const previous = dig(s);
  c.resolveHit({ damage: after }, 'miss', t);
  const delta = dig(s).map((v, i) => +(v - previous[i]).toFixed(3));
  assert.equal(shield(c, t), 0);
  // Der Partner legt seine eigene Eisenhaut auf und fängt einen weiteren Ring ab.
  c.startTurn();
  if (t === 2) assert.ok(c.passTurn());
  c.gainAp(c.apMax);
  c.useSkill('eisenhaut');
  const afterIron = dig(s);
  c.resolveHit({ damage: 1 }, 'miss', t);
  const stale = dig(s).map((v, i) => +(v - afterIron[i]).toFixed(3));
  rows.push({
    Probe: 'Sitztausch Moor→Eisen',
    Wirker: n,
    Ziel: t,
    HP_Wirker: view(s, n, 'maxHp'),
    HP_Ziel: view(s, t, 'maxHp'),
    Partnerheilung: targetHeal,
    Schild_vorher: before,
    Schild_nachher: after,
    Schildverdauung_P1_P2: delta,
    Eisenhaut_Verdauung_P1_P2: stale,
  });
}

// Beide kennen die feste Moor-Verdauung. P2 fängt P1s Schild im Kontext von P2 ab.
{
  const s = stateFor([moor(5), moor(5)]);
  const c = new Combat(s, 'torfgaenger');
  c.gainAp(c.apMax);
  c.useSkill('moor_uferhalt');
  const vorher = dig(s);
  c.resolveHit({ damage: 1 }, 'miss', 2);
  rows.push({
    Probe: 'P1-Moor schützt P2-Moor',
    Zuwachs_P1_P2: dig(s).map((v, i) => +(v - vorher[i]).toFixed(3)),
    Zaehler: c.pathDigestCount,
  });
}
// Zwei Moor-Wirker: tatsächlicher Ertrag bei Platz im Lebens- und Schildvorrat.
for (const seq of [6, 4]) {
  const p = { ...moor(seq), relic: seq <= 4 };
  const s = stateFor([p, p]);
  const c = new Combat(s, 'namenlose');
  for (const n of [1, 2]) s.withPlayer(n, () => { s.hp = 5; });
  for (const n of [1, 2]) {
    if (n === 2) assert.ok(c.passTurn());
    c.gainAp(c.apMax);
    const nerves = view(s, n, 'composure');
    c.useSkill('moor_uferhalt');
    rows.push({
      Probe: 'Zwei Moor, Uferhalt',
      Sequenz: seq,
      Wirker: n,
      LP: view(s, n, 'maxHp'),
      LP_P1_P2: [s.hp, s.p2.hp],
      Schild_P1_P2: [shield(c, 1), shield(c, 2)],
      Nervenkosten: nerves - view(s, n, 'composure'),
    });
  }
  if (p.relic) {
    const previousHp = s.hp;
    c.endRound();
    rows.push({
      Probe: 'Zwei echte Moorkerne am Rundenwechsel',
      LP: s.maxHp,
      Heilung_pro_Spieler: s.hp - previousHp,
      Gift_pro_Runde: c.burn?.damage,
    });
  }
}

// Deckel und Schadensstufen: definierter Labortreffer, kein gemessener Bossangriff.
for (const id of ['starling_fight','torfgaenger','namenlose','wx_grauspaeher_fight']) {
  const s = stateFor([moor(6)]);
  const c = new Combat(s, id);
  const raw = Math.round(c.enemy.maxHp * 0.6);
  const taken = c.hurtEnemy(raw, { pierce: true });
  rows.push({
    Probe: 'Schaden an Gegner',
    id,
    Gegner_LP: c.enemy.maxHp,
    Rundendeckel: c.maxRoundDmg,
    verrechnet: taken,
    abgeschnitten: c.capped,
  });
}
for (const items of [[], ['metronom_ohne_feder']]) {
  const s = stateFor([{ ...moor(6), items }]);
  const c = new Combat(s, 'namenlose');
  const hp = s.maxHp;
  c.fighters[1].shield = 12;
  const hit = c.resolveHit({ damage: 10000, charged: true, bleed: [3,2] }, 'miss', 1);
  const leftovers = c.fighters[1].shield;
  c.fighters[1].shield = 12;
  c.endRound();
  rows.push({
    Probe: 'Aufladering und Folgeblutung',
    items,
    LP: hp,
    Faktor: s.passive('damage_taken'),
    Aufladeschaden_nach_Schild: hit.damage,
    absorbiert: hit.absorbed,
    unmittelbar_verbleibender_Schild: leftovers,
    Blutung: c.fighters[1].bleedTick,
    Schild_nach_Blutung: shield(c, 1),
  });
}



// Stabilität ohne Paraden, Tränke oder Schaden an den Gegner. Zwei einsatzbereite Uferhalte
// brauchen eigene Nerven und AP. Die Artefakte liefern beides im laufenden Kampf.
function standhalten(id, count, seq = 5, maxRounds = 120) {
  const p = { ...moor(seq), items: ['zweites_herz', 'atemperle', 'blutsalz_phiole'] };
  const s = stateFor(Array.from({ length: count }, () => p));
  const c = new Combat(s, id);
  if (count === 2 && id === 'torfgaenger') {
    const sk = c.skillDef('moor_uferhalt');
    const amount = c.skillHeal(sk.heal_all);
    const ward = c.skillShield(sk.shield_all);
    const rawMax = Math.max(...c.enc.attacks.map(a => Math.round(a.damage * c.enemyDmgFactor()) * a.hits.length));
    rows.push({
      Probe: 'Schwelle je Person Doppelmoor',
      AP_Runde: s.passive('ap_round'),
      Nerven_Runde: s.passive('round_nerves') - c.drain,
      Einsatz_Nerven: c.composureCost(sk),
      Einnahme_LP: amount * 2,
      Schild: ward * 2,
      LP_Kosten: s.passive('ap_blood') * sk.cost,
      Schadenfaktor: s.passive('damage_taken'),
      Spitze_roh: rawMax,
      Steigerung: c.rampRate(),
    });
  }
  let casts = 0;
  let skipped = 0;
  let lowestAfterHit = s.hp;
  let peakIncoming = 0;
  let plannedPeak = 0;
  let castCost;
  let round = 0;
  // Erste Runde inkl. möglichem Hinterhalt, wie in der Spielszene.
  const enemyPhase = () => {
    const incoming = [0, 0];
    do {
      const a = c.nextEnemyAttack();
      if (a) for (const _ of a.hits) for (const n of a.targets) {
        if (c.outcome || !c.standing().includes(n)) continue;
        incoming[n - 1] += a.damage;
        const r = c.resolveHit(a, 'miss', n);
        lowestAfterHit = Math.min(lowestAfterHit, view(s, n, 'hp'));
        peakIncoming = Math.max(peakIncoming, r.damage);
      }
      c.endEnemyTurn();
    } while (c.moreStrikes());
    plannedPeak = Math.max(plannedPeak, ...incoming);
  };
  if (c.ambush()) { enemyPhase(); if (!c.outcome) c.endRound(); }
  while (!c.outcome && round < maxRounds) {
    round++;
    do {
      if (c.canUse('moor_uferhalt')) {
        castCost = c.skills().find(sk => sk.id === 'moor_uferhalt').composure;
        c.useSkill('moor_uferhalt');
        casts++;
      } else skipped++;
    } while (c.passTurn());
    enemyPhase();
    if (!c.outcome) c.endRound();
  }
  rows.push({
    Probe: 'Uferhalt ohne Abwehr',
    id,
    count,
    seq,
    Runden: round,
    Ergebnis: c.outcome ?? 'steht',
    LP: s.maxHp,
    Tiefststand: lowestAfterHit,
    Spitze_Rohschaden_einer_Runde: plannedPeak,
    Spitze_LP_eines_Rings: peakIncoming,
    Gewirkt: casts,
    Ohne_Wirken: skipped,
    Nerven_pro_Einsatz: castCost,
    Nerven_pro_Runde: s.passive('round_nerves') - c.drain,
    Gegner_LP: c.enemy.hp,
  });
}
for (const id of ['torfgaenger', 'torfgaenger_elite', 'namenlose', 'leuchtfeuer']) {
  for (const count of [1, 2]) standhalten(id, count);
}
// Alle im fertigen Inhalt als Kapitel 2 oder per wx_-Gebiet eingeordneten Begegnungen.
{
  const s = stateFor([moor(6)]);
  const ids = Object.entries(data.encounters).filter(([, e]) => e.chapter === 2 || e.zone?.startsWith('wx_')).map(([id]) => id);
  const caps = ids.map(id => [id, new Combat(s, id).maxRoundDmg]).filter(([, cap]) => cap > 0);
  rows.push({ Probe: 'Kapitel 2/Gebiete wx_', Anzahl: ids.length, mit_Deckel: caps });
}
for (const row of rows) console.log(JSON.stringify(row));
