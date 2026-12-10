import { loadContent } from '/home/user/nebelakten/tests/helpers.js';
import { BATTLE_SHEETS, ENCOUNTER_SHEETS, ENEMY_BATTLE_SHEETS } from '/home/user/nebelakten/src/world/assets.js';
const encs = loadContent().encounters;
const ids = 'holt_training kg_schlotgeist kg_kanalrettung kg_rattenschwarm wx_grauspaeher_fight k2a_tinte_kampf k2a_bittere_mittel_kampf k2a_hafenrecht_kampf k2a_letztes_bild_kampf k2a_letztes_bild_vane_kampf laternenbestie kokonspinne ph_namenlose_echo ph_buergermeister_echo ph_ertrunkener_1 ph_ertrunkener_2 ph_ertrunkener_3 fs_boxer_1 dan_zahlmeister_boss starling_stern'.split(' ');
const out = {};
for (const id of ids) { const enc = encs[id]; const k = [enc?.sheet, ENCOUNTER_SHEETS[id], ENEMY_BATTLE_SHEETS[enc?.sprite]].find((k) => k && BATTLE_SHEETS[k]); out[id] = { key: k, sheet: BATTLE_SHEETS[k], name: enc.name, tint: enc.tint ?? null }; }
console.log(JSON.stringify(out, null, 1));
