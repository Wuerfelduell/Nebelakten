// Seq-4-Formel aus drei unglaubwürdigen Quellen (Seb 02.12.2026, Story-Vorschläge K3/K4, Priorität 1).
// Keine Halbgott-Formel kommt sauber zu dir: vom Toten (Monsterbeute), vom Pfadgänger, der oben nicht ankam
// (Kopfgeld-Pfadgänger), oder aus einer Hand ohne Namen (geheime Zirkel). Nur Text, keine Werte-Nachteile.

export const FORMEL_HERKUNFT_SEQ = 4;

export const FORMEL_HERKUNFT = {
  toter: 'Die Formel steckt zwischen den Resten eines Toten, abgeschrieben in fremder Hand. Am Rand hat jemand Mengen verbessert, mit anderer Tinte. Wer die Korrektur schrieb und ob sie stimmt, sagt dir niemand. Getrunken hat er sie jedenfalls nicht mehr.',
  beyonder: 'Ein Pfadgänger deines Pfades trug diese Formel bei sich. Er hatte sie, er war auf dem Weg nach oben, und sie hat ihn nicht gerettet. Vielleicht hat sie ihn erst hierher gebracht. Was in ihr fehlt, wusste nur er.',
  zirkel: 'Die Abschrift kommt ohne Herkunft und ohne Namen. Die Schrift ist sauber, zu sauber, an keiner Stelle verbessert. Wer eine Halbgott-Formel ohne einen einzigen Fehler abschreibt, hat sie nicht abgeschrieben. Er kennt sie. Und umsonst verteilt so etwas niemand.',
};

export const FORMEL_HERKUNFT_BRAU = {
  toter: 'Du hältst dich an die Korrekturen am Rand. Hoffentlich hatte der Tote recht.',
  beyonder: 'Du braust nach der Formel eines Pfadgängers, der oben nie angekommen ist.',
  zirkel: 'Du braust nach einer Hand, die keinen Namen nennt. Irgendwer wollte, dass du diesen Trank trinkst.',
};

export const FORMEL_HERKUNFT_WARNUNG = 'Keine Abschrift einer Halbgott-Formel ist sauber. Der Kessel nimmt sie trotzdem.';

/** formel_<pid>_4 → pid, sonst null. */
export function halbgottFormelPfad(id) {
  const m = /^formel_(.+)_(\d+)$/.exec(id ?? '');
  return m && Number(m[2]) === FORMEL_HERKUNFT_SEQ ? m[1] : null;
}

export const formelHerkunftMethods = {
  /** Merkt die Herkunft einer Halbgott-Formel (Flag) und meldet sie. Gibt den Text zurück (oder null). */
  formelHerkunft(id, quelle, { notice = true } = {}) {
    const pid = halbgottFormelPfad(id);
    const text = pid && FORMEL_HERKUNFT[quelle];
    if (!text) return null;
    this.flags.add(`fh4_${pid}_${quelle}`);
    if (notice) this.emit('notice', text);
    return text;
  },

  /** Zusatzsatz beim Brauen der Halbgott-Formel, nach der zuletzt gemerkten Herkunft. */
  formelHerkunftBrauText(pid) {
    const quelle = ['zirkel', 'beyonder', 'toter'].find((q) => this.flags.has(`fh4_${pid}_${q}`));
    return quelle ? `${FORMEL_HERKUNFT_WARNUNG} ${FORMEL_HERKUNFT_BRAU[quelle]}` : FORMEL_HERKUNFT_WARNUNG;
  },
};
