// Gesten und kleine Tätigkeiten der Einwohner (world/EinwohnerGesten.js): Passanten fegen, verkaufen, lesen, trinken,
// spannen bei Regen den Schirm auf, wenden sich Gesprächspartnern zu und zeigen kleine Sprechblasen-Symbole.
// Rein optisch: keine Texte, keine Spielwerte, keine Wirkung auf Kampf oder Balance.

/** Pixel-Farben (Sweetie-Palette des Spiels + zwei Holztöne). Kleinbuchstabe = Farbe, Punkt = durchsichtig. */
export const FARBEN = {
  k: '#1a1c2c', w: '#f4f4f4', c: '#e9e0c8', g: '#94b0c2', d: '#566c86', n: '#333c57',
  r: '#b13e53', o: '#ef7d57', y: '#ffcd75', l: '#a7f070', e: '#38b764', b: '#41a6f6', a: '#73eff7',
  u: '#3b5dc9', p: '#5d275d', h: '#7a4a2a', j: '#b07a4a', m: '#c58a3a',
};

/** Sprechblasen-Symbole, 11×11, in einem Blatt nebeneinander (Reihenfolge = Bildnummer). */
const BLASE = [
  '.kkkkkkkkk.',
  'kcccccccccK',
  'kcccccccccK',
  'kcccccccccK',
  'kcccccccccK',
  'kcccccccccK',
  'kcccccccccK',
  'kcccccccccK',
  '.kkccKKKKK.',
  '..kcK......',
  '..kK.......',
];
const ICON = {
  ausruf: ['...r...', '...r...', '...r...', '.......', '...r...'],
  frage: ['..uuu..', '.....u.', '...uu..', '.......', '...u...'],
  punkte: ['.......', '.......', '.......', '.d.d.d.', '.......'],
  note: ['....pp.', '....p.p', '....p..', '..ppp..', '..pp...'],
  herz: ['.rr.rr.', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'],
  muenze: ['..ooo..', '.oyyyo.', '.oyoyo.', '.oyyyo.', '..ooo..'],
  tropfen: ['...b...', '..bab..', '.babbb.', '.bbbbb.', '..bbb..'],
  schlaf: ['..nnnn.', '....n..', '...n...', '..nnnn.', '.......'],
  aerger: ['..r.r..', '.r...r.', '.......', '.r...r.', '..r.r..'],
  idee: ['..yyy..', '.yyyyy.', '..yyy..', '..ggg..', '...g...'],
};
export const SYMBOLE = Object.keys(ICON);

/** Ein Symbol als 11×11-Zeilen (Blase + Bild in der Mitte). Großes K = Umriss (gleich k). */
export function symbolMuster(id) {
  const icon = ICON[id];
  if (!icon) return null;
  return BLASE.map((row, y) => {
    const chars = row.replace(/K/g, 'k').split('');
    const iy = y - 2;
    if (iy >= 0 && iy < 5) for (let x = 0; x < 7; x++) if (icon[iy][x] !== '.') chars[x + 2] = icon[iy][x];
    return chars.join('');
  });
}

/** Kleine Requisiten. Schirme in vier Stoffen (S wird durch die Stofffarbe ersetzt, T durch den Schatten). */
const SCHIRM = [
  '.....kkkkk.....',
  '...kkSSSSSkk...',
  '..kSSSSSSSSSk..',
  '.kSSSSSSSSSSSk.',
  'kSTSSTSSSTSSTSk',
  'kkkkkkkhkkkkkkk',
  '.......h.......',
  '.......h.......',
  '......hh.......',
];
export const SCHIRM_STOFFE = [['n', 'k'], ['r', 'p'], ['e', 'n'], ['u', 'n'], ['d', 'n']];

export const REQUISITEN = {
  besen: ['..h..', '..h..', '..h..', '..h..', '..h..', '..h..', '..h..', '..h..', '..h..', '..h..', '.kkk.', '.yyy.', 'ymymy', 'yyyyy', 'y.y.y'],
  krug: ['.ww...', 'kwwwk.', 'kmmmkk', 'kmmmk.k', 'kmmmkk', '.kkk..'].map((r) => r.padEnd(7, '.')),
  korb: ['..kkkkk..', '.k.....k.', 'kryrlryrk', 'kjhjhjhjk', 'kjhjhjhjk', '.kkkkkkk.'],
  zeitung: ['kkkkkkkk', 'kwwwwwwk', 'kgggwggk', 'kwwwwwwk', 'kggwgggk', 'kwwwwwwk', 'kkkkkkkk'],
  pfeife: ['...jj', 'hhhjj', '...jj'],
  zeitungKopf: ['kkkkkkkkkk', 'kwgwwgwgwk', '.k......k.'],
  ...Object.fromEntries(SCHIRM_STOFFE.map(([s, t], i) => [`schirm${i}`, SCHIRM.map((r) => r.replace(/S/g, s).replace(/T/g, t))])),
};

/**
 * Tätigkeiten am Platz je Rolle (Rollen aus SL_ROLLEN / ROLLEN / CW_ROLLEN). `wann`: Tagesabschnitte, leer = immer.
 * `req`: Requisit in der Hand, `symbole`: was ab und zu über dem Kopf erscheint.
 */
export const ARBEIT = {
  fegen: { rollen: ['arbeiter', 'wohnen'], wann: ['morgen', 'mittag'], req: 'besen', symbole: [] },
  pfeife: { rollen: ['arbeiter', 'nacht', 'wohnen'], wann: ['mittag', 'abend', 'nacht'], req: 'pfeife', symbole: ['punkte'] },
  verkaufen: { rollen: ['markt'], wann: ['morgen', 'mittag', 'abend'], req: 'korb', symbole: ['muenze', 'note'] },
  zeitung: { rollen: ['wohnen', 'markt', 'arbeiter'], wann: ['morgen', 'mittag'], req: 'zeitung', symbole: ['ausruf', 'frage', 'punkte'] },
  umschauen: { rollen: ['wohnen', 'markt', 'arbeiter', 'nacht', 'kind'], wann: [], req: null, symbole: ['frage'] },
  huepfen: { rollen: ['kind'], wann: ['morgen', 'mittag', 'abend'], req: null, symbole: ['note', 'herz'] },
  trinken: { rollen: ['nacht', 'arbeiter'], wann: ['abend', 'nacht'], req: 'krug', symbole: ['note', 'herz'] },
  gaehnen: { rollen: ['nacht', 'wohnen', 'arbeiter'], wann: ['morgen', 'nacht'], req: null, symbole: ['schlaf'] },
};

/** Welche Tätigkeit jemand mit dieser Rolle jetzt am Platz macht (Zufall `r` in [0, 1)). */
export function arbeitFuer(rolle, abschnitt, r = Math.random()) {
  const moegl = Object.entries(ARBEIT).filter(([, a]) => a.rollen.includes(rolle) && (!a.wann.length || a.wann.includes(abschnitt))).map(([id]) => id);
  const pool = moegl.length ? moegl : ['umschauen'];
  return pool[Math.min(pool.length - 1, Math.floor(r * pool.length))];
}

/** Anteil der Leute mit Schirm bei Regen/Sturm (Kinder seltener, Sturm reißt ihn eher weg). */
export function schirmChance(rolle, wetter) {
  if (wetter !== 'regen' && wetter !== 'sturm') return 0;
  const basis = rolle === 'kind' ? 0.15 : rolle === 'markt' || rolle === 'wohnen' ? 0.6 : 0.45;
  return wetter === 'sturm' ? basis * 0.5 : basis;
}

/** Zeitung über dem Kopf statt Schirm (ein paar von denen ohne Schirm). */
export const ZEITUNG_KOPF = 0.25;

/** Reaktionen nach einem Gespräch auf der Straße: je ein Symbol über beiden Köpfen. */
export const GESPRAECH_SYMBOLE = [['ausruf', 'frage'], ['herz', 'note'], ['punkte', 'punkte'], ['idee', 'ausruf'], ['aerger', 'punkte'], ['frage', 'punkte']];

/**
 * Takte in ms. `atem`: ein Pixel auf und ab beim Stehen; `geste`: kleine Geste beim Warten; `symbolMs`: Lebensdauer eines Symbols;
 * `symbolPause`: Mindestabstand zwischen zwei Symbolen auf der ganzen Karte; `blick`: Reichweite, in der Stehende zum Spieler schauen.
 */
export const GESTEN_TAKT = {
  atem: 1400, geste: [2200, 4800], symbolMs: 1700, symbolPause: [1500, 2500, 5000], blick: 40, npcBlick: 34, npcLos: 50,
  arbeitMs: [5000, 10000], gastTrinken: [3500, 7500], wolkenMax: [8, 4, 0],
};

/** Stufe der Wettereffekte (core/Grafik.js) → Index in den [voll, sparsam, aus]-Tabellen. */
export const stufenIndex = (stufe) => ({ voll: 0, sparsam: 1, aus: 2 }[stufe] ?? 0);
