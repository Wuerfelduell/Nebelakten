export default {
  id: 'ML',
  auftrag: 'Kettlegater Kreaturen Teil 3 (6)',
  ersetzt: ['enc:traumfaden', 'enc:sternlicht', 'enc:stimmenfresser', 'enc:silberbad_schleim', 'enc:negativ_geist', 'enc:ertrunkener'],
  kampf: {
    enemy_traumfaden_ml: { datei: 'battle/enemy_traumfaden_ml.png', zelle: 64, raster: 'standard' },
    enemy_sternlicht_ml: { datei: 'battle/enemy_sternlicht_ml.png', zelle: 64, raster: 'standard' },
    enemy_stimmenfresser_ml: { datei: 'battle/enemy_stimmenfresser_ml.png', zelle: 64, raster: 'standard' },
    enemy_silberbad_schleim_ml: { datei: 'battle/enemy_silberbad_schleim_ml.png', zelle: 64, raster: 'standard' },
    enemy_negativ_geist_ml: { datei: 'battle/enemy_negativ_geist_ml.png', zelle: 64, raster: 'standard' },
    enemy_ertrunkener_ml: { datei: 'battle/enemy_ertrunkener_ml.png', zelle: 64, raster: 'standard' },
  },
  begegnungen: {
    traumfaden: 'enemy_traumfaden_ml',
    sternlicht: 'enemy_sternlicht_ml',
    stimmenfresser: 'enemy_stimmenfresser_ml',
    silberbad_schleim: 'enemy_silberbad_schleim_ml',
    negativ_geist: 'enemy_negativ_geist_ml',
    ertrunkener: 'enemy_ertrunkener_ml',
  },
};
