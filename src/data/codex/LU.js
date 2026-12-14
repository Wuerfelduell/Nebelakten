export default {
  id: 'LU',
  auftrag: 'Kettlegater Rostbrüder (4)',
  ersetzt: ['enc:rost_vater', 'enc:rost_schmied', 'enc:rost_schlaeger', 'enc:rost_werfer'],
  kampf: {
    enemy_rost_vater_lu: { datei: 'battle/enemy_rost_vater_lu.png', zelle: 48, raster: 'boss' },
    enemy_rost_schmied_lu: { datei: 'battle/enemy_rost_schmied_lu.png', zelle: 48, raster: 'standard' },
    enemy_rost_schlaeger_lu: { datei: 'battle/enemy_rost_schlaeger_lu.png', zelle: 48, raster: 'standard' },
    enemy_rost_werfer_lu: { datei: 'battle/enemy_rost_werfer_lu.png', zelle: 48, raster: 'standard' },
  },
  begegnungen: { rost_vater: 'enemy_rost_vater_lu', rost_schmied: 'enemy_rost_schmied_lu', rost_schlaeger: 'enemy_rost_schlaeger_lu', rost_werfer: 'enemy_rost_werfer_lu' },
};
