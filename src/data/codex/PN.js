export default {
  id: 'PN', auftrag: 'K2–K3 Bosse neu (6)',
  ersetzt: ['enc:ph_ds_kalklicht', 'enc:dan_zahlmeister_boss', 'enc:bn_der_zweite_vorhauer', 'enc:sg_schlackenvorhauer', 'enc:wxk_moorhehler', 'enc:wxk_linsendieb', 'karte:ph_ds_kalklicht', 'karte:dan_zahlmeister_boss', 'karte:bn_der_zweite_vorhauer', 'karte:sg_schlackenvorhauer', 'karte:wxk_moorhehler', 'karte:wxk_linsendieb'],
  kampf: {
    enemy_ph_ds_kalklicht_pn: { datei: 'battle/enemy_ph_ds_kalklicht_pn.png', zelle: 96, raster: 'boss' },
    enemy_dan_zahlmeister_pn: { datei: 'battle/enemy_dan_zahlmeister_pn.png', zelle: 96, raster: 'boss' },
    enemy_bn_der_zweite_vorhauer_pn: { datei: 'battle/enemy_bn_der_zweite_vorhauer_pn.png', zelle: 96, raster: 'boss' },
    enemy_sg_schlackenvorhauer_pn: { datei: 'battle/enemy_sg_schlackenvorhauer_pn.png', zelle: 96, raster: 'boss' },
    enemy_wxk_moorhehler_pn: { datei: 'battle/enemy_wxk_moorhehler_pn.png', zelle: 48, raster: 'standard' },
    enemy_wxk_linsendieb_pn: { datei: 'battle/enemy_wxk_linsendieb_pn.png', zelle: 48, raster: 'standard' },
  },
  begegnungen: { ph_ds_kalklicht: 'enemy_ph_ds_kalklicht_pn', dan_zahlmeister_boss: 'enemy_dan_zahlmeister_pn', bn_der_zweite_vorhauer: 'enemy_bn_der_zweite_vorhauer_pn', sg_schlackenvorhauer: 'enemy_sg_schlackenvorhauer_pn', wxk_moorhehler: 'enemy_wxk_moorhehler_pn', wxk_linsendieb: 'enemy_wxk_linsendieb_pn' },
  kartenfiguren: { ph_ds_kalklicht: 'characters/F_ow_ph_ds_kalklicht_pn.png', dan_zahlmeister_boss: 'characters/F_ow_dan_zahlmeister_pn.png', bn_der_zweite_vorhauer: 'characters/F_ow_bn_der_zweite_vorhauer_pn.png', sg_schlackenvorhauer: 'characters/F_ow_sg_schlackenvorhauer_pn.png', wxk_moorhehler: 'characters/F_ow_wxk_moorhehler_pn.png', wxk_linsendieb: 'characters/F_ow_wxk_linsendieb_pn.png' },
};
