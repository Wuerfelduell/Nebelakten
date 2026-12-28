// Seb 28.12.: Dunscars Stadtleben folgt dem Stand der Nachtzug-Geschichte (k3w_stufe1–4), nicht der Ankunft.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { GameState, nachtzugStufen } from '../src/core/GameState.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const roh = (p) => fs.readFileSync(new URL(`../src/data/${p}`, import.meta.url), 'utf8');

test('Gerede, Einwohner und Zeitung in Dunscar hängen am Nachtzug-Stand, nicht an den Ankunftsflags', () => {
  for (const p of ['packs/k3_leben/gerede.json', 'packs/k3_leben/zeitung.json', 'packs/k3_leben/einwohner.json', 'packs/k3_nebenquests/gerede.json', 'packs/koop_k3/geplauder.json', 'dunscarOrtskundige.js']) {
    assert.ok(!/k3a_akt[1-4]_done/.test(roh(p)), p);
  }
});

test('Jeder abgeschlossene Nachtzug-Akt setzt seine Stufe, alte Stände bekommen sie nach', () => {
  for (const n of [1, 2, 3, 4]) {
    const node = content.dialogues.k3a_pfiff.nodes[`k3a_abschluss${n}_ja`];
    assert.ok(node.sets_flags.includes(`k3z_akt${n}_done`) && node.sets_flags.includes(`k3w_stufe${n}`), `Akt ${n}`);
  }
  assert.deepEqual(nachtzugStufen(new Set(['k3z_akt1_done', 'k3z_akt2_done', 'k3w_stufe1'])), ['k3w_stufe2']);
});

test('Bei der Ankunft zeigt Dunscar den frühen Stand, der Hüterkampf gegen Gallowmere wartet auf Akt 4 oder das Kapitelende', () => {
  const s = new GameState(content);
  s.applyEffects({ sets_flags: ['k3_arrived', 'k3a_akt1_done', 'k3a_akt2_done', 'k3a_akt3_done', 'k3a_akt4_done'] });
  const huter = (st) => Object.values(content.dialogues).some((d) => Object.values(d.nodes ?? {}).some((n) => (n.choices ?? []).some((c) => c.text === 'Den Hüter herausfordern.' && JSON.stringify(c).includes('gallowmere') && st.meets(c))));
  assert.ok(!huter(s));
  s.flags.add('k3w_stufe4');
  assert.ok(huter(s));
  const t = new GameState(content);
  t.applyEffects({ sets_flags: ['k3_arrived', 'kapitel3_done'] });
  assert.ok(huter(t));
});
