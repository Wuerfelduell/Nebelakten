export default {
  id: 'MX',
  auftrag: 'Dunscars Kopfgeldjäger + stummer Vielrufer (6)',
  ersetzt: ['enc:kgj_ds_harrow', 'enc:kgj_ds_marr', 'enc:kgj_ds_brandt', 'enc:kgj_ds_quill', 'enc:kgj_ds_vos', 'enc:ph_ds_vielrufer'],
  kampf: {
    enemy_kgj_eisen_mx: { datei: 'battle/enemy_kgj_eisen_mx.png', zelle: 48, raster: 'boss' },
    enemy_kgj_kessel_mx: { datei: 'battle/enemy_kgj_kessel_mx.png', zelle: 48, raster: 'boss' },
    enemy_kgj_laterne_mx: { datei: 'battle/enemy_kgj_laterne_mx.png', zelle: 48, raster: 'boss' },
    enemy_kgj_maske_mx: { datei: 'battle/enemy_kgj_maske_mx.png', zelle: 48, raster: 'boss' },
    enemy_kgj_sq_uhr_mx: { datei: 'battle/enemy_kgj_sq_uhr_mx.png', zelle: 48, raster: 'boss' },
    enemy_vielrufer__ph_ds_vielrufer_mx: { datei: 'battle/enemy_vielrufer__ph_ds_vielrufer_mx.png', zelle: 96, raster: 'boss' },
  },
  begegnungen: {
    kgj_ds_harrow: 'enemy_kgj_eisen_mx',
    kgj_ds_marr: 'enemy_kgj_kessel_mx',
    kgj_ds_brandt: 'enemy_kgj_laterne_mx',
    kgj_ds_quill: 'enemy_kgj_maske_mx',
    kgj_ds_vos: 'enemy_kgj_sq_uhr_mx',
    ph_ds_vielrufer: 'enemy_vielrufer__ph_ds_vielrufer_mx',
  },
};
