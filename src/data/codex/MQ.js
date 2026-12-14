export default {
  id: 'MQ',
  auftrag: 'Wexmoorer Kreaturen Teil 3 (6)',
  ersetzt: ['enc:salzgeist', 'enc:torfleiche', 'enc:torfwurm', 'enc:glasmoewe', 'enc:linsensplitter', 'enc:lichtbrut'],
  kampf: {
    enemy_salzgeist_mq: { datei: 'battle/enemy_salzgeist_mq.png', zelle: 64, raster: 'standard' },
    enemy_torfleiche_mq: { datei: 'battle/enemy_torfleiche_mq.png', zelle: 64, raster: 'standard' },
    enemy_torfwurm_mq: { datei: 'battle/enemy_torfwurm_mq.png', zelle: 64, raster: 'standard' },
    enemy_glasmoewe_mq: { datei: 'battle/enemy_glasmoewe_mq.png', zelle: 64, raster: 'standard' },
    enemy_linsensplitter_mq: { datei: 'battle/enemy_linsensplitter_mq.png', zelle: 64, raster: 'standard' },
    enemy_lichtbrut_mq: { datei: 'battle/enemy_lichtbrut_mq.png', zelle: 64, raster: 'standard' },
  },
  begegnungen: {
    salzgeist: 'enemy_salzgeist_mq',
    torfleiche: 'enemy_torfleiche_mq',
    torfwurm: 'enemy_torfwurm_mq',
    glasmoewe: 'enemy_glasmoewe_mq',
    linsensplitter: 'enemy_linsensplitter_mq',
    lichtbrut: 'enemy_lichtbrut_mq',
  },
};
