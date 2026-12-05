// Spuren der Unruhe (Ideensammlung 2026-11-26, gebaut 2026-11-29). Ohne Phaser, in Node testbar.
//
// Wer viel Unruhe in sich trägt, hinterlässt draußen Spuren: dunkle, flackernde Abdrücke, die langsam verwehen.
// Gegner auf der Karte wittern die Spur und bemerken dich von weiter her. Ruhetee und Schlaf löschen sie mit
// der Unruhe. Jeder Spieler hinterlässt seine eigene Spur (Koop: nur wer unruhig ist, zieht Gegner an).

export const SPUREN = {
  ab: 65, // ab dieser Unruhe entstehen Spuren (gleiche Schwelle wie die zweite Rissstufe am Bildrand)
  stark: 85, // ab hier glühen die Abdrücke rötlich und die Witterung reicht noch weiter
  witterung: 1.3, // Gegner bemerken dich aus 30 % größerer Entfernung
  witterungStark: 1.5,
  abstand: 13, // Pixel Weg zwischen zwei Abdrücken
  dauer: 6000, // Millisekunden, bis ein Abdruck verweht ist
};

/** Stufe der Spur bei dieser Unruhe: 0 keine, 1 Spur, 2 starke Spur. */
export const spurStufe = (unruhe) => (unruhe >= SPUREN.stark ? 2 : unruhe >= SPUREN.ab ? 1 : 0);

/** Faktor auf den Bemerk-Radius der Kartengegner. */
export const spurWitterung = (unruhe) => [1, SPUREN.witterung, SPUREN.witterungStark][spurStufe(unruhe)];

/** Meldung beim Überschreiten einer Stufe (nach oben), sonst null. */
export function spurMeldung(alt, neu, koop = false, n = 1) {
  if (spurStufe(neu) <= spurStufe(alt)) return null;
  const wer = koop ? `Spieler ${n} hinterlässt` : 'Du hinterlässt';
  return spurStufe(neu) === 2
    ? `${wer} glühende Spuren. Gegner wittern die Unruhe von weit her.`
    : `${wer} dunkle Spuren. Gegner wittern die Unruhe von weiter her.`;
}
