// Kampfprotokoll für den Balance-Abgleich (core/Kampfprotokoll.js, tools/sim/protokoll_vergleich.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { Combat } from '../src/core/Combat.js';
import { kampfprotokollAblage, KPROT_RUNDEN } from '../src/core/Kampfprotokoll.js';
import { statistikSeite } from '../src/ui/StatistikUi.js';
import { loadContent, fight } from './helpers.js';
import { kaempfeAus, lageAus, vergleiche, messwerte, kennzahlen } from '../tools/sim/protokoll_vergleich.mjs';

const content = loadContent();
const speicher = () => { const m = new Map(); return { m, getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };

function mitProtokoll() {
  const s = new GameState(content);
  const out = [];
  s.kprotSink = (e) => out.push(e);
  return { s, out };
}

function seq7(s, pid = 'eisen') {
  s.pathway = { id: pid, seq: 7, digestion: 50 };
  s.addItem('zirkel_ritualdolch'); s.equip('zirkel_ritualdolch');
  s.addItem('richterhammer');
  s.addItem('tonikum', 5);
  s.updateMaxHp(); s.hp = s.maxHp;
}

test('Kampfprotokoll: ohne Ablage läuft nichts mit (Simulationen und Tests zahlen nichts)', () => {
  const s = new GameState(content);
  const c = new Combat(s, 'ash_warden');
  assert.equal(c.prot, null);
});

test('Kampfprotokoll: Übungskämpfe und Sofortsiege ohne Kampf landen nicht im Protokoll', () => {
  const { s, out } = mitProtokoll();
  fight(s, 'sparring');
  assert.equal(out.length, 0);
  const c = new Combat(s, 'ash_warden'); // wie der Zusammenbruch vor der mythischen Gestalt
  c.outcome = 'won';
  c.finish();
  assert.equal(out.length, 0);
});

test('Kampfprotokoll: ein echter Kampf mit Lage, Runden, Abwehr, Takt, Tränken und Ausgang', () => {
  const { s, out } = mitProtokoll();
  seq7(s);
  s.hp = 20;
  const tonikum = s.itemCount('tonikum');
  let n = 0;
  const { combat, result } = fight(s, 'miss_wren', { attack: 'perfect', defend: () => (n++ % 3 === 0 ? 'miss' : n % 3 === 1 ? 'parry' : 'dodge'), healBelow: 30 });
  assert.equal(out.length, 1);
  const e = out[0];
  assert.equal(e.gegner, 'miss_wren');
  assert.equal(e.rang, 'boss');
  assert.equal(e.kapitel, 1);
  assert.equal(e.schwierigkeit, 'normal');
  assert.equal(e.ausgang, result.outcome);
  assert.equal(e.runden, combat.round);
  const p = e.spieler[1];
  assert.equal(p.pfad, 'eisen');
  assert.equal(p.seq, 7);
  assert.equal(p.waffe, 'zirkel_ritualdolch');
  assert.deepEqual(p.artefakte, ['richterhammer']);
  assert.equal(p.traenke.tonikum, tonikum);
  assert.equal(p.hp, 20);
  assert.ok(p.lage.inventory.zirkel_ritualdolch, 'Lage zum Nachbauen enthält die Waffe');
  assert.ok(p.schlaege > 0 && p.abwehr.miss > 0 && p.abwehr.parry + p.abwehr.dodge > 0);
  assert.equal(p.abwehr.parry + p.abwehr.dodge + p.abwehr.miss, p.schlaege);
  assert.ok(p.takt.perfect > 0 && p.takt.miss === 0);
  assert.equal(p.quote.taktPerfekt, 1);
  assert.ok(p.fertigkeiten.attack > 0);
  assert.ok(p.gegenstaende.tonikum > 0, 'Heiltrank mitgeschrieben');
  assert.equal(p.traenkeGenutzt, (p.gegenstaende.tonikum ?? 0) + (p.gegenstaende.verband ?? 0), 'Heilmittel (Tonikum, Verband) zählen als Tränke');
  // Schaden je Runde ergibt den Gesamtschaden (ohne Brand/Gift), Verlauf je Runde
  assert.ok(e.verlauf.length >= 1 && e.verlauf.length <= KPROT_RUNDEN);
  assert.equal(e.verlauf.reduce((a, r) => a + (r.schaden[1] ?? 0), 0), p.schaden);
  assert.equal(e.verlauf.reduce((a, r) => a + (r.kassiert[1] ?? 0), 0), p.kassiert);
  assert.ok(JSON.stringify(e).length < 20000, 'ein Eintrag bleibt klein');
});

test('Kampfprotokoll: Koop schreibt beide Spieler getrennt mit', () => {
  const { s, out } = mitProtokoll();
  seq7(s, 'eisen');
  s.addP2();
  s.withPlayer(2, () => seq7(s, 'laterne'));
  fight(s, 'miss_wren', { attack: 'good', defend: () => 'dodge' });
  const e = out[0];
  assert.equal(e.koop, true);
  assert.equal(e.spieler[1].pfad, 'eisen');
  assert.equal(e.spieler[2].pfad, 'laterne');
});

test('Kampfprotokoll: Ablage begrenzt, speichert verzögert, übersteht vollen Speicher, Export lesbar', () => {
  const st = speicher();
  const jobs = [];
  const ab = kampfprotokollAblage(st, { max: 3, later: (f) => jobs.push(f) });
  for (let i = 0; i < 5; i++) ab.add({ gegner: `g${i}`, spieler: {} });
  assert.equal(ab.anzahl(), 3);
  assert.deepEqual(ab.alle().map((k) => k.gegner), ['g2', 'g3', 'g4']);
  assert.equal(jobs.length, 1, 'nur ein Schreibauftrag, gebündelt');
  assert.equal(st.m.size, 0, 'noch nichts geschrieben (kein Ruckler im Kampfende)');
  jobs.shift()();
  assert.equal(JSON.parse(st.m.get('nebelakten-kampfprotokoll')).length, 3);
  const neu = kampfprotokollAblage(st);
  assert.equal(neu.anzahl(), 3, 'übersteht das Neuladen');
  assert.equal(JSON.parse(neu.exportText()).kaempfe.length, 3);
  neu.leeren();
  assert.equal(neu.anzahl(), 0);
  const voll = kampfprotokollAblage({ getItem: () => null, setItem: () => { throw new Error('voll'); }, removeItem() {} }, { later: (f) => f() });
  voll.add({ gegner: 'x', spieler: {} });
  assert.equal(voll.anzahl(), 1);
});

test('Kampfprotokoll: Statistikseite zeigt Export und Leeren', () => {
  const s = new GameState(content);
  const ab = kampfprotokollAblage(speicher(), { later: (f) => f() });
  const ohne = statistikSeite(s, () => '');
  assert.ok(!ohne.includes('kprot_export'));
  const html = statistikSeite(s, () => '', { kampfprotokoll: ab });
  assert.match(html, /data-act="kprot_export" disabled/);
  ab.add({ gegner: 'x', spieler: {} });
  assert.match(statistikSeite(s, () => '', { kampfprotokoll: ab }), /data-act="kprot_export">/);
  const menu = readFileSync(new URL('../src/ui/TitleMenu.js', import.meta.url), 'utf8');
  assert.match(menu, /a === 'kprot_export'/);
  assert.match(menu, /a === 'kprot_leeren'/);
  const en = JSON.parse(readFileSync(new URL('../src/i18n/en/statistik.json', import.meta.url), 'utf8'));
  assert.ok(en.Kampfprotokoll && en.Exportieren && en.Leeren);
});

test('Protokoll-Vergleich: Lage wird nachgebaut und die Sim spielt denselben Kampf', () => {
  const { s, out } = mitProtokoll();
  seq7(s);
  fight(s, 'miss_wren', { attack: 'good', defend: (i) => (i % 4 === 0 ? 'miss' : 'dodge') });
  const kaempfe = kaempfeAus(JSON.stringify({ art: 'nebelakten-kampfprotokoll', kaempfe: out }));
  const nach = lageAus(kaempfe[0]);
  assert.equal(nach.pathway.id, 'eisen');
  assert.equal(nach.weapon, 'zirkel_ritualdolch');
  assert.equal(nach.maxHp, kaempfe[0].spieler[1].maxHp, 'gleiche Höchstleben wie im Spiel');
  assert.equal(nach.passive('dmg_mult'), kaempfe[0].spieler[1].passiv.dmg_mult);
  const m = messwerte(kaempfe);
  assert.ok(m.quoteKassiert > 0 && m.quoteKassiert < 1);
  const erg = vergleiche(kaempfe, { seeds: 2, kalib: 'aus', log: () => {} });
  assert.equal(erg.rows.length, 1);
  const r = erg.rows[0];
  assert.equal(r.echt.sieg, kennzahlen(kaempfe[0]).sieg);
  for (const k of ['normal', 'geuebt', 'du']) assert.ok(!r.sim[k].err && r.sim[k].sieg >= 0, `${k}: ${r.sim[k].err ?? ''}`);
  assert.equal(typeof r.urteil, 'string');
});
