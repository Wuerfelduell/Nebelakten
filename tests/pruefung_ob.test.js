// Codex-Prüfung OB (16.12., K6 + K7): Laden mitten in der Zollkontrolle, Altstände ohne Briarholt-Endmarke,
// Nells Antwort nach dem Vorlesen fest, Keller-Stationen nach Ismays Abgang weg, Läden ohne Attrappen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { loadContent } from './helpers.js';

const content = loadContent();
const alt = JSON.parse(readFileSync(new URL('./fixtures/alte_spielstaende/2026-12-05-4734a8c.json', import.meta.url), 'utf8')).staende.k6_bot_solo;
const laden = (fn) => { const d = structuredClone(alt); fn?.(d); const s = new GameState(content); assert.ok(s.load(d)); return s; };
const abfahrten = (s) => content.maps.bh_buegelraum.interactables.filter((i) => i.id?.startsWith('k6_anreise') && s.meets(i.visible_if)).length;

test('OB B1: gespeichert nach der Ankunft, aber noch im Bügelraum → Laden setzt die Fahrt zum Zollhafen fort', () => {
  const s = laden((d) => { d.flags.push('k6_arrived'); d.map = 'bh_buegelraum'; });
  assert.equal(s.map, 'vm_zollhafen');
});

test('OB B2: Kapitel 5 beendet ohne Endmarke → genau eine Abfahrt', () => {
  assert.equal(abfahrten(laden()), 1);
  assert.equal(abfahrten(laden((d) => { d.flags = d.flags.filter((f) => f !== 'bha_end_verwahrt'); })), 1);
  assert.equal(abfahrten(laden((d) => { d.flags = d.flags.filter((f) => f !== 'bha_end_verwahrt'); delete d.endings.kapitel5; })), 1);
});

test('OB S4/S5: nach dem Vorlesen keine neue Nell-Antwort, Pult und Harrow-Szenen im Keller verschwinden', () => {
  const s = new GameState(content);
  for (const f of ['k6_akt4_done', 'k6_akt5_done', 'gezeit_ebbe', 'won_pegelherrin', 'k6_pegelherrin_geloest', 'k6_enthuellt']) s.flags.add(f);
  for (const id of ['k6_ende_station', 'k6_szene_erster_widerstand_station', 'k6_szene_stille_zeile_station'])
    assert.equal(s.meets(content.maps.vm_registerkeller.interactables.find((i) => i.id === id).visible_if), false, id);
  for (const d of Object.values(content.dialogues)) for (const n of Object.values(d?.nodes ?? {})) for (const c of n.choices ?? [])
    if (['k6_nell_folgen', 'k6_nell_ja', 'k6_nell_nein'].includes(c.next)) assert.equal(s.meets(c), false);
});

test('OB S10: Varrowmouths Läden verkaufen keine Schlüsselgegenstände ohne Wirkung', () => {
  const laeden = ['vm_fischerin', 'vm_kantine', 'vm_apotheke'].map((id) => content.market.merchants[id]);
  assert.ok(laeden.every(Boolean));
  for (const l of laeden) for (const { item } of l.stock) assert.notEqual(content.items[item]?.kind, 'key', item);
});
