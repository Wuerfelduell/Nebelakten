/**
 * Paket PZ (Astra, PR #525): Möbel für Innenräume, die nach der Logikprüfung vom 24.12. ohne neue Grafik unlogisch blieben.
 * Bilder: public/sprites/props/pz_*.png, Maße aus manifest-pz.json (Ursprung unten mittig). Läuft nach allen Kulissen, vor applyWandObjekte.
 * - Schlafen in Taverne und Prellbock: statt Bett im Schankraum eine Treppe zu den Zimmern (Interaktion bleibt gleich).
 * - Theater: Bühnenpodest mit Vorhängen, Bänke im Foyer. Morrow: Schreibpult statt Badewanne im Arbeitszimmer.
 * - Namensgilde: Pult, Namensbuch, Bänke. Dunscar: andere Öfen, Tische, Betten statt überall Speisewagen-Möbel.
 * - Stellwerk: eigene Möbel statt Prüfhaus-Leihgaben. Villa: Arbeitszimmer. Sortierhalle: flaches Wandfenster.
 * - Kutschenhalle: eine Kutsche. Buchbinderei: Werkstattboden (Thema cw_werkstatt, assets.js).
 */
import { freiePlaetze } from './dsbhKulissen.js';
import { erreichbarMit } from './briarholtKulisse.js';

export const PZ_SPRITES = {
  pz_treppe_zimmer_kg: [32, 48], pz_treppe_zimmer_ds: [32, 48],
  pz_buehne_links: [32, 40], pz_buehne_mitte: [32, 40], pz_buehne_rechts: [32, 40], pz_vorhang_links: [32, 56], pz_vorhang_rechts: [32, 56], pz_theaterbank: [48, 24],
  pz_schreibpult_morrow: [32, 32], pz_gilde_pult: [32, 32], pz_namensregister: [32, 48], pz_gilde_bank: [48, 24],
  pz_ds_kanonenofen: [24, 32], pz_ds_kachelofen: [32, 40], pz_ds_kantinentisch: [48, 32], pz_ds_rundtisch: [32, 32], pz_ds_stuhl: [16, 24],
  pz_ds_etagenbett: [32, 40], pz_ds_spind: [24, 40], pz_ds_werkzeugregal: [32, 40], pz_ds_waschtisch: [24, 32], pz_ds_wanduhr_stempel: [16, 32],
  pz_stellwerk_gleistafel: [48, 32], pz_stellwerk_streckenbuch: [24, 32], pz_stellwerk_signallaterne: [16, 32],
  pz_cw_direktorentisch: [48, 32], pz_cw_buecherwand: [32, 48], pz_cw_ohrensessel: [24, 32], pz_cw_sichtfenster_flach: [32, 16],
  pz_bh_kutsche: [64, 48], pz_bh_kutsche_plane: [64, 40],
};

/** Stehendes Möbel: Fuß unten an der Kachel, gerade Breite eine halbe Kachel nach rechts, damit es auf zwei Kacheln steht. */
function stueck(sprite, x, y, { fest, frame, dx } = {}) {
  const w = PZ_SPRITES[sprite][0];
  const d = { sprite, tile: [x, y], offset: [dx ?? ((w / 16) % 2 === 0 ? 8 : 0), 8], origin: [0.5, 1], alpha: 1, ysort: true, kulisse: 'pz' };
  if (frame) d.frame = frame;
  if (fest) d.solid = [fest[0], fest[1], 0, -(fest[2] ?? 4)];
  return d;
}

/** Ersetzt die Deko `alt` (Sprite, optional an Kachel x,y) durch `neu`; gibt zurück, ob etwas ersetzt wurde. */
function ersetze(m, alt, at, neu) {
  const i = (m.decor ?? []).findIndex((d) => d.sprite === alt && (!at || (d.tile[0] === at[0] && d.tile[1] === at[1])));
  if (i < 0) return false;
  m.decor.splice(i, 1, neu);
  return true;
}

