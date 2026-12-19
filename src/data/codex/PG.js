export default {
  id: 'PG', auftrag: 'Lerch, Dunmore, Sammler neu (3. Anlauf)',
  ersetzt: ['enc:kgj_bh_lerch', 'enc:kgj_bh_dunmore', 'enc:k5s_sammler'],
  kampf: {
    enemy_ke_lerch_pg: { datei: 'battle/enemy_ke_lerch_pg.png', zelle: 48, raster: 'standard' },
    enemy_ke_dunmore_pg: { datei: 'battle/enemy_ke_dunmore_pg.png', zelle: 48, raster: 'standard' },
    enemy_k5s_sammler_pg: { datei: 'battle/enemy_k5s_sammler_pg.png', zelle: 96, raster: 'boss' }
  },
  begegnungen: {
    kgj_bh_lerch: 'enemy_ke_lerch_pg',
    kgj_bh_dunmore: 'enemy_ke_dunmore_pg',
    k5s_sammler: 'enemy_k5s_sammler_pg'
  },
};
