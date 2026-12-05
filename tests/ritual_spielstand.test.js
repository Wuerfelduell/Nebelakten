import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const laden = (s) => {
  const t = new GameState(content);
  assert.ok(t.load(JSON.parse(JSON.stringify(s.serialize()))));
  return t;
};

for (const spieler of [1, 2]) {
  const bereit = (id, seq) => {
    const s = new GameState(content);
    if (spieler === 2) s.addP2();
    s.withPlayer(spieler, () => {
      s.pathway = { id, seq, digestion: 100 };
      s.updateMaxHp();
    });
    return s;
  };

  test(`P${spieler}: verwahrter Waage-Besitz kommt nach dem Laden genau einmal zurück`, () => {
    const s = bereit('sq_waage', 5);
    s.money = 1500;
    s.withPlayer(spieler, () => {
      s.addItem('revolver');
      s.equip('revolver');
      s.addItem('tonikum', 3);
      assert.ok(s.startWaage(400).ok);
      assert.equal(s.itemCount('tonikum'), 0);
    });
    const t = laden(s);
    t.withPlayer(spieler, () => {
      assert.ok(t.seq4Cancel().ok);
      assert.equal(t.itemCount('tonikum'), 3);
      assert.equal(t.weapon, 'revolver');
      assert.equal(t.money, 1500);
      assert.equal(t.seq4Cancel().ok, false);
      assert.equal(t.money, 1500);
    });
  });

  test(`P${spieler}: geformtes Moorrelikt behält nach dem Laden seine Wirkung und ruft den Wächter`, () => {
    const s = bereit('sq_moor', 5);
    const relikt = s.withPlayer(spieler, () => {
      const opfer = Object.entries(content.items).filter(([id, it]) => it.kind === 'artifact' && id !== 's4mo_relikt').slice(0, 5);
      for (const [id] of opfer) {
        s.addItem(id);
        assert.ok(s.decayItem(id).ok);
      }
      s.addItem('moorwasser');
      return s.pathway.relikt;
    });
    const t = laden(s);
    t.withPlayer(spieler, () => {
      assert.deepEqual(t.pathway.relikt, relikt);
      assert.ok(t.summonMoor().ok);
    });
  });

  test(`P${spieler}: Gestalt und Unruhe-Boden bleiben nach Laden wirksam`, () => {
    const s = bereit('echo', 4);
    s.withPlayer(spieler, () => assert.ok(s.toggleForm().ok));
    const t = laden(s);
    t.withPlayer(spieler, () => {
      assert.ok(t.formActive());
      t.endForm();
      t.calmUnruhe(100);
      assert.equal(t.unruhe, 5);
    });
  });
}

test('Spieler 2 kann seine hohe Zeitprüfung nach dem Laden fortsetzen und behält die Prüfstein-Stufe', () => {
  const s = new GameState(content);
  s.addP2();
  s.withPlayer(2, () => {
    s.pathway = { id: 'laterne', seq: 2, digestion: 100, verdauSiege: 2 };
    s.map = 'o3_laterne';
    s.spiritVision = true;
    assert.ok(s.startHoch().ok);
    s.hochTick(9);
    assert.equal(s.hochState().t, 9);
  });
  const t = laden(s);
  t.withPlayer(2, () => {
    t.spiritVision = true;
    t.hochTick(1);
    assert.equal(t.hochState().t, 10);
    assert.equal(t.verdauStufe(), 3);
  });
});

test('Pfadwechsel: der Trank des Nachbarpfads allein genügt fürs Ritual, auch als Resttrank', () => {
  for (const rest of ['', '_rest']) {
    const s = new GameState(content);
    s.pathway = { id: 'laterne', seq: 4, digestion: 100 };
    s.addItem('trank_faden_3');
    const r = s.ritualDef();
    for (const [id, n] of Object.entries(r.consumes)) s.addItem(id, n);
    s.flags.add(s.hochFlag());
    s.money = r.tribute;
    s.wins = r.requires.min_wins;
    assert.equal(s.performRitual().ok, false, 'fremder Nichtnachbar');
    const potion = 'trank_schluessel_3' + rest;
    s.addItem(potion);
    const result = s.performRitual();
    assert.ok(result.ok, result.text);
    assert.ok(s.drink(potion, () => 0.99).ok);
    assert.deepEqual(s.pathway.wechsel, { von: 'laterne', ab: 3 });
  }
});

test('Beschädigter Stand: fehlende Liste der Waage-Käufe verhindert kein weiteres Handeln', () => {
  const s = new GameState(content);
  s.addP2();
  s.money = 3000;
  for (const n of [1, 2]) s.withPlayer(n, () => {
    s.pathway = { id: 'sq_waage', seq: 6, digestion: 100 };
    assert.ok(s.startHandel().ok);
  });
  const data = JSON.parse(JSON.stringify(s.serialize()));
  for (const p of [data.pathway, data.p2.pathway]) delete p.seq5.bought;
  const t = new GameState(content);
  assert.ok(t.load(data));
  for (const n of [1, 2]) t.withPlayer(n, () => {
    t.ritualSteps();
    t.seq5Trade('buy', 'lampenoel');
    assert.deepEqual(t.seq5().bought, ['lampenoel']);
  });
});

test('Moor: eine gespeicherte Liste zersetzter Gegenstands-IDs kann das Relikt fertigstellen', () => {
  const s = new GameState(content);
  const opfer = Object.entries(content.items).filter(([id, it]) => it.kind === 'artifact' && id !== 's4mo_relikt').slice(0, 5).map(([id]) => id);
  s.pathway = { id: 'sq_moor', seq: 5, digestion: 100, seq4: { decayed: opfer.slice(0, 4) } };
  s.addItem(opfer[4]);
  const t = laden(s);
  assert.ok(t.decayItem(opfer[4]).ok);
  assert.ok(t.pathway.relikt.name);
  assert.equal(t.seq4().decayed.length, 5);
});
