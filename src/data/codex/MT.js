export default {
  id: 'MT',
  auftrag: 'Wexmoorer Einzelgänger Teil 1 (6)',
  ersetzt: ['enc:ez_baender', 'enc:ez_brennerin', 'enc:ez_glockenfischer', 'enc:ez_maskenwirt', 'enc:ez_reetkoenig', 'enc:ez_schleusendieb'],
  kampf: {
    enemy_ez_baender_mt: { datei: 'battle/enemy_ez_baender_mt.png', zelle: 48, raster: 'standard' },
    enemy_ez_brennerin_mt: { datei: 'battle/enemy_ez_brennerin_mt.png', zelle: 48, raster: 'standard' },
    enemy_ez_glockenfischer_mt: { datei: 'battle/enemy_ez_glockenfischer_mt.png', zelle: 48, raster: 'standard' },
    enemy_ez_maskenwirt_mt: { datei: 'battle/enemy_ez_maskenwirt_mt.png', zelle: 48, raster: 'standard' },
    enemy_ez_reetkoenig_mt: { datei: 'battle/enemy_ez_reetkoenig_mt.png', zelle: 48, raster: 'standard' },
    enemy_ez_schleusendieb_mt: { datei: 'battle/enemy_ez_schleusendieb_mt.png', zelle: 48, raster: 'standard' },
  },
  begegnungen: {
    ez_baender: 'enemy_ez_baender_mt',
    ez_brennerin: 'enemy_ez_brennerin_mt',
    ez_glockenfischer: 'enemy_ez_glockenfischer_mt',
    ez_maskenwirt: 'enemy_ez_maskenwirt_mt',
    ez_reetkoenig: 'enemy_ez_reetkoenig_mt',
    ez_schleusendieb: 'enemy_ez_schleusendieb_mt',
  },
};
