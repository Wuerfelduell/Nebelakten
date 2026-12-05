// Lexikon im Notizbuch (2026-11-29): Einträge schalten sich frei, sobald man einem System zum ersten Mal begegnet.
// Daten und Freischalt-Bedingungen in data/lexikon.js. Gespeichert wird nur, was frei ist und was schon gelesen wurde,
// damit ein Eintrag nicht wieder verschwindet, wenn seine Bedingung später nicht mehr gilt (z. B. Unruhe gesunken).
import { LEXIKON, LEXIKON_BY_ID, LEXIKON_GRUPPEN } from '../data/lexikon.js';

const sauber = (ids) => (Array.isArray(ids) ? [...new Set(ids.filter((id) => LEXIKON_BY_ID[id]))] : []);

export const lexikonMethods = {
  lexikonState() {
    if (!this.lexikon || !Array.isArray(this.lexikon.frei)) this.lexikon = { frei: [], gelesen: [] };
    return this.lexikon;
  },

  lexikonFrei(id) {
    return this.lexikonState().frei.includes(id);
  },

  /** Freie Einträge, die im Notizbuch noch nicht angesehen wurden. */
  lexikonNeu() {
    const st = this.lexikonState();
    return st.frei.filter((id) => !st.gelesen.includes(id));
  },

  /** Alle Gruppen mit ihren Einträgen: [{ id, name, eintraege: [{...def, frei, neu}] }]. */
  lexikonListe() {
    const st = this.lexikonState();
    return LEXIKON_GRUPPEN.map((g) => ({
      ...g,
      eintraege: LEXIKON.filter((e) => e.gruppe === g.id).map((e) => ({ ...e, frei: !!this.testmodus || st.frei.includes(e.id), neu: st.frei.includes(e.id) && !st.gelesen.includes(e.id) })),
    }));
  },

  /**
   * Prüft alle noch gesperrten Einträge (Spieler 1, im Koop auch Spieler 2). Die erste Prüfung nach Laden oder Neustart
   * schaltet still frei, danach meldet jeder neue Eintrag sich mit einer Notiz. Gibt die neuen Ids zurück.
   */
  checkLexikon({ silent = false } = {}) {
    const st = this.lexikonState();
    const offen = LEXIKON.filter((e) => !st.frei.includes(e.id));
    if (!offen.length) { this._lexPrimed = true; return []; }
    const pruefe = (e) => { try { return !!e.frei(this); } catch { return false; } };
    let neu = offen.filter(pruefe);
    if (this.hasP2?.()) {
      const rest = offen.filter((e) => !neu.includes(e));
      if (rest.length) neu = neu.concat(this.withPlayer(2, () => rest.filter(pruefe), { quiet: true }) ?? []);
    }
    const quiet = silent || !this._lexPrimed;
    this._lexPrimed = true;
    if (!neu.length) return [];
    st.frei = [...st.frei, ...neu.map((e) => e.id)];
    // Still freigeschaltet gilt als gelesen; nur die Einstiegs-Einträge (`neuAmStart`) bleiben neu, damit das Lexikon auffällt
    if (quiet) st.gelesen = [...new Set([...st.gelesen, ...neu.filter((e) => !e.neuAmStart).map((e) => e.id)])];
    else for (const e of neu) this.emit?.('lexikon', e);
    return neu.map((e) => e.id);
  },

  /** Beim Öffnen des Lexikons: alles Freie gilt als gelesen. */
  lexikonGelesen() {
    const st = this.lexikonState();
    st.gelesen = [...st.frei];
  },

  serializeLexikon() {
    const st = this.lexikonState();
    return { lexikon: { frei: st.frei, gelesen: st.gelesen } };
  },

  loadLexikon(data) {
    this.lexikon = { frei: sauber(data?.lexikon?.frei), gelesen: sauber(data?.lexikon?.gelesen) };
    this._lexPrimed = false;
  },
};
