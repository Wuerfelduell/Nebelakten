// Vom Repository-Stamm: node tools/qa/kampf.mjs [--seeds 17,91,211]
// Headless: echte Kampfmethoden; Takt und Abwehr werden als bewertete Eingaben eingespeist.
import assert from 'node:assert/strict';
import { parseArgs } from 'node:util';
import { Combat, skillBars, TAKT } from '../../src/core/Combat.js';
import { GameState } from '../../src/core/GameState.js';
import { loadContent, seeded } from '../../tests/helpers.js';

const { values } = parseArgs({ options: { seeds: { type: 'string', default: '17,91,211' } } });
const seeds = values.seeds.split(',').map(s => {
  assert.match(s, /^\d+$/, 'Seeds als durch Komma getrennte Ganzzahlen angeben');
  const n = Number(s);
  assert.ok(Number.isSafeInteger(n) && n <= 0xffffffff, 'Seed außerhalb des 32-Bit-Bereichs');
  return n;
});
const content = loadContent();
const paths = Object.keys(content.pathways);
const count = { begegnungen: 0, zweitePhasen: 0, gegnerAktionen: 0, fertigkeitseinsaetze: 0, gestaltEinsaetze: 0,
  kaempfe: 0, gruppenkaempfe: 0, koopkaempfe: 0, laengsterKampf: 0, ausgaenge: {} };
const skills = new Set();
const status = new Set();
let errors = 0;

function check(label, run) {
  try { run(); }
  catch (err) {
    errors++;
    console.error(`${label}: ${err.stack}`);
  }
}

function party(pid, seq, duo, form, seed) {
  // Auch Nebensysteme mit Math.random (z. B. Partner) sollen je Fall denselben Startzustand erhalten.
  Math.random = seeded(seed);
  TAKT.seed = seed;
  const state = new GameState(content);
  state.rng = seeded(seed);
  if (duo) state.addP2();
  for (const n of duo ? [1, 2] : [1]) state.withPlayer(n, () => {
    state.pathway = { id: pid, seq, digestion: 60 };
    state.updateMaxHp();
    state.hp = state.maxHp;
    state.composure = state.maxComposure();
    if (form) assert.ok(state.toggleForm().active, 'Gestalt lässt sich nicht annehmen');
  });
  return state;
}

function quantity(value, label, max = Infinity) {
  assert.ok(Number.isFinite(value) && value >= 0 && value <= max, `${label}: ${value}, Maximum ${max}`);
}

function valuesOf(c) {
  for (const [i, f] of c.foes.entries()) {
    quantity(f.enemy.maxHp, `Gegner ${i} Höchstleben`);
    quantity(f.enemy.hp, `Gegner ${i} Leben`, f.enemy.maxHp);
    quantity(f.enemyGuard, 'Gegnerpanzer');
    for (const key of ['burn', 'stunned', 'confused', 'weakened', 'slowed', 'veiled', 'readNext']) {
      if (f[key]) status.add(key);
    }
    if (f.burn) {
      quantity(f.burn.damage, 'Brand-/Giftschaden');
      quantity(f.burn.rounds, 'Brand-/Giftdauer');
    }
    if (f.weakened) {
      quantity(f.weakened.mult, 'Schwächung');
      quantity(f.weakened.rounds, 'Schwächungsdauer');
    }
  }
  for (const [num, f] of Object.entries(c.fighters)) c.on(Number(num), () => {
    const s = c.state;
    quantity(s.maxHp, 'Spieler-Höchstleben');
    quantity(s.hp, 'Spielerleben', s.maxHp);
    quantity(s.composure, 'Nerven', s.maxComposure());
    quantity(f.ap, 'Konzentration', c.apMax);
    quantity(f.shield, 'Schutz');
    for (const key of ['bleed', 'shield', 'evading', 'focused', 'torfWard']) if (f[key]) status.add(key);
    if (f.bleed) {
      quantity(f.bleed.damage, 'Blutungsschaden');
      quantity(f.bleed.rounds, 'Blutungsdauer');
    }
  });
}

