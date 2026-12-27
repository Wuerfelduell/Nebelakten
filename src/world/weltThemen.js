// Kachel-Themen der Karten: welches Tile an welcher Stelle liegt (tileIndexFor).
import { mitUebergang } from './kachelUebergaenge.js';
import { weichPlan } from './weicheKanten.js';
import { hash2, TILE_INDEX, TILE_KEYS, SOLID_KEYS } from './textures.js';
import { THEME_TILE_LIST, themeKeys, BH_THEME_KEYS, CW_THEME_KEYS, VM_THEME_KEYS, VM_FLUT, facadeKeys } from './assets.js';

/** Wählt deterministisch eine Variante aus einer Liste von Tile-Keys. */
const pickKey = (keys, x, y, seed) => keys[Math.floor(hash2(x, y, seed) * keys.length)];

/**
 * Paket-C-Themen nach gleichem Muster: Boden, Wandkrone (Wand darunter), Wandfront.
 * `extra(ch, at, x, y)` deutet weitere Zeichen um.
 */
function roomTheme(theme, { floorChars = '.ws', extra = null, floorMix = null } = {}) {
  const floor = themeKeys(theme, 'floor');
  return (ch, at, v, x, y) => {
    const special = extra?.(ch, at, x, y);
    if (special) return special;
    if (floorChars.includes(ch)) return floorMix?.(x, y) ?? pickKey(floor, x, y, 0);
    if (ch === 'I' || ch === '#') {
      const below = at(0, 1);
      const top = below === undefined || below === 'I' || below === '#' || below === 'E';
      return pickKey(themeKeys(theme, top ? 'wallTop' : 'wallFace'), x, y, 2);
    }
    return null;
  };
}

/** Codex GC: Revier-Möbel nach Nachbarn. Enden 0/5 links, 3/7 rechts, Mitte 1/2/6, einzeln 4. */
function gcMoebel(art, at, ch, x, y) {
  const links = at(-1, 0) === ch;
  const rechts = at(1, 0) === ch;
  const z = !links && !rechts ? 4 : !links ? [0, 5][Math.floor(hash2(x, y, 71) * 2)] : !rechts ? [3, 7][Math.floor(hash2(x, y, 72) * 2)] : [1, 2, 6][Math.floor(hash2(x, y, 73) * 3)];
  return `gc_${art}_${z}`;
}

/** Länge der waagrechten Reihe gleicher Zeichen, in der (x, y) liegt. */
const runOf = (at, ch) => {
  let l = 0;
  while (at(-l - 1, 0) === ch) l += 1;
  let r = 0;
  while (at(r + 1, 0) === ch) r += 1;
  return { l, r, len: l + r + 1 };
};

/**
 * Paket R (Wexmoor): Stege auf Pfählen über schwarzem Wasser. `ground` liefert den Belag für
 * Straße ('.') und Gehweg (','), Wasser bekommt an Stegen eine Kante mit Pfählen, der Kai eine Steinkante.
 */
function cBahnhof(theme, ch, at, v, x, y) {
  const k = (g, seed) => pickKey(themeKeys(theme, g), x, y, seed);
  const water = (c) => '~Q='.includes(c ?? '~');
  if (ch === 'P' && !water(at(0, 1)) && !water(at(0, -1))) return k('rails', 7);
  if (ch === '.' && at(0, 1) === 'P') return k('edge', 8);
  // Seb 2026-11-27: Wexmoor-Güterbahnhof ruhiger – die Bodenkacheln des Blatts zeigen Bänke, Kisten und Fassadenreste und wirkten wie Müll; ruhiges Pflaster statt dessen
  // Seb 22.12.: Laternen stehen auf demselben Pflaster wie ihre Umgebung (vorher ein Plankenfeld unter jeder Laterne).
  if ((ch === '.' || ch === ',' || ch === 'L') && theme === 'c_bahnhof_wx') return pickKey(themeKeys('r_wexmoor', 'path'), x, y, 9);
  if (ch === '.' || ch === ',') return k('floor', 9);
  return THEMES.r_wexmoor(ch, at, v, x, y);
}

/**
 * Steg über Wasser: Geländer an den Längsseiten, Planken in Laufrichtung. Läuft der Steg nach Norden/Süden
 * (Nachbar oben/unten ist Steg oder Planke), bekommt die linke/rechte Spalte das Geländer, sonst die obere/untere Reihe.
 */
function steg(at, self = '=') {
  const teil = (c) => c === '=' || c === self;
  const ns = '=P'.includes(at(0, -1) ?? '') || '=P'.includes(at(0, 1) ?? '');
  if (ns) {
    const [l, m, r] = themeKeys('wx_steg_ns', 'bridge');
    const links = !teil(at(-1, 0)); const rechts = !teil(at(1, 0));
    return links ? l : rechts ? r : m;
  }
  const [o, m, u] = themeKeys('wx_steg_ew', 'bridge');
  const oben = !teil(at(0, -1)); const unten = !teil(at(0, 1));
  return oben ? o : unten ? u : m;
}

function rWexmoor(ground) {
  const deck = 'P.,L=CV';
  return (ch, at, v, x, y) => {
    const k = (g, seed = 0, theme = 'r_wexmoor') => pickKey(themeKeys(theme, g), x, y, seed);
    switch (ch) {
      // Laternen übernehmen den Boden der Nachbarn (Straße statt Planken, wenn sie auf der Straße stehen).
      case 'L': return ground(at(-1, 0) === '.' || at(1, 0) === '.' ? '.' : ch, k, x, y);
      case '.': case ',': return ground(ch, k, x, y);
      case 'P': {
        // Brückenkopf: Planken direkt am Steg gehören zur Brücke (gleiches Geländer statt Bodenplanken).
        if (at(0, 1) === '=' || at(0, -1) === '=' || at(1, 0) === '=' || at(-1, 0) === '=') {
          const nsKopf = at(0, 1) === '=' || at(0, -1) === '=';
          if (nsKopf) return steg(at, 'P');
        }
        const run = at(-1, 0) === 'P' || at(1, 0) === 'P';
        return run ? k('floor', 1) : k('wood', 1);
      }
      case 'p': return k('floor', 3, 'r_torf');
      case '=': return steg(at);
      case 'Q': return k(at(0, 1) === '~' ? 'quayS' : at(0, -1) === '~' ? 'quayN' : at(-1, 0) === '~' ? 'quayW' : 'quayE', 4);
      case '~': {
        const near = (dx, dy) => deck.includes(at(dx, dy) ?? '~');
        if (near(0, -1)) return k('edgeN', 5);
        if (near(0, 1)) return k('edgeS', 5);
        if (near(-1, 0)) return k('edgeW', 5);
        if (near(1, 0)) return k('edgeE', 5);
        return hash2(x, y, 61) > 0.94 ? k('reeds', 6) : k('water', 6);
      }
      default: return null;
    }
  };
}

