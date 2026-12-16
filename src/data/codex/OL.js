// Boss-Zuordnungen bis zu Sebs Abnahme zurückgehalten (Claude 17.12.): docs/art/ol/boss_wartet.md
export default {
  id: 'OL', auftrag: '16 Kampfblätter nach Bestiar und Pfadrollen neu gezeichnet',
  ersetzt: ['enc:vg_all_marktschreier', 'enc:vg_bh_bluetenkopf', 'enc:kokonspinne', 'enc:wx_pfandleiherin', 'enc:schlachtergehilfe', 'enc:k4s_erntehelfer',],
  kampf: {
    enemy_vg_all_marktschreier_ne_ol: { datei: 'battle/enemy_vg_all_marktschreier_ne_ol.png', zelle: 48, raster: 'standard' },
    enemy_vg_bh_bluetenkopf_ol: { datei: 'battle/enemy_vg_bh_bluetenkopf_ol.png', zelle: 48, raster: 'standard' },
    enemy_fadenspinne__kokonspinne_ol: { datei: 'battle/enemy_fadenspinne__kokonspinne_ol.png', zelle: 64, raster: 'standard' },
    enemy_wx_pfandleiherin_mu_ol: { datei: 'battle/enemy_wx_pfandleiherin_mu_ol.png', zelle: 48, raster: 'standard' },
    enemy_schlachtergehilfe_me_ol: { datei: 'battle/enemy_schlachtergehilfe_me_ol.png', zelle: 48, raster: 'standard' },
    enemy_vg_cw_rohrpostwespe__k4s_erntehelfer_ne_ol: { datei: 'battle/enemy_vg_cw_rohrpostwespe__k4s_erntehelfer_ne_ol.png', zelle: 48, raster: 'standard' },
    hg_battle_kessel__vz_ol: { datei: 'battle/hg_battle_kessel__vz_ol.png', zelle: 96, raster: 'boss' },
    enemy_o3_oberhaupt_kessel_ol: { datei: 'battle/enemy_o3_oberhaupt_kessel_ol.png', zelle: 96, raster: 'boss' },
    hg_battle_maske__rv2_ol: { datei: 'battle/hg_battle_maske__rv2_ol.png', zelle: 96, raster: 'boss' },
    hg_battle_schluessel__rv2_ol: { datei: 'battle/hg_battle_schluessel__rv2_ol.png', zelle: 96, raster: 'boss' },
    hg_battle_schluessel__rv_ol: { datei: 'battle/hg_battle_schluessel__rv_ol.png', zelle: 96, raster: 'boss' },
    hg_battle_kessel__rv2_ol: { datei: 'battle/hg_battle_kessel__rv2_ol.png', zelle: 96, raster: 'boss' },
    hg_battle_sq_uhr__rv2_ol: { datei: 'battle/hg_battle_sq_uhr__rv2_ol.png', zelle: 96, raster: 'boss' },
    hg_battle_eisen__rv2_ol: { datei: 'battle/hg_battle_eisen__rv2_ol.png', zelle: 96, raster: 'boss' },
    hg_battle_echo__rv2_ol: { datei: 'battle/hg_battle_echo__rv2_ol.png', zelle: 96, raster: 'boss' },
    hg_battle_faden__rv2_ol: { datei: 'battle/hg_battle_faden__rv2_ol.png', zelle: 96, raster: 'boss' }
  },
  begegnungen: {
    vg_all_marktschreier: 'enemy_vg_all_marktschreier_ne_ol',
    vg_bh_bluetenkopf: 'enemy_vg_bh_bluetenkopf_ol',
    kokonspinne: 'enemy_fadenspinne__kokonspinne_ol',
    wx_pfandleiherin: 'enemy_wx_pfandleiherin_mu_ol',
    schlachtergehilfe: 'enemy_schlachtergehilfe_me_ol',
    k4s_erntehelfer: 'enemy_vg_cw_rohrpostwespe__k4s_erntehelfer_ne_ol',
  },
};
