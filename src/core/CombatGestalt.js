// Kampf: Pfadgestalt (mythische Form) im Kampf.
//
// Seb 2026-12-07, allgemeine Regel: Die Gestalt lässt sich in jedem Kampf nur EINMAL annehmen und hält dort höchstens
// FORM_KAMPF_RUNDEN Runden. Gilt für jeden Spieler einzeln (Spieler 1, Spieler 2, Online-Gast), nur für Spieler, nicht für
// Gegner oder Boss-Gestalten. Wer schon in der Gestalt in den Kampf geht, hat sie damit für diesen Kampf genutzt: Die Runden
// zählen ab Runde 1. Annehmen im Kampf kostet keine Aktion (wie in der Welt 5 Unruhe, Nerven und Unruhe müssen reichen),
// die Runde des Annehmens zählt als erste. Nach der letzten Runde fällt die Gestalt ab (auch in der Welt; dort lässt sie
// sich danach wieder annehmen). Endet der Kampf vorher, bleibt man in der Gestalt.
import { FORM_KAMPF_RUNDEN } from './Pathways.js';

/** Teil von Combat: die Methoden landen per mixin() auf Combat.prototype (siehe Combat.js). */
export class CombatGestalt {
  /** Kampfbeginn: wer schon in der Gestalt steht, hat sie für diesen Kampf verbraucht. */
  formStart() {
    for (const n of Object.keys(this.fighters).map(Number)) {
      const f = this.fighters[n];
      f.formUsed = false;
      f.formLeft = 0;
      if (this.state.withPlayer(n, () => !!this.state.formActive?.(), { quiet: true })) {
        f.formUsed = true;
        f.formLeft = FORM_KAMPF_RUNDEN;
      }
    }
  }

  /**
   * Stand der Gestalt für Spieler n (Oberfläche): null ohne freigeschaltete Gestalt, sonst
   * { active, used, left, block } (block: warum sie gerade nicht geht, oder null).
   */
  formInfo(n = this.actor) {
    const f = this.fighters[n];
    if (!f) return null;
    return this.state.withPlayer(n, () => {
      const s = this.state;
      if (!s.formUnlocked?.()) return null;
      const active = !!s.formActive?.();
      const left = active ? f.formLeft : 0;
      return { active, used: !!f.formUsed, left, block: this.formBlockFor(n), name: s.formDef?.()?.name ?? 'Pfadgestalt' };
    }, { quiet: true });
  }

  /** Warum Spieler n die Gestalt jetzt nicht annehmen kann (oder null). Im Kontext von n aufrufen. */
  formBlockFor(n = this.actor) {
    const f = this.fighters[n];
    const s = this.state;
    if (!f || f.down) return 'kampfunfähig';
    if (s.formActive?.()) return `noch ${f.formLeft} ${f.formLeft === 1 ? 'Runde' : 'Runden'}`;
    if (f.formUsed) return 'in diesem Kampf verbraucht';
    if (this.rules?.shadow || this.rules?.onlyAttack || this.rules?.potionOnly) return 'die Prüfung verbietet es';
    if (s.seq4Masked?.()) return 'die Prüfung verbietet es';
    return s.formBlock?.() ?? null;
  }

  canForm(n = this.actor) {
    if (this.outcome || n !== this.actor) return false;
    const info = this.formInfo(n);
    return !!info && !info.block;
  }

  /** Nimmt die Gestalt für den Spieler am Zug an (kostet keine Aktion). Ergebnis { ok, text } oder null. */
  useForm() {
    const n = this.actor;
    if (!this.canForm(n)) return null;
    const r = this.on(n, () => this.state.toggleForm());
    if (!r?.ok || !r.active) return r?.ok === false ? r : null;
    const f = this.fighters[n];
    f.formUsed = true;
    f.formLeft = FORM_KAMPF_RUNDEN;
    const wer = this.duo ? `Spieler ${n} nimmt` : 'Du nimmst';
    const text = `${wer} die Pfadgestalt an. Sie hält höchstens ${FORM_KAMPF_RUNDEN} Runden, diese mitgezählt, und nur einmal in diesem Kampf.`;
    this.log.push(text.replace(/\.$/, ''));
    return { ok: true, text, player: n };
  }

  /** Rundenende: Gestalt-Runden zählen, nach der letzten fällt sie ab. Gibt die Spieler zurück, deren Gestalt endete. */
  formRound() {
    const ended = [];
    for (const n of Object.keys(this.fighters).map(Number)) {
      const f = this.fighters[n];
      if (!(f.formLeft > 0)) continue;
      const active = this.state.withPlayer(n, () => !!this.state.formActive?.(), { quiet: true });
      if (!active) { f.formLeft = 0; continue; }
      f.formLeft -= 1;
      if (f.formLeft > 0) continue;
      this.on(n, () => this.state.endForm());
      ended.push(n);
      this.log.push(this.duo ? `Die Pfadgestalt von Spieler ${n} fällt ab` : 'Deine Pfadgestalt fällt ab');
    }
    this.formEnded = ended;
    return ended;
  }
}