/** Kartenthemen: ersetzen einzelne Zeichen durch eigene Tiles (Map-Feld "tiles"). */
/** Theke, Regale und Fässer aus der Taverne (für Innenräume mit eigenem Boden und eigenen Wänden). */
function tavernExtra(ch, at, x, y) {
  if (ch === 'T') {
    const { l, r, len } = runOf(at, 'T');
    if (len < 3) return themeKeys('tavern', 'tableBase')[0]; // kleine Tische: Deko obendrauf
    const [left, mid, right] = themeKeys('tavern', 'bar');
    return l === 0 ? left : r === 0 ? right : mid;
  }
  if (ch === 'B') return pickKey(themeKeys('tavern', 'shelf'), x, y, 7);
  if (ch === 'V') return themeKeys('tavern', 'barrel')[0];
  return null;
}

/**
 * Paket AV (Dunscar): Boden mit seltenen Varianten, Wände mit Front über dem Boden, Kante darüber,
 * das Innere dunkel. `walls` kann die Wände aus einem anderen Blatt nehmen (Bahn nutzt die Kalksteinhäuser).
 */
function dsTheme(theme, { floorChars = '.sgw', walls = theme, mix = [], accent = null, cap = false, accentNurAussen = false } = {}) {
  return (ch, at, v, x, y) => {
    const k = (t, g, seed = 0) => pickKey(themeKeys(t, g), x, y, seed);
    if (floorChars.includes(ch)) {
      const r = hash2(x, y, 81);
      let acc = 0;
      for (const [g, p] of mix) if (r > 1 - (acc += p)) return k(theme, g, 2);
      return k(theme, 'floor');
    }
    if (ch === 'Y' && themeKeys(theme, 'kulisse').length) return themeKeys(theme, 'kulisse')[0]; // Calderwick: fester Boden unter Requisiten
    if (ch !== 'I') return null;
    const wall = (c) => c === undefined || c === 'I';
    // Innenräume: Fenster nur in der Außenwand (oberste Reihe), nie in Trennwänden mitten im Raum
    if (!wall(at(0, 1))) return accent && (!accentNurAussen || y <= 1) && hash2(x, y, 82) > 0.8 ? k(walls, accent, 3) : k(walls, 'wallFace', 3);
    if (!wall(at(0, 2))) return k(walls, 'wallTop', 4);
    // CE1 (Calderwick): die oberste Reihe freistehender Häuserblöcke bekommt ebenfalls ein Dach statt Schwarz
    if (cap && !wall(at(0, -1))) return k(walls, 'wallTop', 5);
    return null;
  };
}

/**
 * Kapitel 7 (Varrowmouth, CV): Planken und Pflaster mit Abnutzung, Schlick, Stege, Wasser als Ecken-Wang
 * (eine Ecke ist Wasser, wenn alle vier Zellen daran Wasser oder Steg sind), Mauern mit Fenstern und Türen, Dächer darüber.
 * Y/Z (Kulissen-Runde 1): feste Felder mit Boden- bzw. Schlick-Optik, auf denen Requisiten stehen (varrowmouthKulisse.js).
 */
function vmTheme(theme) {
  return (ch, at, v, x, y) => {
    const k = (g, seed = 0) => pickKey(themeKeys(theme, g), x, y, seed);
    if (ch === '.') return hash2(x, y, 91) > 0.88 ? k('wear', 1) : k('floor');
    if (ch === 'Y') return k('kulisse');
    if (ch === 'Z') return themeKeys(theme, 'kulisseSchlick')[0];
    if (ch === ',') { // ruhiger Schlick: meist die glatte Zelle, selten Steine, Reste oder eine Pfütze
      const mud = themeKeys(theme, 'mud');
      const r = hash2(x, y, 92);
      return mud[r > 0.97 ? 1 : r > 0.93 ? 5 : r > 0.89 ? 4 : 0];
    }
    if (ch === '=') {
      const quer = at(-1, 0) === '=' || at(1, 0) === '=';
      const laengs = at(0, -1) === '=' || at(0, 1) === '=';
      return themeKeys(theme, 'bridge')[laengs && !quer ? 1 : 0];
    }
    if (ch === '~') {
      const nass = (dx, dy) => { const c = at(dx, dy); return c === undefined || c === '~' || c === '=' || c === 'I' || c === 'Y' || c === 'Z'; };
      let m = 0;
      if (nass(-1, 0) && nass(0, -1) && nass(-1, -1)) m |= 1;
      if (nass(1, 0) && nass(0, -1) && nass(1, -1)) m |= 2;
      if (nass(1, 0) && nass(0, 1) && nass(1, 1)) m |= 4;
      if (nass(-1, 0) && nass(0, 1) && nass(-1, 1)) m |= 8;
      return themeKeys(theme, 'water')[m || 15];
    }
    if (ch !== 'I') return null;
    const unten = at(0, 1);
    if (unten !== undefined && unten !== 'I') return hash2(x, y, 94) > 0.9 ? k('door', 4) : k('wallFace', 3);
    return k('wallTop', 5);
  };
}

