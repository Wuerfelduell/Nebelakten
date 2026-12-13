export default {
  id: 'MG',
  auftrag: 'Dunscars Zoll-Elite (4, Boss-Raster) + 8 Kartenfiguren',
  ersetzt: [
    'enc:za_brask_elite', 'enc:za_fehr_elite', 'enc:za_kropp_elite', 'enc:za_stieg_elite',
    'karte:za_brask_elite', 'karte:za_fehr_elite', 'karte:za_kropp_elite', 'karte:za_stieg_elite',
    'karte:ds_gb_bruchmeister', 'karte:ds_gb_schluchtrufer', 'karte:ds_gb_tiefenvorarbeiter', 'karte:ds_gb_weichenfresser',
  ],
  kampf: {
    enemy_k3p_gangaufseher__za_brask_elite_mg: { datei: 'battle/enemy_k3p_gangaufseher__za_brask_elite_mg.png', zelle: 64, raster: 'boss' },
    enemy_k3p_gangaufseher__za_fehr_elite_mg: { datei: 'battle/enemy_k3p_gangaufseher__za_fehr_elite_mg.png', zelle: 64, raster: 'boss' },
    enemy_k3p_gangaufseher__za_kropp_elite_mg: { datei: 'battle/enemy_k3p_gangaufseher__za_kropp_elite_mg.png', zelle: 64, raster: 'boss' },
    enemy_k3p_gangaufseher__za_stieg_elite_mg: { datei: 'battle/enemy_k3p_gangaufseher__za_stieg_elite_mg.png', zelle: 64, raster: 'boss' },
  },
  begegnungen: {
    za_brask_elite: 'enemy_k3p_gangaufseher__za_brask_elite_mg',
    za_fehr_elite: 'enemy_k3p_gangaufseher__za_fehr_elite_mg',
    za_kropp_elite: 'enemy_k3p_gangaufseher__za_kropp_elite_mg',
    za_stieg_elite: 'enemy_k3p_gangaufseher__za_stieg_elite_mg',
  },
  kartenfiguren: {
    za_brask_elite: 'characters/F_ow_za_brask_elite_mg.png',
    za_fehr_elite: 'characters/F_ow_za_fehr_elite_mg.png',
    za_kropp_elite: 'characters/F_ow_za_kropp_elite_mg.png',
    za_stieg_elite: 'characters/F_ow_za_stieg_elite_mg.png',
    ds_gb_bruchmeister: 'characters/F_ow_ds_gb_bruchmeister_mg.png',
    ds_gb_schluchtrufer: 'characters/F_ow_ds_gb_schluchtrufer_mg.png',
    ds_gb_tiefenvorarbeiter: 'characters/F_ow_ds_gb_tiefenvorarbeiter_mg.png',
    ds_gb_weichenfresser: 'characters/F_ow_ds_gb_weichenfresser_mg.png',
  },
};
