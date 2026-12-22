// Seb 22.12.: Nebenaufträge K1–K3, die nach einem Fall- oder Kapitelende nicht mehr abzugeben sind, enden ehrlich
// (Feld `abschluss_ohne_abgabe`, wie Zunders Mutter in #491) statt für immer offen im Notizbuch zu stehen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { questZusammenfassung } from '../src/core/QuestBuch.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const neu = (quest, ...flags) => { const s = new GameState(content); s.applyEffects({ start_quests: [quest], sets_flags: flags }); return s; };
const ausgang = (s, id) => questZusammenfassung(s, id).ende;

test('Pells Maske: nach der falschen Anklage endet der Auftrag, sobald der Maskenspieler gestellt ist', () => {
  const a = neu('masked_thief', 'pell_arrested');
  assert.equal(a.quests.masked_thief, 'active', 'den Maskenspieler kann man auch ohne Pell noch stellen');
  a.applyEffects({ sets_flags: ['crabb_caught'] });
  assert.equal(a.quests.masked_thief, 'done');
  assert.match(ausgang(a, 'masked_thief')?.text ?? '', /sitzt im Revier, weil du ihn angeklagt hast/);
  const b = neu('masked_thief', 'crabb_caught');
  assert.equal(b.quests.masked_thief, 'active', 'ohne Anklage bleibt die Rückgabe bei Pell offen');
});

test('Kits Ladung: im Flucht-Ende ohne Salz offen geblieben, ohne Lohn; andere Enden behalten die Abgabe', () => {
  const a = neu('k2_s_kit');
  const geld = a.money;
  a.applyEffects({ sets_flags: ['kapitel2_done', 'k2_end_meer'] });
  assert.equal(a.quests.k2_s_kit, 'failed');
  assert.equal(a.money, geld, 'kein Lohn für nicht gebrachte Kristalle');
  assert.equal(ausgang(a, 'k2_s_kit')?.title, 'Ohne Ladung');
  for (const ende of ['k2_end_rein', 'k2_end_moor', 'k2_end_lichtmeister']) assert.equal(neu('k2_s_kit', 'kapitel2_done', ende).quests.k2_s_kit, 'active', ende);
});

test('Miras Lied: nach dem Kapitelende ist Mira fort, mit Gabel erledigt, ohne Gabel offen geblieben', () => {
  const mit = neu('k2_s_vey', 'k2_stimmgabel', 'kapitel2_done', 'k2_end_moor');
  assert.equal(mit.quests.k2_s_vey, 'done');
  assert.equal(mit.flags.has('k2_s_vey_done'), false, 'Mira hat die Gabel nicht bekommen');
  assert.equal(ausgang(mit, 'k2_s_vey')?.title, 'Ein Ton ohne Lied');
  const ohne = neu('k2_s_vey', 'kapitel2_done', 'k2_end_rein');
  assert.equal(ohne.quests.k2_s_vey, 'failed');
  assert.equal(ausgang(ohne, 'k2_s_vey')?.title, 'Kein Lied mehr');
  assert.equal(neu('k2_s_vey', 'k2_stimmgabel').quests.k2_s_vey, 'active', 'vor dem Ende geht die Gabel noch zu Mira');
});

test('Ratsbuch: gefunden, aber nicht vorgelegt, ist ehrlich erledigt; nicht gefunden verfällt wie bisher', () => {
  const a = neu('k2_s_marlowe', 'won_buergermeister', 'k2_ratsbuch_found', 'kapitel2_done', 'k2_end_lichtmeister');
  assert.equal(a.quests.k2_s_marlowe, 'done');
  assert.equal(a.flags.has('k2_ratsbuch'), false);
  assert.equal(ausgang(a, 'k2_s_marlowe')?.title, 'Gefunden, nie vorgelegt');
  const b = neu('k2_s_marlowe', 'kapitel2_done', 'k2_end_rein');
  assert.equal(b.quests.k2_s_marlowe, 'failed');
  assert.equal(ausgang(b, 'k2_s_marlowe'), null);
});

