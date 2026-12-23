import { fxStufe } from '../core/Grafik.js';

// PU · Material des Grundbilds vor dem Auflegen der Kante.
// Akzente (Pfützen, Moos, Kreide) gehören zur selben Fläche.
export function belag(k) {
  if (!k || k.includes('_tableBase_')) return null;
  if (k.startsWith('r_leuchtturm_ring_')) return 'Lichtriss';
  if (k === 'wallDoor' || k === 'door' || k.includes('_door_')) return 'Tür';
  if (/^(roof|fac_.*_(roof|eave)_)|^w_altstadt_roof_/.test(k)) return 'Dach';
  if (/^fac_|^(brick|window|nmWall\d|nmLedge|nmArch)$/.test(k)) return 'Fassade';
  if (/wallTop|wallDark|cryptTop|wallSide|cellarTop|mirrorTop|curtainTop|skylight/.test(k)) return 'Krone';
  if (/wallFace|cryptFace|cellarFace|_window_|_niche_|_candle_|_picture_|_grooves_|_grate_|_porthole_|mirrorFace|curtainFace/.test(k)) return 'Wand';
  if (/^water\d|_(water|deep|ghost|gas|shore[NOSW]|edge[NESW])_|^r_wexmoor_reeds_/.test(k)) return 'Wasser';
  if (/^(quay|nmQuay)$|_quay[NESW]_/.test(k)) return 'Kai';
  if (/^bridge|^planks|^wx_steg_|^r_wexmoor_(wood|floor|bridge)_|^r_vergessmoor_floor_|^g_marsch_wood_|^w_altstadt_(bridge|wood)_|^s_salzwatt_path_/.test(k)) return 'Steg';
  if (/^walk/.test(k)) return 'Gehweg';
  if (/^grass|^g_marsch_floor_|^g_kraterwald_(floor|tufts)_/.test(k)) return 'Gras';
  if (/^path$|^g_kraterwald_path_/.test(k)) return 'Kies';
  if (/^charred$|^g_kraterwald_(ash|shards)_/.test(k)) return 'Asche';
  if (/^r_torf_|^g_marsch_mud_/.test(k)) return 'Torf';
  if (/^s_salzwatt_(floor|sand|debris)_|^w_altstadt_(floor|debris)_/.test(k)) return 'Schlick';
  if (/^c_bahnhof_wx_rails_/.test(k)) return 'Gleis';
  if (/^c_bahnhof_wx_edge_/.test(k)) return 'Bahnsteig';
  if (/^cobble|^altmarkt_floor_|^d_nachtmarkt_|^r_oberstadt_|^g_pestgassen_(floor|weeds)_|^r_wexmoor_path_|^r_salzmarkt_sand_/.test(k)) return 'Pflaster';
  if (/^ds_stadt_/.test(k)) return 'Kalk';
  if (/^ds_bahn_/.test(k)) return 'Schotter';
  if (/^ds_bruch_|^ds_schlucht_/.test(k)) return 'Bruchstein';
  if (/^wood\d|^stone$|_(floor|dorm|moss|wear|wet|wood|slag|carpet|parquet|dark|checker|stain|debris|sand|glow|ring|ash|chalk|threads|stone|coal|stage)_/.test(k)) return 'Zimmerboden';
  return null;
}

// Der Belag links trägt die Zeichnung. Wasser und begehbare Lichtrisse
// behalten ihre Animations-IDs. Dach und Laibung liegen auf der festen Seite.
const KANTEN = {
  Zimmerboden: ['sockel', 'Wand', 'Krone'],
  Schotter: ['staub', 'Wand', 'Krone'],
  Bruchstein: ['kies', 'Wand', 'Krone'],
  Kalk: ['kalk', 'Wand', 'Krone'],
  Krone: ['sims', 'Wand', 'Lichtriss'],
  Wand: ['sockel', 'Lichtriss'],
  Dach: ['traufe', 'Fassade', 'Wand', 'Tür'],
  Fassade: ['fuss', 'Gehweg', 'Pflaster', 'Steg', 'Gras'],
  Tür: ['laibung', 'Fassade', 'Krone', 'Wand'],
  Gras: ['binsen', 'Wasser'],
  Steg: ['planken_wasser', 'Wasser'],
  Schlick: ['salz', 'Wasser'],
  Gehweg: ['gehweg_pflaster', 'Pflaster'],
  Pflaster: ['pflaster_gras', 'Gras'],
  Torf: ['gras_matsch', 'Gras'],
  Kies: ['kies_gras', 'Gras'],
  Asche: ['brand', 'Gras'],
  Kai: ['kai', 'Wasser'],
};

// Bit 0…3 = N, O, S, W. Bit 4…7 = NO, SO, SW, NW.
// Eine Innenecke kann nur zwischen zwei freien Seiten liegen.
const richtungen = [[0, -1], [1, 0], [0, 1], [-1, 0], [1, -1], [1, 1], [-1, 1], [-1, -1]];
export function kantenMaske(trifft) {
  let maske = 0;
  for (let i = 0; i < 4; i += 1) if (trifft(...richtungen[i])) maske |= 1 << i;
  for (let i = 0; i < 4; i += 1) {
    const seiten = (1 << i) | (1 << ((i + 1) % 4));
    if (!(maske & seiten) && trifft(...richtungen[i + 4])) maske |= 16 << i;
  }
  return maske;
}


const themen = new Set(['altmarkt', null, 'k_atelier', 'k_ballsaal', 'gaskanaele', 'j_giesserei', 'b_interieur', 'j_haus_vey', 'g_katakomben', 'm_kontor', 'g_kraterwald', 'g_marsch', 'nachtmarkt', 'g_pestgassen', 'j_resonanzkammer', 'warehouse', 'schlachthof', 'b_keller', 'k_spiegelkabinett', 'sternwarte', 'tavern', 'theater', 'm_traumkeller', 'uhrturm', 'm_waisenhaus', 'b_auktion', 'b_sanatorium', 'd_wohnung', 'o_waage', 'o_kreide', 'o_russ', 's_lichtlose', 's_salz', 'c_bahnhof_wx', 'r_torf', 'q_kajuete', 'r_zelle', 'r_salzmarkt', 'r_wexmoor', 'r_oberstadt', 'r_akademie', 'r_lucent', 'r_vergessmoor', 'r_wachhaus', 'r_leuchtturm', 's_salzwatt', 'v_glocke', 'w_altstadt', 'ds_bahn', 'ds_stadt', 'ds_bruch', 'ds_zug', 'ds_zug_speisewagen', 'ds_innen', 'ds_teesaal', 'ds_schlucht']);
const D02 = new Set(['gehweg_pflaster', 'kies_gras', 'gras_matsch', 'pflaster_gras', 'planken_wasser']);

// Gleiche Gewichtung bei vier Varianten. Bestehende Sonderfelder bleiben außen vor.
const varianten = new Map();
const boeden = [
  [['walk1', 'walk0'], ['pu_walk_2', 'pu_walk_3']],
  [['altmarkt_floor_cobble_2', 'altmarkt_floor_cobble_1', 'altmarkt_floor_cobble_3'], ['pu_altmarkt_floor_3']],
  [['grass1', 'grass0'], ['pu_grass_2', 'pu_grass_3']],
  [['planks1', 'planks0'], ['pu_planks_2', 'pu_planks_3']],
  [['k_atelier_floor_1', 'k_atelier_floor_0'], ['pu_k_atelier_floor_2', 'pu_k_atelier_floor_3']],
  [['wood0', 'wood1'], ['pu_wood_2', 'pu_wood_3']],
  [['k_ballsaal_floor_1', 'k_ballsaal_floor_0', 'k_ballsaal_floor_2'], ['pu_k_ballsaal_floor_3']],
  [['stone'], ['pu_stone_1', 'pu_stone_2', 'pu_stone_3']],
  [['charred'], ['pu_charred_1', 'pu_charred_2', 'pu_charred_3']],
  [['path'], ['pu_path_1', 'pu_path_2', 'pu_path_3']],
  [['gaskanaele_water_water'], ['pu_gaskanaele_water_1', 'pu_gaskanaele_water_2', 'pu_gaskanaele_water_3']],
  [['b_interieur_floor_8', 'b_interieur_floor_10', 'b_interieur_floor_9'], ['pu_b_interieur_floor_3']],
  [['g_marsch_wood_17', 'g_marsch_wood_16', 'g_marsch_wood_18'], ['pu_g_marsch_wood_3']],
  [['warehouse_floor_floor_3', 'warehouse_floor_floor_2', 'warehouse_floor_floor_1'], ['pu_warehouse_floor_3']],
  [['sternwarte_floor_floor_round_1', 'sternwarte_floor_floor_round_0', 'sternwarte_floor_floor_round_2'], ['pu_sternwarte_floor_3']],
  [['tavern_floor_floor_2', 'tavern_floor_floor_3', 'tavern_floor_floor_1'], ['pu_tavern_floor_3']],
  [['b_auktion_floor_0', 'b_auktion_floor_2', 'b_auktion_floor_1'], ['pu_b_auktion_floor_3']],
  [['d_wohnung_floor_1', 'd_wohnung_floor_0'], ['pu_d_wohnung_floor_2', 'pu_d_wohnung_floor_3']],
  [['o_russ_ash_6'], ['pu_o_russ_ash_1', 'pu_o_russ_ash_2', 'pu_o_russ_ash_3']],
  [['s_salzwatt_deep_21', 's_salzwatt_deep_20'], ['pu_s_salzwatt_deep_2', 'pu_s_salzwatt_deep_3']],
  [['w_altstadt_deep_12'], ['pu_w_altstadt_deep_1', 'pu_w_altstadt_deep_2', 'pu_w_altstadt_deep_3']],
  [['w_altstadt_wood_29'], ['pu_w_altstadt_wood_1', 'pu_w_altstadt_wood_2', 'pu_w_altstadt_wood_3']],
  [['ds_bahn_floor_45', 'ds_bahn_floor_9'], ['pu_ds_bahn_floor_2', 'pu_ds_bahn_floor_3']],
  [['ds_stadt_floor_1', 'ds_stadt_floor_0'], ['pu_ds_stadt_floor_2', 'pu_ds_stadt_floor_3']],
  [['ds_zug_floor_1', 'ds_zug_floor_0'], ['pu_ds_zug_floor_2', 'pu_ds_zug_floor_3']],
  [['ds_innen_floor_1', 'ds_innen_floor_3', 'ds_innen_floor_0'], ['pu_ds_innen_floor_3']],
  [['wallTop'], ['pu_wallTop_1', 'pu_wallTop_2', 'pu_wallTop_3']],
  [['cryptTop'], ['pu_cryptTop_1', 'pu_cryptTop_2', 'pu_cryptTop_3']],
];
for (const [alt, neu] of boeden) for (const k of alt) varianten.set(k, neu);

