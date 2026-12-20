export default {
  id: 'PJ', auftrag: 'Lerch, Dunmore, Sammler neu (4. Anlauf)',
  ersetzt: ['enc:kgj_bh_lerch', 'enc:kgj_bh_dunmore', 'enc:k5s_sammler'],
  kampf: {
    enemy_ke_lerch_pj: { datei: 'battle/enemy_ke_lerch_pj.png', zelle: 48, raster: 'standard' },
    enemy_ke_dunmore_pj: { datei: 'battle/enemy_ke_dunmore_pj.png', zelle: 48, raster: 'standard' },
    enemy_k5s_sammler_pj: { datei: 'battle/enemy_k5s_sammler_pj.png', zelle: 96, raster: 'boss' }
  },
  begegnungen: { kgj_bh_lerch: 'enemy_ke_lerch_pj', kgj_bh_dunmore: 'enemy_ke_dunmore_pj', k5s_sammler: 'enemy_k5s_sammler_pj' },
};
