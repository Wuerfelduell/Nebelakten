// Sebs Entscheidungen vom 07.12.2026 (Liste vom 06.12., Punkte 1–16)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { Combat } from '../src/core/Combat.js';
import { FALL_DIGEST_FIXED, fmtDigest } from '../src/core/Pathways.js';
import { KOOP_ZU_SCHWACH } from '../src/core/Party.js';
import { DS_GESTALT, DS_ZUG_TEXT_KOOP } from '../src/data/starlingBogen.js';
import { SPUREN_MELDUNG, SPUREN_MELDUNG_FLAG, K4_TELEGRAMM, K4_BLEIBE, k3EndeKarte } from '../src/data/aufstieg.js';
import { setDict, setLang, lookup } from '../src/core/I18n.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const E = content.encounters;

test('1: Starling in Kettlegate ist in beiden Phasen kein Okkulter', () => {
  assert.equal(E.starling_fight.occult, false);
  assert.equal(E.starling_stern.occult, false);
});

test('2: Fall 5 nennt beide Quellen zu Veys Gesicht, Fall 7 nennt St. Brigid, Kit erwähnt den Fels', () => {
  const steps = (q) => content.quests[q].steps.map((s) => s.text).join(' | ');
  assert.match(steps('case_05'), /Oda Vey .* Nan Kettle/);
  assert.match(steps('case_07'), /St\. Brigid/);
  const kit = Object.values(content.dialogues).find((d) => d.nodes?.gesehen?.gives_clues?.includes('wx_kit_seen'));
  assert.match(kit.nodes.gesehen.text, /am Fels unter dem Leuchtturm/);
});

test('4: Die dritte Spur meldet den Bahnsteig, einmal; der Sieger hat einen Schaffner-Schritt; Tafel ohne Metasatz', () => {
  const s = new GameState(content);
  const notes = [];
  s.on('notice', (t) => notes.push(t));
  s.flags.add('k3_arrived');
  s.applyEffects({ sets_flags: ['k3_starling_suche'], start_quests: ['k3_starling'] });
  const spuren = content.starlingSpuren.slice(0, 3);
  s.applyEffects({ sets_flags: ['k3r_gott_gehoert', spuren[0], spuren[1]] });
  assert.ok(!notes.includes(SPUREN_MELDUNG));
  s.applyEffects({ sets_flags: [spuren[2]] });
  assert.ok(notes.includes(SPUREN_MELDUNG) && s.flags.has(SPUREN_MELDUNG_FLAG));
  s.applyEffects({ sets_flags: ['k3_irgendwas'] });
  assert.equal(notes.filter((t) => t === SPUREN_MELDUNG).length, 1);
  assert.ok(content.quests.k3_starling.steps.some((st) => st.target?.id === 'auf_schaffner_tuer'));
  const tafel = content.maps.ds_unterschicht?.interactables?.find((i) => i.id === 'k3o_unterschicht_lesen1')
    ?? Object.values(content.maps).flatMap((m) => m.interactables ?? []).find((i) => i.id === 'k3o_unterschicht_lesen1');
  assert.doesNotMatch(tafel.text, /Kapitel/);
});

test('5: Spieler 2 unter Sequenz 4 bekommt bei „Finde Starling“ einen Hinweis, keine Sperre', () => {
  const s = new GameState(content);
  const notes = [];
  s.on('notice', (t) => notes.push(t));
  s.flags.add('k3_starling_suche');
  assert.equal(s.addP2(), true);
  assert.ok(notes.includes(KOOP_ZU_SCHWACH));
});

test('7/11: EA-Karte mit Teaser, passt auf die Seite; Wegklicken startet Kapitel 4', () => {
  for (const f of [[], ['starling_k3_sieg']]) {
    const k = k3EndeKarte((x) => f.includes(x));
    assert.match(k.text, /leerer Thron/);
    assert.ok(k.text.length <= 520);
  }
  const s = new GameState(content);
  s.flags.add('k3_ende_karte');
  s.kapitelendeGesehen();
  assert.equal(s.quests.k4_aufstieg, 'active');
  const st = content.quests.k4_aufstieg.steps;
  assert.equal(st[0].target.id, 'auf_cw_aufschlag');
  assert.deepEqual(st.slice(1, 3).map((x) => x.done.requires_flags[0]), [K4_TELEGRAMM, K4_BLEIBE]);
  assert.ok(content.dialogues.marlowe_telegramm.nodes.k4_lebst.sets_flags.includes(K4_TELEGRAMM));
  const kl = content.dialogues.bj_cw_crayford;
  for (const { node } of kl.start) assert.ok(kl.nodes[node].sets_flags.includes(K4_BLEIBE), node);
});