// Belegung der gemeinsamen Leinwand. Die Masken sind je Grundbild auf
// tatsächlich benötigte Kombinationen beschränkt. Keine Kartenkoordinaten.
// [Randzeichnung, fest, 2 × Maske + Variante, Grundbilder] · nur die im Spiel vorkommenden Kombinationen.
const belegung = [
  ['binsen', false, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 27, 28, 29, 32, 33, 40, 41, 48, 49, 57, 64, 65, 66, 67, 80, 81, 82, 83, 96, 97, 128, 129, 130, 131, 132, 133, 160, 161, 192, 193, 195, 224, 225, 256, 257, 260, 261, 264, 265, 268, 269, 288, 289, 320, 321, 352, 353, 384, 385, 388, 389, 416], ['g_marsch_floor_24']],
  ['binsen', false, [2, 3, 4, 5, 6, 7, 8, 9, 12, 14, 15, 16, 17, 18, 19, 20, 22, 23, 24, 28, 32, 33, 40, 64, 65, 66, 67, 81, 96, 128, 129, 130, 134, 161, 195, 256, 257, 260, 261, 264, 269, 288, 289, 296, 385, 388], ['g_marsch_floor_25']],
  ['binsen', false, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 18, 19, 20, 21, 24, 25, 29, 32, 33, 40, 48, 57, 64, 65, 66, 67, 80, 81, 83, 96, 128, 129, 130, 131, 132, 133, 135, 161, 256, 257, 265, 268, 289, 296, 321, 384, 448], ['g_marsch_floor_28']],
  ['binsen', false, [2, 3, 4, 5, 6, 7, 8, 9, 11, 14, 16, 17, 18, 19, 21, 22, 25, 32, 33, 64, 65, 66, 67, 82, 97, 113, 128, 129, 132, 195, 256, 257], ['g_marsch_floor_30']],
  ['binsen', false, [2, 3, 4, 5, 7, 8, 9, 12, 13, 16, 19, 26, 64, 65, 257], ['g_marsch_floor_48']],
  ['binsen', false, [2, 4, 5, 7, 8, 9, 12, 13, 17, 19, 20, 25, 32, 33, 65, 128, 192, 257, 265], ['g_marsch_floor_49']],
  ['binsen', false, [2, 3, 4, 5, 7, 8, 9, 13, 15, 16, 18, 19, 24, 29, 32, 33, 64, 65, 128, 129, 256, 257], ['g_marsch_floor_51']],
  ['binsen', false, [2, 5, 8, 9], ['grass0']],
  ['binsen', false, [2, 3], ['grass1']],
  ['binsen', false, [17, 288], ['pu_grass_2']],
  ['binsen', false, [6, 8, 9, 18], ['pu_grass_3']],
  ['brand', false, [2, 4, 128], ['charred']],
  ['brand', false, [2, 3, 4, 5, 7, 8, 10, 15, 16, 18, 20, 21, 25, 26, 27, 29, 30, 31, 32, 64, 128, 256, 384], ['g_kraterwald_ash_33']],
  ['brand', false, [3, 9, 11, 16, 18, 19, 21, 24, 25, 26, 27, 30, 31, 33, 57, 64, 67, 81, 83, 129], ['g_kraterwald_ash_35']],
  ['brand', false, [9, 16, 17, 21, 22, 23, 26, 28, 31, 56, 65, 82], ['g_kraterwald_ash_42']],
  ['brand', false, [2, 3, 4, 5, 6, 12, 14, 15, 16, 18, 23, 24, 28, 29, 31, 64, 66, 82, 83, 132, 135, 257, 288, 389], ['g_kraterwald_ash_43']],
  ['brand', false, [3, 6, 11, 13, 14, 18, 20, 22, 26, 29, 30, 31, 32, 48, 56, 131, 195, 261, 289], ['g_kraterwald_ash_50']],
  ['brand', false, [3, 8], ['pu_charred_1']],
  ['brand', false, [8, 256], ['pu_charred_2']],
  ['brand', false, [3, 8, 9, 17, 32, 64, 193], ['pu_charred_3']],
  ['fuss', true, [2, 3, 5, 8, 9, 13, 16, 25], ['brick']],
  ['fuss', true, [8, 9], ['fac_fabrik_wall_0', 'fac_fabrik_wall_1', 'fac_fabrik_wall_2', 'fac_fabrik_wall_3', 'fac_fabrik_wall_4', 'fac_fabrik_wall_5', 'fac_wx_akademie_nacht_wall_1', 'fac_wx_akademie_wall_1', 'fac_wx_apotheke_wall_1', 'fac_wx_apotheke_wall_4', 'fac_wx_bahnhof_wall_4', 'fac_wx_bahnhof_window_0', 'fac_wx_bojenwart_wall_0', 'fac_wx_bojenwart_wall_2', 'fac_wx_bojenwart_wall_3', 'fac_wx_bojenwart_wall_4', 'fac_wx_bojenwart_window_0', 'fac_wx_bojenwart_window_2', 'fac_wx_fischhalle_wall_1', 'fac_wx_fischhalle_wall_2', 'fac_wx_fischhalle_wall_5', 'fac_wx_fischhalle_window_0', 'fac_wx_fischhalle_window_4', 'fac_wx_glocke_wall_2', 'fac_wx_glocke_wall_5', 'fac_wx_lucent_nacht_wall_4', 'fac_wx_lucent_wall_4', 'fac_wx_salzspeicher_nacht_wall_3', 'fac_wx_salzspeicher_nacht_wall_5', 'fac_wx_salzspeicher_nacht_window_2', 'fac_wx_salzspeicher_wall_3', 'fac_wx_salzspeicher_wall_5', 'fac_wx_salzspeicher_window_2', 'nmLedge', 'nmWall0', 'nmWall1']],
  ['fuss', true, [2, 3, 8, 9], ['fac_holz_wall_0', 'fac_holz_wall_1', 'fac_holz_wall_2', 'fac_holz_wall_3', 'fac_holz_wall_4', 'fac_holz_wall_5', 'fac_stein_wall_0', 'fac_stein_wall_1', 'fac_stein_wall_2', 'fac_stein_wall_3', 'fac_stein_wall_4', 'fac_stein_wall_5']],
  ['fuss', true, [2, 3, 5, 8, 9, 16], ['fac_putz_wall_0']],
  ['fuss', true, [2, 3, 5, 8, 9, 16, 17], ['fac_putz_wall_1']],
  ['fuss', true, [2, 3, 5, 6, 8, 9, 16, 17], ['fac_putz_wall_2']],
  ['fuss', true, [2, 3, 4, 9, 16], ['fac_putz_wall_3']],
  ['fuss', true, [2, 3, 8, 9, 19], ['fac_putz_wall_4']],
  ['fuss', true, [2, 3, 4, 5, 8, 9, 16, 33, 256], ['fac_putz_wall_5']],
  ['fuss', true, [4], ['fac_putz_window_0', 'fac_slum_window_5']],
  ['fuss', true, [16], ['fac_putz_window_2']],
  ['fuss', true, [4, 5, 8, 9, 12, 13, 16, 17, 129, 192], ['fac_slum_wall_0']],
  ['fuss', true, [4, 5, 8, 9, 12, 13, 16, 17, 24, 25, 32, 81, 193, 256], ['fac_slum_wall_1']],
  ['fuss', true, [4, 5, 8, 9, 16, 17, 64, 129], ['fac_slum_wall_2']],
  ['fuss', true, [4, 5, 8, 9, 12, 16, 17, 24, 25, 65, 257], ['fac_slum_wall_3']],
  ['fuss', true, [4, 5, 8, 9, 13, 16, 17, 24, 81, 96, 97], ['fac_slum_wall_4']],
  ['fuss', true, [4, 5, 6, 8, 9, 12, 16, 17], ['fac_slum_wall_5']],
  ['fuss', true, [4, 5], ['fac_slum_window_0', 'fac_slum_window_1', 'fac_slum_window_2', 'fac_slum_window_4', 'fac_slum_window_6']],
  ['fuss', true, [5], ['fac_slum_window_3']],
  ['fuss', true, [8], ['fac_wx_akademie_nacht_wall_0', 'fac_wx_akademie_nacht_wall_3', 'fac_wx_akademie_wall_0', 'fac_wx_akademie_wall_3', 'fac_wx_apotheke_wall_0', 'fac_wx_apotheke_wall_2', 'fac_wx_apotheke_wall_5', 'fac_wx_bahnhof_wall_3', 'fac_wx_bahnhof_wall_5', 'fac_wx_bahnhof_window_3', 'fac_wx_bojenwart_wall_5', 'fac_wx_bojenwart_window_3', 'fac_wx_bojenwart_window_4', 'fac_wx_bojenwart_window_5', 'fac_wx_fischerhaus_window_1', 'fac_wx_fischhalle_wall_0', 'fac_wx_fischhalle_window_5', 'fac_wx_fischhalle_window_6', 'fac_wx_glocke_wall_0', 'fac_wx_lucent_nacht_wall_0', 'fac_wx_lucent_nacht_wall_1', 'fac_wx_lucent_nacht_wall_2', 'fac_wx_lucent_wall_0', 'fac_wx_lucent_wall_1', 'fac_wx_lucent_wall_2', 'fac_wx_ratshaus_wall_1', 'fac_wx_salzspeicher_nacht_wall_0', 'fac_wx_salzspeicher_nacht_wall_2', 'fac_wx_salzspeicher_nacht_wall_4', 'fac_wx_salzspeicher_wall_0', 'fac_wx_salzspeicher_wall_2', 'fac_wx_salzspeicher_wall_4', 'fac_wx_seilerhaus_wall_1', 'fac_wx_seilerhaus_wall_3', 'fac_wx_torfschuppen_window_5', 'fac_wx_wachhaus_nacht_wall_0', 'fac_wx_wachhaus_nacht_wall_1', 'fac_wx_wachhaus_nacht_wall_2', 'fac_wx_wachhaus_wall_0', 'fac_wx_wachhaus_wall_1', 'fac_wx_wachhaus_wall_2']],
  ['fuss', true, [9], ['fac_wx_akademie_nacht_wall_4', 'fac_wx_akademie_wall_4', 'fac_wx_bahnhof_wall_0', 'fac_wx_bahnhof_wall_2', 'fac_wx_bahnhof_window_2', 'fac_wx_bojenwart_wall_1', 'fac_wx_fischerhaus_wall_2', 'fac_wx_fischerhaus_wall_4', 'fac_wx_fischerhaus_wall_5', 'fac_wx_fischhalle_wall_3', 'fac_wx_fischhalle_wall_4', 'fac_wx_fischhalle_window_1', 'fac_wx_fischhalle_window_3', 'fac_wx_lucent_nacht_wall_3', 'fac_wx_lucent_wall_3', 'fac_wx_oberstadt_nacht_wall_2', 'fac_wx_oberstadt_nacht_wall_3', 'fac_wx_oberstadt_nacht_wall_4', 'fac_wx_oberstadt_nacht_wall_5', 'fac_wx_oberstadt_wall_2', 'fac_wx_oberstadt_wall_3', 'fac_wx_oberstadt_wall_4', 'fac_wx_oberstadt_wall_5', 'fac_wx_pfahlhaus_nacht_window_4', 'fac_wx_pfahlhaus_window_4', 'fac_wx_ratshaus_wall_0', 'fac_wx_ratshaus_wall_2', 'fac_wx_ratshaus_wall_4', 'fac_wx_ratshaus_wall_5', 'fac_wx_salzspeicher_nacht_wall_1', 'fac_wx_salzspeicher_nacht_window_4', 'fac_wx_salzspeicher_nacht_window_6', 'fac_wx_salzspeicher_wall_1', 'fac_wx_salzspeicher_window_4', 'fac_wx_salzspeicher_window_6', 'fac_wx_seilerhaus_wall_0', 'fac_wx_seilerhaus_wall_2', 'fac_wx_seilerhaus_wall_4', 'fac_wx_wachhaus_nacht_wall_3', 'fac_wx_wachhaus_nacht_wall_5', 'fac_wx_wachhaus_wall_3', 'fac_wx_wachhaus_wall_5']],
  ['fuss', true, [64], ['fac_wx_fischerhaus_wall_0', 'fac_wx_torfschuppen_wall_4']],
  ['fuss', true, [65], ['fac_wx_pfahlhaus_nacht_wall_3', 'fac_wx_pfahlhaus_wall_3', 'fac_wx_schilfhuette_wall_4']],
  ['fuss', true, [128], ['fac_wx_schilfhuette_window_4']],
  ['gehweg_pflaster', false, [2, 3, 8, 9, 28, 33, 256], ['pu_walk_2']],
  ['gehweg_pflaster', false, [2, 3, 8, 9, 13, 29, 33, 256], ['pu_walk_3']],
  ['gehweg_pflaster', false, [2, 3, 8, 9, 22, 30, 31, 33, 257], ['walk0']],
  ['gehweg_pflaster', false, [2, 3, 8, 9, 31], ['walk1']],
  ['gras_matsch', false, [2, 3, 4, 5, 6, 7, 8, 9, 11, 16, 17, 23, 24, 25, 28, 32, 33, 64, 65, 128, 129, 132, 192, 256, 257, 289], ['g_marsch_mud_10']],
  ['gras_matsch', false, [2, 3, 4, 5, 7, 8, 9, 11, 12, 13, 16, 17, 18, 19, 24, 25, 27, 28, 32, 33, 64, 65, 80, 96, 128, 129, 132, 193, 256], ['g_marsch_mud_11']],
  ['gras_matsch', false, [2, 3, 4, 5, 6, 7, 9, 12, 16, 17, 19, 20, 22, 32, 33, 64, 65, 128, 129, 256, 257], ['g_marsch_mud_8']],
  ['gras_matsch', false, [2, 3, 4, 5, 6, 7, 8, 9, 12, 13, 17, 18, 24, 25, 29, 32, 33, 40, 64, 65, 67, 128, 192, 257], ['g_marsch_mud_9']],
  ['gras_matsch', false, [3, 4, 8, 10, 11, 13, 16, 130, 160, 161], ['r_torf_floor_42']],
  ['gras_matsch', false, [2, 3, 4, 5, 6, 7, 8, 9, 17, 24, 25, 57, 128, 131, 256, 320], ['r_torf_floor_43']],
  ['gras_matsch', false, [2, 3, 4, 8, 18, 40, 257], ['r_torf_floor_44']],
  ['gras_matsch', false, [2, 3, 6, 9, 11, 18, 19, 24, 25, 65, 129, 130, 135], ['r_torf_floor_45']],
  ['gras_matsch', false, [7, 8, 19, 40, 128], ['r_torf_wet_46']],
  ['gras_matsch', false, [9, 32], ['r_torf_wet_47']],
  ['kai', true, [8, 9], ['nmQuay', 'r_wexmoor_quayS_60']],
  ['kai', true, [2, 3, 4, 5, 8, 9, 16, 17, 33, 64, 128, 256], ['quay']],
  ['kai', true, [2, 3], ['r_wexmoor_quayN_58']],
  ['kalk', false, [2, 3, 4, 9, 17], ['ds_stadt_debris_5']],
  ['kalk', false, [3, 4, 8, 9, 16, 32, 128, 256], ['ds_stadt_debris_6']],
  ['kalk', false, [2, 3, 4, 5, 7, 8, 9, 16, 17, 18, 19, 23, 32, 33, 64, 65, 128, 129, 257], ['ds_stadt_floor_0']],
  ['kalk', false, [2, 3, 4, 5, 8, 9, 16, 17, 23, 32, 33, 64, 65, 129, 256, 257], ['ds_stadt_floor_1']],
  ['kalk', false, [2, 3, 4, 5, 7, 8, 9, 16, 17, 18, 19, 25, 33, 64, 65, 128, 129, 257, 289], ['pu_ds_stadt_floor_2']],
  ['kalk', false, [2, 3, 4, 5, 6, 8, 9, 13, 16, 17, 32, 33, 64, 65, 128, 129, 256, 257], ['pu_ds_stadt_floor_3']],
  ['kies', false, [2, 3, 4, 5, 8, 9, 12, 17, 33], ['ds_bruch_debris_4']],
  ['kies', false, [2, 3, 4, 5, 7, 8, 9, 16, 17, 18, 25, 32, 128, 256, 257], ['ds_bruch_debris_5']],
  ['kies', false, [2, 3, 4, 5, 6, 7, 8, 9, 12, 13, 16, 17, 18, 19, 24, 25, 32, 33, 64, 65, 128, 129, 256, 257], ['ds_bruch_floor_0', 'ds_bruch_floor_1', 'ds_bruch_floor_2']],
  ['kies', false, [2, 3, 4, 5, 6, 8, 9, 12, 16, 17, 18, 19, 24, 25, 32, 33, 64, 65, 128, 129, 256, 257], ['ds_bruch_floor_3']],
  ['kies', false, [2, 3, 4, 5, 6, 8, 9, 17, 32, 64, 129, 256], ['ds_bruch_wet_6']],
  ['kies', false, [3, 4, 5, 8, 9, 12, 16, 17, 64, 65, 129, 256, 257], ['ds_bruch_wet_7']],
  ['kies', false, [2, 3, 4, 5, 9, 16, 17, 64], ['ds_schlucht_debris_22']],
  ['kies', false, [2, 3, 4, 5, 6, 8, 9, 16, 17, 32, 33, 128, 257], ['ds_schlucht_floor_16']],
  ['kies', false, [2, 3, 4, 5, 8, 9, 16, 17, 25], ['ds_schlucht_floor_17']],
  ['kies', false, [2, 3, 4, 5, 8, 9, 16, 17, 19, 64, 129], ['ds_schlucht_floor_18']],
  ['kies', false, [2, 3, 4, 5, 8, 9, 12, 16, 17, 256], ['ds_schlucht_floor_19']],
  ['kies_gras', false, [2, 3, 5, 6, 7, 8, 9, 16, 17, 18, 19, 24, 25, 32, 33, 65, 128, 129, 132, 256, 257], ['g_kraterwald_path_17']],
  ['kies_gras', false, [2, 3, 4, 5, 6, 7, 8, 9, 13, 16, 17, 18, 19, 32, 33, 64, 65, 96, 128, 129, 192, 193, 224, 256, 257, 385], ['g_kraterwald_path_24']],
  ['kies_gras', false, [2, 3, 4, 5, 6, 7, 8, 9, 16, 17, 19, 32, 33, 65, 81, 129, 161, 256, 257, 261, 289], ['g_kraterwald_path_25']],
  ['kies_gras', false, [2, 3, 4, 5, 7, 8, 9, 12, 16, 17, 18, 19, 24, 25, 32, 49, 64, 65, 66, 80, 96, 128, 129, 192, 193, 256, 257, 289, 385], ['g_kraterwald_path_34']],
  ['kies_gras', false, [2, 10, 11, 21], ['path']],
  ['kies_gras', false, [10, 11, 20, 21, 296], ['pu_path_1']],
  ['kies_gras', false, [3, 10, 11, 15, 20, 21, 297, 480], ['pu_path_2']],
  ['kies_gras', false, [10, 11, 20, 21, 26, 288, 297], ['pu_path_3']],
  ['laibung', true, [22, 23, 28, 29], ['door', 'fac_holz_door_0', 'fac_putz_door_1']],
  ['laibung', true, [23], ['fac_fabrik_door_0', 'fac_wx_apotheke_door_1', 'fac_wx_fischerhaus_door_0', 'fac_wx_oberstadt_door_0', 'fac_wx_oberstadt_nacht_door_0', 'fac_wx_wachhaus_door_1', 'fac_wx_wachhaus_nacht_door_1']],
  ['laibung', true, [22, 23], ['fac_fabrik_door_1', 'fac_putz_door_0', 'fac_slum_door_0', 'fac_slum_door_1']],
  ['laibung', true, [22, 23, 29], ['fac_holz_door_1']],
  ['laibung', true, [23, 28, 29], ['fac_stein_door_0']],
  ['laibung', true, [22, 23, 28], ['fac_stein_door_1']],
  ['laibung', true, [22], ['fac_wx_akademie_door_1', 'fac_wx_akademie_nacht_door_1', 'fac_wx_glocke_door_1', 'fac_wx_lucent_door_1', 'fac_wx_lucent_nacht_door_1', 'fac_wx_ratshaus_door_1', 'fac_wx_seilerhaus_door_1']],
  ['laibung', true, [20], ['fac_wx_bahnhof_door_0', 'fac_wx_fischerhaus_door_1', 'fac_wx_schilfhuette_door_0', 'fac_wx_torfschuppen_door_1']],
  ['laibung', true, [21], ['fac_wx_bojenwart_door_0', 'fac_wx_fischhalle_door_1', 'fac_wx_pfahlhaus_door_0', 'fac_wx_pfahlhaus_nacht_door_0']],
  ['laibung', true, [20, 22], ['fac_wx_fischhalle_door_0', 'fac_wx_salzspeicher_door_0', 'fac_wx_salzspeicher_nacht_door_0']],
  ['laibung', true, [2, 4, 5, 6, 16, 17, 18], ['wallDoor']],
  ['pflaster_gras', false, [2, 4, 5, 8, 9, 16, 17, 64, 129], ['altmarkt_floor_cobble_1']],
  ['pflaster_gras', false, [2, 3, 8, 16, 65, 129], ['altmarkt_floor_cobble_2']],
  ['pflaster_gras', false, [3, 4, 8, 9, 17, 33, 65, 128, 129, 256], ['altmarkt_floor_cobble_3']],
  ['pflaster_gras', false, [4, 5, 8, 9, 11, 16, 17, 96, 128, 129, 385], ['cobble0']],
  ['pflaster_gras', false, [2, 3, 8, 9, 10, 11, 16, 17, 64, 65, 96, 128, 192, 257], ['cobble1']],
  ['pflaster_gras', false, [3, 4, 9, 11, 16, 17, 64, 65, 384], ['cobble2']],
  ['pflaster_gras', false, [2, 3, 4, 5, 8, 9, 10, 16, 17, 32], ['cobble3']],
  ['pflaster_gras', false, [2, 3, 4, 5, 9, 16, 17], ['pu_altmarkt_floor_3']],
  ['pflaster_gras', false, [2, 3, 4, 5, 8, 9, 17, 32, 64, 129, 257, 289], ['r_oberstadt_floor_48']],
  ['pflaster_gras', false, [2, 3, 4, 8, 9, 16, 17, 32, 33, 65, 129, 257, 289], ['r_oberstadt_floor_49']],
  ['pflaster_gras', false, [32], ['r_oberstadt_floor_50']],
  ['pflaster_gras', false, [2], ['r_oberstadt_floor_51']],
  ['planken_wasser', false, [16, 17, 129, 257], ['bridgeLeft']],
  ['planken_wasser', false, [4, 5, 32, 65], ['bridgeRight']],
  ['planken_wasser', false, [2, 3, 7, 13, 19], ['g_marsch_wood_16']],
  ['planken_wasser', false, [4, 18, 19], ['g_marsch_wood_17']],
  ['planken_wasser', false, [2, 19, 24], ['g_marsch_wood_18']],
  ['planken_wasser', false, [24, 129], ['planks0']],
  ['planken_wasser', false, [9, 13, 16, 24, 25, 64, 128], ['planks1']],
  ['planken_wasser', false, [4, 8, 12, 13, 19], ['pu_g_marsch_wood_3']],
  ['planken_wasser', false, [9, 13, 65], ['pu_planks_2']],
  ['planken_wasser', false, [4, 8, 17, 128], ['pu_planks_3']],
  ['planken_wasser', false, [2, 160, 225, 289], ['pu_w_altstadt_wood_1']],
  ['planken_wasser', false, [8, 11, 65, 96, 130], ['pu_w_altstadt_wood_2']],
  ['planken_wasser', false, [3, 9, 11, 41, 256, 384], ['pu_w_altstadt_wood_3']],
  ['planken_wasser', false, [5, 16, 17], ['r_wexmoor_bridge_52']],
  ['planken_wasser', false, [2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 16, 17, 24, 33, 56, 57, 65, 128, 129, 134, 265, 297], ['r_wexmoor_floor_0']],
  ['planken_wasser', false, [2, 3, 4, 5, 6, 8, 9, 10, 11, 13, 16, 17, 25, 33, 40, 65, 128, 129, 134, 256, 297], ['r_wexmoor_floor_1']],
  ['planken_wasser', false, [2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 16, 17, 18, 24, 25, 32, 33, 64, 128, 135, 194, 256, 257, 296], ['r_wexmoor_floor_2']],
  ['planken_wasser', false, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 16, 17, 18, 19, 24, 32, 40, 64, 65, 128, 194, 269], ['r_wexmoor_floor_3']],
  ['planken_wasser', false, [20, 21], ['r_wexmoor_wood_4']],
  ['planken_wasser', false, [21], ['r_wexmoor_wood_5', 'r_wexmoor_wood_7']],
  ['planken_wasser', false, [20, 21, 29], ['r_wexmoor_wood_6']],
  ['planken_wasser', false, [2, 5, 8, 17, 64, 96, 128, 224, 256, 257, 288, 384], ['s_salzwatt_path_24']],
  ['planken_wasser', false, [3, 4, 17, 32, 33, 64, 67, 133, 160, 256, 297, 320], ['s_salzwatt_path_25']],
  ['planken_wasser', false, [3, 4, 5, 11, 33, 41, 49, 65, 97, 128, 131, 256, 288, 352, 384, 448], ['s_salzwatt_path_26']],
  ['planken_wasser', false, [2, 8, 9, 10, 11, 16, 129, 130, 131, 193, 256, 289, 296, 320, 480], ['s_salzwatt_path_27']],
  ['planken_wasser', false, [16, 17, 33, 80, 128, 129, 256, 261], ['w_altstadt_bridge_30']],
  ['planken_wasser', false, [10, 65, 257], ['w_altstadt_wood_29']],
  ['salz', false, [2, 3, 4, 5, 6, 8, 9, 16, 18, 20, 22, 24, 25, 40, 257, 264], ['s_salzwatt_debris_22']],
  ['salz', false, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 28, 29, 32, 33, 40, 41, 48, 49, 56, 57, 64, 65, 67, 80, 81, 83, 96, 97, 128, 129, 130, 131, 133, 135, 160, 161, 192, 193, 194, 195, 256, 257, 260, 261, 264, 265, 268, 289, 296, 320, 353, 385], ['s_salzwatt_floor_0']],
  ['salz', false, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 16, 17, 18, 19, 20, 21, 23, 24, 25, 31, 32, 33, 40, 41, 48, 56, 57, 64, 65, 66, 67, 82, 96, 128, 129, 130, 131, 132, 133, 160, 161, 192, 193, 194, 195, 256, 257, 260, 261, 264, 265, 268, 269, 289, 321, 385, 416], ['s_salzwatt_floor_1']],
  ['salz', false, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 40, 41, 49, 56, 64, 65, 66, 67, 80, 81, 82, 83, 96, 112, 128, 129, 130, 131, 132, 133, 134, 135, 161, 192, 193, 194, 195, 256, 257, 260, 261, 264, 288, 289, 297, 320, 384, 449], ['s_salzwatt_floor_2']],
  ['salz', false, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 16, 17, 18, 19, 21, 23, 24, 25, 27, 29, 30, 32, 33, 40, 49, 56, 64, 65, 67, 80, 81, 82, 97, 128, 129, 130, 131, 133, 192, 256, 257, 260, 261, 265, 268, 289, 320, 385, 389, 449, 480], ['s_salzwatt_floor_3']],
  ['salz', false, [2, 3, 4, 8, 9, 10, 16, 22, 24, 32, 66, 67, 96, 128, 160, 256], ['s_salzwatt_sand_4']],
  ['salz', false, [4, 5, 12, 16, 32, 64, 66, 132, 257], ['s_salzwatt_sand_5']],
  ['salz', false, [2, 4, 5, 8, 10, 14, 16, 20, 24, 40, 66, 128, 160, 264, 416], ['s_salzwatt_sand_6']],
  ['salz', false, [2, 4, 5, 8, 16, 18, 20, 21, 26, 32, 65, 66, 81, 128, 130, 256, 264, 296], ['s_salzwatt_sand_7']],
  ['salz', false, [5, 6, 7, 8, 9, 16, 17, 18, 24, 32, 40, 129, 224, 256, 260, 320], ['w_altstadt_debris_22']],
  ['salz', false, [2, 3, 4, 5, 6, 7, 8, 9, 10, 13, 16, 17, 20, 23, 24, 25, 28, 32, 33, 40, 49, 64, 65, 66, 67, 80, 128, 129, 131, 133, 192, 256, 257, 260, 265], ['w_altstadt_floor_0']],
  ['salz', false, [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 19, 21, 24, 25, 29, 32, 33, 40, 41, 48, 64, 65, 67, 81, 97, 128, 129, 130, 131, 133, 160, 161, 192, 256, 257, 289, 320, 384, 385, 417], ['w_altstadt_floor_1']],
  ['salz', false, [2, 3, 4, 5, 7, 8, 9, 10, 11, 13, 16, 17, 19, 20, 24, 25, 28, 32, 33, 40, 41, 49, 64, 65, 66, 67, 80, 96, 97, 128, 129, 131, 132, 133, 161, 192, 256, 257, 269, 288, 320, 385], ['w_altstadt_floor_2']],
  ['salz', false, [2, 3, 4, 5, 6, 8, 9, 10, 11, 13, 16, 17, 18, 21, 22, 24, 25, 26, 29, 32, 33, 49, 64, 65, 66, 67, 81, 128, 129, 130, 131, 160, 256, 257, 261, 264, 385], ['w_altstadt_floor_3']],
  ['sims', true, [4, 8, 9, 16, 33, 64, 129, 256], ['b_auktion_wallTop_3', 'q_kajuete_wallTop_8', 'r_lucent_wallTop_12']],
  ['sims', true, [4, 8, 9, 33, 64, 128, 256, 288], ['b_interieur_wallTop_24']],
  ['sims', true, [4, 8, 9, 17, 21, 32, 64, 129, 192, 256, 257, 289], ['b_interieur_wallTop_25']],
  ['sims', true, [4, 8, 9, 16, 21, 33, 65, 129, 192, 257, 289], ['b_interieur_wallTop_26']],
  ['sims', true, [4, 8, 9, 16, 20, 33, 64, 128, 193, 257, 288, 289], ['b_keller_wallTop_28']],
  ['sims', true, [8, 9, 16], ['b_sanatorium_wallTop_10', 'gaskanaele_wallTop_wall_11', 's_lichtlose_wallTop_15', 's_salz_wallTop_11', 'sternwarte_wallTop_wall_6']],
  ['sims', true, [8, 9, 257], ['b_sanatorium_wallTop_11', 'sternwarte_wallTop_wall_7']],
  ['sims', true, [9, 20, 33, 128, 289], ['b_sanatorium_wallTop_8']],
  ['sims', true, [4, 9, 64, 192], ['b_sanatorium_wallTop_9']],
  ['sims', true, [8, 9], ['cryptTop', 'ds_innen_wallTop_8', 'ds_teesaal_wallTop_12', 'ds_zug_wallTop_31', 'j_giesserei_wallTop_8', 'j_giesserei_wallTop_9', 'j_resonanzkammer_wallTop_16', 'j_resonanzkammer_wallTop_17', 'j_resonanzkammer_wallTop_19', 'j_resonanzkammer_wallTop_20', 'j_resonanzkammer_wallTop_22', 'j_resonanzkammer_wallTop_23', 'k_atelier_wallTop_32', 'k_ballsaal_mirrorTop_33', 'k_ballsaal_wallTop_14', 'k_ballsaal_wallTop_15', 'k_spiegelkabinett_wallTop_11', 'k_spiegelkabinett_wallTop_12', 'k_spiegelkabinett_wallTop_14', 'k_spiegelkabinett_wallTop_15', 'm_traumkeller_wallTop_10', 'm_traumkeller_wallTop_8', 'm_waisenhaus_wallTop_25', 'pu_cryptTop_2', 'schlachthof_wallTop_wall_10']],
  ['sims', true, [9, 16, 33, 64], ['d_wohnung_wallTop_48']],
  ['sims', true, [4, 8, 9, 256, 296], ['d_wohnung_wallTop_49']],
  ['sims', true, [8, 9, 21, 129, 192], ['d_wohnung_wallTop_50']],
  ['sims', true, [8, 9, 12, 13, 24, 25, 28, 29, 40, 41, 264, 265], ['ds_bruch_wallTop_8']],
  ['sims', true, [9], ['ds_schlucht_wallTop_20', 'j_resonanzkammer_wallTop_21', 'k_ballsaal_curtainTop_35', 'k_spiegelkabinett_wallTop_13']],
  ['sims', true, [8, 9, 13, 25, 29], ['ds_stadt_wallTop_8']],
  ['sims', true, [4, 5, 8, 9, 12, 13, 24, 40, 129, 132, 133, 264, 265], ['g_katakomben_wallTop_8']],
  ['sims', true, [4, 8, 9, 128, 256], ['gaskanaele_wallTop_wall_10']],
  ['sims', true, [5, 8, 9, 32, 33, 65, 257], ['gaskanaele_wallTop_wall_8']],
  ['sims', true, [8, 9, 17], ['gaskanaele_wallTop_wall_9']],
  ['sims', true, [8, 9, 33, 128], ['j_giesserei_wallTop_4', 's_salz_wallTop_8']],
  ['sims', true, [4, 8, 9, 17, 64, 257], ['j_giesserei_wallTop_5']],
  ['sims', true, [8, 9, 33], ['j_haus_vey_wallTop_17', 's_lichtlose_wallTop_12']],
  ['sims', true, [4, 8, 9, 64, 193, 288], ['j_haus_vey_wallTop_18']],
  ['sims', true, [8, 9, 16, 129], ['j_haus_vey_wallTop_21']],
  ['sims', true, [8, 9, 20, 257], ['j_haus_vey_wallTop_22']],
  ['sims', true, [33], ['j_resonanzkammer_wallDark_32', 'm_traumkeller_wallDark_46']],
  ['sims', true, [4, 64, 129], ['j_resonanzkammer_wallDark_33']],
  ['sims', true, [16, 256], ['j_resonanzkammer_wallDark_38']],
  ['sims', true, [8], ['j_resonanzkammer_wallTop_18', 'k_ballsaal_mirrorTop_32', 'k_spiegelkabinett_wallTop_10']],
  ['sims', true, [16], ['k_atelier_skylight_48']],
  ['sims', true, [4], ['k_atelier_skylight_51']],
  ['sims', true, [17, 193, 256], ['k_atelier_wallDark_27']],
  ['sims', true, [128], ['k_atelier_wallDark_28']],
  ['sims', true, [4, 20, 33, 64, 288], ['k_atelier_wallDark_30']],
  ['sims', true, [8, 9, 128], ['k_atelier_wallTop_35']],
  ['sims', true, [8, 9, 64], ['k_atelier_wallTop_36']],
  ['sims', true, [16, 129], ['k_ballsaal_wallSide_48']],
  ['sims', true, [4, 33, 64, 256], ['k_ballsaal_wallSide_49']],
  ['sims', true, [4, 8, 9, 33, 64], ['k_spiegelkabinett_wallTop_8', 'm_kontor_wallTop_18']],
  ['sims', true, [8, 9, 16, 129, 257], ['k_spiegelkabinett_wallTop_9', 'm_kontor_cellarTop_31']],
  ['sims', true, [8, 9, 21], ['m_kontor_wallTop_16']],
  ['sims', true, [8, 9, 192, 288], ['m_kontor_wallTop_17']],
  ['sims', true, [4, 64], ['m_traumkeller_wallDark_45']],
  ['sims', true, [16, 129, 256], ['m_traumkeller_wallDark_47']],
  ['sims', true, [8, 9, 12, 24, 25, 193, 257], ['m_waisenhaus_wallTop_24']],
  ['sims', true, [8, 9, 12, 28], ['m_waisenhaus_wallTop_26']],
  ['sims', true, [8, 9, 16, 20, 25, 33, 128], ['m_waisenhaus_wallTop_27']],
  ['sims', true, [4, 9, 64, 288], ['m_waisenhaus_wallTop_28']],
  ['sims', true, [8, 9, 16, 17, 256], ['o_kreide_wallTop_16', 'o_waage_wallTop_17']],
  ['sims', true, [8, 9, 128, 257], ['o_kreide_wallTop_17', 'o_waage_wallTop_20']],
  ['sims', true, [4, 8, 9, 33, 64, 128], ['o_kreide_wallTop_21', 'o_waage_wallTop_21']],
  ['sims', true, [8, 9, 16, 17, 128, 256], ['o_russ_wallTop_16']],
  ['sims', true, [4, 8, 9, 33, 64, 129], ['o_russ_wallTop_17', 'tavern_wallTop_wall_0']],
  ['sims', true, [4, 8, 9, 16, 64, 129, 256], ['pu_cryptTop_1']],
  ['sims', true, [8, 33], ['pu_cryptTop_3']],
  ['sims', true, [2, 3, 4, 5, 8, 9, 16, 17, 21, 32, 33, 64, 65, 128, 129, 192, 193, 256, 257, 288], ['pu_wallTop_1']],
  ['sims', true, [3, 4, 5, 8, 9, 16, 17, 32, 33, 64, 65, 128, 129, 192, 193, 256, 257, 288], ['pu_wallTop_2']],
  ['sims', true, [3, 4, 5, 8, 9, 16, 17, 32, 33, 64, 65, 128, 129, 192, 193, 256, 257, 260, 288], ['pu_wallTop_3']],
  ['sims', true, [4, 8, 9, 16, 17, 20, 32, 33, 64, 128, 129, 256, 257, 289], ['r_akademie_wallTop_4']],
  ['sims', true, [8, 9, 24, 40], ['r_leuchtturm_wallTop_8']],
  ['sims', true, [4, 5, 8, 9, 16, 17, 21, 33, 64, 128, 129, 192, 193, 257, 288], ['r_wachhaus_wallTop_20']],
  ['sims', true, [4, 8, 9, 17, 33, 64, 128, 257], ['r_zelle_wallTop_28']],
  ['sims', true, [4, 8, 9, 64, 129], ['s_lichtlose_wallTop_13', 's_salz_wallTop_9']],
  ['sims', true, [8, 9, 256], ['s_lichtlose_wallTop_14']],
  ['sims', true, [8, 9, 17, 256], ['s_salz_wallTop_10']],
  ['sims', true, [8, 9, 20], ['schlachthof_wallTop_wall_11']],
  ['sims', true, [8, 9, 16, 33, 192], ['schlachthof_wallTop_wall_8']],
  ['sims', true, [4, 8, 9, 64, 128, 257], ['schlachthof_wallTop_wall_9']],
  ['sims', true, [9, 33, 128], ['sternwarte_wallTop_wall_4']],
  ['sims', true, [4, 8, 9, 64], ['sternwarte_wallTop_wall_5']],
  ['sims', true, [8, 9, 16, 256], ['tavern_wallTop_wall_3']],
  ['sims', true, [4, 8, 9, 16, 17, 32, 33, 64, 128, 129, 256, 257], ['theater_wallTop_backstage_0']],
  ['sims', true, [8, 9, 32, 33, 64, 129, 256], ['uhrturm_wallTop_wall_12']],
  ['sims', true, [4, 8, 9, 16, 64, 129, 257], ['uhrturm_wallTop_wall_13']],
  ['sims', true, [5, 8, 9, 17, 256], ['uhrturm_wallTop_wall_14']],
  ['sims', true, [4, 8, 9, 16, 64, 129], ['uhrturm_wallTop_wall_15']],
  ['sims', true, [4, 8, 9, 16, 20, 33, 64, 129, 192, 256, 296], ['v_glocke_wallTop_4']],
  ['sims', true, [3, 4, 5, 8, 9, 16, 17, 21, 32, 33, 64, 65, 128, 129, 193, 256, 257], ['wallTop']],
  ['sims', true, [8, 9, 33, 64, 128], ['warehouse_wallTop_tile_16']],
  ['sims', true, [4, 8, 9, 16, 256], ['warehouse_wallTop_tile_17']],
  ['sims', true, [8, 9, 16, 17, 129, 257], ['warehouse_wallTop_tile_18']],
  ['sockel', false, [3, 4, 8, 13, 16, 17], ['b_auktion_floor_0']],
  ['sockel', false, [3, 8, 17, 64], ['b_auktion_floor_1']],
  ['sockel', false, [2, 4, 8, 9, 25], ['b_auktion_floor_2']],
  ['sockel', false, [2, 3, 4, 5, 6, 8, 9, 11, 12, 13, 16, 17, 19, 25, 33, 64, 65, 256, 384], ['b_interieur_floor_10']],
  ['sockel', false, [2, 3, 4, 5, 7, 8, 9, 10, 11, 13, 16, 17, 18, 21, 25, 97, 129, 384, 385], ['b_interieur_floor_8']],
  ['sockel', false, [2, 3, 4, 5, 6, 7, 8, 9, 12, 13, 16, 17, 18, 25, 33, 64, 97, 129, 288], ['b_interieur_floor_9']],
  ['sockel', false, [2, 3, 4, 5, 7, 8, 9, 12, 13, 17, 24, 25, 64], ['b_keller_floor_0']],
  ['sockel', false, [2, 3, 5, 8, 9, 10, 16, 96, 128], ['b_keller_floor_1']],
  ['sockel', false, [2, 3, 4, 8, 9, 16, 24, 128, 384], ['b_keller_floor_16']],
  ['sockel', false, [2, 3, 4, 8, 9, 12, 13, 16, 19], ['b_keller_floor_17']],
  ['sockel', false, [2, 3, 5, 6, 8, 9, 16, 17], ['b_keller_floor_8']],
  ['sockel', false, [2, 3, 4, 7, 8, 9, 18, 33, 96, 257], ['b_keller_floor_9']],
  ['sockel', false, [2, 3, 5, 8, 12, 16, 17, 19, 96], ['b_sanatorium_floor_1']],
  ['sockel', false, [2, 3, 4, 5, 8, 9, 11, 13, 16, 17, 25, 128, 384], ['b_sanatorium_floor_4']],
  ['sockel', false, [2, 3, 4, 5, 6, 8, 9, 16, 65], ['b_sanatorium_floor_5']],
  ['sockel', false, [2, 4, 5, 6, 9, 16, 17, 24], ['b_sanatorium_floor_6']],
  ['sockel', false, [2, 3, 4, 8, 10, 16], ['d_wohnung_floor_0']],
  ['sockel', false, [3, 4, 5, 8, 9, 16, 17, 25, 65, 97, 128], ['d_wohnung_floor_1']],
  ['sockel', false, [2, 3, 4, 5, 8, 9, 16, 17, 33, 64, 65, 256, 257], ['ds_innen_floor_0', 'pu_ds_zug_floor_3']],
  ['sockel', false, [2, 3, 4, 5, 8, 9, 12, 17, 129], ['ds_innen_floor_1']],
  ['sockel', false, [2, 3, 4, 8, 9, 16, 17, 32, 33, 129], ['ds_innen_floor_3']],
  ['sockel', false, [2, 3, 4, 5, 6, 8, 9, 16, 17, 33, 129], ['ds_teesaal_carpet_6']],
  ['sockel', false, [2, 3, 5, 7, 8, 9, 16, 17, 256], ['ds_teesaal_carpet_7']],
  ['sockel', false, [2, 3, 4, 5, 8, 9, 16, 17, 24, 129], ['ds_teesaal_floor_0']],
  ['sockel', false, [2, 3, 4, 5, 8, 9, 32], ['ds_teesaal_floor_1']],
  ['sockel', false, [2, 3, 5, 8, 9, 12, 19, 64, 256], ['ds_teesaal_floor_2']],
  ['sockel', false, [2, 3, 5, 8, 9, 16, 17, 19], ['ds_teesaal_floor_3']],
  ['sockel', false, [2, 3, 4, 5, 8, 9, 16, 17, 33, 64, 129, 256], ['ds_zug_floor_0']],
  ['sockel', false, [2, 3, 4, 5, 8, 9, 12, 16, 17, 32, 33, 64, 129], ['ds_zug_floor_1']],
  ['sockel', false, [2, 3, 5, 6, 7, 8, 9, 12, 16, 17, 18, 19, 25, 32, 64, 65, 128, 129, 256, 257], ['g_katakomben_floor_0']],
  ['sockel', false, [2, 3, 4, 5, 6, 7, 8, 9, 13, 16, 17, 18, 24, 33, 64, 65, 128, 129, 256, 257], ['g_katakomben_floor_37']],
  ['sockel', false, [2, 3, 4, 5, 6, 7, 8, 9, 16, 17, 19, 24, 25, 32, 33, 64, 65, 128, 129, 257], ['g_katakomben_floor_4']],
  ['sockel', false, [2, 3, 4, 5, 6, 7, 8, 9, 16, 17, 24, 32, 33, 64, 129, 257], ['g_katakomben_floor_40']],
  ['sockel', false, [2, 3, 4, 5, 6, 8, 9, 12, 16, 17, 25, 33, 65, 128, 129, 256, 257], ['g_katakomben_floor_42']],
  ['sockel', false, [2, 3, 4, 5, 7, 8, 9, 12, 13, 16, 17, 32, 33, 64, 65, 129, 256, 257], ['g_katakomben_floor_43']],
  ['sockel', false, [2, 3, 4, 5, 6, 8, 9, 12, 16, 17, 18, 19, 25, 32, 33, 64, 65, 128, 256, 257], ['g_katakomben_floor_49']],
  ['sockel', false, [2, 3, 4, 5, 8, 9, 12, 16, 17, 18, 19, 24, 25, 32, 33, 64, 65, 128, 129, 257], ['g_katakomben_floor_5']],
  ['sockel', false, [2, 3, 4, 5, 6, 7, 8, 9, 16, 17, 24, 25, 32, 64, 65, 128, 257], ['g_katakomben_floor_51']],
  ['sockel', false, [2, 3, 4, 5, 6, 8, 9, 13, 16, 17, 24, 25, 32, 64, 65, 129, 256, 257], ['g_katakomben_floor_6']],
  ['sockel', false, [2, 3, 4, 5, 8, 9, 12, 13, 16, 18, 24, 64, 129, 256, 257], ['g_katakomben_moss_1']],
  ['sockel', false, [2, 3, 4, 7, 8, 9, 16, 17, 24, 32, 33, 65, 128, 129], ['g_katakomben_moss_38']],
  ['sockel', false, [2, 3, 8, 9, 17], ['gaskanaele_floor_floor_0']],
  ['sockel', false, [2, 3, 8, 9, 18], ['gaskanaele_floor_floor_1']],
  ['sockel', false, [2, 3, 7, 8, 9, 12, 16, 17, 18], ['gaskanaele_floor_floor_2']],
  ['sockel', false, [2, 3, 6, 8, 9, 17, 65, 129], ['gaskanaele_floor_floor_3']],
  ['sockel', false, [2, 3, 4, 5, 8, 9, 16, 256], ['gaskanaele_floor_floor_4']],
  ['sockel', false, [2, 3, 4, 8, 9], ['gaskanaele_floor_floor_5']],
  ['sockel', false, [2, 3, 4, 5, 8, 9, 17, 25, 32], ['gaskanaele_floor_floor_6']],
  ['sockel', false, [2, 3, 4, 8, 9, 16], ['j_giesserei_floor_0', 'schlachthof_floor_floor_3']],
  ['sockel', false, [2, 3, 4, 5, 8, 9, 16, 17], ['j_giesserei_floor_1', 'k_ballsaal_floor_0', 'k_ballsaal_floor_1', 'm_waisenhaus_floor_1']],
  ['sockel', false, [2, 3, 5, 8, 9, 12, 16, 17], ['j_giesserei_floor_2']],
  ['sockel', false, [2, 4, 5, 7, 8, 9, 16, 19, 25, 64], ['j_giesserei_floor_3']],
  ['sockel', false, [2, 8, 17], ['j_giesserei_sand_56']],
  ['sockel', false, [2, 8], ['j_giesserei_sand_57', 'q_kajuete_wet_7']],
  ['sockel', false, [5], ['j_giesserei_slag_52', 'm_kontor_wet_27', 'pu_o_russ_ash_2']],
  ['sockel', false, [8], ['j_giesserei_slag_53', 'o_kreide_chalk_15', 'o_russ_ash_6', 's_lichtlose_ash_6']],
  ['sockel', false, [8, 128], ['j_giesserei_slag_55']],
  ['sockel', false, [3, 4, 5, 8, 17, 24], ['j_haus_vey_floor_0']],
  ['sockel', false, [4, 8, 16], ['j_haus_vey_floor_1']],
  ['sockel', false, [3, 4, 5, 9, 17, 25], ['j_haus_vey_floor_5']],
  ['sockel', false, [2, 4, 8, 18], ['j_haus_vey_floor_56']],
  ['sockel', false, [2, 3, 5, 8, 9, 16, 96], ['j_haus_vey_floor_57']],
  ['sockel', false, [2, 3, 4, 5, 9, 16, 17, 64], ['j_haus_vey_floor_6']],
  ['sockel', false, [2, 5, 16, 17], ['j_haus_vey_floor_61']],
  ['sockel', false, [2, 12, 13, 16, 17, 385], ['j_haus_vey_floor_62']],
  ['sockel', false, [129], ['j_haus_vey_wear_4']],
  ['sockel', false, [5, 16], ['j_haus_vey_wear_58']],
  ['sockel', false, [10], ['j_haus_vey_wear_60']],
  ['sockel', false, [9, 17], ['j_haus_vey_wear_63']],
  ['sockel', false, [3, 5, 8, 16, 17], ['j_resonanzkammer_floor_0']],
  ['sockel', false, [2, 3, 8], ['j_resonanzkammer_floor_15']],
  ['sockel', false, [2, 3, 5, 16, 25], ['j_resonanzkammer_floor_56']],
  ['sockel', false, [5, 8, 9, 16, 17, 19], ['j_resonanzkammer_floor_63']],
  ['sockel', false, [2, 3, 5, 9, 12, 16, 64, 128], ['j_resonanzkammer_floor_7']],
  ['sockel', false, [3, 4, 5, 6, 8, 9, 16, 17], ['j_resonanzkammer_floor_8']],
  ['sockel', false, [3, 5, 17], ['k_atelier_dark_4', 'm_traumkeller_threads_7']],
  ['sockel', false, [2, 3, 5, 8, 9, 17, 385], ['k_atelier_dark_5']],
  ['sockel', false, [4, 5, 8, 12, 16, 17, 18, 24], ['k_atelier_dark_6']],
  ['sockel', false, [2, 5, 9, 16, 17], ['k_atelier_dark_7']],
  ['sockel', false, [2, 3, 4, 5, 8, 9, 12, 16, 65], ['k_atelier_floor_0']],
  ['sockel', false, [8, 16, 17], ['k_atelier_floor_1']],
  ['sockel', false, [4, 5], ['k_atelier_stain_11']],
  ['sockel', false, [9], ['k_atelier_stain_14', 'k_ballsaal_carpet_27', 'k_ballsaal_carpet_29', 'k_spiegelkabinett_floor_52', 'o_kreide_chalk_11', 'pu_o_russ_ash_3', 'r_leuchtturm_glow_27', 'schlachthof_wet_wet_floor_3']],
  ['sockel', false, [64, 128], ['k_ballsaal_carpet_28']],
  ['sockel', false, [3, 5, 8, 9, 16, 17], ['k_ballsaal_floor_2']],
  ['sockel', false, [2], ['k_spiegelkabinett_chalk_41', 'k_spiegelkabinett_chalk_47', 'o_kreide_chalk_5']],
  ['sockel', false, [3], ['k_spiegelkabinett_chalk_43', 'r_leuchtturm_glow_26']],
  ['sockel', false, [2, 3], ['k_spiegelkabinett_chalk_45']],
  ['sockel', false, [5, 16, 17], ['k_spiegelkabinett_floor_0']],
  ['sockel', false, [3, 8], ['k_spiegelkabinett_floor_1']],
  ['sockel', false, [2, 3, 4, 8, 16, 129], ['k_spiegelkabinett_floor_2']],
  ['sockel', false, [5, 9], ['k_spiegelkabinett_floor_3']],
  ['sockel', false, [2, 3, 4, 8, 9, 17], ['k_spiegelkabinett_floor_4']],
  ['sockel', false, [2, 12, 16, 25], ['k_spiegelkabinett_floor_48']],
  ['sockel', false, [2, 3, 8, 9, 16], ['k_spiegelkabinett_floor_5']],
  ['sockel', false, [2, 5, 9, 16], ['k_spiegelkabinett_floor_50']],
  ['sockel', false, [2, 8, 9, 16], ['k_spiegelkabinett_floor_54']],
  ['sockel', false, [2, 3, 5, 64], ['k_spiegelkabinett_floor_7']],
  ['sockel', false, [2, 3, 4, 5, 8, 9, 16, 17, 64], ['m_kontor_floor_0']],
  ['sockel', false, [2, 3, 5, 8, 9, 16, 17, 97, 129], ['m_kontor_floor_1']],
  ['sockel', false, [2, 3, 8, 16, 25], ['m_kontor_floor_2']],
  ['sockel', false, [2, 4, 5, 6, 9, 10, 13, 16, 17, 19], ['m_kontor_floor_3']],
  ['sockel', false, [5, 6, 8, 16], ['m_kontor_stone_24']],
  ['sockel', false, [3, 4, 8, 17], ['m_kontor_stone_25']],
  ['sockel', false, [2, 4, 19, 385], ['m_kontor_stone_26']],
  ['sockel', false, [16, 17], ['m_kontor_stone_28']],
  ['sockel', false, [2, 5, 9, 12, 16], ['m_kontor_stone_29']],
  ['sockel', false, [2, 4, 9, 16, 17], ['m_kontor_stone_30']],
  ['sockel', false, [2, 5], ['m_kontor_wet_41']],
  ['sockel', false, [4, 5, 24], ['m_kontor_wet_43']],
  ['sockel', false, [3, 8, 24], ['m_traumkeller_floor_0']],
  ['sockel', false, [2, 3, 5, 8, 16], ['m_traumkeller_floor_1']],
  ['sockel', false, [2, 4, 9], ['m_traumkeller_floor_2']],
  ['sockel', false, [2, 3, 129], ['m_traumkeller_floor_22']],
  ['sockel', false, [2, 3, 8, 13, 16, 64], ['m_traumkeller_floor_23']],
  ['sockel', false, [3, 4, 5, 6, 8, 9, 16], ['m_traumkeller_floor_3']],
  ['sockel', false, [2, 16], ['m_traumkeller_floor_30']],
  ['sockel', false, [5, 8, 16, 19], ['m_traumkeller_floor_31']],
  ['sockel', false, [3, 5, 9, 17], ['m_traumkeller_threads_35']],
  ['sockel', false, [3, 5], ['m_traumkeller_threads_4']],
  ['sockel', false, [8, 17], ['m_traumkeller_threads_6']],
  ['sockel', false, [4, 5, 8, 9, 16, 17, 18, 384], ['m_waisenhaus_dorm_10']],
  ['sockel', false, [2, 4, 5, 8, 9, 16, 17], ['m_waisenhaus_dorm_11', 'pu_k_atelier_floor_3']],
  ['sockel', false, [2, 3, 4, 5, 9, 12, 17], ['m_waisenhaus_dorm_8']],
  ['sockel', false, [2, 3, 5, 6, 8, 17, 24, 385], ['m_waisenhaus_dorm_9']],
  ['sockel', false, [2, 3, 4, 5, 10, 11, 16, 17, 65, 96, 129], ['m_waisenhaus_floor_0']],
  ['sockel', false, [2, 3, 4, 5, 7, 8, 16, 17], ['m_waisenhaus_floor_2']],
  ['sockel', false, [2, 4, 5, 9, 12, 16, 17, 19, 25, 96], ['m_waisenhaus_floor_3']],
  ['sockel', false, [8, 9], ['o_kreide_chalk_12']],
  ['sockel', false, [2, 3, 5, 8, 16, 17, 24, 128], ['o_kreide_floor_0']],
  ['sockel', false, [2, 3, 4, 5, 8, 9, 13, 16, 17, 65], ['o_kreide_floor_1']],
  ['sockel', false, [2, 3, 4, 5, 8, 9, 12, 16, 64, 129], ['o_kreide_floor_2']],
  ['sockel', false, [2, 4, 5, 8, 9, 16, 17, 24], ['o_kreide_floor_3']],
  ['sockel', false, [2, 3, 5, 8, 16, 24], ['o_russ_floor_0', 's_salz_floor_0']],
  ['sockel', false, [2, 3, 4, 5, 6, 8, 9, 13, 16, 17, 129], ['o_russ_floor_1']],
  ['sockel', false, [2, 3, 4, 5, 6, 8, 9, 12, 16, 64, 65, 129], ['o_russ_floor_2', 's_salz_floor_2']],
  ['sockel', false, [2, 4, 5, 8, 9, 16, 17, 19, 24], ['o_russ_floor_3', 'o_waage_floor_3']],
  ['sockel', false, [2, 3, 5, 8, 16, 17, 24], ['o_waage_floor_0']],
  ['sockel', false, [2, 3, 4, 5, 8, 9, 13, 17], ['o_waage_floor_1']],
  ['sockel', false, [2, 3, 4, 5, 6, 8, 9, 12, 16], ['o_waage_floor_2']],
  ['sockel', false, [4, 9, 16], ['o_waage_wet_4']],
  ['sockel', false, [8, 9, 16], ['o_waage_wet_7']],
  ['sockel', false, [2, 3, 4, 5, 8, 16, 128], ['pu_b_auktion_floor_3']],
  ['sockel', false, [2, 3, 4, 5, 7, 8, 9, 16, 17, 18, 19, 24, 25, 96, 128, 193], ['pu_b_interieur_floor_3']],
  ['sockel', false, [2, 3, 4, 5, 7, 12, 16, 17, 19], ['pu_d_wohnung_floor_2']],
  ['sockel', false, [4, 7, 17, 18, 24, 384], ['pu_d_wohnung_floor_3']],
  ['sockel', false, [2, 3, 4, 5, 6, 7, 8, 9, 16, 17, 19, 24, 257], ['pu_ds_innen_floor_3']],
  ['sockel', false, [2, 3, 4, 5, 6, 7, 8, 9, 16, 17, 19, 24, 128, 257], ['pu_ds_zug_floor_2']],
  ['sockel', false, [2, 3, 4, 5, 9, 11, 16, 19, 24, 97, 128], ['pu_k_atelier_floor_2']],
  ['sockel', false, [2, 3, 4, 5, 8, 9, 13, 16, 24], ['pu_k_ballsaal_floor_3']],
  ['sockel', false, [17], ['pu_o_russ_ash_1']],
  ['sockel', false, [2, 3, 4, 8, 9, 16, 24, 129], ['pu_sternwarte_floor_3']],
  ['sockel', false, [2, 3, 4, 8, 9, 16, 19, 24], ['pu_stone_1']],
  ['sockel', false, [2, 3, 5, 8, 9, 16, 17, 18], ['pu_stone_2']],
  ['sockel', false, [2, 3, 5, 6, 8, 9, 13, 16, 17], ['pu_stone_3']],
  ['sockel', false, [2, 4, 8, 9, 16, 24], ['pu_tavern_floor_3']],
  ['sockel', false, [2, 3, 4, 5, 6, 8, 9, 16, 19, 24], ['pu_warehouse_floor_3']],
  ['sockel', false, [2, 3, 4, 5, 6, 8, 9, 12, 13, 16, 17, 18, 19, 20, 24, 64, 65, 128, 192, 193, 256, 257], ['pu_wood_2']],
  ['sockel', false, [2, 3, 4, 5, 6, 7, 8, 9, 13, 16, 17, 18, 21, 24, 25, 65, 128, 193, 289], ['pu_wood_3']],
  ['sockel', false, [3, 4, 9, 16, 17], ['q_kajuete_floor_0']],
  ['sockel', false, [3, 8, 13, 17, 129], ['q_kajuete_floor_1']],
  ['sockel', false, [2, 3, 16, 65], ['q_kajuete_floor_2']],
  ['sockel', false, [4, 8, 9, 24], ['q_kajuete_floor_3']],
  ['sockel', false, [2, 4], ['q_kajuete_wet_6']],
  ['sockel', false, [3, 5, 8, 9, 13, 16, 17, 18, 25, 64, 129], ['r_akademie_floor_0']],
  ['sockel', false, [2, 3, 4, 5, 7, 8, 9, 13, 16, 17, 24, 25, 33, 65, 128, 257], ['r_akademie_floor_1']],
  ['sockel', false, [2, 3, 5, 8, 9, 12, 17, 64, 129], ['r_akademie_floor_2']],
  ['sockel', false, [2, 3, 4, 5, 8, 9, 16, 17, 32], ['r_akademie_floor_3']],
  ['sockel', false, [2, 3, 4, 5, 6, 7, 8, 9, 12, 13, 16, 17, 18, 24, 25, 32, 33, 64, 65, 128, 129, 257], ['r_leuchtturm_floor_0']],
  ['sockel', false, [2, 3, 4, 5, 6, 7, 8, 9, 16, 17, 18, 19, 24, 32, 33, 64, 65, 128, 129, 256, 257], ['r_leuchtturm_floor_1']],
  ['sockel', false, [2, 3, 4, 5, 6, 7, 8, 9, 12, 13, 16, 17, 19, 25, 32, 64, 65, 128, 129, 256], ['r_leuchtturm_floor_2']],
  ['sockel', false, [2, 3, 4, 5, 7, 8, 9, 16, 17, 19, 24, 25, 33, 64, 256, 384], ['r_leuchtturm_floor_3']],
  ['sockel', false, [8, 257], ['r_leuchtturm_glow_24']],
  ['sockel', false, [9, 12, 25], ['r_leuchtturm_glow_25']],
  ['sockel', true, [9], ['r_leuchtturm_niche_19']],
  ['sockel', false, [2, 3, 5, 9, 24, 26], ['r_leuchtturm_sand_30']],
  ['sockel', false, [2, 3, 8, 9, 18, 33, 64], ['r_leuchtturm_sand_31']],
  ['sockel', true, [8, 9, 17, 64, 65, 128, 129, 192, 257], ['r_leuchtturm_wallFace_9']],
  ['sockel', false, [2, 3, 4, 8, 24, 128], ['r_lucent_floor_10']],
  ['sockel', false, [2, 8, 9], ['r_lucent_floor_11']],
  ['sockel', false, [3, 8, 9, 13, 16, 17], ['r_lucent_floor_8']],
  ['sockel', false, [3, 5, 8, 17, 64], ['r_lucent_floor_9']],
  ['sockel', false, [2, 3, 4, 5, 6, 8, 9, 10, 13, 16, 17, 19, 24, 33, 64, 65, 128, 129, 256, 257, 385], ['r_wachhaus_floor_16']],
  ['sockel', false, [2, 3, 4, 5, 6, 8, 9, 12, 16, 17, 19, 24, 32, 33, 65, 128, 256], ['r_wachhaus_floor_17']],
  ['sockel', false, [2, 3, 4, 5, 6, 8, 9, 13, 16, 17, 18, 19, 24, 25, 97, 129], ['r_wachhaus_floor_18']],
  ['sockel', false, [2, 8, 9, 17, 32, 65, 257], ['r_wachhaus_floor_19']],
  ['sockel', false, [3, 5, 8, 9, 16, 25], ['r_zelle_floor_24']],
  ['sockel', false, [3, 7, 13, 17], ['r_zelle_floor_25']],
  ['sockel', false, [2, 3, 9], ['r_zelle_floor_26']],
  ['sockel', false, [2, 8, 19], ['r_zelle_floor_27']],
  ['sockel', false, [3, 5, 8, 9, 16], ['s_lichtlose_ash_4']],
  ['sockel', false, [3, 8, 24, 129], ['s_lichtlose_ash_5']],
  ['sockel', false, [2, 3, 5, 8, 9, 17, 64], ['s_lichtlose_floor_0', 'tavern_floor_floor_1']],
  ['sockel', false, [2, 3, 4, 5, 6, 8, 9, 13, 17], ['s_lichtlose_floor_1']],
  ['sockel', false, [2, 3, 9, 16, 65], ['s_lichtlose_floor_2']],
  ['sockel', false, [2, 8, 9, 13, 16, 17, 19, 24, 129], ['s_lichtlose_floor_3']],
  ['sockel', false, [2, 3, 4, 5, 6, 8, 9, 13, 16, 129], ['s_salz_floor_1']],
  ['sockel', false, [2, 4, 5, 8, 9, 16, 24], ['s_salz_floor_3']],
  ['sockel', false, [5, 8, 17], ['s_salz_sand_4']],
  ['sockel', false, [3, 5, 8, 9, 17], ['s_salz_sand_5']],
  ['sockel', false, [3, 9], ['s_salz_sand_6']],
  ['sockel', false, [9, 17, 19], ['s_salz_sand_7']],
  ['sockel', false, [4, 8, 13, 17, 64], ['schlachthof_floor_floor_0']],
  ['sockel', false, [2, 5, 8, 9, 128], ['schlachthof_floor_floor_1']],
  ['sockel', false, [5, 8, 9], ['schlachthof_floor_floor_2']],
  ['sockel', false, [4, 8, 9, 16, 17, 19], ['schlachthof_floor_floor_4']],
  ['sockel', false, [24], ['schlachthof_wet_wet_floor_0']],
  ['sockel', false, [16], ['schlachthof_wet_wet_floor_1']],
  ['sockel', false, [3, 6, 8, 16], ['schlachthof_wet_wet_floor_2']],
  ['sockel', false, [2, 3, 5, 8, 9, 16, 17, 64], ['sternwarte_floor_floor_round_0']],
  ['sockel', false, [3, 4, 5, 8, 9, 17], ['sternwarte_floor_floor_round_1', 'tavern_floor_floor_2']],
  ['sockel', false, [2, 4, 5, 8, 12, 16, 17], ['sternwarte_floor_floor_round_2']],
  ['sockel', false, [2, 3, 4, 5, 8, 9, 13], ['stone']],
  ['sockel', false, [2, 8, 9, 13, 16, 17, 129], ['tavern_floor_floor_3']],
  ['sockel', false, [2, 3, 4, 5, 8, 9, 12, 16, 25, 33, 64], ['theater_floor_floor_0']],
  ['sockel', false, [2, 3, 5, 8, 9, 12, 16, 17, 24, 257], ['theater_floor_floor_1']],
  ['sockel', false, [2, 3, 5, 6, 8, 9, 16, 128], ['theater_floor_floor_2']],
  ['sockel', false, [2, 3, 4, 5, 8, 9, 16, 18, 24, 33, 65], ['theater_floor_floor_3']],
  ['sockel', false, [2, 3, 4, 5, 8, 9, 13, 16, 17, 128, 257], ['theater_floor_floor_4']],
  ['sockel', false, [2, 3, 8, 9, 12, 16, 17, 64, 128], ['uhrturm_floor_floor_0']],
  ['sockel', false, [2, 3, 5, 9, 13, 16, 24, 128, 256, 257], ['uhrturm_floor_floor_1']],
  ['sockel', false, [2, 3, 4, 8, 9, 13, 17, 33, 64], ['uhrturm_floor_floor_2']],
  ['sockel', false, [2, 3, 6, 7, 8, 9, 16, 32], ['uhrturm_floor_floor_3']],
  ['sockel', false, [2, 3, 8, 9, 129], ['uhrturm_floor_floor_4']],
  ['sockel', false, [2, 3, 4, 5, 8, 9, 16, 24], ['uhrturm_floor_floor_5']],
  ['sockel', false, [2, 3, 4, 5, 8, 9, 24, 65], ['uhrturm_floor_floor_6']],
  ['sockel', false, [3, 5, 8, 9, 16, 17, 19], ['uhrturm_floor_floor_7']],
  ['sockel', false, [4, 8, 24], ['v_glocke_carpet_21']],
  ['sockel', false, [3, 5, 6, 9, 13, 16, 17], ['v_glocke_floor_0']],
  ['sockel', false, [3, 6, 8, 9, 11, 12, 17, 18, 96], ['v_glocke_floor_1']],
  ['sockel', false, [2, 3, 8, 9, 16, 17, 384], ['v_glocke_floor_2']],
  ['sockel', false, [2, 5, 8, 24, 65, 129], ['v_glocke_floor_3']],
  ['sockel', false, [2, 5, 8, 16, 64], ['warehouse_debris_floor_broken']],
  ['sockel', false, [2, 3, 5, 8, 9, 16, 17, 64, 65, 128, 129], ['warehouse_floor_floor_1']],
  ['sockel', false, [2, 3, 4, 5, 6, 8, 9, 13, 17, 128], ['warehouse_floor_floor_2']],
  ['sockel', false, [2, 4, 5, 6, 8, 9, 17, 25], ['warehouse_floor_floor_3']],
  ['sockel', false, [2, 3, 4, 5, 7, 8, 9, 13, 16, 17, 19, 21, 25, 257], ['wood0']],
  ['sockel', false, [2, 4, 6, 7, 8, 9, 12, 16, 19, 24, 32, 129, 288], ['wood1']],
  ['staub', false, [2, 4, 8, 9], ['ds_bahn_debris_31']],
  ['staub', false, [2, 3, 5, 7, 9, 16], ['ds_bahn_debris_46']],
  ['staub', false, [4, 5, 8, 9, 16, 256], ['ds_bahn_debris_47']],
  ['staub', false, [2, 3, 4, 5, 8, 9, 12, 16, 17, 32, 33, 64, 65, 128, 129, 256], ['ds_bahn_floor_45']],
  ['staub', false, [2, 3, 4, 5, 8, 9, 16, 17, 25, 32, 33, 64, 65, 128, 129, 256, 257], ['ds_bahn_floor_9']],
  ['staub', false, [2, 3, 4, 5, 6, 8, 9, 16, 17, 19, 24, 25, 32, 33, 64, 65, 128, 129, 256, 257], ['pu_ds_bahn_floor_2']],
  ['staub', false, [2, 3, 4, 5, 6, 8, 9, 13, 16, 17, 32, 33, 64, 65, 128, 129, 256, 257], ['pu_ds_bahn_floor_3']],
  ['traufe', true, [8, 9], ['fac_fabrik_eave_0', 'fac_fabrik_eave_1', 'fac_holz_eave_0', 'fac_holz_eave_1', 'fac_slum_eave_0', 'fac_slum_eave_1', 'fac_wx_akademie_eave_0', 'fac_wx_akademie_eave_1', 'fac_wx_akademie_nacht_eave_0', 'fac_wx_akademie_nacht_eave_1', 'fac_wx_apotheke_eave_0', 'fac_wx_apotheke_eave_1', 'fac_wx_bahnhof_eave_0', 'fac_wx_bahnhof_eave_1', 'fac_wx_bojenwart_eave_0', 'fac_wx_bojenwart_eave_1', 'fac_wx_fischerhaus_eave_0', 'fac_wx_fischhalle_eave_0', 'fac_wx_fischhalle_eave_1', 'fac_wx_glocke_eave_0', 'fac_wx_glocke_eave_1', 'fac_wx_lucent_eave_0', 'fac_wx_lucent_eave_1', 'fac_wx_lucent_nacht_eave_0', 'fac_wx_lucent_nacht_eave_1', 'fac_wx_oberstadt_eave_0', 'fac_wx_oberstadt_nacht_eave_0', 'fac_wx_pfahlhaus_eave_0', 'fac_wx_pfahlhaus_nacht_eave_0', 'fac_wx_ratshaus_eave_0', 'fac_wx_ratshaus_eave_1', 'fac_wx_salzspeicher_eave_0', 'fac_wx_salzspeicher_eave_1', 'fac_wx_salzspeicher_nacht_eave_0', 'fac_wx_salzspeicher_nacht_eave_1', 'fac_wx_schilfhuette_eave_1', 'fac_wx_seilerhaus_eave_0', 'fac_wx_seilerhaus_eave_1', 'fac_wx_wachhaus_eave_0', 'fac_wx_wachhaus_eave_1', 'fac_wx_wachhaus_nacht_eave_0', 'fac_wx_wachhaus_nacht_eave_1', 'roofEaveBottom', 'w_altstadt_roof_31']],
  ['traufe', true, [2, 3], ['fac_holz_roof_0', 'fac_holz_roof_1', 'fac_holz_roof_2', 'fac_holz_roof_3', 'fac_putz_roof_1', 'roofEaveTop']],
  ['traufe', true, [2, 3, 8, 9, 11, 131], ['fac_putz_eave_0']],
  ['traufe', true, [2, 3, 8, 9, 66], ['fac_putz_eave_1']],
  ['traufe', true, [2, 3, 4, 5], ['fac_putz_roof_0', 'fac_putz_roof_2']],
  ['traufe', true, [2, 3, 4, 66], ['fac_putz_roof_3']],
  ['traufe', true, [8, 9, 16], ['fac_stein_eave_0']],
  ['traufe', true, [4, 5, 8, 9, 16], ['fac_stein_eave_1']],
  ['traufe', true, [2, 3, 5], ['fac_stein_roof_0']],
  ['traufe', true, [2, 3, 4, 16, 17, 64], ['fac_stein_roof_1']],
  ['traufe', true, [2, 3, 65, 128], ['fac_stein_roof_2']],
  ['traufe', true, [2, 3, 128], ['fac_stein_roof_3']],
  ['traufe', true, [9], ['fac_wx_fischerhaus_eave_1', 'fac_wx_torfschuppen_eave_0', 'fac_wx_torfschuppen_eave_1']],
  ['traufe', true, [8], ['fac_wx_pfahlhaus_eave_1', 'fac_wx_pfahlhaus_nacht_eave_1', 'fac_wx_schilfhuette_eave_0']],
];
const grundbilder = [
  ['pu_walk_2', 'pu_gassen_und_kanal', 0, false],
  ['pu_walk_3', 'pu_gassen_und_kanal', 1, false],
  ['pu_altmarkt_floor_3', 'pu_gassen_und_kanal', 2, false],
  ['pu_grass_2', 'pu_gassen_und_kanal', 3, false],
  ['pu_grass_3', 'pu_gassen_und_kanal', 4, false],
  ['pu_planks_2', 'pu_dielen_und_stein', 0, false],
  ['pu_planks_3', 'pu_dielen_und_stein', 1, false],
  ['pu_k_atelier_floor_2', 'pu_dielen_und_stein', 9, false],
  ['pu_k_atelier_floor_3', 'pu_dielen_und_stein', 10, false],
  ['pu_wood_2', 'pu_gassen_und_kanal', 27, false],
  ['pu_wood_3', 'pu_gassen_und_kanal', 28, false],
  ['pu_k_ballsaal_floor_3', 'pu_dielen_und_stein', 14, false],
  ['pu_stone_1', 'pu_gassen_und_kanal', 5, false],
  ['pu_stone_2', 'pu_gassen_und_kanal', 6, false],
  ['pu_stone_3', 'pu_gassen_und_kanal', 7, false],
  ['pu_charred_1', 'pu_gassen_und_kanal', 8, false],
  ['pu_charred_2', 'pu_gassen_und_kanal', 9, false],
  ['pu_charred_3', 'pu_gassen_und_kanal', 10, false],
  ['pu_path_1', 'pu_gassen_und_kanal', 11, false],
  ['pu_path_2', 'pu_gassen_und_kanal', 12, false],
  ['pu_path_3', 'pu_gassen_und_kanal', 13, false],
  ['pu_water_2', 'pu_gassen_und_kanal', 17, true],
  ['pu_water_3', 'pu_gassen_und_kanal', 18, true],
  ['pu_gaskanaele_water_1', 'pu_gassen_und_kanal', 14, true],
  ['pu_gaskanaele_water_2', 'pu_gassen_und_kanal', 15, true],
  ['pu_gaskanaele_water_3', 'pu_gassen_und_kanal', 16, true],
  ['pu_b_interieur_floor_3', 'pu_dielen_und_stein', 16, false],
  ['pu_g_marsch_wood_3', 'pu_dielen_und_stein', 2, false],
  ['pu_warehouse_floor_3', 'pu_dielen_und_stein', 11, false],
  ['pu_sternwarte_floor_3', 'pu_dielen_und_stein', 21, false],
  ['pu_tavern_floor_3', 'pu_dielen_und_stein', 12, false],
  ['pu_b_auktion_floor_3', 'pu_dielen_und_stein', 15, false],
  ['pu_d_wohnung_floor_2', 'pu_dielen_und_stein', 17, false],
  ['pu_d_wohnung_floor_3', 'pu_dielen_und_stein', 18, false],
  ['pu_o_russ_ash_1', 'pu_dielen_und_stein', 3, false],
  ['pu_o_russ_ash_2', 'pu_dielen_und_stein', 4, false],
  ['pu_o_russ_ash_3', 'pu_dielen_und_stein', 5, false],
  ['pu_s_salzwatt_deep_2', 'pu_dielen_und_stein', 22, true],
  ['pu_s_salzwatt_deep_3', 'pu_dielen_und_stein', 23, true],
  ['pu_w_altstadt_deep_1', 'pu_dielen_und_stein', 24, true],
  ['pu_w_altstadt_deep_2', 'pu_dielen_und_stein', 25, true],
  ['pu_w_altstadt_deep_3', 'pu_dielen_und_stein', 26, true],
  ['pu_w_altstadt_wood_1', 'pu_dielen_und_stein', 6, false],
  ['pu_w_altstadt_wood_2', 'pu_dielen_und_stein', 7, false],
  ['pu_w_altstadt_wood_3', 'pu_dielen_und_stein', 8, false],
  ['pu_ds_bahn_floor_2', 'pu_dielen_und_stein', 27, false],
  ['pu_ds_bahn_floor_3', 'pu_dielen_und_stein', 28, false],
  ['pu_ds_stadt_floor_2', 'pu_dielen_und_stein', 29, false],
  ['pu_ds_stadt_floor_3', 'pu_dielen_und_stein', 30, false],
  ['pu_ds_zug_floor_2', 'pu_dielen_und_stein', 19, false],
  ['pu_ds_zug_floor_3', 'pu_dielen_und_stein', 20, false],
  ['pu_ds_innen_floor_3', 'pu_dielen_und_stein', 13, false],
  ['wallTop', 'pu_gassen_und_kanal', 19, true],
  ['pu_wallTop_1', 'pu_gassen_und_kanal', 20, true],
  ['pu_wallTop_2', 'pu_gassen_und_kanal', 21, true],
  ['pu_wallTop_3', 'pu_gassen_und_kanal', 22, true],
  ['cryptTop', 'pu_gassen_und_kanal', 23, true],
  ['pu_cryptTop_1', 'pu_gassen_und_kanal', 24, true],
  ['pu_cryptTop_2', 'pu_gassen_und_kanal', 25, true],
  ['pu_cryptTop_3', 'pu_gassen_und_kanal', 26, true],
];
// Zwei Sätze zu je 28 Innenwinkeln teilen ein 8×8-Blatt, ab Zelle 0 und 32.
const winkel = ['binsen', 'brand', 'fuss', 'gehweg_pflaster', 'gras_matsch', 'kai', 'kalk', 'kies_gras', 'kies', 'laibung', 'pflaster_gras', 'planken_wasser', 'salz', 'sims', 'sockel', 'staub', 'traufe'];
const formen = new Map();
const profil = new Map();
const schluessel = (basis, maske, v) => 'pu_' + basis + '_' + maske + '_' + v;

