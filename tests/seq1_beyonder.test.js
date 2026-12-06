// Engel an der Schwelle in Briarholt (Seb 2026-11-26, umgestellt 2026-12-02): je Pfad einer. Erzählt Sequenz 2 (es gibt keine
// weiteren Seq-1-Pfadgänger), Kampfdaten wie zuvor: Zwei Engel (Seq 2) im Koop gewinnen nicht.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { SEQ1_BEYONDER, SEQ1_TEXTE, SEQ1_STUFE, charId, seq1Namen } from '../src/data/seq1Beyonder.js';
import { seq1Woerterbuch } from '../tools/i18n-seq1-beyonder.mjs';
import { duo, play } from '../tools/sim/zugwaechter.mjs';
import { loadContent, EXPERT } from './helpers.js';

const content = loadContent();
const PIDS = Object.keys(content.pathways);

test('zehn Engel an der Schwelle, je Pfad einer, in Briarholt (kalt und warm), ansprechbar und herausforderbar', () => {
  assert.deepEqual(Object.keys(SEQ1_BEYONDER).sort(), [...PIDS].sort());
  for (const pid of PIDS) {
    const id = `s1b_${pid}`;
    const e = content.encounters[id];
    assert.equal(e.min_seq, 1, `${id}: höheres Wesen`);
    assert.equal(e.tier_seq, 1);
    assert.ok(e.attacks.some((a) => a.pfad), `${id}: Pfad-Fertigkeiten`);
    assert.ok(e.spaet_leben, `${id}: keine Spätleben-Skalierung`);
    for (const mid of [SEQ1_BEYONDER[pid].map, `${SEQ1_BEYONDER[pid].map}__warm`]) {
      const m = content.maps[mid];
      assert.equal(m.city, 'briarholt');
      assert.ok(m.npcs.some((n) => n.id === id), `${id} steht in ${mid}`);
    }
    const d = content.dialogues[content.npcs[id].dialogue];
    const kampf = d.nodes[d.nodes.hub.choices.find((c) => c.next === 'kampf').next];
    assert.equal(kampf.combat, id);
    assert.deepEqual(content.loot[id].drops, [{ item: charId(pid), chance: 1 }]);
  }
});

test('Charakteristik: Platzhalter, wird nirgends verbraucht', () => {
  const ids = new Set(PIDS.map(charId));
  for (const id of ids) assert.ok(content.items[id]?.charakteristik);
  const txt = JSON.stringify({ items: Object.fromEntries(Object.entries(content.items).filter(([k]) => !ids.has(k))), quests: content.quests, market: content.market });
  for (const id of ids) assert.ok(!txt.includes(id), `${id} wird irgendwo gebraucht`);
  const s = new GameState(content);
  s.addItem(charId('eisen'));
  assert.equal(s.itemCount(charId('eisen')), 1);
});

test('Englisch: Wörterbuch vollständig (node tools/i18n-seq1-beyonder.mjs)', () => {
  const json = JSON.parse(readFileSync(new URL('../src/i18n/en/seq1_beyonder.json', import.meta.url), 'utf8'));
  assert.deepEqual(json, seq1Woerterbuch(content));
});

test('zwei Engel (Seq 2) im Koop schaffen ihn nicht, zwei Seq-1 schon', () => {
  for (const [a, b] of [['laterne', 'laterne'], ['eisen', 'schluessel']]) {
    assert.ok(play(duo(a, 2, b, 2, 100), 's1b_eisen', 1, EXPERT).left > 0, `Seq 2 ${a}+${b}`);
  }
  assert.ok(play(duo('laterne', 1, 'laterne', 1, 100), 's1b_eisen', 1, EXPERT).left <= 0, 'Seq 1 laterne+laterne');
});

test('Seb 2026-12-02: keine weiteren Seq-1-Pfadgänger, die zehn sind erzählt Engel (Sequenz 2)', () => {
  assert.equal(SEQ1_STUFE, 2);
  const texte = [...Object.values(SEQ1_TEXTE).flat(2), ...Object.values(SEQ1_BEYONDER).flatMap((b) => [b.gruss, b.gruss_en])];
  for (const pid of PIDS) {
    const n = seq1Namen(content, pid);
    const titel2 = content.pathways[pid].seqs[2].name;
    const titel1 = content.pathways[pid].seqs[1].name;
    assert.ok(content.npcs[`s1b_${pid}`].name.endsWith(titel2), `${pid}: Name trägt den Engelstitel`);
    assert.ok(content.npcs[`s1b_${pid}`].role.includes(`Sequenz 2: ${titel2}`), `${pid}: Rolle nennt Sequenz 2`);
    assert.equal(content.items[charId(pid)].seq, 2);
    for (const s of [...n.name, ...n.role, ...n.item]) assert.ok(!s.includes(titel1) && !/Seq(uenz|uence)? ?1\b/.test(s), `${pid}: ${s}`);
    texte.push(content.encounters[`s1b_${pid}`].intro, content.encounters[`s1b_${pid}`].win_text);
  }
  for (const s of texte) assert.ok(!/Sequenz 1|Sequence 1|ersten Sequenz|first Sequence|First Sequence|Sequenz 0|Sequence 0|Thron|throne/.test(s), s);
  // Starke Wesen bleiben sie trotzdem: Die Schranke und die Leben sind nicht angefasst
  assert.equal(content.encounters.s1b_eisen.min_seq, 1);
  assert.equal(content.encounters.s1b_eisen.hp, 22000);
});