const THEMES = {
  ds_stadt: dsTheme('ds_stadt', { mix: [['debris', 0.03]], accent: 'window' }), // ruhiger Boden: keine hellen Kalkkacheln mehr im Raster (Kulisse streut sie vereinzelt)
  ds_bahn: dsTheme('ds_bahn', { walls: 'ds_stadt', mix: [['debris', 0.03]] }),
  ds_bruch: dsTheme('ds_bruch', { mix: [['debris', 0.05], ['wet', 0.03]] }),
  ds_schlucht: dsTheme('ds_schlucht', { mix: [['debris', 0.025]], accent: 'grooves' }),
  ds_innen: dsTheme('ds_innen'), // ohne helle Flecken (Seb 16.12.: wirkten wie aufgeklebte Quadrate)
  ds_teesaal: dsTheme('ds_teesaal', { mix: [['carpet', 0.3]] }),
  ds_zug: dsTheme('ds_zug', { accent: 'window' }),
  // Seb 22.12.: im Speisewagen sind die Fenster Requisiten (Vorhänge); die zufälligen kleinen Fensterkacheln daneben wirkten wie alte Reste.
  ds_zug_speisewagen: dsTheme('ds_zug'),
  // Paket CI (Briarholt): wie Dunscar, je kalt und warm dasselbe Zellenraster; seltene Bodenvarianten je Thema
  ...Object.fromEntries(BH_THEME_KEYS.map((t) => [t, dsTheme(t, {
    mix: { bh_promenade: [['stain', 0.04], ['wet', 0.05]], bh_kessel: [['wet', 0.06]], bh_glas: [['debris', 0.06]], bh_stille: [['wear', 0.05]], bh_klinik: [['wear', 0.06]],
      bh_labor: [['wear', 0.05]], bh_mutterhaus: [['wear', 0.05]], bh_wurzel: [['debris', 0.06], ['wet', 0.04]] }[t.replace(/_(kalt|warm)$/, '')],
    accent: 'window',
    accentNurAussen: /innen|labor|mutterhaus/.test(t),
  })])),
  // Paket CE1 (Calderwick): Terrassenpflaster mit Gully und trockenem Beet, Druckerei mit verstreuten Lettern, Amt, Blechgang, Teppich, Küche, Nullfundament
  // Seb 16.12. Kulissen-Logik: im Archivsaal keine gestreuten Kantenkacheln mehr (wirkten wie Wandstummel im Boden), Küchenboden einheitlich statt Flickenmuster (assets.js)
  ...Object.fromEntries(CW_THEME_KEYS.map((t) => [t, dsTheme(t, {
    mix: { cw_terrasse: [['wet', 0.006], ['debris', 0.01]], cw_gleis: [], cw_druckerei: [['debris', 0.08]], cw_werkstatt: [['debris', 0.04]], cw_amt: [['wear', 0.05]], cw_sortierhalle: [['debris', 0.08], ['wear', 0.03]],
      cw_archivsaal: [], cw_kueche: [], cw_fundament: [['debris', 0.1]] }[t],
    accent: 'window',
    cap: true,
  })])),
  // Kapitel 7 (CV): Varrowmouth
  ...Object.fromEntries(VM_THEME_KEYS.flatMap((t) => [[t, vmTheme(t)], [VM_FLUT(t), vmTheme(VM_FLUT(t))]])),
  warehouse: roomTheme('warehouse', {
    floorMix: (x, y) => (hash2(x, y, 31) > 0.95 ? themeKeys('warehouse', 'debris')[0] : pickKey(themeKeys('warehouse', 'floor'), x, y, 0)),
  }),
  tavern: roomTheme('tavern', { extra: tavernExtra }),
  // Bisher ungenutzte Innenraum-Tilesets: Boden und Wände eigen, Theke/Regale/Fässer wie in der Taverne
  d_wohnung: roomTheme('d_wohnung', { extra: tavernExtra }),
  b_interieur: roomTheme('b_interieur', { extra: tavernExtra }),
  b_keller: roomTheme('b_keller', { extra: tavernExtra }),
  b_auktion: roomTheme('b_auktion', { extra: tavernExtra }),
  b_sanatorium: roomTheme('b_sanatorium', { extra: tavernExtra }),
  altmarkt: roomTheme('altmarkt', {
    floorChars: '.',
    extra: (ch) => (ch === 'T' ? themeKeys('altmarkt', 'stallBase')[0] : null), // Stände kommen als Deko
  }),
  theater: roomTheme('theater', { extra: (ch, at, x, y) => (ch === 'T' ? pickKey(themeKeys('theater', 'seat'), x, y, 3) : null) }),
  uhrturm: roomTheme('uhrturm'),
  schlachthof: roomTheme('schlachthof', {
    floorChars: '.s',
    extra: (ch, at, x, y) => (ch === 'w' ? pickKey(themeKeys('schlachthof', 'wood'), x, y, 4) : null),
    floorMix: (x, y) => pickKey(themeKeys('schlachthof', 'floor'), x, y, 0), // Seb 27.12. (Optik M15): keine hellblauen Nassflecken
  }),
  gaskanaele: roomTheme('gaskanaele', { extra: (ch) => (ch === '~' ? themeKeys('gaskanaele', 'water')[0] : null) }),
  sternwarte: roomTheme('sternwarte'),
  // Paket G: Gefahrengebiete
  g_marsch(ch, at, v, x, y) {
    const k = (g, seed = 0) => pickKey(themeKeys('g_marsch', g), x, y, seed);
    const land = (c) => c !== undefined && c !== '~';
    switch (ch) {
      case 'g': return k('floor');
      case 'p': return k('mud', 1);
      case 'P': return k('wood', 2);
      case '~':
        if (land(at(0, -1))) return k('shoreN', 3);
        if (land(at(0, 1))) return k('shoreS', 3);
        return k('water', 4); // Seb 27.12. (Optik M16): keine dunklen Gaskästchen im Wasser
      case 'r': return k('rocks', 5);
      case 'Y': return k('reeds', 6);
      case 'G': return k('rocks', 7);
      default: return null;
    }
  },
  g_katakomben(ch, at, v, x, y) {
    const k = (g, seed = 0) => pickKey(themeKeys('g_katakomben', g), x, y, seed);
    switch (ch) {
      case 's': return hash2(x, y, 42) > 0.9 ? k('moss', 1) : k('floor');
      case 'I': {
        const below = at(0, 1);
        if (below === undefined || 'IK'.includes(below)) {
          // nur die Kante über einer Wandfront bekommt die Steinplatte, das Innere bleibt dunkel
          const below2 = at(0, 2);
          return below2 !== undefined && !'IK'.includes(below2) ? k('wallTop', 2) : null;
        }
        const r = hash2(x, y, 43);
        return r > 0.93 ? k('candle', 3) : r > 0.8 ? k('niche', 3) : k('wallFace', 3);
      }
      case 'G': return k('grave', 4);
      case 'K': return k('pillar', 5);
      case 'B': return k('bones', 6);
      case 'r': return k('rubble', 7);
      default: return null;
    }
  },
  // Paket J (Fall 5): Gießerei, Haus Vey und Resonanzkammer
  j_giesserei(ch, at, v, x, y) {
    const k = (g, seed = 0) => pickKey(themeKeys('j_giesserei', g), x, y, seed);
    switch (ch) {
      // Seb 27.12. (Optik M14): keine verstreuten Sand-/Schlackeflecken und kein hartes Sandrechteck als Gießgrube mehr
      case 's': return k('floor');
      case 'I': {
        const below = at(0, 1);
        if (below === undefined || 'IE'.includes(below)) return k('wallTop', 2);
        return hash2(x, y, 52) > 0.9 ? k('window', 3) : k('wallFace', 3);
      }
      case 'C': return runOf(at, 'C').len >= 6 ? k('floor') : k('crate', 4); // breite Blöcke (Gießgrube) bleiben schlichter Boden
      case 'B': return k('shelf', 5);
      case 'T': return k('bench', 6);
      default: return null;
    }
  },
  // Seb 27.12. (Optik M22): die abgebrannte Kapelle in Ebba war ein dunkles Rechteck aus einer einzigen Brandkachel
  // (Blattmuster wiederholt sich) mit einem Kerzenbord auf schwarzem Kasten. Jetzt franst der Brandboden zum Gras hin aus,
  // der Altarrest ist Schutt (fest wie vorher).
  ebba(ch, at, v, x, y) {
    switch (ch) {
      case 'c': {
        const rand = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].some(([dx, dy]) => at(dx, dy) === 'g');
        const r = hash2(x, y, 57);
        if (rand && r > 0.4) return `grass${v(2, 9)}`;
        return 'charred';
      }
      case 'A': return 'rubble';
      default: return null;
    }
  },
  j_haus_vey(ch, at, v, x, y) {
    const k = (g, seed = 0) => pickKey(themeKeys('j_haus_vey', g), x, y, seed);
    switch (ch) {
      case 'w': return hash2(x, y, 53) > 0.9 ? k('wear', 1) : k('floor');
      case 'I': {
        const below = at(0, 1);
        if (below === undefined || 'IE'.includes(below)) {
          // Seb 27.12. (Optik M33): die grüne Tapetenkante nur direkt über einer Wandfront, außen herum der normale Mauerkopf
          const below2 = at(0, 2);
          return below2 !== undefined && !'IE'.includes(below2) ? k('wallTop', 2) : THEMES.tavern(ch, at, v, x, y);
        }
        return hash2(x, y, 54) > 0.9 ? k('picture', 3) : k('wallFace', 3);
      }
      case 'B': return k('cabinet', 4);
      default: return THEMES.tavern(ch, at, v, x, y);
    }
  },
  j_resonanzkammer(ch, at, v, x, y) {
    const keys = (g) => themeKeys('j_resonanzkammer', g);
    const k = (g, seed = 0) => pickKey(keys(g), x, y, seed);
    switch (ch) {
      case 's': {
        // Kreidekreis um den Platz vor der Glocke (8x3 Zellen aus dem Raster)
        const cx = x - 6, cy = y - 9;
        if (cx >= 0 && cx < 8 && cy >= 0 && cy < 3) return `j_resonanzkammer_ring_${cx + [0, 8, 56][cy]}`;
        return k('floor');
      }
      case 'I': {
        const below = at(0, 1);
        if (below !== undefined && !'IE'.includes(below)) return keys('wallFace')[x % 8];
        if (at(0, 2) !== undefined && !'IE'.includes(at(0, 2))) return keys('wallTop')[x % 8];
        return k('wallDark', 2);
      }
      case 'C': return k('dais', 3);
      case 'V': return k('steps', 4);
      default: return null;
    }
  },
  // Paket K (Fall 6): Atelier (rechts die Dunkelkammer), Ballsaal, Spiegelkabinett
  k_atelier(ch, at, v, x, y) {
    const keys = (g) => themeKeys('k_atelier', g);
    const k = (g, seed = 0) => pickKey(keys(g), x, y, seed);
    const dark = x >= 16;
    // Seb 27.12. (Optik M2): kein Schwarz-Weiß-Schachbrett als Posierfläche, keine grünen Flecken in der Dunkelkammer
    if ('wC'.includes(ch) && x >= 3 && x <= 5 && y >= 3 && y <= 5) return k('floor'); // Posierfläche bleibt begehbar
    switch (ch) {
      case 'w': return dark ? k('dark') : k('floor');
      case 'I': {
        const below = at(0, 1);
        if (below !== undefined && !'IE'.includes(below)) return !dark && y === 1 && x >= 6 && x <= 9 ? keys('skylight')[x - 6] : k('wallFace', 2);
        if (at(0, 2) !== undefined && !'IE'.includes(at(0, 2))) return k('wallTop', 3);
        return k('wallDark', 4);
      }
      default: return THEMES.tavern(ch, at, v, x, y);
    }
  },
  k_ballsaal(ch, at, v, x, y) {
    const keys = (g) => themeKeys('k_ballsaal', g);
    const k = (g, seed = 0) => pickKey(keys(g), x, y, seed);
    const nine = (g, x0, x1, y0, y1) => keys(g)[(x === x0 ? 0 : x === x1 ? 2 : 1) + (y === y0 ? 0 : y === y1 ? 2 : 1) * 3];
    switch (ch) {
      case 'w':
        if (x >= 13 && x <= 22 && y >= 6 && y <= 13) return nine('parquet', 13, 22, 6, 13); // Tanzfläche
        if (x >= 16 && x <= 19 && y >= 14) return nine('carpet', 16, 19, 14, 18); // Läufer zur Tür
        return k('floor');
      case 'I': {
        const below = at(0, 1);
        const side = x === 0 || x === 35;
        if (below !== undefined && !'IE'.includes(below) && !side) {
          const r = hash2(x, y, 62);
          return r > 0.85 ? keys('mirrorFace')[x % 2] : r > 0.72 ? keys('curtainFace')[x % 2] : k('wallFace', 2);
        }
        if (!side && at(0, 2) !== undefined && !'IE'.includes(at(0, 2))) {
          const r = hash2(x, y + 1, 62);
          return r > 0.85 ? keys('mirrorTop')[x % 2] : r > 0.72 ? keys('curtainTop')[x % 2] : k('wallTop', 3);
        }
        return k('wallSide', 4);
      }
      case 'C': return k('stage', 5);
      case 'B': return k('railing', 6);
      default: return THEMES.tavern(ch, at, v, x, y);
    }
  },
  k_spiegelkabinett(ch, at, v, x, y) {
    const keys = (g) => themeKeys('k_spiegelkabinett', g);
    const k = (g, seed = 0) => pickKey(keys(g), x, y, seed);
    switch (ch) {
      case 'w':
        if (y >= 2 && y <= 3 && x >= 10 && x <= 14) return k('chalk', 1); // Kreidezeichen um den Gast
        return k('floor'); // Seb 27.12. (Optik M21): keine Pfeilschilder mehr am Boden
      case 'I': {
        const below = at(0, 1);
        if (below !== undefined && !'IE'.includes(below)) return k('wallFace', 2);
        return keys('wallTop')[x % 8];
      }
      case 'B': return k('mirror', 3);
      default: return null;
    }
  },
  // Paket M (Fall 7/8): Kontor mit Kohlenkeller, Waisenhaus (rechts der Schlafsaal), Traumkeller
  m_kontor(ch, at, v, x, y) {
    const k = (g, seed = 0) => pickKey(themeKeys('m_kontor', g), x, y, seed);
    const cellar = x >= 16;
    switch (ch) {
      case 'w': return k('floor');
      case 's': return hash2(x, y, 71) > 0.88 ? k('wet', 1) : k('stone');
      case 'C': return k('coal', 2);
      case 'I': {
        const below = at(0, 1);
        const face = below !== undefined && !'IE'.includes(below);
        if (cellar && x > 16) return face ? k('cellarFace', 3) : k('cellarTop', 3);
        return face ? k('wallFace', 3) : k('wallTop', 4);
      }
      default: return THEMES.tavern(ch, at, v, x, y);
    }
  },
  m_waisenhaus(ch, at, v, x, y) {
    const k = (g, seed = 0) => pickKey(themeKeys('m_waisenhaus', g), x, y, seed);
    const dorm = x >= 16;
    switch (ch) {
      case 'w': return dorm ? k('dorm') : k('floor');
      case 'T': return dorm ? k('under', 1) : THEMES.tavern(ch, at, v, x, y); // Betten stehen als Deko darauf
      case 'I': {
        const below = at(0, 1);
        if (below !== undefined && !'IE'.includes(below)) return k('wallFace', 2);
        // Fenster nur in durchgehenden Wänden: an der Stirnseite einer Trennwand zwischen Küche und Schlafsaal sah man sonst ein Fenster im Mauerkopf
        const quer = [at(-1, 0), at(1, 0)].every((c) => c === undefined || 'IE'.includes(c));
        if (at(0, 2) !== undefined && !'IE'.includes(at(0, 2))) return quer && hash2(x, y, 72) > 0.85 ? k('window', 3) : k('wallTop', 3);
        return k('wallTop', 4);
      }
      default: return THEMES.tavern(ch, at, v, x, y);
    }
  },
  m_traumkeller(ch, at, v, x, y) {
    const k = (g, seed = 0) => pickKey(themeKeys('m_traumkeller', g), x, y, seed);
    switch (ch) {
      case 's': return hash2(x, y, 73) > 0.85 ? k('threads', 1) : k('floor');
      case 'C': return k('dais', 2);
      case 'I': {
        const below = at(0, 1);
        if (below !== undefined && !'IE'.includes(below)) return k('wallFace', 3);
        if (at(0, 2) !== undefined && !'IE'.includes(at(0, 2))) return k('wallTop', 4);
        return k('wallDark', 5);
      }
      default: return null;
    }
  },
  // Paket R (Wexmoor): Stege, Markt, Oberstadt, Torfstich, Innenräume, Vergessmoor, Leuchtturm
  // Paket C: Bahnhof Wexmoor mit Bahnsteig, Gleisen und Bahnsteigkante; Brücke und Kai bleiben Wexmoor
  c_bahnhof: (ch, at, v, x, y) => cBahnhof('c_bahnhof', ch, at, v, x, y),
  // Paket BT: derselbe Bahnhof auf dem Wexmoor-Blatt (Holzrampen, nasse Kohle)
  c_bahnhof_wx: (ch, at, v, x, y) => cBahnhof('c_bahnhof_wx', ch, at, v, x, y),
  r_wexmoor: rWexmoor((ch, k) => (ch === '.' ? k('floor') : k('wood', 2))),
  // Seb 2026-11-27: Salzhaufen nur noch vereinzelt (vorher jedes fünfte Feld, der Markt wirkte vollgemüllt)
  r_salzmarkt: rWexmoor((ch, k, x, y) => (ch === '.' ? (hash2(x, y, 62) > 0.965 ? k('sand', 2, 'r_salzmarkt') : k('floor')) : k('wood', 2))),
  r_oberstadt(ch, at, v, x, y) {
    // Seb 2026-11-27: ruhigeres Pflaster – der Gullydeckel (Kachel 50) und die helle Platte (51) nur noch vereinzelt; Gärten mit Moorwiese
    if ('.,L'.includes(ch)) {
      const [p48, p49, p50, p51] = themeKeys('r_oberstadt', 'floor');
      const r = hash2(x, y, ch === '.' ? 68 : 69);
      return r < 0.5 ? p48 : r < 0.94 ? p49 : r < 0.97 ? p51 : p50;
    }
    if (ch === 'g') return hash2(x, y, 70) < 0.75 ? themeKeys('g_marsch', 'floor')[0] : themeKeys('g_marsch', 'floor')[2];
    return null;
  },
  r_torf(ch, at, v, x, y) {
    const k = (g, seed = 0) => pickKey(themeKeys('r_torf', g), x, y, seed);
    if (ch === 'p') return hash2(x, y, 63) > 0.88 ? k('wet', 1) : k('floor');
    if (ch === 'P') return pickKey(themeKeys('r_wexmoor', at(-1, 0) === 'P' || at(1, 0) === 'P' ? 'floor' : 'wood'), x, y, 1);
    if (ch === '~' && ['P'].some((c) => [at(0, -1), at(0, 1), at(-1, 0), at(1, 0)].includes(c))) return THEMES.r_wexmoor(ch, at, v, x, y);
    if (ch === '~' && !['g', 'p', 'Y', 'r'].some((c) => [at(0, -1), at(0, 1)].includes(c))) return pickKey(themeKeys('r_wexmoor', 'water'), x, y, 6);
    if (ch === 'g') { // Seb 2026-11-27: ruhigere Moorwiese statt Flickenteppich aus hellen und dunklen Kacheln
      const [k24, k25, k28, k30] = themeKeys('g_marsch', 'floor'); // Blattkacheln 24, 25, 28, 30 (die dunklen 48–51 fallen weg)
      const r = hash2(x, y, 67);
      return r < 0.6 ? k24 : r < 0.8 ? k28 : r < 0.95 ? k25 : k30;
    }
    return THEMES.g_marsch(ch, at, v, x, y);
  },
  r_akademie: roomTheme('r_akademie', { floorChars: 'wO.' }),
  r_lucent: roomTheme('r_lucent', { floorChars: 'wO.' }),
  // Seb 2026-11-27: Gitterrost (vierte Bodenkachel) nur noch vereinzelt statt auf jedem vierten Feld (Wachhaus, Lichtamt)
  r_wachhaus: roomTheme('r_wachhaus', { floorChars: 'wO.', extra: (ch) => (ch === 'H' ? themeKeys('r_zelle', 'bars')[0] : null),
    floorMix: (x, y) => { const f = themeKeys('r_wachhaus', 'floor'); return hash2(x, y, 71) < 0.96 ? pickKey(f.slice(0, 3), x, y, 0) : f[3]; } }),
  r_zelle: roomTheme('r_zelle', { floorChars: 'wO.', extra: (ch) => (ch === 'H' ? themeKeys('r_zelle', 'bars')[0] : null) }),
  r_vergessmoor(ch, at, v, x, y) {
    const k = (g, seed = 0) => pickKey(themeKeys('r_vergessmoor', g), x, y, seed);
    if (ch === 'P') return k('floor');
    if (ch === '~') return hash2(x, y, 64) > 0.95 ? k('ghost', 1) : k('water', 1);
    if (ch === 'g') return THEMES.r_torf(ch, at, v, x, y); // Seb 2026-11-27: dieselbe ruhige Moorwiese wie im Torfstich
    return THEMES.g_marsch(ch, at, v, x, y);
  },
  r_leuchtturm(ch, at, v, x, y) {
    const k = (g, seed = 0) => pickKey(themeKeys('r_leuchtturm', g), x, y, seed);
    switch (ch) {
      case 's': {
        if (x < 10 && y > 23) return hash2(x, y, 65) > 0.5 ? k('sand', 1) : k('floor');
        const r = hash2(x, y, 66);
        return r > 0.96 ? k('ring', 1) : r > 0.93 ? k('glow', 1) : k('floor');
      }
      case 'I': {
        const below = at(0, 1);
        if (below === undefined || below === 'I') {
          const below2 = at(0, 2);
          return below2 !== undefined && below2 !== 'I' ? k('wallTop', 2) : null;
        }
        return hash2(x, y, 67) > 0.8 ? k('niche', 3) : k('wallFace', 3);
      }
      default: return THEMES.g_katakomben(ch, at, v, x, y);
    }
  },
  // Paket V: Gasthaus „Zur Ertrunkenen Glocke“: Planken, geteerte Wände mit Bullaugen, Binsenmatten
  v_glocke: roomTheme('v_glocke', {
    floorChars: 'wO.',
    floorMix: (x, y) => (hash2(x, y, 74) > 0.93 ? themeKeys('v_glocke', 'carpet')[0] : pickKey(themeKeys('v_glocke', 'floor'), x, y, 0)),
    extra: (ch, at, x, y) => {
      if (ch !== 'I') return null;
      const below = at(0, 1);
      if (below === undefined || 'IE'.includes(below)) return pickKey(themeKeys('v_glocke', 'wallTop'), x, y, 2);
      return hash2(x, y, 75) > 0.85 ? themeKeys('v_glocke', 'porthole')[0] : themeKeys('v_glocke', 'wallFace')[0];
    },
  }),
  // Paket S: Salzwatt (Schlick mit Salzkruste, Priele, offenes Meer am Rand, Pfähle, Damm) und die zwei Wexmoor-Zirkel
  s_salzwatt(ch, at, v, x, y) {
    const k = (g, seed = 0) => pickKey(themeKeys('s_salzwatt', g), x, y, seed);
    switch (ch) {
      case 'g': { const r = hash2(x, y, 71); return r > 0.975 ? k('debris', 1) : r > 0.9 ? k('sand', 1) : k('floor'); } // Seb 2026-11-27: weniger Salzflecken und Treibgut
      case 'P': return k('path', 2);
      case 'Y': return k('stakes', 3);
      case '~': {
        // Seb 22.12.: die dunklen Moorwasser-Felder im „Schatten“ von Steg und Pfahl wirkten wie harte schwarze Quadrate → raus.
        // Beide Wassergruppen laufen in animateTiles mit vier Phasen.
        const land = [at(0, -1), at(0, 1), at(-1, 0), at(1, 0)].filter((c) => c !== undefined && c !== '~').length;
        return land >= 1 ? k('water', 4) : k('deep', 4);
      }
      default: return THEMES.g_marsch(ch, at, v, x, y);
    }
  },
  // Paket W: Versunkene Altstadt. Häuser ('r') bekommen Kupferdach und Fassade mit Spitzbogenfenstern,
  // Wasser am Ufer ist Flutwasser, weiter draußen tief; 'P' sind Stege auf Pfählen.
  w_altstadt(ch, at, v, x, y) {
    const k = (g, seed = 0) => pickKey(themeKeys('w_altstadt', g), x, y, seed);
    switch (ch) {
      case 'g': return hash2(x, y, 75) > 0.95 ? k('debris', 1) : k('floor');
      case 'P': return at(0, -1) === 'P' || at(0, 1) === 'P' ? k('bridge', 2) : k('wood', 2);
      case 'Y': return k('reeds', 3);
      case 'r': {
        if (at(0, 1) !== 'r') return hash2(x, y, 76) > 0.6 ? k('window', 4) : k('wallFace', 4);
        return at(0, -1) !== 'r' ? k('wallTop', 5) : k('roof', 5);
      }
      case '~': {
        const land = [at(0, -1), at(0, 1), at(-1, 0), at(1, 0)].filter((c) => c !== undefined && c !== '~').length;
        return land >= 1 ? k('water', 6) : k('deep', 6);
      }
      default: return THEMES.g_marsch(ch, at, v, x, y);
    }
  },
  s_lichtlose: roomTheme('s_lichtlose', { floorChars: 'wO.', floorMix: (x, y) => pickKey(themeKeys('s_lichtlose', hash2(x, y, 72) > 0.85 ? 'ash' : 'floor'), x, y, 0) }),
  s_salz: roomTheme('s_salz', { floorChars: 'wO.', floorMix: (x, y) => pickKey(themeKeys('s_salz', hash2(x, y, 73) > 0.8 ? 'sand' : 'floor'), x, y, 0) }),
  // Paket Q (Wexmoor): Zunders Kahn mit Bullaugen in der Bordwand
  q_kajuete(ch, at, v, x, y) {
    const k = (g, seed = 0) => pickKey(themeKeys('q_kajuete', g), x, y, seed);
    switch (ch) {
      case 'w': case 'O': return hash2(x, y, 91) > 0.9 ? k('wet', 1) : k('floor');
      case 'I': {
        const below = at(0, 1);
        if (below !== undefined && !'IE'.includes(below)) return hash2(x, y, 92) > 0.8 ? k('porthole', 2) : k('wallFace', 3);
        return k('wallTop', 4);
      }
      default: return THEMES.tavern(ch, at, v, x, y);
    }
  },
  // Paket O (Geheime Treffen): Gewölbe der Stillen Waage, Hinterzimmer des Kreidezirkels, Kohlenschuppen
  o_waage(ch, at, v, x, y) {
    const k = (g, seed = 0) => pickKey(themeKeys('o_waage', g), x, y, seed);
    switch (ch) {
      case 's': case 'K': return hash2(x, y, 81) > 0.88 ? k('wet', 1) : k('floor');
      case '|': {
        const below = at(0, 1);
        if (below !== undefined && below !== '|') {
          const r = hash2(x, y, 82);
          return r > 0.9 ? k('grate', 2) : r > 0.75 ? k('niche', 2) : k('wallFace', 3);
        }
        return k('wallTop', 4);
      }
      default: return null;
    }
  },
  o_kreide(ch, at, v, x, y) {
    const k = (g, seed = 0) => pickKey(themeKeys('o_kreide', g), x, y, seed);
    switch (ch) {
      case 'w': return hash2(x, y, 83) > 0.9 ? k('chalk', 1) : k('floor');
      case 'B': return k('shelf', 2);
      case 'I': {
        const below = at(0, 1);
        if (below !== undefined && !'IE'.includes(below)) return k('wallFace', 3);
        return k('wallTop', 4);
      }
      default: return THEMES.tavern(ch, at, v, x, y);
    }
  },
  o_russ(ch, at, v, x, y) {
    const k = (g, seed = 0) => pickKey(themeKeys('o_russ', g), x, y, seed);
    switch (ch) {
      case 'w': return hash2(x, y, 84) > 0.97 ? k('ash', 1) : k('floor');
      case 'I': {
        const below = at(0, 1);
        if (below !== undefined && !'IE'.includes(below)) return k('wallFace', 3);
        return k('wallTop', 4);
      }
      default: return THEMES.warehouse?.(ch, at, v, x, y) ?? null;
    }
  },
  g_kraterwald(ch, at, v, x, y) {
    const k = (g, seed = 0) => pickKey(themeKeys('g_kraterwald', g), x, y, seed);
    switch (ch) {
      case 'g': return hash2(x, y, 44) > 0.85 ? k('tufts', 1) : k('floor');
      case 'p': return k('path', 2);
      case 'c': return k('ash', 3);
      case 's': return k('shards', 4);
      case 'r': return k('rocks', 5);
      case 'Y': return k('trees', 6);
      default: return null;
    }
  },
  g_pestgassen(ch, at, v, x, y) {
    const k = (g, seed = 0) => pickKey(themeKeys('g_pestgassen', g), x, y, seed);
    switch (ch) {
      case '.': return hash2(x, y, 45) > 0.85 ? k('weeds', 1) : k('floor');
      case ',': return hash2(x, y, 46) > 0.6 ? k('weeds', 1) : k('floor');
      case 'r': return k('rubble', 2);
      case 'f': return k('barricade', 3);
      default: return null;
    }
  },
  nachtmarkt(ch, at, v, x, y) {
    switch (ch) {
      // Paket D: eigener Kopfsteinboden, ab und zu Pfützen mit Laternenschein, Kreide und Gullys
      case '.': return pickKey(themeKeys('d_nachtmarkt', hash2(x, y, 47) > 0.9 ? 'accent' : 'floor'), x, y, 48);
      // Seb 03.12.: Gehsteig (',' und Laternenfelder) war die flache hellgrüne Platzhalterfläche, jetzt derselbe Kopfstein
      case ',': case 'L': return pickKey(themeKeys('d_nachtmarkt', 'floor'), x, y, 49);
      // … und 'B' das bunte Platzhalterregal mitten in der Fassade, jetzt Mauer; die dünnen Tropfstreifen über den Bögen fallen weg
      case 'B': return `nmWall${v(2, 2)}`;
      case '#':
        if ('#WB'.includes(at(0, 1) ?? '')) return 'nmArch';
        return `nmWall${v(2, 2)}`; // Seb 04.12.: die dünnen hellen Kreidestriche (nmChalk) an der Mauer fallen auch weg
      case 'W': return 'nmLedge';
      case 'Q': return 'nmQuay';
      case 'f': return 'nmRail';
      default: return null;
    }
  },
};