// Die Themenliste benötigt für jede Kachel Thema, Gruppe und eine lokale
// Zellnummer von 0 bis 63. Kombinierte Innenwinkel liegen auf einem zweiten Blatt.
export function* puKacheln(blaetter) {
  function eintrag(key, sheet, region, solid, base = null) {
    blaetter[sheet] = 'tilesets/' + sheet + '.png';
    return {
      key, theme: sheet, group: solid ? 'wallFace' : 'floor', sheet, region, solid, base,
      fallback: solid ? 'brick' : 'stone',
    };
  }
  for (const bild of grundbilder) yield eintrag(...bild);
  for (const [stil, solid, masken, bilder] of belegung) {
    const sheet = 'pu_' + stil;
    const satz = winkel.indexOf(stil);
    for (const base of bilder) {
      formen.set(base, new Set(masken));
      const original = boeden.find(([, neu]) => neu.includes(base))?.[0][0] ?? base;
      profil.set(base, KANTEN[belag(original)].slice(1));
      for (const code of masken) {
        const maske = code >> 1;
        const v = code & 1;
        const d = D02.has(stil) && maske <= 15 && v === 0;
        const index = d ? maske : maskenIndex.get(maske) * 2 + v;
        const blatt = d ? 'D_02_' + stil : index < 64 ? sheet : 'pu_winkel_' + (satz >> 1);
        yield eintrag(schluessel(base, maske, v), blatt, index < 64 ? index : index - 64 + (satz % 2) * 32, solid, base);
      }
    }
  }
}

