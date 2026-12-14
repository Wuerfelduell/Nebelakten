import { test } from 'node:test';
import assert from 'node:assert/strict';
import { speichereWeltstand } from '../src/core/Spielstaende.js';
import {
  kapitelanfaenge, kapitelstand, neuerSpielzustand, speicherImArbeitsspeicher,
  spielerstand, zirkelmitgliedschaften,
} from './helpers/codex_KE.js';

for (const anfang of kapitelanfaenge) {
  for (const koop of [false, true]) {
    test(`KE: Kapitel ${anfang.kapitel} – Speicher-Rundlauf ${koop ? 'im Koop' : 'solo'}`, () => {
      const state = kapitelstand(anfang, koop);
      const saves = speicherImArbeitsspeicher();
      const vorher = {
        flags: new Set(state.flags),
        auftraege: { ...state.quests },
        spieler1: spielerstand(state),
        spieler2: spielerstand(state.p2),
        ort: state.map,
        position: { ...state.position },
        spielzeit: state.playTime,
        uhrzeit: state.uhrzeit(),
        zirkel: zirkelmitgliedschaften(state),
      };

      assert.equal(state.hasP2(), koop);
      assert.equal(vorher.auftraege[anfang.auftrag], 'active');
      assert.equal(vorher.zirkel.includes('kreide'), anfang.kapitel >= 2);
      assert.equal(saves.write(1, state.serialize(state.position)), true);
      const stand = saves.valid(1);
      assert.ok(stand, 'gespeicherter JSON-Stand');
      const geladen = neuerSpielzustand();
      assert.equal(geladen.load(stand), true);

      assert.equal(geladen.hasP2(), koop);
      assert.deepEqual(geladen.flags, vorher.flags, 'Flags');
      assert.deepEqual(geladen.quests, vorher.auftraege, 'Aufträge');
      assert.deepEqual(spielerstand(geladen), vorher.spieler1, 'Spieler 1');
      assert.deepEqual(spielerstand(geladen.p2), vorher.spieler2, 'Spieler 2');
      assert.equal(geladen.map, vorher.ort, 'Karte');
      assert.deepEqual(geladen.position, vorher.position, 'Position');
      assert.equal(geladen.playTime, vorher.spielzeit, 'Spielzeit');
      assert.deepEqual(geladen.uhrzeit(), vorher.uhrzeit, 'Uhrzeit');
      assert.deepEqual(zirkelmitgliedschaften(geladen), vorher.zirkel, 'Zirkel-Mitgliedschaft');
    });
  }
}

for (const kampfszene of ['combat', 'combat2']) {
  test(`KE: Laufender Kampf sperrt das Speichern (${kampfszene}, Seb-Regel)`, () => {
    const state = kapitelstand(kapitelanfaenge[0], kampfszene === 'combat2');
    const saves = speicherImArbeitsspeicher();
    let kampfLaeuft = false;
    const szenen = {
      isActive: (key) => kampfLaeuft && key === kampfszene,
      isPaused: () => false,
      getScene: () => null,
    };

    assert.equal(speichereWeltstand(saves, 1, state, szenen), true);
    const vorher = saves.raw(1);
    kampfLaeuft = true;
    state.addItem('verband');
    assert.equal(speichereWeltstand(saves, 1, state, szenen), null);
    assert.equal(saves.raw(1), vorher, 'der Spielstand vor dem Kampf bleibt erhalten');

    kampfLaeuft = false;
    assert.equal(speichereWeltstand(saves, 1, state, szenen), true);
    assert.equal(saves.valid(1).inventory.verband, state.itemCount('verband'));
  });
}
