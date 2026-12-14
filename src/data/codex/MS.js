export default {
  id: 'MS',
  auftrag: 'Kettlegater Menschen Teil 2 + Constable Price (6)',
  ersetzt: ['enc:schattenabzug', 'enc:schnabelmaske', 'enc:reise_kultist', 'enc:rost_streife', 'enc:reise_strassenraeuber', 'enc:price_wx_fight'],
  kampf: {
    enemy_schattenabzug_ms: { datei: 'battle/enemy_schattenabzug_ms.png', zelle: 48, raster: 'standard' },
    enemy_schnabelmaske_ms: { datei: 'battle/enemy_schnabelmaske_ms.png', zelle: 48, raster: 'standard' },
    enemy_chorfanatiker__reise_kultist_ms: { datei: 'battle/enemy_chorfanatiker__reise_kultist_ms.png', zelle: 48, raster: 'standard' },
    enemy_rost_schlaeger__rost_streife_ms: { datei: 'battle/enemy_rost_schlaeger__rost_streife_ms.png', zelle: 48, raster: 'standard' },
    enemy_silas__reise_strassenraeuber_ms: { datei: 'battle/enemy_silas__reise_strassenraeuber_ms.png', zelle: 48, raster: 'standard' },
    enemy_price_ms: { datei: 'battle/enemy_price_ms.png', zelle: 48, raster: 'standard' },
  },
  begegnungen: {
    schattenabzug: 'enemy_schattenabzug_ms',
    schnabelmaske: 'enemy_schnabelmaske_ms',
    reise_kultist: 'enemy_chorfanatiker__reise_kultist_ms',
    rost_streife: 'enemy_rost_schlaeger__rost_streife_ms',
    reise_strassenraeuber: 'enemy_silas__reise_strassenraeuber_ms',
    price_wx_fight: 'enemy_price_ms',
  },
};
