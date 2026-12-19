// PF: Seb 19.12. – nur der Schaffner (altes Design, neue Animation) abgenommen. Lerch, Dunmore, Sammler abgelehnt → neu in Paket PG.
export default {
  id: 'PF', auftrag: 'Schaffner ohne Gesicht: neue Animation',
  ersetzt: ['enc:k6_schaffner2'],
  kampf: {
    enemy_k6_schaffner2_pf: { datei: 'battle/enemy_k6_schaffner2_pf.png', zelle: 48, raster: 'standard' }
  },
  begegnungen: {
    k6_schaffner2: 'enemy_k6_schaffner2_pf'
  },
};
