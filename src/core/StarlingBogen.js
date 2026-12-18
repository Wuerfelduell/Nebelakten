// Starlings Bogen (Seb 2026-11-30): Belohnungen für die fast unmöglichen Siege über Starling (Kettlegate, Dunscar).
// Daten: data/starlingBogen.js. Jeder Spieler bekommt das Stück in sein eigenes Gepäck, den Rest seines eigenen Pfades.
import { STARLING_BEUTE } from '../data/starlingBogen.js';
import { restId } from '../data/beyonderRest.js';

export const starlingBogenMethods = {
  /** `starling_beute: 'k1' | 'k3'` aus on_win: Artefakt bzw. Fahrschein und Pfad-Rest für jeden, der mitgekämpft hat. */
  starlingBeute(stufe) {
    const b = STARLING_BEUTE[stufe];
    if (!b) return;
    const spieler = this.hasP2?.() ? [1, 2] : [1];
    for (const n of spieler) {
      const gib = () => {
        // Codex OD NL5: ein Beweisstück (der eine Fahrschein) gibt es nur einmal, beim Ermittler; den Pfad-Rest bekommt jeder
        const einmalig = this.content.items[b.item]?.kind === 'key';
        if (b.item && this.content.items[b.item] && !(einmalig && n === 2)) this.addItem(b.item, 1);
        const pid = this.pathway?.id;
        const rest = pid && b.rest ? restId(pid, b.rest) : null;
        if (rest && this.content.items[rest]) this.addItem(rest, 1);
      };
      if (n === 1 || !this.withPlayer) gib(); else this.withPlayer(n, gib);
    }
  },
};