const maskenIndex = new Map();
for (let i = 1; i < 256; i += 1) {
  if (kantenMaske((x, y) => i & (1 << richtungen.findIndex(([a, b]) => a === x && b === y))) === i) {
    maskenIndex.set(i, maskenIndex.size);
  }
}

// Weiche Kanten (weicheKanten.js): Ursprungsbild einer PU-Variante oder -Kante und die einseitige Kante eines Bodens.
const ursprung = new Map();
for (const [alt, neu] of boeden) for (const k of neu) ursprung.set(k, alt[0]);
export function grundSchluessel(k) {
  const m = /^pu_(.+)_(\d+)_([01])$/.exec(k ?? '');
  const basis = m && formen.has(m[1]) ? m[1] : k;
  return ursprung.get(basis) ?? basis;
}
/** Kantenbild von `basis` (PU-Variante oder Ursprungsbild) für genau eine Seite (Bit 0–3 = N, O, S, W), sonst null. */
export function kantenBild(basis, seite) {
  const codes = formen.get(basis);
  const maske = 1 << seite;
  if (!codes) return null;
  if (codes.has(2 * maske)) return schluessel(basis, maske, 0);
  return codes.has(2 * maske + 1) ? schluessel(basis, maske, 1) : null;
}
/** Zeichnet die PU-Kante von `basis` überhaupt gegen den Boden von `nachbarKey` (z. B. Binsen gegen Wasser, nicht gegen Wand)? */
export function kanteGegen(basis, nachbarKey) {
  return Boolean(profil.get(basis)?.includes(belag(grundSchluessel(nachbarKey))));
}
/** Grundbild einer PU-Kante (pu_<basis>_<maske>_<v>), sonst der Schlüssel selbst. */
export function ohneKante(k) {
  const m = /^pu_(.+)_(\d+)_([01])$/.exec(k ?? '');
  return m && formen.has(m[1]) ? m[1] : k;
}

