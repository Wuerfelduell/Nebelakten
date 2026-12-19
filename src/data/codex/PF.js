export default {
  id: 'PF', auftrag: 'Lerch + Dunmore neu, Sammler neu, Schaffner neue Animation',
  ersetzt: ['enc:kgj_bh_lerch', 'enc:kgj_bh_dunmore', 'enc:k5s_sammler', 'enc:k6_schaffner2'],
  kampf: {
    enemy_ke_lerch_pf: { datei: 'battle/enemy_ke_lerch_pf.png', zelle: 48, raster: 'standard' },
    enemy_ke_dunmore_pf: { datei: 'battle/enemy_ke_dunmore_pf.png', zelle: 48, raster: 'standard' },
    enemy_k5s_sammler_pf: { datei: 'battle/enemy_k5s_sammler_pf.png', zelle: 96, raster: 'boss' },
    enemy_k6_schaffner2_pf: { datei: 'battle/enemy_k6_schaffner2_pf.png', zelle: 48, raster: 'standard' }
  },
  begegnungen: {
    kgj_bh_lerch: 'enemy_ke_lerch_pf',
    kgj_bh_dunmore: 'enemy_ke_dunmore_pf',
    k5s_sammler: 'enemy_k5s_sammler_pf',
    k6_schaffner2: 'enemy_k6_schaffner2_pf'
  },
};