function attackData(atk) {
  assert.ok(atk.hits.length && atk.targets.length, 'Schlag ohne Ring oder Ziel');
  quantity(atk.damage, 'Angriffsschaden');
  assert.equal(atk.hits.length, atk.rings.length);
  for (const [i, t] of atk.hits.entries()) {
    quantity(t, 'Einschlagszeit');
    assert.ok(i === 0 || t > atk.hits[i - 1], 'Ringe nicht in zeitlicher Reihenfolge');
    quantity(atk.rings[i].lead, 'Ringvorlauf');
  }
}

// Jede eingelesene Attackenfolge, auch Phase 2, unabhängig davon, wie früh ein Bot besiegt würde.
for (const [id, enc] of Object.entries(content.encounters)) {
  check(`Daten | ${id} | Laterne Seq 1 | Seed ${seeds[0]}`, () => {
    const c = new Combat(party('laterne', 1, false, false, seeds[0]), id);
    for (const phase of enc.phase2 ? [1, 2] : [1]) {
      if (phase === 2) {
        c.enemy.hp = Math.floor(c.enemy.maxHp / 2) + 1;
        c.hurtEnemy(c.enemyGuard + 1, { pierce: true });
        assert.ok(c.phased, 'Zweite Phase sprang an der Schwelle nicht an');
        count.zweitePhasen++;
      }
      assert.ok(c.enc.attacks.length, 'Leere Attackenfolge');
      for (const def of c.enc.attacks) {
        assert.ok(def.name?.trim(), 'Fehlender Attackenname');
        if (def.action) c.enemyAct(def);
        else {
          const atk = c.prepareAttack(def);
          attackData(atk);
          if (def.unparryable !== undefined) assert.equal(atk.unparryable, def.unparryable, def.name);
        }
        count.gegnerAktionen++;
      }
      valuesOf(c);
    }
    count.begegnungen++;
  });
}

function useSkill(c, sk, grade) {
  c.focusAim();
  const result = c.useSkill(sk.id, Array(skillBars(sk)).fill(grade));
  quantity(result.total, `${sk.id}: Gesamtschaden`);
  for (const hit of result.per.flatMap(p => p.hits)) quantity(hit.damage, `${sk.id}: Einzelschaden`);
  assert.doesNotMatch(result.effects.join(' '), /\b(?:NaN|undefined|Infinity)\b/);
  valuesOf(c);
}

// Jede Pfadfertigkeit bei ihrer Freischaltung, mit frischen Ressourcen. Die Formvarianten außerdem
// auf Seq 1 (hier sind auch die Fähigkeiten der frühen Sequenzen in ihrer Gestaltfassung verfügbar).
for (const path of paths) {
  for (const form of [false, true]) {
    for (const seq of form ? [1] : [9, 8, 7, 6, 5, 4, 3, 2, 1]) {
      const seed = seeds[0];
      const s = party(path, seq, true, form, seed);
      for (const sk of Object.values(s.pathwaySkills()).filter(sk => form || sk.seq === seq)) {
        check(`Fertigkeit | ${path} Seq ${seq} | ${sk.id} | Gestalt ${form} | Seed ${seed}`, () => {
          const c = new Combat(s, 'wrackmutter');
          assert.ok(c.passTurn()); // Spieler 2, inkl. eigener AP und Zielwahl
          c.on(2, () => { c.fighter().ap = c.apMax; s.composure = s.maxComposure(); });
          assert.ok(c.canUse(sk.id), 'Bei voller Konzentration und Nerven nicht nutzbar');
          if (c.canChooseHealTarget(sk.id)) c.healTarget = 1;
          useSkill(c, sk, 'perfect');
          c.endRound();
          valuesOf(c);
          skills.add(sk.id);
          count.fertigkeitseinsaetze++;
          if (form) count.gestaltEinsaetze++;
        });
      }
    }
  }
}

const cases = [
  { id: 'moorleiche', seq: 9, pack: ['moorleiche', 'moorleiche'] },
  { id: 'rost_vater', seq: 7 },
  { id: 'moorleiche_elite', seq: 7, flee: true },
  { id: 'namenlose', seq: 6 },
  { id: 'k3k_schienenlaeufer', seq: 5, wait: true },
  { id: 'vg_cw_letternlaeufer', seq: 4, form: true },
  { id: 'vg_bh_dampfschwester', seq: 3, form: true },
  { id: 'hs2_starling', seq: 2, form: true },
  { id: 'leuchtfeuerwaechter', seq: 3, form: true },
  { id: 'pegelherrin_register', seq: 1, form: true },
];

