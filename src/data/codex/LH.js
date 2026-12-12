export default {
  id: 'LH',
  auftrag: 'Dunscar-Gebietsbosse',
  ersetzt: ['enc:ds_gb_weichenfresser', 'enc:ds_gb_bruchmeister', 'enc:ds_gb_schluchtrufer', 'enc:ds_gb_tiefenvorarbeiter'],
  kampf: {
    enemy_ds_gb_weichenfresser_lh: { datei: 'battle/enemy_ds_gb_weichenfresser_lh.png', zelle: 96, raster: 'boss' },
    enemy_ds_gb_bruchmeister_lh: { datei: 'battle/enemy_ds_gb_bruchmeister_lh.png', zelle: 96, raster: 'boss' },
    enemy_ds_gb_schluchtrufer_lh: { datei: 'battle/enemy_ds_gb_schluchtrufer_lh.png', zelle: 96, raster: 'boss' },
    enemy_ds_gb_tiefenvorarbeiter_lh: { datei: 'battle/enemy_ds_gb_tiefenvorarbeiter_lh.png', zelle: 128, raster: 'boss' },
  },
  begegnungen: {
    ds_gb_weichenfresser: 'enemy_ds_gb_weichenfresser_lh',
    ds_gb_bruchmeister: 'enemy_ds_gb_bruchmeister_lh',
    ds_gb_schluchtrufer: 'enemy_ds_gb_schluchtrufer_lh',
    ds_gb_tiefenvorarbeiter: 'enemy_ds_gb_tiefenvorarbeiter_lh',
  },
};
