export default {
  id: 'NC',
  auftrag: 'Die übrigen fünf Rivalen + wiederkehrender Bürgermeister (6)',
  ersetzt: ['enc:rivale_echo_6', 'enc:rivale_kessel_6', 'enc:rivale_sq_moor_6', 'enc:rivale_sq_uhr_6', 'enc:rivale_sq_waage_6', 'enc:ph_buergermeister_echo'],
  kampf: {
    enemy_rv_echo_nc: { datei: 'battle/enemy_rv_echo_nc.png', zelle: 48, raster: 'boss' },
    enemy_rv_kessel_nc: { datei: 'battle/enemy_rv_kessel_nc.png', zelle: 48, raster: 'boss' },
    enemy_rv_sq_moor_nc: { datei: 'battle/enemy_rv_sq_moor_nc.png', zelle: 48, raster: 'boss' },
    enemy_rv_sq_uhr_nc: { datei: 'battle/enemy_rv_sq_uhr_nc.png', zelle: 48, raster: 'boss' },
    enemy_rv_sq_waage_nc: { datei: 'battle/enemy_rv_sq_waage_nc.png', zelle: 48, raster: 'boss' },
    enemy_buergermeister__ph_buergermeister_echo_nc: { datei: 'battle/enemy_buergermeister__ph_buergermeister_echo_nc.png', zelle: 96, raster: 'boss' },
  },
  begegnungen: {
    rivale_echo_5: 'enemy_rv_echo_nc', rivale_echo_6: 'enemy_rv_echo_nc', rivale_echo_7: 'enemy_rv_echo_nc', rivale_echo_8: 'enemy_rv_echo_nc', rivale_echo_9: 'enemy_rv_echo_nc',
    rivale_kessel_5: 'enemy_rv_kessel_nc', rivale_kessel_6: 'enemy_rv_kessel_nc', rivale_kessel_7: 'enemy_rv_kessel_nc', rivale_kessel_8: 'enemy_rv_kessel_nc', rivale_kessel_9: 'enemy_rv_kessel_nc',
    rivale_sq_moor_5: 'enemy_rv_sq_moor_nc', rivale_sq_moor_6: 'enemy_rv_sq_moor_nc', rivale_sq_moor_7: 'enemy_rv_sq_moor_nc', rivale_sq_moor_8: 'enemy_rv_sq_moor_nc', rivale_sq_moor_9: 'enemy_rv_sq_moor_nc',
    rivale_sq_uhr_5: 'enemy_rv_sq_uhr_nc', rivale_sq_uhr_6: 'enemy_rv_sq_uhr_nc', rivale_sq_uhr_7: 'enemy_rv_sq_uhr_nc', rivale_sq_uhr_8: 'enemy_rv_sq_uhr_nc', rivale_sq_uhr_9: 'enemy_rv_sq_uhr_nc',
    rivale_sq_waage_5: 'enemy_rv_sq_waage_nc', rivale_sq_waage_6: 'enemy_rv_sq_waage_nc', rivale_sq_waage_7: 'enemy_rv_sq_waage_nc', rivale_sq_waage_8: 'enemy_rv_sq_waage_nc', rivale_sq_waage_9: 'enemy_rv_sq_waage_nc',
    ph_buergermeister_echo: 'enemy_buergermeister__ph_buergermeister_echo_nc',
  },
};
