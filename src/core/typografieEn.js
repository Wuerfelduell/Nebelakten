// Englische Typografie für alles, was im englischen Modus angezeigt wird (core/I18n.js) und für die
// Wörterbücher (tools/i18n-glaetten.mjs): „15 %“ → „15%“, gerade "…" → “…”, ’ als Apostroph → '.
// Die deutschen Texte bleiben unberührt.

const OPEN_BEFORE = /[\s(\[—–\-/]/;

/** Gerade doppelte Anführungszeichen nach dem Zeichen davor öffnend oder schließend setzen. */
function curly(s) {
  if (!s.includes('"') || /[<=]/.test(s)) return s;
  return s.replace(/"/g, (q, i) => (i === 0 || OPEN_BEFORE.test(s[i - 1]) ? '“' : '”'));
}

export function typoEn(s) {
  if (typeof s !== 'string' || !s) return s;
  let t = s;
  if (t.includes('%')) t = t.replace(/(\d|\})[ \u00a0\u202f]%/g, '$1%');
  if (t.includes('’')) t = t.replace(/(\w)’(\w)/g, "$1'$2").replace(/(s)’(?=[\s,.;:!?)]|$)/g, "$1'");
  if (t.includes('"')) t = curly(t);
  if (t.includes('the The ')) t = t.replace(/\bthe The /g, 'the ');
  // Prüfung NY: eingesetzte Zitate mit eigenem Satzzeichen („…cold.”.“) bekommen keinen zweiten Punkt
  if (t.includes('”')) t = t.replace(/([.!?])”\./g, '$1”');
  if (t.includes('“')) t = nestQuotes(t);
  return t;
}

/**
 * Zitat im Zitat (Marlowes Rat: “Case 1, next: “Travel to …”.”) bekommt innen einfache Anführungszeichen: “… ‘…’ …”.
 * Nur bei sauber geschachtelten Paaren; offene Absatz-Zitate (englisch ohne schließendes ”) bleiben unberührt.
 */
export function nestQuotes(s) {
  let tief = 0;
  let max = 0;
  for (const ch of s) {
    if (ch === '“') max = Math.max(max, ++tief);
    else if (ch === '”' && --tief < 0) return s;
  }
  if (tief !== 0 || max < 2) return s;
  let out = '';
  for (const ch of s) {
    if (ch === '“') out += tief++ > 0 ? '‘' : '“';
    else if (ch === '”') out += --tief > 0 ? '’' : '”';
    else out += ch;
  }
  return out;
}
