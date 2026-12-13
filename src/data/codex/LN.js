export default {
  id: 'LN',
  auftrag: 'Dunscar-Sektenhäupter (3, Boss-Raster)',
  ersetzt: ['enc:enemy_sk_asche_haupt', 'enc:enemy_sk_chor_haupt', 'enc:enemy_sk_flut_haupt'],
  kampf: {
    enemy_sk_asche_haupt_ln: { datei: 'battle/enemy_sk_asche_haupt_ln.png', zelle: 96, raster: 'boss', aliase: { attack: 'attack1', special: 'special', cast: 'attack2', phase2: 'special' } },
    enemy_sk_chor_haupt_ln: { datei: 'battle/enemy_sk_chor_haupt_ln.png', zelle: 96, raster: 'boss', aliase: { attack: 'attack1', special: 'special', cast: 'attack2', phase2: 'special' } },
    enemy_sk_flut_haupt_ln: { datei: 'battle/enemy_sk_flut_haupt_ln.png', zelle: 96, raster: 'boss', aliase: { attack: 'attack1', special: 'special', cast: 'attack2', phase2: 'special' } },
  },
  begegnungen: { enemy_sk_asche_haupt: 'enemy_sk_asche_haupt_ln', enemy_sk_chor_haupt: 'enemy_sk_chor_haupt_ln', enemy_sk_flut_haupt: 'enemy_sk_flut_haupt_ln' },
};
