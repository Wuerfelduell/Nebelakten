/**
 * Kapitel 7, die drei Tage vor dem Duell (Seb 14.12./16.12.): Jeder Abend verändert Varrowmouth, also bekommt jeder Tag
 * seine eigene Stadtkarte und eigene Kampfkulissen (Codex FN + NO).
 *
 * - Tag 1 beginnt mit der Enthüllung (k6_enthuellt), Tag 2 nach k6_tag1_done, Tag 3 nach k6_tag2_done. Nach dem dritten
 *   Abend bleibt die Stadt bis zum Duell im Zustand von Tag 3; mit k6_done (Ende des Duells) gilt wieder das normale Bild.
 * - Stadtkarte: Tag 1 = vm_stadtkarte_tag1, Tag 2 = die alte FN-Tag-3-Karte (Seb-Wahl), Tag 3 = vm_stadtkarte_tag3_no.
 * - Kulissen: Nicht jeder Ort hat zu jedem Tag ein Bild. Es gilt das neueste Bild bis zu diesem Tag; ohne eines bleibt die
 *   normale Kulisse (Ebbe/Flut). Die alten FN-Bilder bg_vm_tag2_* / bg_vm_tag3_* ohne _no passen nicht zu Tag 1 und bleiben
 *   ungenutzt. Ismays Duell behält bg_vm_duell (ENCOUNTER_BACKGROUNDS geht vor).
 */

/** Gleich mit ENTHUELLT und TAGE in varrowmouthFinale.js (tests/vm_tage.test.js prüft das). */
export const VM_TAG_START = 'k6_enthuellt';
export const VM_TAG_FLAGS = ['k6_tag1_done', 'k6_tag2_done'];
export const VM_TAG_ENDE = 'k6_done';
/** Gleich mit VM_CITY in varrowmouth.js. */
export const VM_TAG_STADT = 'varrowmouth';

/** Je Ort die Kulisse für Tag 1, 2, 3 (null = kein eigenes Bild an diesem Tag). */
export const VM_TAG_KULISSEN = {
  vm_zollhafen: ['bg_vm_tag1_zollhafen', 'bg_vm_tag2_zollhafen_no', null],
  vm_stegviertel: ['bg_vm_tag1_stege', null, 'bg_vm_tag3_stege_no'],
  vm_oberstrasse: ['bg_vm_tag1_oberstrasse', null, 'bg_vm_tag3_oberstrasse_no'],
  vm_leuchtbank: ['bg_vm_tag1_leuchtbank', null, 'bg_vm_tag3_leuchtbank_no'],
  vm_wrackfeld: [null, 'bg_vm_tag2_wrackfeld_no', null],
  vm_schlickgassen: [null, 'bg_vm_tag2_schlick_no', null],
  vm_registerkeller: [null, 'bg_vm_tag2_registerkeller_no', null],
};

/** Stadtkarte je Tag (Pfad unter sprites/). */
export const VM_TAG_KARTEN = ['ui/vm_stadtkarte_tag1.png', 'ui/vm_stadtkarte_tag3.png', 'ui/vm_stadtkarte_tag3_no.png'];

const hat = (flags, f) => !!flags?.has?.(f);

/** Welcher der drei Tage gerade läuft (1–3), sonst 0. */
export function vmTag(flags) {
  if (!hat(flags, VM_TAG_START) || hat(flags, VM_TAG_ENDE)) return 0;
  return 1 + VM_TAG_FLAGS.filter((f) => hat(flags, f)).length;
}

/** Kampfkulisse des Tages für diesen Ort, oder null. */
export function vmTagKulisse(mapId, flags) {
  const tag = vmTag(flags);
  const reihe = VM_TAG_KULISSEN[mapId];
  if (!tag || !reihe) return null;
  for (let i = tag - 1; i >= 0; i--) if (reihe[i]) return reihe[i];
  return null;
}

/** Stadtkarte des Tages, oder null (dann gilt map_image der Stadt). */
export function vmTagKarte(flags) {
  const tag = vmTag(flags);
  return tag ? VM_TAG_KARTEN[tag - 1] : null;
}
