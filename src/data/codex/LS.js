export default {
  id: 'LS',
  auftrag: 'Dunscar-Kopfgeld-Pfadgänger (6)',
  ersetzt: ['enc:k3k_kupferdieb', 'enc:k3k_lohnfaelscher', 'enc:k3k_schienenlaeufer', 'enc:k3k_signalbrecher', 'enc:k3k_staubschmuggler', 'enc:k3k_walzenhehler'],
  kampf: {
    enemy_k3k_kupferdieb_ls: { datei: 'battle/enemy_k3k_kupferdieb_ls.png', zelle: 48, raster: 'standard' },
    enemy_k3k_lohnfaelscher_ls: { datei: 'battle/enemy_k3k_lohnfaelscher_ls.png', zelle: 48, raster: 'standard' },
    enemy_k3k_schienenlaeufer_ls: { datei: 'battle/enemy_k3k_schienenlaeufer_ls.png', zelle: 48, raster: 'standard' },
    enemy_k3k_signalbrecher_ls: { datei: 'battle/enemy_k3k_signalbrecher_ls.png', zelle: 64, raster: 'standard' },
    enemy_k3k_staubschmuggler_ls: { datei: 'battle/enemy_k3k_staubschmuggler_ls.png', zelle: 48, raster: 'standard' },
    enemy_k3k_walzenhehler_ls: { datei: 'battle/enemy_k3k_walzenhehler_ls.png', zelle: 48, raster: 'standard' },
  },
  begegnungen: {
    k3k_kupferdieb: 'enemy_k3k_kupferdieb_ls',
    k3k_lohnfaelscher: 'enemy_k3k_lohnfaelscher_ls',
    k3k_schienenlaeufer: 'enemy_k3k_schienenlaeufer_ls',
    k3k_signalbrecher: 'enemy_k3k_signalbrecher_ls',
    k3k_staubschmuggler: 'enemy_k3k_staubschmuggler_ls',
    k3k_walzenhehler: 'enemy_k3k_walzenhehler_ls',
  },
};
