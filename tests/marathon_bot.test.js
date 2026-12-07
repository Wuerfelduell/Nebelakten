// Bot für den Kampf-Marathon (tools/sim/marathon.mjs) und Vergleich mit Sebs Log (tools/sim/marathon_vergleich.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { marathonBot } from '../tools/sim/marathon.mjs';
import { marathonLogZeile } from '../src/core/TestMarathon.js';
import { logLesen, vergleichen, markdown, sebLesen } from '../tools/sim/marathon_vergleich.mjs';

test('Bot spielt dieselben Stationen wie das Spiel', () => {
  const r = marathonBot({ pfade: { 1: 'laterne' }, profile: ['normal'], seeds: [1], filter: (e) => e.nr <= 3 || e.id === 'starling_fight' });
  assert.deepEqual(r.map((z) => z.nr).slice(0, 3), [1, 2, 3]);
  for (const z of r) {
    const p = z.profile.normal;
    assert.equal(p.fehler, null, z.id);
    assert.ok(p.beispiel && ['won', 'lost'].includes(p.beispiel.ausgang), z.id);
  }
  assert.equal(r.at(-1).seq, 7, 'Starling auf Seq 7');
});

test('Sebs Log wird gelesen und neben den Bot gestellt', () => {
  const zeilen = [
    marathonLogZeile({ nr: 1, kapitel: 1, name: 'Nebelaal', id: 'nebelaal', seq: 9, ausgang: 'lost', runden: 5, rest: [{ p: 1, hp: 0, max: 61 }] }),
    marathonLogZeile({ nr: 2, kapitel: 1, name: 'Papierkrähe', id: 'papierkraehe', seq: 9, ausgang: 'won', runden: 3, rest: [{ p: 1, hp: 30, max: 60 }], versuch: 2 }),
    marathonLogZeile({ nr: 3, kapitel: 1, name: 'Irrlicht', id: 'irrlicht', seq: 9, ausgang: 'skip' }),
  ].join('\n');
  const seb = logLesen(`Kopfzeile\n\n${zeilen}`);
  assert.equal(seb.length, 3);
  assert.deepEqual([seb[1].ausgang, seb[1].runden, seb[1].restAnteil, seb[1].versuch], ['won', 3, 0.5, 2]);
  const bot = { meta: { profile: ['normal'], pfade: { 1: 'laterne' } }, kaempfe: [
    { nr: 1, id: 'nebelaal', name: 'Nebelaal', seq: 9, profile: { normal: { sieg: 1, runden: 2, rest: 0.9 } } },
    { nr: 2, id: 'papierkraehe', name: 'Papierkrähe', seq: 9, profile: { normal: { sieg: 1, runden: 2.5, rest: 0.6 } } },
  ] };
  const v = vergleichen(seb, bot);
  assert.equal(v.zeilen.length, 2);
  assert.match(v.auffaellig[0].hinweise.join(), /Seb verliert, Bot normal gewinnt 100 %/);
  assert.match(markdown(v, bot.meta), /Siegquote Seb 50 %, Bot normal 100 %/);
});

test('Exportiertes Kampfprotokoll geht auch', () => {
  const d = { art: 'nebelakten-kampfprotokoll', v: 1, kaempfe: [
    { gegner: 'nebelaal', ausgang: 'won', runden: 3, testmodus: true, spieler: { 1: { seq: 9, hpEnde: 30, maxHp: 60 } } },
    { gegner: 'papierkraehe', ausgang: 'lost', runden: 4, testmodus: false, spieler: { 1: { seq: 9, hpEnde: 0, maxHp: 60 } } },
  ] };
  const seb = sebLesen(JSON.stringify(d));
  assert.equal(seb.length, 1);
  assert.deepEqual([seb[0].id, seb[0].ausgang, seb[0].runden, seb[0].restAnteil, seb[0].seq], ['nebelaal', 'won', 3, 0.5, 9]);
});
