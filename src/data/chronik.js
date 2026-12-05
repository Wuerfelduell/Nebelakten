/**
 * Chronik (Seb 2026-11-29): die eigene Geschichte als bebilderte Zeitleiste im Stil einer Zeitung aus der Nebelakte.
 * Wichtige Entscheidungen, Wendepunkte, Begleiter, Rivale, Pfad-Aufstiege und Statistiken, alles aus dem Spielstand
 * gelesen (auch alte Stände). Pausenmenü → Fortschritt → Chronik und auf der Endkarte nach dem Abspann; als Bild teilbar.
 * Texte [Deutsch, Englisch]; das englische Wörterbuch (src/i18n/en/chronik.json) erzeugt tools/i18n-chronik.mjs.
 * Logik in core/Chronik.js, Oberfläche in ui/ChronikUi.js. Ändert keine Spielwerte.
 */

/** Fallakten, deren Ende einen Wendepunkt der Geschichte markiert (Kapitelfinale). */
export const WENDE_FAELLE = ['case_09', 'kapitel2', 'kapitel3', 'kapitel3_starling', 'kapitel4_aufstieg', 'kapitel5', 'kapitel6_aufstieg2', 'kapitel6'];

/** Bild je Kapitel (Kapitelkarte bzw. Szene), wenn kein Schlussbild eines Falls passt. */
export const KAPITEL_BILD = { 1: 'kapitel1_karte', 2: 'kapitel2_karte', 3: 'kapitel3_karte', 4: 'kapitel4_karte', 5: 'kapitel5_karte', 6: 'cw_aufzug', 7: 'kapitel_ende' };

/** Gefährten und das Kapitel, in dem man sie trifft (core/Bonds.js COMPANIONS). */
export const BEGLEITER_KAPITEL = { zunder: 2, k3_pfiff: 3, cw_ida_bellcross: 4, cw_crayford: 4, bh_bellweather: 5 };

/** Feste Texte der Chronik. */
export const CHRONIK_UI = {
  menue: ['Chronik', 'Chronicle'],
  menue_sub: ['Deine Geschichte als Zeitleiste: Entscheidungen, Wendepunkte, Begleiter und Aufstiege', 'Your story as a timeline: decisions, turning points, companions and ascents'],
  zeitung: ['Die Nebelakte', 'The Mist File'],
  kicker: ['Chronik eines Ermittlers', 'Chronicle of an Investigator'],
  kicker_koop: ['Chronik zweier Ermittler', 'Chronicle of Two Investigators'],
  titel: ['Deine Geschichte', 'Your Story'],
  ausgabe: ['Sonderausgabe', 'Special Edition'],
  ausgabe_ende: ['Letzte Ausgabe', 'Final Edition'],
  zeitleiste: ['Zeitleiste', 'Timeline'],
  kapitel: ['Kapitel', 'Chapter'],
  abgeschlossen: ['Abgeschlossen', 'Closed'],
  laeuft: ['Läuft', 'Ongoing'],
  wende: ['Wendepunkt', 'Turning point'],
  fall: ['Fall', 'Case'],
  wahl: ['Entscheidung', 'Decision'],
  aufstieg: ['Aufstieg', 'Ascent'],
  begleiter: ['Begleiter', 'Companion'],
  pfad_gewaehlt: ['Pfad gewählt', 'Pathway chosen'],
  verzicht: ['Auf Sequenz 1 verzichtet', 'Renounced Sequence 1'],
  noch_nichts: ['Noch keine Einträge in diesem Kapitel.', 'No entries in this chapter yet.'],
  kein_kapitel: ['Die Akte ist noch leer. Löse deinen ersten Fall, dann füllt sich die Chronik.', 'The file is still empty. Solve your first case and the chronicle fills up.'],
  pfad: ['Pfad', 'Pathway'],
  ohne_pfad: ['Noch kein Pfad', 'No pathway yet'],
  stufen: ['Stufen', 'Stages'],
  rivale: ['Rivale', 'Rival'],
  kein_rivale: ['Noch kein Rivale aufgetaucht.', 'No rival has appeared yet.'],
  rivale_rivale: ['Rivale', 'Rival'],
  rivale_ruht: ['Rivale', 'Rival'],
  rivale_verbuendet: ['Verbündet', 'Allied'],
  rivale_erledigt: ['Besiegt', 'Defeated'],
  rivale_fort: ['Fortgegangen', 'Gone'],
  begleiter_titel: ['Begleiter und Bekannte', 'Companions and Acquaintances'],
  keine_begleiter: ['Noch niemand an deiner Seite.', 'Nobody at your side yet.'],
  gefaehrte: ['Gefährte', 'Companion'],
  einzelgaenger: ['Einzelgänger', 'Loner'],
  freund: ['Freund', 'Friend'],
  feind: ['Feind', 'Enemy'],
  vertrauen: ['Vertrauen', 'Trust'],
  zahlen: ['In Zahlen', 'By the Numbers'],
  spielzeit: ['Spielzeit', 'Play time'],
  faelle: ['Fälle gelöst', 'Cases solved'],
  neben: ['Nebenaufgaben', 'Side jobs'],
  kaempfe: ['Kämpfe', 'Fights'],
  siege: ['Siege', 'Victories'],
  schlag: ['Stärkster Schlag', 'Strongest hit'],
  schaden: ['Schaden gesamt', 'Total damage'],
  erfolge: ['Erfolge', 'Achievements'],
  seit: ['Kämpfe und Schaden zählen bei diesem älteren Spielstand erst seit dem Statistik-Update.', 'For this older save, fights and damage only count since the statistics update.'],
  bild_speichern: ['Als Bild speichern', 'Save as image'],
  teilen: ['Teilen', 'Share'],
  schliessen: ['Schließen', 'Close'],
  bild_fertig: ['Chronik als Bild gespeichert', 'Chronicle saved as image'],
  bild_fehler: ['Das Bild ließ sich nicht erstellen.', 'The image could not be created.'],
  geteilt: ['Chronik geteilt', 'Chronicle shared'],
  teilen_text: ['Meine Geschichte in den Nebelakten', 'My story in the Mist Files'],
  fuss: ['Gedruckt aus deinem Spielstand. Jede Ausgabe ist ein Einzelstück.', 'Printed from your save. Every edition is one of a kind.'],
};

/** Deutscher Text eines Schlüssels. */
export const ct = (k) => CHRONIK_UI[k]?.[0] ?? k;

/** Englisches Wörterbuch (deutscher Satz → englischer Satz) für die Sprachwahl. */
export function chronikWoerterbuch() {
  const out = {};
  for (const [de, en] of Object.values(CHRONIK_UI)) out[de] = en;
  // Zusammengesetzte Anzeigen mit Zahlen (Kapitel, Sequenz, Zeit und Spieler stehen schon in statistik.json)
  Object.assign(out, {
    'Vertrauen {0}': 'Trust {0}',
    'Vertrauen −{0}': 'Trust −{0}',
    '{0} Siege · {1} Niederlagen': '{0} victories · {1} defeats',
  });
  return out;
}
