// Seb 16.12.: Kulissen-Logik – Wandobjekte gehören an die Wand, nicht auf den Boden.
// Im Speisewagen standen Zugfenster und Gepäcknetz auf der ersten Bodenreihe, weil die Rückwand nur eine Kachel hoch war.
// Dasselbe Muster in vielen Innenräumen: Bilder, Spiegel, Aushänge, Wanduhren und Banner standen vor der Wand auf dem Boden.
//
// 1. Dunscarer Innenräume (24 × 14, Rückwand eine Reihe): Reihe 1 wird Wand wie in Kettlegate (Kappe + Wandfläche).
//    Wandobjekte auf Reihe 1 hängen dann an der Wand, Möbel von Reihe 1 rücken eine Reihe vor.
// 2. Überall: ein Wandobjekt auf der ersten Bodenreihe unter einer zweireihigen Wand wird eine Kachel höher gehängt
//    (Fuß auf der Wandunterkante) und blockiert keinen Boden mehr.
// Läuft ganz zuletzt in buildContent, nach allen Kulissen.

/** Sprites, die an einer Wand hängen, mit Bildhöhe und erster sichtbarer Pixelreihe (gemessen 16.12. im Spiel).
 *  Ein Stück wird nur so weit gehoben, dass sein Bild nicht über die Wandfläche hinaus in die Decke ragt. */
export const WAND_SPRITES = new Map(Object.entries({
  i2_zugvorhang: [32, 10], i2_speisewagen_gepaecknetz: [32, 4], i2_lampenfliegen: [32, 13], i2_lohnbuero_tafel: [32, 1], i2_lohnbuero_aushang: [32, 1],
  i2_pendeluhr: [32, 2], d_wohnung_family_photo: [16, 2], b_revier_uhr: [16, 0], b_revier_steckbriefe: [16, 0], d_uhrturm_props_notice: [16, 1],
  s_lichtlose_props_carving: [32, 1], ar_wandbriefkasten: [32, 1], i_orte_mourning_portrait: [32, 8], r_innen_props_spiegel: [32, 8],
  i_schleier_mirror: [32, 1], i_schleier_cracked_mirror_1: [32, 1], i_schleier_cracked_mirror_2: [32, 1], s_salz_props_banner: [32, 1],
  i2_speisewagen_zugtuer: [32, 1], noticeboard: [32, 1], mirror: [32, 0], r_innen_props_stadtplan: [32, 2], r_vergessmoor_props_namenstafel_0: [16, 6], r_vergessmoor_props_namenstafel_1: [16, 6],
  bhp_stillenhaeuser_kinderzeichnung: [32, 6],
}));

/** Dunscarer Innenräume mit einreihiger Rückwand (Vorlage `raum` in dunscarAusbau.js). */
export const DUNSCAR_INNEN = ['ds_speisewagen', 'ds_nachtzug_wagen', 'ds_lohnbuero', 'ds_pruefhaus', 'ds_teesaal', 'ds_gasthaus', 'ds_apotheke', 'ns_speisewagen'];

/** Wandzeichen: I Innenwand, | Zirkelräume, # Hauswand der Außenkarten. */
const istWand = (rows, x, y) => 'I|#'.includes(rows[y]?.[x] ?? '.');

function rueckwandZweireihig(m) {
  if (!m?.rows || m.rows.length < 6 || !m.rows[0].split('').every((c) => c === 'I')) return;
  if (m.rows[1].slice(1, -1).includes('I')) return; // schon Wand oder Einbauten in Reihe 1
  const belegt = [...(m.interactables ?? []), ...(m.npcs ?? [])].some((o) => o.tile?.[1] === 1)
    || Object.values(m.spawns ?? {}).some((t) => t?.[1] === 1);
  if (belegt) return;
  m.rows = [m.rows[0], 'I'.repeat(m.rows[1].length), ...m.rows.slice(2)];
  for (const d of m.decor ?? []) {
    if (d.tile?.[1] !== 1 || WAND_SPRITES.has(d.sprite)) continue;
    d.tile = [d.tile[0], 2];
  }
  for (const l of m.lights ?? []) if (l.tile?.[1] === 1) l.tile = [l.tile[0], 2];
}

