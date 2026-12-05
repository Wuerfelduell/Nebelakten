// Lebendiger Titelbildschirm (2026-11-29): die Kulisse des Hauptmenüs übernimmt die Stimmung des letzten Spielstands.
//  - Stadt und Kapitel wie bisher (world/assets.js: dmTitleLayers bzw. AE für Kettlegate, ohne Spielstand der Kanal).
//  - Tageszeit, Dämmerung, Jahreszeit, Wetter, Nebelnacht, Pfützen und Schnee genau so, wie sie im Moment des Speicherns
//    in dieser Stadt waren (core/Wetter.js, core/Bodenwetter.js, world/lichtPlan.js – alles hängt nur an der Spielzeit).
//  - Laternen und Fenster leuchten nachts stärker, am Tag nur schwach; bei Sturm zucken Blitze (nur mit Licht „voll“ und
//    Wackeln/Blitze „voll“), der Wind treibt das Zeug der Stadt (Laub, Quittungen, Asche, Salz …).
//  - Ab Seq 4 schwebt mehr okkultes Glimmen über der Szene.
// Reine Logik ohne DOM (getestet in tests/titel_stimmung.test.js); ui/TitelFx.js zeichnet danach. Rein optisch.
import { seasonAt, isNightAt } from './Clock.js';
import { wetterAt, nebelnachtAt, SEASON_NAMES, WETTER } from './Wetter.js';
import { pegelAt, windPlan } from './Bodenwetter.js';
import { nachtGrad, LICHT_FARBEN } from '../world/lichtPlan.js';

/** Kapitelstädte in Reihenfolge (wie world/assets.js DM_CITIES, hier ohne Import aus der Welt). */
const STAEDTE = ['kettlegate', 'wexmoor', 'dunscar', 'calderwick', 'briarholt', 'varrowmouth'];

/**
 * Laternen und warme Fenster der Kapitel-Titelbilder (480×270): [x, y, Größe, Tiefe]. Tiefe wie die Bildebene
 * (3 = Vordergrund, wandert mit der Parallaxe), Größe = Durchmesser des Lichthofs. Kettlegate (AE) hat schon eigene.
 */
export const TITEL_LICHTER = {
  wexmoor: [[318, 182, 54, 1], [118, 166, 40, 1], [228, 196, 30, 1], [290, 232, 70, 0]],
  dunscar: [[62, 226, 34, 3], [408, 240, 34, 3], [240, 200, 46, 1], [190, 222, 30, 1]],
  calderwick: [[103, 193, 34, 3], [388, 190, 34, 3], [290, 168, 44, 1], [140, 150, 34, 1]],
  briarholt: [[30, 230, 30, 3], [148, 230, 30, 3], [198, 218, 18, 1], [270, 220, 18, 1], [430, 170, 50, 1]],
  varrowmouth: [[172, 190, 18, 1], [232, 190, 18, 1], [418, 140, 30, 1], [212, 158, 36, 1]],
};

/** Teilchenmengen je Wettereffekt-Stufe [voll, sparsam]. */
const MENGE = { regen: [110, 45], sturm: [170, 65], schnee: [90, 38], glimmen: [14, 7] };

/** Tageszeit als Wort (Morgengrauen und Abenddämmerung aus dem Nachtgrad). */
export function tageszeit(playTime) {
  const g = nachtGrad(playTime);
  if (g > 0.08 && g < 0.92) return isNightAt(playTime) ? 'morgengrauen' : 'abend';
  return g >= 0.92 ? 'nacht' : 'tag';
}
const ZEIT_NAMEN = { tag: 'Tag', abend: 'Abend', nacht: 'Nacht', morgengrauen: 'Morgengrauen' };

/**
 * Stimmung des Titelbildschirms aus einem Spielstand (oder null ohne Spielstand).
 * opts.stufe: Wettereffekte (core/Grafik.js fxStufe), opts.licht: Licht-Stufe, opts.ruhe: Barrierefreiheit „Wackeln und Blitze“.
 */
