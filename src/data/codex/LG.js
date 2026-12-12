export default {
  id: 'LG',
  auftrag: 'Dunscar-Prüfungsgegner Teil 2',
  ersetzt: ['enc:k3p_brueckenpresser', 'enc:k3p_zollriegel', 'enc:k3p_fristpfaender', 'enc:k3p_schichtsammler', 'enc:k3p_gangaufseher'],
  kampf: {
    enemy_k3p_brueckenpresser_lg: { datei: 'battle/enemy_k3p_brueckenpresser_lg.png', zelle: 64, raster: 'boss' },
    enemy_k3p_zollriegel_lg: { datei: 'battle/enemy_k3p_zollriegel_lg.png', zelle: 64, raster: 'boss' },
    enemy_k3p_fristpfaender_lg: { datei: 'battle/enemy_k3p_fristpfaender_lg.png', zelle: 64, raster: 'boss' },
    enemy_k3p_schichtsammler_lg: { datei: 'battle/enemy_k3p_schichtsammler_lg.png', zelle: 64, raster: 'boss' },
    enemy_k3p_gangaufseher_lg: { datei: 'battle/enemy_k3p_gangaufseher_lg.png', zelle: 64, raster: 'boss' },
  },
  begegnungen: {
    k3p_brueckenpresser: 'enemy_k3p_brueckenpresser_lg',
    k3p_zollriegel: 'enemy_k3p_zollriegel_lg',
    k3p_fristpfaender: 'enemy_k3p_fristpfaender_lg',
    k3p_schichtsammler: 'enemy_k3p_schichtsammler_lg',
    k3p_gangaufseher: 'enemy_k3p_gangaufseher_lg',
  },
};
