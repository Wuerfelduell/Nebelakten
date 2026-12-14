export default {
  id: 'MM',
  auftrag: 'Kettlegater Kreaturen Teil 4 (6)',
  ersetzt: ['enc:bronzeengel', 'enc:irrlicht', 'enc:schlammegel', 'enc:moorleiche', 'enc:kerzenfresser', 'enc:knochenwurm'],
  kampf: {
    enemy_bronzeengel_mm: { datei: 'battle/enemy_bronzeengel_mm.png', zelle: 64, raster: 'standard' },
    enemy_irrlicht_mm: { datei: 'battle/enemy_irrlicht_mm.png', zelle: 64, raster: 'standard' },
    enemy_schlammegel_mm: { datei: 'battle/enemy_schlammegel_mm.png', zelle: 64, raster: 'standard' },
    enemy_moorleiche_mm: { datei: 'battle/enemy_moorleiche_mm.png', zelle: 64, raster: 'standard' },
    enemy_kerzenfresser_mm: { datei: 'battle/enemy_kerzenfresser_mm.png', zelle: 64, raster: 'standard' },
    enemy_knochenwurm_mm: { datei: 'battle/enemy_knochenwurm_mm.png', zelle: 64, raster: 'standard' },
  },
  begegnungen: { bronzeengel: 'enemy_bronzeengel_mm', irrlicht: 'enemy_irrlicht_mm', schlammegel: 'enemy_schlammegel_mm', moorleiche: 'enemy_moorleiche_mm', kerzenfresser: 'enemy_kerzenfresser_mm', knochenwurm: 'enemy_knochenwurm_mm' },
};