/** Paket D: Hausfassaden für Wände, Fenster, Türen und Dächer (Map-Feld "facade"). */
function facadeTile(m, ch, at, x, y) {
  const pick = (group, seed) => pickKey(facadeKeys(m, group), x, y, seed);
  switch (ch) {
    case '#': return pick('wall', 43);
    case 'W': return pick('window', 44);
    case 'D': return pick('door', 45);
    case 'R': return at(0, 1) && at(0, 1) !== 'R' ? pick('eave', 46) : pick('roof', 47);
    default: return null;
  }
}

/** Wählt für ein Kartenzeichen den passenden Tile-Index (inkl. Variationen). */
export function tileIndexFor(rows, x, y, theme = null, facade = null) {
  const bild = (i, j) => TILE_KEYS[grundIndex(rows, i, j, theme, facade)];
  const v = (n, seed) => Math.floor(hash2(x, y, seed) * n);
  const nachbar = (dx, dy) => rows[y + dy]?.[x + dx] === undefined ? null : bild(x + dx, y + dy);
  return TILE_INDEX[mitUebergang(bild(x, y), theme, v, nachbar)];
}

/**
 * Ganze Karte auf einmal: wie tileIndexFor, dazu der Plan für weiche Bodenkanten (weicheKanten.js).
 * Wo die Decklage eine Kante weich zeichnet, entfällt dort die PU-Kante beider Felder (sonst doppelte Linie).
 */
