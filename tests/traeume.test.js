// Träume erzählerisch ausgebaut (data/traeume.js, core/Wetter.js, ui/TraumTafel.js; Seb 2026-11-29). Wirkung bleibt wie PR #557.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { DAY_NIGHT_SECONDS } from '../src/core/Clock.js';
import { TRAUM_PFAD, traumKapitel } from '../src/core/Wetter.js';
import { TRAUM_STADT, TRAUM_VORAHNUNG, TRAUM_RUECKBLICK, TRAUM_RIVALE, TRAUM_PFAD_MEHR, TRAUM_VISION, traeumeWoerterbuch, traumDe } from '../src/data/traeume.js';
import { RIVALEN } from '../src/data/rivale.js';
import { traumTafelHtml, traumPartnerHtml, traumKarte } from '../src/ui/TraumTafel.js';
import { traumCue } from '../src/core/musicCues.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const N = DAY_NIGHT_SECONDS;
const nacht = (s, p = 1) => { s.playTime = p * N + 5; return s; };
/** rng aus einer festen Folge (danach immer der letzte Wert). */
const folge = (...xs) => { let i = 0; return () => xs[Math.min(i++, xs.length - 1)]; };
const OHNE_WIRKUNG = ['ruhig', 'vorahnung', 'rueckblick', 'spur'];

test('Träume: englisches Wörterbuch ist aktuell und vollständig', () => {
  const en = JSON.parse(readFileSync(new URL('../src/i18n/en/traeume.json', import.meta.url), 'utf8'));
  assert.deepEqual(en, traeumeWoerterbuch());
  const paare = [...Object.values(TRAUM_STADT).flat(), ...Object.values(TRAUM_VORAHNUNG).flat(), ...Object.values(TRAUM_RUECKBLICK), ...Object.values(TRAUM_PFAD_MEHR).flat(), ...Object.values(TRAUM_VISION).flatMap((v) => Object.values(v)), ...Object.values(TRAUM_RIVALE).flat()];
  for (const [de, eng] of paare) assert.ok(de && eng && de !== eng, de);
});

test('Träume: jeder Pfad hat weitere Wesen und Visionen für Seq 4, 3 und 2; jede Stadt stille Träume', () => {
  for (const pid of Object.keys(TRAUM_PFAD)) {
    assert.ok(TRAUM_PFAD_MEHR[pid]?.length >= 2, pid);
    for (const st of [4, 3, 2]) assert.ok(TRAUM_VISION[pid]?.[st], `${pid} ${st}`);
  }
  for (const city of ['kettlegate', 'wexmoor', 'dunscar', 'calderwick', 'briarholt', 'varrowmouth', 'himmel']) assert.ok(TRAUM_STADT[city]?.length, city);
});

test('Träume: Vorahnungen für jeden Hauptfall in Kettlegate und jedes spätere Kapitel; Rückblicke nur auf echte Enden', () => {
  for (const [id, q] of Object.entries(content.quests)) if (q.kind === 'main' && /^case_0\d$/.test(id)) assert.ok(TRAUM_VORAHNUNG[id], id);
  for (let k = 2; k <= 6; k++) assert.ok(TRAUM_VORAHNUNG[`kapitel${k}`], `kapitel${k}`);
  for (const key of Object.keys(TRAUM_RUECKBLICK)) if (!key.startsWith('flag:')) assert.ok(content.endings[key], key);
});

test('Träume: der wirkungslose Teil bleibt wirkungslos (kein Schaden-Buff, keine Unruhe, kein Leben)', () => {
  for (let i = 0; i < 40; i++) {
    const s = nacht(new GameState(content), 2 * i + 1);
    s.pathway = { id: 'laterne', seq: 3, digestion: 0 };
    s.unruhe = 0;
    const hp = s.hp;
    const r = s.traeumen({ hint: 'Sprich mit der Wäscherin.', mainId: 'case_03', spur: 'Frag den Fährmann.', rng: folge(0.7, (i % 10) / 10, 0.3) });
    assert.ok(OHNE_WIRKUNG.includes(r.kind), r.kind);
    assert.equal(s.hp, hp);
    assert.equal(s.unruhe, 0);
    assert.ok(!s.activeBuffs().some((b) => b.source === 'traum'));
    assert.ok(r.tafel?.art);
  }
});

