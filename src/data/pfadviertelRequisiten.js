/**
 * Zehn Gildenzeichen für die Calderwicker Pfadviertel (o3_<pfad>), eins je Pfad, je fünfmal im eigenen Viertel
 * (tools/art/cw_pfadviertel/assets.py, Bilder docs/art/agent-cw-pfadviertel/).
 * Befund: Die Pfadviertel haben 0 bis 0,6 Requisiten je 100 Bodenfelder (die Terrassen 1,5 bis 1,7, Innenräume über 4). Der Mittelplatz
 * und die untere Gasse sind kahl. Die Hausblöcke sind dort nur Wandfarbe mit Fenstern (Kessel, Moor, Laterne) oder kleine Leihhäuser.
 * Gesetzt mit setzeNahe (innen2.js): nur auf Boden, nicht neben Objekten, Figuren, Streifen und Spawns, fest nur bei voller Erreichbarkeit.
 */
import { setzeNahe } from './innen2.js';

export const PFADVIERTEL_ZEICHEN = { laterne: 'cwp_laternenbaum', faden: 'cwp_fadengestell', maske: 'cwp_maskenstele', echo: 'cwp_schalltrichter',
  kessel: 'cwp_sudkessel', eisen: 'cwp_amboss', schluessel: 'cwp_schluesselpfahl', sq_waage: 'cwp_balkenwaage', sq_moor: 'cwp_wurzelstumpf', sq_uhr: 'cwp_pendelsaeule' };
export const PFADVIERTEL_SPRITES = { cwp_laternenbaum: [32, 48], cwp_fadengestell: [32, 40], cwp_maskenstele: [24, 44], cwp_schalltrichter: [32, 40],
  cwp_sudkessel: [32, 36], cwp_amboss: [32, 28], cwp_schluesselpfahl: [28, 44], cwp_balkenwaage: [40, 40], cwp_wurzelstumpf: [32, 32], cwp_pendelsaeule: [24, 48] };
const FEST = { cwp_laternenbaum: [10, 6], cwp_fadengestell: [28, 6], cwp_maskenstele: [20, 6], cwp_schalltrichter: [20, 6], cwp_sudkessel: [22, 6],
  cwp_amboss: [24, 8], cwp_schluesselpfahl: [12, 6], cwp_balkenwaage: [14, 6], cwp_wurzelstumpf: [22, 6], cwp_pendelsaeule: [20, 6] };
const LICHT = { cwp_laternenbaum: { dy: -34, radius: 56, intensity: 0.7, color: '#f0c070' }, cwp_sudkessel: { dy: -4, radius: 36, intensity: 0.6, color: '#e8a040' } };
/** Mittelplatz (links und rechts der Blöcke), untere Gasse, linke Straße, Gildenhof oben rechts; gleich für alle Viertel, weil der Grundriss gleich ist (pfadviertelPlan.js) */
export const PFADVIERTEL_ORTE = [[18, 14], [35, 19], [29, 30], [6, 20], [52, 5]];

export function applyPfadviertelRequisiten(content) {
  for (const [pfad, sprite] of Object.entries(PFADVIERTEL_ZEICHEN)) {
    const m = content.maps?.['o3_' + pfad];
    if (!m?.rows) continue;
    const o = { fest: FEST[sprite], ...(LICHT[sprite] ? { licht: LICHT[sprite] } : {}) };
    setzeNahe(m, PFADVIERTEL_ORTE.map(([x, y]) => [sprite, x, y, o]), 'cwp', '.', 4);
  }
}
