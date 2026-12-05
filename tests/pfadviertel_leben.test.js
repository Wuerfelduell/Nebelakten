// Pfadviertel beleben (2026-11-28): Gläubige als Passanten, Vorbeter, Weihe der vier erloschenen Zeichen, Requisiten des Pfades.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { PVL, PVL_LOHN, pvlFlag, pvlGemurmelFuer, pvlWoerterbuch } from '../src/data/pfadviertelLeben.js';
import { loadContent } from './helpers.js';

const content = loadContent();

test('jedes Pfadviertel hat Vorbeter, vier Weihestellen auf Boden, Requisiten und Passanten im Gildenhof', () => {
  for (const pid of Object.keys(PVL)) {
    const m = content.maps[`o3_${pid}`];
    assert.ok(m, pid);
    const vb = m.npcs.find((n) => n.id === PVL[pid].vorbeter.id);
    assert.ok(vb, `${pid} Vorbeter`);
    assert.equal(m.rows[vb.tile[1]][vb.tile[0]], '.', `${pid} Vorbeter auf Boden`);
    assert.ok(content.dialogues[vb.id]);
    for (let n = 1; n <= 4; n++) {
      const it = m.interactables.find((i) => i.id === `o3_${pid}_pvl_stelle${n}`);
      assert.ok(it, `${pid} Stelle ${n}`);
      assert.equal(m.rows[it.tile[1]][it.tile[0]], '.', `${pid} Stelle ${n} auf Boden`);
      const zeichen = m.decor.filter((d) => d.kulisse === 'pvl' && d.tile[0] === it.tile[0] && d.tile[1] === it.tile[1]);
      assert.equal(zeichen.length, 2, `${pid} Stelle ${n}: erloschen + geweiht`);
      assert.ok(zeichen.some((d) => d.light?.if), `${pid} Stelle ${n}: Licht nur nach der Weihe`);
    }
    const req = m.decor.filter((d) => d.kulisse === 'pvl' && PVL[pid].requisiten.includes(d.sprite));
    assert.ok(req.length >= 10, `${pid}: ${req.length} Requisiten`);
    assert.equal(m.passanten?.pfadviertel, pid);
    assert.ok(m.passanten.raender.length + m.passanten.tueren.length >= 3, `${pid}: Wegpunkte`);
    const q = content.quests[`pvl_${pid}`];
    assert.equal(q.steps.length, 5);
  }
});

test('Weihe: Bitte annehmen, vier Zeichen weihen, Lohn beim Vorbeter, danach mehr Gläubige', () => {
  const s = new GameState(content);
  const pid = 'eisen';
  const d = content.dialogues[PVL[pid].vorbeter.id];
  const start = () => s.pick(d.start);
  assert.equal(start(), 'bitte');
  s.applyEffects(d.nodes.zusage);
  assert.ok(s.flags.has(pvlFlag(pid, 'start')));
  assert.equal(start(), 'unterwegs');
  const m = content.maps[`o3_${pid}`];
  for (let n = 1; n <= 4; n++) {
    const it = m.interactables.find((i) => i.id === `o3_${pid}_pvl_stelle${n}`);
    assert.ok(s.sichtbar(it));
    s.applyEffects(it.effects);
    assert.ok(!s.sichtbar(it));
  }
  assert.equal(start(), 'lohn');
  const geld = s.money;
  s.applyEffects(d.nodes.lohn);
  assert.ok(s.money - geld >= PVL_LOHN.money);
  assert.equal(start(), 'dank');
  const mehr = m.passanten.mehr.find((x) => s.meets(x.if));
  assert.equal(mehr?.plus, 3);
  assert.ok(pvlGemurmelFuer(s, pid, 'abend').bedingt.some((t) => /leuchten wieder/.test(t)));
});

test('englisches Wörterbuch ist aktuell', () => {
  const en = JSON.parse(readFileSync(new URL('../src/i18n/en/pfadviertel_leben.json', import.meta.url), 'utf8'));
  assert.deepEqual(en, pvlWoerterbuch());
});

test('Vorbeter teilen ihr Laufblatt mit keiner anderen Figur auf einer Karte', async () => {
  const { CHARACTER_SHEETS, SHEETS } = await import('../src/world/assets.js');
  const datei = (id) => SHEETS[CHARACTER_SHEETS['npc_' + id]];
  const aufKarte = new Set(Object.values(content.maps).flatMap((m) => (m.npcs ?? []).map((n) => n.id)));
  for (const g of Object.values(PVL)) {
    const id = g.vorbeter.id;
    assert.ok(datei(id), `${id}: Blatt fehlt`);
    assert.deepEqual([...aufKarte].filter((o) => o !== id && datei(o) === datei(id)), [], id);
    for (const k of g.figuren) assert.ok(CHARACTER_SHEETS[k], k);
  }
});
