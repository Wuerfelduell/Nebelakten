export default {
  id: 'NA',
  auftrag: 'Unterschicht-Elites + Phasenformen (6)',
  ersetzt: ['enc:nba_hauer_elite', 'enc:nba_glutnest_elite', 'enc:nba_prediger_elite', 'enc:ph_ds_kalklicht', 'enc:ph_ds_bruchfaden', 'enc:ph_ds_prellbock'],
  kampf: {
    enemy_geruestklang__nba_hauer_elite_na: { datei: 'battle/enemy_geruestklang__nba_hauer_elite_na.png', zelle: 64, raster: 'boss' },
    enemy_kalkstaubgeist__nba_glutnest_elite_na: { datei: 'battle/enemy_kalkstaubgeist__nba_glutnest_elite_na.png', zelle: 64, raster: 'boss' },
    enemy_schichtgaenger__nba_prediger_elite_na: { datei: 'battle/enemy_schichtgaenger__nba_prediger_elite_na.png', zelle: 48, raster: 'boss' },
    enemy_schwellenhund__ph_ds_kalklicht_na: { datei: 'battle/enemy_schwellenhund__ph_ds_kalklicht_na.png', zelle: 96, raster: 'boss' },
    enemy_vorhauer__ph_ds_bruchfaden_na: { datei: 'battle/enemy_vorhauer__ph_ds_bruchfaden_na.png', zelle: 96, raster: 'boss' },
    enemy_vorhauer__ph_ds_prellbock_na: { datei: 'battle/enemy_vorhauer__ph_ds_prellbock_na.png', zelle: 96, raster: 'boss' },
  },
  begegnungen: {
    nba_hauer_elite: 'enemy_geruestklang__nba_hauer_elite_na',
    nba_glutnest_elite: 'enemy_kalkstaubgeist__nba_glutnest_elite_na',
    nba_prediger_elite: 'enemy_schichtgaenger__nba_prediger_elite_na',
    ph_ds_kalklicht: 'enemy_schwellenhund__ph_ds_kalklicht_na',
    ph_ds_bruchfaden: 'enemy_vorhauer__ph_ds_bruchfaden_na',
    ph_ds_prellbock: 'enemy_vorhauer__ph_ds_prellbock_na',
  },
};
