import { createHash } from 'node:crypto';

// Eine Ortsangabe allein würde auch neue Blockaden im selben Fall verdecken.
// Laufzeit, Seed und die schwankende Position der Figur gehören nicht zur Stelle.
function signatur(s) {
  const bild = [s.karte, s.wegweiser, s.fenster, s.hinweis, s.letzteNotiz,
    [...s.sichtbareZiele].sort()];
  return createHash('sha256').update(JSON.stringify(bild)).digest('hex');
}

export function einordnen(s, dokument) {
  const kennung = signatur(s);
  const eintrag = dokument.match(new RegExp('^<!-- Spielerbot (NB-\\d+) ' + kennung + ' -->$', 'm'));
  return { kennung, fund: eintrag?.[1] ?? null };
}

export function fehlgeschlagen(b, geplant = false) {
  if (b.ergebnis === 'Absturz' || b.fehler.some(e =>
    e.art === 'Absturz' || e.art === 'Seitenfehler')) return true;
  if (!geplant && b.fehler.some(e => e.art === 'Abschlussbericht')) return true;
  return !!b.sackgasse && !(geplant && b.sackgasse.fund);
}
