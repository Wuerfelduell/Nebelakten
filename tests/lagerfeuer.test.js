// Gespräche am Feuer (data/lagerfeuer.js, core/Lagerfeuer.js, ui/LagerfeuerUi.js; Seb 2026-11-29). Reine Texte, keine Spielwerte.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { DAY_NIGHT_SECONDS } from '../src/core/Clock.js';
import { BEGLEITER, FEUER_ORTE, RUNDEN, PFAD_REAKTION, HALBGOTT_REAKTION, STILLE, lagerfeuerWoerterbuch } from '../src/data/lagerfeuer.js';
import { TRAUM_PFAD } from '../src/core/Wetter.js';
import { lagerfeuerHtml } from '../src/ui/LagerfeuerUi.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const N = DAY_NIGHT_SECONDS;
const neu = (map, phase = 1) => { const s = new GameState(content); s.map = map; s.playTime = phase * N + 5; return s; };
const rng = () => 0;

test('Feuer: englisches Wörterbuch ist aktuell, jede Zeile übersetzt', () => {
  const en = JSON.parse(readFileSync(new URL('../src/i18n/en/lagerfeuer.json', import.meta.url), 'utf8'));
  assert.deepEqual(en, lagerfeuerWoerterbuch());
  for (const r of RUNDEN) for (const [, d, e] of r.zeilen) assert.ok(d && e && (d !== e || d.length < 12), `${r.id}: ${d}`);
});

test('Feuer: Daten verweisen auf echte Karten, Figuren, Fallenden und Feuerstellen mit Bett', () => {
  for (const [karte, ort] of Object.entries(FEUER_ORTE)) {
    assert.ok(content.maps[karte], karte);
    assert.ok(content.maps[karte].interactables.some((it) => it.kind === 'rest'), `${karte} hat kein Bett`);
    for (const id of ort.wer) { assert.ok(BEGLEITER[id], id); assert.ok(content.npcs[id], id); }
    assert.ok(STILLE[karte]?.length, karte);
  }
  const ids = new Set();
  for (const r of RUNDEN) {
    assert.ok(!ids.has(r.id), r.id); ids.add(r.id);
    assert.ok(FEUER_ORTE[r.karte], r.id);
    for (const id of r.wer) assert.ok(FEUER_ORTE[r.karte].wer.includes(id), `${r.id}: ${id}`);
    for (const e of r.ende ?? []) assert.ok(content.endings[e], `${r.id}: ${e}`);
    for (const [wer, , , opt] of r.zeilen) {
      assert.ok(['', 'ich', 'p2'].includes(wer) || BEGLEITER[wer], `${r.id}: ${wer}`);
      if (opt?.ende) assert.ok(content.endings[opt.ende], opt.ende);
    }
    for (const q of r.wenn?.requires_quests_done ?? []) assert.ok(content.quests[q], q);
  }
  // Jede Feuerstelle hat eine Koop-Runde, jeder Begleiter mit Pfad-Reaktionen kennt alle Pfade
  for (const karte of Object.keys(FEUER_ORTE)) assert.ok(RUNDEN.some((r) => r.karte === karte && r.koop), karte);
  for (const [id, list] of Object.entries(PFAD_REAKTION)) {
    for (const pid of Object.keys(TRAUM_PFAD)) assert.ok(list[pid], `${id} ${pid}`);
    assert.ok(HALBGOTT_REAKTION[id], id);
  }
});

test('Feuer: nur an Feuerstellen, einmal je Tageshälfte, Runden der Reihe nach und nie doppelt', () => {
  assert.equal(neu('wx_salzmarkt').lagerfeuer({ rng }), null);
  const s = neu('revier');
  const a = s.lagerfeuer({ rng });
  assert.equal(a.id, 'k1_erste_nacht');
  assert.ok(a.intro && a.titel);
  assert.equal(s.lagerfeuer({ rng }), null, 'gleiche Tageshälfte');
  s.playTime += N;
  const b = s.lagerfeuer({ rng });
  assert.notEqual(b?.id, 'k1_erste_nacht');
  // Speichern und Laden behält die gehörten Runden
  const t = new GameState(content);
  t.load(JSON.parse(JSON.stringify(s.serialize())));
  assert.deepEqual(t.feuer.gesehen, s.feuer.gesehen);
});

test('Feuer: Begleiter nur, wenn er da ist; Zunder fehlt, solange sie im Wachhaus sitzt', () => {
  const s = neu('wx_kahn');
  assert.equal(s.lagerfeuer({ rng }), null, 'Zunder noch nicht getroffen');
  s.flags.add('k2_met_zunder');
  s.flags.add('k2_zunder_gone');
  s.playTime += N;
  assert.equal(s.lagerfeuer({ rng }), null, 'Zunder im Wachhaus');
  s.flags.add('k2_zunder_free');
  s.playTime += N;
  assert.equal(s.lagerfeuer({ rng }).id, 'k2_wachhaus', 'Befreiung geht vor');
  s.playTime += N;
  assert.equal(s.lagerfeuer({ rng }).id, 'k2_erste');
});