test('8: Komma in der Verdauung; gelöste Fälle verdauen auf Seq 5 und 4 fest, sonst nicht', () => {
  assert.equal(fmtDigest(0.35), '0,35');
  for (const [seq, kind, soll] of [[5, 'main', FALL_DIGEST_FIXED.fall_main[5]], [4, 'side', FALL_DIGEST_FIXED.fall_side[4]], [6, 'side', 0]]) {
    const s = new GameState(content);
    s.pathway = { id: 'eisen', seq, digestion: 0 };
    s.act(kind === 'main' ? 'fall_main' : 'fall_side');
    assert.equal(s.pathway.digestion, soll, `Seq ${seq} ${kind}`);
  }
});

test('13/14: Sturz endet beim Licht, zu zweit eigene Fassungen', () => {
  const g = E[DS_GESTALT];
  assert.doesNotMatch(g.lose_text, /Du fällst/);
  assert.match(g.lose_text_koop, /euch beide/);
  assert.match(DS_ZUG_TEXT_KOOP, /Mitspieler/);
  const s = new GameState(content);
  s.addP2();
  const c = new Combat(s, DS_GESTALT);
  c.outcome = 'lost';
  assert.match(c.finish().text ?? '', /euch beide|Ihr liegt beide/);
});

test('Neue Texte stehen im englischen Wörterbuch', () => {
  const dir = new URL('../src/i18n/en/', import.meta.url);
  const dict = {};
  for (const f of fs.readdirSync(dir)) if (f.endsWith('.json')) Object.assign(dict, JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8')));
  setDict(dict);
  setLang('en');
  try {
    for (const t of [SPUREN_MELDUNG, KOOP_ZU_SCHWACH, ...k3EndeKarte(() => false).text.split('\n\n'), ...E[DS_GESTALT].lose_text_koop.split('\n\n'), ...DS_ZUG_TEXT_KOOP.split('\n\n')]) {
      const en = lookup(t);
      assert.ok(en && en !== t, `ohne Übersetzung: ${t.slice(0, 60)}`);
    }
  } finally { setLang('de'); }
});

test('21: Briarholt-Ventile schicken nicht mehr in den Bügelraum', () => {
  for (const [id, d] of Object.entries(content.dialogues)) {
    if (!id.startsWith('bha_ventil_')) continue;
    for (const n of Object.values(d.nodes)) assert.notEqual(n.travel?.map, 'bh_buegelraum', id);
  }
});

test('22: K6-Erstsiege verdauen auf Seq 3 einmal fest; Heimkehr und Höfe sind K6-Schritte', () => {
  const s = new GameState(content);
  s.pathway = { id: 'eisen', seq: 3, digestion: 0 };
  const id = 'hs2_heiliger_laterne';
  for (const runde of [1, 2]) {
    const c = new Combat(s, id);
    c.outcome = 'won';
    c.finish();
    if (runde === 1) assert.ok(s.pathway.digestion >= 7, `erster Sieg: ${s.pathway.digestion}`);
  }
  const nachZwei = s.pathway.digestion;
  assert.ok(nachZwei < 7 + 1, `Wiederholung bringt keine Erstsieg-Verdauung: ${nachZwei}`);
  const texte = content.quests.k6_aufstieg2.steps.map((x) => x.text).join(' | ');
  assert.match(texte, /Heiligen der Höfe/);
  assert.match(texte, /Heimkehr/);
});

test('23: Der Prüfstein nennt die Restzeit bis zum nächsten Versuch', () => {
  const s = new GameState(content);
  s.pathway = { id: 'eisen', seq: 4, digestion: 10 };
  s.playTime = 600;
  s.markDaily('verdau_eisen');
  assert.match(s.verdauProbeBlock('eisen'), /in etwa 20 Minuten/);
});
