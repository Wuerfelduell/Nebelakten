export default {
  id: 'MN',
  auftrag: 'Kettlegater Kreaturen Teil 5 (6)',
  ersetzt: ['enc:schaedelschwarm', 'enc:pestratte', 'enc:hustender', 'enc:glaskraehe', 'enc:splitterling', 'enc:kraterbrut'],
  kampf: {
    enemy_schaedelschwarm_mn: { datei: 'battle/enemy_schaedelschwarm_mn.png', zelle: 64, raster: 'standard' },
    enemy_pestratte_mn: { datei: 'battle/enemy_pestratte_mn.png', zelle: 64, raster: 'standard' },
    enemy_hustender_mn: { datei: 'battle/enemy_hustender_mn.png', zelle: 64, raster: 'standard' },
    enemy_glaskraehe_mn: { datei: 'battle/enemy_glaskraehe_mn.png', zelle: 64, raster: 'standard' },
    enemy_splitterling_mn: { datei: 'battle/enemy_splitterling_mn.png', zelle: 48, raster: 'standard' },
    enemy_kraterbrut_mn: { datei: 'battle/enemy_kraterbrut_mn.png', zelle: 64, raster: 'standard' },
  },
  begegnungen: { schaedelschwarm: 'enemy_schaedelschwarm_mn', pestratte: 'enemy_pestratte_mn', hustender: 'enemy_hustender_mn', glaskraehe: 'enemy_glaskraehe_mn', splitterling: 'enemy_splitterling_mn', kraterbrut: 'enemy_kraterbrut_mn' },
};
