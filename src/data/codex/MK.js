export default {
  id: 'MK',
  auftrag: 'Kettlegater Kreaturen Teil 2 (6)',
  ersetzt: ['enc:archive_rats', 'enc:gesangbuchgeist', 'enc:mirror_shade', 'enc:uhrwerkwaechter', 'enc:gasgeist', 'enc:kanalkroete'],
  kampf: {
    enemy_aktenfresser_mk: { datei: 'battle/enemy_aktenfresser_mk.png', zelle: 64, raster: 'standard' },
    enemy_gesangbuchgeist_mk: { datei: 'battle/enemy_gesangbuchgeist_mk.png', zelle: 64, raster: 'standard' },
    enemy_spiegelschatten_mk: { datei: 'battle/enemy_spiegelschatten_mk.png', zelle: 64, raster: 'standard' },
    enemy_uhrwerkwaechter_mk: { datei: 'battle/enemy_uhrwerkwaechter_mk.png', zelle: 64, raster: 'standard' },
    enemy_gasgeist_mk: { datei: 'battle/enemy_gasgeist_mk.png', zelle: 64, raster: 'standard' },
    enemy_kanalkroete_mk: { datei: 'battle/enemy_kanalkroete_mk.png', zelle: 64, raster: 'standard' },
  },
  begegnungen: {
    archive_rats: 'enemy_aktenfresser_mk',
    gesangbuchgeist: 'enemy_gesangbuchgeist_mk',
    mirror_shade: 'enemy_spiegelschatten_mk',
    uhrwerkwaechter: 'enemy_uhrwerkwaechter_mk',
    gasgeist: 'enemy_gasgeist_mk',
    kanalkroete: 'enemy_kanalkroete_mk',
  },
};
