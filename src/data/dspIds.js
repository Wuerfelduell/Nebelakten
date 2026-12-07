/** Codex HC (05.12.): eigene Dunscarer Straßenleute (characters/dsp_<id>_walk.png). Eigene Datei, damit assets.js sie ohne Ringimport laden kann. */
export const DSP_IDS = ['heizer', 'kalkbrennerin', 'streckenlaeufer', 'bremser', 'schlackenkarrer', 'lohnschreiber', 'rangierer', 'kohlentraegerin', 'kalkhaendlerin', 'brotfrau', 'knopfhaendler', 'pfandleiherbote', 'fischverkaeuferin', 'schreiber_alt', 'waschfrau', 'mutter_kind', 'grossmutter', 'schichtbub', 'kalkmaedchen', 'laufbursche', 'nachtwaechter', 'trinker', 'laternenmann', 'schlafwandlerin', 'totengraeber'];

/**
 * Seb 07.12.: Die HC-Blätter wirken im Spiel „goofy“ (bunt, gedrungen, Comic-Stil, passt nicht zu den übrigen Figuren).
 * Bis Codex IL neue Blätter liefert, laufen in Dunscar wieder die eingefärbten Leihblätter (FIGUREN + FARBSTICH).
 * Wieder auf true, sobald die neuen dsp_<id>_walk.png eingebaut und gegen das Spielblatt verglichen sind.
 */
export const DSP_AKTIV = false;
