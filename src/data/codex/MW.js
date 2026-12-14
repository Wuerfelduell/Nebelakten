export default {
  id: 'MW',
  auftrag: 'Die fünf Rivalen + Staubschmuggler-Elite (6)',
  ersetzt: ['enc:rivale_eisen_6', 'enc:rivale_faden_6', 'enc:rivale_laterne_6', 'enc:rivale_maske_6', 'enc:rivale_schluessel_6', 'enc:k3k_staubschmuggler_elite'],
  kampf: {
    enemy_rv_eisen_mw: { datei: 'battle/enemy_rv_eisen_mw.png', zelle: 48, raster: 'boss' },
    enemy_rv_faden_mw: { datei: 'battle/enemy_rv_faden_mw.png', zelle: 48, raster: 'boss' },
    enemy_rv_laterne_mw: { datei: 'battle/enemy_rv_laterne_mw.png', zelle: 48, raster: 'boss' },
    enemy_rv_maske_mw: { datei: 'battle/enemy_rv_maske_mw.png', zelle: 48, raster: 'boss' },
    enemy_rv_schluessel_mw: { datei: 'battle/enemy_rv_schluessel_mw.png', zelle: 48, raster: 'boss' },
    enemy_k3k_staubschmuggler__k3k_staubschmuggler_elite_mw: { datei: 'battle/enemy_k3k_staubschmuggler__k3k_staubschmuggler_elite_mw.png', zelle: 48, raster: 'boss' },
  },
  begegnungen: {
    rivale_eisen_6: 'enemy_rv_eisen_mw',
    rivale_faden_6: 'enemy_rv_faden_mw',
    rivale_laterne_6: 'enemy_rv_laterne_mw',
    rivale_maske_6: 'enemy_rv_maske_mw',
    rivale_schluessel_6: 'enemy_rv_schluessel_mw',
    k3k_staubschmuggler_elite: 'enemy_k3k_staubschmuggler__k3k_staubschmuggler_elite_mw',
    // Derselbe Rivale trifft dich je Sequenz 9–5 erneut: überall das neue Blatt (Lückensuche 14.12.)
    rivale_eisen_5: 'enemy_rv_eisen_mw', rivale_eisen_7: 'enemy_rv_eisen_mw', rivale_eisen_8: 'enemy_rv_eisen_mw', rivale_eisen_9: 'enemy_rv_eisen_mw',
    rivale_faden_5: 'enemy_rv_faden_mw', rivale_faden_7: 'enemy_rv_faden_mw', rivale_faden_8: 'enemy_rv_faden_mw', rivale_faden_9: 'enemy_rv_faden_mw',
    rivale_laterne_5: 'enemy_rv_laterne_mw', rivale_laterne_7: 'enemy_rv_laterne_mw', rivale_laterne_8: 'enemy_rv_laterne_mw', rivale_laterne_9: 'enemy_rv_laterne_mw',
    rivale_maske_5: 'enemy_rv_maske_mw', rivale_maske_7: 'enemy_rv_maske_mw', rivale_maske_8: 'enemy_rv_maske_mw', rivale_maske_9: 'enemy_rv_maske_mw',
    rivale_schluessel_5: 'enemy_rv_schluessel_mw', rivale_schluessel_7: 'enemy_rv_schluessel_mw', rivale_schluessel_8: 'enemy_rv_schluessel_mw', rivale_schluessel_9: 'enemy_rv_schluessel_mw',
  },
};
