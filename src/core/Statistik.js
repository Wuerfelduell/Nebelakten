// Statistik je Spielstand (Seb 2026-11-29): Kapitelrückblick am Ende jedes Kapitels und Gesamtstatistik im Pausenmenü.
//
// Gespeichert im Spielstand unter `statistik`:
// - zeit: gespielte Sekunden (Wanduhr, auch Gespräche, Menüs und Kämpfe; Lücken über eine Sekunde zählen nicht)
// - sp: { 1: Zähler, 2: Zähler } über das ganze Spiel, je Spieler (Koop getrennt)
// - lauf: das laufende Kapitel { zeit, sp, start: { endings, neben } }
// - kapitel: { <n>: Rückblick } abgeschlossene Kapitel (Zahlen eingefroren beim Kapitelende)
// - gesehen: Kapitel, deren Ende schon erfasst ist; offen: Rückblicke, die noch gezeigt werden müssen
// - seit: true, wenn der Stand älter ist als die Statistik (dann zählt alles erst ab dem Update)
//
// Ein Kapitel endet, wenn sein Flag `kapitel<n>_done` gesetzt wird. Ändert keine Spielwerte.

export const KAPITEL_FLAGS = [1, 2, 3, 4, 5, 6, 7].map((n) => [n, `kapitel${n}_done`]);
export const KAPITEL_NAMEN = { 1: 'Kettlegate', 2: 'Wexmoor', 3: 'Dunscar', 4: 'Calderwick', 5: 'Briarholt', 6: 'Der zweite Aufstieg', 7: 'Varrowmouth' };
import { einstiegLaden } from './Einstieg.js';

const MAX_LUECKE = 1000; // ms: längere Pausen (Tab im Hintergrund, Rechner schläft) zählen nicht als Spielzeit

const leer = () => ({ kaempfe: 0, siege: 0, niederlagen: 0, fluchten: 0, schaden: 0, schlag: 0, schlagGegner: null });

function neueStatistik() {
  return { zeit: 0, sp: { 1: leer() }, lauf: null, kapitel: {}, gesehen: [], offen: [] };
}

const zahl = (v) => (Number.isFinite(v) && v >= 0 ? v : 0);
function saubereZaehler(z) {
  const o = leer();
  if (!z || typeof z !== 'object') return o;
  for (const k of ['kaempfe', 'siege', 'niederlagen', 'fluchten', 'schaden', 'schlag']) o[k] = zahl(z[k]);
  o.schlagGegner = typeof z.schlagGegner === 'string' ? z.schlagGegner : null;
  if (z.seqVon !== undefined) o.seqVon = z.seqVon;
  if (z.seqBis !== undefined) o.seqBis = z.seqBis;
  return o;
}

