export default {
  id: 'LV',
  auftrag: 'Kettlegater Schleierschwestern (4)',
  ersetzt: ['enc:schleier_mutter', 'enc:schleier_seherin', 'enc:schleier_messerin', 'enc:schleier_novizin'],
  kampf: {
    enemy_schleier_mutter_lv: { datei: 'battle/enemy_schleier_mutter_lv.png', zelle: 48, raster: 'boss' },
    enemy_schleier_seherin_lv: { datei: 'battle/enemy_schleier_seherin_lv.png', zelle: 48, raster: 'standard' },
    enemy_schleier_messerin_lv: { datei: 'battle/enemy_schleier_messerin_lv.png', zelle: 48, raster: 'standard' },
    enemy_schleier_novizin_lv: { datei: 'battle/enemy_schleier_novizin_lv.png', zelle: 48, raster: 'standard' },
  },
  begegnungen: {
    schleier_mutter: 'enemy_schleier_mutter_lv',
    schleier_seherin: 'enemy_schleier_seherin_lv',
    schleier_messerin: 'enemy_schleier_messerin_lv',
    schleier_novizin: 'enemy_schleier_novizin_lv',
  },
};