export function kartenIndizes(rows, theme = null, facadeAt = () => null) {
  const grund = rows.map((row, y) => [...row].map((_, x) => TILE_KEYS[grundIndex(rows, x, y, theme, facadeAt(x, y))]));
  const plan = weichPlan(grund);
  const data = rows.map((row, y) => [...row].map((_, x) => {
    const facade = facadeAt(x, y);
    const bild = (i, j) => TILE_KEYS[grundIndex(rows, i, j, theme, facade)];
    const v = (n, seed) => Math.floor(hash2(x, y, seed) * n);
    const eigen = bild(x, y);
    const nachbar = (dx, dy) => {
      if (rows[y + dy]?.[x + dx] === undefined) return null;
      return plan.weich(x, y, dx, dy) ? eigen : bild(x + dx, y + dy);
    };
    return TILE_INDEX[mitUebergang(eigen, theme, v, nachbar)];
  }));
  return { data, plan };
}

let feste = null;
/** Alle Kachelbilder, die blockieren (Grundkacheln und Themenkacheln). */
function festeBilder() {
  feste ??= new Set([...SOLID_KEYS, ...THEME_TILE_LIST.filter((t) => t.solid).map((t) => t.key)]);
  return feste;
}

/** Boden des Raumthemas am ersten begehbaren Nachbarfeld (für Zeichen, die das Thema selbst nicht kennt). */
function themenBoden(theme, at, v, x, y) {
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) {
    const c = at(dx, dy);
    if (!c || !'.wsg,'.includes(c)) continue;
    const boden = THEMES[theme]?.(c, (ax, ay) => at(dx + ax, dy + ay), v, x + dx, y + dy);
    if (boden && TILE_INDEX[boden] !== undefined && !festeBilder().has(boden)) return TILE_INDEX[boden];
  }
  return null;
}

