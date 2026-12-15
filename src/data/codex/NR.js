export default {
  id: 'NR',
  auftrag: 'Schlafkutsche komplett neu',
  ersetzt: ['enc:vg_all_boss_schlafkutsche', 'enc:vg_all_boss_schlafkutsche_phase2'],
  kampf: {
    enemy_vg_all_boss_schlafkutsche_nr: { datei: 'battle/enemy_vg_all_boss_schlafkutsche_nr.png', zelle: 96, raster: 'boss' },
  },
  begegnungen: {
    vg_all_boss_schlafkutsche_phase2: 'enemy_vg_all_boss_schlafkutsche_nr', // Phase 2 bleibt in der neuen Gestalt (Seb 15.12.)
    vg_all_boss_schlafkutsche: 'enemy_vg_all_boss_schlafkutsche_nr',
  },
};
