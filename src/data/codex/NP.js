export default {
  id: 'NP',
  auftrag: 'Die 8 K4-Bosse komplett neu',
  ersetzt: ['enc:vg_all_boss_landvermesser', 'enc:vg_all_boss_landvermesser_phase2', 'enc:vg_cw_boss_bleisammler_phase2', 'enc:vg_cw_boss_blinder_zusteller_phase2', 'enc:vg_all_boss_schlafkutsche', 'enc:vg_cw_boss_bleisammler', 'enc:vg_cw_boss_blinder_zusteller', 'enc:k4s_kg_aschmann', 'enc:k4s_kg_dorn', 'enc:k4s_kg_hollin', 'enc:k4s_kg_vell'],
  kampf: {
    enemy_vg_all_boss_landvermesser_np: { datei: 'battle/enemy_vg_all_boss_landvermesser_np.png', zelle: 96, raster: 'boss' },
    enemy_vg_all_boss_schlafkutsche_np: { datei: 'battle/enemy_vg_all_boss_schlafkutsche_np.png', zelle: 96, raster: 'boss' },
    enemy_vg_cw_boss_bleisammler_np: { datei: 'battle/enemy_vg_cw_boss_bleisammler_np.png', zelle: 96, raster: 'boss' },
    enemy_vg_cw_boss_blinder_zusteller_np: { datei: 'battle/enemy_vg_cw_boss_blinder_zusteller_np.png', zelle: 96, raster: 'boss' },
    enemy_k4s_kg_aschmann_np: { datei: 'battle/enemy_k4s_kg_aschmann_np.png', zelle: 96, raster: 'boss' },
    enemy_k4s_kg_dorn_np: { datei: 'battle/enemy_k4s_kg_dorn_np.png', zelle: 96, raster: 'boss' },
    enemy_k4s_kg_hollin_np: { datei: 'battle/enemy_k4s_kg_hollin_np.png', zelle: 96, raster: 'boss' },
    enemy_k4s_kg_vell_np: { datei: 'battle/enemy_k4s_kg_vell_np.png', zelle: 96, raster: 'boss' },
  },
  begegnungen: {
    vg_all_boss_landvermesser_phase2: 'enemy_vg_all_boss_landvermesser_np', // Phase 2 bleibt in der neuen Gestalt (Seb 15.12.)
    vg_cw_boss_bleisammler_phase2: 'enemy_vg_cw_boss_bleisammler_np', // Phase 2 bleibt in der neuen Gestalt (Seb 15.12.)
    vg_cw_boss_blinder_zusteller_phase2: 'enemy_vg_cw_boss_blinder_zusteller_np', // Phase 2 bleibt in der neuen Gestalt (Seb 15.12.)
    vg_all_boss_landvermesser: 'enemy_vg_all_boss_landvermesser_np',
    vg_all_boss_schlafkutsche: 'enemy_vg_all_boss_schlafkutsche_np',
    vg_cw_boss_bleisammler: 'enemy_vg_cw_boss_bleisammler_np',
    vg_cw_boss_blinder_zusteller: 'enemy_vg_cw_boss_blinder_zusteller_np',
    k4s_kg_aschmann: 'enemy_k4s_kg_aschmann_np',
    k4s_kg_dorn: 'enemy_k4s_kg_dorn_np',
    k4s_kg_hollin: 'enemy_k4s_kg_hollin_np',
    k4s_kg_vell: 'enemy_k4s_kg_vell_np',
  },
};
