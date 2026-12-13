export default {
  id: 'MF',
  auftrag: 'Benannte Gegner K1–K3 (6)',
  ersetzt: ['enc:pratt_fight', 'enc:schleier_schatten', 'enc:k2a_letztes_bild_vane_kampf', 'enc:ez_schleusenuhr', 'enc:ez_torfmutter', 'enc:sg_aschenweberin'],
  kampf: {
    enemy_pratt_mf: { datei: 'battle/enemy_pratt_mf.png', zelle: 48, raster: 'standard' },
    enemy_ke_grauer_schleier_mf: { datei: 'battle/enemy_ke_grauer_schleier_mf.png', zelle: 48, raster: 'standard' },
    enemy_wxn_maler_mf: { datei: 'battle/enemy_wxn_maler_mf.png', zelle: 48, raster: 'standard' },
    enemy_ez_schleusenuhr_mf: { datei: 'battle/enemy_ez_schleusenuhr_mf.png', zelle: 48, raster: 'standard' },
    enemy_ez_torfmutter_mf: { datei: 'battle/enemy_ez_torfmutter_mf.png', zelle: 48, raster: 'standard' },
    enemy_ke_aschenweberin_mf: { datei: 'battle/enemy_ke_aschenweberin_mf.png', zelle: 48, raster: 'boss' },
  },
  begegnungen: {
    pratt_fight: 'enemy_pratt_mf',
    schleier_schatten: 'enemy_ke_grauer_schleier_mf',
    k2a_letztes_bild_vane_kampf: 'enemy_wxn_maler_mf',
    ez_schleusenuhr: 'enemy_ez_schleusenuhr_mf',
    ez_torfmutter: 'enemy_ez_torfmutter_mf',
    sg_aschenweberin: 'enemy_ke_aschenweberin_mf',
  },
};
