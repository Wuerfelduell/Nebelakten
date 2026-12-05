/**
 * Varrowmouth-Kulissen Runde 2 (dazu ab Runde 2 des Einbaus: Torfbrüche, Runddepot, Führerstand, St. Ebba): Requisiten aus dem Codex-Eingang (archiv200-184 Hafenanlagen/Straße/Archiv, stadtarchiv-157 Straßenmöbel).
 * Befund: Stegviertel, Schlickgassen und Oberstraße hatten gar keine Deko, der Zollhafen nur die Pegeluhr, der Registerkeller nur Regale.
 * Gesetzt wird mit den Regeln aus dem Kettlegate-Feinschliff (kettlegateKulisseFuer): nur auf freiem Boden, nie auf oder direkt neben
 * Figur, Fundstelle, Tür oder Ankunftsort (sonst nächstes freies Feld im Umkreis von zwei Feldern); feste Stücke blockieren nur,
 * wenn danach alles erreichbar bleibt. Läuft nach den Einwohnern und Nebenaufgaben, vor Stadtleben und Geheimschrift.
 */
import { kettlegateKulisseFuer } from './kettlegateKulisse.js';

const steh = (sprite, x, y, o = {}) => ({ sprite, x, y, ...o });

export const ARCHIV_PLAN = {
  vm_zollhafen: {
    dazu: [
      steh('ar_kaikran', 17, 16, { fest: [20, 8] }), steh('ar_dockwaage', 32, 16, { fest: [20, 8] }), steh('ar_hafenbake', 43, 15),
      steh('ar_rettungsstation', 5, 16), steh('ar_hummerreuse', 40, 16), steh('ar_anschlagtafel', 18, 5),
      steh('ar_wandbriefkasten', 26, 5), steh('ar_nebelglocke', 34, 8), steh('ar_papierkorb', 19, 12), steh('ar_paketkarren', 29, 13),
    ],
  },
  vm_stegviertel: {
    dazu: [
      steh('ar_fischtrockengestell', 31, 15, { fest: [20, 8] }), steh('ar_hummerreuse', 16, 15), steh('ar_pegelpfosten', 15, 21),
      steh('ar_flutmarke', 12, 6), steh('ar_archivkiste_nass', 11, 27), steh('ar_rettungsstation', 39, 28),
      steh('ar_dockwaage', 42, 8), steh('ar_nebelglocke', 33, 8), steh('ar_hafenbake', 6, 9),
    ],
  },
  vm_schlickgassen: {
    dazu: [
      steh('ar_strassenpumpe', 10, 8), steh('ar_gullygitter', 17, 17, { flach: true }), steh('ar_kohlenluke', 10, 6, { flach: true }),
      steh('ar_kanalleiter', 28, 29, { flach: true }), steh('ar_papierkorb', 36, 7), steh('ar_umleitungsbock', 19, 22),
      steh('ar_kupferfallrohr', 29, 9), steh('ar_flutmarke', 44, 15),
    ],
  },
  vm_oberstrasse: {
    dazu: [
      steh('ar_strassenuhr', 27, 14), steh('ar_anschlagtafel', 9, 9), steh('ar_trinkbrunnen', 12, 14), steh('ar_sprechrohrsaeule', 33, 13),
      steh('ar_wandbriefkasten', 16, 24), steh('ar_pferdetraenke', 38, 25, { fest: [24, 8] }), steh('ar_papierkorb', 45, 20),
      steh('ar_strassenpumpe', 41, 11),
    ],
  },
  vm_registerkeller: {
    dazu: [
      steh('ar_karteikastenschrank', 12, 28, { fest: [20, 8] }), steh('ar_registraturwagen', 33, 16), steh('ar_beweisschrank', 45, 6, { fest: [16, 8] }),
      steh('ar_bibliothekstreppe', 19, 3), steh('ar_kartenschrank', 21, 29, { fest: [20, 8] }), steh('ar_drehpult', 35, 28), steh('ar_planschrank', 7, 29, { fest: [24, 8] }),
    ],
  },
  // Runde 2 (Seb: weiter Codex-Eingang einbauen): weitere karge Orte, Motive passend zum Ort
  wx_torfbrueche: {
    dazu: [steh('ar_torfstele', 29, 9), steh('ar_wurzelstuhl', 11, 9), steh('ar_faecherpilzstamm', 44, 9), steh('ar_rohrkolben', 11, 24), steh('ar_rohrkolben', 41, 23)],
  },
  ds_runddepot: {
    dazu: [steh('ar_nietbock', 21, 3), steh('ar_signalhebelbank', 21, 12), steh('ar_weichenbock', 13, 12), steh('ar_dampfkessel', 5, 9)],
  },
  ds_nachtzug_lok: {
    dazu: [steh('ar_druckventil', 21, 6), steh('ar_signalhebelbank', 10, 11)],
  },
  ebba: {
    dazu: [steh('ar_trauerbank', 24, 13), steh('ar_raeucherdreifuss', 14, 4), steh('ar_reliquienschrein', 26, 7)],
  },
  // Runde 3: Sternwarten-Set aus dem Stadtarchiv
  sternwarte: {
    dazu: [steh('ar_teleskop_verhuellt', 15, 6), steh('ar_planetarium', 5, 9), steh('ar_wetterbuchtisch', 2, 6)],
  },
};

export function applyArchivRequisiten(content) {
  const bericht = {};
  for (const [id, plan] of Object.entries(ARCHIV_PLAN)) {
    const m = content.maps?.[id];
    if (m) bericht[id] = kettlegateKulisseFuer(m, plan);
  }
  return bericht;
}
