/**
 * Codex-Monsterpack 200 (docs/art/codex-eingang/monsterpack-200): eigene Kampfblätter für die sechs Verderbnisherde je Pfadviertel.
 * Vorher teilten sich die Herde eines Viertels zwei bis drei umgefärbte Viertel-Gegner (tools/art/claude_code/o3_varianten.py).
 * Blätter gebaut von tools/art/monster200/kampf.py (liest diese Liste), Herd 5 und 6 nehmen die größeren Elite-Monster.
 */
export const HERD_MONSTER = {
  o3_laterne_herd1: 'm200_004_irrlichtqualle', o3_laterne_herd2: 'm200_090_dochtwaechter', o3_laterne_herd3: 'm200_127_fensterkauz', o3_laterne_herd4: 'm200_084_kerzenkriecher', o3_laterne_herd5: 'm200_114_fensterjaeger', o3_laterne_herd6: 'm200_101_ascheorakel',
  o3_faden_herd1: 'm200_094_gebetsknoten', o3_faden_herd2: 'm200_038_nahtspinne', o3_faden_herd3: 'm200_092_pergamentfalte', o3_faden_herd4: 'm200_047_kokonwandler', o3_faden_herd5: 'm200_054_seidenschnitter', o3_faden_herd6: 'm200_052_falltuerwitwe',
  o3_maske_herd1: 'm200_122_rinnenkriecher', o3_maske_herd2: 'm200_093_maskenknaeuel', o3_maske_herd3: 'm200_097_wachssammler', o3_maske_herd4: 'm200_110_doppelmaul', o3_maske_herd5: 'm200_099_neunfacher_seher', o3_maske_herd6: 'm200_112_schattenrichter',
  o3_echo_herd1: 'm200_087_glockengaenger', o3_echo_herd2: 'm200_006_moorglocke', o3_echo_herd3: 'm200_063_bohrmaul', o3_echo_herd4: 'm200_096_zirkelzunge', o3_echo_herd5: 'm200_035_sturmkrake', o3_echo_herd6: 'm200_081_nachtbluetenrufer',
  o3_kessel_herd1: 'm200_049_russruessler', o3_kessel_herd2: 'm200_048_schleimspindel', o3_kessel_herd3: 'm200_095_opferschale', o3_kessel_herd4: 'm200_065_sporenbalg', o3_kessel_herd5: 'm200_055_harzkoloss', o3_kessel_herd6: 'm200_080_myzelhirte',
  o3_eisen_herd1: 'm200_042_eisenzecke', o3_eisen_herd2: 'm200_117_moertelkrabbler', o3_eisen_herd3: 'm200_059_nietenschlund', o3_eisen_herd4: 'm200_120_saeulenwurm', o3_eisen_herd5: 'm200_100_siegelfresser', o3_eisen_herd6: 'm200_132_kaminbestie',
  o3_schluessel_herd1: 'm200_061_ofenechse', o3_schluessel_herd2: 'm200_123_schlosskroete', o3_schluessel_herd3: 'm200_118_ziegelbeisser', o3_schluessel_herd4: 'm200_128_treppenkriecher', o3_schluessel_herd5: 'm200_131_torwucht', o3_schluessel_herd6: 'm200_134_gewolbespinne',
  o3_sq_waage_herd1: 'm200_050_siegelwespe', o3_sq_waage_herd2: 'm200_046_glasfluegler', o3_sq_waage_herd3: 'm200_085_siegelbeisser', o3_sq_waage_herd4: 'm200_041_trauermotte', o3_sq_waage_herd5: 'm200_098_messingliturg', o3_sq_waage_herd6: 'm200_133_glockenfresser',
  o3_sq_moor_herd1: 'm200_002_torfkriecher', o3_sq_moor_herd2: 'm200_014_moddermaul', o3_sq_moor_herd3: 'm200_009_wurzelkeiler', o3_sq_moor_herd4: 'm200_126_brunnenhals', o3_sq_moor_herd5: 'm200_018_torfkoloss', o3_sq_moor_herd6: 'm200_017_erlenwitwe',
  o3_sq_uhr_herd1: 'm200_058_zahnradnager', o3_sq_uhr_herd2: 'm200_124_plattenlaeufer', o3_sq_uhr_herd3: 'm200_025_beinrad', o3_sq_uhr_herd4: 'm200_108_schattenstelze', o3_sq_uhr_herd5: 'm200_113_scherbenkrake', o3_sq_uhr_herd6: 'm200_016_nebelspindel',
};

/** Kampfblatt eines Herdes (enemy_m200_<nr>_<name>) oder null. */
export const herdSheet = (id) => (HERD_MONSTER[id] ? `enemy_${HERD_MONSTER[id]}` : null);

/** Elite-Monster des Pakets (96x96) bekommen größere Zellen; normale sind 64x64. Zelle = Paketbild + 24 x 8 px. */
const ELITE = new Set([15, 16, 17, 18, 32, 33, 34, 35, 52, 53, 54, 55, 78, 79, 80, 81, 98, 99, 100, 101, 111, 112, 113, 114, 131, 132, 133, 134]);
export const m200Gross = (name) => ELITE.has(Number(name.slice(5, 8)));
export const m200Zelle = (name) => (m200Gross(name) ? [120, 104] : [88, 72]);
