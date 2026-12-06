// Prüfberichte HW (Gestalt/Waffen) und HX (Heilung/Schilde), 06.12.2026: eindeutige Fehler, keine Balancewerte
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { Combat, TAKT } from '../src/core/Combat.js';
import { loadContent } from './helpers.js';

const content = loadContent();

test('HX: Ein Artefakt hin- und herzugeben heilt nicht (Kalkherz)', () => {
  const s = new GameState(content);
  s.addP2();
  for (const n of [1, 2]) s.withPlayer(n, () => { s.pathway = { id: 'eisen', seq: 4, digestion: 60 }; s.updateMaxHp(); });
  s.addItem('dsz_kalkherz');
  s.hp = 1;
  s.withPlayer(2, () => { s.hp = 1; });
  for (let i = 0; i < 3; i++) {
    assert.ok(s.giveItem('dsz_kalkherz', 1).ok); // an Spieler 2
    assert.ok(s.giveItem('dsz_kalkherz', 2).ok); // zurück
    assert.ok(s.storeItem('dsz_kalkherz').ok);
    assert.ok(s.retrieveItem('dsz_kalkherz').ok);
  }
  assert.equal(s.hp, 1);
  assert.equal(s.withPlayer(2, () => s.hp), 1);
  assert.ok(s.maxHp > s.withPlayer(2, () => s.maxHp), 'das Höchstleben wächst trotzdem mit dem Artefakt');
  // Ein Aufstieg heilt weiter um den Zuwachs
  const vor = s.hp;
  s.pathway.seq = 3;
  s.updateMaxHp();
  assert.ok(s.hp > vor);
});

test('HW: Spieler 2 erholt in der Gestalt keine Nerven, wie Spieler 1', () => {
  const s = new GameState(content);
  s.addP2();
  for (const n of [1, 2]) s.withPlayer(n, () => {
    s.pathway = { id: 'eisen', seq: 2, digestion: 60 };
    s.updateMaxHp();
    s.unruhe = 0;
    s.composure = 30;
    assert.ok(s.toggleForm().ok);
  });
  for (let i = 0; i < 10; i++) s.tick(1);
  const n1 = s.composure;
  const n2 = s.withPlayer(2, () => s.composure, { quiet: true });
  assert.ok(Math.abs(n1 - n2) < 0.01, `${n1} / ${n2}`);
});

test('HX: Schilddeckel und Schildverdauung gehören dem richtigen Spieler, egal auf welchem Sitz', () => {
  for (const wirker of [1, 2]) {
    const ziel = 3 - wirker;
    const s = new GameState(content);
    TAKT.seed = 193;
    s.addP2();
    const profil = { [wirker]: { id: 'sq_moor', seq: 5 }, [ziel]: { id: 'eisen', seq: 8 } };
    for (const n of [1, 2]) s.withPlayer(n, () => { s.pathway = { ...profil[n], digestion: 0 }; s.updateMaxHp(); s.hp = s.maxHp; s.composure = s.maxComposure(); });
    const c = new Combat(s, 'torfgaenger');
    if (wirker === 2) assert.ok(c.passTurn());
    c.gainAp(c.apMax);
    const zielMax = s.withPlayer(ziel, () => s.maxHp, { quiet: true });
    c.fighters[ziel].shield = Math.round(zielMax * 0.75) - 1;
    c.useSkill('moor_uferhalt');
    assert.equal(c.fighters[ziel].shield, Math.round(zielMax * 0.75), `Deckel nach dem Ziel (Wirker auf Platz ${wirker})`);
    const dig = () => [1, 2].map((n) => s.withPlayer(n, () => s.pathway.digestion, { quiet: true }));
    const vorher = dig();
    c.resolveHit({ damage: c.fighters[ziel].shield }, 'miss', ziel);
    const nachher = dig();
    assert.ok(nachher[wirker - 1] > vorher[wirker - 1], `Wirker ${wirker} verdaut`);
    assert.equal(nachher[ziel - 1], vorher[ziel - 1], 'das Ziel verdaut nicht für fremden Schutz');
    assert.equal(c.fighters[ziel].shieldFrom, null, 'verbrauchter Schutz gehört keinem Wirker mehr');
  }
});

test('Seb 06.12.: Lebensraub heilt nur aus dem Leben, das der Gegner wirklich verliert', () => {
  const s = new GameState(content);
  s.pathway = { id: 'echo', seq: 7, digestion: 65 };
  s.updateMaxHp();
  s.composure = s.maxComposure();
  s.hp = 1;
  TAKT.seed = 1;
  const c = new Combat(s, 'miss_wren');
  c.enemy.hp = 1;
  c.gainAp(6);
  c.useSkill('seelenfaden', ['meister']);
  assert.equal(c.enemy.hp, 0);
  assert.equal(s.hp, 2, 'ein genommener Lebenspunkt heilt einen');
});

test('Seb 06.12.: Weltwandel macht auch die zweite Bossphase stärker', () => {
  const ohne = new GameState(content);
  const mit = new GameState(content);
  const pid = Object.keys(mit.weltMult ? { eisen: 1 } : {})[0];
  mit.flags.add(`weltwandel_${pid}`);
  for (const id of ['hs2_starling', 'ismay_koenigin']) {
    if (!content.encounters[id]?.phase2) continue;
    const a = new Combat(ohne, id).phase2.attacks.find((x) => !x.action);
    const b = new Combat(mit, id).phase2.attacks.find((x) => !x.action);
    assert.ok(b.damage > a.damage, `${id}: ${a.damage} → ${b.damage}`);
  }
});
