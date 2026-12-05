// Story-Einstieg „Fall statt Training“ (core/Einstieg.js, Seb 2026-11-30): `npm test`
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { trainingNode, trainingVorKampf, trainingAmAusgang, TRAINING_ENC, TRAINING_NEIN_FLAG } from '../src/core/Lehrstunde.js';
import { einstiegAusUrl, einstiegWahl, einstiegVariante, einstiegSetzen, einstiegDialog, einstiegMessen, meldungenDrosseln, EINSTIEG_KEY } from '../src/core/Einstieg.js';
import { faelligerTipp, TIPPS } from '../src/core/Einstiegstipps.js';
import { ptmPaket } from '../src/core/PlaytestModus.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const en = Object.assign({}, ...readdirSync(new URL('../src/i18n/en/', import.meta.url)).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(new URL(`../src/i18n/en/${f}`, import.meta.url), 'utf8'))));

const speicher = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
function neu(variante = 'fall') {
  const s = new GameState(content);
  s.reset();
  einstiegSetzen(s, variante);
  return s;
}

test('Einstieg: Link-Schalter merkt die Wahl, Standard ist der Fall, „wechsel“ wechselt je neuem Spiel', () => {
  const st = speicher();
  assert.equal(einstiegWahl(st), 'fall');
  assert.equal(einstiegAusUrl('?einstieg=training', st), 'training');
  assert.equal(st.getItem(EINSTIEG_KEY), 'training');
  assert.equal(einstiegWahl(st), 'training');
  assert.equal(einstiegAusUrl('?playtest=1', st), null);
  assert.equal(einstiegAusUrl('?einstieg=wechsel', st), 'wechsel');
  const folge = [1, 2, 3, 4].map(() => einstiegVariante('wechsel', st));
  assert.deepEqual(folge, ['fall', 'training', 'fall', 'training']);
  assert.equal(einstiegVariante('fall', st), 'fall');
});

test('Einstieg Fall: Marlowe empfängt dich sofort, Holt kommt erst bei Gefahr', () => {
  const s = neu('fall');
  s.map = 'revier';
  assert.equal(s.quests.arrival, 'active');
  assert.deepEqual(einstiegDialog(s), { npc: 'marlowe', dialogue: 'marlowe', node: 'brief_01' });
  s.applyEffects(content.dialogues.marlowe.nodes.brief_01);
  assert.equal(einstiegDialog(s), null, 'nach dem Auftrag kein Pflichtgespräch');
  assert.equal(trainingNode(s), null);
  // Seb 2026-12-04: Pimms Aktenfresser im Archiv darf man vor Holt machen; andere echte Kämpfe fängt Holt weiter ab
  assert.equal(trainingVorKampf(s, 'archive_rats'), false);
  assert.ok(trainingVorKampf(s, 'fog_hound'));
  assert.deepEqual(einstiegDialog(s, { kampf: true }), { npc: 'holt', dialogue: 'holt', node: 'training_vorher' });
  assert.ok(content.dialogues.holt.nodes.training_vorher, 'Knoten training_vorher fehlt');
  // Greta warnt vor dem Ding im Nebel: jetzt droht Gefahr
  s.startQuest('fog_hound');
  assert.equal(trainingNode(s), 'training_gefahr');
  s.flags.add('training_done');
  assert.equal(trainingNode(s), 'training_nach_fall');
  s.flags.add('training_nach');
  assert.equal(einstiegDialog(s), null);
  const h = content.dialogues.holt.nodes;
  assert.equal(h.training_gefahr.choices[0].next, 'training_go_fall');
  assert.equal(h.training_go_fall.combat, TRAINING_ENC);
  assert.ok(h.training_nach_fall.sets_flags.includes('training_nach'));
});

