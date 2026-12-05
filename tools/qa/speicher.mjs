// node tools/qa/speicher.mjs – historisches JSON laden, spielen, in einen frischen Zustand laden.
// Der Fehlertext nennt den konkreten Stand bzw. das einzeln beschädigte Feld.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { GameState } from '../../src/core/GameState.js';
import { createSaves } from '../../src/core/Spielstaende.js';
import { loadContent } from '../../tests/helpers.js';

const content = loadContent();
const dir = new URL('../../tests/fixtures/alte_spielstaende/', import.meta.url);
const errors = [];
let historisch = 0, koop = 0, mutationen = 0, rueckfall = 0;
const json = (s) => JSON.stringify(s.serialize(s.position));
function laden(text) {
  const s = new GameState(content);
  assert.ok(s.load(JSON.parse(text)));
  return s;
}
function pruefe(name, fn) {
  try { fn(); } catch (e) { errors.push(name + ': ' + e.message); }
}

for (const datei of readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
  const fx = JSON.parse(readFileSync(new URL(datei, dir), 'utf8'));
  for (const [name, stand] of Object.entries(fx.staende)) {
    historisch++;
    if (stand.p2?.active) koop++;
    pruefe(fx.commit + '/' + name, () => {
      const s = laden(JSON.stringify(stand));
      s.tick(1);
      const old = s.itemCount('verband');
      s.addItem('verband');
      assert.equal(s.itemCount('verband'), old + 1);
      // Auch aus einer Aktion von Spieler 2 muss der gemeinsame Slot aus Spielersicht 1 geschrieben werden.
      if (s.hasP2()) {
        s.withPlayer(2, () => s.addItem('verband', 2));
        assert.deepEqual(JSON.parse(s.withPlayer(2, () => json(s))), JSON.parse(json(s)));
      }
      const neu = laden(json(s));
      assert.equal(neu.itemCount('verband'), s.itemCount('verband'));
      assert.deepEqual(neu.p2?.inventory, s.p2?.inventory);
      assert.equal(neu.money, s.money);
      assert.equal(neu.pathway?.seq, s.pathway?.seq);
      assert.equal(neu.p2?.pathway?.seq, s.p2?.pathway?.seq);
      neu.tick(1);
      assert.ok(content.maps[neu.map]);
    });
  }
}

const start = new GameState(content);
start.addP2();
const normal = JSON.parse(json(start));
const felder = [
  ...['fach', 'anker', 'faellig', 'heute'].map((f) => 'post.' + f),
  ...Object.keys(normal).filter((f) => f !== 'v'),
  ...['hp', 'maxHp', 'composure', 'unruhe', 'buffs', 'skillHidden', 'inventory'].map((f) => 'p2.' + f),
];
for (const feld of felder) {
  for (const wert of [undefined, null, 12, 'kaputt', {}, [null]]) {
    mutationen++;
    pruefe('K1/kein Pfad/' + feld + '=' + JSON.stringify(wert), () => {
      const stand = structuredClone(normal);
      const obj = feld.includes('.') ? stand[feld.split('.')[0]] : stand;
      obj[feld.split('.').at(-1)] = wert;
      const s = laden(JSON.stringify(stand));
      s.tick(1);
      s.checkPost();
      for (const k of ['hp', 'money', 'honor', 'honorCarry', 'unruhe', 'playTime']) assert.ok(Number.isFinite(s[k]), k);
      if (s.hasP2()) for (const k of ['hp', 'maxHp', 'composure', 'unruhe']) assert.ok(Number.isFinite(s.p2[k]), 'p2.' + k);
      assert.ok(content.maps[s.map]);
      laden(json(s));
    });
  }
}

for (const raw of ['{', 'null', '[]', '"Text"', '{"v":-1}', JSON.stringify(normal).slice(0, -12)]) {
  rueckfall++;
  pruefe('defekter Slot ' + rueckfall, () => {
    const speicher = new Map();
    const saves = createSaves({ getItem: (k) => speicher.get(k), setItem: (k, v) => speicher.set(k, v) });
    assert.ok(saves.writeAuto(1, normal, 'vorher'));
    speicher.set(saves.key(1), raw);
    assert.ok(saves.damaged(1));
    const fb = saves.readSafe(1);
    assert.equal(fb.from, 'auto');
    assert.ok(laden(JSON.stringify(fb.stand)).hasP2());
    assert.equal(saves.raw(1), raw);
  });
}
console.log(`${historisch} historische Stände, davon ${koop} aktiver Koop; ${mutationen} einzelne Feldmutationen; ${rueckfall} beschädigte Slottexte; ${errors.length} Fehler.`);
for (const e of errors) console.error(e);
if (errors.length) process.exitCode = 1;
