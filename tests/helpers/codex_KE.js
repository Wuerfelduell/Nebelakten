import { GameState, SAVE_REV } from '../../src/core/GameState.js';
import { createSaves } from '../../src/core/Spielstaende.js';
import { loadContent } from '../helpers.js';

const content = loadContent();

// Kapitel 6 beginnt noch in Briarholt. Die internen k6_*-Kennungen
// von Varrowmouth gehören zum siebten Kapitel.
export const kapitelanfaenge = [
  { kapitel: 1, map: 'revier', stadt: 'kettlegate', auftrag: 'arrival', flags: [] },
  { kapitel: 2, map: 'wx_bahnhof', stadt: 'wexmoor', auftrag: 'k2_akt1', flags: ['k2_arrived', 'travel_wexmoor', 'ze_ankunft_wexmoor'] },
  { kapitel: 3, map: 'ds_endbahnhof', stadt: 'dunscar', auftrag: 'k3_rache', flags: ['k3_arrived', 'ze_ankunft_dunscar', 'treffen_schichtbund', 'k3h_aufnahme_done',
    'k3a_akt1_done', 'k3a_akt2_done', 'k3a_akt3_done', 'k3a_akt4_done'] },
  { kapitel: 4, map: 'cw_gleisfuss', stadt: 'calderwick', auftrag: 'k4_aufstieg', flags: ['k4_arrived', 'auf_verbrannt', 'auf_cw_aufgewacht',
    'ze_ankunft_calderwick', 'cwa_werkstatt', 'cwa_nebenakte_v1'] },
  { kapitel: 5, map: 'bh_kutschenhof', stadt: 'briarholt', auftrag: 'k5_kur', flags: ['bha_reise_frei', 'k4s_linie', 'ze_ankunft_briarholt'] },
  { kapitel: 6, map: 'bh_verteilanlage', stadt: 'briarholt', auftrag: 'k6_aufstieg2', flags: ['k5_arrived', 'bha_end_wahl', 'k5s_leitung_kalt'] },
  { kapitel: 7, map: 'vm_zollhafen', stadt: 'varrowmouth', auftrag: 'k6_akt1', flags: ['k6_arrived', 'k6_thron', 'bha_end_wahl', 'ze_ankunft_varrowmouth'] },
];

export const neuerSpielzustand = () => new GameState(content);

export function kapitelstand({ kapitel, map, stadt, auftrag, flags }, koop) {
  const state = neuerSpielzustand();
  if (koop) state.addP2();

  state.map = map;
  state.position = { x: 123, y: 77 };
  state.playTime = 5000 + kapitel * 137;
  state.flags.add(`hg_in_${stadt}`);
  for (const frueher of kapitelanfaenge.slice(0, kapitel - 1)) {
    state.flags.add(`kapitel${frueher.kapitel}_done`);
    for (const flag of frueher.flags) state.flags.add(flag);
    state.quests[frueher.auftrag] = 'done';
  }
  for (const flag of flags) state.flags.add(flag);
  state.startQuest(auftrag);
  if (kapitel >= 2) {
    state.quests.k1_abreise = 'done';
    state.flags.add('case_09_closed');
    state.flags.add(content.gatherings.circles.kreide.member_flag);
  }
  if (kapitel >= 3) {
    for (const flag of ['k2v_boot_bereit', 'k2v_keller_passiert', 'k2v_aufstieg_passiert', 'k2v_abschied_done']) {
      state.flags.add(flag);
    }
  }

  state.addItem('verband', kapitel);
  state.unruhe = 10.25 + kapitel;
  if (kapitel >= 2) {
    state.pathway = { id: 'eisen', seq: Math.max(4, 11 - kapitel), digestion: 15.5 + kapitel };
  }
  if (koop) {
    state.withPlayer(2, () => {
      state.addItem('verband', kapitel + 2);
      state.unruhe = 25.75 + kapitel;
      if (kapitel >= 2) {
        state.pathway = { id: 'laterne', seq: Math.max(5, 11 - kapitel), digestion: 35.25 + kapitel };
      }
    });
  }
  state.tick(0);
  return state;
}

export function speicherImArbeitsspeicher() {
  const daten = new Map();
  return createSaves({
    getItem: (key) => daten.get(key) ?? null,
    setItem: (key, value) => daten.set(key, value),
    removeItem: (key) => daten.delete(key),
  }, { rev: SAVE_REV });
}

export function spielerstand(spieler) {
  if (!spieler) return null;
  return {
    inventar: { ...spieler.inventory },
    pfad: spieler.pathway?.id ?? null,
    sequenz: spieler.pathway?.seq ?? null,
    verdauung: spieler.pathway?.digestion ?? null,
    unruhe: spieler.unruhe,
  };
}

export function zirkelmitgliedschaften(state) {
  return Object.entries(content.gatherings.circles)
    .filter(([, zirkel]) => state.flags.has(zirkel.member_flag))
    .map(([id]) => id);
}