test('Zunders Liste: im Lichtmeister-Ende schließt sie, wenn alle drei Umschläge angekommen sind', () => {
  const a = neu('k2n_zunders_liste', 'k2_end_lichtmeister', 'kapitel2_done', 'k2n_liste_hesper', 'k2n_liste_druce');
  assert.equal(a.quests.k2n_zunders_liste, 'active', 'der dritte Umschlag fehlt noch');
  a.applyEffects({ sets_flags: ['k2n_liste_pedell'] });
  assert.equal(a.quests.k2n_zunders_liste, 'done');
  assert.match(ausgang(a, 'k2n_zunders_liste')?.text ?? '', /Den Ofen im Kahn richtet niemand mehr ein/);
  const b = neu('k2n_zunders_liste', 'k2_end_rein', 'k2n_liste_hesper', 'k2n_liste_druce', 'k2n_liste_pedell');
  assert.equal(b.quests.k2n_zunders_liste, 'active', 'sonst richtet Zunder den Ofen selbst ein');
});

test('Kulte: die Ketten durch drei Städte starten erst, wenn die Rückreise offen ist (Heimkehr)', () => {
  const k3 = new GameState(content);
  k3.applyEffects({ sets_flags: ['k2_arrived', 'k3_arrived', 'sk_freigegeben'] });
  assert.equal(k3.heimkehr(), false);
  const starts = [];
  for (const [did, d] of Object.entries(content.dialogues)) for (const [k, n] of Object.entries(d.nodes)) {
    for (const ch of n.choices ?? []) {
      const ziel = typeof ch.next === 'string' ? d.nodes[ch.next] : null;
      if ((ziel?.start_quests ?? []).some((q) => /^sk_.*_kette$/.test(q))) starts.push({ wo: `${did}.${k}`, ch });
    }
  }
  assert.ok(starts.length >= 13, `${starts.length} Startwege`);
  for (const { wo, ch } of starts) assert.equal(k3.meets(ch), false, `${wo} startet die Kette schon in Kapitel 3`);
  const heim = new GameState(content);
  heim.applyEffects({ sets_flags: ['k2_arrived', 'k3_arrived', 'k4_arrived', 'sk_freigegeben'] });
  heim.pathway = { ...(heim.pathway ?? {}), id: 'echo', seq: 3 };
  assert.equal(heim.heimkehr(), true);
  for (const { wo, ch } of starts) assert.equal(heim.meets({ ...ch, hide_if_quests: undefined }), true, wo);
});

// Wächter: Verschwindet jede Abgabestelle eines Nebenauftrags mit einem Fall- oder Kapitelausgang, muss der Auftrag
// dafür einen Ausgang haben (verfaellt_mit oder abschluss_ohne_abgabe). Eigene Erledigt-Flags zählen nicht.
const AUSGANG = /^(k2_end_|kapitel[123]_done$|.*_arrested$|.*_suspended$|.*_fled$|briefed_09$|k2_zunder_gone$)/;
test('Wächter: keine K1–K3-Abgabe verschwindet mit einem Ausgang, ohne dass der Auftrag endet', () => {
  const wirte = {};
  for (const [mid, m] of Object.entries(content.maps)) {
    if (!['kettlegate', 'wexmoor', 'dunscar', undefined].includes(m.city)) continue;
    for (const n of [...(m.npcs ?? []), ...(m.interactables ?? [])]) {
      const d = n.dialogue ?? content.npcs?.[n.id]?.dialogue;
      if (d) (wirte[d] ??= []).push(new Set((n.visible_if?.hide_if_flags ?? []).filter((f) => AUSGANG.test(f))));
    }
  }
  const fehlt = [];
  for (const [id, q] of Object.entries(content.quests)) {
    if (q.kind === 'main' || q.verfaellt_mit || q.abschluss_ohne_abgabe) continue;
    const orte = [];
    for (const [did, d] of Object.entries(content.dialogues)) for (const n of Object.values(d.nodes)) if ((n.complete_quests ?? []).includes(id)) orte.push(...(wirte[did] ?? [new Set()]));
    if (!orte.length) continue;
    // ein Ausgang, der alle Abgabestellen zugleich verschwinden lässt
    const gemeinsam = [...orte[0]].filter((f) => orte.every((o) => o.has(f)));
    if (gemeinsam.length) fehlt.push(`${id}: ${gemeinsam.join(', ')}`);
  }
  assert.deepEqual(fehlt, [], fehlt.join('\n'));
});
