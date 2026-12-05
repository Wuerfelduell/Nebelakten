// node tools/qa/rituale.mjs [Seed] [Startpfad]
// Modelltest: Inventar, Verdauung und Vorgeschichte sind Fixtures. Die Minispiele der
// Sequenzen 5/4 haben eigene Tests. Hohe Prüfungen erhalten modellierte Kampfergebnisse.
import assert from 'node:assert/strict';
import { loadContent, passTrial, seeded } from '../../tests/helpers.js';
import { GameState } from '../../src/core/GameState.js';
import { NACHBARPFADE } from '../../src/data/nachbarpfade.js';
import { restId, restTrankId } from '../../src/data/beyonderRest.js';

const content = loadContent();
const seed = Number(process.argv[2] ?? 173);
assert.ok(Number.isSafeInteger(seed), 'Ganzzahliger Seed erforderlich.');
const paths = process.argv[3] ? [process.argv[3]] : Object.keys(content.pathways);
const count = { folgen: 0, aufstiege: 0, trankFehlschlaege: 0, rituale: 0, formeln: 0, restrezepturen: 0,
  proben: 0, ritualKampfergebnisse: 0, hoheSchritte: 0, wechsel: 0, ladepunkte: 0 };
const zones = Object.keys(content.zones);
const candidates = Object.entries(content.encounters).filter(([, e]) => e.zone?.startsWith('ds_') && e.occult && !e.boss && !e.elite);
const artifact = Object.keys(content.items).find((id) => content.items[id].kind === 'artifact');

function addIngredients(s, amounts) {
  for (const [id, n] of Object.entries(amounts ?? {})) s.addItem(id, n);
}

function brew(s, pid, seq, rest) {
  const formula = `formel_${pid}_${seq}`;
  assert.equal(s.brew(formula).ok, false, 'Ohne Formel gebraut');
  s.addItem(formula);
  const recipe = s.item(formula);
  const [main] = Object.keys(recipe.ingredients);
  const ingredients = { ...recipe.ingredients };
  if (rest) {
    ingredients[restId(pid, seq)] = ingredients[main];
    delete ingredients[main];
  }
  // Unterdeckung um genau ein Stück, auch bei Rezepten mit mehreren Hauptzutaten.
  const key = rest ? restId(pid, seq) : main;
  if (s.itemCount(key)) s.removeItem(key, s.itemCount(key));
  addIngredients(s, ingredients);
  s.removeItem(key);
  const inventory = { ...s.inventory };
  assert.equal(s.brew(formula, { useRest: rest }).ok, false, 'Fehlende Hauptzutat akzeptiert');
  assert.deepEqual(s.inventory, inventory, 'Fehlversuch verbraucht Zutaten');
  s.addItem(key);
  const before = { ...s.inventory };
  const result = s.brew(formula, { useRest: rest });
  assert.ok(result.ok, result.text);
  const id = rest ? restTrankId(pid, seq) : recipe.potion;
  for (const [k, n] of Object.entries(ingredients)) assert.equal(s.itemCount(k), before[k] - n);
  assert.equal(s.itemCount(id), (before[id] ?? 0) + 1);
  assert.equal(s.itemCount(formula), 1);
  count.formeln++;
  if (rest) count.restrezepturen++;
  return id;
}

function probe(s, rng) {
  const { ok, probe: pr } = s.startProbe(rng);
  assert.ok(ok);
  let result;
  if (pr.kind === 'uhr') {
    s.probeStart(1000);
    result = s.probeStop(1000 + pr.target * 1000);
  } else {
    if (pr.listen) s.probeListened();
    for (const round of pr.rounds) result = s.probeAnswer(round.options.indexOf(round.answer));
  }
  assert.equal(result.passed, true);
  count.proben++;
}

function highTrial(s, rng) {
  const h = s.hochRitual();
  if (h.seq === 3) {
    assert.equal(s.startHoch().ok, false, 'Ritualformel fehlt');
    s.addItem(`ritualformel_${h.pid}_3`);
  }
  const start = s.startHoch();
  assert.ok(start.ok, start.text);
  for (const [index, step] of h.steps.entries()) {
    assert.equal(s.hochState().step, index);
    switch (step.type) {
      case 'kampf':
      case 'waechter': {
        for (let i = 0; i < (step.n ?? 1); i++) {
          const id = step.type === 'waechter' ? s.hochGuardian().fight : candidates[Math.floor(rng() * candidates.length)][0];
          const enc = content.encounters[id];
          const rules = s.hochCombatRules(id, enc);
          assert.ok(rules?.solo, id);
          s.pendingCombat = null;
          s.hp = s.maxHp;
          s.composure = s.maxComposure();
          s.hochCombatEnd({ id, enc, rules, outcome: rules.spare ? 'spared' : 'won', round: rules.minKillRound ?? 1, itemsUsedTotal: rules.minItems ?? 0 });
          count.ritualKampfergebnisse++;
        }
        break;
      }
      case 'zeit':
        s.spiritVision = true;
        s.unruhe = step.need.includes('unruhe') ? 65 : 0;
        if (step.need.includes('form')) assert.ok(s.toggleForm().ok);
        if (step.need.includes('load')) s.addItem('verband', Math.ceil(s.carryCapacity() * 4));
        for (let i = 0; i < (step.maps ?? 1); i++) {
          s.map = zones[i];
          assert.ok(s.hochZeitOk(step), step.text);
          s.hochTick(step.sek);
        }
        if (s.formActive()) s.endForm();
        break;
      case 'probe':
        for (let i = 0; i < step.n; i++) probe(s, rng);
        break;
      case 'opfer':
        addIngredients(s, step.items);
        s.money += step.money ?? 0;
        if (step.artefakte) {
          s.addItem(artifact, step.artefakte);
          for (let i = 0; i < step.artefakte; i++) assert.ok(s.hochOpfer(artifact).ok);
        } else assert.ok(s.hochOpfer().ok);
        break;
      case 'welt':
        assert.ok(s.hochWelt().ok);
        assert.ok(s.flags.has(`weltwandel_${h.pid}`));
        break;
      default: assert.fail(`Ungeprüfter Prüfschritt ${step.type}`);
    }
    count.hoheSchritte++;
  }
  assert.ok(s.hochPassed());
}

