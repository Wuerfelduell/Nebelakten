/**
 * Geber der Nebenaufgaben mit Lauf-Sheet aus dem Vorrat (ohne Abhängigkeiten, damit assets.js es laden kann):
 * die bisher ungenutzten Schichtgänger-Figuren ds_schichtgaenger_1–4 und Festgäste, die sonst nur an Festtagen auftauchen
 * (Salzsegen, Laternennacht, Schichtwechsel).
 */
export const NBA_SHEETS = {
  nba_schreiber_geber: 'fest_salzsegen_gast_2_walk',
  nba_torfstecherin_geber: 'ds_schichtgaenger_4',
  nba_ratsakte_geber: 'fest_salzsegen_gast_4_walk',
  nba_hauer_geber: 'ds_schichtgaenger_1',
  nba_lohntueten_geber: 'ds_schichtgaenger_2',
  nba_prediger_geber: 'ds_schichtgaenger_3',
  // Kettlegate
  nba_lockfeuer_geber: 'fest_laternennacht_gast_2_walk',
  nba_sargschilder_geber: 'fest_laternennacht_gast_1_walk',
  nba_rattenschwaenze_geber: 'fest_laternennacht_gast_4_walk',
  // Briarholt
  nba_postkarten_geber: 'fest_salzsegen_gast_3_walk',
  nba_mangelfrau_geber: 'fest_salzsegen_gast_1_walk',
  nba_glasscherben_geber: 'fest_schichtwechsel_gast_1_walk',
  // Calderwick
  nba_namenszeile_geber: 'fest_schichtwechsel_gast_2_walk',
  nba_kapseln_geber: 'fest_schichtwechsel_gast_3_walk',
  nba_witwentinte_geber: 'fest_laternennacht_gast_3_walk',
};

/** Varrowmouth: Geber sind Einwohner der Stadt (data/varrowmouthEinwohner.js) und laufen mit deren Blatt fig_<einwohner>. */
export const NBA_EINWOHNER = {
  nba_netz_geber: 'vme_netzflickerin',
  nba_lampenoel_geber: 'vme_fischer',
  nba_botschaften_geber: 'vme_schlicklaeuferin',
  // zweite Reihe (Entscheidungen mit Folgen)
  nba_zollbuch_geber: 'vme_zoellnerin',
  nba_muschel_geber: 'vme_muschelsammlerin',
  nba_ladung_geber: 'vme_schauermann',
  nba_galion_geber: 'vme_wrackgaenger',
};
