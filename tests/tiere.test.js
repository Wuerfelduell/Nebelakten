// Codex DF: Tiergefährten (Rabe, Kater, Hund), Fund, Füttern, Stufen, Kampfeingriff.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { loadContent } from './helpers.js';

const content = loadContent();

test('Tiere: Fundplätze auf Sternwarte, Salzmarkt und Endbahnhof, Fund setzt Besitz und Flag', () => {
  for (const [id, map] of [['tier_rabe', 'sternwarte'], ['tier_kater', 'wx_salzmarkt'], ['tier_hund', 'ds_endbahnhof']]) {
    assert.ok(content.maps[map].interactables.some((i) => i.dialogue === `fund_${id}` && i.tile), `${id}: Fundplatz`);
  }
  const s = new GameState(content);
  const tree = content.dialogues.fund_tier_rabe;
  const ende = Object.values(tree.nodes).find((n) => n.tier_claim);
  s.applyEffects(ende);
  assert.ok(s.flags.has('tier_rabe_gefunden'));
  assert.equal(s.tierAktiv(), 'tier_rabe');
  assert.ok(s.passive('vision_cost') < 1);
  const back = new GameState(content);
  back.load(JSON.parse(JSON.stringify(s.serialize(null))));
  assert.equal(back.tierAktiv(), 'tier_rabe');
});

test('Tiere: Füttern einmal je Spieltag, Stufe steigt, Ungeliebtes wird nicht verbraucht', () => {
  const s = new GameState(content);
  s.tierClaim('tier_kater');
  s.addItem('salzbrot', 5);
  s.tierFuettern('tier_kater', 'salzbrot');
  assert.equal(s.itemCount('salzbrot'), 4);
  s.tierFuettern('tier_kater', 'salzbrot');
  assert.equal(s.itemCount('salzbrot'), 4, 'nur einmal je Tag');
  s.tiere.owned.tier_kater.punkte = 5;
  assert.equal(s.tierStufe('tier_kater'), 2);
});

test('Tiere: Rabe Kessel betäubt nicht mehr von selbst, sondern per Knopf einmal je Kampf (Seb 07.12.2026)', async () => {
  const { Combat } = await import('../src/core/Combat.js');
  const mitRabe = () => {
    const s = new GameState(content);
    s.applyEffects(Object.values(content.dialogues.fund_tier_rabe.nodes).find((n) => n.tier_claim));
    return s;
  };
  const ohne = new GameState(content);
  assert.equal(ohne.rabeBereit(new Combat(ohne, 'fog_hound')), null, 'ohne Rabe: kein Knopf');
  const s = mitRabe();
  const c = new Combat(s, 'fog_hound');
  assert.equal(c.stunned, false, 'kein automatischer Eingriff zu Kampfbeginn');
  assert.deepEqual(s.rabeBereit(c), { ok: true, grund: '' });
  const ap = c.ap;
  assert.ok(s.rabeEinsetzen(c)?.text);
  assert.equal(c.stunned, true, 'Ziel setzt aus');
  assert.equal(c.ap, ap, 'kostet keine Konzentration');
  assert.equal(c.enemyIntent?.()?.kind ?? 'stunned', 'stunned');
  assert.equal(s.rabeBereit(c), null, 'nur einmal je Kampf');
  assert.equal(s.rabeEinsetzen(c), null);
  // Boss ohne Mindest-Sequenz: ebenfalls kein Auto-Eingriff, Knopf steht bereit
  const boss = Object.keys(content.encounters).find((k) => content.encounters[k].boss && !content.encounters[k].min_seq);
  const s2 = mitRabe();
  const b = new Combat(s2, boss);
  assert.equal(b.stunned, false, `${boss}: startet normal`);
  assert.equal(s2.rabeBereit(b)?.ok, true);
});
