/**
 * Kontext-Schlüssel im englischen Wörterbuch (core/I18n.js): „@<szene> <deutscher Text>“ gilt nur, wenn der Text in dieser
 * Szene steht (data-tr eines Vorfahren, meist die Fensterart aus Ui.open), und gewinnt dort vor dem schlichten Schlüssel.
 * Für Wörter, die je nach Szene etwas anderes bedeuten („Geheim“: Secret bei den Erfolgen, Coded auf dem Chiffre-Zettel).
 */
export const kontextSchluessel = (szene, de) => `@${szene} ${de}`;
