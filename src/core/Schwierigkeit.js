// Schwierigkeitsgrade (Seb 2026-11-29). „Normal“ ist exakt das Spiel wie bisher: alle Faktoren 1.
// Alte Spielstände ohne Feld laden als Normal. Im Koop gilt der Grad des Spielstands (lokal ein Stand, online spielt der Gast beim Host).
// Albtraum (Seb 07.12.): eine Niederlage im Kampf löscht den Spielstand (core/CombatRunde.js albtraumTod, main.js).
// Wirkt auf: Gegnerleben, Gegnerschaden, Unruhe-Anstieg, Parier- und Ausweichfenster, Zutaten aus Monsterbeute.
// Nicht auf Übungskämpfe (practice) und Holts Pflichttraining (training). Nicht verwechseln mit dem Kampftempo (core/Zugang.js).

export const GRADE = ['leicht', 'normal', 'schwer', 'albtraum'];
export const GRAD_STANDARD = 'normal';

/** Faktoren je Grad: hp/dmg Gegner, unruhe = Anstieg, parry/dodge = Fensterbreite, zutat = Dropchance von Zutaten. */
export const GRAD_WERTE = {
  leicht: { hp: 0.7, dmg: 0.6, unruhe: 0.7, parry: 1.5, dodge: 1.4, zutat: 1.5 },
  normal: { hp: 1, dmg: 1, unruhe: 1, parry: 1, dodge: 1, zutat: 1 },
  schwer: { hp: 1.3, dmg: 1.3, unruhe: 1.25, parry: 0.8, dodge: 0.85, zutat: 0.8 },
  albtraum: { hp: 1.6, dmg: 1.6, unruhe: 1.5, parry: 0.65, dodge: 0.7, zutat: 0.6 },
};

export const GRAD_NAMEN = { leicht: 'Leicht', normal: 'Normal', schwer: 'Schwer', albtraum: 'Albtraum' };
export const GRAD_TEXTE = {
  leicht: 'Für die Geschichte: schwächere Gegner, großzügige Abwehrfenster, mehr Zutaten, die Unruhe steigt langsamer.',
  normal: 'Das Spiel, wie es gedacht ist.',
  schwer: 'Zähere Gegner, die härter zuschlagen, engere Abwehrfenster, weniger Zutaten, mehr Unruhe.',
  albtraum: 'Für Kenner: jeder Fehler kostet. Sehr enge Fenster, knappe Zutaten, die Stimmen werden schnell laut. Wer im Kampf fällt, verliert den Spielstand.',
};

/** Flag eines auf Albtraum begonnenen Spiels: der Grad lässt sich nicht mehr wechseln. */
export const ALBTRAUM_FEST = 'albtraum_fest';

export const normGrad = (g) => (GRADE.includes(g) ? g : GRAD_STANDARD);

export const schwierigkeitMethods = {
  /** Aktueller Grad (alte Stände: Normal). */
  grad() { return normGrad(this.schwierigkeit); },
  /** Faktor des aktuellen Grads, z. B. gradWert('hp'). */
  gradWert(key) { return GRAD_WERTE[this.grad()][key] ?? 1; },
  /**
   * Grade, die das Pausenmenü anbietet (Seb 07.12., wie der Ehrenmodus anderer Spiele): Albtraum gibt es nur beim neuen
   * Spiel und er bleibt dann fest (Flag albtraum_fest). Alte Albtraum-Stände ohne Flag dürfen ihn noch verlassen, aber
   * nicht zurück.
   */
  gradeImSpiel() {
    if (this.grad() === 'albtraum' && this.flags?.has?.(ALBTRAUM_FEST)) return ['albtraum'];
    return GRADE.filter((g) => g !== 'albtraum' || this.grad() === 'albtraum');
  },
  /** Pausenmenü: nächster erlaubter Grad in Richtung dir (±1). */
  gradWeiter(dir = 1) {
    const liste = this.gradeImSpiel();
    const i = Math.max(0, liste.indexOf(this.grad()));
    this.setGrad(liste[(i + (dir || 1) + liste.length) % liste.length]);
  },
  setGrad(g) {
    const n = normGrad(g);
    if (n === this.grad()) return;
    this.schwierigkeit = n;
    this.emit?.('schwierigkeit', n);
    this.emit?.('changed');
  },
};
