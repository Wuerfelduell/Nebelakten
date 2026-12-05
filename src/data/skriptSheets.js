/**
 * Skript-Grafik Runde 9 (tools/art/claude_code/themen_varianten.py): Gegner, die das Kampfbild eines anderen liehen,
 * bekommen eine eigene Fassung <basis>__<begegnung>. Begegnung -> Kampfblatt. Registriert in world/assets.js (THEMEN_VARIANTEN).
 */
export const SKRIPT_SHEETS = {
  reise_irrlicht: 'enemy_spiegelschatten__reise_irrlicht',
  kg_schlotgeist: 'enemy_spiegelschatten__kg_schlotgeist',
  kg_kanalrettung: 'enemy_spiegelschatten__kg_kanalrettung',
  ph_ds_grundwasser: 'enemy_unterschicht__ph_ds_grundwasser',
  ds_gb_tiefenvorarbeiter: 'enemy_unterschicht__ds_gb_tiefenvorarbeiter',
  k6_schaffner2: 'enemy_bn_schaffner_ohne_zug__k6_schaffner2',
  sg_glutschaffner: 'enemy_bn_schaffner_ohne_zug__sg_glutschaffner',
  hkr_dunscar_boss: 'enemy_bn_schaffner_ohne_zug__hkr_dunscar_boss',
  za_brask_elite: 'enemy_k3p_gangaufseher__za_brask_elite',
  za_stieg_elite: 'enemy_k3p_gangaufseher__za_stieg_elite',
  za_kropp_elite: 'enemy_k3p_gangaufseher__za_kropp_elite',
  za_fehr_elite: 'enemy_k3p_gangaufseher__za_fehr_elite',
  fs_boxer_1: 'enemy_holt__fs_boxer_1',
  reise_ratten: 'enemy_aktenfresser__reise_ratten',
  kg_rattenschwarm: 'enemy_aktenfresser__kg_rattenschwarm',
  reise_kultist: 'enemy_chorfanatiker__reise_kultist',
  hkr_kettlegate_boss: 'enemy_chorfanatiker__hkr_kettlegate_boss',
  ph_ertrunkener_1: 'enemy_nebelfischer__ph_ertrunkener_1',
  ph_ertrunkener_2: 'enemy_nebelfischer__ph_ertrunkener_2',
  ph_ertrunkener_3: 'enemy_nebelfischer__ph_ertrunkener_3',
  ph_ds_prellbock: 'enemy_vorhauer__ph_ds_prellbock',
  ph_ds_bruchfaden: 'enemy_vorhauer__ph_ds_bruchfaden',
  ds_gb_bruchmeister: 'enemy_vorhauer__ds_gb_bruchmeister',
  sg_aschenkraehe: 'enemy_signalkraehe__sg_aschenkraehe',
  sg_aschenkraehe_elite: 'enemy_signalkraehe__sg_aschenkraehe_elite',
  za_salzkraehe_elite: 'enemy_signalkraehe__za_salzkraehe_elite',
  sg_glutstaub: 'enemy_kalkstaubgeist__sg_glutstaub',
  sg_glutstaub_elite: 'enemy_kalkstaubgeist__sg_glutstaub_elite',
  za_kalkfresser_elite: 'enemy_kalkstaubgeist__za_kalkfresser_elite',
  reise_nebelhund: 'enemy_nebelhund__reise_nebelhund',
  reise_strassenraeuber: 'enemy_silas__reise_strassenraeuber',
  hkr_wexmoor_trupp: 'enemy_k3p_lampengutachter__hkr_wexmoor_trupp',
  k4s_erntehelfer: 'enemy_vg_cw_rohrpostwespe__k4s_erntehelfer',
  cwx_cw_roehrenhof_waechter: 'enemy_vg_cw_rohrpostwespe__cwx_cw_roehrenhof_waechter',
  ph_leuchtfeuer_elite: 'enemy_leuchtfeuer__ph_leuchtfeuer_elite',
  hkr_wexmoor_boss: 'enemy_leuchtfeuer__hkr_wexmoor_boss',
  ph_ds_kalklicht: 'enemy_schwellenhund__ph_ds_kalklicht',
  ds_gb_weichenfresser: 'enemy_schwellenhund__ds_gb_weichenfresser',
  ph_ds_vielrufer: 'enemy_vielrufer__ph_ds_vielrufer',
  ds_gb_schluchtrufer: 'enemy_vielrufer__ds_gb_schluchtrufer',
  sg_schlackenlaeufer: 'enemy_schichtgaenger__sg_schlackenlaeufer',
  sg_schlackenlaeufer_elite: 'enemy_schichtgaenger__sg_schlackenlaeufer_elite',
  sg_ofenpanzer: 'enemy_geruestklang__sg_ofenpanzer',
  za_gerueststimme_elite: 'enemy_geruestklang__za_gerueststimme_elite',
  sg_kesselbrecher: 'enemy_nachhall__sg_kesselbrecher',
  za_stellwerksecho_elite: 'enemy_nachhall__za_stellwerksecho_elite',
  // Codex FW (04.12.): eigene Figuren Schlackengrube, Nebenaufgaben, Schaffner des Alten
  sg_schlackenbraut: 'enemy_bn_kalkbraut__sg_schlackenbraut',
  sg_glutschwellenhund: 'enemy_bn_schwellenhund_weiss__sg_glutschwellenhund',
  sg_schlackenvorhauer: 'enemy_bn_der_zweite_vorhauer__sg_schlackenvorhauer',
  nba_hauer_elite: 'enemy_geruestklang__nba_hauer_elite',
  nba_prediger_elite: 'enemy_schichtgaenger__nba_prediger_elite',
  nba_glutnest_elite: 'enemy_kalkstaubgeist__nba_glutnest_elite',
  auf_schaffner: 'enemy_bn_schaffner_ohne_zug__auf_schaffner',
  // Codex FX (04.12.): eigene Figuren Kettlegate-Kopfgeld, Nebenaufgaben, Grauspäher-Streife
  kopfgeld_laternendieb: 'enemy_laternendieb__kopfgeld_laternendieb',
  kopfgeld_falschgeldpraeger: 'enemy_falschgeldpraeger__kopfgeld_falschgeldpraeger',
  kopfgeld_nachtkraemer: 'enemy_nachtkraemer__kopfgeld_nachtkraemer',
  nba_lockfeuer_ziel: 'enemy_irrlicht__nba_lockfeuer_ziel',
  nba_kraehennest_ziel: 'enemy_glaskraehe__nba_kraehennest_ziel',
  kokonspinne: 'enemy_fadenspinne__kokonspinne',
  nba_schreiber_ziel: 'enemy_weisslicht__nba_schreiber_ziel',
  nba_salzkiste_ziel: 'enemy_salzgeist__nba_salzkiste_ziel',
  wx_grauspaeher_fight: 'enemy_k3p_lampengutachter__wx_grauspaeher_fight',
};

