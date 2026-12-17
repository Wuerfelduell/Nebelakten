export default {
  id: 'KS',
  auftrag: 'Dunscar-Bosse volle Boss-Blätter',
  ersetzt: ['enc:schwellenhund', 'enc:vorhauer', 'enc:vielrufer', 'enc:gallowmere', 'enc:k3o_gallowmere_phase2'],
  kampf: {
    enemy_schwellenhund_ks: { datei: 'battle/enemy_schwellenhund_ks.png', zelle: 96, raster: 'boss' },
    enemy_vorhauer_ks: { datei: 'battle/enemy_vorhauer_ks.png', zelle: 128, raster: 'boss' }, // 17.12. umgepackt (tools/art/zellen_neu_schneiden.py)
    enemy_vielrufer_ks: { datei: 'battle/enemy_vielrufer_ks.png', zelle: 96, raster: 'boss' },
    enemy_gallowmere_ks: { datei: 'battle/enemy_gallowmere_ks.png', zelle: 64, raster: 'boss' },
  },
  begegnungen: { schwellenhund: 'enemy_schwellenhund_ks', vorhauer: 'enemy_vorhauer_ks', vielrufer: 'enemy_vielrufer_ks', gallowmere: 'enemy_gallowmere_ks', k3o_gallowmere_phase2: 'enemy_gallowmere_ks' },
};
