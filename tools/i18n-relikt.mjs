// Englisch für die Namen des Relikts des Verfalls (Moor Seq 4, core/Seq4.js formRelic): Der deutsche Name ist
// Vorsilbe + Nachsilbe in einem Wort („Schlickknoten“), auf Englisch zwei Wörter („Silt Knot“).
// Baut src/i18n/en/relikt_namen.json aus den echten Namensteilen (data/packs/seq4_dr/moor_relikt.json).
// Nach Änderungen an den Namensteilen neu laufen lassen: node tools/i18n-relikt.mjs (tests/i18n_relikt.test.js prüft das).
import fs from 'fs';

// Vorsilben: Stoff, aus dem das Relikt gepresst ist. „Moor“ wird wie im „Moorkern“ (Bog Core) zu Bog.
export const VOR_EN = { Schlick: 'Silt', Aschen: 'Ash', Salz: 'Salt', Torf: 'Peat', Nebel: 'Mist', Moor: 'Bog', Kalk: 'Lime', Ruß: 'Soot', Frost: 'Frost', Dämmer: 'Dusk' };
// Nachsilben: Form des Relikts. „fuge“ wie in „Reine Fuge“ (Clean Joint).
export const NACH_EN = { knoten: 'Knot', anker: 'Anchor', fuge: 'Joint', siegel: 'Seal', rest: 'Remnant', kern: 'Core', spange: 'Clasp', naht: 'Seam', splitter: 'Shard', gewicht: 'Weight' };

/** { deutscher Name: englischer Name } für alle Kombinationen. Fehlt ein Namensteil auf Englisch, gibt es einen Fehler. */
export function reliktNamen(teile) {
  const out = {};
  for (const v of teile.vorsilben) {
    if (!VOR_EN[v]) throw new Error(`Vorsilbe ohne Englisch: ${v} (VOR_EN in tools/i18n-relikt.mjs)`);
    for (const n of teile.nachsilben) {
      if (!NACH_EN[n]) throw new Error(`Nachsilbe ohne Englisch: ${n} (NACH_EN in tools/i18n-relikt.mjs)`);
      out[`${v}${n}`] = `${VOR_EN[v]} ${NACH_EN[n]}`;
    }
  }
  return out;
}

const QUELLE = 'src/data/packs/seq4_dr/moor_relikt.json';
const ZIEL = 'src/i18n/en/relikt_namen.json';
export const reliktWoerterbuch = () => reliktNamen(JSON.parse(fs.readFileSync(QUELLE, 'utf8')).namensteile);

if (import.meta.url === `file://${process.argv[1]}`) {
  const d = reliktWoerterbuch();
  fs.writeFileSync(ZIEL, `${JSON.stringify(d, null, 1)}\n`);
  console.log(`${ZIEL}: ${Object.keys(d).length} Namen`);
}
