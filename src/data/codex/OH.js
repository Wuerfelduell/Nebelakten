export default {
  id: 'OH', auftrag: 'Kopfgeldjäger neu (13 Kampfblätter)',
  ersetzt: ['enc:kgj_ds_harrow', 'enc:kgj_ds_quill', 'enc:kgj_ds_brandt', 'enc:kgj_ds_vos', 'enc:kgj_ds_marr', 'enc:kgj_cw_pell', 'enc:kgj_cw_kade', 'enc:kgj_cw_edding', 'enc:kgj_cw_saar', 'enc:kgj_bh_thorne', 'enc:kgj_bh_lerch', 'enc:kgj_bh_dunmore', 'enc:kgj_bh_wilk'],
  kampf: {
    enemy_kgj_eisen_mx_oh: { datei: 'battle/enemy_kgj_eisen_mx_oh.png', zelle: 48, raster: 'boss' },
    enemy_kgj_maske_mx_oh: { datei: 'battle/enemy_kgj_maske_mx_oh.png', zelle: 48, raster: 'boss' },
    enemy_kgj_laterne_mx_oh: { datei: 'battle/enemy_kgj_laterne_mx_oh.png', zelle: 48, raster: 'boss' },
    enemy_kgj_sq_uhr_mx_oh: { datei: 'battle/enemy_kgj_sq_uhr_mx_oh.png', zelle: 48, raster: 'boss' },
    enemy_kgj_kessel_mx_oh: { datei: 'battle/enemy_kgj_kessel_mx_oh.png', zelle: 48, raster: 'boss' },
    enemy_kgj_schluessel_nh_oh: { datei: 'battle/enemy_kgj_schluessel_nh_oh.png', zelle: 48, raster: 'boss' },
    enemy_kgj_faden_ng_oh: { datei: 'battle/enemy_kgj_faden_ng_oh.png', zelle: 48, raster: 'boss' },
    enemy_kgj_sq_moor_ng_oh: { datei: 'battle/enemy_kgj_sq_moor_ng_oh.png', zelle: 48, raster: 'boss' },
    enemy_kgj_echo_nh_oh: { datei: 'battle/enemy_kgj_echo_nh_oh.png', zelle: 48, raster: 'boss' },
    enemy_ke_thorne_oh: { datei: 'battle/enemy_ke_thorne_oh.png', zelle: 48, raster: 'standard' },
    enemy_ke_lerch_oh: { datei: 'battle/enemy_ke_lerch_oh.png', zelle: 48, raster: 'standard' },
    enemy_ke_dunmore_oh: { datei: 'battle/enemy_ke_dunmore_oh.png', zelle: 48, raster: 'standard' },
    enemy_kgj_sq_waage_oh: { datei: 'battle/enemy_kgj_sq_waage_oh.png', zelle: 48, raster: 'standard' }
  },
  begegnungen: {
    kgj_ds_harrow: 'enemy_kgj_eisen_mx_oh',
    kgj_ds_quill: 'enemy_kgj_maske_mx_oh',
    kgj_ds_brandt: 'enemy_kgj_laterne_mx_oh',
    kgj_ds_vos: 'enemy_kgj_sq_uhr_mx_oh',
    kgj_ds_marr: 'enemy_kgj_kessel_mx_oh',
    kgj_cw_pell: 'enemy_kgj_schluessel_nh_oh',
    kgj_cw_kade: 'enemy_kgj_faden_ng_oh',
    kgj_cw_edding: 'enemy_kgj_sq_moor_ng_oh',
    kgj_cw_saar: 'enemy_kgj_echo_nh_oh',
    kgj_bh_thorne: 'enemy_ke_thorne_oh',
    kgj_bh_lerch: 'enemy_ke_lerch_oh',
    kgj_bh_dunmore: 'enemy_ke_dunmore_oh',
    kgj_bh_wilk: 'enemy_kgj_sq_waage_oh'
  },
};