// PU · Nur das Grundbild der Nachbarn lesen, ohne rekursive Kantenwahl.
function grundIndex(rows, x, y, theme, facade) {
  const ch = rows[y][x];
  const at = (dx, dy) => rows[y + dy]?.[x + dx];
  const v = (n, seed) => Math.floor(hash2(x, y, seed) * n);
  const themed = theme && THEMES[theme]?.(ch, at, v, x, y);
  if (themed) return TILE_INDEX[themed];
  const fac = facade && facadeTile(facade, ch, at, x, y);
  if (fac) return TILE_INDEX[fac];
  switch (ch) {
    case '.': return TILE_INDEX[`cobble${v(4, 0)}`];
    case 'L': case 'X': {
      // Laternen übernehmen den Boden ihrer Nachbarn (Friedhof: Gras/Weg)
      const n = [at(-1, 0), at(1, 0)];
      if (n.includes('p')) return TILE_INDEX.path;
      if (n.includes('g')) return TILE_INDEX[`grass${v(2, 9)}`];
      // Seb 27.12. (Optik M23): in Räumen mit eigenem Thema stand die Lampe sonst auf einem braunen Gehweg-Quadrat →
      // sie übernimmt den Boden des Raums (erstes Nachbarfeld, das das Thema als begehbaren Boden zeichnet)
      const boden = theme && themenBoden(theme, at, v, x, y);
      if (boden !== undefined && boden !== null) return boden;
      return TILE_INDEX[hash2(x, y, 3) > 0.8 ? 'walk1' : 'walk0'];
    }
    case ',': return TILE_INDEX[hash2(x, y, 3) > 0.8 ? 'walk1' : 'walk0'];
    case '#': return TILE_INDEX.brick;
    case 'W': return TILE_INDEX.window;
    case 'D': return TILE_INDEX.door;
    case 'R': return TILE_INDEX[at(0, 1) && at(0, 1) !== 'R' ? 'roofEaveBottom' : 'roofEaveTop'];
    case 'f': return TILE_INDEX.fence;
    case '~': return TILE_INDEX[v(2, 5) ? 'water1' : 'water0'];
    case '=':
      if (at(-1, 0) !== '=') return TILE_INDEX.bridgeLeft;
      if (at(1, 0) !== '=') return TILE_INDEX.bridgeRight;
      return TILE_INDEX.bridgeMid;
    case 'w': case 'O': {
      // Seb 27.12. (Optik M23): Lampenplätze 'O' in Steinräumen mit eigenem Thema lagen als braunes Dielenquadrat da
      const boden = ch === 'O' && theme && themenBoden(theme, at, v, x, y);
      if (boden !== undefined && boden !== null && boden !== false) return boden;
      return TILE_INDEX[`wood${v(2, 7)}`];
    }
    case 'I': return TILE_INDEX[at(0, 1) === 'I' || at(0, 1) === 'E' || at(0, 1) === undefined ? 'wallTop' : 'wallFace'];
    case 'E': return TILE_INDEX.wallDoor;
    case 'T': return TILE_INDEX[gcMoebel('desk', at, ch, x, y)];
    case 'B': return TILE_INDEX[gcMoebel('shelf', at, ch, x, y)];
    case 'H': return TILE_INDEX.bars;
    case 'g': return TILE_INDEX[`grass${v(2, 9)}`];
    case 'p': return TILE_INDEX.path;
    case 'G': return TILE_INDEX.grave;
    case 'U': return TILE_INDEX.openGrave;
    case 'c': return TILE_INDEX.charred;
    case 'r': return TILE_INDEX.rubble;
    case 'Y': return TILE_INDEX.deadTree;
    case 's': case 'K': return TILE_INDEX.stone;
    case '|': return TILE_INDEX[at(0, 1) === '|' || at(0, 1) === undefined ? 'cryptTop' : 'cryptFace'];
    case 'A': return TILE_INDEX.altar;
    case 'P': return TILE_INDEX[v(2, 11) ? 'planks1' : 'planks0'];
    case 'Q': return TILE_INDEX.quay;
    case 'C': return TILE_INDEX.crate;
    case 'V': return TILE_INDEX.barrel;
    default: throw new Error(`Unbekanntes Kartenzeichen "${ch}" bei ${x},${y}`);
  }
}