test('Feuer: Entscheidungen und Fallenden wählen die passenden Zeilen, Vertrauen wird nur gelesen', () => {
  const s = neu('wx_kahn');
  s.flags.add('k2_met_zunder');
  s.endings = { kapitel2: 'k2_moor' };
  s.bonds.zunder = 3;
  const before = JSON.stringify({ bonds: s.bonds, relations: s.relations });
  const g = s.lagerfeuer({ rng });
  assert.equal(g.id, 'k2_abschied');
  const text = g.zeilen.map((z) => z.text).join(' ');
  assert.match(text, /Der Turm ist aus/);
  assert.doesNotMatch(text, /Brandt vor Gericht/);
  assert.equal(JSON.stringify({ bonds: s.bonds, relations: s.relations }), before);
  // Vertrauen steuert nur Zeilen
  const t = neu('wx_kahn');
  ['k2_met_zunder', 'k2_akt1_done'].forEach((f) => t.flags.add(f));
  t.feuer = { gesehen: ['k2_erste'] };
  t.bonds.zunder = 0;
  assert.doesNotMatch(t.lagerfeuer({ rng }).zeilen.map((z) => z.text).join(' '), /bei zwölf/);
  const u = neu('wx_kahn');
  ['k2_met_zunder', 'k2_akt1_done'].forEach((f) => u.flags.add(f));
  u.feuer = { gesehen: ['k2_erste'] };
  u.bonds.zunder = 2;
  assert.match(u.lagerfeuer({ rng }).zeilen.map((z) => z.text).join(' '), /bei zwölf/);
});

test('Feuer: Begleiter untereinander und Grüße aus früheren Kapiteln', () => {
  const s = neu('cw_buchbinderei');
  s.flags.add('k4s_ida');
  s.feuer = { gesehen: ['k4_erste'] };
  const g = s.lagerfeuer({ rng });
  assert.equal(g.id, 'k4_suppe');
  assert.ok(g.zeilen.some((z) => z.wer === 'cw_ida_bellcross') && g.zeilen.some((z) => z.wer === 'cw_crayford'));
  // Ida wieder gefangen: keine Runde mit ihr, Klammer sorgt sich
  const t = neu('cw_buchbinderei');
  ['k4s_ida', 'cwa_ida_fort'].forEach((f) => t.flags.add(f));
  assert.equal(t.lagerfeuer({ rng }).id, 'k4_ida_fort');
  // Tam: Erinnerungen nur an getroffene Gefährten
  const v = neu('vm_stegviertel');
  ['k6_tam_weg', 'k6_akt1_done', 'k2_met_zunder'].forEach((f) => v.flags.add(f));
  v.feuer = { gesehen: ['k7_erste'] };
  const z = v.lagerfeuer({ rng }).zeilen.map((x) => x.text).join(' ');
  assert.match(z, /Schmugglerin/);
  assert.doesNotMatch(z, /Signalwart/);
});

test('Feuer: Koop-Runde mit Spieler 2, Pfad-Reaktionen für beide, danach stille Abende', () => {
  const s = neu('ds_speisewagen');
  s.addP2();
  s.pathway = { id: 'eisen', seq: 4, digestion: 0 };
  s.withPartner(() => { s.pathway = { id: 'echo', seq: 8, digestion: 0 }; });
  const ids = [];
  for (let i = 0; i < 12; i++) { s.playTime += N; const g = s.lagerfeuer({ rng }); if (g?.id) ids.push(g.id); }
  assert.ok(ids.includes('k3_koop'));
  const koop = RUNDEN.find((r) => r.id === 'k3_koop');
  assert.ok(koop.zeilen.some(([w]) => w === 'p2'));
  assert.ok(ids.includes('pfad:k3_pfiff:eisen') && ids.includes('hg:k3_pfiff') && ids.includes('pfad2:k3_pfiff:echo'), ids.join());
  s.playTime += N;
  const still = s.lagerfeuer({ rng });
  assert.equal(still.art, 'still');
  // Allein keine Koop-Runde und Spieler 1 heißt „Du“
  const t = neu('ds_speisewagen');
  const g = t.lagerfeuer({ rng });
  assert.equal(g.id, 'k3_erste');
  assert.ok(g.zeilen.some((z) => z.wer === 'ich' && z.name === 'Du'));
  assert.ok(!t.feuerRunden().some((r) => r.koop));
});

test('Feuer: HTML hat eine Zeile je Sprecher als eigenen Textknoten aus dem Wörterbuch', () => {
  const s = neu('revier');
  const g = s.lagerfeuer({ rng });
  const html = lagerfeuerHtml(g, (id) => `<div class="portrait" data-id="${id}"></div>`);
  assert.match(html, /feuer-gespraech/);
  assert.match(html, /data-id="holt"/);
  const dict = lagerfeuerWoerterbuch();
  for (const z of g.zeilen) { assert.ok(dict[z.text], z.text); if (z.name) assert.ok(dict[z.name], z.name); }
  assert.equal(lagerfeuerHtml(null), '');
});
