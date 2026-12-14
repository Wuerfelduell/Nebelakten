export default {
  id: 'MO',
  auftrag: 'Wexmoorer Kreaturen Teil 1 (6)',
  ersetzt: ['enc:namensmade', 'enc:pfahlbohrer', 'enc:kellerkrebs', 'enc:ratsherr', 'enc:weisslicht', 'enc:reetmann'],
  kampf: {
    enemy_namensmade_mo: { datei: 'battle/enemy_namensmade_mo.png', zelle: 64, raster: 'standard' },
    enemy_pfahlbohrer_mo: { datei: 'battle/enemy_pfahlbohrer_mo.png', zelle: 64, raster: 'standard' },
    enemy_kellerkrebs_mo: { datei: 'battle/enemy_kellerkrebs_mo.png', zelle: 64, raster: 'standard' },
    enemy_ratsherr_mo: { datei: 'battle/enemy_ratsherr_mo.png', zelle: 64, raster: 'standard' },
    enemy_weisslicht_mo: { datei: 'battle/enemy_weisslicht_mo.png', zelle: 64, raster: 'standard' },
    enemy_reetmann_mo: { datei: 'battle/enemy_reetmann_mo.png', zelle: 64, raster: 'standard' },
  },
  begegnungen: {
    namensmade: 'enemy_namensmade_mo',
    pfahlbohrer: 'enemy_pfahlbohrer_mo',
    kellerkrebs: 'enemy_kellerkrebs_mo',
    ratsherr: 'enemy_ratsherr_mo',
    weisslicht: 'enemy_weisslicht_mo',
    reetmann: 'enemy_reetmann_mo',
  },
};
