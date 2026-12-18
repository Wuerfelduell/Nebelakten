export default {
  id: 'PE', auftrag: 'Briarholt-Kopfgeldjäger neu (4 Kampfblätter)',
  ersetzt: ['enc:kgj_bh_thorne', 'enc:kgj_bh_lerch', 'enc:kgj_bh_dunmore', 'enc:kgj_bh_wilk'],
  kampf: {
    enemy_ke_thorne_pe: { datei: 'battle/enemy_ke_thorne_pe.png', zelle: 48, raster: 'standard' },
    enemy_ke_lerch_pe: { datei: 'battle/enemy_ke_lerch_pe.png', zelle: 48, raster: 'standard' },
    enemy_ke_dunmore_pe: { datei: 'battle/enemy_ke_dunmore_pe.png', zelle: 48, raster: 'standard' },
    enemy_kgj_sq_waage_pe: { datei: 'battle/enemy_kgj_sq_waage_pe.png', zelle: 48, raster: 'standard' }
  },
  begegnungen: {
    kgj_bh_thorne: 'enemy_ke_thorne_pe',
    kgj_bh_lerch: 'enemy_ke_lerch_pe',
    kgj_bh_dunmore: 'enemy_ke_dunmore_pe',
    kgj_bh_wilk: 'enemy_kgj_sq_waage_pe'
  },
};