function enemyTurn(c, rng) {
  let strikes = 0;
  while (c.moreStrikes()) {
    assert.ok(++strikes <= c.foes.length * Object.keys(c.fighters).length, 'Gegnerzug endet nicht');
    const atk = c.nextEnemyAttack();
    if (!atk) continue;
    attackData(atk);
    for (const n of atk.targets) {
      let allParried = true;
      for (const _hit of atk.hits) {
        if (c.outcome || c.fighters[n].down) break;
        const defense = ['miss', 'dodge', 'parry'][Math.floor(rng() * 3)];
        const result = c.resolveHit(atk, defense, n);
        allParried &&= result.result === 'parry';
        quantity(result.damage, 'Erlittener Schaden');
        valuesOf(c);
      }
      if (!c.outcome && !c.fighters[n].down && allParried) c.riposte(n);
    }
    c.endEnemyTurn();
  }
}

function duel(cfg, path, duo, seed) {
  const c = new Combat(party(path, cfg.seq, duo, !!cfg.form, seed), cfg.id, { pack: cfg.pack });
  const rng = seeded(seed);
  if (c.ambush()) {
    enemyTurn(c, rng);
    if (!c.outcome) c.endRound();
  }
  while (!c.outcome && c.round <= 150) {
    do {
      c.focusAim();
      if (cfg.flee && !c.fleeing) assert.ok(c.flee(), 'Geplanter Rückzug nicht möglich');
      else if (!cfg.wait) {
        const choices = c.skills().filter(sk => sk.cost > 0 && sk.usable);
        if (choices.length) useSkill(c, choices[Math.floor(rng() * choices.length)], 'good');
        if (!c.outcome) useSkill(c, { id: 'attack', hits: 1 }, 'perfect');
      }
    } while (c.passTurn());
    enemyTurn(c, rng);
    if (!c.outcome) c.endRound();
    valuesOf(c);
  }
  assert.ok(c.outcome, 'Nach 150 Runden ohne Ausgang (Prüfgrenze)');
  const result = c.finish();
  assert.ok(result.text?.trim(), 'Kampfende ohne Text');
  if (cfg.flee) assert.ok(['fled', 'lost'].includes(result.outcome));
  if (cfg.wait) assert.ok(['escaped', 'lost', 'won'].includes(result.outcome)); // Konter können töten.
  valuesOf(c);
  count.ausgaenge[result.outcome] = (count.ausgaenge[result.outcome] ?? 0) + 1;
  count.laengsterKampf = Math.max(count.laengsterKampf, c.round);
  count.kaempfe++;
  if (c.group) count.gruppenkaempfe++;
  if (duo) count.koopkaempfe++;
}

for (const seed of seeds) for (const path of paths) for (const duo of [false, true]) for (const cfg of cases) {
  check(`Kampf | ${cfg.id} | ${path} Seq ${cfg.seq} | Koop ${duo} | Seed ${seed}`, () => duel(cfg, path, duo, seed));
}
// Eigene Stichprobe für den Bericht: Kampfschaden vor/nach demselben Weltwandel, je Phase.
// Die Messung gibt Zahlen aus; Balanceentscheidungen gehören nicht zu den grünen Prüfkriterien.
function weltwandelProbe(aktiv) {
  const s = party('laterne', 1, false, false, seeds[0]);
  if (aktiv) s.flags.add('weltwandel_laterne');
  const c = new Combat(s, 'wrackmutter');
  const schlag = () => {
    const atk = c.prepareAttack(c.enc.attacks.find(a => !a.action));
    return { name: atk.name, schaden: atk.damage };
  };
  const erste = schlag();
  c.enemy.hp = Math.floor(c.enemy.maxHp / 2) + 1;
  c.hurtEnemy(1);
  assert.ok(c.phased);
  return [erste, schlag()];
}
const weltwandel = { ohne: weltwandelProbe(false), mit: weltwandelProbe(true) };
console.log(JSON.stringify({ seeds, ...count, verschiedeneFertigkeiten: skills.size, status: [...status].sort(), weltwandel, fehler: errors }, null, 2));
process.exitCode = errors ? 1 : 0;