const kanalRuhe = ['water0', 'water1', 'pu_water_2', 'pu_water_3'];
const material = new Map();
export function mitUebergang(key, thema, zufall, nachbar) {
  if (!themen.has(thema)) return key;
  // animateKanal kennt nur water0/1 und setzt sofort die erste Phase.
  // Nur bei abgeschalteten Effekten bleibt das gewählte Bild stehen.
  if ((key === 'water0' || key === 'water1') && fxStufe() === 'aus') {
    return kanalRuhe[zufall(4, 163)];
  }
  // Im Rußzimmer verteilen sich die vier Aschefelder mit eigenem Saatwert.
  const basis = varianten.get(key)?.[zufall(4, key === 'o_russ_ash_6' ? 368 : 163)] ?? key;
  const ziel = profil.get(basis);
  if (!ziel) return basis;
  const maske = kantenMaske((dx, dy) => {
    const k = nachbar(dx, dy);
    if (!material.has(k)) material.set(k, belag(k));
    return ziel.includes(material.get(k));
  });
  const v = zufall(2, 167);
  const codes = formen.get(basis);
  if (codes.has(2 * maske + v)) return schluessel(basis, maske, v);
  // Bei späteren Kartenänderungen darf keine ungültige Textur entstehen.
  return codes.has(2 * maske + 1 - v) ? schluessel(basis, maske, 1 - v) : basis;
}