/**
 * Codex-Runde ET–EX: diese Blätter sind keine Umfärbungen mehr, sondern eigene Figuren.
 * Darüber keine Elite-Rötung und keine Tönung (sonst färbt sie die neue Figur wieder um).
 */
export const EIGENE_FIGUREN = new Set([
  // EW 25/26 Gebietsbosse Dunscar, 28 Prüfungen Dunscar 2, 29 Grundwasser + Leuchtfeuer, 30 Ertrunkene
  'ds_gb_weichenfresser', 'ds_gb_bruchmeister', 'ds_gb_schluchtrufer', 'ds_gb_tiefenvorarbeiter', 'ph_ds_kalklicht', 'ph_ds_vielrufer',
  'ph_ds_grundwasser', 'ph_leuchtfeuer_elite', 'ph_ds_prellbock', 'ph_ds_bruchfaden', 'ph_ertrunkener_1', 'ph_ertrunkener_2', 'ph_ertrunkener_3',
  // EW 31 Reise, 32 Kettlegate, 33/34 Heimkehr-Rache + Schaffner, 35 Calderwick
  'reise_ratten', 'reise_kultist', 'reise_nebelhund', 'reise_strassenraeuber', 'reise_irrlicht',
  'kg_rattenschwarm', 'fs_boxer_1', 'kg_kanalrettung', 'kg_schlotgeist',
  'hkr_dunscar_boss', 'hkr_kettlegate_boss', 'hkr_wexmoor_trupp', 'hkr_wexmoor_boss', 'k6_schaffner2',
  'k4s_erntehelfer', 'cwx_cw_roehrenhof_waechter',
  // EW 21 Schlackengrube 1, 23 Zirkel-Aufträge Wesen, 24 Ordnungshüter
  'sg_schlackenlaeufer', 'sg_schlackenlaeufer_elite', 'sg_aschenkraehe', 'sg_aschenkraehe_elite',
  'za_gerueststimme_elite', 'za_kalkfresser_elite', 'za_stellwerksecho_elite', 'za_salzkraehe_elite',
  'za_brask_elite', 'za_stieg_elite', 'za_kropp_elite', 'za_fehr_elite',
  // EW 22 Schlackengrube 2
  'sg_glutschaffner', 'sg_ofenpanzer', 'sg_glutstaub', 'sg_glutstaub_elite', 'sg_kesselbrecher',
  // Codex FW/FX (04.12.)
  'sg_schlackenbraut', 'sg_glutschwellenhund', 'sg_schlackenvorhauer', 'nba_hauer_elite', 'nba_prediger_elite', 'nba_glutnest_elite', 'auf_schaffner',
  'kopfgeld_laternendieb', 'kopfgeld_falschgeldpraeger', 'kopfgeld_nachtkraemer', 'nba_lockfeuer_ziel', 'nba_kraehennest_ziel', 'kokonspinne',
  'nba_schreiber_ziel', 'nba_salzkiste_ziel', 'wx_grauspaeher_fight',
]);

