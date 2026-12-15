export default {
  id: 'NW',
  auftrag: 'K4-Bosse überarbeitet (altes Design, boss12 + Effekt-Ebene)',
  ersetzt: ['enc:vg_all_boss_landvermesser', 'enc:vg_all_boss_landvermesser_phase2', 'enc:vg_cw_boss_bleisammler', 'enc:vg_cw_boss_bleisammler_phase2', 'enc:vg_cw_boss_blinder_zusteller', 'enc:vg_cw_boss_blinder_zusteller_phase2'],
  kampf: {
    enemy_vg_all_boss_landvermesser_nw: { datei: 'battle/enemy_vg_all_boss_landvermesser_nw.png', zelle: 96, raster: 'boss12', aliase: { attack: 'attack1', heavy: 'attack2', special: 'special', cast: 'attack2', phase2: 'idle_p2' } },
    enemy_vg_cw_boss_bleisammler_nw: { datei: 'battle/enemy_vg_cw_boss_bleisammler_nw.png', zelle: 96, raster: 'boss12', aliase: { attack: 'attack1', heavy: 'attack2', special: 'special', cast: 'attack2', phase2: 'idle_p2' } },
    enemy_vg_cw_boss_blinder_zusteller_nw: { datei: 'battle/enemy_vg_cw_boss_blinder_zusteller_nw.png', zelle: 96, raster: 'boss12', aliase: { attack: 'attack1', heavy: 'attack2', special: 'special', cast: 'attack2', phase2: 'idle_p2' } },
  },
  kampfEffekte: {
    enemy_vg_all_boss_landvermesser_nw: { datei: 'battle/enemy_vg_all_boss_landvermesser_nw_fx.png', zelle: 192 },
    enemy_vg_cw_boss_bleisammler_nw: { datei: 'battle/enemy_vg_cw_boss_bleisammler_nw_fx.png', zelle: 192 },
    enemy_vg_cw_boss_blinder_zusteller_nw: { datei: 'battle/enemy_vg_cw_boss_blinder_zusteller_nw_fx.png', zelle: 192 },
  },
  begegnungen: {
    vg_all_boss_landvermesser: 'enemy_vg_all_boss_landvermesser_nw',
    vg_all_boss_landvermesser_phase2: 'enemy_vg_all_boss_landvermesser_nw',
    vg_cw_boss_bleisammler: 'enemy_vg_cw_boss_bleisammler_nw',
    vg_cw_boss_bleisammler_phase2: 'enemy_vg_cw_boss_bleisammler_nw',
    vg_cw_boss_blinder_zusteller: 'enemy_vg_cw_boss_blinder_zusteller_nw',
    vg_cw_boss_blinder_zusteller_phase2: 'enemy_vg_cw_boss_blinder_zusteller_nw',
  },
};
