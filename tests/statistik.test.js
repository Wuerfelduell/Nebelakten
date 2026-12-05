// Statistik und Kapitelrückblick (core/Statistik.js, ui/StatistikUi.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { loadContent, fight } from './helpers.js';
import { rueckblickHtml, statistikSeite, zeitText } from '../src/ui/StatistikUi.js';

const content = loadContent();
const fresh = () => new GameState(content);
const icon = () => '';

test('Statistik: Übungskämpfe zählen nicht, echte Kämpfe mit Ausgang und stärkstem Schlag', () => {
  const s = fresh();
  fight(s, 'sparring');
  assert.equal(s.statistik().sp[1].kaempfe, 0);
  fight(s, 'ash_warden', { attack: 'miss', defend: () => 'miss' });
  const z = s.statistik().sp[1];
  assert.equal(z.kaempfe, 1);
  assert.equal(z.niederlagen, 1);
  s.hp = s.maxHp;
  s.flags.add('box_destroyed');
  const { result } = fight(s, 'ash_warden', { items: ['bannsalz', 'bannsalz'], healBelow: 15, weak: true });
  assert.equal(z.kaempfe, 2);
  assert.equal(z.siege, result.outcome === 'won' ? 1 : 0);
  assert.ok(z.schlag > 0 && z.schaden >= z.schlag);
  assert.equal(typeof z.schlagGegner, 'string');
});

test('Statistik: Koop zählt je Spieler getrennt', () => {
  const s = fresh();
  s.addP2();
  s.withPlayer(2, () => s.statTreffer(50, 'Testgegner'));
  s.statTreffer(20, 'Anderer');
  s.statKampf(2, 'won');
  assert.equal(s.statistik().sp[2].schlag, 50);
  assert.equal(s.statistik().sp[1].schlag, 20);
  assert.equal(s.statistik().sp[2].siege, 1);
  assert.equal(s.statistik().sp[1].siege, 0);
});

test('Statistik: Spielzeit nach Wanduhr, lange Lücken zählen nicht, doppelte Aufrufe nicht doppelt', () => {
  const s = fresh();
  s.statZeit(1000);
  s.statZeit(1500);
  s.statZeit(1500);
  s.statZeit(2000);
  s.statZeit(60000); // Tab im Hintergrund
  s.statZeit(60200);
  assert.ok(Math.abs(s.statistik().zeit - 1.2) < 1e-9);
  assert.equal(zeitText(3725), '1 Std. 2 Min.');
});

test('Kapitelrückblick: Kapitelende friert Zahlen ein, nächstes Kapitel beginnt bei null, Rückblick einmal', () => {
  const s = fresh();
  s.pathway = { id: 'laterne', seq: 9, digestion: 0 };
  s.statLauf();
  s.statistik().lauf.sp[1] = undefined;
  s.statKampf(1, 'won');
  s.statKampf(1, 'fled');
  s.statTreffer(77, 'Aschewächter');
  s.pathway.seq = 7;
  s.endings.case_01 = 'c1_good';
  s.flags.add('kapitel1_done');
  assert.deepEqual(s.checkStatistik(), [1]);
  assert.deepEqual(s.checkStatistik(), []);
  const k = s.statistik().kapitel[1];
  assert.equal(k.sp[1].kaempfe, 2);
  assert.equal(k.sp[1].fluchten, 1);
  assert.equal(k.sp[1].schlag, 77);
  assert.equal(k.sp[1].seqVon, 9);
  assert.equal(k.sp[1].seqBis, 7);
  assert.deepEqual(k.entscheidungen, ['c1_good']);
  assert.equal(s.statRueckblickNehmen(), 1);
  assert.equal(s.statRueckblickNehmen(), null);
  s.statKampf(1, 'won');
  assert.equal(s.statistik().lauf.sp[1].kaempfe, 1, 'neues Kapitel zählt neu');
  assert.equal(s.statistik().sp[1].kaempfe, 3, 'gesamt läuft weiter');
  const html = rueckblickHtml(s, 1, icon);
  assert.match(html, /Kapitel 1 · Kettlegate/);
  assert.match(html, /Aschewächter/);
  assert.match(statistikSeite(s, icon), /data-rueckblick="1"/);
});

test('Kapitelrückblick: Koop-Rückblick zeigt zwei Spalten', () => {
  const s = fresh();
  s.addP2();
  s.checkStatistik();
  s.statKampf(2, 'won');
  s.flags.add('kapitel1_done');
  s.checkStatistik();
  assert.ok(s.statistik().kapitel[1].koop);
  const html = rueckblickHtml(s, 1, icon);
  assert.match(html, /Spieler 1/);
  assert.match(html, /Spieler 2/);
});

test('Statistik: Speichern und Laden behält alles, offene Rückblicke bleiben offen', () => {
  const s = fresh();
  s.statKampf(1, 'won');
  s.statTreffer(12, 'X');
  s.flags.add('kapitel1_done');
  s.checkStatistik();
  const data = JSON.parse(JSON.stringify(s.serialize(null)));
  const t = fresh();
  assert.equal(t.load(data), true);
  assert.deepEqual(t.statistik().kapitel, s.statistik().kapitel);
  assert.deepEqual(t.statistik().sp, s.statistik().sp);
  assert.ok(t.statRueckblickOffen());
  assert.deepEqual(t.checkStatistik(), []);
});

test('Statistik: alte Spielstände laden, beendete Kapitel gelten als gesehen (kein nachträglicher Rückblick)', () => {
  const DIR = new URL('./fixtures/alte_spielstaende/', import.meta.url);
  const fx = readdirSync(DIR).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(new URL(f, DIR), 'utf8')));
  let n = 0;
  for (const f of fx) for (const data of Object.values(f.staende)) {
    const s = fresh();
    assert.equal(s.load(structuredClone(data)), true);
    assert.deepEqual(s.checkStatistik(), []);
    // Stände, die direkt nach einem Kapitelende gespeichert wurden (Bot-Fixtures vom 29.11.), behalten ihren offenen Rückblick
    assert.equal(s.statRueckblickOffen(), !!data.statistik?.offen?.length);
    assert.equal(s.statistikGesamt().seit, true);
    assert.ok(statistikSeite(s, icon).includes('Gesamtstatistik'));
    n++;
  }
  assert.ok(n > 20);
});

test('Statistik: kaputte Daten im Spielstand werfen nicht', () => {
  const s = fresh();
  const data = s.serialize(null);
  data.statistik = { zeit: 'x', sp: { 1: { kaempfe: -3 } }, kapitel: { 99: {}, 2: { sp: null } }, offen: [5, 2], gesehen: 'nein' };
  const t = fresh();
  assert.equal(t.load(data), true);
  assert.equal(t.statistik().zeit, 0);
  assert.equal(t.statistik().sp[1].kaempfe, 0);
  assert.deepEqual(t.statistik().offen, [2]);
  assert.ok(rueckblickHtml(t, 2, icon).includes('Kapitel 2'));
});
