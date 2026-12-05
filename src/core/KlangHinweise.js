// Barrierefreiheit: Klang-Hinweise (Optionen → Barrierefreiheit → Klang-Hinweise).
// Geräusche, die etwas über die Welt verraten (Streife, Glocken, Gezeiten, Rituale, Gefahr), erscheinen als kurze
// Untertitel am unteren Bildrand. Nur Einzelklänge, keine Schleifen, keine Oberflächenklicks. Die englischen Fassungen stehen
// in src/i18n/en/klanghinweise.json (die Sprachschicht übersetzt die angezeigten Texte).

export const KLANG_HINWEISE = {
  // Streife und Fahndung
  polizei_verdacht: 'Ein Wachtmeister wird misstrauisch',
  polizei_entdeckt: 'Du wurdest entdeckt',
  polizei_pfeife: 'Polizeipfeife',
  polizei_verloren: 'Die Streife verliert deine Spur',
  fahndung_hoch: 'Die Fahndung wird verschärft',
  zelle_zu: 'Die Zellentür fällt zu',
  // Glocken, Uhren, Verkehr
  geheimtreffen_glocke: 'Glocke: ein geheimes Treffen beginnt',
  glocke_fern: 'Glocke in der Ferne',
  turmuhr_schlag: 'Die Turmuhr schlägt',
  zug_pfeife: 'Zugpfeife',
  ds_zug_pfiff_fern: 'Zugpfiff in der Ferne',
  ds_zug_einfahrt: 'Ein Zug fährt ein',
  ds_schichtglocke: 'Schichtglocke',
  vm_pegelglocke: 'Pegelglocke',
  vm_rat_glocke: 'Ratsglocke',
  vm_faehre_horn: 'Fährhorn',
  bh_kurglocke: 'Kurglocke',
  fest_boxring_gong: 'Gong am Boxring',
  fest_feuerwerk_knall: 'Feuerwerk',
  // Wetter und Umgebung
  donner_fern: 'Donner in der Ferne',
  hund_fern: 'Ein Hund bellt in der Ferne',
  ds_klopfen_fern: 'Klopfen in der Ferne',
  vm_flut_kommt: 'Die Flut kommt',
  vm_ebbe_geht: 'Das Wasser zieht sich zurück',
  ls_peitsche: 'Peitschenknall',
  // Gefahr und Unheimliches
  boss_auftritt: 'Bedrohliches Dröhnen',
  ausholen: 'Der Gegner holt aus',
  // Kampfklang (sfx7): gestufte Warnklänge
  kf_warn: 'Der Gegner holt aus',
  kf_warn_elite: 'Ein gefährlicher Gegner holt aus',
  kf_warn_boss: 'Der Boss setzt zum Angriff an',
  kf_warn_aufladen: 'Der Gegner lädt einen Schlag auf',
  kf_warn_wucht: 'Aufladeschlag mit voller Wucht',
  kf_warn_flaeche: 'Ein Flächenangriff droht',
  kf_warn_unparierbar: 'Nicht parierbar: ausweichen!',
  artefakt_unruhe: 'Ein Artefakt flüstert',
  kontrolle_verlust: 'Du verlierst die Kontrolle',
  korruption_tick: 'Etwas zerrt an deinem Verstand',
  hg_kreatur_stimme: 'Eine fremde Stimme',
  ds_schwellenhund_bellen: 'Bellen aus der Tiefe',
  ds_vielrufer_chor: 'Ein vielstimmiger Chor',
  s5_laternenbestie_ruf: 'Der Ruf der Laternenbestie',
  sk_ueberfall: 'Überfall!',
  sk_laternen_aus: 'Die Laternen erlöschen',
  wrackmutter_ruf: 'Ein Ruf aus dem Wrack',
  pegelherrin_phase2: 'Die Pegelherrin tobt',
  bh_pflanze_spricht: 'Eine Pflanze flüstert',
  // Rätsel, Rituale, Proben (Rückmeldung, die sonst nur zu hören ist)
  ds_ruf_senden: 'Signal gesendet',
  ds_nachhall: 'Nachhall',
  ds_ruf_falsch: 'Falsches Signal',
  ds_falsches_muster: 'Falsches Signal',
  ds_richtiges_muster: 'Richtiges Signal',
  s4r_regel_gebrochen: 'Eine Ritualregel ist gebrochen',
  s4r_waechter_erscheint_welt: 'Der Schwellenwächter erscheint',
  s4la_laterne_angegriffen: 'Deine Laterne wird angegriffen',
  s4la_laterne_aus: 'Eine Laterne erlischt',
  s4la_monster_zischt: 'Zischen in der Dunkelheit',
  s4uh_perfekt: 'Perfekter Takt',
  s4uh_fehler: 'Falscher Takt',
  probe_echo_stimme: 'Eine Stimme ruft',
  probe_fehlversuch: 'Fehlversuch',
  probe_bestanden: 'Probe bestanden',
  schloss_auf: 'Das Schloss springt auf',
  schloss_misslungen: 'Der Dietrich rutscht ab',
  ui_tuer_gesperrt: 'Die Tür ist verschlossen',
};

/** Untertitel zu einem Klang (oder null, wenn der Klang nichts Wichtiges verrät). */
export const klangHinweis = (id) => KLANG_HINWEISE[id] ?? null;

/**
 * Hängt die Hinweise an audio.play (einmal beim Start). Der Hinweis erscheint auch dann, wenn die Effekte stumm
 * geschaltet sind oder der Browser den Klang noch nicht abspielen darf: gerade dann wird er gebraucht.
 */
export function klangHinweiseVerdrahten(audio, zeigen, an) {
  if (!audio || audio.__klangHinweise) return;
  audio.__klangHinweise = true;
  const play = audio.play.bind(audio);
  audio.play = (id, opts) => {
    if (an()) { const t = klangHinweis(id); if (t) { try { zeigen(t, id); } catch { /* Anzeige darf den Klang nie verhindern */ } } }
    return play(id, opts);
  };
}
