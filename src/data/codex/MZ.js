export default {
  id: 'MZ',
  auftrag: 'Aschenkrähen + Zoll-Elites (6)',
  ersetzt: ['enc:sg_aschenkraehe', 'enc:sg_aschenkraehe_elite', 'enc:za_gerueststimme_elite', 'enc:za_kalkfresser_elite', 'enc:za_stellwerksecho_elite', 'enc:za_salzkraehe_elite'],
  kampf: {
    enemy_signalkraehe__sg_aschenkraehe_mz: { datei: 'battle/enemy_signalkraehe__sg_aschenkraehe_mz.png', zelle: 48, raster: 'standard' },
    enemy_signalkraehe__sg_aschenkraehe_elite_mz: { datei: 'battle/enemy_signalkraehe__sg_aschenkraehe_elite_mz.png', zelle: 48, raster: 'boss' },
    enemy_geruestklang__za_gerueststimme_elite_mz: { datei: 'battle/enemy_geruestklang__za_gerueststimme_elite_mz.png', zelle: 64, raster: 'boss' },
    enemy_kalkstaubgeist__za_kalkfresser_elite_mz: { datei: 'battle/enemy_kalkstaubgeist__za_kalkfresser_elite_mz.png', zelle: 64, raster: 'boss' },
    enemy_nachhall__za_stellwerksecho_elite_mz: { datei: 'battle/enemy_nachhall__za_stellwerksecho_elite_mz.png', zelle: 64, raster: 'boss' },
    enemy_signalkraehe__za_salzkraehe_elite_mz: { datei: 'battle/enemy_signalkraehe__za_salzkraehe_elite_mz.png', zelle: 48, raster: 'boss' },
  },
  begegnungen: {
    sg_aschenkraehe: 'enemy_signalkraehe__sg_aschenkraehe_mz',
    sg_aschenkraehe_elite: 'enemy_signalkraehe__sg_aschenkraehe_elite_mz',
    za_gerueststimme_elite: 'enemy_geruestklang__za_gerueststimme_elite_mz',
    za_kalkfresser_elite: 'enemy_kalkstaubgeist__za_kalkfresser_elite_mz',
    za_stellwerksecho_elite: 'enemy_nachhall__za_stellwerksecho_elite_mz',
    za_salzkraehe_elite: 'enemy_signalkraehe__za_salzkraehe_elite_mz',
  },
};