function ritual(s, rng, potion) {
  const r = s.ritualDef();
  assert.equal(s.drinkCheck(potion).ok, false, 'Ritual übersprungen');
  assert.equal(s.performRitual().ok, false, 'Unvorbereitetes Ritual gelungen');
  if (r.probe) probe(s, rng);
  if (r.fraud) s.flags.add(s.fraudFlag(s.pathway.id, 6));
  if (r.min_picks) assert.ok(s.tryPick({ pick: true }, 'lagerhaus:speicher').ok);
  if (r.trial) passTrial(s, r.trial);
  if (r.hg) s.flags.add(s.hgFlag());
  if (r.hoch) highTrial(s, rng);
  s.spiritVision = !!r.vision;
  s.hp = r.max_hp_pct ? Math.floor(s.maxHp * r.max_hp_pct) : s.maxHp;
  s.composure = s.maxComposure();
  s.wins = Math.max(s.wins, r.requires?.min_wins ?? 0);
  if (r.min_conclusions) s.conclusions = content.deductions.slice(0, r.min_conclusions).map((d) => d.id);
  for (const f of r.requires?.requires_flags ?? []) s.flags.add(f);
  s.money = (r.tribute ?? 0) + 250;
  s.unruhe = 0;
  addIngredients(s, r.consumes);
  const stock = { ...s.inventory };
  const result = s.performRitual();
  assert.ok(result.ok, result.text);
  for (const [id, n] of Object.entries(r.consumes ?? {})) assert.equal(s.itemCount(id), stock[id] - n);
  assert.equal(s.money, 250);
  const after = { ...s.inventory };
  assert.equal(s.performRitual().ok, false);
  assert.deepEqual(s.inventory, after, 'Ritual hat zweimal abgebucht');
  assert.equal(s.money, 250);
  count.rituale++;
}

function checkpoint(s) {
  const t = new GameState(content);
  assert.ok(t.load(JSON.parse(JSON.stringify(s.serialize()))));
  count.ladepunkte++;
  return t;
}

function sequence(start, player) {
  // Eigener Pfad mit normalen Zutaten (P1), danach dieselbe Startreihe mit Resten und Nachbarwechsel (P2).
  let s = new GameState(content);
  if (player === 2) s.addP2();
  const rng = seeded(seed);
  const rest = player === 2;
  for (let seq = 9; seq >= 1; seq--) {
    const pid = rest && seq <= 3 ? NACHBARPFADE[start] : start;
    try {
      const potion = s.withPlayer(player, () => {
        if (s.pathway) s.pathway.digestion = 100;
        const id = brew(s, pid, seq, rest);
        if (seq <= 6) ritual(s, rng, id);
        s.unruhe = 10; // beide Ausgänge sind möglich, auch beim ersten Trank
        return id;
      });
      const copy = checkpoint(s);
      copy.withPlayer(player, () => {
        const previous = copy.pathway?.seq;
        assert.ok(copy.drinkCheck(potion).risk > 0);
        const failure = copy.drink(potion, () => 0);
        assert.equal(failure.lost, true, failure.text);
        assert.equal(copy.pathway?.seq, previous);
        assert.equal(copy.itemCount(potion), 0);
        assert.ok(copy.hp >= 1 && Number.isFinite(copy.unruhe));
      });
      count.trankFehlschlaege++;
      s.withPlayer(player, () => {
        const result = s.drink(potion, () => 0.999);
        assert.ok(result.ok, result.text);
        assert.equal(s.itemCount(potion), 0);
        assert.equal(s.pathway.seq, seq);
        assert.equal(s.pathway.id, pid);
        assert.equal(s.drinkCheck(potion).ok, false);
        assert.doesNotMatch(result.text, /undefined|NaN/);
      });
      s = checkpoint(s);
      s.withPlayer(player, () => {
        const reached = s.reachedSeqs();
        assert.equal(reached.length, 10 - seq);
        for (const stage of reached) assert.equal(stage.pid, rest && stage.seq <= 3 ? NACHBARPFADE[start] : start);
        if (rest && seq <= 3) assert.equal(s.wechselZiel(start), null);
      });
      if (rest && seq === 3) count.wechsel++;
      count.aufstiege++;
    } catch (error) {
      throw new Error(`Seed ${seed}, Startpfad ${start}, P${player}, Ziel ${pid}/${seq}: ${error.message}`, { cause: error });
    }
  }
  count.folgen++;
}

for (const pid of paths) {
  assert.ok(Object.hasOwn(content.pathways, pid), pid);
  for (const player of [1, 2]) sequence(pid, player);
}
// Vergleich zum Spieltext der Resttränke. Ob der erste Trank absichtlich ausgenommen ist, bleibt eine Balancefrage.
const first = new GameState(content);
first.unruhe = 10;
const normal = first.drinkCheck('trank_laterne_9').risk;
const rest = first.drinkCheck(restTrankId('laterne', 9)).risk;
console.log(JSON.stringify({ seed, ...count, risikoSeq9BeiUnruhe10: { normal, rest } }, null, 2));