/** Codex EP2: eigene Gilden-Oberhäupter (Seq 3, Heilige in halber Verwandlung) je Pfad, battle/enemy_o3_oberhaupt_<pfad>.png + ui/zug_o3_oberhaupt_<pfad>.png. */
export const OBERHAUPT_PFADE = ['laterne', 'faden', 'maske', 'echo', 'kessel', 'eisen', 'schluessel', 'sq_waage', 'sq_moor', 'sq_uhr'];

/** Codex ET/EU/EV: Kampfblätter (Halbgötter hg_battle_<pfad>__vh/__vz/__s1, Pfadviertel <basis>__o3_<pfad>), die jetzt eigene Figuren sind; darüber keine Elite-Rötung (CombatSceneBuehne). */
export const EIGENE_BLAETTER = new Set([
  ...['sq_moor', 'sq_uhr', 'schluessel', 'sq_waage', 'eisen', 'kessel'].flatMap((p) => [`hg_battle_${p}__vh`, `hg_battle_${p}__vz`]),
  'hg_battle_echo__vh', 'hg_battle_echo__vz', 'hg_battle_maske__vh', 'hg_battle_maske__vz',
  'hg_battle_laterne__vh', 'hg_battle_laterne__vz', 'hg_battle_faden__vh', 'hg_battle_faden__vz',
  // ET 1/5: Pfadviertel-Gegner (Rangprüfungen sind Elite)
  'enemy_vg_bh_bluetenkopf__o3_laterne', 'enemy_vg_bh_glasmotte__o3_laterne', 'enemy_vg_cw_durchschlag__o3_faden', 'enemy_vg_cw_leerfracht__o3_faden',
  'enemy_vg_cw_rohrpostwespe__o3_faden', 'enemy_schichtgaenger__o3_sq_uhr', 'enemy_vg_bh_sudtraeger__o3_sq_moor', 'enemy_vg_bh_wurzelgaenger__o3_sq_moor',
  // ET 2/3/4
  'enemy_geruestklang__o3_echo', 'enemy_signalkraehe__o3_echo', 'enemy_vg_cw_letternlaeufer__o3_maske', 'enemy_vg_cw_registerratte__o3_maske', 'enemy_vg_cw_stempelhand__o3_maske',
  'enemy_vg_bh_rohrwurm__o3_kessel', 'enemy_vg_bh_waeschegeist__o3_kessel', 'enemy_vg_cw_seilbahnwaechter__o3_eisen', 'enemy_vg_cw_tintenschatten__o3_eisen',
  'enemy_kalkstaubgeist__o3_sq_waage', 'enemy_lohnlistenmotte__o3_sq_waage', 'enemy_nachhall__o3_sq_waage',
  'enemy_kerzenfresser__o3_schluessel', 'enemy_knochenwurm__o3_schluessel', 'enemy_schaedelschwarm__o3_schluessel',
  ...['laterne', 'faden', 'maske', 'echo', 'kessel', 'eisen', 'schluessel', 'sq_waage', 'sq_moor', 'sq_uhr'].map((p) => `hg_battle_${p}__s1`),
  ...OBERHAUPT_PFADE.map((p) => `enemy_o3_oberhaupt_${p}`),
  // Codex FZ (04.12.): eigene Ritualwächter Seq 4 (__w_) und Seq 3 (__wt_) je Pfad
  ...OBERHAUPT_PFADE.flatMap((p) => [`hg_schwellenwaechter__w_${p}`, `hg_schwellenwaechter__wt_${p}`]),
  // Codex GB (04.12.): Herz und Verdau-Probe je Pfadviertel, Sammler der Linie
  ...OBERHAUPT_PFADE.flatMap((p) => [`enemy_o3_herz_${p}`, `enemy_o3_verdau_${p}`]),
  'enemy_k5s_sammler',
  // Codex FW (04.12.): Dunscar-Anschlagziele (auch als Elite ohne Rötung)
  ...['aschenmutter', 'bote', 'eiserner_kessel', 'falsches_signal', 'hueter', 'lohnfresserin', 'schichtbaron', 'staubkoenig', 'vorarbeiterin', 'weisse_kraehe'].map((n) => `enemy_dan_${n}`),
  // Codex FX (04.12.): Wexmoor-Gegner, Maud und Ilse
  'enemy_wx_brandt', 'enemy_wx_pfandleiherin',
  ...['bojenbrecher', 'gleispluenderer', 'linsendieb', 'moorhehler', 'pfahlraeuber', 'salzfaelscher', 'torfschneider', 'wattgaenger'].map((n) => `enemy_wxk_${n}`),
  ...['falschgeldpraeger', 'kanalschmuggler', 'laternendieb', 'nachtkraemer'].map((n) => `enemy_wxs_${n}`),
]);

/** Setzt die eigenen Blätter (ganz zuletzt, nach allen Umbauten der Begegnungen). */
export function applySkriptSheets(content) {
  for (const [id, sheet] of Object.entries(SKRIPT_SHEETS)) {
    const e = content.encounters[id];
    if (e) content.encounters[id] = EIGENE_FIGUREN.has(id) ? { ...e, sheet, eigenes_blatt: true, tint: undefined } : { ...e, sheet };
  }
}
