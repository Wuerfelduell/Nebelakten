// Codex-Prüfung OA (16.12., K4 + K5): verdeckte Objekte, Stadtkarten-Bezirk, Kapitelschritt über Einzelaufträge,
// warme Zwillingskarten, Splitscreen rechts (Spieler 2) zählt nichts doppelt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/core/GameState.js';
import { Combat } from '../src/core/Combat.js';
import { districtOf, questTarget } from '../src/core/Guide.js';
import { p2View } from '../src/core/Split.js';
import { teststartAusUrl } from '../src/core/Teststart.js';
import { schliessenSichAus } from '../src/data/kachelKonflikte.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const WALK = new Set([...'.,gpscwPK=']);

test('OA B1–B3: zwei Objekte, die gleichzeitig sichtbar sein können, liegen nie auf derselben begehbaren Kachel', () => {
  const fehler = [];
  for (const map of Object.values(content.maps)) {
    const by = new Map();
    for (const i of map.interactables ?? []) {
      if (!Array.isArray(i.tile) || !WALK.has(map.rows?.[i.tile[1]]?.[i.tile[0]])) continue;
      const k = i.tile.join(',');
      for (const o of by.get(k) ?? []) if (!schliessenSichAus(o, i)) fehler.push(`${map.id} ${k}: ${o.id} / ${i.id}`);
      by.set(k, [...(by.get(k) ?? []), i]);
    }
  }
  assert.deepEqual(fehler, []);
  const ids = (m) => content.maps[m].interactables;
  const tile = (m, id) => ids(m).find((i) => i.id === id).tile.join(',');
  assert.notEqual(tile('cw_archivsaal', 'cwa_31_station'), tile('cw_archivsaal', 'cwa_32_station'));
  assert.notEqual(tile('cw_gleisfuss', 'cwx_aushang'), tile('cw_gleisfuss', 'cwx_verstecke_lohn'));
  assert.notEqual(tile('bh_kutschenhalle', 'bha_11_station'), tile('bh_kutschenhalle', 'bhn_gepaeckschein_fund1'));
});

test('OA S1: Stadtkarte nennt den Bezirk mit dem kürzesten Weg ohne weitere Stadtkarte', () => {
  assert.equal(districtOf(content, 'cw_gepaeckhalle'), 'cw_gleisfuss');
  assert.notEqual(districtOf(content, 'cw_archivsaal'), 'cw_alte_setzerei');
});

test('OA S2/S4: „Geh mit Frost den Akten nach“ zeigt auf die offene Fährte, im warmen Raum auf die warme Karte', () => {
  const s = new GameState(content);
  for (const f of ['k4_arrived', 'kapitel4_done', 'k5_arrived']) s.flags.add(f);
  s.startQuest('k5_kur');
  s.startQuest('bha_akt1');
  const t = questTarget(s, 'k5_kur');
  assert.equal(t.quest, 'k5_kur');
  assert.notEqual(t.id, 'bh_bellweather', 'nicht Frost, solange keine Bilanz ansteht');
  assert.equal(t.id, 'bha_11_station');
  // warm: dieselbe Station auf der warmen Zwillingskarte
  const warm = Object.values(content.maps).find((m) => m.id.endsWith('__warm') && m.interactables.some((i) => i.id === t.id));
  assert.ok(warm, 'Station hat eine warme Fassung');
  s.variantOf = (m) => (m === warm.id.slice(0, -6) ? warm.id : m);
  assert.equal(questTarget(s, 'k5_kur').map, warm.id);
});

test('OA S3: nach der letzten Bilanz zeigen die Akte-V-Aufträge auf die Entscheidung, nicht mehr auf Frost/Klammer', () => {
  const s = new GameState(content);
  s.startQuest('bha_akt5');
  for (const f of ['k5_arrived', 'bha_akt4_done', 'bha_51_geschlossen', 'bha_52_geschlossen', 'bha_53_geschlossen', 'bha_54_geschlossen', 'bha_bilanz5']) s.flags.add(f);
  assert.equal(questTarget(s, 'bha_akt5').id, 'bha_finale_station');
  const k = new GameState(content);
  k.startQuest('cwa_akt5');
  for (const f of ['k4_arrived', 'cwa_akt4_done', 'cwa_51_geschlossen', 'cwa_52_geschlossen', 'cwa_53_geschlossen', 'cwa_54_geschlossen', 'cwa_abschlussbereitschaft']) k.flags.add(f);
  assert.equal(questTarget(k, 'cwa_akt5').id, 'cwa_finale_station');
});

test('OA S9: Sieg rechts im Splitscreen verdaut jeden Spieler einmal, Geben wirkt, Heilen trifft Spieler 1', () => {
  const lauf = (rechts) => {
    const s = new GameState(content);
    teststartAusUrl(s, { hostname: 'localhost', search: '?aufstieg=calderwick&koop=1&pfad=eisen&pfad2=laterne' });
    s.pathway.digestion = s.p2.pathway.digestion = 0;
    s.splitBetreten(2, 'o3_laterne', 'default');
    s.splitTick();
    s.map = 'o3_eisen';
    const log = [];
    s.on('digest', (e) => log.push(`${e.player}:${e.kind}`));
    const k = new Combat(rechts ? p2View(s) : s, rechts ? 'o3_laterne_vize' : 'o3_eisen_vize');
    k.outcome = 'won';
    k.finish({ noLoot: true });
    return { s, log };
  };
  const { s, log } = lauf(true);
  const doppelt = log.filter((x, i) => log.indexOf(x) !== i);
  assert.deepEqual(doppelt, [], `doppelt: ${log.join(' ')}`);
  assert.ok(log.some((x) => x.startsWith('1:')), 'Spieler 1 verdaut gemeinsame Taten mit');
  const v = p2View(s);
  const id = Object.keys(s.p2.inventory).find((k) => s.item(k)?.kind !== 'key');
  const vorher = [s.inventory[id] ?? 0, s.p2.inventory[id] ?? 0];
  assert.ok(v.giveItem(id, 2).ok);
  assert.deepEqual([s.inventory[id] ?? 0, s.p2.inventory[id] ?? 0], [vorher[0] + 1, vorher[1] - 1]);
  s.hp = 10;
  const p2hp = s.p2.hp;
  v.healPartner(5);
  assert.equal(s.hp, 15);
  assert.equal(s.p2.hp, p2hp);
});
