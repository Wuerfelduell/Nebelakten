import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameState } from '../src/core/GameState.js';
import { createSaves, speichereWeltstand } from '../src/core/Spielstaende.js';
import { loadContent } from './helpers.js';

// Prüfung 21.12. (Playtest-Absicherung): Die Ankunftsszene eines Kapitelübergangs („Aussteigen.“) erledigt den Auftrag und
// setzt Merker, der Ortswechsel kommt aber erst nach dem Fenster. Ein Speichern genau dort (5-s-Takt, Autospeichern
// „Auftrag abgeschlossen“, Tab wechseln am Handy) legte einen Stand am Abfahrtsort ohne Wegweiser ab.
const content = loadContent();
const fx = JSON.parse(readFileSync(new URL('./fixtures/alte_spielstaende/2026-12-21-e0721f1.json', import.meta.url), 'utf8')).staende;
const speicher = () => { const m = new Map(); return createSaves({ getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }); };
const szenen = { isActive: () => false, isPaused: () => false, getScene: () => null };
const laden = (d) => { const s = new GameState(content); assert.equal(s.load(structuredClone(d)), true); return s; };

const FAELLE = [
  { stand: 'k1_ende_fahrkarte', dlg: 'uebergang_k1k2', node: 'einfahrt', quest: 'k1_abreise', ziel: 'wx_bahnhof' },
  { stand: 'k2_ende_rein', dlg: 'k3a_anreise_rein', node: 'k3a_anreise_rein_ankunft', quest: 'k2_weiter_rein', ziel: 'ds_endbahnhof', flag: 'k3a_anreise_rein_bereit' },
];

for (const f of FAELLE) {
  test(`Kapitelübergang ${f.dlg}: kein Speichern, solange die Ankunftsszene mit ausstehender Reise offen ist`, () => {
    const s = laden(fx[f.stand]);
    if (f.flag) s.flags.add(f.flag);
    const saves = speicher();
    let offen = true;
    assert.equal(speichereWeltstand(saves, 1, s, szenen, { fensterOffen: () => offen }), true);
    const vorher = saves.raw(1);
    s.applyEffects(content.dialogues[f.dlg].nodes[f.node], { nodeKey: `${f.dlg}.${f.node}` });
    assert.equal(s.quests[f.quest], 'done');
    assert.equal(s.pendingTravel?.map, f.ziel);
    assert.equal(speichereWeltstand(saves, 1, s, szenen, { fensterOffen: () => offen }), null);
    assert.equal(saves.raw(1), vorher, 'Stand von vor der Ankunftsszene bleibt');
    assert.equal(laden(saves.valid(1)).quests[f.quest], 'active', 'Wegweiser nach dem Neuladen noch da');
    // Fenster zu: ohne offenes Fenster wird wieder gespeichert (ein hängender Ortswechsel darf das Speichern nie dauerhaft sperren)
    offen = false;
    assert.equal(speichereWeltstand(saves, 1, s, szenen, { fensterOffen: () => offen }), true);
  });

  test(`Kapitelübergang ${f.dlg}: alter Stand aus der Ankunftsszene bekommt den Wegweiser zurück`, () => {
    const d = structuredClone(fx[f.stand]);
    d.quests[f.quest] = 'done';
    if (f.flag) d.flags.push(f.flag);
    const s = laden(d);
    assert.equal(s.quests[f.quest], 'active');
    assert.notEqual(s.map, f.ziel);
  });
}

test('Kapitelübergang: angekommen bleibt der Auftrag erledigt', () => {
  const d = structuredClone(fx.k2_ende_rein);
  d.quests.k1_abreise = 'done';
  assert.equal(laden(d).quests.k1_abreise, 'done', 'k2_arrived gesetzt → nichts wieder öffnen');
});

test('Kapitelübergang: ausgestiegen, Ankunft noch nicht gelesen → Auftrag bleibt erledigt', () => {
  for (const [stand, quest, karte] of [['k1_ende_fahrkarte', 'k1_abreise', 'wx_bahnhof'], ['k2_ende_rein', 'k2_weiter_rein', 'ds_endbahnhof']]) {
    const d = structuredClone(fx[stand]);
    d.quests[quest] = 'done';
    d.map = karte;
    assert.equal(laden(d).quests[quest], 'done', `${stand} in ${karte}`);
  }
});
