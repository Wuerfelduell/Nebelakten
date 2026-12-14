export default {
  id: 'MP',
  auftrag: 'Wexmoorer Kreaturen Teil 2 (6)',
  ersetzt: ['enc:torfgaenger', 'enc:nebelfischer', 'enc:grubenlicht', 'enc:schlickaal', 'enc:schlickhund', 'enc:bojenglocke'],
  kampf: {
    enemy_torfgaenger_mp: { datei: 'battle/enemy_torfgaenger_mp.png', zelle: 64, raster: 'standard' },
    enemy_nebelfischer_mp: { datei: 'battle/enemy_nebelfischer_mp.png', zelle: 64, raster: 'standard' },
    enemy_grubenlicht_mp: { datei: 'battle/enemy_grubenlicht_mp.png', zelle: 64, raster: 'standard' },
    enemy_schlickaal_mp: { datei: 'battle/enemy_schlickaal_mp.png', zelle: 64, raster: 'standard' },
    enemy_schlickhund_mp: { datei: 'battle/enemy_schlickhund_mp.png', zelle: 48, raster: 'standard' },
    enemy_bojenglocke_mp: { datei: 'battle/enemy_bojenglocke_mp.png', zelle: 64, raster: 'standard' },
  },
  begegnungen: {
    torfgaenger: 'enemy_torfgaenger_mp',
    nebelfischer: 'enemy_nebelfischer_mp',
    grubenlicht: 'enemy_grubenlicht_mp',
    schlickaal: 'enemy_schlickaal_mp',
    schlickhund: 'enemy_schlickhund_mp',
    bojenglocke: 'enemy_bojenglocke_mp',
  },
};
