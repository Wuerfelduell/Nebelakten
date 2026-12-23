// Neulings-Durchlauf „Der letzte Zug nach Dunscar“ bis zu allen vier Enden (23.12.): Stellen, an denen Pfeil oder Text nicht passten.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { questTarget } from '../src/core/Guide.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const EN = Object.assign({}, ...readdirSync(new URL('../src/i18n/en/', import.meta.url)).filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(readFileSync(new URL(`../src/i18n/en/${f}`, import.meta.url), 'utf8'))));
const NOTIZBUCH = 'Im Notizbuch zwei Informationen verknüpfen';

/** Nachtzug bis Akt n: frühere Akte erledigt, Akt n läuft, in Dunscar. */
function bisAkt(n) {
  const s = new GameState(content);
  ['k3_arrived', 'k3z_aktiv'].forEach((f) => s.flags.add(f));
  for (let i = 1; i < n; i++) { s.quests[`k3z_akt${i}`] = 'done'; s.flags.add(`k3z_akt${i}_done`); }
  s.quests[`k3z_akt${n}`] = 'active';
  s.map = 'ds_speisewagen';
  return s;
}
const fundeZu = (ded) => Object.entries(content.clues).filter(([, c]) => ded.pairs.flat().includes(c.fact)).map(([id]) => id);

test('Jede Nachtzug-Station: Sind alle Funde da und fehlt nur der Schluss, zeigt der Pfeil aufs Notizbuch statt „· hier“', () => {
  let geprueft = 0;
  for (let n = 1; n <= 5; n++) {
    const q = content.quests[`k3z_akt${n}`];
    q.steps.forEach((step, i) => {
      const id = step.target?.id ?? '';
      const m = id.match(/^k3a_(\d\d)_station$/);
      if (!m) return;
      const s = bisAkt(n);
      for (const frueher of q.steps.slice(0, i)) for (const f of frueher.done.requires_flags ?? []) s.flags.add(f);
      // Verhöre (Nellie, Esther …) gelten als geführt, damit alle Funde der Station offen liegen
      for (const f of Object.keys(content.dialogues[`k3a_${m[1]}_dialog`]?.nodes ?? {}).length ? ['k3a_nellie_gestellt', 'k3a_esther_gestellt', 'k3a_24_passage'] : []) s.flags.add(f);
      const ded = content.deductions.find((d) => d.id === `k3a_${m[1]}_d`);
      fundeZu(ded).forEach((c) => s.addClue(c));
      const t = questTarget(s, `k3z_akt${n}`);
      assert.equal(t?.notebook, NOTIZBUCH, `${step.text}: ${JSON.stringify(t)}`);
      s.addConclusion(ded.id);
      assert.equal(questTarget(s, `k3z_akt${n}`).id, id, `${step.text}: nach dem Schluss zurück zur Station`);
      geprueft++;
    });
  }
  assert.ok(geprueft >= 18, `nur ${geprueft} Stationen geprüft`);
});

test('Lohnbüro: Fehlt nur noch die Lagerabschrift, führt der Pfeil in den Schwellenring', () => {
  const s = bisAkt(4);
  ['k3a_41_c1', 'k3a_41_c2'].forEach((c) => s.addClue(c));
  s.flags.add('k3a_esther_gestellt');
  s.map = 'ds_lohnbuero';
  const t = questTarget(s, 'k3z_akt4');
  assert.equal(t.id, 'k3a_lagerabschrift');
  assert.equal(t.map, 'ds_schwellenring');
  assert.match(t.because, /Der unterzeichnete Verschluss braucht erst/);
  // Liegt die Abschrift vor, ist der Schluss möglich
  s.addClue('k3a_41_c3');
  assert.equal(questTarget(s, 'k3z_akt4').notebook, NOTIZBUCH);
});

test('Pfiff nach „Die Schicht ist vollzählig“: kühle Begrüßung statt frischem Tee, mit Englisch', () => {
  const node = content.dialogues.k3a_pfiff.nodes[content.dialogues.k3a_pfiff.start];
  const s = new GameState(content);
  s.flags.add('dsv_k3_pfiff');
  s.flags.add('k3a_end_vollzaehlig');
  const t = s.nodeText(node);
  assert.match(t, /Befehle nimmt dieser Wagen keine an/);
  assert.ok(EN[t], 'EN fehlt');
  s.flags.delete('k3a_end_vollzaehlig');
  s.flags.add('k3a_end_feierabend');
  assert.doesNotMatch(s.nodeText(node), /Befehle nimmt/);
});

test('Urteil: ohne Zustimmung erklärt die Gegenstimme, was fehlt; der Text zählt keine Folgen, die nicht da sind', () => {
  const tree = Object.values(content.dialogues).find((d) => d.nodes?.k3a_urteil_start);
  const node = tree.nodes.k3a_urteil_start;
  assert.doesNotMatch(node.text, /vier Folgen/);
  const s = bisAkt(5);
  ['k3a_lebende_draussen', 'k3z_akt4_done'].forEach((f) => s.flags.add(f));
  ['k3a_43_d', 'k3a_52_d', 'k3a_44_d'].forEach((d) => s.addConclusion(d));
  const sicht = () => node.choices.filter((c) => s.meets(c)).map((c) => c.next);
  assert.ok(sicht().includes('k3a_urteil_gegenstimme_fehlt'));
  assert.ok(!sicht().includes('k3a_urteil_gegenstimme'));
  s.flags.add('k3a_anker_einwilligung');
  assert.ok(sicht().includes('k3a_urteil_gegenstimme'));
  assert.ok(!sicht().includes('k3a_urteil_gegenstimme_fehlt'));
  for (const t of [node.text, tree.nodes.k3a_urteil_gegenstimme_fehlt.text, ...node.choices.map((c) => c.text)]) assert.ok(EN[t], `EN fehlt: ${t}`);
});