const PLAN = {
  // K1 Kettlegate
  tavern(m) {
    const bett = m.interactables?.find((i) => i.id === 'room');
    if (!bett) return;
    delete bett.sprite; // das Feldbett im Schankraum: die Treppe führt nach oben zu den Zimmern
    m.decor.push(stueck('pz_treppe_zimmer_kg', bett.tile[0], bett.tile[1], { fest: [28, 10, 5] }));
  },
  theater(m) {
    // Podest vorne an der Bühne (Reihen 4–6), flach unter den Figuren, damit Diva und Souffleur darauf stehen
    for (let x = 6; x <= 28; x += 2) {
      const sprite = x === 6 ? 'pz_buehne_links' : x === 28 ? 'pz_buehne_rechts' : 'pz_buehne_mitte';
      m.decor.push({ sprite, tile: [x, 6], offset: [8, 8], origin: [0.5, 1], alpha: 1, depth: 45, kulisse: 'pz' });
    }
    m.decor.push(stueck('pz_vorhang_links', 5, 6, { dx: 0, fest: [14, 8] }), stueck('pz_vorhang_rechts', 30, 6, { dx: 0, fest: [14, 8] }));
    m.decor.push(stueck('pz_theaterbank', 13, 16, { fest: [44, 8] }), stueck('pz_theaterbank', 23, 16, { fest: [44, 8], frame: 1 }));
  },
  haus_morrow(m) { ersetze(m, 'd_wohnung_bathtub', null, stueck('pz_schreibpult_morrow', 17, 9, { fest: [28, 10] })); },
  // K2 Wexmoor
  treffen_namensgilde(m) {
    m.decor.push(stueck('pz_namensregister', 8, 3, { fest: [12, 8] }), stueck('pz_gilde_pult', 15, 6, { fest: [26, 10] }),
      stueck('pz_gilde_bank', 7, 8, { dx: 0, fest: [44, 8] }), stueck('pz_gilde_bank', 13, 8, { dx: 0, fest: [44, 8] }));
  },
  // K3 Dunscar: der Speisewagen behält seine Möbel, die anderen Räume bekommen eigene
  ds_gasthaus(m) {
    // Holztreppe wie im Ertrunkenen Mond: die helle Kalktreppe (pz_treppe_zimmer_ds) leuchtete im dunklen Schankraum wie ein Fremdkörper
    ersetze(m, 'dspi_speisewagen_bunk', [20, 6], stueck('pz_treppe_zimmer_kg', 21, 6, { fest: [28, 10, 5] }));
    if (ersetze(m, 'dspi_speisewagen_table_soup_bowl', [11, 11], stueck('pz_ds_rundtisch', 11, 11, { dx: 0, fest: [26, 10] }))) m.decor.push(stueck('pz_ds_stuhl', 11, 12, { frame: 1 }));
  },
  ds_teesaal(m) {
    ersetze(m, 'dspi_speisewagen_stove', [20, 8], stueck('pz_ds_kanonenofen', 20, 8, { dx: 0, fest: [20, 8] }));
    if (ersetze(m, 'dspi_speisewagen_table_soup_bowl', [16, 12], stueck('pz_ds_kantinentisch', 16, 12, { dx: 0, fest: [44, 10] }))) {
      m.decor.push(stueck('pz_ds_stuhl', 15, 11), stueck('pz_ds_stuhl', 17, 11));
    }
  },
  // Nachtzug: das Etagenbett ist kleiner als die Schlafwagen-Betten daneben, die bleiben einheitlich
  treffen_kalkofen(m) { ersetze(m, 'dspi_speisewagen_stove', [21, 3], stueck('pz_ds_kachelofen', 21, 3, { dx: 0, fest: [28, 10] })); },
  treffen_stellwerk(m) {
    ersetze(m, 'dspi_pruefhaus_wax_cylinder_shelving', [9, 3], stueck('pz_stellwerk_gleistafel', 9, 3, { dx: 0, fest: [44, 8] }));
    ersetze(m, 'o_kreide_props_telescope', [21, 4], stueck('pz_stellwerk_streckenbuch', 21, 4, { dx: 0, fest: [20, 8] }));
    ersetze(m, 'dspi_pruefhaus_acoustic_horn', [22, 9], stueck('pz_stellwerk_signallaterne', 22, 9, { dx: 0, fest: [12, 6] }));
    ersetze(m, 'dspi_pruefhaus_brass_measuring_instrument', [2, 9], stueck('pz_ds_werkzeugregal', 2, 9, { fest: [28, 8] }));
  },
  // K4 Calderwick
  cw_villa(m) {
    ersetze(m, 'cwp_witwenterrasse_picknicktisch', [14, 12], stueck('pz_cw_direktorentisch', 14, 12, { dx: 0, fest: [44, 10] }));
    ersetze(m, 'cwp_buchbinderei_bett', [8, 12], stueck('pz_cw_ohrensessel', 8, 12, { dx: 0, fest: [20, 8] }));
    // Der Aktenturm steht auf dem Requisiten-Block (Y) der Klötze: nur das Bild tauschen, Block und Lage bleiben
    const turm = m.decor.find((d) => d.sprite === 'cwk_aktenturm');
    if (turm) turm.sprite = 'pz_cw_buecherwand';
  },
  cw_sortierhalle(m) {
    // Das hohe Sichtfenster stand frei im Raum; das flache hängt in der einreihigen Rückwand
    const i = m.decor.findIndex((d) => d.sprite === 'cwp_roehrenhof_sichtfenster');
    if (i >= 0) m.decor.splice(i, 1, { sprite: 'pz_cw_sichtfenster_flach', tile: [8, 0], offset: [8, 8], origin: [0.5, 1], alpha: 1, depth: 52, kulisse: 'pz' });
  },
  // K5 Briarholt
  bh_kutschenhalle(m) {
    m.decor = m.decor.filter((d) => !(d.sprite === 'bhk_gepaeckstapel' && d.tile[0] === 15 && d.tile[1] === 6));
    m.decor.push(stueck('pz_bh_kutsche', 12, 7, { fest: [60, 14, 6] }));
  },
};

