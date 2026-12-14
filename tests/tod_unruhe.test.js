// Niederlage im Kampf (Seb 07.12.): Unruhe steigt (ohne Pfad: Nerven sinken), außer auf Albtraum,
// in Übungen und Prüfungskämpfen. Nie bis zum Kontrollverlust. Im Koop trifft es beide.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { Combat } from '../src/core/Combat.js';
import { TOD_UNRUHE } from '../src/core/kampfWerte.js';
import { UNRUHE_MAX } from '../src/core/Pathways.js';
import { loadContent, seeded } from './helpers.js';

const content = loadContent();

function hero({ seq = 8, pfad = true } = {}) {
  const s = new GameState(content);
  s.map = 'wx_torfstich';
  s.flags.add('kapitel1_done');
  s.flags.add('k2_arrived');
  if (pfad) s.pathway = { id: 'eisen', seq, digestion: 0 };
  s.updateMaxHp();
  s.hp = s.maxHp;
  return s;
}

function verliere(s, id = 'moorleiche') {
  const c = new Combat(s, id);
  c.rng = seeded(3);
  c.outcome = 'lost';
  return c.finish();
}

test('Niederlage: +15 Unruhe auf Normal, Hinweis im Text', () => {
  const s = hero();
  s.unruhe = 10;
  const r = verliere(s);
  assert.equal(TOD_UNRUHE, 15);
  assert.equal(Math.round(s.unruhe), 25);
  assert.match(r.text, /Die Stimmen nutzen deine Ohnmacht: \+15 Unruhe\./);
});

test('Grad wirkt: Schwer ×1,25, Leicht ×0,7', () => {
  const a = hero(); a.unruhe = 0; a.setGrad('schwer'); verliere(a);
  assert.equal(Math.round(a.unruhe), 19);
  const b = hero(); b.unruhe = 0; b.setGrad('leicht'); verliere(b);
  assert.equal(Math.round(b.unruhe), 11);
});

test('Albtraum: keine Unruhe, dafür Spielstand gelöscht (Meldung permatod)', () => {
  const s = hero();
  s.unruhe = 10;
  s.setGrad('albtraum');
  let gemeldet = 0;
  s.on('permatod', () => { gemeldet++; });
  const r = verliere(s);
  assert.equal(Math.round(s.unruhe), 10);
  assert.doesNotMatch(r.text, /Ohnmacht/);
  assert.equal(r.permatod, true);
  assert.equal(gemeldet, 1);
  assert.match(r.text, /Albtraum: Dieser Sturz ist endgültig\. Dein Spielstand ist gelöscht\./);
});

test('Albtraum: Sieg, Flucht, Übung, Testmodus und Festnahme löschen nichts', () => {
  const s = hero();
  s.setGrad('albtraum');
  let gemeldet = 0;
  s.on('permatod', () => { gemeldet++; });
  const c = new Combat(s, 'moorleiche'); c.rng = seeded(3); c.outcome = 'fled';
  assert.ok(!c.finish().permatod);
  const t = hero(); t.setGrad('albtraum'); t.testmodus = true;
  assert.ok(!verliere(t).permatod);
  const ueb = Object.entries(content.encounters).find(([, e]) => e.practice)?.[0];
  if (ueb) assert.ok(!verliere(hero(), ueb).permatod);
  const g = hero(); g.setGrad('albtraum');
  assert.ok(!verliere(g, 'wx_grauspaeher_fight').permatod, 'Grauspäher-Festnahme führt in die Zelle, nicht ins Aus');
  assert.equal(gemeldet, 0);
});

test('Albtraum zu zweit: ein gemeinsamer Text, ein Löschauftrag', () => {
  const s = hero();
  s.setGrad('albtraum');
  s.addP2();
  s.withPlayer(2, () => { s.pathway = { id: 'laterne', seq: 8, digestion: 0 }; s.updateMaxHp(); s.hp = s.maxHp; });
  let gemeldet = 0;
  s.on('permatod', () => { gemeldet++; });
  const c = new Combat(s, 'moorleiche'); c.rng = seeded(3); c.outcome = 'lost';
  const r = c.finish();
  assert.equal(gemeldet, 1);
  assert.match(r.text, c.duo ? /Ihr seid beide gefallen/ : /Dein Spielstand ist gelöscht/);
});

test('Nie bis zum Kontrollverlust', () => {
  const s = hero();
  s.unruhe = 95;
  let verloren = false;
  s.on?.('lostcontrol', () => { verloren = true; });
  verliere(s);
  assert.ok(s.unruhe < UNRUHE_MAX);
  assert.ok(s.unruhe >= 98);
  assert.equal(verloren, false);
});

test('Ohne Pfad: Nerven statt Unruhe', () => {
  const s = hero({ pfad: false });
  s.composure = 60;
  const r = verliere(s);
  assert.equal(Math.round(s.composure), 45);
  assert.equal(s.unruhe ?? 0, 0);
  assert.match(r.text, /Der Sturz zerrt an deinen Nerven: −15 Nerven\./);
});

test('Sieg und Flucht: keine Unruhe', () => {
  const s = hero();
  s.unruhe = 0;
  const c = new Combat(s, 'moorleiche'); c.rng = seeded(3); c.outcome = 'fled'; c.finish();
  assert.equal(Math.round(s.unruhe), 0);
});

test('Koop: beide Spieler bekommen Unruhe, mit Namen im Text', () => {
  const s = hero();
  s.unruhe = 0;
  s.addP2();
  s.withPlayer(2, () => { s.pathway = { id: 'laterne', seq: 8, digestion: 0 }; s.updateMaxHp(); s.hp = s.maxHp; s.unruhe = 5; });
  const c = new Combat(s, 'moorleiche');
  c.rng = seeded(3);
  if (!c.duo) return; // Begegnung ohne Duo-Kampf: nichts zu prüfen
  c.outcome = 'lost';
  const r = c.finish();
  assert.equal(Math.round(s.unruhe), 15);
  assert.equal(Math.round(s.withPlayer(2, () => s.unruhe)), 20);
  assert.match(r.text, /Spieler 1: Die Stimmen/);
  assert.match(r.text, /Spieler 2: Die Stimmen/);
});

test('Wie ein Ehrenmodus: neues Albtraum-Spiel bleibt fest, sonst kein Weg zurück zu Albtraum', async () => {
  const { ALBTRAUM_FEST } = await import('../src/core/Schwierigkeit.js');
  const fest = hero();
  fest.setGrad('albtraum');
  fest.flags.add(ALBTRAUM_FEST);
  assert.deepEqual(fest.gradeImSpiel(), ['albtraum']);
  fest.gradWeiter(1); fest.gradWeiter(-1);
  assert.equal(fest.grad(), 'albtraum');
  const alt = hero(); // Albtraum-Stand von vor der Regel: darf noch weg
  alt.setGrad('albtraum');
  alt.gradWeiter(1);
  assert.notEqual(alt.grad(), 'albtraum');
  for (let i = 0; i < 6; i++) { alt.gradWeiter(1); assert.notEqual(alt.grad(), 'albtraum'); }
  const normal = hero();
  assert.deepEqual(normal.gradeImSpiel(), ['leicht', 'normal', 'schwer']);
});