test('Einstieg Fall: „Kein Unfall“ oder Fall 1 gelöst lösen Holts Training ebenso aus, ein echter Kampf vorher auch', () => {
  const a = neu('fall');
  a.flags.add('briefed_01');
  a.conclusions.push('unnatural_cold');
  assert.equal(trainingNode(a), 'training_gefahr');
  const b = neu('fall');
  b.flags.add('briefed_01');
  b.flags.add('case_01_closed');
  assert.equal(trainingNode(b), 'training_gefahr');
  const c = neu('fall');
  assert.equal(trainingVorKampf(c, 'fog_hound'), true);
  assert.equal(trainingVorKampf(c, TRAINING_ENC), false);
  assert.equal(trainingVorKampf(c, 'sparring'), !!content.encounters.sparring && !content.encounters.sparring.practice);
  c.flags.add('training_done');
  assert.equal(trainingVorKampf(c, 'fog_hound'), false);
  assert.equal(trainingVorKampf(neu('training'), 'fog_hound'), false, 'alter Einstieg: nichts abfangen');
});

test('Einstieg Training: der alte Ablauf bleibt unverändert', () => {
  const s = neu('training');
  s.map = 'revier';
  assert.equal(trainingNode(s), 'training_start');
  assert.equal(einstiegDialog(s).node, 'training_start');
  assert.equal(meldungenDrosseln(s), false);
  assert.equal(s.pick(content.dialogues.greta.start), 'start', 'Greta wie bisher');
});

test('Einstieg Fall: Greta erzählt beim ersten Gespräch von sich aus vom Wiegenlied', () => {
  const s = neu('fall');
  s.flags.add('briefed_01');
  assert.equal(s.pick(content.dialogues.greta.start), 'erzaehlt');
  s.applyEffects(content.dialogues.greta.nodes.erzaehlt);
  assert.ok(s.hasClue('testimony_humming'));
  assert.equal(s.pick(content.dialogues.greta.start), 'start');
});

test('Einstieg Fall: Meldungen gedrosselt bis zum Bericht, Geistsicht-Tipp an der Laterne', () => {
  const s = neu('fall');
  assert.equal(meldungenDrosseln(s), true);
  s.flags.add('briefed_01');
  s.flags.add('tipp_hinweis');
  s.clues.push('frosted_lamp');
  assert.equal(faelligerTipp(s, {})?.id, 'geistsicht');
  s.flags.add('training_done'); s.flags.add('training_nach'); // schnell verknüpft: Holt kam vor der Karte
  assert.equal(faelligerTipp(s, {})?.id, 'geistsicht', 'Geistsicht-Tipp auch nach dem Training');
  s.spiritVision = true;
  assert.notEqual(faelligerTipp(s, {})?.id, 'geistsicht', 'Geistsicht schon an: kein Tipp nötig');
  s.spiritVision = false;
  s.flags.add('reported_01');
  assert.equal(meldungenDrosseln(s), false);
  const t = neu('training');
  t.flags.add('tipp_hinweis');
  t.clues.push('frosted_lamp');
  assert.notEqual(faelligerTipp(t, {})?.id, 'geistsicht');
});

test('Einstieg: Messpunkte landen im Spielstand und im Playtest-Paket (Fall 2 freiwillig begonnen?)', () => {
  const s = neu('fall');
  s.statistik().zeit = 60;
  s.flags.add('briefed_01');
  assert.deepEqual(einstiegMessen(s), ['marlowe']);
  s.statistik().zeit = 900;
  s.flags.add('case_01_closed');
  s.flags.add('reported_01');
  s.clues.push('police_runaway'); // kommt von Marlowe, zählt nicht als eigene Spur
  einstiegMessen(s);
  assert.equal(s.statistik().einstieg.marken.fall2, undefined);
  const spur = Object.keys(content.clues).find((id) => id !== 'police_runaway' && content.facts[content.clues[id].fact]?.case === 'case_02');
  s.clues.push(spur);
  s.statistik().zeit = 1000;
  einstiegMessen(s);
  assert.deepEqual(s.statistik().einstieg.marken, { marlowe: 60, fall1: 900, bericht: 900, fall2: 1000 });
  // Speichern und Laden
  const t = new GameState(content);
  t.loadStatistik(JSON.parse(JSON.stringify(s.serializeStatistik())));
  assert.deepEqual(t.statistik().einstieg, s.statistik().einstieg);
  const p = ptmPaket({ statistik: t.statistik() });
  assert.equal(p.zusammenfassung.einstieg.variante, 'fall');
  assert.equal(p.zusammenfassung.einstieg.fall2Begonnen, true);
});

