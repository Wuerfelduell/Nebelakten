// PE: Seb 19.12. – Thorne und Wilk abgenommen; Lerch und Dunmore abgelehnt („goofy“) → neu in Paket PF.
export default {
  id: 'PE', auftrag: 'Briarholt-Kopfgeldjäger neu (Thorne + Wilk)',
  ersetzt: ['enc:kgj_bh_thorne', 'enc:kgj_bh_wilk'],
  kampf: {
    enemy_ke_thorne_pe: { datei: 'battle/enemy_ke_thorne_pe.png', zelle: 48, raster: 'standard' },
    enemy_kgj_sq_waage_pe: { datei: 'battle/enemy_kgj_sq_waage_pe.png', zelle: 48, raster: 'standard' }
  },
  begegnungen: {
    kgj_bh_thorne: 'enemy_ke_thorne_pe',
    kgj_bh_wilk: 'enemy_kgj_sq_waage_pe'
  },
};
