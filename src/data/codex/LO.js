export default {
  id: 'LO',
  auftrag: 'Dunscar-Sektenmitglieder Hand + Sprecher (6)',
  ersetzt: [
    'enc:enemy_sk_asche_hand',
    'enc:enemy_sk_asche_sprecher',
    'enc:enemy_sk_chor_hand',
    'enc:enemy_sk_chor_sprecher',
    'enc:enemy_sk_flut_hand',
    'enc:enemy_sk_flut_sprecher',
  ],
  kampf: {
    enemy_sk_asche_hand_lo: { datei: 'battle/enemy_sk_asche_hand_lo.png', zelle: 64, raster: 'standard' },
    enemy_sk_asche_sprecher_lo: { datei: 'battle/enemy_sk_asche_sprecher_lo.png', zelle: 64, raster: 'standard' },
    enemy_sk_chor_hand_lo: { datei: 'battle/enemy_sk_chor_hand_lo.png', zelle: 64, raster: 'standard' },
    enemy_sk_chor_sprecher_lo: { datei: 'battle/enemy_sk_chor_sprecher_lo.png', zelle: 64, raster: 'standard' },
    enemy_sk_flut_hand_lo: { datei: 'battle/enemy_sk_flut_hand_lo.png', zelle: 64, raster: 'standard' },
    enemy_sk_flut_sprecher_lo: { datei: 'battle/enemy_sk_flut_sprecher_lo.png', zelle: 64, raster: 'standard' },
  },
  begegnungen: {
    enemy_sk_asche_hand: 'enemy_sk_asche_hand_lo',
    enemy_sk_asche_sprecher: 'enemy_sk_asche_sprecher_lo',
    enemy_sk_chor_hand: 'enemy_sk_chor_hand_lo',
    enemy_sk_chor_sprecher: 'enemy_sk_chor_sprecher_lo',
    enemy_sk_flut_hand: 'enemy_sk_flut_hand_lo',
    enemy_sk_flut_sprecher: 'enemy_sk_flut_sprecher_lo',
  },
};