test('Träume: Vorahnung zum nächsten Fall, nach Kettlegate zur nächsten Stadt', () => {
  const s = nacht(new GameState(content));
  const r = s.traeumen({ mainId: 'case_04', rng: folge(0.9, 0.1, 0) });
  assert.equal(r.kind, 'vorahnung');
  assert.equal(r.text, traumDe(TRAUM_VORAHNUNG.case_04[0]));
  assert.equal(r.tafel.kapitel, 1, 'nächster Fall: gleiche Stadt');
  const t = nacht(new GameState(content));
  t.flags.add('kapitel1_done'); t.flags.add('kapitel2_done');
  assert.equal(traumKapitel(t.flags), 3);
  const v = t.traeumen({ rng: folge(0.9, 0.1, 0) });
  assert.equal(v.kind, 'vorahnung');
  assert.ok(TRAUM_VORAHNUNG.kapitel3.some((p) => p[0] === v.text));
  assert.equal(v.tafel.kapitel, 4);
});

test('Träume: Rückblicke auf Entscheidungen und den eigenen Rivalen kommen je einmal', () => {
  const s = new GameState(content);
  s.endings = { case_09: 'c9_good' };
  s.rivalen = { p1: { pid: 'maske', seq: 6, status: 'verbuendet', bogen: 0, siege: 2, getroffen: true } };
  const texte = new Set();
  for (let p = 1; p < 12; p += 2) {
    nacht(s, p);
    const r = s.traeumen({ rng: folge(0.9, 0.4, 0) });
    if (r.kind === 'rueckblick') texte.add(r.text);
  }
  assert.ok(texte.has(traumDe(TRAUM_RUECKBLICK.c9_good)));
  assert.ok(texte.has(traumDe(TRAUM_RIVALE.verbuendet[0], RIVALEN.maske.name)));
  assert.equal(texte.size, 2, 'jeder Rückblick nur einmal');
  const t = new GameState(content);
  t.loadWetter(s.serializeWetter());
  assert.equal(t.traumRueckblicke().length, 0, 'Gesehenes bleibt im Spielstand');
});

test('Träume: ab Seq 4 Vision des eigenen Pfads, Wirkung wie bisher', () => {
  const s = nacht(new GameState(content));
  s.pathway = { id: 'kessel', seq: 4, digestion: 0 };
  const r = s.traeumen({ rng: folge(0.1, 0.99) });
  assert.equal(r.kind, 'pfad');
  assert.match(r.text, new RegExp(traumDe(TRAUM_VISION.kessel[4]).slice(0, 20)));
  assert.equal(r.tafel.art, 'vision');
  assert.ok(s.activeBuffs().some((b) => b.source === 'traum' && b.key === 'dmg_mult'));
});

test('Träume im Koop: der Mitspieler träumt passend zu seinem Pfad mit, ohne Wirkung', () => {
  const s = nacht(new GameState(content));
  s.addP2();
  s.pathway = { id: 'laterne', seq: 6, digestion: 0 };
  s.p2.pathway = { id: 'eisen', seq: 3, digestion: 0 };
  const buffs2 = JSON.stringify(s.p2.buffs ?? []);
  const t = s.traumPartner({ rng: folge(0.1) });
  assert.equal(t.kind, 'vision');
  assert.equal(t.text, traumDe(TRAUM_VISION.eisen[3]));
  assert.equal(t.tafel.pid, 'eisen');
  assert.equal(JSON.stringify(s.p2.buffs ?? []), buffs2);
  assert.equal(s.pathway.id, 'laterne', 'Spieler 1 bleibt Spieler 1');
  assert.match(traumPartnerHtml(t), /Spieler 2 träumt/);
  const solo = nacht(new GameState(content));
  assert.equal(solo.traumPartner(), null);
});

test('Traumtafel und Musik: Bilder aus dem Bestand, Stinger nur für erzählende Träume', () => {
  assert.match(traumTafelHtml({ art: 'vision', pid: 'faden', kapitel: 3 }), /card_faden\.png/);
  assert.match(traumTafelHtml({ art: 'vorahnung', kapitel: 2 }), /kapitel2_karte\.png/);
  assert.equal(traumKarte(7), 'kapitel_ende');
  assert.equal(traumCue('ruhig'), null);
  assert.equal(traumCue('albtraum').cue, 'schattenseite');
  assert.equal(traumCue('rueckblick').cue, 'traum');
});
