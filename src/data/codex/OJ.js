// Boss-Zuordnungen bis zu Sebs Abnahme zurückgehalten (Claude 17.12.): docs/art/oj/boss_wartet.md
export default {
  id: 'OJ', auftrag: 'Fehlblätter nach Bestiar-Karten neu gezeichnet (16)',
  ersetzt: [ 'enc:auf_schaffner', 'enc:sg_glutstaub', 'enc:sg_aschenweberin', 'enc:sg_kesselbrecher', 'enc:sg_schlackenlaeufer', 'enc:sg_aschenkraehe', 'enc:sg_schlackenbraut', 'enc:sg_glutschaffner', 'enc:sg_ofenpanzer', 'enc:bn_der_bremser_von_sechs', 'enc:dan_hueter_boss'],
  kampf: {
    enemy_k5s_sammler_oj: { datei: 'battle/enemy_k5s_sammler_oj.png', zelle: 96, raster: 'boss' },
    enemy_dan_hueter_oj: { datei: 'battle/enemy_dan_hueter_oj.png', zelle: 96, raster: 'standard' },
    enemy_bn_der_zweite_vorhauer__sg_schlackenvorhauer_oj: { datei: 'battle/enemy_bn_der_zweite_vorhauer__sg_schlackenvorhauer_oj.png', zelle: 96, raster: 'standard' },
    enemy_ds_gb_bruchmeister_lh_oj: { datei: 'battle/enemy_ds_gb_bruchmeister_lh_oj.png', zelle: 96, raster: 'boss' },
    enemy_ds_gb_schluchtrufer_lh_oj: { datei: 'battle/enemy_ds_gb_schluchtrufer_lh_oj.png', zelle: 96, raster: 'boss' },
    enemy_bn_schaffner_ohne_zug__k6_schaffner2_oj: { datei: 'battle/enemy_bn_schaffner_ohne_zug__k6_schaffner2_oj.png', zelle: 48, raster: 'standard' },
    enemy_bn_schaffner_ohne_zug__auf_schaffner_oj: { datei: 'battle/enemy_bn_schaffner_ohne_zug__auf_schaffner_oj.png', zelle: 48, raster: 'standard' },
    enemy_kalkstaubgeist__sg_glutstaub_my_oj: { datei: 'battle/enemy_kalkstaubgeist__sg_glutstaub_my_oj.png', zelle: 64, raster: 'standard' },
    enemy_ke_aschenweberin_mf_oj: { datei: 'battle/enemy_ke_aschenweberin_mf_oj.png', zelle: 48, raster: 'boss' },
    enemy_nachhall__sg_kesselbrecher_my_oj: { datei: 'battle/enemy_nachhall__sg_kesselbrecher_my_oj.png', zelle: 64, raster: 'boss' },
    enemy_schichtgaenger__sg_schlackenlaeufer_my_oj: { datei: 'battle/enemy_schichtgaenger__sg_schlackenlaeufer_my_oj.png', zelle: 48, raster: 'standard' },
    enemy_signalkraehe__sg_aschenkraehe_mz_oj: { datei: 'battle/enemy_signalkraehe__sg_aschenkraehe_mz_oj.png', zelle: 48, raster: 'standard' },
    enemy_bn_kalkbraut__sg_schlackenbraut_oj: { datei: 'battle/enemy_bn_kalkbraut__sg_schlackenbraut_oj.png', zelle: 64, raster: 'standard' },
    enemy_bn_schaffner_ohne_zug__sg_glutschaffner_oj: { datei: 'battle/enemy_bn_schaffner_ohne_zug__sg_glutschaffner_oj.png', zelle: 48, raster: 'standard' },
    enemy_geruestklang__sg_ofenpanzer_my_oj: { datei: 'battle/enemy_geruestklang__sg_ofenpanzer_my_oj.png', zelle: 64, raster: 'boss' },
    enemy_bn_der_bremser_von_sechs_oj: { datei: 'battle/enemy_bn_der_bremser_von_sechs_oj.png', zelle: 64, raster: 'standard' }
  },
  begegnungen: {
    auf_schaffner: 'enemy_bn_schaffner_ohne_zug__auf_schaffner_oj',
    sg_glutstaub: 'enemy_kalkstaubgeist__sg_glutstaub_my_oj',
    sg_aschenweberin: 'enemy_ke_aschenweberin_mf_oj',
    sg_kesselbrecher: 'enemy_nachhall__sg_kesselbrecher_my_oj',
    sg_schlackenlaeufer: 'enemy_schichtgaenger__sg_schlackenlaeufer_my_oj',
    sg_aschenkraehe: 'enemy_signalkraehe__sg_aschenkraehe_mz_oj',
    sg_schlackenbraut: 'enemy_bn_kalkbraut__sg_schlackenbraut_oj',
    sg_glutschaffner: 'enemy_bn_schaffner_ohne_zug__sg_glutschaffner_oj',
    sg_ofenpanzer: 'enemy_geruestklang__sg_ofenpanzer_my_oj',
    bn_der_bremser_von_sechs: 'enemy_bn_der_bremser_von_sechs_oj',
    dan_hueter_boss: 'enemy_dan_hueter_oj', // Seb 19.12. abgenommen
  },
};
