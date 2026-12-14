export default {
  id: 'MR',
  auftrag: 'Kettlegater Menschen Teil 1 (6)',
  ersetzt: ['enc:chorwaechter', 'enc:falschgeldpraeger', 'enc:kanalschmuggler', 'enc:laternendieb', 'enc:nachtkraemer', 'enc:pfandeintreiber'],
  kampf: {
    enemy_chorwaechter_mr: { datei: 'battle/enemy_chorwaechter_mr.png', zelle: 48, raster: 'standard' },
    enemy_falschgeldpraeger_mr: { datei: 'battle/enemy_falschgeldpraeger_mr.png', zelle: 48, raster: 'standard' },
    enemy_kanalschmuggler_mr: { datei: 'battle/enemy_kanalschmuggler_mr.png', zelle: 48, raster: 'standard' },
    enemy_laternendieb_mr: { datei: 'battle/enemy_laternendieb_mr.png', zelle: 48, raster: 'standard' },
    enemy_nachtkraemer_mr: { datei: 'battle/enemy_nachtkraemer_mr.png', zelle: 48, raster: 'standard' },
    enemy_pfandeintreiber_mr: { datei: 'battle/enemy_pfandeintreiber_mr.png', zelle: 48, raster: 'standard' },
  },
  begegnungen: {
    chorwaechter: 'enemy_chorwaechter_mr',
    falschgeldpraeger: 'enemy_falschgeldpraeger_mr',
    kanalschmuggler: 'enemy_kanalschmuggler_mr',
    laternendieb: 'enemy_laternendieb_mr',
    nachtkraemer: 'enemy_nachtkraemer_mr',
    pfandeintreiber: 'enemy_pfandeintreiber_mr',
  },
};
