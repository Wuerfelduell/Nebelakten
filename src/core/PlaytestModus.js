// Playtest-Modus (Seb 2026-11-29, Playtest-Paket docs/playtest/): ein Schalter pro Gerät, der das Testen bequemer macht.
// - an per Pausenmenü → Hilfe → Playtest-Modus oder per Link mit ?playtest=1 (?playtest=0 schaltet aus)
// - zeigt den Notiz-Knopf (N) auch am Rechner im HUD und erinnert nach Niederlagen, Rückzügen und Boss-/Elitekämpfen an eine Notiz
// - „Playtest-Paket“: Notizen, Kampfprotokoll, Statistik und Zusammenhang in EINER Datei zum Verschicken
// Ändert keine Spielwerte. Das Kampfprotokoll läuft ohnehin immer mit (main.js, core/Kampfprotokoll.js).
//
// Reine Logik ohne DOM (tests/playtest_modus.test.js); die Oberfläche steht in src/ui/PlaytestUi.js.
import { berichtBuild, fehlerListe } from './Fehlerbericht.js';
import { ptBrowserSpeicher, ptExportNotizen } from './Playtest.js';

export const PTM_KEY = 'nebelakten-playtest-modus';
/** Mindestabstand zwischen zwei Erinnerungen nach gewonnenen Boss-/Elitekämpfen (Niederlagen erinnern immer). */
export const PTM_ABSTAND_MS = 5 * 60 * 1000;

const p2 = (n) => String(n).padStart(2, '0');

export function ptmAn(store = ptBrowserSpeicher()) {
  try { return store?.getItem(PTM_KEY) === '1'; } catch { return false; }
}

export function ptmSetzen(an, store = ptBrowserSpeicher()) {
  try { if (an) store?.setItem(PTM_KEY, '1'); else store?.removeItem(PTM_KEY); } catch { /* Speicher gesperrt: gilt dann nur für diese Sitzung */ }
  return !!an;
}

/** Link-Schalter: ?playtest=1 / on / an schaltet ein, ?playtest=0 / off / aus aus. Gibt den neuen Zustand zurück oder null (kein Schalter im Link). */
export function ptmAusUrl(search, store = ptBrowserSpeicher()) {
  let v = null;
  try { v = new URLSearchParams(search ?? '').get('playtest'); } catch { return null; }
  if (v == null) return null;
  const s = v.trim().toLowerCase();
  if (s === '' || s === '1' || s === 'on' || s === 'an' || s === 'true' || s === 'ja') return ptmSetzen(true, store);
  if (s === '0' || s === 'off' || s === 'aus' || s === 'false' || s === 'nein') return ptmSetzen(false, store);
  return null;
}

/**
 * Soll nach diesem Kampf an eine Notiz erinnert werden?
 * k: { outcome, boss, elite, uebung }, letzte: Zeitpunkt der letzten Erinnerung (ms) oder null.
 * Niederlage und Rückzug immer, gewonnene Boss-/Elitekämpfe höchstens alle PTM_ABSTAND_MS, Übung und normale Siege nie.
 */
export function ptmErinnern(k, letzte = null, now = Date.now()) {
  if (!k || k.uebung) return false;
  if (k.outcome === 'lost' || k.outcome === 'fled') return true;
  if (!(k.boss || k.elite)) return false;
  return letzte == null || now - letzte >= PTM_ABSTAND_MS;
}

/** Dateiname: nebelakten-playtest-JJJJMMTT-hhmm.json (Ortszeit). */
export function ptmPaketDateiname(d = new Date()) {
  return `nebelakten-playtest-${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}.json`;
}

/**
 * Alles für die Auswertung in einer Datei.
 * notizen: Liste aus core/Playtest.js, kampfprotokoll: Export-Text (JSON) oder Objekt aus core/Kampfprotokoll.js,
 * statistik: state.statistik(), kontext: ptKontext() von jetzt, tester: freier Name/Kürzel (optional).
 */
export function ptmPaket({ notizen = [], kampfprotokoll = null, statistik = null, kontext = null, tester = null, now = new Date(), store = ptBrowserSpeicher(), build = berichtBuild() } = {}) {
  let kp = kampfprotokoll;
  if (typeof kp === 'string') { try { kp = JSON.parse(kp); } catch { kp = null; } }
  const kaempfe = Array.isArray(kp?.kaempfe) ? kp.kaempfe : [];
  const n = ptExportNotizen(notizen);
  return {
    art: 'nebelakten-playtest-paket',
    version: 1,
    build, fehler: fehlerListe(store),
    exportiert: now.toISOString(),
    tester: tester ? String(tester).slice(0, 60) : null,
    zusammenfassung: {
      notizen: n.length,
      jeKategorie: n.reduce((o, x) => ({ ...o, [x.kategorie]: (o[x.kategorie] ?? 0) + 1 }), {}),
      kaempfe: kaempfe.length,
      niederlagen: kaempfe.filter((x) => x?.ausgang === 'lost').length,
      spielzeitMin: Number.isFinite(statistik?.zeit) ? Math.round(statistik.zeit / 60) : null,
      // Story-Einstieg (core/Einstieg.js): Variante und Spielzeit in Sekunden bis Marlowe, Laterne, Training, Fall 1, Bericht, Fall 2
      einstieg: statistik?.einstieg ? { variante: statistik.einstieg.variante, marken: { ...statistik.einstieg.marken }, fall2Begonnen: statistik.einstieg.marken?.fall2 != null } : null,
    },
    kontext,
    notizen: n,
    // Gleiche Form wie der Einzel-Export (Pausenmenü → Fortschritt → Statistik), damit tools/sim/protokoll_vergleich.mjs es direkt liest
    kampfprotokoll: kp ? { ...kp, kaempfe } : { art: 'nebelakten-kampfprotokoll', v: 1, kaempfe: [] },
    statistik: statistik ?? null,
  };
}
