export default {
  id: 'KT',
  auftrag: 'Dunscar-Gegner volle Standard-Blätter',
  ersetzt: ['enc:schichtgaenger', 'enc:kalkstaubgeist', 'enc:signalkraehe', 'enc:lohnlistenmotte', 'enc:geruestklang', 'enc:nachhall'],
  kampf: {
    enemy_schichtgaenger_kt: { datei: 'battle/enemy_schichtgaenger_kt.png', zelle: 48, raster: 'standard' },
    enemy_kalkstaubgeist_kt: { datei: 'battle/enemy_kalkstaubgeist_kt.png', zelle: 64, raster: 'standard' },
    enemy_signalkraehe_kt: { datei: 'battle/enemy_signalkraehe_kt.png', zelle: 48, raster: 'standard' },
    enemy_lohnlistenmotte_kt: { datei: 'battle/enemy_lohnlistenmotte_kt.png', zelle: 48, raster: 'standard' },
    enemy_geruestklang_kt: { datei: 'battle/enemy_geruestklang_kt.png', zelle: 64, raster: 'standard' },
    enemy_nachhall_kt: { datei: 'battle/enemy_nachhall_kt.png', zelle: 64, raster: 'standard' },
  },
  begegnungen: { schichtgaenger: 'enemy_schichtgaenger_kt', kalkstaubgeist: 'enemy_kalkstaubgeist_kt', signalkraehe: 'enemy_signalkraehe_kt', lohnlistenmotte: 'enemy_lohnlistenmotte_kt', geruestklang: 'enemy_geruestklang_kt', nachhall: 'enemy_nachhall_kt' },
};