export function titelStimmung(save, content, { stufe = 'voll', licht = 'voll', ruhe = 'voll' } = {}) {
  if (!save?.map) return null;
  const mapCity = content?.maps?.[save.map]?.city ?? 'kettlegate';
  const himmel = mapCity === 'himmel';
  const city = himmel ? 'varrowmouth' : STAEDTE.includes(mapCity) ? mapCity : 'kettlegate';
  const kapitel = STAEDTE.indexOf(city) + 1;
  const pt = Math.max(0, save.playTime ?? 0);
  const wetterCity = himmel ? 'himmel' : city;
  const wetter = wetterAt(pt, wetterCity);
  const nebelnacht = nebelnachtAt(pt, wetterCity);
  const season = seasonAt(pt);
  const grad = nachtGrad(pt);
  const zeit = tageszeit(pt);
  const pegel = pegelAt(pt, wetterCity);
  const seq = save.pathway?.id ? (save.pathway.seq ?? 9) : 9;
  const i = stufe === 'sparsam' ? 1 : 0;
  const an = stufe !== 'aus';

  // Dunkelheit über dem Bild: Farbe wie im Spiel (world/lichtPlan.js), Stärke nach Nachtgrad und Wetter
  const farbe = nebelnacht ? LICHT_FARBEN.nebelnacht : wetter === 'frost' ? LICHT_FARBEN.frost : wetter === 'sturm' ? LICHT_FARBEN.sturm
    : wetter === 'nebel' ? LICHT_FARBEN.nebel : zeit === 'abend' || zeit === 'morgengrauen' ? LICHT_FARBEN.daemmerung : LICHT_FARBEN.nacht;
  const wetterDunkel = { klar: 0, regen: 0.06, sturm: 0.12, frost: -0.04, nebel: 0.03 }[wetter] ?? 0;
  const dunkel = Math.max(0, Math.min(0.62, 0.05 + grad * 0.47 + wetterDunkel + (nebelnacht ? 0.06 : 0)));
  // Laternen: nachts voll, am Tag kaum; Nebel lässt sie aufblühen
  const lichter = Math.max(0.18, Math.min(1.25, 0.2 + grad * 0.85 + (wetter === 'nebel' ? 0.15 : 0)));

  // Niederschlag und Wind
  let niederschlag = null;
  if (an && (wetter === 'regen' || wetter === 'sturm')) niederschlag = { art: 'regen', n: MENGE[wetter][i] };
  else if (an && wetter === 'frost' && !himmel) niederschlag = { art: 'schnee', n: MENGE.schnee[i] };
  const wind = windPlan({ city: wetterCity, wetter, season, outdoor: true, stufe, ruhe, nebelnacht });
  const blitz = an && wetter === 'sturm' && licht === 'voll' && ruhe === 'voll';
  // Nebelschwaden (0..1): Nebel und Nebelnacht dicht, Regen und Herbst leicht
  const nebel = wetter === 'nebel' || nebelnacht ? 1 : Math.min(0.6, (wetter === 'regen' ? 0.35 : 0.15) + (season === 'herbst' ? 0.15 : 0));
  // Glimmen: nachts Laternenfunken, im Sommer Glühwürmchen in Moor und Gärten, ab Seq 4 okkultes Türkis
  const gluehwuermchen = season === 'sommer' && grad > 0.5 && (city === 'wexmoor' || city === 'briarholt') && wetter !== 'regen' && wetter !== 'sturm';
  const glimmen = an ? Math.round(MENGE.glimmen[i] * (grad > 0.5 ? 1 : 0.4) * (gluehwuermchen ? 2 : 1)) : 0;
  const motes = 16 + (seq <= 4 ? 10 : 0) + (seq <= 2 ? 8 : 0);

  const label = nebelnacht ? ['Nebelnacht'] : [SEASON_NAMES[season], ZEIT_NAMEN[zeit], WETTER[wetter]?.name ?? ''];
  return {
    city, kapitel, himmel, wetter, nebelnacht, season, zeit, grad, pegel, seq,
    tint: { farbe, dunkel }, lichter, niederschlag, wind, blitz, nebel, glimmen, gluehwuermchen, motes,
    lampen: TITEL_LICHTER[city] ?? [],
    label: label.filter(Boolean),
  };
}

/** Farbe als CSS-Text (#rrggbb). */
export const cssFarbe = (n) => `#${(n & 0xffffff).toString(16).padStart(6, '0')}`;
