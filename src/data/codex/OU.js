export default {
  id: 'OU', auftrag: 'Nachbesserung nach Boss-Video (Kulissen, Schmugglerkönigin)',
  ersetzt: ['enc:schmugglerkoenigin', 'enc:schmugglerkoenigin_elite', 'enc:hs_engel_1', 'enc:hs_engel_2', 'enc:hs_engel_3', 'enc:hs2_engel_1', 'enc:hs2_engel_2', 'enc:hs2_engel_3'],
  kampf: {
    enemy_schmugglerkoenigin_ou: { datei: 'battle/enemy_schmugglerkoenigin_ou.png', zelle: 128, raster: 'boss' },
    enemy_hs_engel_1_ou: { datei: 'battle/enemy_hs_engel_1_ou.png', zelle: 128, raster: 'boss12', aliase: { attack: 'attack1', special: 'special', cast: 'attack2' } },
    enemy_hs_engel_2_ou: { datei: 'battle/enemy_hs_engel_2_ou.png', zelle: 128, raster: 'boss12', aliase: { attack: 'attack1', special: 'special', cast: 'attack2' } },
    enemy_hs_engel_3_ou: { datei: 'battle/enemy_hs_engel_3_ou.png', zelle: 128, raster: 'boss12', aliase: { attack: 'attack1', special: 'special', cast: 'attack2' } },
  },
  kampfEffekte: {
    enemy_starling_s3: { datei: 'battle/starling_s3_fx.png', zelle: 384, raster: 'fx6', versatz: [192, 224] },
  },
  begegnungen: { schmugglerkoenigin: 'enemy_schmugglerkoenigin_ou', schmugglerkoenigin_elite: 'enemy_schmugglerkoenigin_ou',
    hs_engel_1: 'enemy_hs_engel_1_ou', hs_engel_2: 'enemy_hs_engel_2_ou', hs_engel_3: 'enemy_hs_engel_3_ou',
    hs2_engel_1: 'enemy_hs_engel_1_ou', hs2_engel_2: 'enemy_hs_engel_2_ou', hs2_engel_3: 'enemy_hs_engel_3_ou' },
  orte: {
    bh_winterpromenade: 'bg_kb_liegewiese_im_raureif', bh_winterpromenade__warm: 'bg_kb_liegewiese_im_raureif',
    bh_speisesaal: 'bg_kb_speisesaal_nach_der_kur', bh_speisesaal__warm: 'bg_kb_speisesaal_nach_der_kur',
    cw_archivsaal: 'bg_kb_kartensaal_unter_glas', cw_kueche: 'bg_kb_schleusenwaerterkueche',
    bh_wurzelkammer: 'bg_kb_wurzelkeller_der_apotheke', bh_wurzelkammer__warm: 'bg_kb_wurzelkeller_der_apotheke',
    wx_wachhaus: 'bg_kb_kommissionszimmer', wx_akademie: 'bg_kb_saal_der_stadtvermessung',
    bh_mutterhaus: 'bg_kb_kurhalle_im_morgenlicht', bh_mutterhaus__warm: 'bg_kb_kurhalle_im_morgenlicht',
    wx_kahn: 'bg_kb_regenstube_der_faehre', cw_pfandhaus: 'bg_kb_uhrenhof_der_pfandleihe',
    bh_pavillon: 'bg_kb_musikpavillon_im_regen', bh_pavillon__warm: 'bg_kb_musikpavillon_im_regen',
  },
};