/** Dunscarer Räume, die nur Platz brauchen: zusätzliche Stücke auf freien Flächen, fest nur, wenn alles erreichbar bleibt. */
const DAZU = [
  ['ds_lohnbuero', ['pz_ds_wanduhr_stempel', 'pz_ds_spind']],
  ['ds_apotheke', ['pz_ds_waschtisch']],
];

export function applyPzMoebel(content) {
  for (const [id, plan] of Object.entries(PLAN)) {
    const m = content.maps?.[id];
    if (!m?.rows) continue;
    m.decor ??= [];
    plan(m);
  }
  // Warme Zwillingskarte der Kutschenhalle bekommt dieselbe Kutsche
  if (content.maps?.bh_kutschenhalle__warm?.rows) PLAN.bh_kutschenhalle(content.maps.bh_kutschenhalle__warm);
  for (const [id, sprites] of DAZU) {
    const m = content.maps?.[id];
    if (!m?.rows || !sprites.length) continue;
    m.decor ??= [];
    const W = m.rows[0].length;
    const H = m.rows.length;
    const boden = (x, y) => '.swgc,'.includes(m.rows[y]?.[x] ?? 'I');
    const fest = new Set(m.decor.filter((d) => d.solid).map((d) => d.tile[0] + ',' + d.tile[1]));
    const plaetze = freiePlaetze(m, sprites.length, 6, id.length + 31);
    sprites.forEach((sprite, k) => {
      const p = plaetze[k];
      if (!p) return;
      const neu = p[0] + ',' + p[1];
      const d = stueck(sprite, p[0], p[1], { dx: 0 });
      if (erreichbarMit(m, { W, H, boden, fest, neu: [neu] })) {
        d.solid = [Math.min(PZ_SPRITES[sprite][0] - 4, 28), 8, 0, -4];
        fest.add(neu);
      }
      m.decor.push(d);
    });
  }
}
