export default {
  id: 'LR',
  auftrag: 'Dunscar-Anschlag-Elite Teil 2 (4, Boss-Raster)',
  ersetzt: ['enc:dan_schichtbaron_elite', 'enc:dan_staubkoenig_elite', 'enc:dan_vorarbeiterin_elite', 'enc:dan_weisse_kraehe_elite'],
  kampf: {
    enemy_dan_schichtbaron_lr: { datei: 'battle/enemy_dan_schichtbaron_lr.png', zelle: 48, raster: 'boss' },
    enemy_dan_staubkoenig_lr: { datei: 'battle/enemy_dan_staubkoenig_lr.png', zelle: 64, raster: 'boss' },
    enemy_dan_vorarbeiterin_lr: { datei: 'battle/enemy_dan_vorarbeiterin_lr.png', zelle: 64, raster: 'boss' },
    enemy_dan_weisse_kraehe_lr: { datei: 'battle/enemy_dan_weisse_kraehe_lr.png', zelle: 48, raster: 'boss' },
  },
  begegnungen: {
    dan_schichtbaron_elite: 'enemy_dan_schichtbaron_lr',
    dan_staubkoenig_elite: 'enemy_dan_staubkoenig_lr',
    dan_vorarbeiterin_elite: 'enemy_dan_vorarbeiterin_lr',
    dan_weisse_kraehe_elite: 'enemy_dan_weisse_kraehe_lr',
  },
};
