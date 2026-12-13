export default {
  id: 'LT',
  auftrag: 'Dunscar-Einzelgänger (5)',
  ersetzt: ['enc:ez_ds_kalkbrennerin', 'enc:ez_ds_rangierer', 'enc:ez_ds_schrankenkind', 'enc:ez_ds_streckenlaeufer', 'enc:ez_ds_walzenstimme'],
  kampf: {
    enemy_ez_ds_kalkbrennerin_lt: { datei: 'battle/enemy_ez_ds_kalkbrennerin_lt.png', zelle: 48, raster: 'standard' },
    enemy_ez_ds_rangierer_lt: { datei: 'battle/enemy_ez_ds_rangierer_lt.png', zelle: 48, raster: 'standard' },
    enemy_ez_ds_schrankenkind_lt: { datei: 'battle/enemy_ez_ds_schrankenkind_lt.png', zelle: 48, raster: 'standard' },
    enemy_ez_ds_streckenlaeufer_lt: { datei: 'battle/enemy_ez_ds_streckenlaeufer_lt.png', zelle: 48, raster: 'standard' },
    enemy_ez_ds_walzenstimme_lt: { datei: 'battle/enemy_ez_ds_walzenstimme_lt.png', zelle: 48, raster: 'standard' },
  },
  begegnungen: {
    ez_ds_kalkbrennerin: 'enemy_ez_ds_kalkbrennerin_lt',
    ez_ds_rangierer: 'enemy_ez_ds_rangierer_lt',
    ez_ds_schrankenkind: 'enemy_ez_ds_schrankenkind_lt',
    ez_ds_streckenlaeufer: 'enemy_ez_ds_streckenlaeufer_lt',
    ez_ds_walzenstimme: 'enemy_ez_ds_walzenstimme_lt',
  },
};
