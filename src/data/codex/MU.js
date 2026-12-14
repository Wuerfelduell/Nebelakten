export default {
  id: 'MU',
  auftrag: 'Wexmoorer Einzelgänger Teil 2 + Moorhehler (6)',
  ersetzt: ['enc:ez_spinnerin', 'enc:wx_pfandleiherin', 'enc:k2a_letztes_bild_kampf', 'enc:wxk_moorhehler', 'enc:wxk_torfschneider', 'enc:wxk_wattgaenger'],
  kampf: {
    enemy_ez_spinnerin_mu: { datei: 'battle/enemy_ez_spinnerin_mu.png', zelle: 48, raster: 'standard' },
    enemy_wx_pfandleiherin_mu: { datei: 'battle/enemy_wx_pfandleiherin_mu.png', zelle: 48, raster: 'standard' },
    enemy_gemalte_frau_mu: { datei: 'battle/enemy_gemalte_frau_mu.png', zelle: 64, raster: 'standard' },
    enemy_wxk_moorhehler_mu: { datei: 'battle/enemy_wxk_moorhehler_mu.png', zelle: 48, raster: 'boss' },
    enemy_wxk_torfschneider_mu: { datei: 'battle/enemy_wxk_torfschneider_mu.png', zelle: 48, raster: 'standard' },
    enemy_wxk_wattgaenger_mu: { datei: 'battle/enemy_wxk_wattgaenger_mu.png', zelle: 48, raster: 'standard' },
  },
  begegnungen: {
    ez_spinnerin: 'enemy_ez_spinnerin_mu',
    wx_pfandleiherin: 'enemy_wx_pfandleiherin_mu',
    k2a_letztes_bild_kampf: 'enemy_gemalte_frau_mu',
    wxk_moorhehler: 'enemy_wxk_moorhehler_mu',
    wxk_torfschneider: 'enemy_wxk_torfschneider_mu',
    wxk_wattgaenger: 'enemy_wxk_wattgaenger_mu',
  },
};
