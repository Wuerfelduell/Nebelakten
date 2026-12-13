export default {
  id: 'LQ',
  auftrag: 'Dunscar-Anschlag-Elite Teil 1 (5, Boss-Raster)',
  ersetzt: ['enc:dan_aschenmutter_elite', 'enc:dan_bote_elite', 'enc:dan_eiserner_kessel_elite', 'enc:dan_falsches_signal_elite', 'enc:dan_lohnfresserin_elite'],
  kampf: {
    enemy_dan_aschenmutter_lq: { datei: 'battle/enemy_dan_aschenmutter_lq.png', zelle: 48, raster: 'boss' },
    enemy_dan_bote_lq: { datei: 'battle/enemy_dan_bote_lq.png', zelle: 48, raster: 'boss' },
    enemy_dan_eiserner_kessel_lq: { datei: 'battle/enemy_dan_eiserner_kessel_lq.png', zelle: 64, raster: 'boss' },
    enemy_dan_falsches_signal_lq: { datei: 'battle/enemy_dan_falsches_signal_lq.png', zelle: 64, raster: 'boss' },
    enemy_dan_lohnfresserin_lq: { datei: 'battle/enemy_dan_lohnfresserin_lq.png', zelle: 48, raster: 'boss' },
  },
  begegnungen: { dan_aschenmutter_elite: 'enemy_dan_aschenmutter_lq', dan_bote_elite: 'enemy_dan_bote_lq', dan_eiserner_kessel_elite: 'enemy_dan_eiserner_kessel_lq', dan_falsches_signal_elite: 'enemy_dan_falsches_signal_lq', dan_lohnfresserin_elite: 'enemy_dan_lohnfresserin_lq' },
};