export const statistikMethods = {
  statistik() {
    if (!this.statDaten) this.statDaten = neueStatistik();
    return this.statDaten;
  },

  /** Spieler, dessen Werte gerade in this stehen (Koop-Tausch und Splitscreen-Sicht melden acting = 2). */
  statSpieler() {
    return this.acting === 2 ? 2 : 1;
  },

  /** Sequenz von Spieler p (null = noch kein Pfad). Der jeweils andere Spieler steht immer in this.p2. */
  statSeq(p) {
    const pw = p === this.statSpieler() ? this.pathway : this.p2?.pathway;
    return pw?.id ? pw.seq ?? null : null;
  },

  /** Laufendes Kapitel (legt es beim ersten Zugriff an). */
  statLauf() {
    const st = this.statistik();
    if (!st.lauf) st.lauf = { zeit: 0, sp: {}, start: { endings: Object.keys(this.endings ?? {}), neben: this.statNeben() } };
    return st.lauf;
  },

  /** Zähler von Spieler p im Gesamten und im laufenden Kapitel. */
  statZaehler(p) {
    const st = this.statistik();
    st.sp[p] ??= leer();
    const lauf = this.statLauf();
    if (!lauf.sp[p]) lauf.sp[p] = { ...leer(), seqVon: this.statSeq(p) };
    return [st.sp[p], lauf.sp[p]];
  },

  /** Spielzeit nach Wanduhr. Mehrere Aufrufer im selben Bild (Welt, Kampf, zweite Hälfte) zählen nicht doppelt. */
  statZeit(now = Date.now()) {
    const last = this._statLast;
    this._statLast = now;
    if (last == null || now <= last || now - last > MAX_LUECKE) return;
    const dt = (now - last) / 1000;
    const st = this.statistik();
    st.zeit += dt;
    this.statLauf().zeit += dt;
  },

  /** Kampfende für Spieler p (Übungskämpfe zählen nicht). */
  statKampf(p, outcome) {
    for (const z of this.statZaehler(p)) {
      z.kaempfe += 1;
      if (outcome === 'won' || outcome === 'spared') z.siege += 1;
      else if (outcome === 'lost') z.niederlagen += 1;
      else if (outcome === 'fled') z.fluchten += 1;
    }
  },

  /** Schaden am Gegner durch den gerade handelnden Spieler. schlag = false für Brand und Gift (zählt nur zum Schaden). */
  statTreffer(dmg, gegner, { schlag = true } = {}) {
    if (!(dmg > 0)) return;
    for (const z of this.statZaehler(this.statSpieler())) {
      z.schaden += dmg;
      if (schlag && dmg > z.schlag) { z.schlag = dmg; z.schlagGegner = gegner ?? null; }
    }
  },

  /** Erledigte Nebenaufgaben (Aufträge der Art „side“). */
  statNeben() {
    const q = this.content?.quests ?? {};
    return Object.entries(this.quests ?? {}).filter(([id, v]) => v === 'done' && q[id]?.kind === 'side').length;
  },

  /** Gelöste Fälle: jeder Fall mit einem erreichten Ende. */
  statFaelle() {
    return Object.keys(this.endings ?? {}).length;
  },

  /**
   * Prüft, ob ein Kapitel zu Ende ist. Friert dann dessen Zahlen ein, beginnt das nächste und merkt den Rückblick vor.
   * Enden mehrere Kapitel auf einmal (Testreise), wird nur der jüngste gezeigt. Gibt die neu beendeten Kapitel zurück.
   */
  checkStatistik() {
    const st = this.statistik();
    if (this.hasP2?.()) this.statZaehler(2); // Sequenz beim Einstieg von Spieler 2 festhalten
    const neu = KAPITEL_FLAGS.filter(([n, f]) => this.flags.has(f) && !st.gesehen.includes(n)).map(([n]) => n);
    if (!neu.length) return [];
    const n = Math.max(...neu);
    st.kapitel[n] = this.statKapitelAbschluss(n);
    st.gesehen = [...new Set([...st.gesehen, ...neu])].sort((a, b) => a - b);
    st.offen = [...st.offen.filter((k) => k !== n), n];
    st.lauf = null;
    this.statLauf();
    return neu;
  },

  statKapitelAbschluss(n) {
    const lauf = this.statLauf();
    const sp = {};
    for (const [p, z] of Object.entries(lauf.sp)) sp[p] = { ...z, seqBis: this.statSeq(Number(p)) };
    if (!sp[1]) sp[1] = { ...leer(), seqVon: this.statSeq(1), seqBis: this.statSeq(1) };
    const vorher = new Set(lauf.start.endings);
    const entscheidungen = Object.entries(this.endings ?? {}).filter(([c]) => !vorher.has(c)).map(([, id]) => id).filter((id) => this.content?.endings?.[id]);
    return {
      zeit: Math.round(lauf.zeit),
      sp,
      // Neulings-Durchlauf 22.12.: Ein Ende kann zwei Fälle schließen (Fall 7 und 8 gemeinsam), der Rückblick zählte dann 8 statt 9
      faelle: entscheidungen.reduce((n, id) => n + Math.max(1, (this.content.endings[id].complete_quests ?? []).filter((q) => /^case_\d+$/.test(q)).length), 0),
      neben: Math.max(0, this.statNeben() - lauf.start.neben),
      entscheidungen,
      koop: !!sp[2],
    };
  },

  /** Nächster offener Rückblick (Kapitelnummer) oder null; nimmt ihn aus der Warteschlange. */
  statRueckblickNehmen() {
    const st = this.statistik();
    return st.offen.length ? st.offen.shift() : null;
  },

  statRueckblickOffen() {
    return this.statistik().offen.length > 0;
  },

  /** Gesamtwerte für die Statistikseite. */
  statistikGesamt() {
    const st = this.statistik();
    const sp = {};
    for (const p of [1, 2]) {
      if (!st.sp[p] && !(p === 2 && this.p2)) continue;
      sp[p] = { ...(st.sp[p] ?? leer()), seq: this.statSeq(p) };
    }
    return {
      zeit: Math.round(st.zeit),
      sp,
      faelle: this.statFaelle(),
      neben: this.statNeben(),
      kapitel: Object.keys(st.kapitel).map(Number).sort((a, b) => a - b),
      seit: !!st.seit,
    };
  },

  serializeStatistik() {
    return { statistik: this.statistik() };
  },

  /** Alte Stände ohne Statistik: bereits beendete Kapitel gelten als gesehen (kein Rückblick im Nachhinein). */
  loadStatistik(data) {
    this._statLast = null;
    const d = data?.statistik;
    if (!d || typeof d !== 'object') {
      const st = neueStatistik();
      st.seit = true;
      st.zeit = zahl(data?.playTime);
      st.gesehen = KAPITEL_FLAGS.filter(([, f]) => this.flags.has(f)).map(([n]) => n);
      this.statDaten = st;
      return;
    }
    const st = neueStatistik();
    st.zeit = zahl(d.zeit);
    st.seit = !!d.seit;
    for (const p of [1, 2]) if (d.sp?.[p]) st.sp[p] = saubereZaehler(d.sp[p]);
    if (d.lauf && typeof d.lauf === 'object') {
      st.lauf = { zeit: zahl(d.lauf.zeit), sp: {}, start: { endings: Array.isArray(d.lauf.start?.endings) ? d.lauf.start.endings : [], neben: zahl(d.lauf.start?.neben) } };
      for (const p of [1, 2]) if (d.lauf.sp?.[p]) st.lauf.sp[p] = saubereZaehler(d.lauf.sp[p]);
    }
    for (const [n, k] of Object.entries(d.kapitel ?? {})) {
      if (!KAPITEL_NAMEN[n] || !k) continue;
      const sp = {};
      for (const p of [1, 2]) if (k.sp?.[p]) sp[p] = saubereZaehler(k.sp[p]);
      st.kapitel[n] = { zeit: zahl(k.zeit), sp, faelle: zahl(k.faelle), neben: zahl(k.neben), entscheidungen: Array.isArray(k.entscheidungen) ? k.entscheidungen : [], koop: !!sp[2] };
    }
    st.gesehen = Array.isArray(d.gesehen) ? d.gesehen.filter((n) => KAPITEL_NAMEN[n]) : [];
    st.offen = Array.isArray(d.offen) ? d.offen.filter((n) => st.kapitel[n]) : [];
    const ein = einstiegLaden(d.einstieg); // Story-Einstieg: Variante und Messpunkte (core/Einstieg.js)
    if (ein) st.einstieg = ein;
    this.statDaten = st;
  },
};
