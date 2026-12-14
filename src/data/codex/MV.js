export default {
  id: 'MV',
  auftrag: 'Wexmoorer Elites + Echo der Namenlosen + Grauspäher (6)',
  ersetzt: ['enc:kellerkrebs_elite', 'enc:namensmade_elite', 'enc:pfahlbohrer_elite', 'enc:ratsherr_elite', 'enc:ph_namenlose_echo', 'enc:wx_grauspaeher_fight'],
  kampf: {
    enemy_kellerkrebs__kellerkrebs_elite_mv: { datei: 'battle/enemy_kellerkrebs__kellerkrebs_elite_mv.png', zelle: 64, raster: 'boss' },
    enemy_namensmade__namensmade_elite_mv: { datei: 'battle/enemy_namensmade__namensmade_elite_mv.png', zelle: 64, raster: 'boss' },
    enemy_pfahlbohrer__pfahlbohrer_elite_mv: { datei: 'battle/enemy_pfahlbohrer__pfahlbohrer_elite_mv.png', zelle: 64, raster: 'boss' },
    enemy_ratsherr__ratsherr_elite_mv: { datei: 'battle/enemy_ratsherr__ratsherr_elite_mv.png', zelle: 64, raster: 'boss' },
    enemy_namenlose__ph_namenlose_echo_mv: { datei: 'battle/enemy_namenlose__ph_namenlose_echo_mv.png', zelle: 96, raster: 'boss' },
    enemy_k3p_lampengutachter__wx_grauspaeher_fight_mv: { datei: 'battle/enemy_k3p_lampengutachter__wx_grauspaeher_fight_mv.png', zelle: 64, raster: 'standard' },
  },
  begegnungen: {
    kellerkrebs_elite: 'enemy_kellerkrebs__kellerkrebs_elite_mv',
    namensmade_elite: 'enemy_namensmade__namensmade_elite_mv',
    pfahlbohrer_elite: 'enemy_pfahlbohrer__pfahlbohrer_elite_mv',
    ratsherr_elite: 'enemy_ratsherr__ratsherr_elite_mv',
    ph_namenlose_echo: 'enemy_namenlose__ph_namenlose_echo_mv',
    wx_grauspaeher_fight: 'enemy_k3p_lampengutachter__wx_grauspaeher_fight_mv',
  },
};
