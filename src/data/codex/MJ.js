export default {
  id: 'MJ',
  auftrag: 'Kettlegater Kreaturen Teil 1 (6)',
  ersetzt: ['enc:nebelaal', 'enc:papierkraehe', 'enc:russgeist', 'enc:fadenspinne', 'enc:glockenhund', 'enc:wachsmann'],
  kampf: {
    enemy_nebelaal_mj: { datei: 'battle/enemy_nebelaal_mj.png', zelle: 64, raster: 'standard' },
    enemy_papierkraehe_mj: { datei: 'battle/enemy_papierkraehe_mj.png', zelle: 64, raster: 'standard' },
    enemy_russgeist_mj: { datei: 'battle/enemy_russgeist_mj.png', zelle: 64, raster: 'standard' },
    enemy_fadenspinne_mj: { datei: 'battle/enemy_fadenspinne_mj.png', zelle: 64, raster: 'standard' },
    enemy_glockenhund_mj: { datei: 'battle/enemy_glockenhund_mj.png', zelle: 64, raster: 'standard' },
    enemy_wachsmann_mj: { datei: 'battle/enemy_wachsmann_mj.png', zelle: 64, raster: 'standard' },
  },
  begegnungen: {
    nebelaal: 'enemy_nebelaal_mj',
    papierkraehe: 'enemy_papierkraehe_mj',
    russgeist: 'enemy_russgeist_mj',
    fadenspinne: 'enemy_fadenspinne_mj',
    glockenhund: 'enemy_glockenhund_mj',
    wachsmann: 'enemy_wachsmann_mj',
  },
};