test('Einstieg: neue Texte duzen und stehen im EN-Wörterbuch', () => {
  const h = content.dialogues.holt.nodes;
  const TIPP_BY_ID = Object.fromEntries(TIPPS.map((t) => [t.id, t]));
  const texte = [
    content.dialogues.marlowe.nodes.brief_01.text, content.dialogues.marlowe.nodes.about_honor.text,
    h.training_gefahr.text, h.training_go_fall.text, h.training_nach_fall.text,
    content.dialogues.greta.nodes.erzaehlt.text, content.encounters.holt_training.win_text,
    TIPP_BY_ID.geistsicht.titel, TIPP_BY_ID.geistsicht.text, TIPP_BY_ID.geistsicht.tasten, TIPP_BY_ID.geistsicht.pad, TIPP_BY_ID.geistsicht.touch,
  ];
  for (const t of texte) {
    assert.ok(en[t], `EN fehlt: ${t.slice(0, 60)}`);
    assert.doesNotMatch(t, /\b(Sie sind|Ihnen|Setzen Sie|Kommen Sie)\b/, t.slice(0, 60));
  }
});

test('Revierausgang (Seb 2026-12-04): Holt bietet Training an, „Nein, ich bin schon geübt“ fragt nie wieder', () => {
  const s = neu('fall');
  s.map = 'revier';
  s.applyEffects(content.dialogues.marlowe.nodes.brief_01);
  assert.equal(trainingAmAusgang(s), 'training_ausgang');
  const h = content.dialogues.holt.nodes;
  const [ja, nein] = h.training_ausgang.choices;
  assert.equal(ja.next, 'training_go_fall');
  assert.equal(nein.text, 'Nein, ich bin schon geübt.');
  // Aktenfresser schon besiegt: eigene Fassung, Holt fragt trotzdem
  s.flags.add('rats_defeated');
  assert.match(s.nodeText(h.training_ausgang), /Ratten aus dem Archiv/);
  assert.equal(trainingAmAusgang(s), 'training_ausgang');
  // Nein: Flag gesetzt, keine Frage mehr, kein Abfangen vor Kämpfen, keine Gefahr-Szene
  s.applyEffects(h[nein.next]);
  assert.ok(s.flags.has(TRAINING_NEIN_FLAG));
  assert.equal(trainingAmAusgang(s), null);
  assert.equal(trainingVorKampf(s, 'fog_hound'), false);
  s.startQuest('fog_hound');
  assert.equal(trainingNode(s), null);
  // Später doch noch trainieren: im Gespräch mit Holt
  const doch = h.start.choices.find((c) => c.next === 'training_go_fall');
  assert.ok(doch && s.meets(doch));
  // Andere Karten, Testmodus, nach dem Training, ab Kapitel 2: nichts
  const t = neu('fall');
  t.map = 'ashgrove';
  assert.equal(trainingAmAusgang(t), null);
  t.map = 'revier';
  t.flags.add('training_done');
  assert.equal(trainingAmAusgang(t), null);
  const k2 = neu('fall');
  k2.map = 'revier';
  k2.flags.add('k2_arrived');
  assert.equal(trainingAmAusgang(k2), null);
  for (const k of ['training_ausgang', 'training_ausgang_nein']) {
    assert.ok(en[h[k].text], `EN fehlt: ${k}`);
    for (const c of h[k].choices) assert.ok(en[c.text], `EN fehlt: ${c.text}`);
  }
  assert.ok(en[h.training_ausgang.texte[0].text]);
});
