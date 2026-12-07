// Balance-Sim spätes Spiel (2026-11-29, tools/sim/spaet.mjs): Grundschaden-Pfade wachsen ab Seq 4 mit der Waffe,
// Koop-Aufschlag ab Kapitel 4 gedeckelt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { Combat } from '../src/core/Combat.js';
import { HG_WAFFENWERT } from '../src/data/halbgottFertigkeiten.js';
import { SPAET_DUO_HP_MAX } from '../src/data/gegnerlebenSpaet.js';
import { loadContent } from './helpers.js';

const content = loadContent();
function held(pid, seq, waffe) {
  const s = new GameState(content);
  if (waffe) { s.addItem(waffe); s.equip(waffe); }
  s.pathway = { id: pid, seq, digestion: 60 }; s.updateMaxHp(); s.hp = s.maxHp;
  return s;
}

test('Ab Seq 4 wächst Grundschaden außerhalb der Gestalt mit der Waffe (wie Waffenfertigkeiten), Präzision bleibt', () => {
  const s = held('echo', 3, 'cwz_quittungsdegen');
  const roh = content.pathways.echo.seqs[3].skill;
  const sk = s.pathwaySkills()[roh.id];
  assert.equal(sk.flat, Math.round(roh.hg.flat * s.weaponStats().atk / HG_WAFFENWERT));
  assert.ok(sk.flat > roh.flat * 5);
  assert.equal(!!sk.precise, !!roh.hg.precise);
  // ohne Waffe bleibt es beim Grundwert, in der Gestalt gilt der Gestaltwert
  assert.equal(held('echo', 3).pathwaySkills()[roh.id].flat, roh.flat);
  s.pathway.form = true;
  assert.equal(s.pathwaySkills()[roh.id].flat, roh.hg.flat);
  // Laterne bleibt ausgenommen (heiliger Grundschaden doppelt gegen Okkultes), Seq 5 ebenso
  const lat = content.pathways.laterne.seqs[3].skill;
  assert.equal(held('laterne', 3, 'cwz_quittungsdegen').pathwaySkills()[lat.id].flat, lat.flat);
  const s5skill = content.pathways.echo.seqs[5].skill;
  // Seq 5 wächst nicht mit der Waffe, nur mit der Meisterschaft (Seb 07.12.: ältere Fertigkeiten werden stärker)
  const alt = held('echo', 3, 'cwz_quittungsdegen').pathwaySkills()[s5skill.id];
  assert.ok(alt.meister > 1);
  assert.equal(alt.flat, Math.round(s5skill.flat * alt.meister));
});

test('Ab Kapitel 4 ist der Koop-Aufschlag gedeckelt; Story-Bosse mit festem Wert bleiben', () => {
  const duo = (id) => { const s = held('eisen', 3, 'cwz_quittungsdegen'); s.addP2(); s.withPlayer(2, () => { s.addItem('cwz_quittungsdegen'); s.equip('cwz_quittungsdegen'); s.pathway = { id: 'eisen', seq: 3, digestion: 60 }; s.updateMaxHp(); }); return new Combat(s, id).duoHpMult; };
  assert.equal(duo('vg_cw_boss_bleisammler'), SPAET_DUO_HP_MAX);
  assert.equal(duo('vg_bh_glasmotte'), SPAET_DUO_HP_MAX);
  assert.equal(duo('vme_salzkruste'), 1.6);
  assert.ok(duo('ds_rangier_rost' in content.encounters ? 'ds_rangier_rost' : Object.keys(content.encounters).find((k) => content.encounters[k].chapter === 3 && !content.encounters[k].duo_hp_mult && !content.encounters[k].practice)) > SPAET_DUO_HP_MAX, 'Dunscar bleibt unverändert');
});

