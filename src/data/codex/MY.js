export default {
  id: 'MY',
  auftrag: 'Dunscars Schmelzglut-Wesen Teil 1 (6)',
  ersetzt: ['enc:sg_ofenpanzer', 'enc:sg_glutstaub', 'enc:sg_glutstaub_elite', 'enc:sg_kesselbrecher', 'enc:sg_schlackenlaeufer', 'enc:sg_schlackenlaeufer_elite'],
  kampf: {
    enemy_geruestklang__sg_ofenpanzer_my: { datei: 'battle/enemy_geruestklang__sg_ofenpanzer_my.png', zelle: 64, raster: 'boss' },
    enemy_kalkstaubgeist__sg_glutstaub_my: { datei: 'battle/enemy_kalkstaubgeist__sg_glutstaub_my.png', zelle: 64, raster: 'standard' },
    enemy_kalkstaubgeist__sg_glutstaub_elite_my: { datei: 'battle/enemy_kalkstaubgeist__sg_glutstaub_elite_my.png', zelle: 64, raster: 'boss' },
    enemy_nachhall__sg_kesselbrecher_my: { datei: 'battle/enemy_nachhall__sg_kesselbrecher_my.png', zelle: 64, raster: 'boss' },
    enemy_schichtgaenger__sg_schlackenlaeufer_my: { datei: 'battle/enemy_schichtgaenger__sg_schlackenlaeufer_my.png', zelle: 48, raster: 'standard' },
    enemy_schichtgaenger__sg_schlackenlaeufer_elite_my: { datei: 'battle/enemy_schichtgaenger__sg_schlackenlaeufer_elite_my.png', zelle: 48, raster: 'boss' },
  },
  begegnungen: {
    sg_ofenpanzer: 'enemy_geruestklang__sg_ofenpanzer_my',
    sg_glutstaub: 'enemy_kalkstaubgeist__sg_glutstaub_my',
    sg_glutstaub_elite: 'enemy_kalkstaubgeist__sg_glutstaub_elite_my',
    sg_kesselbrecher: 'enemy_nachhall__sg_kesselbrecher_my',
    sg_schlackenlaeufer: 'enemy_schichtgaenger__sg_schlackenlaeufer_my',
    sg_schlackenlaeufer_elite: 'enemy_schichtgaenger__sg_schlackenlaeufer_elite_my',
  },
};
