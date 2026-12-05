// Minispiel „Chiffre entschlüsseln“ (Daten: data/chiffren.js, Oberfläche: ui/ChiffreUi.js). Ohne Phaser, in Node testbar.
// Ein Chiffrierschieber mit 1–3 Ringen: Buchstabe Nr. i des Textes (nur Buchstaben gezählt) gehört zu Ring i mod n.
// Verschlüsselt wird je Ring um seinen Schlüssel nach vorn; der Spieler dreht jeden Ring zurück, bis alle stimmen.
// Belohnung je Zettel genau einmal (Flag chiffre_<id>), auch beim Überspringen (Barrierefreiheit).
import { CHIFFREN, CHIFFRE_FLAG, chiffreDef } from '../data/chiffren.js';

const A = 65;
const N = 26;
const istBuchstabe = (ch) => ch >= 'A' && ch <= 'Z';
const mod = (x) => ((x % N) + N) % N;

/** Verschiebt jeden Buchstaben um den Wert seines Rings (vorwärts mit +, zurück mit −). Sonstige Zeichen bleiben. */
export function verschieben(text, werte, richtung = 1) {
  const n = werte.length || 1;
  let i = 0;
  return [...String(text)].map((ch) => {
    if (!istBuchstabe(ch)) return ch;
    const r = werte[i++ % n] ?? 0;
    return String.fromCharCode(A + mod(ch.charCodeAt(0) - A + richtung * r));
  }).join('');
}

export const verschluesseln = (klar, schluessel) => verschieben(klar, schluessel, 1);
export const entziffern = (geheim, drehung) => verschieben(geheim, drehung, -1);

/** Ring jedes Zeichens (−1 für Nicht-Buchstaben), für die Farbe in der Anzeige. */
export function ringe(text, n) {
  let i = 0;
  return [...String(text)].map((ch) => (istBuchstabe(ch) ? i++ % Math.max(1, n) : -1));
}

/** Klartext in der Sprache des Spielers. */
export const klartext = (def, lang = 'de') => def.klar[lang === 'en' ? 1 : 0];

/** Neues Rätsel: Geheimtext und alle Ringe auf 0 (= Geheimtext unverändert). */
export function neueChiffre(def, lang = 'de') {
  const klar = klartext(def, lang);
  return { id: def.id, klar, geheim: verschluesseln(klar, def.schluessel), drehung: def.schluessel.map(() => 0), ring: 0, versuche: 0 };
}

/** Ring drehen (dir ±1), Ring wählen (dir ±1, ringsum). */
export function drehen(c, dir) { c.drehung[c.ring] = mod(c.drehung[c.ring] + dir); return c; }
export function ringWaehlen(c, dir) { const n = c.drehung.length; c.ring = (((c.ring + dir) % n) + n) % n; return c; }

/** Steht jeder Ring richtig? Dann ist der entzifferte Text der Klartext. */
export const geloest = (c) => entziffern(c.geheim, c.drehung) === c.klar;

export const chiffreMethods = {
  chiffreGeloest(id) {
    return this.flags.has(CHIFFRE_FLAG(id));
  },

  /** Fund einmal vergeben. Ergebnis { first, text } (text: Erzählung nach dem Entschlüsseln). */
  chiffreLohn(id) {
    const def = chiffreDef(id);
    if (!def) return null;
    const first = !this.chiffreGeloest(id);
    if (first) {
      this.applyEffects({ gives_money: def.lohn.geld, gives_items: { ...def.lohn.items }, sets_flags: [CHIFFRE_FLAG(id)] });
      this.emit?.('chiffre', { id });
    }
    return { first, text: def.nach[0] };
  },

  /** Wie viele Geheimschriften schon entschlüsselt sind (von allen). */
  chiffrenStand() {
    return { geloest: CHIFFREN.filter((c) => this.chiffreGeloest(c.id)).length, alle: CHIFFREN.length };
  },
};
