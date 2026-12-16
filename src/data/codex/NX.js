export default {
  id: 'NX',
  auftrag: 'K4-Bosse überarbeitet (altes Design, boss12 + Effekt-Ebene)',
  ersetzt: ['enc:k4s_kg_aschmann', 'enc:k4s_kg_dorn', 'enc:k4s_kg_hollin', 'enc:k4s_kg_vell'],
  kampf: {
    enemy_k4s_kg_aschmann_nx: { datei: 'battle/enemy_k4s_kg_aschmann_nx.png', zelle: 96, raster: 'boss12', aliase: { attack: 'attack1', heavy: 'attack2', special: 'special', cast: 'attack2', phase2: 'idle_p2' } },
    enemy_k4s_kg_dorn_nx: { datei: 'battle/enemy_k4s_kg_dorn_nx.png', zelle: 96, raster: 'boss12', aliase: { attack: 'attack1', heavy: 'attack2', special: 'special', cast: 'attack2', phase2: 'idle_p2' } },
    enemy_k4s_kg_hollin_nx: { datei: 'battle/enemy_k4s_kg_hollin_nx.png', zelle: 96, raster: 'boss12', aliase: { attack: 'attack1', heavy: 'attack2', special: 'special', cast: 'attack2', phase2: 'idle_p2' } },
    enemy_k4s_kg_vell_nx: { datei: 'battle/enemy_k4s_kg_vell_nx.png', zelle: 96, raster: 'boss12', aliase: { attack: 'attack1', heavy: 'attack2', special: 'special', cast: 'attack2', phase2: 'idle_p2' } },
  },
  kampfEffekte: {
    enemy_k4s_kg_aschmann_nx: { datei: 'battle/enemy_k4s_kg_aschmann_nx_fx.png', zelle: 192 },
    enemy_k4s_kg_dorn_nx: { datei: 'battle/enemy_k4s_kg_dorn_nx_fx.png', zelle: 192 },
    enemy_k4s_kg_hollin_nx: { datei: 'battle/enemy_k4s_kg_hollin_nx_fx.png', zelle: 192 },
    enemy_k4s_kg_vell_nx: { datei: 'battle/enemy_k4s_kg_vell_nx_fx.png', zelle: 192 },
  },
  begegnungen: {
    k4s_kg_aschmann: 'enemy_k4s_kg_aschmann_nx',
    k4s_kg_dorn: 'enemy_k4s_kg_dorn_nx',
    k4s_kg_hollin: 'enemy_k4s_kg_hollin_nx',
    k4s_kg_vell: 'enemy_k4s_kg_vell_nx',
  },
};
