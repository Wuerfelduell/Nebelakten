// Zweite Codex-Runde OD (K4+K5) und OE (K6+K7), 16.12.: Wegweiser über Gesprächstore, Küstenbahn-Pfeil, Thron-Vorrang,
// Hanna nennt den Preis, Bremser nur nach dem Schaffner, Prüfstein-Restzeit, Abspann/Nell bei Altständen, englische Probentexte.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { questTarget, nextHop } from '../src/core/Guide.js';
import { lookup, setDict } from '../src/core/I18n.js';
import { loadContent } from './helpers.js';

const c = loadContent();
const neu = (flags = [], map) => { const s = new GameState(c); for (const f of flags) s.flags.add(f); if (map) s.map = map; return s; };
const dir = new URL('../src/i18n/en/', import.meta.url);
const dict = Object.assign({}, ...readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8'))));

test('OE NS4: der Küstenbahn-Schritt zeigt auf die sichtbare Station, nicht auf Frost', () => {
  for (const e of ['wahl', 'winter', 'verwahrt', 'schmerzlos']) {
    const s = neu(['kapitel5_done', `bha_end_${e}`, 'kapitel6_done', 'k7_vera_fallbuch', 'k4_arrived', 'k5_arrived'], 'bh_buegelraum');
    s.quests.k7_kuestenbahn = 'active';
    const t = questTarget(s, 'k7_kuestenbahn');
    assert.equal(t.id, `k6_anreise_${e}_station`, e);
    assert.equal(t.name, 'Küstenbahn');
  }
});

test('OE NS6/OD NS1: fehlt nur die Nachfrage, zeigt der Pfeil auf die Figur, die sie beantwortet', () => {
  const s = neu(['kapitel5_done', 'kapitel6_done', 'k6_arrived', 'k6_akt1_done', 'k6_akt2_done', 'k6_akt3_done', 'gezeit_ebbe'], 'vm_leuchtbank');
  for (const id of ['k6_41_c1', 'k6_41_c2', 'k6_41_c3']) s.clues.push?.(id) ?? s.clues.add(id);
  s.conclusions.push?.('k6_41_d') ?? s.conclusions.add('k6_41_d');
  s.quests.k6_akt4 = 'active';
  assert.equal(questTarget(s, 'k6_akt4').id, 'vmn_osric_dale');
});

test('OE NS11: nach Starlings Tod hat der Thron Vorrang vor Heiligen und Heimkehr', () => {
  const steps = c.quests.k6_aufstieg2.steps;
  const s = neu(['auf_zug2_gesehen', 'k6_oben', 'won_hs2_starling', 'k4_arrived', ...c.quests.k6_aufstieg2.steps[1].done.requires_n_flags.of]);
  s.pathway = { id: 'laterne', seq: 3, digestion: 0 };
  s.flags.add(`${steps[3].done.requires_alle_flag}_p1`);
  s.quests.k6_aufstieg2 = 'active';
  const t = questTarget(s, 'k6_aufstieg2');
  assert.ok(['hs2_thron'].includes(t?.id) || /Thron/.test(t?.step ?? ''), JSON.stringify(t));
});

test('OE NS1: Hanna nennt den Preis vorher und nimmt nach fünf Bürgen kein Geld mehr', () => {
  const d = c.dialogues[c.npcs.cwn_e_griffmacherin.dialogue];
  assert.ok(d.nodes.k6_buerge_preis.choices.some((x) => /2\.500 Schilling/.test(x.text) && x.next === 'k6_buerge'));
  const wahl = Object.values(d.nodes).flatMap((n) => n.choices ?? []).find((x) => x.text === 'Würdest du für mich bürgen?');
  assert.equal(wahl.next[0].node, 'k6_buerge_genug');
  assert.equal(wahl.next[1].node, 'k6_buerge_preis');
});

test('OE S1: Silas’ endgültige Absage schließt seinen Bürgenweg', () => {
  const d = c.dialogues[c.npcs.cwn_aufzugswaerter.dialogue];
  assert.deepEqual(d.nodes.k6_buerge_zu.sets_flags, ['k6_buerge_cwn_aufzugswaerter_abgelehnt']);
  const wahl = Object.values(d.nodes).flatMap((n) => n.choices ?? []).find((x) => x.text === 'Würdest du für mich bürgen?');
  assert.deepEqual(wahl.next[0].hide_if_flags, ['k6_buerge_cwn_aufzugswaerter_abgelehnt']);
});

test('OE NS2: die Bremser rächen den Schaffner nur, wenn er besiegt wurde', () => {
  const enc = c.encounters.hkr_dunscar_boss;
  assert.doesNotMatch(enc.intro, /besiegt/);
  assert.deepEqual(enc.intro_varianten[0].requires_flags, ['won_auf_schaffner']);
});

test('OE NS10: „Schlafen“ im Drei-Tage-Gespräch ist echter Schlaf', () => {
  for (const n of [1, 2, 3]) assert.equal(c.dialogues.k6_tage.nodes[`k6_tag${n}_ende`].schlaf, true);
});

test('OE NS9: nach dem Registersieg kein friedliches Vorlesen mehr', () => {
  const ch = c.dialogues.k6_harrow.nodes.k6_harrow_zwischen.choices.find((x) => x.next === 'k6_harrow_vorlesen');
  assert.ok(ch.hide_if_flags.includes('won_pegelherrin_register'));
});

test('OE NS5/S4/S9: Altstände: Ende aus der Zeitung, Nells Antwort folgt der Lesung, Abspann-Besetzung festgehalten', () => {
  const s = neu();
  const data = s.serialize();
  data.flags = [...data.flags, 'kapitel5_done', 'k6_lesen_ja', 'k6_nell_lehnt_ab'];
  data.papers = ['bha_zeitung_verwahrt'];
  data.endings = { kapitel6: 'k6_ende_koenig' };
  const t = new GameState(c);
  t.load(data);
  assert.ok(t.flags.has('bha_end_verwahrt'));
  assert.ok(t.flags.has('k6_nell_stimmt_zu') && !t.flags.has('k6_nell_lehnt_ab'));
  assert.ok(t.flags.has('abspann_allein'));
});

test('OE S10/NL6: frühere Ladenartikel und Zollsiegel sind verkäufliche Beute ohne Versprechen', () => {
  const s = neu();
  for (const id of ['vmi_zollsiegel', 'vmi_lotsenmarke', 'vmi_pegelglocke', 'vmi_salzlaterne', 'vmi_schlicksohlen', 'vmi_gezeitenkalender']) {
    assert.equal(c.items[id].kind, 'trophy', id);
    assert.ok(s.canDrop(id), id);
  }
});

test('OE NL7: der Schlussklang fällt beim letzten Namen, das Glockenseil verschwindet danach', () => {
  assert.match(c.dialogues.k6_ende?.nodes?.k6_vorlesen_2?.text ?? Object.values(c.dialogues).find((d) => d.nodes?.k6_vorlesen_2)?.nodes.k6_vorlesen_2.text, /einzelner Glockenschlag/);
  const st = c.maps.vm_leuchtbank.interactables.find((i) => i.id === 'k6_szene_glockenseil_station');
  assert.ok(st.visible_if.hide_if_flags.includes('k6_lesen_ohne'));
});

test('OD NL13: fünf Bürgen bei warmem Rohr: der Schaffner nennt die Leitung', () => {
  const z = c.maps.cw_kronenarchiv.interactables.find((i) => i.id === 'auf_cw_zug2');
  const s = neu(['kapitel4_done', ...c.quests.k6_aufstieg2.steps[1].done.requires_n_flags.of]);
  const v = z.texte.find((x) => s.meets(x));
  assert.match(v.text, /noch warm/);
});

test('OD S7: Noel fragt erst beim nächsten Besuch nach Ida', () => {
  const d = c.dialogues[c.npcs.cw_noel_bellcross.dialogue];
  const wo = d.nodes.hub.choices.find((x) => x.text === 'Wo ist Ida?');
  assert.ok(wo.requires_flags.includes('cwa_noel_nachbesuch'));
  assert.ok(c.kartenwechsel.some((r) => r.sets_flags.includes('cwa_noel_nachbesuch')));
});

test('OD L12: der Trostpreis nennt die Restzeit statt „morgen“', () => {
  const s = neu();
  s.playTime = 0;
  assert.match(s.verdauWiederText(), /in etwa \d+ Minuten|einer Minute/);
});

test('OD NL14: ohne Heimkehr nennt der Kontrollverlust Hanne Saum statt Kettlegate', () => {
  const s = neu(['k3_arrived', 'k4_arrived']);
  assert.match(s.reinigenHinweis(), /Hanne Saum/);
  assert.match(neu().reinigenHinweis(), /Dr\. Varga/);
});

test('OD S4: Am Handrad umgeschaltet: das Ziel bleibt im Raum (Zwillingskarte)', () => {
  const s = neu(['k5_arrived', 'kapitel4_done'], 'bh_kaltes_palmhaus');
  const via = nextHop(c, 'bh_kaltes_palmhaus', 'bh_kaltes_palmhaus', { state: s });
  assert.ok(via === null || via?.to === 'bh_kaltes_palmhaus' || via?.via == null);
});

test('OD/OE: neue englische Probentexte und Kosten übersetzen', () => {
  setDict(dict);
  for (const de of ['Die drei Dochte: misslungen. Verloren. Trostpreis: +3 % Verdauung. Wieder versuchen kannst du es in etwa 12 Minuten.',
    'Die Fadenprobe (1/10): bestanden. Alle vier Knoten halten. Das Netz trägt. 1/10 ohne Fehler.',
    'Solo: Spieler 2 kann nicht helfen. Kämpfe zählen nur in Folge, verlieren oder fliehen heißt scheitern. Gescheitert: −17 % Verdauung, +5 Unruhe.']) {
    assert.ok(lookup(de), de);
  }
});
