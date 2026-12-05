/**
 * Kleine deutsche Grammatik für zusammengesetzte Texte (PR #678-Befund: „Lichtloser Glasmotte“, „Ein Mitglied von Das Haus …“).
 * Gegner-, Wächter- und Ortsnamen stehen in den Daten im Nominativ ohne Artikel (oder mit großem Artikel vorn).
 * Wer sie in einen Satz setzt, nimmt diese Helfer statt `${adj} ${name}` oder `zu ${name}`.
 */

// Grundwörter, deren Geschlecht die Endungsregeln nicht treffen
const GENUS = {
  m: ['junge', 'bote', 'riese', 'rabe', 'affe', 'drache', 'geselle', 'hase', 'knappe', 'löwe', 'falke', 'kunde', 'zeuge', 'erbe', 'käse', 'name', 'glaube', 'wille', 'funke', 'gedanke', 'kamin', 'termin', 'nachhall', 'durchschlag'],
  f: ['hand', 'fracht', 'nacht', 'maus', 'laus', 'gans', 'brut', 'flut', 'glut', 'wut', 'uhr', 'tür', 'last', 'kraft', 'macht', 'spur', 'haut', 'frau', 'braut', 'naht', 'saat', 'tat', 'stadt', 'zunft', 'werft', 'angst', 'kunst', 'gruft', 'luft', 'schlucht', 'bucht', 'wand', 'welt', 'zeit', 'art', 'schrift'],
  n: ['werk', 'tier', 'wesen', 'kind', 'licht', 'ding', 'auge', 'gesicht', 'haus', 'zeug', 'gespenst', 'biest', 'ungeheuer', 'mal', 'feuer', 'bild', 'blatt', 'moor', 'echo', 'eisen', 'gewicht', 'herz', 'garn', 'amt', 'gerippe', 'skelett', 'monster', 'ende', 'viertel', 'watt'],
};
const F_ENDUNG = /(e|heit|keit|ung|schaft|ion|tät|ei|erin|ie)$/;
const N_ENDUNG = /(chen|lein|tum|ment|um)$/;

/** Grundwort eines Namens: ohne Klammer, ohne Zusatz nach Komma, ohne Genitiv-/Ortsanhang, letztes Wort, letzter Bindestrich-Teil. */
function grundwort(name) {
  const kopf = String(name).split(/[,(:]/)[0].trim().split(/ (?:der|des|von|vom|am|im|unter|aus|auf|mit|ohne|in) /)[0];
  return kopf.split(/\s+/).pop().split('-').pop().toLowerCase();
}

/** Geschlecht eines Namens: 'm', 'f' oder 'n'. Großer Artikel vorn entscheidet, sonst das Grundwort. */
export function genus(name) {
  const m = String(name).match(/^(Der|Die|Das) /);
  if (m) return { Der: 'm', Die: 'f', Das: 'n' }[m[1]];
  const w = grundwort(name);
  for (const g of ['m', 'f', 'n']) if (GENUS[g].some((x) => w === x || (w.endsWith(x) && x.length > 3))) return g;
  if (N_ENDUNG.test(w)) return 'n';
  if (F_ENDUNG.test(w)) return 'f';
  return 'm';
}

/** Starkes Adjektiv vor einem Namen ohne Artikel: adjektiv('lichtlos', 'Glasmotte') → „Lichtlose Glasmotte“. */
export function adjektiv(stamm, name) {
  const end = { m: 'er', f: 'e', n: 'es' }[genus(name)];
  return `${stamm[0].toUpperCase()}${stamm.slice(1)}${end} ${name}`;
}

const ARTIKEL = { m: { nom: 'der', dat: 'dem', akk: 'den' }, f: { nom: 'die', dat: 'der', akk: 'die' }, n: { nom: 'das', dat: 'dem', akk: 'das' } };
const ADJ_STAMM = /(ig|lich|isch|los|bar|sam|haft|en|nd|et|ert|ern)$/;

/**
 * Name mit bestimmtem Artikel im Fall: mitArtikel('Grenzwächter der Laterne', 'dat') → „dem Grenzwächter der Laterne“,
 * „Der trockene Namensschrein“ (dat) → „dem trockenen Namensschrein“, „Bronzener Engel“ (akk) → „den Bronzenen Engel“.
 * Namen mit Komma („Ansgar Lumen, Großlampenmeister …“) sind Personen und bleiben, wie sie sind.
 */
export function mitArtikel(name, fall = 'nom') {
  const s = String(name);
  if (s.includes(',')) return s;
  const g = genus(s);
  const art = ARTIKEL[g][fall];
  let rest = s.replace(/^(Der|Die|Das) /, '');
  const w = rest.split(' ');
  // Adjektiv vor dem Grundwort: nach dem Artikel schwach („trockene“ → „trockenen“ im Dativ, „Bronzener“ → „Bronzene“)
  if (w.length > 1 && /^[A-Za-zÄÖÜäöüß]+$/.test(w[0]) && /^[A-ZÄÖÜ]/.test(w[1])) {
    const stamm = w[0].replace(/(er|es|en|e)$/, '');
    const istAdj = /(er|es|e|en)$/.test(w[0]) && ADJ_STAMM.test(stamm.toLowerCase());
    if (istAdj || (s !== rest && /e$/.test(w[0]))) {
      const schwach = fall === 'dat' || (fall === 'akk' && g === 'm') ? 'en' : 'e';
      w[0] = stamm + schwach;
      rest = w.join(' ');
    }
  }
  return `${art} ${rest}`;
}

const ZUSAMMEN = { 'zu dem': 'zum', 'zu der': 'zur', 'in dem': 'im', 'an dem': 'am', 'von dem': 'vom', 'bei dem': 'beim', 'in das': 'ins', 'an das': 'ans' };

/** Präposition + Name im Fall, mit Zusammenziehung: praep('zu', 'Die Spinnergilde') → „zur Spinnergilde“. */
export function praep(p, name, fall = 'dat') {
  const a = mitArtikel(name, fall);
  const m = a.match(/^(dem|der|das) ([\s\S]*)$/);
  const z = m && ZUSAMMEN[`${p} ${m[1]}`];
  return z ? `${z} ${m[2]}` : `${p} ${a}`;
}

/** Erster Buchstabe groß (Satzanfang). */
export const gross = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
