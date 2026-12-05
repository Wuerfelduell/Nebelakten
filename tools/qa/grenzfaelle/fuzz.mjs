// Kleine, reproduzierbare Zustandsfolgen. Die Startwerte sind bewusst vorgegeben.
import assert from 'node:assert/strict';
import { GameState } from '../../../src/core/GameState.js';
import { loadContent, seeded } from '../../../tests/helpers.js';

const content = loadContent();
const paths = Object.keys(content.pathways);
const count = Number(process.argv[2] ?? 200);
const first = Number(process.argv[3] ?? 1);
const steps = 240;
assert.ok(Number.isSafeInteger(count) && count > 0 && Number.isSafeInteger(first));
const totals = {};
const countAction = key => { totals[key] = (totals[key] ?? 0) + 1; };
const smallQuests = Object.entries(content.quests).filter(([, q]) =>
  q.kind === 'side' && !q.reward?.ending && !q.reward?.combat && !q.reward?.complete_quests).map(([id]) => id);

for (let seed = first; seed < first + count; seed++) {
  const rand = seeded(seed);
  const oldRandom = Math.random;
  Math.random = rand;
  const pick = arr => arr[Math.floor(rand() * arr.length)];
  let s = new GameState(content);
  s.rng = rand;
  const path = paths[(seed - 1) % paths.length];
  s.pathway = { id: path, seq: 5, digestion: 0 };
  if (Math.floor((seed - 1) / paths.length) % 2) s.addP2();
  s.addItem('verband', Math.ceil(s.carryCapacity() / s.itemWeight('verband')) + 1);
  assert.ok(s.isOverloaded());
  const tasks = Array.from({ length: 3 }, () => pick(smallQuests));
  const finished = new Set();
  let dialog = null;
  let step = 0;
  let action;
  const actions = {
    tasche() {
      const owned = s.itemCount('verband') + s.storedCount('verband');
      const n = pick([1, 2, 99]);
      if (rand() < 0.5) s.storeItem('verband', n);
      else s.retrieveItem('verband', n);
      assert.equal(s.itemCount('verband') + s.storedCount('verband'), owned);
    },
    markt() {
      const before = s.itemCount('nebeltau');
      const cash = s.money;
      const offer = s.shopStock('nell').find(x => x.item === 'nebeltau');
      for (let press = 0; press < 2; press++) s.buy('nell', 'nebeltau');
      const bought = s.itemCount('nebeltau') - before;
      assert.equal(s.money, cash - bought * offer.price);
      if (rand() < 0.5) s.sell('nebeltau');
    },
    geld() { s.addMoney(pick([-10000, -1, 1, 99, 1000000])); },
    ruf() { s.addHonor(pick([-1000, -1, 1, 1000])); },
    unruhe() { s.setUnruhe(pick([-1, 0, 40, 99, 100, 101])); },
    verdauen() { s.addDigestion(pick([0, 0.1, 99, 101]), 'tat'); },
    uhr() { s.tick(pick([0.016, 0.25, 1, 359, 900])); },
    ritual() {
      const before = s.money;
      const r = s.performRitual();
      if (!r.ok) assert.equal(s.money, before);
    },
    auftrag() {
      // Signale des Auftragsautomaten, auch bei erneutem Eintreffen nach JSON-Laden.
      const id = pick(tasks);
      if (rand() < 0.5) { s.startQuest(id); return; }
      if (!s.quests[id]) return;
      const money = s.money;
      const items = { ...s.inventory };
      const ok = s.finishQuest(id, 'done');
      if (finished.has(id)) {
        assert.equal(ok, false);
        assert.equal(s.money, money);
        assert.deepEqual(s.inventory, items);
        countAction('wiederholteAbschluesse');
      }
      finished.add(id);
    },
    gespraech() {
      const tree = content.dialogues.holt;
      const id = dialog ?? s.pick(tree.start);
      const node = tree.nodes[id];
      s.applyEffects(node, { nodeKey: 'holt.' + id });
      s.visitNode('holt', id);
      const options = (node.choices ?? []).filter(c => s.meets(c));
      dialog = options.length ? s.pick(pick(options).next) : null;
    },
    laden() {
      const data = JSON.parse(JSON.stringify(s.serialize()));
      const next = new GameState(content);
      assert.ok(next.load(data));
      assert.equal(next.money, data.money);
      assert.deepEqual(next.inventory, data.inventory);
      assert.equal(next.playTime, s.playTime);
      for (const id of finished) assert.equal(next.quests[id], 'done');
      next.rng = rand;
      s = next;
      dialog = null;
    },
  };
  try {
    for (; step < steps; step++) {
      action = pick(Object.keys(actions));
      if (s.hasP2() && ['tasche', 'markt', 'geld', 'ruf'].includes(action) && rand() < 0.5) {
        s.withPlayer(2, actions[action]);
        countAction('p2');
      } else actions[action]();
      countAction(action);
      for (const p of [s, s.p2].filter(Boolean)) {
        assert.ok(Number.isFinite(p.money ?? s.money) && (p.money ?? s.money) >= 0);
        assert.ok(Object.values(p.inventory).every(n => Number.isSafeInteger(n) && n > 0));
      }
      assert.ok(s.honor >= 0 && s.honor <= 100 && s.unruhe >= 0 && s.unruhe <= 100);
      assert.ok(s.pathway.digestion >= 0 && s.pathway.digestion <= 100);
      assert.ok(Number.isFinite(s.carryWeight()));
    }
  } catch (cause) {
    throw new Error('Seed ' + seed + ', Schritt ' + step + ', Aktion ' + action, { cause });
  } finally { Math.random = oldRandom; }
}
console.log(JSON.stringify({ first, count, steps, totals }));
