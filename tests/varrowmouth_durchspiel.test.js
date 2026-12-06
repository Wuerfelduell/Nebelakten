// Kapitel 7 Varrowmouth vollständig durchgespielt: alle fünf Akte, die drei Tage, beide Enden, allein und zu zweit (tools/vm/durchspiel.mjs)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { loadContent, talk } from './helpers.js';
import { durchspiel, ENDEN } from '../tools/vm/durchspiel.mjs';

const content = loadContent();

for (const ende of ENDEN) for (const koop of [false, true]) {
  test(`Varrowmouth durchgespielt bis ${ende}${koop ? ' (Koop)' : ''}`, () => {
    const r = durchspiel({ ende, koop });
    assert.deepEqual(r.fehler, []);
    assert.deepEqual(r.haengend, []);
    assert.equal(r.erreicht, ende);
    assert.ok(r.kapitel7_done);
    assert.ok(r.epilog >= 10, `Epilog ${r.epilog}`);
    for (const boss of ['wrackmutter', 'leuchtfeuerwaechter', 'pegelherrin', ...(ende === 'k6_ende_koenig' ? ['ismay_koenigin'] : [])]) assert.ok(r.state.flags.has(`won_${boss}`), boss);
  });
}

test('Kampfknoten aus Codex-Dialogen (`encounter`) starten den Kampf', () => {
  for (const [did, d] of Object.entries(content.dialogues)) for (const [nid, n] of Object.entries(d.nodes ?? {})) {
    if (n.encounter) assert.equal(n.combat, n.encounter, `${did}.${nid}`);
  }
  const s = new GameState(content);
  s.applyEffects(content.dialogues.k6_kampf_wrackmutter.nodes.k6_kampf_wrackmutter_kampf);
  assert.equal(s.pendingCombat, 'wrackmutter');
});

test('Varrowmouth: jede Zwischenszene und jede Figur steht auf einer Karte', () => {
  const vm = Object.entries(content.maps).filter(([m]) => m.startsWith('vm_'));
  const stationen = new Set(vm.flatMap(([, M]) => M.interactables.map((i) => i.dialogue)).filter(Boolean));
  for (const id of Object.keys(content.dialogues).filter((d) => d.startsWith('k6_szene_'))) assert.ok(stationen.has(id), id);
  const figuren = new Set(vm.flatMap(([, M]) => M.npcs.map((n) => n.id)));
  for (const id of Object.keys(content.npcs).filter((n) => n.startsWith('vmn_'))) assert.ok(figuren.has(id), id);
});

test('Koop: am Pult wählt ihr, wer die Schlusszeile schreibt, der Epilog folgt der Wahl', () => {
  const s = new GameState(content);
  s.addP2(); s.syncKoop();
  s.applyEffects(content.dialogues.k6_bilanz5.nodes.k6_bilanz5_ja);
  assert.ok(s.flags.has('k6_schliessender_p1'), 'Spieler 1 voreingestellt');
  const station = content.maps.vm_registerkeller.interactables.find((i) => i.id === 'k6_traeger_station');
  s.flags.add('gezeit_ebbe');
  assert.ok(s.meets(station.visible_if));
  talk(s, 'k6_traeger', ['Spieler 2']);
  assert.ok(s.flags.has('k6_schliessender_p2') && !s.flags.has('k6_schliessender_p1'));
  s.flags.add('k6_pegelherrin_geloest');
  const gelesen = new GameState(content);
  gelesen.load(s.serialize());
  assert.ok(gelesen.meets(station.visible_if));
  gelesen.applyEffects(content.dialogues.k6_ende.nodes.k6_vorlesen_4);
  assert.ok(!gelesen.meets(station.visible_if), 'nach dem Vorlesen ist die Leserwahl abgeschlossen');
  assert.ok(!content.dialogues.k6_traeger.nodes.k6_traeger_start.choices.some((ch) => ch.next && gelesen.meets(ch)));

  s.setEnding('k6_ende_schliessen');
  assert.deepEqual(s.epilogue('k6_ende_schliessen').filter((e) => e.id.startsWith('k6_epilog_koop')).map((e) => e.id), ['k6_epilog_koop_p2']);
});
