export default {
  id: 'NF',
  auftrag: 'K4 Calderwick + Landstraße (10)',
  ersetzt: [
    'enc:vg_all_grenzstein',
    'enc:vg_all_grenzstein_elite',
    'enc:vg_all_zollhund',
    'enc:vg_all_zollhund_elite',
    'enc:vg_cw_seilbahnwaechter',
    'enc:nba_kabinenkasse_ziel',
    'enc:vg_cw_seilbahnwaechter_elite',
    'enc:vg_cw_stempelhand',
    'enc:cwx_cw_quittungsmarkt_waechter',
    'enc:vg_cw_stempelhand_elite',
  ],
  kampf: {
    enemy_vg_all_grenzstein_nf: {
      datei: 'battle/enemy_vg_all_grenzstein_nf.png', zelle: 64, raster: 'standard',
    },
    enemy_vg_all_grenzstein__vg_all_grenzstein_elite_nf: {
      datei: 'battle/enemy_vg_all_grenzstein__vg_all_grenzstein_elite_nf.png', zelle: 64, raster: 'boss',
    },
    enemy_vg_all_zollhund_nf: {
      datei: 'battle/enemy_vg_all_zollhund_nf.png', zelle: 48, raster: 'standard',
    },
    enemy_vg_all_zollhund__vg_all_zollhund_elite_nf: {
      datei: 'battle/enemy_vg_all_zollhund__vg_all_zollhund_elite_nf.png', zelle: 48, raster: 'boss',
    },
    enemy_vg_cw_seilbahnwaechter_nf: {
      datei: 'battle/enemy_vg_cw_seilbahnwaechter_nf.png', zelle: 64, raster: 'standard',
    },
    enemy_vg_cw_seilbahnwaechter__nba_kabinenkasse_ziel_nf: {
      datei: 'battle/enemy_vg_cw_seilbahnwaechter__nba_kabinenkasse_ziel_nf.png', zelle: 64, raster: 'standard',
    },
    enemy_vg_cw_seilbahnwaechter__vg_cw_seilbahnwaechter_elite_nf: {
      datei: 'battle/enemy_vg_cw_seilbahnwaechter__vg_cw_seilbahnwaechter_elite_nf.png', zelle: 64, raster: 'boss',
    },
    enemy_vg_cw_stempelhand_nf: {
      datei: 'battle/enemy_vg_cw_stempelhand_nf.png', zelle: 48, raster: 'standard',
    },
    enemy_vg_cw_stempelhand__cwx_cw_quittungsmarkt_waechter_nf: {
      datei: 'battle/enemy_vg_cw_stempelhand__cwx_cw_quittungsmarkt_waechter_nf.png', zelle: 48, raster: 'standard',
    },
    enemy_vg_cw_stempelhand__vg_cw_stempelhand_elite_nf: {
      datei: 'battle/enemy_vg_cw_stempelhand__vg_cw_stempelhand_elite_nf.png', zelle: 48, raster: 'boss',
    },
  },
  begegnungen: {
    vg_all_grenzstein: 'enemy_vg_all_grenzstein_nf',
    vg_all_grenzstein_elite: 'enemy_vg_all_grenzstein__vg_all_grenzstein_elite_nf',
    vg_all_zollhund: 'enemy_vg_all_zollhund_nf',
    vg_all_zollhund_elite: 'enemy_vg_all_zollhund__vg_all_zollhund_elite_nf',
    vg_cw_seilbahnwaechter: 'enemy_vg_cw_seilbahnwaechter_nf',
    nba_kabinenkasse_ziel: 'enemy_vg_cw_seilbahnwaechter__nba_kabinenkasse_ziel_nf',
    vg_cw_seilbahnwaechter_elite: 'enemy_vg_cw_seilbahnwaechter__vg_cw_seilbahnwaechter_elite_nf',
    vg_cw_stempelhand: 'enemy_vg_cw_stempelhand_nf',
    cwx_cw_quittungsmarkt_waechter: 'enemy_vg_cw_stempelhand__cwx_cw_quittungsmarkt_waechter_nf',
    vg_cw_stempelhand_elite: 'enemy_vg_cw_stempelhand__vg_cw_stempelhand_elite_nf',
  },
};
