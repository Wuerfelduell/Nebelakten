export default {
  id: 'ME',
  auftrag: 'Kettlegater Einzelfiguren (6)',
  ersetzt: ['enc:silas_fight', 'enc:rook_fight', 'enc:maskenspieler', 'enc:grubenkampf', 'enc:choir_zealots', 'enc:schlachtergehilfe'],
  kampf: {
    enemy_silas_me: { datei: 'battle/enemy_silas_me.png', zelle: 48, raster: 'standard' },
    enemy_rook_me: { datei: 'battle/enemy_rook_me.png', zelle: 48, raster: 'standard' },
    enemy_maskenspieler_me: { datei: 'battle/enemy_maskenspieler_me.png', zelle: 48, raster: 'standard' },
    enemy_grubenkaempfer_me: { datei: 'battle/enemy_grubenkaempfer_me.png', zelle: 48, raster: 'standard' },
    enemy_chorfanatiker_me: { datei: 'battle/enemy_chorfanatiker_me.png', zelle: 48, raster: 'standard' },
    enemy_schlachtergehilfe_me: { datei: 'battle/enemy_schlachtergehilfe_me.png', zelle: 48, raster: 'standard' },
  },
  begegnungen: {
    silas_fight: 'enemy_silas_me',
    rook_fight: 'enemy_rook_me',
    maskenspieler: 'enemy_maskenspieler_me',
    grubenkampf: 'enemy_grubenkaempfer_me',
    choir_zealots: 'enemy_chorfanatiker_me',
    schlachtergehilfe: 'enemy_schlachtergehilfe_me',
  },
};
