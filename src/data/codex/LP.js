export default {
  id: 'LP',
  auftrag: 'Sektennovizen (K3) + Kopfgeld-Pfadgänger (K1) (6)',
  ersetzt: ['enc:enemy_sk_asche_novize', 'enc:enemy_sk_chor_novize', 'enc:enemy_sk_flut_novize', 'enc:kg_kopfgeld_pfandvogt', 'enc:kg_kopfgeld_schichtdieb', 'enc:kg_kopfgeld_siegelbrecher'],
  kampf: {
    enemy_sk_asche_novize_lp: { datei: 'battle/enemy_sk_asche_novize_lp.png', zelle: 48, raster: 'standard' },
    enemy_sk_chor_novize_lp: { datei: 'battle/enemy_sk_chor_novize_lp.png', zelle: 48, raster: 'standard' },
    enemy_sk_flut_novize_lp: { datei: 'battle/enemy_sk_flut_novize_lp.png', zelle: 48, raster: 'standard' },
    enemy_kg_kopfgeld_pfandvogt_lp: { datei: 'battle/enemy_kg_kopfgeld_pfandvogt_lp.png', zelle: 48, raster: 'standard' },
    enemy_kg_kopfgeld_schichtdieb_lp: { datei: 'battle/enemy_kg_kopfgeld_schichtdieb_lp.png', zelle: 48, raster: 'standard' },
    enemy_kg_kopfgeld_siegelbrecher_lp: { datei: 'battle/enemy_kg_kopfgeld_siegelbrecher_lp.png', zelle: 48, raster: 'standard' },
  },
  begegnungen: {
    enemy_sk_asche_novize: 'enemy_sk_asche_novize_lp',
    enemy_sk_chor_novize: 'enemy_sk_chor_novize_lp',
    enemy_sk_flut_novize: 'enemy_sk_flut_novize_lp',
    kg_kopfgeld_pfandvogt: 'enemy_kg_kopfgeld_pfandvogt_lp',
    kg_kopfgeld_schichtdieb: 'enemy_kg_kopfgeld_schichtdieb_lp',
    kg_kopfgeld_siegelbrecher: 'enemy_kg_kopfgeld_siegelbrecher_lp',
  },
};
