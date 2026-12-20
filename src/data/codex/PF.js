// PF: Seb 19.12. – nur der Schaffner (altes Design, neue Animation) abgenommen. Lerch, Dunmore, Sammler abgelehnt → neu in Paket PG.
// 20.12. (Claude): Der Schaffner des Alten (auf_schaffner, K3-Endbahnhof) ist derselbe Schaffner ohne Gesicht und nutzt jetzt
// dieses abgenommene Blatt statt des flachen OJ-Blatts (enemy_bn_schaffner_ohne_zug__auf_schaffner_oj).
export default {
  id: 'PF', auftrag: 'Schaffner ohne Gesicht: neue Animation',
  ersetzt: ['enc:k6_schaffner2', 'enc:auf_schaffner'],
  kampf: {
    enemy_k6_schaffner2_pf: { datei: 'battle/enemy_k6_schaffner2_pf.png', zelle: 48, raster: 'standard' }
  },
  begegnungen: {
    k6_schaffner2: 'enemy_k6_schaffner2_pf',
    auf_schaffner: 'enemy_k6_schaffner2_pf'
  },
};
