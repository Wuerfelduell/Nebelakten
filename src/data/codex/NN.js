export default {
  id: 'NN',
  auftrag: 'Dunscar-Anschlag: Zahlmeister und Namensmotte eigen',
  ersetzt: ['enc:dan_zahlmeister_boss', 'enc:dan_listenfresserin_elite'],
  kampf: {
    enemy_dan_zahlmeister_nn: { datei: 'battle/enemy_dan_zahlmeister_nn.png', zelle: 64, raster: 'boss' },
    enemy_dan_namensmotte_nn: { datei: 'battle/enemy_dan_namensmotte_nn.png', zelle: 48, raster: 'standard' },
  },
  begegnungen: { dan_zahlmeister_boss: 'enemy_dan_zahlmeister_nn', dan_listenfresserin_elite: 'enemy_dan_namensmotte_nn' },
};
