// i18n: ignorieren (nur für Seb, Testmodus)
// Ausrüstung je Abschnitt für den Kampf-Marathon (core/TestMarathon.js). Ohne Importe, damit Testmodus.js sie nutzen kann,
// ohne einen Importkreis über Bestiar/Combat aufzumachen.
const FRUEH = ['mantel_wolle', 'hut_schirmmuetze'];
const LEDER = ['mantel_leder', 'hut_helm'];
const SPAET = ['vi_mantel_druckerschurz', 'vi_hut_setzerkappe'];
const ART2 = ['richterhammer', 'rahmenloser_spiegel'];
const HEIL_FRUEH = { tonikum: 5, verband: 3 };
const HEIL_K3 = { dsh_schichttonikum: 4, tonikum: 3 };
const HEIL_SPAET = { vi_v_pfirsichsud: 3, vi_v_wegzehrung: 3 };
const HEIL_VM = { vmi_reeder_tinktur: 3, vi_v_pfirsichsud: 3 };

/**
 * Ausrüstung je Kapitel und Sequenz. `heil` sind die Heilmittel, die vor jedem Kampf aufgefüllt werden.
 * Gesucht wird der erste Eintrag mit passendem Kapitel und seq >= Spielersequenz (sonst der letzte des Kapitels).
 */
export const MARATHON_AUSRUESTUNG = [
  { kapitel: 1, seq: 9, text: 'Dienstschlagstock, Wollmantel, Schirmmütze, keine Artefakte', waffen: ['schlagstock'], kleidung: FRUEH, artefakte: [], heil: HEIL_FRUEH },
  { kapitel: 1, seq: 8, text: 'Waagschneide + Kreidebannglocke, Ledermantel, Helm, Richterhammer', waffen: ['zirkel_ritualdolch', 'zirkel_bannglocke'], kleidung: LEDER, artefakte: ['richterhammer'], heil: HEIL_FRUEH },
  { kapitel: 1, seq: 7, text: 'Waagschneide + Kreidebannglocke, Ledermantel, Helm, Richterhammer + Spiegel ohne Rahmen + Augenbinde (wie Set „K1-Ende typisch“)', waffen: ['zirkel_ritualdolch', 'zirkel_bannglocke'], kleidung: LEDER, artefakte: ['richterhammer', 'rahmenloser_spiegel', 'augenbinde_odile'], heil: HEIL_FRUEH },
  { kapitel: 2, seq: 7, text: 'Ossuarklinge, Ledermantel, Helm, Richterhammer + Spiegel ohne Rahmen (Kit „wex“)', waffen: ['ossuarklinge'], kleidung: LEDER, artefakte: ART2, heil: HEIL_FRUEH },
  { kapitel: 3, seq: 5, text: 'Steinmetzfäustel, Ledermantel, Helm, Kupplungsring, Richterhammer + Spiegel (Kit „dun“)', waffen: ['k3h_faeustel'], kleidung: [...LEDER, 'k3h_kupplungsring'], artefakte: ART2, heil: HEIL_K3 },
  { kapitel: 3, seq: 4, text: 'Steinmetzfäustel, Ledermantel, Helm, Kupplungsring, Richterhammer + Spiegel (Kit „dun“, Seq 4)', waffen: ['k3h_faeustel'], kleidung: [...LEDER, 'k3h_kupplungsring'], artefakte: ART2, heil: HEIL_K3 },
  { kapitel: 4, seq: 4, text: 'Richterstab, Druckerschurz, Setzerkappe, Richterhammer + Spiegel (spaet.mjs „cw4“)', waffen: ['vi_waffe_richterstab'], kleidung: SPAET, artefakte: ART2, heil: HEIL_SPAET },
  { kapitel: 4, seq: 3, text: 'Quittungsdegen, Druckerschurz, Setzerkappe, Richterhammer + Spiegel (spaet.mjs „cw3“)', waffen: ['cwz_quittungsdegen'], kleidung: SPAET, artefakte: ART2, heil: HEIL_SPAET },
  { kapitel: 5, seq: 3, text: 'Lanze des Kronenarchivs, Druckerschurz, Setzerkappe, Richterhammer + Spiegel (spaet.mjs „bh3“)', waffen: ['cwz_archivlanze'], kleidung: SPAET, artefakte: ART2, heil: HEIL_SPAET },
  { kapitel: 6, seq: 3, text: 'Lanze des Kronenarchivs, Druckerschurz, Setzerkappe, Richterhammer + Spiegel (spaet.mjs „bh3“)', waffen: ['cwz_archivlanze'], kleidung: SPAET, artefakte: ART2, heil: HEIL_SPAET },
  { kapitel: 6, seq: 2, text: 'Hammer vom Gleisfuß, Druckerschurz, Setzerkappe, Richterhammer + Spiegel (spaet.mjs „bh2“)', waffen: ['cwz_gleishammer'], kleidung: SPAET, artefakte: ART2, heil: HEIL_SPAET },
  { kapitel: 7, seq: 2, text: 'Hammer vom Gleisfuß, Druckerschurz, Setzerkappe, Richterhammer + Spiegel (spaet.mjs „vm2“)', waffen: ['cwz_gleishammer'], kleidung: SPAET, artefakte: ART2, heil: HEIL_VM },
  { kapitel: 7, seq: 1, text: 'Verbranntes Zepter, Druckerschurz, Setzerkappe, Richterhammer + Spiegel (spaet.mjs „vm1“)', waffen: ['cwz_verbranntes_zepter'], kleidung: SPAET, artefakte: ART2, heil: HEIL_VM },
];

export function marathonAusruestung(kapitel, seq) {
  const liste = MARATHON_AUSRUESTUNG.filter((a) => a.kapitel === kapitel);
  return liste.filter((a) => a.seq >= seq).pop() ?? liste[0];
}


export const marathonMethods = {
  /**
   * Bereitet einen Kampf vor (Testmodus): Pfad und Sequenz, Ausrüstung je Abschnitt, volle Leben und Nerven, Heilmittel.
   * `pfade`: { 1: 'eisen', 2: 'laterne' }; Spieler 2 nur, wenn er mitspielt. Auch nach jedem Kampf (wieder voll).
   */
  testMarathonVorbereiten(eintrag, pfade) {
    if (!this.testmodus || !eintrag) return false;
    const a = marathonAusruestung(eintrag.kapitel, eintrag.seq);
    for (const p of this.hasP2?.() ? [1, 2] : [1]) {
      const pid = pfade?.[p] ?? pfade?.[1];
      this.withPlayer(p, () => {
        this.pathway = { ...(this.pathway?.id === pid ? this.pathway : {}), id: pid, seq: eintrag.seq, digestion: 100 };
        this.testSetAnlegen({ ...a, dinge: a.heil }, { alles: true });
        this.unruhe = 0;
        this.updateMaxHp();
        this.hp = this.maxHp;
        this.composure = this.maxComposure();
      }, { quiet: p === 2 });
    }
    this.emit('changed');
    return true;
  },
};
