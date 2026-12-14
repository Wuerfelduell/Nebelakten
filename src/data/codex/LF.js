export default {
  id: 'LF',
  auftrag: 'Dunscar-Prüfungsgegner Teil 1',
  ersetzt: [
    'enc:k3p_lampengutachter',
    'enc:k3p_gegenzeugenknuepfer',
    'enc:k3p_garderobenpfaender',
    'enc:k3p_pausenfischer',
    'enc:k3p_chargenpruefer',
  ],
  kampf: {
    enemy_k3p_lampengutachter_lf: { datei: 'battle/enemy_k3p_lampengutachter_lf.png', zelle: 64, raster: 'boss' },
    enemy_k3p_gegenzeugenknuepfer_lf: { datei: 'battle/enemy_k3p_gegenzeugenknuepfer_lf.png', zelle: 64, raster: 'boss' },
    enemy_k3p_garderobenpfaender_lf: { datei: 'battle/enemy_k3p_garderobenpfaender_lf.png', zelle: 64, raster: 'boss' },
    enemy_k3p_pausenfischer_lf: { datei: 'battle/enemy_k3p_pausenfischer_lf.png', zelle: 64, raster: 'boss' },
    enemy_k3p_chargenpruefer_lf: { datei: 'battle/enemy_k3p_chargenpruefer_lf.png', zelle: 64, raster: 'boss' },
  },
  begegnungen: {
    k3p_lampengutachter: 'enemy_k3p_lampengutachter_lf',
    k3p_gegenzeugenknuepfer: 'enemy_k3p_gegenzeugenknuepfer_lf',
    k3p_garderobenpfaender: 'enemy_k3p_garderobenpfaender_lf',
    k3p_pausenfischer: 'enemy_k3p_pausenfischer_lf',
    k3p_chargenpruefer: 'enemy_k3p_chargenpruefer_lf',
  },
};