/** Einzelne Wandobjekte mitten im Raum: an die nächste freie Wand. [Karte, Sprite, altes Feld, neues Feld] */
const UMZUG = [
  ['buero', 'b_revier_uhr', [9, 6], [12, 2]], // Wanduhr lag mitten im Büro auf dem Boden
  ['revier', 'b_revier_steckbriefe', [26, 12], [20, 2]], // Heimkehr-Steckbriefe lagen mitten im Revier auf dem Boden
  ['nordtor', 'b_revier_steckbriefe', [33, 10], [34, 3]], // … und mitten auf der Straße am Nordtor: jetzt an der Hauswand
  ['treffen_schichtbund', 'i2_pendeluhr', [22, 4], [14, 2]], // Pendeluhr stand frei im Zirkelraum
  ['wx_wachhaus', 'r_innen_props_stadtplan', [15, 3], [16, 2]], // Stadtplan eine Reihe vor der Wand; direkt darüber stünde er vor dem Zellengitter
  ['bh_stillenhaeuser', 'bhp_stillenhaeuser_kinderzeichnung', [36, 4], [29, 9]], // Kinderzeichnung stand mitten auf der Straße: an die Hausfront
  ['bh_stillenhaeuser__warm', 'bhp_stillenhaeuser_kinderzeichnung', [36, 4], [29, 9]],
];

/** Hängt Wandobjekte an die Wand; gibt die Liste der umgehängten Stücke zurück (für Tests). */
export function applyWandObjekte(content) {
  for (const id of DUNSCAR_INNEN) rueckwandZweireihig(content.maps[id]);
  for (const [id, sprite, alt, neu] of UMZUG) {
    const d = content.maps[id]?.decor?.find((o) => o.sprite === sprite && o.tile[0] === alt[0] && o.tile[1] === alt[1]);
    if (d) d.tile = [...neu];
  }
  const gehaengt = [];
  for (const [id, m] of Object.entries(content.maps)) {
    if (!m.rows) continue;
    const belegt = new Set([...(m.decor ?? []), ...(m.interactables ?? []), ...(m.npcs ?? [])].filter((o) => o.tile).map((o) => o.tile.join(',')));
    for (const d of m.decor ?? []) {
      if (!WAND_SPRITES.has(d.sprite) || d.wand) continue;
      let [x, y] = d.tile;
      // eine Bodenreihe vor der Wand (z. B. Stadtpläne im Wexmoorer Wachhaus): an die Wand rücken, wenn das Feld frei ist
      if (!istWand(m.rows, x, y) && !istWand(m.rows, x, y - 1) && istWand(m.rows, x, y - 2) && istWand(m.rows, x, y - 3) && !belegt.has(`${x},${y - 1}`)) {
        belegt.delete(`${x},${y}`);
        d.tile = [x, --y];
        belegt.add(`${x},${y}`);
        d.wand = true;
        gehaengt.push(`${id}:${d.sprite}`);
      }
      // auch unter einreihigen Trennwänden (Wanduhr im Revier, Aushang im Uhrturm): deren Reihe ist selbst die Wandfläche
      if (istWand(m.rows, x, y) || !istWand(m.rows, x, y - 1)) continue;
      if (d.origin?.[1] !== 1) {
        // kleine Stücke ohne Fußpunkt (mittig auf ihrem Feld) unter einer einreihigen Wand: ganz auf die Wandfläche
        if (!d.origin && WAND_SPRITES.get(d.sprite)[0] === 16 && !istWand(m.rows, x, y - 2) && !(d.offset?.[1] < 0)) {
          d.offset = [d.offset?.[0] ?? 0, (d.offset?.[1] ?? 0) - 16];
          delete d.solid;
          if (!d.wand) gehaengt.push(`${id}:${d.sprite}`);
          d.wand = true;
        }
        continue;
      }
      const [ox, oy] = d.offset ?? [0, 0];
      const [hoehe, oben] = WAND_SPRITES.get(d.sprite);
      // Fuß auf der Unterkante der Wandfläche (Reihe y−1); das Bild darf oben nicht über deren Oberkante hinaus.
      const fuss = y * 16 + 8 + oy;
      const bildOben = fuss - hoehe + oben;
      const hub = Math.min(fuss - y * 16, bildOben - (y - 1) * 16);
      if (hub < 4) continue; // hohe Stücke füllen die Wandfläche schon und bleiben stehen
      d.offset = [ox, oy - hub];
      if (hub >= 8) delete d.solid;
      if (!d.wand) gehaengt.push(`${id}:${d.sprite}`);
      d.wand = true;
    }
  }
  return gehaengt;
}
